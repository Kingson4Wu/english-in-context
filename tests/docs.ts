import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { marked } from "marked";

const paths = ["README.md", "CONTRIBUTING.md"];
for (const root of ["content", "docs"]) {
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  paths.push(...files.filter(file => file.isFile() && file.name.endsWith(".md"))
    .map(file => resolve(file.parentPath, file.name)));
}
const failures: string[] = [];
for (const path of paths) {
  const links: string[] = [];
  marked.walkTokens(marked.lexer(await readFile(path, "utf8")), token => {
    if (token.type === "link" || token.type === "image") links.push(token.href);
  });
  for (const link of links) {
    const relative = link.split(/[?#]/, 1)[0];
    if (!relative || /^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(relative)) continue;
    const target = resolve(dirname(path), decodeURIComponent(relative));
    try {
      await stat(target);
    } catch {
      failures.push(`${path}: ${link}`);
    }
  }
}
assert.deepEqual(failures, [], "Broken local documentation links");
console.log(`Checked local links across ${paths.length} Markdown files.`);
