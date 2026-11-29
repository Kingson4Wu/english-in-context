import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { createSearch } from "../src/search.js";

const json = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const catalog = await readFile(new URL("../dist/library.json", import.meta.url));
const catalogSize = gzipSync(catalog).byteLength;
assert.ok(catalogSize <= 16_384, `Compressed startup index exceeds 16 KiB: ${catalogSize}`);
const library = JSON.parse(catalog.toString("utf8"));
const worker = await readFile(new URL("../dist/sw.js", import.meta.url), "utf8");
assert.ok(worker.includes('"search-index.json"'), "Search index must be available offline");
const cases = await json("./search-cases.json");
const searchRows = await json("../dist/search-index.json");
const searchable = new Map<string, { id: string; search: string; headings: string[] }>(searchRows.map((row) => [row.id, row]));
const search = createSearch({
  topics: library.topics,
  lessons: library.lessons.map((lesson) => ({ ...lesson, ...searchable.get(lesson.id) })),
});
const bodies = new Map();
for (const path of new Set(library.lessons.map((lesson) => lesson.contentPath))) {
  assert.ok(worker.includes(JSON.stringify(path)), `Offline worker is missing ${path}`);
  const batch = await json(`../dist/${path}`);
  for (const [id, html] of Object.entries(batch)) bodies.set(id, html);
}
assert.equal(bodies.size, library.lessons.length);
assert.equal(searchable.size, library.lessons.length);
const failures = [];

for (const [query, expected, filter] of cases) {
  const { lessons } = search(query, filter);
  const top = lessons.slice(0, 5).map((lesson) => lesson.id);
  const matches = expected === null
    ? lessons.length === 0
    : top.some((id) => expected.endsWith("/") ? id.startsWith(expected) : id === expected);
  if (!matches || (filter && lessons.some((lesson) => lesson.topic !== filter))) {
    failures.push({ query, expected, top });
  }
}

assert.deepEqual(failures, [], "Search relevance or filtering regression");
const lessonIds = new Set(library.lessons.map(({ id }) => id));
assert.equal(lessonIds.size, library.lessons.length);
const topicIds = new Set(library.topics.map(({ id }) => id));
assert.equal(topicIds.size, library.topics.length);
for (const lesson of library.lessons) {
  assert.ok(!lesson.html && !lesson.search, `Startup index includes lesson payload: ${lesson.id}`);
  assert.ok(topicIds.has(lesson.topic) && lesson.title && bodies.get(lesson.id) && searchable.get(lesson.id)?.search, lesson.id);
  const visible = bodies.get(lesson.id)
    .replace(/<(code|pre)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "");
  assert.doesNotMatch(
    `${lesson.title}\n${visible}`,
    /\*\*|`|~~~|^#{2,}\s|^\s*\|.+\|.+\|\s*$/m,
    `Unrendered Markdown in ${lesson.id}`,
  );
  assert.doesNotMatch(
    visible,
    /对话归档，第 \d+ 条消息|这页从两份本地|用户提供的 Word 目录|原集锦音轨及各地播放条件未实测/,
    `Editorial notes in ${lesson.id}`,
  );
  assert.doesNotMatch(bodies.get(lesson.id), /\.mp3(?=["'<\s])|<audio\b|合成语音|离线模拟|官方原声/, lesson.id);
}
for (const [id, html] of bodies) {
  for (const [, target, encoded] of html.matchAll(/href="#\/lesson\/([^"?]+)\?at=([^"]+)"/g)) {
    const anchor = decodeURIComponent(encoded);
    assert.ok(bodies.get(target)?.includes(`id="${anchor}"`), `Broken anchor in ${id}: ${target}#${anchor}`);
  }
}
const videos = await json("../dist/videos.json");
const listeningCards = new Map<string, { id: string; lesson: string; url: string }>((await json("../dist/game-cards.json"))
  .filter(({ mode }) => mode === "listen").map((card) => [card.id, card]));
assert.deepEqual(new Set(videos.map(({ topic }) => topic)), topicIds, "Video topic coverage");
for (const video of videos) {
  assert.ok(lessonIds.has(video.lesson), video.id);
  if (!video.card) continue;
  const card = listeningCards.get(video.card);
  assert.ok(card && card.lesson === video.lesson && card.url === video.url, `Mismatched video exercise: ${video.id}`);
}
assert.ok(worker.includes('"videos.json"'), "Video catalog must be available offline");
assert.doesNotMatch(worker, /\.mp3/);
const publishedFiles = await readdir(new URL("../dist/", import.meta.url), { recursive: true });
assert.ok(publishedFiles.every((name) => !/\.mp3$/i.test(name)));
console.log(`Passed ${cases.length} search cases and ${lessonIds.size} course records. No bundled audio found.`);
console.log(`Startup index: ${catalogSize} gzip bytes, within 16 KiB budget.`);
