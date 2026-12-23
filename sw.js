// Author: GP
// Lets the viewer page start without internet. The network comes first, so a new version shows at the next start.
const CACHE = "nesei-phone";
const PAGE = "./";
const WAIT_MS = 4000;

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.add(PAGE)));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

async function page(request) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(PAGE);
  try {
    const response = await fetch(request, kept ? { signal: AbortSignal.timeout(WAIT_MS) } : {});
    if (response.ok) await cache.put(PAGE, response.clone());
    return response;
  } catch (error) {
    if (kept) return kept;
    throw error;
  }
}

// base map images are not touched
self.addEventListener("fetch", event => {
  if (event.request.mode === "navigate") event.respondWith(page(event.request));
});
