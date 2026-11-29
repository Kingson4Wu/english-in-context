export function youtubeEmbed(source: string) {
  const url = new URL(source);
  const id = url.searchParams.get("v");
  if (url.hostname !== "www.youtube.com" || !/^[A-Za-z0-9_-]{11}$/.test(id || "")) return "";
  const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
  embed.searchParams.set("playsinline", "1");
  const start = /^(\d+)s?$/.exec(url.searchParams.get("t") || "");
  if (start) embed.searchParams.set("start", start[1]);
  return embed.href;
}
