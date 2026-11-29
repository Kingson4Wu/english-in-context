export interface SearchTopic { id: string; name: string; shortName?: string; english?: string }
export interface SearchLesson { id: string; topic: string; title: string; category: string; headings: string[]; search: string }
export function normalizeSearch(value: string) {
  return value.normalize("NFKC").toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/(?<=[a-z])-(?=[a-z])/g, " ")
    .replace(/\s+/g, " ");
}

export function createSearch<T extends SearchLesson>(library: { topics: SearchTopic[]; lessons: T[] }) {
  const topics = new Map(library.topics.map((topic) => [topic.id, topic]));
  const scopes: { name: string; topic: string; category?: string }[] = library.topics.flatMap((topic) =>
    [...new Set([topic.name, topic.shortName, topic.english].filter(Boolean))]
      .map((name) => ({ name: normalizeSearch(name), topic: topic.id })),
  );
  scopes.push({ name: "英超", topic: "football", category: "英超" });
  scopes.sort((a, b) => b.name.length - a.name.length);
  const entries = library.lessons.map((lesson) => {
    const topic = topics.get(lesson.topic);
    return {
      lesson,
      title: normalizeSearch(lesson.title),
      headings: lesson.headings.map(normalizeSearch),
      body: normalizeSearch(lesson.search),
      metadata: normalizeSearch(`${topic?.name || ""} ${topic?.shortName || ""} ${topic?.english || ""} ${lesson.category}`),
    };
  });

  return function search(value: string, filter = "") {
    const query = normalizeSearch(value).trim();
    const scope = scopes.find(({ name, topic }) =>
      (!filter || filter === topic) &&
      (query === name || (query.startsWith(name) &&
        (/\p{Script=Han}$/u.test(name) || query[name.length] === " "))),
    );
    const phrase = query.slice(scope?.name.length || 0).trim();
    const words = phrase ? phrase.split(" ") : [];
    const matches = entries.flatMap((entry) => {
      const { lesson, title, headings, body, metadata } = entry;
      if ((filter && lesson.topic !== filter) ||
          (scope && lesson.topic !== scope.topic) ||
          (scope?.category && lesson.category !== scope.category)) return [];
      if (words.some((word) =>
        !title.includes(word) && !body.includes(word) && !metadata.includes(word),
      )) return [];
      let score = 0;
      if (phrase) {
        score = Number(title.includes(phrase)) * 20 +
          headings.filter((heading) => heading.includes(phrase)).length * 6 +
          Number(body.includes(phrase)) * 4 +
          Number(metadata.includes(phrase)) * 2;
      }
      return [{ lesson, score }];
    });
    matches.sort((a, b) => b.score - a.score);
    return { phrase, lessons: matches.map(({ lesson }) => lesson) };
  };
}
