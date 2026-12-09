/* Service worker do Púlpito.
 * - Navegação: network-first, com fallback ao index em cache (funciona offline).
 * - /assets/* (nomes com hash): cache-first.
 * - Capítulos da Bíblia (raw.githubusercontent.com/midvash): stale-while-revalidate.
 * - Chamadas à API (qualquer outra origem / POST): nunca são cacheadas.
 */
const VERSION = "v1";
const SHELL_CACHE = `pulpito-shell-${VERSION}`;
const ASSET_CACHE = `pulpito-assets-${VERSION}`;
const BIBLE_CACHE = "pulpito-bible-v1"; // mesmo nome usado por src/services/bible.ts
const KEEP = [SHELL_CACHE, ASSET_CACHE, BIBLE_CACHE];
const SCOPE = self.registration.scope;
const SHELL_URLS = ["./", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS.map((u) => new URL(u, SCOPE).href))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("pulpito-") && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.hostname === "raw.githubusercontent.com" && url.pathname.startsWith("/midvash/")) {
    event.respondWith(staleWhileRevalidate(request, BIBLE_CACHE));
    return;
  }
  if (url.origin !== self.location.origin) return; // API e demais origens: direto à rede

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }
  if (url.pathname.startsWith(new URL("assets/", SCOPE).pathname)) {
    event.respondWith(cacheFirst(request, ASSET_CACHE));
    return;
  }
  if (SHELL_URLS.some((u) => new URL(u, SCOPE).href === url.href)) {
    event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
  }
});

async function networkFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(new URL("./", SCOPE).href, response.clone());
    return response;
  } catch {
    return (await cache.match(new URL("./", SCOPE).href)) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (hit) {
    network.catch(() => undefined);
    return hit;
  }
  return (await network) || Response.error();
}
