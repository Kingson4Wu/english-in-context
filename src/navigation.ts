const tabs = [
  ["/", "专题", "grid"],
  ["/search", "搜索", "search"],
  ["/listen", "听力", "headphones"],
  ["/videos", "视频", "video"],
  ["/games", "游戏", "game"],
  ["/saved", "收藏", "bookmark"],
];
const shapes = {
  video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  game: '<rect x="3" y="6" width="18" height="13" rx="5"/><path d="M7 12h5m-2.5-2.5v5M16 11h.01M18 14h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  headphones:
    '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="4" y="12" width="4" height="8" rx="2"/><rect x="16" y="12" width="4" height="8" rx="2"/>',
  bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  play: '<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};
export const icon = (name: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
export function navigation(active = "") {
  return tabs.map(([path, label, glyph]) =>
    `<a href="#${path}"${active === path ? ' aria-current="page"' : ""}>${icon(glyph)}<span>${label}</span></a>`,
  ).join("");
}

export function practiceShortcuts() {
  return `<nav class="practice-shortcuts" aria-label="练习入口">${tabs
    .filter(([path]) => ["/listen", "/videos", "/games"].includes(path))
    .map(([path, label, glyph]) => `<a class="outline" href="#${path}">${icon(glyph)} <span>${label}</span></a>`)
    .join("")}</nav>`;
}
