// Mindmap's offline worker. The app and the map are cached so everything but full articles
// works offline (articles are saved by the app itself). Network first for the app's own files,
// so a reload shows the newest version; the cache answers when there's no network.
const VERSION = 'mindmap-__VERSION__';
const FILES = [
  './', './index.html', './manifest.webmanifest', './data/graph.json',
  './app/styles.css', './app/main.js', './app/data.js', './app/store.js', './app/ui.js', './app/wiki.js', './app/trail.js', './app/play.js', './app/reader.js', './app/map.js', './app/views.js',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png',
  './fonts/outfit-latin-wght-normal.woff2', './fonts/outfit-latin-ext-wght-normal.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('mindmap-') && key !== VERSION && !key.startsWith('mindmap-articles')) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Wikipedia is handled by the page
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') { const page = await cache.match('./index.html'); if (page) return page; }
      throw err;
    }
  })());
});
