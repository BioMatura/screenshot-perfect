// The production build injects a version and a list of public application files.
const cacheName = "biomatura-shell-__VERSION__";
const files = __FILES__;

self.addEventListener("install", (event) => {
  // A partial download must never replace a working offline version.
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(files.map((path) => new Request(path, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("biomatura-shell-") && key !== cacheName)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname === "/index.html" ? "/" : url.pathname.replace(/\.html$/, "");
  // /start.html deliberately bypasses older offline versions while online.
  if (url.pathname === "/start.html") {
    event.respondWith(fetch(request).catch(() => caches.match("/", { cacheName })));
    return;
  }
  // The cached app knows the catalogue. Fetch static topic pages online
  // without downloading all 169 documents on installation.
  if (request.mode === "navigate" && path.startsWith("/biologia/")) {
    event.respondWith(fetch(request).catch(() => caches.match("/", { cacheName })));
    return;
  }
  if (!files.includes(path)) return;
  event.respondWith(caches.match(path, { cacheName }).then((hit) => hit || fetch(request)));
});
