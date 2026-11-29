declare const __FILES__: string[];
const worker = globalThis as unknown as ServiceWorkerGlobalScope;
const prefix =
  "scenebento-" + new URL(worker.registration.scope).pathname + "-";
const cacheName = prefix + "__VERSION__";
const files = __FILES__;
const entry = new URL("./index.html", worker.registration.scope);
const cachedUrls = new Set(
  files.map((file) => new URL(file, worker.registration.scope).href),
);

worker.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll([...cachedUrls].map(url => new Request(url, { cache: "reload" })));
      await worker.skipWaiting();
    })(),
  );
});
worker.addEventListener("message", (event) => {
  if (event.data === "activate-update") event.waitUntil(worker.skipWaiting());
});
worker.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      }
      await worker.clients.claim();
    })(),
  );
});
worker.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  if (
    request.mode === "navigate" &&
    new URL(request.url).pathname === new URL("./", entry).pathname
  ) {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (cache) => (await cache.match(entry)) || fetch(request)),
    );
    return;
  }
  if (!cachedUrls.has(request.url)) return;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => (await cache.match(request)) || fetch(request)),
  );
});
