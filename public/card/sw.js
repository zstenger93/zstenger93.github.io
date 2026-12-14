const CACHE_PREFIX = "portfolio-qr-card-";
const CACHE_NAME = `${CACHE_PREFIX}v3`;
const RESOURCES = [
  "./",
  "./index.html",
  "./card.png",
  "./manifest.webmanifest",
  "./icon.svg",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
];
const scope = new URL(self.registration.scope);
const cachedPaths = new Set(RESOURCES.map((path) => new URL(path, scope).pathname));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(RESOURCES.map((path) => new Request(new URL(path, scope), {
      cache: "reload",
    })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== scope.origin || !cachedPaths.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(event.request, { ignoreSearch: true }) || fetch(event.request);
  })());
});
