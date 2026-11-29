import { createHash } from "node:crypto";
import { build } from "esbuild";
import { cp, mkdir, readFile, readdir, rm, utimes, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { relative, resolve } from "node:path";

const root = resolve("dist/ai");
const work = resolve("dist/.ai-packaging");
const name = "scenebento";
const skill = resolve(`skills/${name}`);
const { version } = JSON.parse(await readFile("package.json", "utf8")) as { version: string };
const catalog: { lessons: { id: string; title: string }[] } = JSON.parse(await readFile(`${root}/data/index.json`, "utf8"));

async function archive(filename: string, folder: string, entries: string[]) {
  const target = `${root}/${filename}.zip`;
  await rm(target, { force: true });
  const paths = (await Promise.all(entries.map(async entry => {
    const path = resolve(folder, entry);
    const nested = await readdir(path, { recursive: true, withFileTypes: true }).catch(error => {
      if (error.code === "ENOTDIR") return null;
      throw error;
    });
    return nested ? nested.filter(item => item.isFile()).map(item => relative(folder, resolve(item.parentPath, item.name))) : [entry];
  }))).flat().sort();
  const timestamp = new Date("2000-01-01T00:00:00Z");
  await Promise.all(paths.map(path => utimes(resolve(folder, path), timestamp, timestamp)));
  execFileSync("zip", ["-q", "-X", target, "-@"], {
    cwd: folder, input: paths.join("\n") + "\n", env: { ...process.env, TZ: "UTC" },
  });
}

try {
  await rm(work, { recursive: true, force: true });
  const bundle = `${work}/mcp`;
  await mkdir(bundle, { recursive: true });
  await Promise.all([
    build({
      entryPoints: { server: "mcp/stdio.ts", http: "mcp/http.ts" },
      outdir: bundle,
      outExtension: { ".js": ".mjs" },
      bundle: true,
      platform: "node",
      target: "node22",
      format: "esm",
      banner: { js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);' },
    }),
    cp(`${root}/data`, `${bundle}/data`, { recursive: true }),
    cp(skill, `${work}/skill/${name}`, { recursive: true }),
    cp(skill, `${work}/plugin/skills/${name}`, { recursive: true }),
  ]);
  const offline = `${work}/offline/${name}`;
  await cp(skill, offline, { recursive: true });
  await cp(`${root}/data/index.json`, `${offline}/references/library/index.json`);
  await cp(`${root}/data/lessons`, `${offline}/references/library/lessons`, { recursive: true });

  for (const filename of ["plugin.json", "claude-plugin.json"]) {
    const manifest = JSON.parse(await readFile(`distribution/${filename}`, "utf8"));
    if (manifest.name !== name || manifest.version !== version)
      throw new Error(`Package version mismatch in ${filename}`);
  }
  await cp("distribution/plugin.json", `${work}/plugin/plugin.json`);
  const claude = `${work}/claude`;
  await cp(`${work}/plugin/skills`, `${claude}/skills`, { recursive: true });
  await cp(bundle, `${claude}/mcp`, { recursive: true });
  await mkdir(`${claude}/.claude-plugin`);
  await cp("distribution/claude-plugin.json", `${claude}/.claude-plugin/plugin.json`);
  await writeFile(`${claude}/.mcp.json`, JSON.stringify({
    mcpServers: { [name]: { command: "node", args: ["${CLAUDE_PLUGIN_ROOT}/mcp/server.mjs"] } },
  }, null, 2));

  const downloads = {
    skill: `${name}-skill-${version}`,
    offline: `${name}-offline-skill-${version}`,
    plugin: `${name}-plugin-${version}`,
    claude: `${name}-claude-${version}`,
    mcp: `${name}-mcp-${version}`,
  };
  await Promise.all([
    archive(downloads.offline, `${work}/offline`, [name]),
    archive(downloads.skill, `${work}/skill`, [name]),
    archive(downloads.plugin, `${work}/plugin`, ["plugin.json", "skills"]),
    archive(downloads.claude, claude, [".claude-plugin", ".mcp.json", "skills", "mcp"]),
    archive(downloads.mcp, bundle, ["server.mjs", "http.mjs", "data"]),
  ]);
  const skillText = await readFile(`${skill}/SKILL.md`, "utf8");
  await writeFile(`${root}/SKILL.md`, skillText);
  const full = await Promise.all(catalog.lessons.map(async ({ id }) =>
    `\n---\n\n## Lesson: ${id}\n\n${await readFile(`${root}/data/lessons/${id}.md`, "utf8")}`));
  await writeFile(`${root}/scenebento-full-${version}.md`,
    skillText + "\n## Bundled course library\n\nUse the lesson IDs below to select only the relevant material.\n" +
    catalog.lessons.map(({ id, title }) => `- ${id} — ${title}`).join("\n") + "\n" + full.join(""));
  const names = [...Object.values(downloads).map(name => `${name}.zip`), `scenebento-full-${version}.md`].sort();
  const sums = await Promise.all(names.map(async name =>
    `${createHash("sha256").update(await readFile(`${root}/${name}`)).digest("hex")}  ${name}`));
  await writeFile(`${root}/SHA256SUMS`, sums.join("\n") + "\n");
  const html = await readFile("distribution/index.html", "utf8");
  await writeFile(`${root}/index.html`, html.replaceAll("__VERSION__", version));
  await cp("distribution/setup.css", `${root}/setup.css`);
  await build({ entryPoints: ["distribution/setup.ts"], outfile: `${root}/setup.js`,
    bundle: true, platform: "browser", format: "esm", target: "es2022" });
  await cp("distribution/site-README.md", "dist/README.md");
  console.log(`Packaged two Skill editions, two plugins and MCP with ${catalog.lessons.length} lessons.`);
} finally {
  await rm(work, { recursive: true, force: true });
}
