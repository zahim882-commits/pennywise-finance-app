const CACHE_NAME = "pennywise-shell-454a6f3710";
const PRECACHE_URLS = ["/","/manifest.webmanifest","/favicon.svg","/icons/pennywise-192.png","/icons/pennywise-512.png","/assets/index-B3ECUC0z.js","/assets/Budgets-DBa6S37_.js","/assets/CartesianChart-CZtjx_1c.js","/assets/DailyTracker-BBfiSTy4.js","/assets/Dashboard-Cae2hvdl.js","/assets/PageHeader-gU02x0eW.js","/assets/Reports-fgXAWVde.js","/assets/Settings-CvXh-IGA.js","/assets/TransactionForm-CuhoSGYM.js","/assets/TransactionTable-D1MnhWJq.js","/assets/Transactions-BAhujCrH.js","/assets/trash-cUoG9HHp.js","/assets/index-Cmej6H5v.css"];
const APP_ROOT = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("pennywise-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(APP_ROOT, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request, { ignoreSearch: true, ignoreVary: true })) || (await caches.match(APP_ROOT))),
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true, ignoreVary: true }).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
