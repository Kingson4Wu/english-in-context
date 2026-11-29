const languageKey = "scenebento:language";
export type Language = "en" | "zh-CN";
type Message = (english: string, chinese: string) => string;

export function readLanguage(): Language {
  try {
    return JSON.parse(localStorage.getItem(languageKey)) === "en" ? "en" : "zh-CN";
  } catch {
    return "zh-CN";
  }
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(languageKey, JSON.stringify(language));
  } catch {
    // The current page can still switch when storage is unavailable.
  }
}

export function labelLanguageToggle(button: HTMLButtonElement, language: Language) {
  button.textContent = language === "en" ? "中文" : "EN";
  button.lang = language === "en" ? "zh-CN" : "en";
  button.setAttribute("aria-label", language === "en" ? "切换到简体中文" : "Switch to English");
}

export function initializePageLanguage(onChange: () => void): Message {
  const toggle = document.querySelector<HTMLButtonElement>("#language-toggle");
  const englishTitle = document.title;
  const chineseTitle = document.querySelector("title").dataset.zh;
  const strings = [
    ...Array.from(document.querySelectorAll<HTMLElement>("body [data-zh]"), element => ({
      english: element.textContent,
      chinese: element.dataset.zh,
      set: (value: string) => { element.textContent = value; },
    })),
    ...(["aria-label", "alt"] as const).flatMap(attribute =>
      Array.from(document.querySelectorAll<HTMLElement>(`[data-zh-${attribute}]`), element => ({
        english: element.getAttribute(attribute),
        chinese: element.getAttribute(`data-zh-${attribute}`),
        set: (value: string) => element.setAttribute(attribute, value),
      }))),
  ];
  let language = readLanguage();
  const message: Message = (english, chinese) => language === "en" ? english : chinese;
  function apply() {
    document.documentElement.lang = language;
    document.title = message(englishTitle, chineseTitle);
    labelLanguageToggle(toggle, language);
    for (const { english, chinese, set } of strings) set(message(english, chinese));
    onChange();
  }
  toggle.onclick = () => {
    language = language === "en" ? "zh-CN" : "en";
    saveLanguage(language);
    apply();
  };
  function syncLanguage() {
    const saved = readLanguage();
    if (language === saved) return;
    language = saved;
    apply();
  }
  window.addEventListener("pageshow", event => { if (event.persisted) syncLanguage(); });
  window.addEventListener("storage", event => { if (event.key === languageKey) syncLanguage(); });
  apply();
  return message;
}
