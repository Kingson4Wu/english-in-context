import pkg from "../package.json" with { type: "json" };
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const endpoint = new URL("https://scenebento-mcp.octopusgarage.workers.dev/mcp");
const client = new Client({ name: "scenebento-release-check", version: "1" });
try {
  await client.connect(new StreamableHTTPClientTransport(endpoint));
  assert.equal(client.getServerVersion()?.name, "scenebento");
  if (process.argv.includes("--release")) assert.equal(client.getServerVersion()?.version, pkg.version);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ["find_media", "list_topics", "read_lesson", "search_lessons"]);
  const result = await client.callTool({
    name: "search_lessons",
    arguments: { query: "pick-and-roll", topic: "basketball" },
  });
  assert.ok(!result.isError);
  assert.match(JSON.stringify(result.content), /basketball\//);
  console.log("Hosted MCP connected and returned basketball lessons.");
} finally {
  await client.close();
}
