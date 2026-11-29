import assert from "node:assert/strict";
import { sameAnswer, shuffle, selectCards, createMixedRound, createReviewStore } from "../src/game-state.js";

assert.equal(sameAnswer(" ＰＩＣＫ–ＡＮＤ–ＲＯＬＬ ", ["pick and roll"]), true);
assert.equal(sameAnswer("pick and pop", ["pick and roll"]), false);
assert.equal(sameAnswer("centre", ["center", "centre"]), true);
const rows = [
  { id: "a", lesson: "x/intro", mode: "word" },
  { id: "b", lesson: "x/more", mode: "listen" },
  { id: "c", lesson: "y/intro", mode: "word" },
];
assert.deepEqual(selectCards(rows, { topic: "x", mode: "listen" }).map((r) => r.id), ["b"]);
assert.deepEqual(selectCards(rows, { topic: "x", mode: "flip" }).map((r) => r.id), ["a"]);
assert.deepEqual(selectCards(rows, { review: { c: "guess" } }).map((r) => r.id), ["c"]);
assert.deepEqual(new Set(shuffle(rows).map((r) => r.id)), new Set(["a", "b", "c"]));
const stored = new Map([["game-review", { a: "guess" }]]);
const read = (key, fallback) => stored.has(key) ? stored.get(key) : fallback;
const write = (key, value) => { stored.set(key, value); return true; };
const one = createReviewStore(rows, read, write);
const two = createReviewStore(rows, read, write);
assert.deepEqual(one.snapshot(), { a: "guess" });
one.record("a", "guess", true);
two.record("b", "listen", false);
one.record("c", "pair", false);
two.record("b", "listen", null);
assert.deepEqual(two.snapshot(), { b: "listen", c: "pair" });
const inMemory = createReviewStore(rows, read, () => false);
inMemory.record("c", "guess", true);
assert.deepEqual(inMemory.snapshot(), { b: "listen" });
console.log("Game rules passed.");

const { readFile } = await import("node:fs/promises");
const load = async (name) => JSON.parse(await readFile(new URL(`../dist/${name}`, import.meta.url), "utf8"));
const bank = await load("game-cards.json");
const { topics, lessons } = await load("library.json");
const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
const worker = await readFile(new URL("../dist/sw.js", import.meta.url), "utf8");
for (const file of ["game-state.js", "games.js", "game-cards.json"]) {
  assert.ok(worker.includes(JSON.stringify(file)), file);
}
assert.equal(new Set(bank.map(({ id }) => id)).size, bank.length);
for (const topic of topics) {
  const file = `game-art/${topic.id}.webp`;
  const image = await readFile(new URL(`../dist/${file}`, import.meta.url));
  assert.equal(image.toString("ascii", 8, 12), "WEBP", file);
  assert.ok(image.length <= 36_864, `Game illustration exceeds 36 KiB: ${file}`);
  assert.ok(worker.includes(JSON.stringify(file)), file);
  assert.equal(selectCards(bank, { topic: topic.id, mode: "flip" }).length, 6);
  assert.ok(selectCards(bank, { topic: topic.id, mode: "listen" }).length >= 1);
  assert.equal(selectCards(bank, { topic: topic.id, mode: "cats" }).length, 2);
  const filters = { topic: topic.id };
  const first = createMixedRound(bank, filters);
  const recent = first.map(({ card }) => card.id);
  const next = createMixedRound(bank, { ...filters, recent });
  for (const round of [first, next]) {
    assert.equal(round.length, 6);
    assert.equal(new Set(round.map(({ card }) => card.id)).size, 6);
    assert.deepEqual(new Set(round.map(({ method }) => method)), new Set(["choice", "flip", "guess", "listen", "cats"]));
    assert.ok(round.every(({ card }) => card.lesson.startsWith(`${topic.id}/`)));
  }
  assert.ok(next.every(({ card }) => !recent.includes(card.id)));
  const words = bank.filter((card) => card.mode === "word" && card.lesson.startsWith(`${topic.id}/`));
  assert.ok(words.length >= 16, topic.id);
  assert.equal(new Set(words.map(({ answer }) => answer)).size, words.length, topic.id);
  assert.ok(selectCards(bank, { ...filters, mode: "listen", limit: 100 }).length >= 5);
  const oldest = selectCards(words, { mode: "flip", recent: words.map(({ id }) => id) });
  assert.deepEqual(oldest.map(({ id }) => id), words.slice(0, 6).map(({ id }) => id));
}
for (const card of bank) {
  const lesson = byId.get(card.lesson);
  assert.ok(lesson && card.prompt && card.clue && card.answer, card.id);
  assert.ok(!("audio" in card), card.id);
  if (card.mode === "listen") {
    const url = new URL(card.url);
    assert.equal(url.protocol, "https:", card.id);
    if (url.hostname === "www.youtube.com") {
      assert.match(url.searchParams.get("v") || "", /^[\w-]{11}$/, card.id);
    }
    if (card.fallbackUrl) {
      assert.equal(new URL(card.fallbackUrl).protocol, "https:", card.id);
      assert.notEqual(card.fallbackUrl, card.url, card.id);
    }
    if (card.externalOnly) assert.ok(card.fallbackUrl, card.id);
    if (card.group === "英超") {
      assert.equal(url.hostname, "www.youtube.com", card.id);
      if (card.fallbackUrl) assert.equal(new URL(card.fallbackUrl).hostname, "www.premierleague.com", card.id);
    }
    assert.ok(card.provider && card.locate && card.title && card.group, card.id);
    assert.equal(new Set([card.answer, ...card.options]).size, 3, card.id);
  } else if (card.mode === "cats") {
    assert.ok(card.alt, card.id);
    assert.equal(new Set([card.answer, ...card.options]).size, 3, card.id);
    if (card.dialogue) assert.equal(card.dialogue.length, 2, card.id);
  } else {
    assert.equal(card.mode, "word", card.id);
    assert.ok(Array.isArray(card.aliases), card.id);
  }
}
console.log(`Checked ${bank.length} game cards across ${topics.length} topics, including lesson and listening-source references.`);

for (const [id, attempt] of [
  ["basketball-6", "transition defence"],
  ["workplace-26", "suggest another time"],
  ["software-engineering-31", "a canary rollout"],
  ["tv-series-40", "a polite refusal"],
]) {
  const card = bank.find((item) => item.id === id);
  assert.ok(sameAnswer(attempt, [card.answer, ...card.aliases]), id);
}
