import { bindImageActions, clearImageDownload, setImageDownload } from "./share-image.js";
import { labelLanguageToggle, readLanguage, saveLanguage } from "./page-language.js";
import { publicPage } from "./share-url.js";
import { icon, navigation, practiceShortcuts } from "./navigation.js";
import { localize, translate } from "./locale.js";
import { createSearch, normalizeSearch } from "./search.js";

const main = document.querySelector("main");
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const title = (lesson) => lesson.title.replace(/^\d+\s*[·.\-–]\s*/, "");
// Import existing device progress once, without overwriting newer records.
try {
  const legacyPrefix = "eic:";
  for (const previous of Object.keys(localStorage).filter(key => key.startsWith(legacyPrefix))) {
    const current = `scenebento:${previous.slice(legacyPrefix.length)}`;
    if (localStorage.getItem(current) === null) localStorage.setItem(current, localStorage.getItem(previous));
    localStorage.removeItem(previous);
  }
} catch {
  // The app can still run when storage is unavailable.
}
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(`scenebento:${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(`scenebento:${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
let language = readLanguage();
const languageToggle = document.querySelector<HTMLButtonElement>("#language-toggle");
const localizeUI = (root = document.body) => localize(root, language);
function updateLanguage() {
  document.documentElement.lang = language;
  labelLanguageToggle(languageToggle, language);
  localizeUI();
  for (const table of main.querySelectorAll("article .table-scroll[aria-label]"))
    table.setAttribute("aria-label", translate("表格，可横向滚动", language));
  updateDocumentTitle();
}
let pageTitle = "SceneBento";
function updateDocumentTitle() {
  const label = pageTitle.replace(/ · SceneBento$/, "");
  document.title = language === "en" ? translate(label, language) : pageTitle;
}
languageToggle.addEventListener("click", () => {
  language = language === "en" ? "zh-CN" : "en";
  saveLanguage(language);
  updateLanguage();
});
updateLanguage();
function syncLanguage() {
  const saved = readLanguage();
  if (language === saved) return;
  language = saved;
  updateLanguage();
}
window.addEventListener("pageshow", event => { if (event.persisted) syncLanguage(); });
window.addEventListener("storage", event => { if (event.key === "scenebento:language") syncLanguage(); });

function readLessonIds(key) {
  const value = read(key, []);
  return new Set(Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);
}
const saved = readLessonIds("saved");
const completed = readLessonIds("completed");
let recent = read("recent", "");
let textSize = Math.max(15, Math.min(23, Number(read("textSize", 16)) || 16));
let library;
let currentRoute;
let gameView;
let searchLibrary;
const payloads = new Map();
let renderVersion = 0;
let videoView;
let videoListReturn;

function loadPayload(file: string) {
  if (!payloads.has(file)) {
    payloads.set(file, fetch(`./${file}`).then(async (response) => {
      if (!response.ok) throw new Error(`Unable to load ${file}`);
      return response.json();
    }).catch((error) => {
      payloads.delete(file);
      throw error;
    }));
  }
  return payloads.get(file);
}

async function prepareSearch() {
  if (searchLibrary) return;
  const rows: { id: string; search: string; headings: string[] }[] = await loadPayload("search-index.json");
  const index = new Map(rows.map((row) => [row.id, row]));
  searchLibrary ||= createSearch({
    topics: library.topics,
    lessons: library.lessons.map((lesson) => ({ ...lesson, ...index.get(lesson.id) })),
  });
}
let tableObserver;

function focusLessonAnchor(anchor) {
  let heading = document.getElementById(anchor);
  if (!heading) {
    try {
      heading = document.getElementById(decodeURIComponent(anchor));
    } catch {
      return;
    }
  }
  if (!heading || !main.contains(heading)) return;
  heading.closest("details")?.setAttribute("open", "");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: "start" });
}

const standalone =
  matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone;
if (standalone) {
  document.documentElement.classList.add("standalone");
  document.querySelector<HTMLMetaElement>('meta[name="viewport"]').content +=
    ", maximum-scale=1, user-scalable=no";
  document.addEventListener("gesturestart", (event) => event.preventDefault(), {
    passive: false,
  });
  document.addEventListener(
    "gesturechange",
    (event) => event.preventDefault(),
    { passive: false },
  );
}
function topicFor(id) {
  return library.topics.find((sport) => sport.id === id);
}
function byTopic(id) {
  return library.lessons.filter((lesson) => lesson.topic === id);
}
function nav(route) {
  const active = route.startsWith("/listen/")
    ? "/listen"
    : ["/search", "/listen", "/videos", "/saved", "/games"].includes(route)
      ? route
      : "/";
  const markup = navigation(active);
  document.querySelector("#desktop-nav").innerHTML = markup;
  document.querySelector("#mobile-nav").innerHTML = markup;
}
function artwork(topic) {
  if (topic.group === "运动") return court(topic);
  return `<div class="context-art ${topic.group === "技术" ? "engineering-art" : topic.group === "影视" ? "tv-art" : ""}" aria-hidden="true"><span></span><i></i><b></b></div>`;
}
function court(sport) {
  return `<div class="court ${sport.id}" aria-hidden="true"><div class="court-lines"><i></i><b></b><em></em></div></div>`;
}
function lessonRow(lesson, displayTopic = false) {
  return `<a class="lesson-row" href="#/lesson/${lesson.id}">
    <span class="lesson-tag">${esc(displayTopic ? topicFor(lesson.topic).name : lesson.category)}</span>
    <span class="lesson-name" data-lesson-title lang="zh-CN">${esc(title(lesson))}</span>
    <span class="row-arrow">${icon(completed.has(lesson.id) ? "check" : "arrow")}</span>
  </a>`;
}
function empty(message) {
  return `<p class="empty">${esc(message)}</p>`;
}

function home() {
  const current = library.lessons.find((lesson) => lesson.id === recent);
  const groups = [...new Set(["运动", "影视", "生活", "职场", "技术",
    ...library.topics.map(topic => topic.group)])].filter(group => library.topics.some(topic => topic.group === group));
  return `<section class="hero">
    <div><h1>学英语，<br><em>从场景开始。</em></h1>
    <p class="hero-copy">查表达、跟读音频，把学到的英语用在真实场景里。</p>
    <a class="action" href="#/search">${icon("search")} 搜索中英表达</a> <a class="outline" href="./ai/">AI 陪练</a></div>
    <div class="hero-art" aria-hidden="true"><div class="hero-context"><span></span><i></i><b></b></div></div>
  </section>
  ${practiceShortcuts()}
  ${current ? `<section class="resume"><div><span>继续学习</span><strong data-lesson-title lang="zh-CN">${esc(title(current))}</strong></div><a href="#/lesson/${current.id}" aria-label="继续学习">${icon("arrow")}</a></section>` : ""}
  ${groups
    .map((group) => {
      const topics = library.topics.filter((topic) => topic.group === group);
      return `<section class="block"><div class="section-title"><h2>${esc(group)}</h2><span>${topics.length} 个专题</span></div>
    <div class="topic-grid ${topics.length === 1 ? "single-topic" : ""}">${topics
      .map(
        (topic) => `<a class="sport-card" href="#/topic/${topic.id}">
    ${artwork(topic)}<div class="card-body"><span class="english">${esc(topic.english)}</span><h3>${esc(topic.name)}</h3><p>${esc(topic.description)}</p>
    <span class="card-meta"><span>${byTopic(topic.id).length} 个章节与练习</span>${icon("arrow")}</span></div></a>`,
      )
      .join("")}</div></section>`;
    })
    .join("")}`;
}
function topicPage(topic, category) {
  const lessons = byTopic(topic.id);
  const finished = lessons.filter((lesson) => completed.has(lesson.id)).length;
  const available = [...new Set(lessons.map((lesson) => lesson.category))];
  if (category && !available.includes(category)) category = "";
  const visible = category
    ? lessons.filter((lesson) => lesson.category === category)
    : lessons;
  const categoryUrl = (value) =>
    `#/topic/${topic.id}${value ? `?category=${encodeURIComponent(value)}` : ""}`;
  const showSections = Boolean(topic.sections?.length);
  const pageNavigation = showSections
    ? category
      ? `<div class="section-title topic-selection"><h2>${esc(category)}</h2><a href="${categoryUrl("")}">全部分类 ${icon("arrow")}</a></div>`
      : topic.sections
          .map(
            (section) => `
      <section class="topic-section"><div class="section-title"><h2>${esc(section.title)}</h2></div>
      <div class="category-grid">${section.categories
        .map((item) => {
          const count = lessons.filter(
            (lesson) => lesson.category === item,
          ).length;
          return `<a href="${categoryUrl(item)}"><strong>${esc(item)}</strong><span>${count} 个</span>${icon("arrow")}</a>`;
        })
        .join("")}</div></section>`,
          )
          .join("")
    : `<div class="chips" aria-label="按分类筛选">${["", ...available].map((item) => `<a href="${categoryUrl(item)}"${item === category ? ' aria-current="page"' : ""}>${esc(item || "全部")}</a>`).join("")}</div>`;
  return `<div class="breadcrumb"><a href="#/">专题</a><span>›</span><span>${esc(topic.group)}</span>${category ? `<span>›</span><a href="${categoryUrl("")}">${esc(topic.name)}</a>` : ""}</div>
  <section class="sport-banner"><div><span class="kicker">${esc(topic.english)}</span><h1>${esc(topic.pageTitle || `${topic.name}英语`)}</h1>
    <p>${esc(topic.description)}</p></div>${artwork(topic)}</section>
  <div class="progress-line"><progress aria-label="专题学习进度" value="${finished}" max="${lessons.length}"></progress><span>${finished} / ${lessons.length} 已学</span></div>
  ${topic.featured && !category ? `<a class="topic-featured" href="#/lesson/${topic.id}/${esc(topic.featured.lesson)}"><span><strong>${esc(topic.featured.title)}</strong><small>${esc(topic.featured.description)}</small></span>${icon("arrow")}</a>` : ""}
  ${pageNavigation}
  ${showSections && !category ? "" : `<div class="lesson-list">${visible.map((lesson) => lessonRow(lesson)).join("")}</div>`}`;
}

function lessonPage(lesson, fromGame) {
  const sport = topicFor(lesson.topic);
  const siblings = byTopic(sport.id);
  const index = siblings.indexOf(lesson);
  recent = lesson.id;
  write("recent", recent);
  return `<div class="reader"><div class="breadcrumb"><a href="#/">专题</a><span>›</span><a href="#/topic/${sport.id}">${esc(sport.name)}</a><span>›</span><span>${esc(lesson.category)}</span></div>
    <header class="reader-head"><span class="kicker">${esc(sport.english)}</span><h1 data-lesson-title lang="zh-CN">${esc(title(lesson))}</h1>
      <div class="reader-tools">${fromGame && gameView ? `<a class="outline" href="#/games${gameView.query ? `?${esc(gameView.query)}` : ""}">返回本局</a>` : ""}<button class="outline" type="button" data-save>${icon("bookmark")} <span>${saved.has(lesson.id) ? "已收藏" : "收藏"}</span></button>
      <div class="size-tools" role="group" aria-label="正文字号"><button type="button" data-size="-1" aria-label="缩小正文字号">A−</button><button type="button" data-size="1" aria-label="增大正文字号">A+</button></div></div></header>
    <details class="contents" hidden><summary>本章目录</summary><ul></ul></details>
    <article class="prose">${lesson.html}</article>
    <div class="reader-end"><a class="outline" href="#/games?topic=${esc(sport.id)}&amp;lesson=${encodeURIComponent(lesson.id)}">练习本专题</a><button class="action" type="button" data-complete>${icon("check")} <span>${completed.has(lesson.id) ? "已标记学完" : "标记学完"}</span></button>
    ${siblings[index + 1] ? `<a class="outline next" href="#/lesson/${siblings[index + 1].id}">下一章 ${icon("arrow")}</a>` : `<a class="outline next" href="#/topic/${sport.id}">返回专题 ${icon("arrow")}</a>`}</div>
  </div>`;
}
function setupLesson(lesson, anchor) {
  const article = main.querySelector("article");
  const sizeButtons = [...main.querySelectorAll<HTMLButtonElement>("[data-size]")];
  const updateSize = () => {
    article.style.setProperty("--reading-size", `${textSize}px`);
    for (const button of sizeButtons)
      button.disabled =
        Number(button.dataset.size) < 0 ? textSize <= 15 : textSize >= 23;
  };
  for (const button of sizeButtons)
    button.onclick = () => {
      textSize += Number(button.dataset.size);
      write("textSize", textSize);
      updateSize();
    };
  updateSize();
  tableObserver = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const wrapper = (target.matches("table") ? target.parentElement : target) as HTMLElement;
      const overflow = wrapper.scrollWidth > wrapper.clientWidth + 1;
      if (overflow) {
        wrapper.tabIndex = 0;
        wrapper.setAttribute("role", "region");
        wrapper.setAttribute("aria-label", translate("表格，可横向滚动", language));
      } else {
        wrapper.removeAttribute("tabindex");
        wrapper.removeAttribute("role");
        wrapper.removeAttribute("aria-label");
      }
    }
  });
  for (const table of article.querySelectorAll("table")) {
    const wrap = document.createElement("div");
    wrap.className = "table-scroll";
    if (table.rows[0]?.cells.length <= 2) wrap.classList.add("compact-table");
    table.replaceWith(wrap);
    wrap.append(table);
    tableObserver.observe(wrap);
    tableObserver.observe(table);
  }
  const toc = main.querySelector<HTMLDetailsElement>(".contents");
  const headings = [...article.querySelectorAll("h2[id]")];
  const sourceContents = headings.find((heading) => heading.textContent.trim() === "目录");
  const sourceList = sourceContents?.nextElementSibling as HTMLElement | undefined;
  if (sourceList?.matches("ol, ul")) {
    toc.hidden = false;
    sourceList.dataset.sourceToc = "";
    toc.querySelector("ul").replaceWith(sourceList);
    toc.id = sourceContents.id;
    sourceContents.remove();
  } else if (headings.length > 1) {
    toc.hidden = false;
    toc.querySelector("ul").innerHTML = headings
      .map(
        (heading) =>
          `<li><a data-source-toc href="#/lesson/${lesson.id}?at=${encodeURIComponent(heading.id)}">${esc(heading.textContent)}</a></li>`,
      )
      .join("");
  }
  for (const [attribute, state, storageKey, labels] of [
    ["save", saved, "saved", ["收藏", "已收藏"]],
    ["complete", completed, "completed", ["标记学完", "已标记学完"]],
  ] as const) {
    const button = main.querySelector<HTMLButtonElement>(`[data-${attribute}]`);
    button.setAttribute("aria-pressed", String(state.has(lesson.id)));
    button.onclick = () => {
      if (state.has(lesson.id)) state.delete(lesson.id);
      else state.add(lesson.id);
      write(storageKey, [...state]);
      button.setAttribute("aria-pressed", String(state.has(lesson.id)));
      button.querySelector("span").textContent =
        labels[Number(state.has(lesson.id))];
      localizeUI(button);
    };
  }
  if (anchor) focusLessonAnchor(anchor);
}
const searchState = { query: "", sport: "", limit: 16 };
function searchPage() {
  return `<section class="page-head"><h1>搜索表达</h1><p>查找中英术语、例句和对话。</p></section>
  <div class="search-controls"><label class="search-field">${icon("search")}<input type="search" aria-label="搜索章节和正文" placeholder="例如：越位、follow-up、转小火" value="${esc(searchState.query)}"></label></div>
  <div class="segmented" role="group" aria-label="按专题筛选">${[{ id: "", name: "全部" }, ...library.topics].map((sport) => `<button type="button" data-filter="${sport.id}" aria-pressed="${sport.id === searchState.sport}">${sport.shortName || sport.name}</button>`).join("")}</div>
  <p class="result-count" role="status"></p><div class="lesson-list search-results"></div><button class="outline more-results" type="button" hidden>显示更多结果</button>`;
}
function setupSearch() {
  const input = main.querySelector("input");
  const filters = [...main.querySelectorAll<HTMLButtonElement>("[data-filter]")];
  const more = main.querySelector<HTMLButtonElement>(".more-results");
  let updateVersion = 0;
  const update = async () => {
    searchState.query = input.value;
    const version = ++updateVersion;
    if (input.value.trim() && !searchLibrary) {
      main.querySelector(".result-count").textContent = "正在载入搜索索引…";
      localizeUI(main);
      try {
        await prepareSearch();
      } catch {
        if (input.isConnected) {
          main.querySelector(".result-count").textContent = "搜索索引载入失败。请检查网络后重试。";
          localizeUI(main);
        }
        return;
      }
      if (!input.isConnected || version !== updateVersion) return;
    }
    const { phrase: query, lessons: matches } = input.value.trim()
      ? searchLibrary(input.value, searchState.sport)
      : { phrase: "", lessons: searchState.sport ? byTopic(searchState.sport) : library.lessons };
    more.hidden = matches.length <= searchState.limit;
    main.querySelector(".result-count").textContent =
      `${matches.length} 个章节`;
    main.querySelector(".search-results").innerHTML =
      matches
        .slice(0, searchState.limit)
        .map((lesson) => {
          if (!query) return lessonRow(lesson, true);
          const normalized = normalizeSearch(lesson.search);
          const offset = normalized.length === lesson.search.length
            ? normalized.indexOf(query)
            : -1;
          if (offset < 0) return lessonRow(lesson, true);
          const before = lesson.search.slice(0, offset);
          const after = lesson.search.slice(offset + query.length);
          const left = before.slice(-42).replace(/^\w+\s/u, "");
          const right = after.slice(0, 68).replace(/\s+\w+$/u, "");
          const match = lesson.search.slice(offset, offset + query.length);
          return `<div class="search-result">${lessonRow(lesson, true)}<p data-lesson-title lang="zh-CN">${left.length < before.length ? "…" : ""}${esc(left)}<mark>${esc(match)}</mark>${esc(right)}${right.length < after.length ? "…" : ""}</p></div>`;
        })
        .join("") || empty("没有匹配章节。试试简短关键词或切换专题。");
    localizeUI(main);
  };
  const changed = () => {
    searchState.limit = 16;
    update();
  };
  input.addEventListener("input", (event) => {
    if (!event.isComposing) changed();
  });
  input.addEventListener("compositionend", changed);
  more.addEventListener("click", async (event) => {
    const previousLimit = searchState.limit;
    searchState.limit += 16;
    await update();
    if (more.isConnected && (event.detail === 0 || more.hidden))
      main.querySelectorAll<HTMLElement>(".search-results .lesson-row")[previousLimit]?.focus();
  });
  for (const button of filters)
    button.addEventListener("click", () => {
      searchState.sport = button.dataset.filter;
      searchState.limit = 16;
      for (const item of filters)
        item.setAttribute("aria-pressed", String(item === button));
      update();
    });
  update();
}
function listenPage(topic, playlistId, cards) {
  const listeningCards = cards.filter((card) => card.mode === "listen");
  const byTopicId = (id) => listeningCards.filter((card) => card.lesson.startsWith(`${id}/`));
  if (!topic) {
    const groups = [...new Set(library.topics.map(({ group }) => group))];
    return `<section class="page-head"><h1>听力</h1><p>选择专题，再按场景练习。</p></section>
      <div class="listen-picker">${groups.map((group) =>
        `<section class="listen-category"><h2>${esc(group)}</h2>${library.topics.filter((item) => item.group === group).map((item) =>
          `<a class="listen-sport" href="#/listen/${item.id}">${artwork(item)}<div><strong>${esc(item.name)}</strong><span>${byTopicId(item.id).length} 段听力</span></div>${icon("arrow")}</a>`,
        ).join("")}</section>`,
      ).join("")}</div>`;
  }
  const selected = byTopicId(topic.id).filter((card) => playlistId !== "premier-league" || card.group === "英超");
  const groups = [...new Set(selected.map(({ group }) => group))];
  return `<div class="listen-view">
    <div class="breadcrumb"><a href="#/listen">听力</a><span>›</span><span>${esc(topic.name)}</span></div>
    <section class="listen-heading"><h1>${playlistId === "premier-league" ? "英超解说" : esc(topic.name)}听力</h1></section>
    <nav class="segmented" aria-label="切换听力专题">${library.topics.map((item) =>
      `<a href="#/listen/${item.id}"${item === topic ? ' aria-current="page"' : ""}>${esc(item.shortName || item.name)}</a>`,
    ).join("")}</nav>
    ${topic.id === "football" ? `<nav class="chips" aria-label="切换听力分组">
      <a href="#/listen/football"${playlistId !== "premier-league" ? ' aria-current="page"' : ""}>全部</a>
      <a href="#/listen/football?playlist=premier-league"${playlistId === "premier-league" ? ' aria-current="page"' : ""}>英超</a>
    </nav>` : ""}
    ${groups.map((group) => `<section class="track-group"><h2>${esc(group)}</h2><div class="track-list">${selected.filter((card) => card.group === group).map((card) =>
      `<a class="track" href="#/games?topic=${topic.id}&amp;mode=listen&amp;card=${encodeURIComponent(card.id)}">
        <span class="track-icon">${icon("play")}</span><span><strong data-lesson-title>${esc(card.title)}</strong><small class="listen-provider">${esc(card.provider)}</small></span>
        <span class="row-arrow">${icon("arrow")}</span></a>`,
    ).join("")}</div></section>`).join("")}</div>`;
}
function savedPage() {
  const sections = library.topics
    .map((sport) => {
      const lessons = byTopic(sport.id).filter((lesson) =>
        saved.has(lesson.id),
      );
      return lessons.length
        ? `<section class="track-group"><h2>${sport.name}</h2><div class="lesson-list">${lessons.map((lesson) => lessonRow(lesson)).join("")}</div></section>`
        : "";
    })
    .join("");
  return `<section class="page-head"><h1>收藏</h1><p>收藏与学习进度保存在这台设备上。</p></section>
  ${sections || empty("还没有收藏。在章节里点「收藏」，就能从这里回来。")}`;
}
async function render() {
  const version = ++renderVersion;
  videoView?.abort();
  videoView = undefined;
  const [route, query] = (location.hash.slice(1) || "/").split("?");
  const params = new URLSearchParams(query);
  const selectedVideo = route === "/videos" ? params.get("v") : null;
  const videoTopic = params.get("topic") || "";
  if (selectedVideo && main.querySelector(".video-library")) {
    videoListReturn = { topic: videoTopic, id: selectedVideo, scroll: window.scrollY };
  }
  const restoreVideoList = route === "/videos" && !selectedVideo && main.querySelector(".video-detail") &&
    videoListReturn?.topic === videoTopic ? videoListReturn : null;
  const lesson =
    route.startsWith("/lesson/") &&
    library.lessons.find((item) => item.id === route.slice(8));
  const anchor = params.get("at");
  if (lesson && currentRoute === route && anchor && main.querySelector("article")) {
    focusLessonAnchor(anchor);
    return;
  }
  currentRoute = route;
  tableObserver?.disconnect();
  tableObserver = undefined;
  const topicPrefix = ["/topic/", "/sport/"].find((prefix) =>
    route.startsWith(prefix),
  );
  const topic = topicPrefix && topicFor(route.slice(topicPrefix.length));
  const listeningSport =
    route.startsWith("/listen/") && topicFor(route.slice(8));
  const listening = route === "/listen" || listeningSport;
  nav(route);
  if (route === "/videos") {
    main.innerHTML = '<p class="loading" role="status">正在载入视频…</p>';
    pageTitle = "视频 · SceneBento";
    window.scrollTo(0, 0);
    updateLanguage();
    try {
      const [{ renderVideos }, videos] = await Promise.all([import("./videos.js"), loadPayload("videos.json")]);
      if (version !== renderVersion) return;
      videoView = new AbortController();
      renderVideos(main, {
        videos, topics: library.topics, params, esc, icon, signal: videoView.signal,
        translate: (text) => translate(text, language),
      });
      updateLanguage();
      main.focus({ preventScroll: true });
      if (restoreVideoList) {
        main.querySelector<HTMLElement>(`[data-video-id="${CSS.escape(restoreVideoList.id)}"]`)?.focus({ preventScroll: true });
        window.scrollTo(0, restoreVideoList.scroll);
        videoListReturn = null;
      }
    } catch {
      if (version !== renderVersion) return;
      main.innerHTML = '<p class="empty" role="alert">资料加载失败。<button type="button" class="outline">重试</button></p>';
      main.querySelector("button").onclick = render;
      localizeUI(main);
    }
    return;
  }
  if (route === "/games") {
    if (gameView && gameView.query === (query || "")) {
      main.replaceChildren(gameView.element);
      pageTitle = "场景挑战 · SceneBento";
      window.scrollTo(0, 0);
      updateLanguage();
      main.focus({ preventScroll: true });
      return;
    }
    main.innerHTML = '<div class="loading" role="status">正在载入游戏…</div>';
    pageTitle = "场景挑战 · SceneBento";
    window.scrollTo(0, 0);
    updateLanguage();
    try {
      const [{ setupGames }, cards] = await Promise.all([import("./games.js"), loadPayload("game-cards.json")]);
      if (version !== renderVersion) return;
      main.innerHTML = '<div id="game-view"></div>';
      const element = main.querySelector<HTMLElement>("#game-view");
      gameView = { query: query || "", element };
      setupGames(element, {
        cards, topics: library.topics, initialTopic: params.get("topic"), initialMode: params.get("mode"), initialCard: params.get("card"), lesson: params.get("lesson"),
        read, write, esc, localize: localizeUI,
      });
      main.focus({ preventScroll: true });
    } catch {
      if (version !== renderVersion) return;
      main.innerHTML = '<p class="empty" role="alert">游戏载入失败。<button type="button" class="outline">重试</button></p>';
      main.querySelector("button").onclick = render;
      localizeUI(main);
    }
    return;
  }
  if (lesson && !lesson.html) {
    main.innerHTML = `<section class="reader"><header class="reader-head"><h1 data-lesson-title lang="zh-CN">${esc(title(lesson))}</h1></header><p class="loading" role="status">正在载入正文…</p></section>`;
    localizeUI();
    window.scrollTo(0, 0);
    try {
      lesson.html = (await loadPayload(lesson.contentPath))[lesson.id];
      if (!lesson.html) throw new Error("Lesson body missing");
    } catch {
      if (version === renderVersion) {
        main.querySelector(".loading").outerHTML = '<p class="empty" role="alert">正文载入失败。请检查网络后 <button class="outline" type="button">重试</button>。</p>';
        main.querySelector<HTMLButtonElement>(".empty button").onclick = render;
        localizeUI(main);
      }
      return;
    }
    if (version !== renderVersion) return;
  }
  let listeningCards;
  if (listening) {
    main.innerHTML = '<div class="loading" role="status">正在载入游戏…</div>';
    localizeUI(main);
    try {
      listeningCards = await loadPayload("game-cards.json");
    } catch {
      if (version === renderVersion) {
        main.innerHTML = '<p class="empty" role="alert">资料加载失败。<button type="button" class="outline">重试</button></p>';
        main.querySelector("button").onclick = render;
        localizeUI(main);
      }
      return;
    }
    if (version !== renderVersion) return;
  }
  main.innerHTML = lesson
    ? lessonPage(lesson, params.get("from") === "game")
    : topic
      ? topicPage(topic, params.get("category") || "")
      : route === "/search"
        ? searchPage()
        : listening
          ? listenPage(listeningSport, params.get("playlist"), listeningCards)
          : route === "/saved"
            ? savedPage()
            : home();
  pageTitle = lesson
    ? `${title(lesson)} · SceneBento`
    : topic
      ? `${topic.pageTitle || `${topic.name}英语`} · SceneBento`
      : listening
        ? `${listeningSport ? listeningSport.name : ""}听力 · SceneBento`
        : "SceneBento";
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
  if (lesson) setupLesson(lesson, anchor);
  if (route === "/search") setupSearch();
  updateLanguage();
}
const shareDialog = document.querySelector<HTMLDialogElement>("#share-dialog");
const shareInput = shareDialog.querySelector<HTMLInputElement>("input");
const shareStatus = shareDialog.querySelector<HTMLElement>("[role=status]");
const shareImage = shareDialog.querySelector<HTMLImageElement>("[data-share-qr]");
const shareDownload = shareDialog.querySelector<HTMLAnchorElement>("[data-download-qr]");
const shareHint = shareDialog.querySelector<HTMLElement>("[data-save-hint]");
const refreshImageShare = bindImageActions(shareDownload, shareDialog.querySelector("[data-share-image]"),
  () => { shareImage.scrollIntoView({ block: "nearest" }); },
  (english, chinese) => { shareStatus.textContent = language === "en" ? english : chinese; });
const cardDownload = shareDialog.querySelector<HTMLAnchorElement>("[data-download-card]");
const cardPreview = shareDialog.querySelector<HTMLImageElement>("[data-card-preview]");
const refreshCardShare = bindImageActions(cardDownload, shareDialog.querySelector("[data-share-card]"),
  () => { cardPreview.scrollIntoView({ block: "nearest" }); },
  (english, chinese) => { shareStatus.textContent = language === "en" ? english : chinese; });
let dialogSelection = 0;
shareDialog.addEventListener("close", () => {
  if (shareDialog.open) return;
  dialogSelection++;
  clearImageDownload(shareDownload);
  shareImage.removeAttribute("src");
  clearImageDownload(cardDownload);
  cardPreview.removeAttribute("src");
});
const shareLink = document.querySelector<HTMLAnchorElement>("#share");
shareLink.onclick = event => {
  const shared = publicPage(new URL("./", location.href), location.hash);
  const page = new URL("share.html", shared);
  page.searchParams.set("page", shared.hash);
  shareLink.href = page.href;
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (typeof shareDialog.showModal !== "function") return;
  try {
    shareDialog.showModal();
  } catch {
    return;
  }
  event.preventDefault();
  shareDialog.querySelector<HTMLAnchorElement>("[data-share-page]").href = page.href;
  shareImage.hidden = shareHint.hidden = cardPreview.hidden = true;
  clearImageDownload(cardDownload);
  refreshCardShare();
  clearImageDownload(shareDownload);
  refreshImageShare();
  const revision = ++dialogSelection;
  const url = shared.href;
  const current = () => revision === dialogSelection && shareDialog.open;
  void import("./qr.js").then(async ({ renderQr }) => {
    if (!current()) return;
    await renderQr(url, shareImage, shareDownload, current);
    if (!current()) return;
    shareHint.hidden = shareImage.hidden;
    refreshImageShare();
    try {
      const { renderShareCard } = await import("./share-card.js");
      const canvas = await renderShareCard(url, language, shareImage);
      await setImageDownload(canvas, cardDownload, current);
      if (!current()) return;
      cardPreview.src = cardDownload.href;
      cardPreview.hidden = false;
      refreshCardShare();
    } catch {
      if (current()) shareStatus.textContent = language === "en"
        ? "The invitation card could not be created. You can still download the QR code."
        : "邀请卡生成失败，仍可下载二维码。";
    }
  }).catch(() => {
    if (current()) shareStatus.textContent = translate("二维码暂不可用，仍可复制链接。", language);
  });
  shareInput.value = shared.href;
  shareStatus.textContent = "";
};
async function copySharedLink(fromSystemShare = false) {
  const revision = dialogSelection;
  const announce = (english: string, chinese: string) => {
    if (revision === dialogSelection && shareDialog.open)
      shareStatus.textContent = language === "en" ? english : chinese;
  };
  try {
    await navigator.clipboard.writeText(shareInput.value);
    if (fromSystemShare) announce("System share is unavailable. Link copied.", "系统分享不可用，已复制链接。");
    else announce("Link copied", "已复制链接");
  } catch {
    if (revision !== dialogSelection || !shareDialog.open) return;
    shareInput.focus();
    shareInput.select();
    if (fromSystemShare) announce("System share is unavailable. Copy the selected link.", "系统分享不可用，请手动复制选中的链接。");
    else announce("Link selected. Copy it manually.", "链接已选中，可手动复制。");
  }
}
shareDialog.querySelector<HTMLButtonElement>("[data-copy-link]").onclick = () => { void copySharedLink(); };
const systemShare = shareDialog.querySelector<HTMLButtonElement>("[data-share-link]");
systemShare.hidden = typeof navigator.share !== "function";
systemShare.onclick = async () => {
  if (systemShare.disabled) return;
  const revision = dialogSelection;
  systemShare.disabled = true;
  try {
    await navigator.share({ title: "SceneBento", url: shareInput.value });
  } catch (error) {
    if (error?.name !== "AbortError" && revision === dialogSelection && shareDialog.open)
      await copySharedLink(true);
  } finally {
    systemShare.disabled = false;
  }
};
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
async function registerOfflineWorker() {
  const workers = navigator.serviceWorker;
  const registration = await workers.register("./sw.js", { updateViaCache: "none" });
  const notice = document.querySelector<HTMLElement>("#update-notice");
  const button = notice.querySelector("button");
  const showWaiting = () => {
    notice.hidden = !(registration.waiting && workers.controller);
  };
  showWaiting();
  registration.addEventListener("updatefound", () => {
    registration.installing?.addEventListener("statechange", showWaiting);
  });
  let reloading = false;
  button.addEventListener("click", () => {
    if (!registration.waiting) {
      location.reload();
      return;
    }
    reloading = true;
    button.disabled = true;
    registration.waiting.postMessage("activate-update");
  });
  workers.addEventListener("controllerchange", () => {
    if (reloading) location.reload();
    else showWaiting();
  });
}
try {
  library = await loadPayload("library.json");
  window.addEventListener("hashchange", render);
  await render();
  if ("serviceWorker" in navigator)
    registerOfflineWorker().catch(console.warn);
} catch {
  main.innerHTML =
    '<p class="empty" role="alert">资料加载失败。请联网后 <a href="./">重新打开</a>。</p>';
  localizeUI(main);
}
