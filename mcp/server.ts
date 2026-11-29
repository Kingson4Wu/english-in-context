import pkg from "../package.json" with { type: "json" };
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { openLibrary } from "./library.js";
import { normalizeSearch } from "../src/search.js";

export function createServer(library: Awaited<ReturnType<typeof openLibrary>>) {
  const server = new McpServer({ name: "scenebento", version: pkg.version }, {
    instructions: "Use this read-only English-learning library to ground lessons and practice. Generate exercises in the assistant, distinguish original exercises from source material, and reveal answers only after an attempt or explicit request. Link to the original media and never claim to have heard it without playback access.",
  });
  const output = (data: object) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });
  const readonly = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
  const topic = z.string().optional().describe("An exact topic ID returned by list_topics");
  const count = z.number().int().min(1).max(20).default(8);
  server.registerTool("list_topics", {
    description: "List topic IDs and lesson counts. Start here if the learner has not selected a topic.",
    annotations: readonly,
  }, () => output({ topics: library.index.topics.map(item => ({
    ...item, lessons: library.index.lessons.filter(lesson => lesson.topic === item.id).length,
  })) }));
  server.registerTool("search_lessons", {
    description: "Find reference lessons by English or Chinese words. Returns lesson IDs, matching headings and links.",
    inputSchema: { query: z.string().trim().min(1).max(200), topic, limit: count },
    annotations: readonly,
  }, ({ query, topic, limit }) => output({ lessons: library.search(query, topic, limit) }));
  server.registerTool("read_lesson", {
    description: "Read a page of canonical bilingual Markdown. Continue with nextOffset if needed.",
    inputSchema: { id: z.string().max(120), offset: z.number().int().min(0).default(0), limit: z.number().int().min(1).max(150).default(70) },
    annotations: readonly,
  }, async ({ id, offset, limit }) => output(await library.readLesson(id, offset, limit)));
  server.registerTool("find_media", {
    description: "Find published video or listening media and its listening cue. Results exclude quiz answers and transcripts.",
    inputSchema: { query: z.string().trim().max(200).optional(), topic, type: z.enum(["video", "listening"]).optional(), limit: count },
    annotations: readonly,
  }, ({ query, topic, type, limit }) => {
    const terms = normalizeSearch(query || "").split(" ").filter(Boolean);
    const media = library.index.media.filter(item => {
      if ((topic && item.topic !== topic) || (type && item.type !== type)) return false;
      const value = normalizeSearch([item.title, item.cue, item.publisher, item.topic].join(" "));
      return terms.every(term => value.includes(term));
    });
    return output({ media: media.slice(0, limit) });
  });
  return server;
}
