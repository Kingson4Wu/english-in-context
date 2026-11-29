interface CardKey { id: string; lesson: string; mode: string }
interface CardFilters { topic?: string; lesson?: string; mode?: string; review?: Record<string, unknown>; recent?: string[]; limit?: number }
const normalized = (value: string) => value.normalize("NFKC").toLowerCase()
  .replace(/[’‘]/g, "'")
  .replace(/[-‐‑‒–—]/g, " ")
  .replace(/[.!?。！？]+$/u, "")
  .trim().replace(/\s+/g, " ");

export function sameAnswer(attempt: string, answers: string[]) {
  const value = normalized(attempt.trim());
  return Boolean(value) && answers.some((answer) => normalized(answer) === value);
}

export function shuffle<T>(items: readonly T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[next]] = [copy[next], copy[index]];
  }
  return copy;
}

export function selectCards<T extends CardKey>(cards: readonly T[], { topic, lesson, mode, review, recent = [], limit = 6 }: CardFilters = {}) {
  const eligible = cards.filter((card) =>
    (!topic || card.lesson.startsWith(`${topic}/`)) &&
    (review ? Object.hasOwn(review, card.id)
      : ["listen", "cats"].includes(mode) ? card.mode === mode
      : card.mode === "word"),
  );
  const lastSeen = new Map(recent.map((id, position) => [id, position]));
  const age = (card) => lastSeen.get(card.id) ?? -1;
  return shuffle(eligible)
    .sort((a, b) => age(a) - age(b) || Number(b.lesson === lesson) - Number(a.lesson === lesson))
    .slice(0, limit);
}

export function createMixedRound<T extends CardKey>(cards: readonly T[], filters: CardFilters) {
  const groups = {
    listen: selectCards(cards, { ...filters, mode: "listen", limit: 1 }),
    cats: selectCards(cards, { ...filters, mode: "cats", limit: 1 }),
  };
  const words = selectCards(cards, { ...filters, mode: "choice",
    limit: 6 - groups.listen.length - groups.cats.length });
  const methods = shuffle(["choice", "flip", "guess"]);
  return shuffle([
    ...words.map((card, index) => ({ card, method: methods[index % methods.length] })),
    ...Object.entries(groups).flatMap(([method, rows]) => rows.map((card) => ({ card, method }))),
  ]);
}

export function createReviewStore(cards, read, write) {
  const local = new Map();
  const validModes = new Set(["choice", "flip", "guess", "listen", "authentic", "pair", "cats"]);
  const key = (id) => `game-review:${id}`;
  return {
    snapshot() {
      const legacy = read("game-review", {});
      const fallback = legacy && typeof legacy === "object" && !Array.isArray(legacy) ? legacy : {};
      const entries = [];
      for (const { id } of cards) {
        const stored = local.has(id) ? local.get(id) : read(key(id), fallback[id]);
        if (stored) entries.push([id, validModes.has(stored) ? stored : "flip"]);
      }
      return Object.fromEntries(entries);
    },
    record(id, mode, correct) {
      if (correct === null) return;
      const value = correct ? false : mode;
      // A false marker prevents cleared cards from reappearing from older storage.
      if (write(key(id), value)) local.delete(id);
      else local.set(id, value);
    },
  };
}
