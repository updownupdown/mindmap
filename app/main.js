// Mindmap: start-up and the router. The map (stream, whole view or list) lives in one pane and the
// thing being read in another. On a phone the reading pane covers the map; on a wide screen they sit side by side.
import { load, pearl } from './data.js';
import { glass } from './glass.js';
import { aura } from './aura.js';
import * as store from './store.js';
import { $, esc, mark, toast, wide } from './ui.js';
import * as map from './map.js';
import { showPearl } from './pearl.js';
import { showReader } from './reader.js';
import { showTest } from './test.js';
import { three, others } from './suggest.js';
import { openSettings } from './settings.js';

const page = $('#page');
let cleanup = null, first = true, opened = 0, visits = history.state?.n || 0;

export const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
/** Back to where the person came from inside the app, or to `fallback` when this was the first screen. */
export function back(fallback = '#/') { if (opened > 1) history.back(); else location.replace(fallback); }

function route() {
  const raw = decodeURI(location.hash.replace(/^#\/?/, ''));
  const [, kind = '', rest = ''] = /^([^/]*)\/?(.*)$/s.exec(raw) || [];
  opened++;
  try { cleanup?.(); } catch (err) { console.error(err); }
  cleanup = null;
  // Each new entry in the browser's history gets a number, so the Back button can return to the same spot in a pearl.
  if (history.state?.n === undefined) history.replaceState({ n: ++visits }, ''); else visits = Math.max(visits, history.state.n);
  const p = kind === 'p' ? pearl(rest) : null, test = kind === 'test';
  const reading = !!p || test || (kind === 'read' && rest);
  document.body.classList.toggle('reading', !!reading);
  if (!reading) {
    if (!['', 'whole', 'list'].includes(kind)) { if (kind === 'about') openSettings(); location.replace('#/'); return; }
    map.show(kind || 'stream', rest);
    if (wide()) welcome(); else page.innerHTML = '';
    document.title = 'Mindmap';
  } else {
    if (first) map.show(test ? 'list' : 'stream');
    if (p) map.pick(p, { follow: true });
    page.innerHTML = ''; page.scrollTop = 0; page.classList.remove('down');
    if (p) { document.title = `${p.t} | Mindmap`; cleanup = showPearl(page, p); }
    else if (test) { document.title = 'Test me | Mindmap'; cleanup = showTest(page); }
    else { document.title = `${rest.replace(/_/g, ' ')} | Mindmap`; cleanup = showReader(page, rest); }
    if (!first) page.focus({ preventScroll: true });
  }
  if (!reading) aura.set(pearl(store.last()), false);
  aura.run(!!reading || wide());
  map.awake(!reading || wide());
  first = false;
}

function welcome(list = three()) {
  page.innerHTML = `<div class="welcome">${mark(72)}<h1>Pick a pebble</h1><p>Each one is an idea worth knowing. Read one, collect it, and it lights up.</p>
    ${list.length ? `<div class="ideas"><h2>Or start with one of these</h2><ul class="near">${list.map((q) => `<li><a class="row" href="#/p/${q.id}"><canvas width="88" height="88" aria-hidden="true"></canvas><span><b>${esc(q.t)}</b><span>${esc(q.h)}</span></span></a></li>`).join('')}</ul><button class="btn" data-others>Show me others</button></div>` : ''}</div>`;
  page.querySelectorAll('.near canvas').forEach((cv, i) => glass.piece(cv, list[i]));
  const b = $('[data-others]', page); if (b) b.onclick = () => { welcome(others()); $('[data-others]', page)?.focus({ preventScroll: true }); };
}

addEventListener('hashchange', route);
// On a wide screen, changing the view leaves whatever is being read where it is.
$('#map').addEventListener('click', (e) => { const a = e.target.closest('[data-v]'); if (a && wide() && document.body.classList.contains('reading') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); map.show(a.dataset.v); } });
// The Back button steps aside while someone reads on, and returns when they scroll up or reach the end.
let from = 0;
page.addEventListener('scroll', () => { const y = page.scrollTop, end = y + page.clientHeight > page.scrollHeight - 160; if (Math.abs(y - from) < 8 && !end) return; page.classList.toggle('down', y > from && y > 120 && !end); from = y; }, { passive: true });
let was = wide();
addEventListener('resize', () => { if (wide() !== was) { was = wide(); if (!document.body.classList.contains('reading')) { if (was) welcome(); else page.innerHTML = ''; } map.awake(!document.body.classList.contains('reading') || was); aura.run(document.body.classList.contains('reading') || was); } });

// ---------- Updates ----------
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.search === '?offline')) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('./sw.js').then((r) => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
  let done = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (done || !had) return;
    done = true;
    // Refresh quietly, unless the person is in the middle of reading.
    if (document.body.classList.contains('reading')) toast('Mindmap has an update. You’ll have it next time you open it.');
    else location.reload();
  });
}

// ---------- Start ----------
load().then(() => glass.load()).then(() => {
  aura.start($('#aura'), page);
  map.start($('#map'));
  route();
}).catch((err) => {
  console.error(err);
  $('#map').innerHTML = `<div class="empty"><p>${navigator.onLine ? 'The map couldn’t be loaded.' : 'You’re offline, and the map isn’t saved on this device yet.'}</p><button class="btn" id="retry">Try again</button></div>`;
  $('#retry').onclick = () => location.reload();
});
