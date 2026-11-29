import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { AiIndex } from "../mcp/library.js";

const { version } = JSON.parse(await readFile("package.json", "utf8")) as { version: string };
const catalog = JSON.parse(await readFile("dist/ai/data/index.json", "utf8")) as AiIndex;
const app = JSON.parse(await readFile("dist/library.json", "utf8")) as { lessons: { id: string }[] };
assert.deepEqual(catalog.lessons.map(x => x.id), app.lessons.map(x => x.id));
assert.equal(catalog.topics.length, 8);
assert.ok(catalog.media.every(item => item.url.startsWith("https:") && !("answer" in item) && !("options" in item)));

const outputs = ["skill", "offline-skill", "plugin", "claude", "mcp"];
const release = await readFile("dist/ai/index.html", "utf8");
for (const type of outputs) {
  const file = `scenebento-${type}-${version}.zip`;
  assert.ok(release.includes(file));
  execFileSync("unzip", ["-tq", `dist/ai/${file}`]);
}

const work = await mkdtemp(join(tmpdir(), "scenebento-mcp-"));
try {
  const archives = ["mcp", "claude"];
  for (const type of archives) {
    const folder = join(work, type);
    const archive = resolve(`dist/ai/scenebento-${type}-${version}.zip`);
    execFileSync("unzip", ["-q", archive, "-d", folder]);
    const args = [join(folder, type === "claude" ? "mcp/server.mjs" : "server.mjs")];
    const transport = new StdioClientTransport({ command: process.execPath, args, cwd: work });
    const client = new Client({ name: "scenebento-eval", version });
    try {
      await client.connect(transport);
      const tools = (await client.listTools()).tools;
      assert.deepEqual(tools.map(({ name }) => name).sort(), ["find_media", "list_topics", "read_lesson", "search_lessons"]);
      assert.ok(tools.every(tool => tool.annotations?.readOnlyHint));
      async function call(name: string, args: Record<string, unknown> = {}) {
        const result = await client.callTool({ name, arguments: args });
        const content = result.content;
        assert.ok(Array.isArray(content) && content[0]?.type === "text");
        return result.isError ? { error: content[0].text } : JSON.parse(content[0].text);
      }
      const { topics } = await call("list_topics");
      assert.equal(topics.length, 8);
      for (const [query, topic] of [["pick-and-roll", "basketball"], ["灰度发布", "software-engineering"], ["cutback", "football"]]) {
        const { lessons } = await call("search_lessons", { query, topic, limit: 3 });
        assert.ok(lessons.length && lessons.every(item => item.topic === topic), query);
        const first = await call("read_lesson", { id: lessons[0].id, limit: 3 });
        assert.ok(first.markdown.startsWith("# ") && first.nextOffset > 0, lessons[0].id);
        const next = await call("read_lesson", { id: lessons[0].id, offset: first.nextOffset, limit: 3 });
        assert.notEqual(next.markdown, first.markdown);
      }
      assert.ok((await call("read_lesson", { id: "../../package.json" })).error);
      const { media } = await call("find_media", { topic: "football", type: "listening", limit: 20 });
      assert.ok(media.some(item => item.url.includes("rU_A6aSZTtw") && item.url.includes("t=672s")));
      assert.ok(media.every(item => !("answer" in item) && !("options" in item)));
    } finally {
      await client.close();
    }
  }
  const processHttp = spawn(process.execPath, [join(work, "mcp/http.mjs")], {
    cwd: work, env: { ...process.env, SCENEBENTO_MCP_HOST: "127.0.0.1", SCENEBENTO_MCP_PORT: "0", SCENEBENTO_MCP_ORIGIN: "" },
    stdio: ["ignore", "ignore", "pipe"],
  });
  try {
    const address = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("HTTP MCP failed to start")), 10000);
      let logs = "";
      processHttp.stderr.setEncoding("utf8").on("data", (chunk: string) => {
        logs += chunk;
        const url = logs.match(/http:\/\/127\.0\.0\.1:\d+\/mcp/)?.[0];
        if (url) {
          clearTimeout(timer);
          resolve(url);
        }
      });
      processHttp.once("exit", (code) => {
        clearTimeout(timer);
        reject(new Error(`HTTP MCP exited (${code}): ${logs}`));
      });
    });
    const endpoint = new URL(address);
    const health = await fetch(new URL("/health", endpoint));
    assert.equal((await health.json()).lessons, 196);
    const forbidden = await fetch(endpoint, { method: "POST", headers: { origin: "https://unrelated.invalid" } });
    assert.equal(forbidden.status, 403);
    const client = new Client({ name: "scenebento-http-eval", version });
    try {
      await client.connect(new StreamableHTTPClientTransport(endpoint));
      assert.equal((await client.listTools()).tools.length, 4);
      const result = await client.callTool({ name: "search_lessons", arguments: { query: "pick-and-roll", topic: "basketball" } });
      assert.equal(result.isError, undefined);
      assert.match(JSON.stringify(result.content), /basketball\/04-tactics/);
    } finally {
      await client.close();
    }
  } finally {
    processHttp.kill();
  }

} finally {
  await rm(work, { recursive: true, force: true });
}
console.log("AI packages validated. Standalone and Claude MCP connected over stdio and the packaged HTTP server accepted a real SDK client; tools searched bilingual material, paged lessons, and found media without answers.");
