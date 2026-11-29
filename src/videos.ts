import { youtubeEmbed } from "./video-player.js";

const videoRoute = (topic, id = "") => {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (id) params.set("v", id);
  return "#/videos" + (params.size ? "?" + params.toString() : "");
};

export function renderVideos(root, { videos, topics, params, esc, icon, signal, translate }) {
  const t = (pair) => `<span lang="zh-CN">${esc(pair[0])}</span><span lang="en">${esc(pair[1])}</span>`;
  const topicNames = new Map(topics.map((topic) => [topic.id, topic.shortName || topic.name]));
  const filters = [["", "全部"], ["premier-league", "英超"], ...topicNames];
  const requested = params.get("topic") || "";
  const filter = filters.some(([id]) => id === requested) ? requested : "";
  const active = videos.find(({ id }) => id === params.get("v"));
  const filtered = videos.filter((video) =>
    !filter || (filter === "premier-league" ? video.premierLeague : video.topic === filter));
  const topicName = (video) => video.premierLeague ? "英超" : topicNames.get(video.topic);
  const sourceLink = (url, label) =>
    `<a class="outline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const cover = ({ topic }) =>
    `<img src="game-art/${esc(topic)}.webp" alt="" width="416" height="312" decoding="async">`;
  if (!active) {
    root.innerHTML = `<div class="video-library">
      <header class="page-head"><h1>视频</h1><p>看真实片段，练一句能用的英语。</p></header>
      <nav class="video-filters" aria-label="视频专题">${filters.map(([id, name]) =>
        `<a href="${videoRoute(id)}"${id === filter ? ' aria-current="page"' : ""}>${esc(name)}</a>`).join("")}</nav>
      ${params.has("v") ? '<p role="status">找不到这个视频。</p>' : ""}
      <div class="video-grid">${filtered.map((video) => `<a class="video-entry" data-video-id="${esc(video.id)}" href="${esc(videoRoute(filter, video.id))}">
        <div class="video-entry-art">${cover(video)}<span>${icon("play")}</span></div>
        <div><small><span>${esc(topicName(video))}</span> · ${esc(video.publisher)}</small><h2 class="video-bilingual" data-lesson-title>${t(video.title)}</h2></div>
      </a>`).join("") || "<p>这个专题暂无视频。</p>"}</div>
    </div>`;
    return;
  }

  const embed = !active.externalOnly && youtubeEmbed(active.url);
  root.innerHTML = `<section class="video-detail">
    <div class="breadcrumb"><a href="${esc(videoRoute(filter))}">视频</a><span>›</span><span>${esc(topicName(active))}</span></div>
    <header class="page-head"><h1 class="video-bilingual" data-lesson-title>${t(active.title)}</h1>
      <p>${esc(active.publisher)} · YouTube</p></header>
    ${embed ? `<div class="video-stage" id="video-stage">${cover(active)}
      <button type="button" class="video-load" aria-controls="video-frame" aria-expanded="false">${icon("play")}<span>观看视频</span></button>
      <div id="video-frame" hidden></div></div>
      <p class="video-online" role="status" hidden>连接网络后可播放视频。</p>
      <button type="button" class="outline video-close" hidden>关闭视频</button>`
      : `<div class="video-stage">${cover(active)}<a class="video-load" href="${esc(active.url)}" target="_blank" rel="noopener noreferrer">${icon("play")}<span>在 YouTube 打开</span></a></div>`}
    <div class="video-links">${embed ? sourceLink(active.url, "在 YouTube 打开") : ""}
      ${active.fallbackUrl ? sourceLink(active.fallbackUrl, "发布方网站") : ""}</div>
    <section class="video-practice"><h2>观看任务</h2><p class="video-bilingual" data-lesson-title>${t(active.cue)}</p>
      <div class="video-links">
        ${active.card ? `<a class="action" href="#/games?topic=${esc(active.topic)}&amp;mode=listen&amp;card=${esc(active.card)}">做听力题</a>` : ""}
        <a class="outline" href="#/lesson/${esc(active.lesson)}">查看课程</a>
      </div>
    </section>
  </section>`;
  if (!embed) return;

  const watch = root.querySelector(".video-load");
  const stop = root.querySelector(".video-close");
  const player = root.querySelector("#video-frame");
  const poster = root.querySelector("#video-stage img");
  const status = root.querySelector(".video-online");
  function close(restoreFocus = true) {
    player.replaceChildren();
    player.hidden = true;
    poster.hidden = watch.hidden = false;
    stop.hidden = true;
    watch.setAttribute("aria-expanded", "false");
    if (restoreFocus) watch.focus();
  }
  function updateNetwork() {
    const online = navigator.onLine;
    if (!online && !player.hidden) close(false);
    watch.disabled = !online;
    status.hidden = online;
  }
  watch.onclick = () => {
    if (!navigator.onLine || !player.hidden) return;
    const frame = document.createElement("iframe");
    frame.src = embed;
    frame.title = translate("视频播放器");
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allow = "fullscreen; picture-in-picture; encrypted-media";
    frame.allowFullscreen = true;
    player.append(frame);
    player.hidden = false;
    poster.hidden = watch.hidden = true;
    stop.hidden = false;
    watch.setAttribute("aria-expanded", "true");
    stop.focus({ preventScroll: true });
  };
  stop.onclick = () => close();
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !player.hidden) close();
  }, { signal });
  window.addEventListener("online", updateNetwork, { signal });
  window.addEventListener("offline", updateNetwork, { signal });
  updateNetwork();
}
