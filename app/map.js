// The map in its three forms: the stream of pebbles, the whole of it at once, and a list.
import { D, HUE, INK, cat, pearl } from './data.js';
import { glass, Clock, fit } from './glass.js';
import * as store from './store.js';
import { $, CAT, ICON, esc, mark, still, wide } from './ui.js';
import { prefs } from './prefs.js';
import { openSettings } from './settings.js';
import { go } from './main.js';
import { find, loadText } from './search.js';
import { three, others } from './suggest.js';

let root, view = '', picked = null, clock, size = { w: 0, h: 0 }, geo = {}, target = null;
const spot = { top: null, over: 0 }; // where the stream's canvas sits, and how far it reaches past the screen
const el = {};
const HEAD = 58;
const VIEWS = [['stream', 'Pebbles', 'pebbles'], ['whole', 'The whole map', 'whole'], ['list', 'List and search', 'list']];

export function start(box) {
  root = box;
  root.innerHTML = `
    <header class="bar">
      <a class="brand" href="#/">${mark(28)}<span>Mindmap</span></a>
      <nav class="views" aria-label="View">${VIEWS.map(([k, n, i]) => `<a class="tool" href="#/${k === 'stream' ? '' : k}" data-v="${k}" aria-label="${n}" title="${n}">${ICON[i]}</a>`).join('')}</nav>
      <button class="tool" id="settings" aria-label="Settings" title="Settings">${ICON.gear}</button>
    </header>
    <div id="stream" class="scroll" tabindex="-1"><div class="flow"><canvas role="img" aria-label="A stream of glass pebbles, one for each pearl. The list has the same pearls as text."></canvas><div class="names"></div></div></div>
    <div id="whole" hidden><canvas role="img" aria-label="The whole stream of pebbles"></canvas><div class="names"></div></div>
    <div id="list" class="scroll" hidden></div>
    <a class="dock" href="#/" hidden><canvas width="192" height="192" aria-hidden="true"></canvas><span><b></b><span></span><em></em></span>${ICON.next}</a>
    <button class="more-ideas" hidden>Three ideas</button>
    <div class="trio" role="group" aria-label="Three to choose from" hidden></div>`;
  Object.assign(el, { stream: $('#stream', root), flow: $('.flow', root), cv: $('#stream canvas', root), names: $('#stream .names', root), whole: $('#whole', root), wcv: $('#whole canvas', root), wnames: $('#whole .names', root), list: $('#list', root), dock: $('.dock', root), more: $('.more-ideas', root), trio: $('.trio', root) });
  // Opens on the pearl left partway, if that was the last one; otherwise on three to choose from.
  const last = pearl(store.last());
  picked = last && store.place(last.id) ? last : null;
  clock = new Clock(paint);
  const wake = () => clock.wake();
  el.stream.addEventListener('scroll', wake, { passive: true });
  root.addEventListener('pointerdown', wake, { passive: true });
  root.addEventListener('pointermove', wake, { passive: true });
  el.flow.addEventListener('click', (e) => {
    const b = el.flow.getBoundingClientRect(), p = glass.hit((e.clientX - b.left - geo.x) / geo.z, (e.clientY - b.top - geo.y) / geo.z);
    if (!p) return;
    if (wide() || p === picked) { pick(p); go(`#/p/${p.id}`); } else pick(p);
  });
  el.more.addEventListener('click', () => { picked = null; dock(); clock.wake(); $('button', el.trio)?.focus({ preventScroll: true }); });
  el.trio.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id) { pick(pearl(b.dataset.id), { follow: true }); el.dock.focus({ preventScroll: true }); } else { ideas(others()); $('[data-others]', el.trio).focus({ preventScroll: true }); } });
  $('#settings', root).addEventListener('click', openSettings);
  el.wcv.addEventListener('click', (e) => { target = Math.max(0, Math.min(D.h, (e.offsetY - geo.wy) / geo.wz)); go('#/'); });
  store.onChange(() => { if (view === 'list') list(); if (view === 'whole') whole(); dock(); clock.wake(); });
  new ResizeObserver(() => { measure(); clock.wake(); }).observe(root);
  prefs.onChange(() => { spot.top = null; if (view === 'list') rows(); dock(); clock.wake(); });
  measure(); dock();
}

function measure() {
  const w = root.clientWidth, h = root.clientHeight;
  if (!w || !h) return;
  const keep = geo.z && el.stream.scrollTop / geo.z;
  size = { w, h };
  // The names, a gap, then the pebbles.
  const name = w > 420 ? 92 : 74, rail = 16 + name + 20, z = Math.min(1.5, (w - rail - 8) / D.w);
  geo = { ...geo, x: rail, y: 12, z };
  el.flow.style.height = `${D.h * z + 170}px`;
  // The canvas is taller than the screen and scrolls with the page, so pebbles and names move as one.
  spot.over = Math.round((h - HEAD) * 0.32); spot.top = null;
  fit(el.cv, w, h - HEAD + 2 * spot.over);
  el.names.innerHTML = D.cats.map((c, i) => { const y = geo.y + c.top * z, end = i < D.cats.length - 1 ? geo.y + D.cats[i + 1].top * z : D.h * z; return `<div style="top:${y}px;height:${Math.max(76, end - y - 8)}px;width:${name}px"><h2><span style="color:${INK[c.k]}">${CAT[c.k]}</span>${esc(c.name)}</h2></div>`; }).join('');
  if (keep) el.stream.scrollTop = keep * z;
  if (view === 'whole') whole();
}

export function show(name) {
  if (name === view && name === 'list' && L.show !== 'all') rows(); // what's started or collected may have changed since
  if (name !== view) {
    view = name;
    root.dataset.view = name;
    el.stream.hidden = name !== 'stream'; el.whole.hidden = name !== 'whole'; el.list.hidden = name !== 'list';
    if (name === 'whole') whole();
    if (name === 'list') list(true);
    if (name === 'stream') { if (target === null) centre(picked, false); else { el.stream.scrollTop = target * geo.z - size.h * 0.25; target = null; } }
  }
  root.querySelectorAll('[data-v]').forEach((a) => { const on = a.dataset.v === name; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  dock(); clock.wake();
}
export const awake = (on) => clock.run(on);

export function pick(p, { follow = false } = {}) {
  picked = p; store.setLast(p.id);
  dock();
  if (follow) centre(p, true);
  clock.wake();
}
function centre(p, smooth) {
  if (view !== 'stream' || !p) return;
  const y = geo.y + p.y * geo.z, room = size.h - HEAD - 120, top = el.stream.scrollTop;
  if (smooth && y > top + 60 && y < top + room - 20) return;
  el.stream.scrollTo({ top: Math.max(0, y - room * 0.5), behavior: smooth && !still() ? 'smooth' : 'auto' });
}
function ideas(list = three()) {
  el.trio.hidden = !!picked || view !== 'stream' || !list.length;
  if (el.trio.hidden) return;
  el.trio.innerHTML = `<header><h2>Three to choose from</h2><button data-others>Show others</button></header><div>${list.map((p) => `<button data-id="${p.id}"><canvas width="124" height="124" aria-hidden="true"></canvas><b>${esc(p.t)}</b></button>`).join('')}</div>`;
  el.trio.querySelectorAll('canvas').forEach((cv, i) => glass.piece(cv, list[i]));
}
function dock() {
  el.dock.hidden = !picked || view !== 'stream';
  el.more.hidden = el.dock.hidden;
  ideas();
  if (!picked) return;
  el.dock.style.setProperty('--c', HUE[picked.a]);
  el.dock.href = `#/p/${picked.id}`;
  $('b', el.dock).textContent = picked.t;
  $('span span', el.dock).textContent = picked.h;
  $('em', el.dock).textContent = store.has(picked.id) ? 'Collected' : !picked.written ? 'Not written yet' : store.place(picked.id) ? 'Started' : '';
  glass.piece($('canvas', el.dock), picked);
}

function paint(t) {
  if (view === 'stream') {
    const d = devicePixelRatio || 1, scroll = el.stream.scrollTop, top = Math.round((scroll - spot.over) * d) / d, H = size.h - HEAD, moved = top !== spot.top;
    if (moved) { el.cv.style.transform = `translateY(${top}px)`; spot.top = top; }
    // While the page holds still, only the part on screen needs fresh light.
    glass.paint(el.cv, { x: -geo.x / geo.z, y: (top - geo.y) / geo.z, z: geo.z }, size.w, H + 2 * spot.over, t, { pick: picked, from: scroll / geo.z, strip: moved || picked !== spot.pick ? null : [spot.over - 60, spot.over + H + 60] });
    spot.pick = picked;
  }
  else if (view === 'whole') glass.paint(el.wcv, { x: -geo.wx / geo.wz, y: -geo.wy / geo.wz, z: geo.wz }, size.w, size.h - HEAD, t);
  if (view === 'stream' && picked && glass.burst.has(picked.i)) glass.piece($('canvas', el.dock), picked);
}

// ---------- The whole map ----------
function whole() {
  const h = size.h - HEAD, z = Math.min((h - 28) / D.h, (size.w * 0.42) / D.w);
  Object.assign(geo, { wx: 20, wy: 8, wz: z });
  fit(el.wcv, size.w, h);
  // Names sit level with their section, pushed apart where sections are short.
  const gap = Math.min(52, (h - 30) / D.cats.length), y = D.cats.map((c) => geo.wy + c.top * z);
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + gap);
  y[y.length - 1] = Math.min(y[y.length - 1], h - gap);
  for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - gap);
  el.wnames.innerHTML = D.cats.map((c, i) => {
    const mine = c.pearls.filter((p) => store.has(p.id)).sort((a, b) => store.got()[b.id] - store.got()[a.id]);
    return `<button data-k="${c.k}" style="top:${y[i]}px;left:${geo.wx + D.w * z + 20}px;height:${gap}px"><b><i style="color:${INK[c.k]}">${CAT[c.k]}</i>${esc(c.name)}</b>${mine.length && gap > 40 ? `<span>${esc(mine[0].t)}</span>` : ''}</button>`;
  }).join('');
  el.wnames.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { target = cat(b.dataset.k).top + size.h * 0.22 / geo.z; go('#/'); } };
}

// ---------- The list ----------
const PAGE = 60; // rows drawn at a time; more follow as the end comes into view
const L = { q: '', show: 'all', open: new Set(), n: PAGE };
const FILTERS = [['all', 'All'], ['read', 'To read'], ['part', 'Started'], ['got', 'Collected']];
let more = null;
function list(fresh) {
  if (fresh || !el.list.firstChild) {
    el.list.innerHTML = `<div class="find"><label class="field">${ICON.search}<input type="search" placeholder="Search ${D.pearls.length} pearls" aria-label="Search pearls" value="${esc(L.q)}"></label><div class="tabs" role="group" aria-label="Show">${FILTERS.map(([k, n]) => `<button data-f="${k}">${n}</button>`).join('')}</div></div><div class="rows"></div>`;
    $('input', el.list).addEventListener('input', (e) => { L.q = e.target.value; L.n = PAGE; rows(); });
    more = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) addRows(); }, { root: el.list, rootMargin: '600px' });
    el.list.onclick = (e) => {
      const f = e.target.closest('[data-f]'), c = e.target.closest('[data-c]');
      if (f) { L.show = f.dataset.f; L.n = PAGE; rows(); }
      if (c) { const k = c.dataset.c; if (L.open.has(k)) L.open.delete(k); else L.open.add(k); rows(); $(`[data-c="${k}"]`, el.list)?.focus({ preventScroll: true }); }
    };
  }
  loadText().then(() => { if (L.q.trim()) rows(); });
  rows();
}
const row = (p, said) => `<li><a class="row${p.written ? '' : ' later'}" href="#/p/${p.id}"><canvas data-p="${p.i}" width="88" height="88" aria-hidden="true"></canvas><span><b>${esc(p.t)}</b><span>${said ? `${esc(said[0])}<mark>${esc(said[1])}</mark>${esc(said[2])}` : esc(p.h)}</span></span></a></li>`;
const pieces = (box) => box.querySelectorAll('canvas[data-p]').forEach((cv) => glass.piece(cv, D.pearls[cv.dataset.p]));
/** Draws the next rows of a long list. */
function addRows() {
  const ul = $('.flat', el.list), from = L.n; if (!ul) return;
  L.n += PAGE;
  const part = document.createElement('ul');
  part.innerHTML = L.hits.slice(from, L.n).map(({ p, said }) => row(p, said?.())).join('');
  pieces(part); ul.append(...part.children);
  if (L.n >= L.hits.length) { more.disconnect(); $('.foot', el.list)?.remove(); }
}
/** Three pebbles to stand for a category: the latest collected, or its first ones. */
const few = (c) => { const at = store.got(), mine = c.pearls.filter((p) => store.has(p.id)).sort((a, b) => at[b.id] - at[a.id]); return [...mine, ...c.pearls.filter((p) => !store.has(p.id))].slice(0, 3); };
function rows() {
  el.list.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === L.show)));
  const q = L.q.trim(), WHICH = { all: () => true, got: (p) => store.has(p.id), part: (p) => !!store.place(p.id), read: (p) => p.written && !store.has(p.id) };
  const box = $('.rows', el.list), flat = q || L.show !== 'all';
  if (flat) {
    const among = L.show === 'part' ? store.started().map(pearl).filter(Boolean) : D.pearls.filter(WHICH[L.show]), hits = L.hits = find(q, among);
    const none = q ? 'Nothing matches that.' : { got: 'Pearls you collect will show up here.', part: 'Pearls you leave partway will wait for you here.', read: 'You’ve collected everything that’s ready.' }[L.show];
    more?.disconnect();
    box.innerHTML = (L.show === 'got' && !q && hits.length ? '<a class="btn try" href="#/test">Test me on these</a>' : '')
      + (hits.length ? `<ul class="flat">${hits.slice(0, L.n).map(({ p, said }) => row(p, said?.())).join('')}</ul>${hits.length > L.n ? '<p class="foot" aria-hidden="true"></p>' : ''}` : `<p class="none">${none}</p>`);
    const end = $('.foot', box); if (end) more.observe(end);
  } else {
    box.innerHTML = D.cats.map((c) => {
      const open = L.open.has(c.k); let g = -1;
      return `<section class="sec${open ? ' open' : ''}" style="--c:${HUE[c.k]}"><h2><button data-c="${c.k}" aria-expanded="${open}"><span style="color:${INK[c.k]}">${CAT[c.k]}</span><span class="name">${esc(c.name)}</span><span class="few" aria-hidden="true">${few(c).map((p) => `<canvas data-p="${p.i}" width="66" height="66"></canvas>`).join('')}</span></button></h2>${open ? c.pearls.map((p) => { const h = p.g !== g ? `${g >= 0 ? '</ul>' : ''}<h3>${esc(D.groups[p.g])}</h3><ul>` : ''; g = p.g; return h + row(p); }).join('') + '</ul>' : ''}</section>`;
    }).join('');
  }
  pieces(box);
}
