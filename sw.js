// Mindmap's offline worker. The app, the map and the written pearls are kept so they work offline.
// Wikipedia articles are saved by the app itself once they've been opened.
// - Fonts, icons and photos: cache first.
// - Everything else: network first, but if the network takes longer than
//   2.5 seconds the cached copy answers, so a weak signal never holds the app up.
const VERSION = 'mindmap-2026.12.24-2059-d9ad1bb';
const FILES = [
  './', './index.html', './manifest.webmanifest', './data/pearls.json', './data/questions.json', './photos/credits.json',
  './app/styles.css', './app/main.js', './app/data.js', './app/store.js', './app/ui.js', './app/glass.js', './app/shader.js', './app/aura.js', './app/prefs.js', './app/map.js', './app/pearl.js', './app/reader.js', './app/settings.js', './app/wiki.js', './app/search.js', './app/suggest.js', './app/place.js', './app/test.js', './app/features.css',
  './demos/kit.js',
  './icons/mark.png', './icons/icon-192.png', './icons/favicon-64.png',
  './fonts/outfit-latin-wght-normal.woff2', './fonts/outfit-latin-ext-wght-normal.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION), fresh = (f) => new Request(f, { cache: 'reload' });
    await cache.addAll(FILES.map(fresh));
    // The map's own data says which pearls are written.
    const map = await (await cache.match('./data/pearls.json')).json();
    const demos = new Set();
    await cache.add(fresh('./data/search.json')).catch(() => {}); // search still finds titles without it
    await Promise.allSettled(map.pearls.filter((p) => p[7]).map(async ([id]) => {
      const res = await fetch(fresh(`./pearls/${id}.html`)); if (!res.ok) return;
      await cache.put(`./pearls/${id}.html`, res.clone());
      for (const [, d] of (await res.text()).matchAll(/data-demo="([\w-]+)"/g)) demos.add(`./demos/${d}.js`);
    }));
    await Promise.allSettled([...demos].map((d) => cache.add(fresh(d))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('mindmap-') && key !== VERSION && !key.startsWith('mindmap-articles') && key !== PHOTOS) await caches.delete(key);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => {});
    await self.clients.claim();
  })());
});

const PHOTOS = 'mindmap-photos-v1'; // photos outlive each new version of the app
const STATIC = /\/(fonts|icons)\/|\/photos\/.*\.jpg$/;

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Wikipedia is handled by the page
  event.respondWith((async () => {
    const cache = await caches.open(/\/photos\/.*\.jpg$/.test(url.pathname) ? PHOTOS : VERSION);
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
