// One pearl's page. The text comes from pearls/<id>.html, a plain fragment that can hold:
//   <figure data-photo="file.jpg">   a photo; its credit is added from photos/credits.json
//   <div class="window-pan" data-at="x y"> a large picture to drag around, opened at that point (0 to 1), which an <i class="ring"> marks
//   <div data-demo="name">           something to try, from demos/name.js
//   <div class="guess">              a question with buttons; the right one has data-right
//   <a data-wiki="Article">          a link to a Wikipedia article, read inside the app
//   <a data-pearl="id">              a link to another pearl
//   <div data-near="id, id, id">     the pearls to suggest at the end
import { D, INK, HUE, cat, near, pearl } from './data.js';
import { glass, Clock, fit } from './glass.js';
import { aura } from './aura.js';
import * as store from './store.js';
import { $, CAT, ICON, esc } from './ui.js';
import { prefs } from './prefs.js';
import { back } from './main.js';
import { keepPlace } from './place.js';
import { slug } from './wiki.js';

let credits = null;
const getCredits = () => (credits ||= fetch('./photos/credits.json').then((r) => r.json()).catch(() => ({})));

/** Living windows onto the glass around a pearl. panes: [canvas, zoom] pairs, each filling its parent. */
export function scene(page, p, panes) {
  const seen = new Set();
  const draw = (cv, t, zoom) => {
    const w = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight; if (!w) return;
    fit(cv, w, h);
    const z = Math.max(zoom, w / (D.w * 1.02)), x = Math.min(Math.max(p.x - w / 2 / z, -6), Math.max(-6, D.w + 6 - w / z));
    glass.paint(cv, { x, y: p.y - h / 2 / z, z }, w, h, t, { pick: store.has(p.id) ? null : p });
  };
  const clock = new Clock((t) => panes.forEach(([cv, zoom]) => { if (seen.has(cv)) draw(cv, t, zoom); })), wake = () => { if (seen.size) clock.wake(); };
  const eye = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target.firstChild) : seen.delete(e.target.firstChild))); wake(); }, { root: page });
  panes.forEach(([cv]) => eye.observe(cv.parentNode));
  const ro = new ResizeObserver(wake); ro.observe(page);
  page.addEventListener('scroll', wake, { passive: true });
  return { wake, end() { clock.end(); eye.disconnect(); ro.disconnect(); page.removeEventListener('scroll', wake); } };
}

export function showPearl(page, p) {
  const c = cat(p.a), ends = []; let gone = false;
  page.innerHTML = `
  <article class="pearl" style="--c:${HUE[p.a]};--ink:${INK[p.a]}">
    <div class="hero"><canvas aria-hidden="true"></canvas></div>
    <button class="back" aria-label="Back">${ICON.back}</button>
    <div class="col">
      <header><p class="kind">${CAT[p.a]}${esc(c.name)}</p><h1>${esc(p.t)}</h1></header>
      <div class="text">${p.written ? '<p class="wait">Opening…</p>' : `<p>${esc(p.h)}</p><p class="wait">This pearl is on the map, but it isn’t written yet. Wikipedia has the full story in the meantime.</p>`}</div>
      <footer hidden>
        <div class="window"><canvas role="img" aria-label="This pearl’s pebble among its neighbours"></canvas></div>
        <div class="acts">${p.written ? '<button class="btn main" data-collect></button>' : ''}<a class="btn" href="#/read/${slug(p.w)}">${ICON.book}Wikipedia</a></div>
        <h2>Nearby</h2><ul class="near"></ul>
      </footer>
    </div>
  </article>`;
  $('.back', page).onclick = () => back('#/');

  // The pebble among its neighbours, large at the top and again at the end where it is collected.
  const view = scene(page, p, [[$('.hero canvas', page), 1.9], [$('.window canvas', page), 1.7]]), wake = view.wake;
  aura.set(p, store.has(p.id));

  const btn = $('[data-collect]', page);
  const label = () => { if (!btn) return; const on = store.has(p.id); btn.innerHTML = on ? `${ICON.check}Collected` : 'Collect'; btn.setAttribute('aria-pressed', String(on)); };
  label();
  if (btn) btn.onclick = () => { const on = !store.has(p.id); store.collect(p.id, on); if (on && prefs.buzz) navigator.vibrate?.(18); label(); wake(); };
  ends.push(view.end, store.onChange(() => { label(); aura.set(p, store.has(p.id)); wake(); }));

  const finish = (ids) => {
    const list = (ids?.length ? ids : near(p));
    $('.near', page).innerHTML = list.map((q) => `<li><a class="row${q.written ? '' : ' later'}" href="#/p/${q.id}"><canvas width="88" height="88" aria-hidden="true"></canvas><span><b>${esc(q.t)}</b><span>${esc(q.h)}</span></span></a></li>`).join('');
    page.querySelectorAll('.near canvas').forEach((cv, i) => glass.piece(cv, list[i]));
    $('footer', page).hidden = false;
  };
  if (!p.written) { finish(); return () => ends.forEach((f) => f()); }

  const text = $('.text', page);
  fetch(`./pearls/${p.id}.html`).then((r) => { if (!r.ok) throw new Error(`pearl ${r.status}`); return r.text(); }).then((html) => {
    if (gone) return;
    text.innerHTML = html;
    text.querySelectorAll('[data-wiki]').forEach((a) => { a.href = `#/read/${slug(a.dataset.wiki)}`; });
    text.querySelectorAll('[data-pearl]').forEach((a) => { const q = pearl(a.dataset.pearl); if (q) { a.href = `#/p/${q.id}`; a.style.color = INK[q.a]; } });
    text.querySelectorAll('figure > img').forEach((im) => { const pane = document.createElement('span'); pane.className = 'pane'; im.replaceWith(pane); pane.append(im); });
    text.querySelectorAll('.guess').forEach(guess);
    text.querySelectorAll('.window-pan').forEach(pan);
    text.querySelectorAll('[data-demo]').forEach((box) => {
      import(`../demos/${box.dataset.demo}.js`).then((m) => { if (gone) return; box.innerHTML = ''; const end = m.default(box, { color: HUE[p.a], ink: INK[p.a], page }); if (end) ends.push(end); })
        .catch((err) => { console.error(err); box.innerHTML = `<p class="wait">${navigator.onLine ? 'This part didn’t load.' : 'This part isn’t saved on this device yet.'}</p>`; });
    });
    if (text.querySelector('[data-photo]')) getCredits().then((all) => text.querySelectorAll('[data-photo]').forEach((f) => photo(f, all[f.dataset.photo])));
    const n = text.querySelector('[data-near]');
    finish(n && n.dataset.near.split(',').map((s) => pearl(s.trim())).filter(Boolean));
    n?.remove();
    ends.push(keepPlace(page, text, $('footer', page), p.id));
  }).catch((err) => {
    console.error(err); if (gone) return;
    text.innerHTML = `<p>${esc(p.h)}</p><p class="wait">${navigator.onLine ? 'The rest of this pearl didn’t load. Try opening it again.' : 'You’re offline, and this pearl isn’t saved on this device yet.'}</p>`;
    finish();
  });
  return () => { gone = true; ends.forEach((f) => f()); };
}

export function guess(box) {
  const all = [...box.querySelectorAll('button')];
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || box.classList.contains('done')) return;
    box.classList.add('done');
    all.forEach((x) => { x.disabled = true; if ('right' in x.dataset) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
    const said = box.querySelector('.reveal');
    said?.setAttribute('role', 'status');
    box.dispatchEvent(new CustomEvent('guessed', { bubbles: true, detail: { right: 'right' in b.dataset, button: b } }));
  });
}

/** A picture larger than its frame. Touch scrolls it; a mouse drags it. */
function pan(box) {
  const im = box.querySelector('img'), ring = box.querySelector('.ring'), [x, y] = box.dataset.at.split(' ').map(Number);
  im.draggable = false;
  const h = im.clientWidth * im.getAttribute('height') / im.getAttribute('width');
  if (ring) { ring.style.left = `${x * im.clientWidth}px`; ring.style.top = `${y * h}px`; }
  box.scrollTo(x * im.clientWidth - box.clientWidth / 2, y * h - box.clientHeight / 2);
  box.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    const from = [e.clientX + box.scrollLeft, e.clientY + box.scrollTop];
    const move = (m) => box.scrollTo(from[0] - m.clientX, from[1] - m.clientY);
    const up = () => { box.classList.remove('held'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    box.classList.add('held'); addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
}

function photo(fig, c) {
  if (!c || c.missing) return;
  const who = [c.by, c.licence].filter(Boolean).map(esc).join(', ');
  const note = `<small><a href="${esc(c.page)}" target="_blank" rel="noopener">Photo: ${who}</a></small>`;
  const cap = fig.querySelector('figcaption') || fig.appendChild(document.createElement('figcaption'));
  cap.insertAdjacentHTML('beforeend', ` ${fig.dataset.credit ? note.replace('Photo:', `${esc(fig.dataset.credit)}:`) : note}`);
}
