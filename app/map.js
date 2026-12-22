// The map in its three forms: the stream of pebbles, the whole of it at once, and a list.
import { D, INK, cat, written, pearl } from './data.js';
import { glass, Clock, fit } from './glass.js';
import * as store from './store.js';
import { $, ICON, esc, mark, still, wide } from './ui.js';
import { LOOKS } from './looks.js';
import { go } from './main.js';

let root, view = '', picked = null, clock, size = { w: 0, h: 0 }, geo = {}, target = null;
const el = {};
const HEAD = 56;

export function start(box) {
  root = box;
  root.innerHTML = `
    <header class="bar">
      <a class="brand" href="#/">${mark(28)}<span>Mindmap</span></a>
      <button class="chip" id="next"><i class="dot"></i><span></span></button>
      <a class="tool" href="#/whole" id="to-whole" aria-label="The whole map">${ICON.whole}</a>
      <a class="tool" href="#/list" id="to-list" aria-label="List and search">${ICON.list}</a>
    </header>
    <div id="stream" class="scroll" tabindex="-1"><div class="flow"><canvas role="img" aria-label="A stream of glass pebbles, one for each pearl. The list has the same pearls as text."></canvas><div class="names"></div></div></div>
    <div id="whole" hidden><canvas role="img" aria-label="The whole stream of pebbles"></canvas><div class="names"></div></div>
    <div id="list" class="scroll" hidden></div>
    <a class="dock" href="#/" hidden><canvas width="192" height="192" aria-hidden="true"></canvas><span><b></b><span></span><em></em></span>${ICON.next}</a>
    <div class="looks" hidden></div>`;
  Object.assign(el, { stream: $('#stream', root), flow: $('.flow', root), cv: $('#stream canvas', root), names: $('#stream .names', root), whole: $('#whole', root), wcv: $('#whole canvas', root), wnames: $('#whole .names', root), list: $('#list', root), dock: $('.dock', root), looks: $('.looks', root), next: $('#next', root) });
  picked = pearl(store.last()) || todo()[0] || written()[0] || D.pearls[0];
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
  glass.follow(el.cv, el.stream);
  el.wcv.addEventListener('click', (e) => { target = Math.max(0, Math.min(D.h, (e.offsetY - geo.wy) / geo.wz)); go('#/'); });
  // Steps through the pearls that are written and not collected yet.
  el.next.addEventListener('click', () => {
    const t = todo(); if (!t.length) return;
    const p = t.find((q) => q.i > picked.i) || t[0];
    if (view !== 'stream') go('#/');
    pick(p, { follow: true });
    if (wide()) go(`#/p/${p.id}`);
  });
  store.onChange(() => { chip(); if (view === 'list') list(); if (view === 'whole') whole(); dock(); clock.wake(); });
  new ResizeObserver(() => { measure(); clock.wake(); }).observe(root);
  chip(); measure(); dock();
}
const todo = () => written().filter((p) => !store.has(p.id));
function chip() { const n = todo().length; el.next.hidden = !n; $('span', el.next).textContent = `${n} to read`; }

function measure() {
  const w = root.clientWidth, h = root.clientHeight;
  if (!w || !h) return;
  const keep = geo.z && el.stream.scrollTop / geo.z;
  size = { w, h };
  const rail = w > 420 ? 116 : 94, z = Math.min(1.5, (w - rail - 6) / D.w);
  geo = { ...geo, x: rail, y: 12, z };
  el.flow.style.height = `${D.h * z + 170}px`;
  fit(el.cv, w, h - HEAD);
  el.names.innerHTML = D.cats.map((c, i) => { const y = geo.y + c.top * z, end = i < D.cats.length - 1 ? geo.y + D.cats[i + 1].top * z : D.h * z; return `<div style="top:${y}px;height:${Math.max(56, end - y - 8)}px;width:${rail - 6}px"><h2 style="color:${INK[c.k]}">${esc(c.name)}</h2></div>`; }).join('');
  if (keep) el.stream.scrollTop = keep * z;
  if (view === 'whole') whole();
}

export function show(name) {
  const trying = name === 'looks'; if (trying) name = 'stream';
  if (trying !== !el.looks.hidden) { el.looks.hidden = !trying; if (trying) looks(); else if (glass.all) { glass.all = false; glass.fill(); } }
  if (name !== view) {
    view = name;
    root.dataset.view = name;
    el.stream.hidden = name !== 'stream'; el.whole.hidden = name !== 'whole'; el.list.hidden = name !== 'list';
    if (name === 'whole') whole();
    if (name === 'list') list(true);
    if (name === 'stream') { if (target === null) centre(picked, false); else { el.stream.scrollTop = target * geo.z - size.h * 0.25; target = null; } }
  }
  for (const [id, n] of [['#to-whole', 'whole'], ['#to-list', 'list']]) { const a = $(id, root); a.classList.toggle('on', name === n); a.href = name === n ? '#/' : `#/${n}`; }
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
function dock() {
  if (!picked) return;
  el.dock.hidden = view !== 'stream' || !el.looks.hidden;
  el.dock.href = `#/p/${picked.id}`;
  $('b', el.dock).textContent = picked.t;
  $('span span', el.dock).textContent = picked.h;
  $('em', el.dock).textContent = store.has(picked.id) ? 'Collected' : picked.written ? '' : 'Not written yet';
  glass.piece($('canvas', el.dock), picked);
}

// ---------- Trying the looks ----------
function looks() {
  const l = LOOKS.find((k) => k.id === glass.look);
  el.looks.innerHTML = `<p><b>${LOOKS.indexOf(l) + 1}. ${esc(l.name)}</b><span>${esc(l.about)}</span></p>
    <div class="chips" role="group" aria-label="Look">${LOOKS.map((k, i) => `<button class="chip" data-l="${k.id}" aria-label="${i + 1}. ${esc(k.name)}" aria-pressed="${k === l}">${i + 1}</button>`).join('')}<button class="chip" data-all aria-pressed="${glass.all}" aria-label="Light every pebble">All lit</button></div>`;
  el.looks.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l) { glass.look = b.dataset.l; store.setLook(b.dataset.l); } else { glass.all = !glass.all; glass.fill(); }
    looks(); clock.wake(); $(b.dataset.l ? `[data-l="${b.dataset.l}"]` : '[data-all]', el.looks).focus({ preventScroll: true });
  };
}

function paint(t) {
  if (view === 'stream') glass.paint(el.cv, { x: -geo.x / geo.z, y: (el.stream.scrollTop - geo.y) / geo.z, z: geo.z }, size.w, size.h - HEAD, t, { pick: picked });
  else if (view === 'whole') glass.paint(el.wcv, { x: -geo.wx / geo.wz, y: -geo.wy / geo.wz, z: geo.wz }, size.w, size.h - HEAD, t);
  if (view === 'stream' && glass.burst.has(picked.i)) glass.piece($('canvas', el.dock), picked);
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
    return `<button data-k="${c.k}" style="top:${y[i]}px;left:${geo.wx + D.w * z + 20}px;height:${gap}px"><b style="color:${INK[c.k]}">${esc(c.name)}</b>${mine.length && gap > 40 ? `<span>${esc(mine[0].t)}</span>` : ''}</button>`;
  }).join('');
  el.wnames.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { target = cat(b.dataset.k).top + size.h * 0.22 / geo.z; go('#/'); } };
}

// ---------- The list ----------
const L = { q: '', show: 'all', open: new Set() };
const FILTERS = [['all', 'All'], ['read', 'To read'], ['got', 'Collected']];
function list(fresh) {
  if (fresh || !el.list.firstChild) {
    el.list.innerHTML = `<div class="find"><label class="field">${ICON.search}<input type="search" placeholder="Search ${D.pearls.length} pearls" aria-label="Search pearls" value="${esc(L.q)}"></label><div class="chips" role="group" aria-label="Show">${FILTERS.map(([k, n]) => `<button class="chip" data-f="${k}">${n}</button>`).join('')}</div></div><div class="rows"></div><p class="foot"><a href="#/about">About Mindmap</a></p>`;
    $('input', el.list).addEventListener('input', (e) => { L.q = e.target.value; rows(); });
    el.list.onclick = (e) => {
      const f = e.target.closest('[data-f]'), c = e.target.closest('[data-c]');
      if (f) { L.show = f.dataset.f; rows(); }
      if (c) { const k = c.dataset.c; if (L.open.has(k)) L.open.delete(k); else L.open.add(k); rows(); $(`[data-c="${k}"]`, el.list)?.focus({ preventScroll: true }); }
    };
  }
  rows();
}
const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase();
function rows() {
  el.list.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === L.show)));
  const q = plain(L.q.trim()), keep = (p) => (L.show === 'all' || (L.show === 'got' ? store.has(p.id) : p.written && !store.has(p.id))) && (!q || plain(`${p.t} ${p.h} ${D.groups[p.g]}`).includes(q));
  const row = (p) => `<li><a class="row${p.written ? '' : ' later'}" href="#/p/${p.id}"><canvas data-p="${p.i}" width="88" height="88" aria-hidden="true"></canvas><span><b>${esc(p.t)}</b><span>${esc(p.h)}</span></span></a></li>`;
  const box = $('.rows', el.list), flat = q || L.show !== 'all';
  if (flat) {
    const hits = D.pearls.filter(keep);
    box.innerHTML = hits.length ? `<ul class="flat">${hits.slice(0, 80).map(row).join('')}</ul>${hits.length > 80 ? '<p class="foot">Keep typing to narrow it down.</p>' : ''}` : `<p class="none">${q ? 'Nothing matches that.' : L.show === 'got' ? 'Pearls you collect will show up here.' : 'You’ve collected everything that’s ready.'}</p>`;
  } else {
    box.innerHTML = D.cats.map((c) => {
      const open = L.open.has(c.k); let g = -1;
      return `<section class="sec"><h2><button data-c="${c.k}" aria-expanded="${open}"><canvas data-s="${c.k}" width="176" height="108" aria-hidden="true"></canvas><span>${esc(c.name)}</span>${ICON.next}</button></h2>${open ? c.pearls.map((p) => { const h = p.g !== g ? `${g >= 0 ? '</ul>' : ''}<h3 style="color:${INK[c.k]}">${esc(D.groups[p.g])}</h3><ul>` : ''; g = p.g; return h + row(p); }).join('') + '</ul>' : ''}</section>`;
    }).join('');
    box.querySelectorAll('canvas[data-s]').forEach((cv) => { const c = cat(cv.dataset.s), y = c.pearls.reduce((s, p) => s + p.y, 0) / c.pearls.length, w = 150, h = w * cv.height / cv.width; glass.render(cv, { x: 70, y: y - h / 2, z: cv.width / w }, cv.width, cv.height, 3); });
  }
  box.querySelectorAll('canvas[data-p]').forEach((cv) => glass.piece(cv, D.pearls[cv.dataset.p]));
}
