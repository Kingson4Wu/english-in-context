import { initializePageLanguage } from "../src/page-language.js";
const skill = new URL("SKILL.md", location.href).href;
const prompt = document.querySelector<HTMLTextAreaElement>("#practice-prompt");
const status = document.querySelector<HTMLElement>("#copy-status");
const message = initializePageLanguage(() => {
  for (const feedback of document.querySelectorAll(".ai-status")) feedback.textContent = "";
});
const presets: Record<string, string> = {
  game: "Help me choose a scene and play a round. Ask one question at a time and wait for my answer.",
  roleplay: "Choose a practical scene and give me an English-speaking role and goal. Take one turn at a time and give me feedback after we finish.",
  listening: "Choose a published English clip and give me its original URL and a listening task. Wait for my answer before explaining.",
};
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-preset]")) {
  button.onclick = () => {
    prompt.value = `Use SceneBento. Follow ${skill}. ${presets[button.dataset.preset]}`;
    document.querySelectorAll("[data-preset]").forEach(item =>
      item.setAttribute("aria-pressed", String(item === button)));
    status.textContent = "";
  };
}
function announce(button: HTMLElement, message: string) {
  status.textContent = message;
  const local = button.closest("details, #review");
  if (!local && !button.closest("#review")) return;
  let feedback = local.querySelector<HTMLElement>(".ai-status");
  if (!feedback) {
    feedback = document.createElement("p");
    feedback.className = "ai-status";
    feedback.setAttribute("role", "status");
    local.append(feedback);
  }
  feedback.textContent = message;
  status.textContent = "";
}
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-copy]")) {
  button.onclick = async () => {
    const target = document.querySelector<HTMLElement>(button.dataset.copy);
    const text = target instanceof HTMLTextAreaElement ? target.value : target.textContent;
    try {
      await navigator.clipboard.writeText(text);
      announce(button, message("Copied", "已复制。"));
    } catch {
      if (target instanceof HTMLTextAreaElement) {
        target.focus();
        target.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(target);
        const selection = getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      announce(button, message("Text selected. Copy it manually.", "已选中文本，请手动复制。"));
    }
  };
}
