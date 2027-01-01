const CACHE_NAME = 'taiwan-kawaii-boardgame-v27';
const ASSETS = [
  './',
  './index.html',
  './tailwind.css',
  './manifest.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/char-kuromi.png',
  './icons/char-kitty.png',
  './icons/char-cinna.png',
  './icons/char-shin.png',
  './icons/char-tom.png',
  './icons/char-jerry.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Full offline PWA caching:
// - Network-first for HTML/CSS/JS/JSON (fresh updates online, ignoreSearch + index.html fallback offline)
// - Cache-first with ignoreSearch for icons/images so ?v=8 URLs always hit cache offline
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCode = /\.(html|css|js|json)$/i.test(url.pathname) || req.mode === 'navigate';
  if (isCode) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (req.mode === 'navigate') return caches.match('./index.html');
            return undefined;
          })
        )
    );
  } else {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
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
  }
});
