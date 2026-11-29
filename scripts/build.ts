import { navigation, practiceShortcuts } from "../src/navigation.js";
import { build, transform } from "esbuild";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, dirname, posix } from "node:path";
import { marked } from "marked";
import sanitize from "sanitize-html";

const topics = [
  {
    id: "workplace",
    name: "科技职场",
    shortName: "职场",
    english: "Tech Workplace",
    group: "职场",
    description: "从日常协作到会议、汇报与交付",
    dir: "content/workplace",
    catalog: "catalog.json",
    sections: [
      {
        title: "工作场景",
        categories: [
          "日常沟通",
          "会议与决策",
          "协作与交付",
          "客户与商务",
          "产品与数据",
          "职业与管理",
        ],
      },
      {
        title: "查阅与练习",
        categories: ["词汇", "语法", "速查", "综合实战", "学习路线", "听力"],
      },
    ],
  },
  {
    id: "software-engineering",
    name: "软件工程",
    shortName: "工程",
    english: "Software Engineering",
    group: "技术",
    description: "从同事技术讨论到架构设计与面试",
    dir: "content/software-engineering",
    catalog: "catalog.json",
    sections: [
      { title: "日常工程沟通", categories: ["日常协作", "评审与排障"] },
      {
        title: "技术专题",
        categories: ["前端与后端", "业务与数据", "算法与 AI", "系统设计"],
      },
      {
        title: "面试与练习",
        categories: ["技术面试", "综合实战", "速查", "听力"],
      },
    ],
  },
  {
    id: "tv-series",
    name: "英文剧集",
    pageTitle: "跟英文剧集学英语",
    shortName: "剧集",
    english: "TV Series",
    group: "影视",
    description: "听懂角色对话、语气和言外之意",
    dir: "content/tv-series",
    catalog: "catalog.json",
    sections: [
      { title: "听懂与复述", categories: ["看剧方法", "日常口语"] },
      {
        title: "剧集专项",
        categories: ["权力的游戏 · 入门", "权力的游戏 · 分集"],
      },
      { title: "训练", categories: ["听力"] },
    ],
  },
  {
    id: "celebrity-interviews",
    name: "名人访谈",
    shortName: "访谈",
    english: "Celebrity Interviews",
    group: "影视",
    description: "从 Fallon、Conan 学追问、讲故事和听懂包袱",
    dir: "content/celebrity-interviews",
    catalog: "catalog.json",
    sections: [
      { title: "对话技巧", categories: ["主持与追问", "故事与幽默"] },
      { title: "节目精听", categories: ["官方素材", "听力"] },
    ],
  },
  {
    id: "cooking",
    name: "家庭烹饪",
    pageTitle: "家庭烹饪英语",
    shortName: "烹饪",
    english: "Home Cooking",
    group: "生活",
    description: "看懂食谱和烹饪视频，从市场买菜到备料、下锅与调味",
    dir: "content/cooking",
    catalog: "catalog.json",
    sections: [
      { title: "厨房实战", categories: ["看食谱与视频", "备料与工具", "火候与做法", "调味与补救", "食品安全"] },
      { title: "买菜与练习", categories: ["菜市场购物", "原版素材", "听力"] },
    ],
  },
  {
    id: "basketball",
    group: "运动",
    name: "篮球",
    english: "Basketball",
    description: "从 NBA 解说到场上沟通",
    dir: "content/basketball",
    practice: "basketball-practice.md",
  },
  {
    id: "football",
    group: "运动",
    name: "足球",
    english: "Football",
    description: "从战术复盘到球迷文化",
    dir: "content/football",
    practice: "practice.md",
    featured: {
      title: "英超解说专项",
      description: "实况表达、判罚、经典集锦与听力",
      lesson: "premier-league",
    },
    extras: [
      { file: "premier-league.md", category: "英超" },
      { file: "premier-league-commentary.md", category: "英超" },
      { file: "premier-league-format.md", category: "英超" },
      { file: "premier-league-match-labs.md", category: "英超" },
      { file: "premier-league-classic-highlights.md", category: "英超" },
      { file: "premier-league-listening.md", category: "英超" },
      { file: "build-up-clinic.md", category: "战术" },
      { file: "premier-league-set-pieces.md", category: "英超" },
      { file: "matchday-english.md", category: "英超" },
    ],
    playlists: [
      {
        id: "premier-league",
        name: "英超解说",
        lesson: "premier-league-listening",
      },
    ],
  },
  {
    id: "tennis",
    group: "运动",
    name: "网球",
    english: "Tennis",
    description: "从比分判读到双打配合",
    dir: "content/tennis",
    practice: "practice.md",
    extras: [
      { file: "point-construction.md", category: "战术" },
      { file: "match-report-lab.md", category: "新闻" },
      { file: "doubles-communication.md", category: "实战" },
    ],
  },
];
const categories = [
  "术语",
  "解说",
  "采访",
  "战术",
  "规则",
  "数据",
  "新闻",
  "文化",
  "听力",
];
const routes = new Map([["README.md", "#/"]]);
const lessons = [];
for (const topic of topics) {
  routes.set(`${topic.dir}/README.md`, `#/topic/${topic.id}`);
  const entries = topic.catalog
    ? JSON.parse(await readFile(`${topic.dir}/${topic.catalog}`, "utf8"))
    : (await readdir(topic.dir)).sort().flatMap((file) => {
        const number = file.match(/^(0[1-9])-/)?.[1];
        if (file === topic.practice) return [{ file, category: "实战" }];
        return number && file.endsWith(".md")
          ? [{ file, category: categories[Number(number) - 1] }]
          : [];
      });
  for (const { file, category } of [...entries, ...(topic.extras || [])]) {
    const source = `${topic.dir}/${file}`;
    const id = `${topic.id}/${basename(file, ".md")}`;
    const content = await readFile(source, "utf8");
    const heading = content.match(/^# (.+)$/m);
    if (!heading) throw new Error(`Missing title: ${source}`);
    if (routes.has(source)) throw new Error(`Duplicate entry: ${source}`);
    routes.set(source, `#/lesson/${id}`);
    lessons.push({
      id,
      topic: topic.id,
      category,
      title: heading[1],
      source,
      markdown: content.replace(heading[0], ""),
    });
  }
}

function decodeFragment(fragment) {
  try {
    return decodeURIComponent(fragment);
  } catch {
    return fragment;
  }
}

function slug(value) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M} _-]/gu, "")
    .replaceAll(" ", "-");
}
for (const lesson of lessons) {
  const uniqueIds = new Set();
  const html = sanitize(marked.parse(lesson.markdown, { async: false }), {
    allowedTags: [
      ...sanitize.defaults.allowedTags,
      "details",
      "summary",
      "del",
      "kbd",
      "input",
    ],
    allowedAttributes: {
      a: ["href"],
      "h*": ["id"],
      h2: ["id"],
      h3: ["id"],
      h4: ["id"],
      h5: ["id"],
      h6: ["id"],
      input: ["type", "disabled", "checked"],
    },
    allowedSchemes: ["https", "http"],
    allowProtocolRelative: false,
    transformTags: {
      a(tag, attrs) {
        const href = attrs.href || "";
        if (/^https?:\/\//i.test(href))
          return { tagName: tag, attribs: { href } };
        const [path, anchor] = href.split("#");
        if (!path && anchor)
          return {
            tagName: tag,
            attribs: {
              href: `#/lesson/${lesson.id}?at=${encodeURIComponent(decodeFragment(anchor))}`,
            },
          };
        const resolved = posix.normalize(
          posix.join(dirname(lesson.source), path),
        );
        const route = routes.get(resolved);
        return route
          ? {
              tagName: tag,
              attribs: {
                href:
                  route + (anchor ? `?at=${encodeURIComponent(decodeFragment(anchor))}` : ""),
              },
            }
          : { tagName: "span", attribs: {} };
      },
      ...Object.fromEntries(
        [2, 3, 4, 5, 6].map((level) => [
          `h${level}`,
          (tag, attrs) => ({ tagName: tag, attribs: attrs }),
        ]),
      ),
    },
  });
  lesson.html = html.replace(/<(h[2-6])>([\s\S]*?)<\/\1>/g, (_, tag, body) => {
    const stem = slug(
      sanitize(body, { allowedTags: [], allowedAttributes: {} }).replaceAll(
        "&amp;",
        "&",
      ),
    );
    let id = stem;
    let index = 0;
    while (uniqueIds.has(id)) id = `${stem}-${++index}`;
    uniqueIds.add(id);
    return `<${tag} id="${id}">${body}</${tag}>`;
  });
  lesson.search = sanitize(
    html.replace(/<\/(?:td|th|li|p|h[2-6]|summary)>/g, "$& "),
    { allowedTags: [], allowedAttributes: {} },
  )
    .replace(/\s+/g, " ")
    .trim();
}

const lessonRoutes = new Map(lessons.map((lesson) => [`#/lesson/${lesson.id}`, lesson]));
for (const lesson of lessons) {
  for (const [, href] of lesson.html.matchAll(/href="(#\/lesson\/[^"]+)"/g)) {
    const [route, query] = href.split("?");
    const target = lessonRoutes.get(route);
    const anchor = new URLSearchParams(query).get("at");
    if (!target || (anchor && !target.html.includes(`id="${anchor}"`))) {
      throw new Error(`Broken lesson link in ${lesson.id}: ${href}`);
    }
  }
}

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
const staticFiles = [
  "index.html",
  "style.css",
  "app.js",
  "navigation.js",
  "share-url.js",
  "page-language.js",
  "share.js",
  "share-image.js",
  "share-card.js",
  "talksprout-license.txt",
  "install.js",
  "install.html",
  "share.html",
  "qr.js",
  "search.js",
  "locale.js",
  "games.js",
  "game-state.js",
  "game-cards.json",
  "videos.js",
  "video-player.js",
  ...topics.map(({ id }) => `game-art/${id}.webp`),
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
];
for (const file of staticFiles) {
  await mkdir(`dist/${dirname(file)}`, { recursive: true });
  if (file === "qr.js") {
    await build({ entryPoints: ["src/qr.ts"], outfile: "dist/qr.js",
      bundle: true, external: ["./share-image.js"], platform: "browser", format: "esm", target: "es2022", minify: true });
  } else if (file.endsWith(".js")) {
    const input = await readFile(`src/${file.slice(0, -3)}.ts`, "utf8");
    const { code } = await transform(input, { loader: "ts", target: "es2022" });
    await writeFile(`dist/${file}`, code);
  } else if (file === "index.html") {
    const template = await readFile("src/index.html", "utf8");
    await writeFile("dist/index.html", template.replaceAll("__NAVIGATION__", navigation()).replace("__PRACTICE_SHORTCUTS__", practiceShortcuts()));
  } else {
    await cp(`${file === "style.css" ? "src" : file === "game-cards.json" ? "content/media" : "public"}/${file}`, `dist/${file}`);
  }
}
await cp("public/reopen.html", "dist/reopen.html");
const reopen = await transform(await readFile("src/reopen.ts", "utf8"), { loader: "ts", target: "es2022" });
await writeFile("dist/reopen.js", reopen.code);
const videoRows = JSON.parse(await readFile("content/media/videos.json", "utf8"));
const gameCards = JSON.parse(await readFile("content/media/game-cards.json", "utf8"));
const videoIds = new Set();
const videos = videoRows.map((row) => {
  const card = row.card && gameCards.find(({ id, mode }) => id === row.card && mode === "listen");
  if (row.card && !card) throw new Error(`Unknown video listening card: ${row.card}`);
  const id = card?.id ?? row.id;
  const lesson = card?.lesson ?? row.lesson;
  const topic = lesson?.split("/")[0];
  const source = card ? new URL(card.url) : new URL(`https://www.youtube.com/watch?v=${row.video}`);
  const publisher = card?.provider ?? row.publisher;
  if (!/^[a-z0-9-]+$/.test(id ?? "") || videoIds.has(id) ||
      !lessons.some((item) => item.id === lesson) ||
      source.hostname !== "www.youtube.com" || !/^[A-Za-z0-9_-]{11}$/.test(source.searchParams.get("v") || "") ||
      !publisher || ![row.title, row.cue].every((pair) => Array.isArray(pair) &&
        pair.length === 2 && pair.every((value) => typeof value === "string" && value.trim()))) {
    throw new Error(`Invalid video: ${id}`);
  }
  videoIds.add(id);
  return { id, topic, lesson, title: row.title, cue: row.cue, publisher, url: source.href,
    card: card?.id, fallbackUrl: card?.fallbackUrl, externalOnly: card?.externalOnly,
    premierLeague: card?.group === "英超" };
});
await writeFile("dist/videos.json", JSON.stringify(videos));
const contentFiles = ["search-index.json"];
await writeFile(
  "dist/search-index.json",
  JSON.stringify(lessons.map(({ id, search, html }) => ({
    id,
    search,
    headings: [...html.matchAll(/<h[2-6][^>]*>(.*?)<\/h[2-6]>/g)]
      .map(([, heading]) => heading.replace(/<[^>]+>/g, "")),
  }))),
);

let batch = {};
let batchSize = 0;
let contentPath = "content-1.json";
async function flushContent() {
  await writeFile(`dist/${contentPath}`, JSON.stringify(batch));
  contentFiles.push(contentPath);
  contentPath = `content-${contentFiles.length}.json`;
  batch = {};
  batchSize = 0;
}
const lessonIndex = [];
for (const { html, search, markdown, source, ...lesson } of lessons) {
  const size = Buffer.byteLength(html);
  if (batchSize && batchSize + size > 120_000) await flushContent();
  batch[lesson.id] = html;
  batchSize += size;
  lessonIndex.push({ ...lesson, contentPath });
}
if (batchSize) await flushContent();
await writeFile(
  "dist/library.json",
  JSON.stringify({
    topics: topics.map(
      ({
        id,
        name,
        shortName,
        english,
        description,
        group,
        sections,
        pageTitle,
        featured,
        playlists,
      }) => ({
        id,
        name,
        shortName,
        pageTitle,
        english,
        description,
        group,
        sections,
        featured,
        playlists,
      }),
    ),
    lessons: lessonIndex,
  }),
);
// Serve the same published lessons to AI clients without exposing private source archives.
const dataDir = "dist/ai/data";
await mkdir(`${dataDir}/lessons`, { recursive: true });
for (const { id, title, markdown, source } of lessons) {
  const output = `${dataDir}/lessons/${id}.md`;
  await mkdir(dirname(output), { recursive: true });
  const body = markdown.replace(/\]\(([^)\s]+)\)/g, (link, href: string) => {
    if (/^[a-z]+:/i.test(href)) return link;
    const [path, anchor] = href.split("#");
    const route = path ? routes.get(posix.normalize(posix.join(dirname(source), path))) : `#/lesson/${id}`;
    return route ? `](https://octopusgarage.github.io/scenebento/${route}${anchor ? `?at=${encodeURIComponent(decodeFragment(anchor))}` : ""})` : link;
  });
  const normalized = body.replace(/(\S) {2,}$/gm, "$1\\").replace(/[ \t]+$/gm, "");
  await writeFile(output, `# ${title}\n${normalized.trimStart()}`);
}
await cp("dist/search-index.json", `${dataDir}/search.json`);
await writeFile(`${dataDir}/index.json`, JSON.stringify({
  topics: topics.map(({ id, name, shortName, english }) => ({ id, name, shortName, english })),
  lessons: lessonIndex.map(({ id, topic, category, title }) => ({ id, topic, category, title })),
  media: [
    ...gameCards.filter(({ mode }) => mode === "listen").map(({ id, lesson, title, provider, url, locate }) => ({
      id, lesson, topic: lesson.split("/")[0], title, publisher: provider, url, cue: locate, type: "listening",
    })),
    ...videos.map(({ id, topic, lesson, title, publisher, url, cue }) => ({
      id, topic, lesson, title: title[0], publisher, url, cue: cue[0], type: "video",
    })),
  ],
}));
const files = [...staticFiles, "library.json", "videos.json", ...contentFiles];
const worker = await readFile("src/sw.ts", "utf8");
const hash = createHash("sha256").update(worker);
for (const file of files) hash.update(await readFile(`dist/${file}`));
await writeFile(
  "dist/sw.js",
  (await transform(worker, { loader: "ts", target: "es2022" })).code
    .replace("__VERSION__", hash.digest("hex").slice(0, 12))
    .replace("__FILES__", JSON.stringify(files)),
);
await writeFile("dist/.nojekyll", "");
console.log(
  `Built ${lessons.length} lessons.`,
);
