// Mindmap: start-up, the router and the tab bar.
import { loadGraph, G } from './data.js';
import { ICON, toast, closeSheet } from './ui.js';
import { renderToday, renderTrails, renderLibrary, renderRealm, renderConcept, renderSettings } from './views.js';
import { renderPlay } from './play.js';
import { renderReader } from './reader.js';
import { renderMap } from './map.js';
import { pruneOld } from './wiki.js';

export const APP_VERSION = '__VERSION__';
const main = document.getElementById('main');
const tabbar = document.getElementById('tabbar');

const TABS = [
  ['today', '#/', 'Today', ICON.today],
  ['trails', '#/trails', 'Trails', ICON.trail],
  ['map', '#/map', 'Map', ICON.map],
  ['library', '#/library', 'Library', ICON.library],
];
const ROUTES = [
  [/^\/?$/, 'today', renderToday],
  [/^\/trails$/, 'trails', renderTrails],
  [/^\/play\/([^/]+)$/, 'trails', (m, p) => renderPlay(m, { ...p, id: decodeURIComponent(p.args[0]) })],
  [/^\/map$/, 'map', renderMap],
  [/^\/library$/, 'library', renderLibrary],
  [/^\/realm\/([^/]+)$/, 'library', (m, p) => renderRealm(m, { ...p, id: p.args[0] })],
  [/^\/c\/(.+)$/, 'library', (m, p) => renderConcept(m, { ...p, slug: p.args[0] })],
  [/^\/read\/(.+)$/, 'library', (m, p) => renderReader(m, { ...p, slug: p.args[0] })],
  [/^\/settings$/, '', renderSettings],
];

tabbar.innerHTML = TABS.map(([id, href, label, icon]) => `<a href="${href}" data-tab="${id}">${icon}<span>${label}</span></a>`).join('');

let cleanup = null;
const scrolls = new Map();
let lastKey = '';

export function navigate(hash, replace = false) {
  if (replace) { history.replaceState(null, '', hash); route(); }
  else if (location.hash === hash) route();
  else location.hash = hash;
}

function route() {
  if (!G.ready) return;
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const query = new URLSearchParams(qs || '');
  scrolls.set(lastKey, scrollY);
  closeSheet(true);
  try { cleanup?.(); } catch { /* ignore */ }
  cleanup = null;
  main.onclick = null;
  for (const [re, tab, fn] of ROUTES) {
    const m = re.exec(path);
    if (!m) continue;
    tabbar.querySelectorAll('a').forEach((a) => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.dataset.view = path.split('/')[1] || 'today';
    try { cleanup = fn(main, { args: m.slice(1), query }) || null; }
    catch (err) { console.error(err); main.innerHTML = `<div class="wrap"><div class="empty"><p>Something went wrong showing this page.</p><a class="btn ghost mt" href="#/">Back to Today</a></div></div>`; }
    lastKey = raw;
    const y = popped ? scrolls.get(raw) || 0 : 0;
    popped = false;
    requestAnimationFrame(() => scrollTo(0, y));
    return;
  }
  navigate('#/', true);
}

let popped = false;
addEventListener('popstate', () => { popped = true; });
addEventListener('hashchange', route);

// ---------- Updates ----------
let reg = null;
export async function checkForUpdate(manual = false) {
  if (!reg) { if (manual) toast('Updates aren’t available in this browser.'); return; }
  try {
    await reg.update();
    if (reg.installing || reg.waiting) { if (manual) toast('Updating…'); }
    else if (manual) toast('You have the newest version.');
  } catch { if (manual) toast('Couldn’t check just now.'); }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').then((r) => { reg = r; }).catch(() => {});
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !navigator.serviceWorker.controller) return;
    reloading = true;
    // Reload quietly unless the person is in the middle of reading.
    if (document.body.dataset.view === 'read') toast('Mindmap updated. It will refresh next time you open it.');
    else location.reload();
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg?.update().catch(() => {}); });
}

// ---------- Start ----------
loadGraph().then(() => {
  route();
  // Old saved revisions are cleared once the new map is in use.
  setTimeout(() => pruneOld().catch(() => {}), 4000);
}).catch((err) => {
  console.error(err);
  main.innerHTML = `<div class="wrap"><div class="empty"><p>${navigator.onLine ? 'The map couldn’t be loaded.' : 'You’re offline, and the map hasn’t been saved on this device yet.'}</p><button class="btn primary mt" onclick="location.reload()">Try again</button></div></div>`;
});
