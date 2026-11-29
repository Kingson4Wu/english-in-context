export function publicPage(root: URL, hash: string) {
  const shared = new URL(root);
  const [route, query] = hash.slice(1).split("?");
  if (/^\/(?:$|(?:lesson|topic|sport|listen)\/[a-z0-9/-]+$|(?:listen|videos|games|search|saved)$)/.test(route)) {
    const params = new URLSearchParams(query);
    const publicParams = new URLSearchParams();
    if (route === "/saved") shared.hash = "/";
    else {
      const allowed = route === "/videos" ? ["topic", "v"] :
        route === "/games" ? ["topic", "mode", "card", "lesson"] :
        route.startsWith("/lesson/") ? ["at"] :
        route.startsWith("/topic/") ? ["category"] :
        route.startsWith("/listen/") ? ["playlist"] : [];
      for (const name of allowed) {
        const value = params.get(name);
        if (value && value.length <= 128) publicParams.set(name, value);
      }
      shared.hash = route + (publicParams.size ? "?" + publicParams.toString() : "");
    }
  }
  return shared;
}
