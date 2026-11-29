import { bindImageActions, clearImageDownload, setImageDownload } from "./share-image.js";
import { initializePageLanguage } from "./page-language.js";
import { publicPage } from "./share-url.js";

const root = new URL("./", location.href);
const params = new URL(location.href).searchParams;
const choices = {
  page: publicPage(root, params.get("page") || ""),
  app: root,
  ai: new URL("ai/", root),
};
const input = document.querySelector<HTMLInputElement>("#share-url");
const image = document.querySelector<HTMLImageElement>("#share-qr");
const download = document.querySelector<HTMLAnchorElement>("#download-qr");
const open = document.querySelector<HTMLAnchorElement>("#open-link");
const status = document.querySelector<HTMLElement>("[role=status]");
const buttons = document.querySelectorAll<HTMLButtonElement>("[data-target]");
const share = document.querySelector<HTMLButtonElement>("#native-share");
const invitation = document.querySelector<HTMLAnchorElement>("#save-invitation");
const retry = document.querySelector<HTMLButtonElement>("#retry-qr");
const card = document.querySelector<HTMLImageElement>("#card-preview");
const cardPanel = document.querySelector<HTMLDetailsElement>("#invitation-preview");
let selection = 0;
let invitationRender = 0;
let currentTarget: keyof typeof choices;
const message = initializePageLanguage(() => {
  status.textContent = "";
  queueMicrotask(() => { if (!image.hidden) void prepareInvitation(); });
});
document.querySelector<HTMLButtonElement>('[data-target="page"]').hidden = !choices.page.hash || choices.page.hash === "#/";

function announce(english: string, chinese: string) {
  status.textContent = message(english, chinese);
}
const refreshQrShare = bindImageActions(download, document.querySelector("#share-qr-image"),
  () => { image.scrollIntoView({ block: "nearest" }); }, announce);
const refreshCardShare = bindImageActions(invitation, document.querySelector("#share-card-image"),
  () => { cardPanel.open = true; cardPanel.scrollIntoView({ block: "nearest" }); }, announce);

function select(target: keyof typeof choices, regenerate = false) {
  if (target === currentTarget && !regenerate) return;
  currentTarget = target;
  const value = choices[target].href;
  input.value = open.href = value;
  announce("Creating your QR code…", "正在生成二维码…");
  for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.target === target));
  retry.hidden = cardPanel.hidden = image.hidden = true;
  clearImageDownload(download);
  clearImageDownload(invitation);
  refreshQrShare();
  refreshCardShare();
  const revision = ++selection;
  const current = () => revision === selection;
  const script = regenerate ? `./qr.js?retry=${revision}` : "./qr.js";
  void import(script).then(async ({ renderQr }) => {
    if (!current()) return;
    await renderQr(value, image, download, current);
    if (!current()) return;
    if (status.textContent === message("Creating your QR code…", "正在生成二维码…")) status.textContent = "";
    refreshQrShare();
    await prepareInvitation();
  }).catch(() => {
    if (current()) {
      retry.hidden = false;
      announce("Could not generate a QR code. You can still share the link.", "二维码生成失败，仍可分享链接。");
    }
  });
}
retry.onclick = () => select(currentTarget, true);
for (const button of buttons) button.onclick = () => select(button.dataset.target as keyof typeof choices);
async function copyLink(fromSystemShare = false) {
  try {
    await navigator.clipboard.writeText(input.value);
    status.textContent = fromSystemShare
      ? message("System share is unavailable. Link copied.", "系统分享不可用，已复制链接。")
      : message("Link copied.", "已复制链接。");
  } catch {
    input.focus();
    input.select();
    status.textContent = fromSystemShare
      ? message("System share is unavailable. Link selected for copying.", "系统分享不可用，已选中链接，请手动复制。")
      : message("Link selected. Copy it manually.", "已选中链接，请手动复制。");
  }
}
document.querySelector<HTMLButtonElement>("#copy-link").onclick = () => { void copyLink(); };
share.hidden = typeof navigator.share !== "function";
share.onclick = async () => {
  if (share.disabled) return;
  share.disabled = true;
  try {
    await navigator.share({ title: "SceneBento", url: input.value });
  } catch (error) {
    if (error?.name !== "AbortError") await copyLink(true);
    else announce("Share cancelled.", "已取消分享。");
  } finally {
    share.disabled = false;
  }
};
async function prepareInvitation() {
  const revision = selection;
  const render = ++invitationRender;
  const current = () => revision === selection && render === invitationRender;
  try {
    const { renderShareCard } = await import("./share-card.js");
    const canvas = await renderShareCard(input.value, document.documentElement.lang === "en" ? "en" : "zh-CN", image);
    await setImageDownload(canvas, invitation, current);
    if (!current()) return;
    card.src = invitation.href;
    cardPanel.hidden = false;
    refreshCardShare();
  } catch {
    if (current()) announce("Could not create the invitation card. You can still download the QR code.", "无法生成邀请卡，仍可下载二维码。");
  }
}
select(params.get("target") === "ai" ? "ai" : !choices.page.hash || choices.page.hash === "#/" ? "app" : "page");
