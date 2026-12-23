const scope = self.registration.scope;
const cacheName = "hk-trip-v1-" + scope;
const files = ["index.html", "style.css", "data.js", "app.js", "favicon.svg", "harbour.svg"];
const assets = new Set(files.map((file) => new URL(file, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(
    [...assets].map((url) => new Request(url, { cache: "reload" }))
  )));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  const key = url.href === scope ? new URL("index.html", scope).href : url.href;
  if (!assets.has(key)) return;

  // Prefer fresh trip data. Keep a local copy for the next offline visit.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request, { cache: "no-cache" });
      if (response.ok) {
        await cache.put(key, response.clone()).catch(() => {});
        return response;
      }
      return await cache.match(key) || response;
    } catch {
      return await cache.match(key) || Response.error();
    }
  })());
});
