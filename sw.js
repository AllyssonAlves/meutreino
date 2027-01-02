const CACHE_NAME = "meutreino-cache-v1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable.png",
  "./assets/exercises/supino_reto.jpg",
  "./assets/exercises/puxada_alta.jpg",
  "./assets/exercises/elev_lateral.jpg",
  "./assets/exercises/remada_uni.jpg",
  "./assets/exercises/agachamento.jpg",
  "./assets/exercises/bulgaro.jpg",
  "./assets/exercises/stiff.jpg",
  "./assets/exercises/prancha.jpg",
  "./assets/exercises/supino_inc.jpg",
  "./assets/exercises/remada_baixa.jpg",
  "./assets/exercises/rosca_uni.jpg",
  "./assets/exercises/triceps_uni.jpg",
  "./assets/exercises/leg_press.jpg",
  "./assets/exercises/mesa_flexora.svg",
  "./assets/exercises/panturrilha.jpg",
  "./assets/exercises/pallof.svg",
  "./assets/exercises/cardio_z2.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navegação / HTML: Network-First para receber atualizações imediatamente, com fallback offline
  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  // Assets estáticos (ilustrações, ícones, manifest): Cache-First com atualização sob demanda
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
