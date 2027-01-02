// Author: GP
// Lets the viewer page start without internet. The network comes first, so a new version shows at the next start.
const CACHE = "nesei-phone";
const PAGE = "./";
const ICONS = ["./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./icon-apple.png"];
const ASSETS = [PAGE, "./manifest.webmanifest", ...ICONS];
const WAIT_MS = 4000;

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

async function fromNetworkOrCache(request, key) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(key);
  try {
    const response = await fetch(request, kept ? { signal: AbortSignal.timeout(WAIT_MS) } : {});
    if (response.ok) await cache.put(key, response.clone());
    return response;
  } catch (error) {
    if (kept) return kept;
    throw error;
  }
}

// base map images are not touched
self.addEventListener("fetch", event => {
  if (event.request.mode === "navigate") {
    event.respondWith(fromNetworkOrCache(event.request, PAGE));
    return;
  }
  const { pathname } = new URL(event.request.url);
  if (pathname.endsWith("/manifest.webmanifest"))
    event.respondWith(fromNetworkOrCache(event.request, "./manifest.webmanifest"));
  const icon = ICONS.find(item => pathname.endsWith(item.slice(1)));
  if (icon) event.respondWith(fromNetworkOrCache(event.request, icon));
});
