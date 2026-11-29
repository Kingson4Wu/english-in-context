interface GameCard {
  id: string; lesson: string; mode: string; title?: string; answer: string; prompt: string; clue: string;
  url?: string; externalOnly?: boolean; options?: string[]; provider?: string; locate?: string;
  aliases?: string[]; fallbackUrl?: string; alt?: string; dialogue?: string[];
}
interface GameOptions {
  cards: GameCard[]; topics: { id: string; name: string; shortName?: string }[];
  initialTopic?: string; initialMode?: string; initialCard?: string; lesson?: string;
  read: <T>(key: string, fallback: T) => T; write: (key: string, value: unknown) => boolean;
  esc: (value: unknown) => string; localize: (element: HTMLElement) => void;
}
import { youtubeEmbed } from "./video-player.js";
import { sameAnswer, shuffle, selectCards, createMixedRound, createReviewStore } from "./game-state.js";

const modes = [
  ["mixed", "混合挑战", "每局随机组合选择、翻卡、猜词、听力和猫咪题。"],
  ["cats", "猫咪情境题", "看图辨词，或替两只猫接一句。"],
  ["choice", "场景选择卡", "读情境，从三个表达里选一个。"],
  ["flip", "先猜后翻", "先说出英文，再翻卡对照。"],
  ["guess", "线索猜词", "读线索，输入英文词或短语。"],
  ["listen", "听力竞猜", "听比赛、访谈和对白，回来答题。"],
  ["pair", "卡片配对", "把英文表达和中文意思连起来。"],
];
const gameArt = (topic) => `game-art/${topic || "workplace"}.webp`;
const clipEmbed = (card: GameCard) => card.externalOnly ? "" : youtubeEmbed(card.url);
const label = (mode) => modes.find(([key]) => key === mode)?.[1] || modes[0][1];

export function setupGames(root: HTMLElement, { cards, topics, initialTopic, initialMode, initialCard, lesson, read, write, esc, localize }: GameOptions) {
  let topic = topics.some(({ id }) => id === initialTopic) ? initialTopic : "";
  const reviewStore = createReviewStore(cards, read, write);
  let review = {};
  let deck: GameCard[] = [];
  let mixedMethods = new Map();
  let sessionHistory = [];
  let mode = "mixed";
  let index = 0;
  let scored = 0;
  let correct = 0;
  let recalled = 0;
  let skipped = 0;
  let retry = new Set();
  let feedback = null;
  let answerAvailableAt = 0;
  let startedReview = false;
  let paired = new Set();
  let pairErrors = new Set();
  let left: GameCard[] = [];
  let right: GameCard[] = [];
  let selected = [null, null];
  let pairMessage = "";
  let pairMotion = null;
  let attemptMode = "";
  let options = [];
  const text = (value) => `<span data-lesson-title>${esc(value)}</span>`;
  const button = (action, title, className = "outline", disabled = false) =>
    `<button type="button" class="${className}" data-game-action="${action}"${disabled ? " disabled" : ""}>${title}</button>`;
  const source = (id) => `<a class="outline" href="#/lesson/${esc(id)}?from=game">回看课程</a>`;
  const panel = (html, focus = false) => {
    root.innerHTML = `<div class="game-shell">${html}</div>`;
    localize(root);
    if (focus) {
      root.closest("main")?.scrollTo(0, 0);
      root.querySelector<HTMLElement>("[data-game-focus]")?.focus({ preventScroll: true });
    }
  };
  const meter = (step, previous = step) => `<div class="game-progress" role="progressbar" aria-label="本局进度"
      aria-valuenow="${step}" aria-valuemin="0" aria-valuemax="${deck.length}">
      <span style="--progress:${step / deck.length};--previous:${previous / deck.length}"></span></div>`;
  const heading = (value) => `<h1 tabindex="-1" data-game-focus>${value}</h1>`;
  const renderMenu = () => {
    const count = Object.keys(reviewStore.snapshot()).length;
    panel(`<header class="page-head game-intro"><div>${heading("场景挑战")}<p>选一个场景，用几道短题练回忆和听辨。</p></div>
      <img class="game-intro-art" src="${gameArt(topic)}" alt="" width="416" height="312" decoding="async">
      </header>
      ${count ? `<button type="button" class="game-review" data-game-action="review"><strong>复练错题</strong><span>${count} 题</span></button>` : ""}
      <fieldset class="game-topics"><legend>选择专题</legend><div class="segmented">
        ${[{ id: "", name: "全部" }, ...topics].map(({ id, name, shortName }) =>
          `<button type="button" data-game-topic="${id}" aria-pressed="${id === topic}">${esc(shortName || name)}</button>`,
        ).join("")}
      </div></fieldset>
      <div class="game-modes">${modes.map(([id, name, detail]) =>
        `<button type="button" data-game-mode="${id}"><strong>${name}</strong><span>${detail}</span><span aria-hidden="true">↗</span></button>`,
      ).join("")}</div>`);
  };
  const saveResult = (card, method, outcome) => {
    reviewStore.record(card.id, method, outcome);
    if (outcome === false) retry.add(card.id);
  };
  const renderFinish = () => panel(`
    <header class="page-head game-finish">
      ${correct + recalled > 0 ? '<span class="game-finish-mark" aria-hidden="true">✦</span>' : ""}
      ${heading("本局完成")}
    </header>
    <dl class="game-results">
      <div><dt>客观题答对</dt><dd>${correct} / ${scored}</dd></div>
      <div><dt>自评记得</dt><dd>${recalled}</dd></div>
      <div><dt>本局待复练</dt><dd>${retry.size}</dd></div>
      <div><dt>跳过</dt><dd>${skipped}</dd></div>
    </dl>
    <div class="game-actions">${retry.size ? button("review", "复练错题", "action") : ""}
    ${button("again", "再玩一局", retry.size ? "outline" : "action")}${button("menu", "选择玩法")}</div>`, true);
  const renderPairs = (focus = true) => {
    const stack = (rows, side) => rows.map((card) => {
      const disabled = paired.has(card.id);
      const pressed = selected[side] === card.id;
      const motion = pairMotion?.ids.includes(card.id) ? pairMotion.type : "";
      return `<button type="button" data-pair-motion="${motion}" data-pair-card="${esc(card.id)}" data-side="${side}" aria-pressed="${pressed}" ${disabled ? "disabled" : ""}>${text(side ? card.prompt : card.answer)}${disabled ? " <span aria-hidden=\"true\">✓</span>" : ""}</button>`;
    }).join("");
    panel(`<header class="game-round"><span>${paired.size} / ${deck.length}</span>${button("menu", "退出本局")}</header>
      ${meter(paired.size, pairMotion?.type === "match" ? paired.size - 1 : paired.size)}
      <section class="game-question">${heading("卡片配对")}<p>分别点一个英文表达和一张中文释义卡。</p>
        <div class="game-pairs"><div>${stack(left, 0)}</div><div>${stack(right, 1)}</div></div>
        <p class="game-status" role="status">${pairMessage}</p>
        ${paired.size === deck.length ? `<div class="game-actions">${button("finish", "查看结果", "action")}${[...new Set(deck.map((card) => card.lesson))].map(source).join("")}</div>` : ""}
      </section>`, focus);
  };
  const renderQuestion = (focus = true) => {
    const card = deck[index];
    if (!card) return renderFinish();
    const show = feedback !== null;
    const choice = ["choice", "listen", "cats"].includes(attemptMode);
    const embed = attemptMode === "listen" ? clipEmbed(card) : "";
    const alternatives = attemptMode === "choice" && show
      ? cards.filter((row) => row.mode === "word" && row.lesson.split("/")[0] === card.lesson.split("/")[0] &&
        row.id !== card.id && options.includes(row.answer))
      : [];
    const answer = show && `<div class="game-answer" data-feedback="${feedback.kind}" role="status" tabindex="-1"><strong>${feedback.label}</strong><p>${text(card.answer)}</p><p>${text(card.clue)}</p>
      ${alternatives.length ? `<details><summary>对比其他选项</summary><ul>${alternatives.map((row) =>
        `<li><strong>${text(row.answer)}</strong> · ${text(row.clue)}</li>`).join("")}</ul></details>` : ""}
      </div>`;
    const actions = `<div class="game-actions game-question-actions">${show
        ? attemptMode === "flip" ? `${button("remember", "记得", "action")}${button("practice", "再练")}${source(card.lesson)}`
          : `${button("next", "继续", "action")}${source(card.lesson)}`
        : `${button("skip", "跳过")}${attemptMode === "flip"
          ? '<button type="button" class="action game-reveal" data-game-action="reveal" disabled>翻卡看答案</button>'
          : ""}`}</div>`;
    if (show && attemptMode === "listen" && root.querySelector(".game-clip-player iframe")) {
      root.querySelector(".game-options").remove();
      root.querySelector(".game-question-actions").outerHTML = answer + actions;
      localize(root);
      return;
    }
    panel(`<header class="game-round"><span>${index + 1} / ${deck.length}</span>${button("menu", "退出本局")}</header>
      ${meter(index + 1, show ? index + 1 : index)}
      <section class="game-question${show ? "" : " game-question-enter"}">${heading(label(attemptMode))}
      ${attemptMode === "cats" ? `<figure class="game-cat-scene">
        <img src="${gameArt(card.lesson.split("/")[0])}" alt="${esc(card.alt)}" width="416" height="312" decoding="async">
        ${card.dialogue ? `<figcaption>${card.dialogue.map((line, index) =>
          index === 1 && line === "…" ? "" : `<p><strong>${index === 0 ? "银渐层" : "虎斑猫"}</strong> <span lang="en">${text(line)}</span></p>`).join("")}</figcaption>` : ""}
      </figure>` : ""}
      <p class="game-prompt" data-lesson-title>${esc(card.prompt)}</p>
      ${attemptMode === "listen" ? `<div class="game-source-note">
        <span class="lesson-tag">${esc(card.provider)}</span>
        <p>${text(card.locate)}</p>
        <div class="game-actions">${embed ? button("play-clip", "在这里播放", "action") : ""}
          <a class="outline" href="${esc(card.url)}" target="_blank" rel="noopener noreferrer">${new URL(card.url).hostname === "www.youtube.com" ? "在 YouTube 打开" : "打开片段"}</a>
          ${card.fallbackUrl ? `<a class="outline" href="${esc(card.fallbackUrl)}" target="_blank" rel="noopener noreferrer">发布方网站</a>` : ""}</div>
        ${embed ? '<div class="game-clip-player"></div><p class="game-source-hint game-offline" role="status" hidden>连接网络后可播放视频。</p>' : ""}
        <p class="game-source-hint">播放需联网，部分素材受地区或登录限制。</p>
      </div>` : ""}
      ${choice && !show ? `<div class="game-options">${options.map((option, position) => button(`option-${position}`, text(option), "outline", true)).join("")}</div>` : ""}
      ${attemptMode === "guess" && !show ? `<form class="game-guess"><label for="game-input">输入英文答案</label><input id="game-input" type="text" required maxlength="150" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="game-input-error"><p id="game-input-error" role="status" hidden>请输入英文后再检查。</p><details><summary>看提示</summary><ul><li>${text(card.clue)}</li><li>首字母 <strong>${esc(card.answer[0].toUpperCase())}</strong></li><li>词段数 <strong>${card.answer.split(/[\s-]+/).length}</strong></li></ul></details><div class="game-actions"><button class="action" type="submit">检查答案</button>${button("give-up", "揭晓答案")}</div></form>` : ""}
      ${attemptMode === "flip" && !show ? '<p class="game-recall-instruction">这个场景用英语怎么说？</p>' : ""}
      ${answer || ""}
      ${actions}
      </section>`, focus);
    const delayedButtons = root.querySelectorAll<HTMLButtonElement>(".game-reveal, .game-options button");
    if (delayedButtons.length) {
      const delay = attemptMode === "flip" ? 450 : 320;
      answerAvailableAt = performance.now() + delay;
      setTimeout(() => {
        for (const button of delayedButtons) button.disabled = false;
      }, delay);
    }
  };
  const rememberShown = (ids) => {
    if (startedReview) return;
    const stored = read("game-recent", []);
    const history = [...(Array.isArray(stored) ? stored : []), ...sessionHistory, ...ids];
    sessionHistory = [...new Set(history.reverse())].reverse().slice(-cards.length);
    if (write("game-recent", sessionHistory)) sessionHistory = [];
  };
  const prepare = () => {
    const card = deck[index];
    if (!card) return renderFinish();
    feedback = null;
    rememberShown([card.id]);
    attemptMode = ["listen", "cats"].includes(card.mode) ? card.mode
      : startedReview ? ({ choice: "flip", pair: "guess" }[review[card.id]] || review[card.id])
      : mode === "mixed" ? mixedMethods.get(card.id) : mode;
    if (attemptMode === "choice") {
      const distractors = cards.filter((row) => row.mode === "word" && row.id !== card.id &&
        row.lesson.split("/")[0] === card.lesson.split("/")[0]);
      options = shuffle([card.answer, ...shuffle(distractors).slice(0, 2).map((row) => row.answer)]);
    } else if (attemptMode === "listen" || attemptMode === "cats") {
      options = shuffle([card.answer, ...card.options]);
    }
    renderQuestion();
  };
  const start = (selectedMode, reviewOnly = false, onlyCard?: string) => {
    review = reviewOnly ? reviewStore.snapshot() : {};
    startedReview = reviewOnly;
    mode = selectedMode;
    const stored = read("game-recent", []);
    const filters = { topic: reviewOnly ? "" : topic, lesson,
      recent: reviewOnly ? [] : [...(Array.isArray(stored) ? stored : []), ...sessionHistory],
      review: reviewOnly ? review : undefined };
    if (mode === "mixed" && !reviewOnly) {
      const round = createMixedRound(cards, filters);
      deck = round.map(({ card }) => card);
      mixedMethods = new Map(round.map(({ card, method }) => [card.id, method]));
    } else {
      deck = selectCards(cards, { ...filters, mode, limit: mode === "cats" ? 8 : 6 });
    }
    if (onlyCard) deck = cards.filter((card) => card.id === onlyCard && card.mode === "listen" && (!topic || card.lesson.startsWith(`${topic}/`)));
    if (!deck.length) return renderMenu();
    index = scored = correct = recalled = skipped = 0;
    retry = new Set();
    if (mode !== "pair") return prepare();
    paired = new Set();
    pairErrors = new Set();
    selected = [null, null];
    pairMessage = "";
    pairMotion = null;
    rememberShown(deck.map(({ id }) => id));
    left = shuffle(deck);
    right = shuffle(deck);
    renderPairs();
  };
  const answer = (outcome, message) => {
    if (feedback) return;
    if (outcome !== null) {
      scored++;
      if (outcome) correct++;
      saveResult(deck[index], attemptMode, outcome);
    }
    feedback = { label: message, kind: outcome ? "correct" : "review" };
    renderQuestion(false);
    root.querySelector<HTMLElement>(".game-answer").focus();
  };
  root.onclick = (event) => {
    const target = (event.target as Element)?.closest<HTMLButtonElement>("button");
    if (!target || target.disabled || !root.contains(target)) return;
    if (target.hasAttribute("data-game-topic")) {
      topic = target.dataset.gameTopic;
      const art = root.querySelector<HTMLImageElement>(".game-intro-art");
      const nextSource = gameArt(topic);
      if (art.getAttribute("src") !== nextSource) art.src = nextSource;
      root.querySelectorAll<HTMLButtonElement>("[data-game-topic]").forEach((node) =>
        node.setAttribute("aria-pressed", String(node.dataset.gameTopic === topic)));
      return;
    }
    if (target.dataset.gameMode) return start(target.dataset.gameMode);
    if (target.dataset.pairCard) {
      pairMotion = null;
      const side = Number(target.dataset.side);
      selected[side] = target.dataset.pairCard;
      if (selected.every(Boolean)) {
        if (selected[0] === selected[1]) {
          const card = deck.find((entry) => entry.id === selected[0]);
          paired.add(card.id);
          scored++;
          if (!pairErrors.has(card.id)) correct++;
          saveResult(card, "pair", !pairErrors.has(card.id));
          pairMotion = { ids: [card.id], type: "match" };
          pairMessage = "配对正确";
        } else {
          for (const id of selected) {
            pairErrors.add(id);
            retry.add(id);
            reviewStore.record(id, "pair", false);
          }
          pairMotion = { ids: [...selected], type: "miss" };
          pairMessage = "这两张卡不匹配，再试一次。";
        }
        selected = [null, null];
      }
      renderPairs(false);
      const replacement = [...root.querySelectorAll<HTMLButtonElement>("button[data-pair-card]:enabled")].find((node) =>
        node.dataset.side === target.dataset.side && node.dataset.pairCard === target.dataset.pairCard);
      (replacement || root.querySelector<HTMLButtonElement>("button[data-pair-card]:enabled, [data-game-action=finish]"))?.focus();
      return;
    }
    const action = target.dataset.gameAction;
    if (action?.startsWith("option-")) {
      if (feedback || performance.now() < answerAvailableAt) return;
      const correctOption = options[Number(action.slice(7))] === deck[index].answer;
      return answer(correctOption, correctOption ? "答对了" : "再看一下答案");
    }
    switch (action) {
      case "menu": renderMenu(); root.querySelector<HTMLElement>("[data-game-focus]")?.focus(); break;
      case "again": start(mode, startedReview && Object.keys(reviewStore.snapshot()).length > 0); break;
      case "review": start("mixed", true); break;
      case "finish": renderFinish(); break;
      case "skip": skipped++; index++; prepare(); break;
      case "next": index++; prepare(); break;
      case "give-up": answer(false, "参考答案"); break;
      case "play-clip": {
        const source = clipEmbed(deck[index]);
        if (!source) break;
        const status = root.querySelector<HTMLElement>(".game-offline");
        status.hidden = navigator.onLine;
        if (!navigator.onLine) break;
        const frame = document.createElement("iframe");
        frame.src = source;
        frame.title = root.querySelector(".game-prompt").textContent;
        frame.allowFullscreen = true;
        frame.allow = "fullscreen; picture-in-picture; encrypted-media";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        root.querySelector(".game-clip-player").replaceChildren(frame);
        target.hidden = true;
        frame.focus();
        break;
      }
      case "reveal":
        if (attemptMode !== "flip" || feedback || performance.now() < answerAvailableAt) break;
        feedback = { label: "参考答案", kind: "flip" };
        renderQuestion(false);
        root.querySelector<HTMLElement>(".game-answer").focus();
        break;
      case "remember":
      case "practice":
        if (action === "remember") recalled++;
        saveResult(deck[index], "flip", action === "remember");
        index++;
        prepare();
        break;
    }
  };
  root.oninput = (event) => {
    if ((event.target as HTMLInputElement).id !== "game-input") return;
    root.querySelector<HTMLElement>("#game-input-error").hidden = true;
    (event.target as HTMLInputElement).removeAttribute("aria-invalid");
  };
  root.onsubmit = (event) => {
    if (!(event.target as HTMLFormElement).matches(".game-guess")) return;
    event.preventDefault();
    const card = deck[index];
    const input = (event.target as HTMLFormElement).querySelector("input");
    const value = input.value.trim();
    if (!value) {
      root.querySelector<HTMLElement>("#game-input-error").hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    const correctGuess = sameAnswer(value, [card.answer, ...card.aliases]);
    answer(correctGuess, correctGuess ? "答对了" : "再看一下答案");
  };
  if (initialMode === "listen" || initialMode === "authentic") start("listen", false, initialCard);
  else renderMenu();
}
