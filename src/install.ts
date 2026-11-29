import { initializePageLanguage } from "./page-language.js";

type InstallPrompt = Event & {
  prompt(): Promise<{ outcome: "accepted" | "dismissed" } | undefined>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};
const button = document.querySelector<HTMLButtonElement>("#browser-install");
const status = document.querySelector<HTMLElement>("#install-feedback");
const installed = () => matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone;
let prompt: InstallPrompt | undefined;
let completed = installed();
const message = initializePageLanguage(() => { queueMicrotask(update); });

function update() {
  button.hidden = completed || !prompt;
  if (completed) status.textContent = message("SceneBento is already open as an app or has been installed.", "SceneBento 已安装，或正在以应用模式打开。");
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  prompt = event as InstallPrompt;
  update();
});
window.addEventListener("appinstalled", () => {
  completed = true;
  update();
});
button.onclick = async () => {
  const available = prompt;
  if (!available || button.disabled) return;
  prompt = undefined;
  button.disabled = true;
  try {
    const result = await available.prompt() ?? await available.userChoice;
    if (result?.outcome === "accepted") completed = true;
    else status.textContent = message("Installation cancelled. You can still follow the steps below.", "已取消安装，仍可按下方步骤手动安装。");
  } catch {
    status.textContent = message("The browser could not open the installer. Follow the steps below.", "浏览器未能打开安装窗口，请按下方步骤操作。");
  } finally {
    button.disabled = false;
    update();
  }
};
if ("serviceWorker" in navigator) void navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
