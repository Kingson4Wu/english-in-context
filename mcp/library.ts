import { createSearch, type SearchLesson, type SearchTopic } from "../src/search.js";

export interface Lesson {
  id: string;
  topic: string;
  category: string;
  title: string;
}
export interface AiIndex {
  topics: SearchTopic[];
  lessons: Lesson[];
  media: Media[];
}
export interface Media {
  id: string;
  topic: string;
  lesson: string;
  title: string;
  publisher: string;
  url: string;
  cue: string;
  type: "video" | "listening";
}

export const site = "https://octopusgarage.github.io/scenebento/";
const lessonUrl = (id: string) => `${site}#/lesson/${id}`;
export const lessonSummary = (lesson: Lesson) => ({ ...lesson, url: lessonUrl(lesson.id) });

export async function openLibrary(read: (file: string) => Promise<string>) {
  const index = JSON.parse(await read("index.json")) as AiIndex;
  const searchRows = JSON.parse(await read("search.json")) as Pick<SearchLesson, "id" | "search" | "headings">[];
  const byId = new Map(index.lessons.map(lesson => [lesson.id, lesson]));
  const search = createSearch({
    topics: index.topics,
    lessons: searchRows.map(({ id, search, headings }) => {
      const lesson = byId.get(id);
      if (!lesson) throw new Error(`Missing lesson for search record ${id}`);
      return { ...lesson, search, headings };
    }),
  });

  return {
    index,
    search(query: string, topic: string | undefined, limit: number) {
      return search(query, topic).lessons.slice(0, limit).map(({ search, headings, ...lesson }) => ({
        ...lessonSummary(lesson), headings: headings.slice(0, 8),
      }));
    },
    async readLesson(id: string, offset: number, limit: number) {
      const lesson = byId.get(id);
      if (!lesson) throw new Error("Unknown lesson ID. Use search_lessons to resolve it.");
      const lines = (await read(`lessons/${lesson.id}.md`)).split("\n");
      const selected: string[] = [];
      let chars = 0;
      for (const line of lines.slice(offset, offset + limit)) {
        if (chars + line.length > 12000 && selected.length) break;
        selected.push(line);
        chars += line.length + 1;
      }
      const next = offset + selected.length;
      return { lesson: lessonSummary(lesson), offset, nextOffset: next < lines.length ? next : null,
        markdown: selected.join("\n") };
    },
  };
}
