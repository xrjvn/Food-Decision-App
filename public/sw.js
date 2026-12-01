const CACHE_PREFIX = "dibs-offline-";
const CACHE_NAME = CACHE_PREFIX + "v2";
const OFFLINE_PAGE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.add(new Request(OFFLINE_PAGE, { cache: "reload" }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate") return;
  const url = new URL(request.url);
  // Only the app launch gets a fallback. Requests for other routes, logging,
  // assets, and outbound links go directly to their original destinations.
  if (url.origin !== self.location.origin || url.pathname !== "/") return;

  event.respondWith(fetch(request).catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    const fallback = await cache.match(OFFLINE_PAGE);
    if (!fallback) return Response.error();
    // Some static hosts redirect the .html URL. A fresh response lets the worker
    // return the cached HTML to a navigation even when its redirect mode is manual.
    return new Response(fallback.body, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }));
});
