// Mindmap's offline worker. The app and the map are cached so everything but full articles
// works offline (articles are saved by the app itself).
// - Fonts and icons never change: cache first.
// - The app's code, page and map: network first, but if the network takes longer than
//   2.5 seconds the cached copy answers, so a weak signal never holds the app up.
const VERSION = 'mindmap-__VERSION__';
const FILES = [
  './', './index.html', './manifest.webmanifest', './data/graph.json',
  './app/styles.css', './app/main.js', './app/data.js', './app/store.js', './app/ui.js', './app/wiki.js', './app/trail.js', './app/play.js', './app/reader.js', './app/map.js', './app/views.js', './app/nofone.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png',
  './fonts/outfit-latin-wght-normal.woff2', './fonts/outfit-latin-ext-wght-normal.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('mindmap-') && key !== VERSION && !key.startsWith('mindmap-articles')) await caches.delete(key);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

const STATIC = /\/(fonts|icons)\//;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Wikipedia is handled by the page
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    if (STATIC.test(url.pathname)) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
    }
    const network = (async () => {
      const res = (req.mode === 'navigate' && (await event.preloadResponse)) || (await fetch(req, { cache: 'no-cache' }));
      if (res.ok && res.type === 'basic') { const copy = res.clone(); cache.put(req, copy).catch(() => {}); }
      return res;
    })();
    const fallback = async () => {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') { const page = await cache.match('./index.html'); if (page) return page; }
      return null;
    };
    network.catch(() => {});
    const slow = new Promise((resolve) => setTimeout(resolve, 2500, 'slow'));
    try {
      const first = await Promise.race([network, slow]);
      if (first !== 'slow') return first;
      return (await fallback()) || (await network);
    } catch (err) {
      const hit = await fallback();
      if (hit) return hit;
      throw err;
    }
  })());
});
