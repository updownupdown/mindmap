// Trails: walk from one article to another by following links, in as few steps as you can.
import { G, byName, rng, pickTrail, distancesTo } from './data.js';
import * as store from './store.js';

const distCache = new Map();
export function dist(trail) {
  const to = byName(trail.to);
  if (!to) return null;
  if (!distCache.has(to.id)) distCache.set(to.id, distancesTo(to.id));
  return distCache.get(to.id);
}

// A light tap of the phone's vibration on each step (Android), unless reduced motion is on.
function buzz(p) {
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(p); } catch { /* not supported */ }
}

export const steps = (t) => t.path.length - 1 + (t.back || 0);
export const here = (t) => byName(t.path[t.path.length - 1]);
export const valid = (t) => !!(t && byName(t.from) && byName(t.to) && t.path.every((p) => byName(p)));

function fresh(kind, pick, extra = {}) {
  const from = G.nodes[pick.from], to = G.nodes[pick.to];
  return { id: `${kind}-${Date.now().toString(36)}`, kind, from: from.title, to: to.title, par: pick.par, path: [from.title], back: 0, lit: [], done: false, gaveUp: false, started: 0, ended: 0, ...extra };
}

/** Today's trail: the same for everyone on the same map, fixed once first seen. */
export function daily(key = store.today()) {
  const have = store.get().daily[key];
  if (valid(have)) return have;
  const rand = rng(`mindmap/${key}`);
  const par = [3, 4, 4, 4, 5][Math.floor(rand() * 5)];
  const recent = Object.entries(store.get().daily).filter(([k]) => k >= store.addDays(key, -90)).flatMap(([, t]) => [t.to, t.from]);
  const pick = pickTrail(rand, par, { avoid: recent }) || pickTrail(rand, par);
  if (!pick) return null;
  const t = fresh('daily', pick, { id: `daily-${key}`, date: key });
  store.update((s) => { s.daily[key] = t; });
  return t;
}

export function newFree({ par = 4, realm = null, to = null, from = null } = {}) {
  const rand = rng(`${Date.now()}-${Math.random()}`);
  const recent = store.get().trails.slice(-30).map((t) => t.to);
  const pick = pickTrail(rand, par, { realm, to, from, avoid: recent }) || pickTrail(rand, par, { realm, to, from });
  if (!pick) return null;
  const t = fresh('free', pick);
  store.update((s) => {
    // Only one unfinished free trail at a time: a new one replaces it.
    s.trails = s.trails.filter((x) => x.done || !x.started);
    s.trails.push(t);
    if (s.trails.length > 300) s.trails = s.trails.slice(-300);
  });
  return t;
}

/** A trail by its id, as stored. */
export function find(id) {
  const s = store.get();
  if (id === 'daily') return daily();
  if (id.startsWith('daily-')) {
    const key = id.slice(6);
    if (s.daily[key]) return s.daily[key];
    // A missed day from the past month can still be played.
    const now = store.today();
    return /^\d{4}-\d{2}-\d{2}$/.test(key) && key <= now && key >= store.addDays(now, -30) ? daily(key) : null;
  }
  return s.trails.find((t) => t.id === id) || null;
}
export const unfinished = () => [...store.get().trails].reverse().find((t) => !t.done && t.started && valid(t)) || null;

function save(t) {
  store.update((s) => {
    if (t.kind === 'daily') s.daily[t.date] = t;
    else { const i = s.trails.findIndex((x) => x.id === t.id); if (i >= 0) s.trails[i] = t; else s.trails.push(t); }
  });
}

export function start(t) {
  if (t.started) return;
  t.started = Date.now();
  if (store.markSeen(t.from)) t.lit.push(t.from);
  save(t);
}

/** Follows a link. Returns { won, lit }. */
export function step(t, id) {
  if (t.done) return { won: false };
  const n = G.nodes[id];
  if (!t.started) start(t);
  t.path.push(n.title);
  const lit = store.markSeen(n.title);
  if (lit) t.lit.push(n.title);
  const won = n.title === t.to;
  if (won) { t.done = true; t.ended = Date.now(); }
  buzz(won ? [18, 60, 28] : 8);
  save(t);
  return { won, lit };
}

export function back(t) {
  if (t.done || t.path.length < 2) return false;
  t.path.pop();
  t.back = (t.back || 0) + 1;
  save(t);
  return true;
}

export function giveUp(t) {
  t.done = true;
  t.gaveUp = true;
  t.ended = Date.now();
  save(t);
}

/** Warmer, colder or the same, compared with the article before. */
export function hint(t) {
  const d = dist(t);
  const cur = here(t);
  if (!d || !cur) return null;
  const now = d[cur.id];
  if (now < 0) return { kind: 'stuck', text: 'No way on from here' , away: -1 };
  if (t.path.length < 2) return { kind: 'start', text: 'Start', away: now };
  const prev = byName(t.path[t.path.length - 2]);
  const was = prev ? d[prev.id] : now;
  if (was < 0 || now < was) return { kind: 'warm', text: 'Warmer', away: now };
  if (now > was) return { kind: 'cold', text: 'Colder', away: now };
  return { kind: 'same', text: 'No closer', away: now };
}

export function verdict(t) {
  if (t.gaveUp) return 'Revealed';
  const over = steps(t) - t.par;
  if (over <= 0) return 'On par';
  if (over === 1) return 'One over par';
  if (over === 2) return 'Two over par';
  return `${over} over par`;
}

export function stats() {
  const all = [...Object.values(store.get().daily), ...store.get().trails].filter((t) => t.done && valid(t));
  const won = all.filter((t) => !t.gaveUp);
  return {
    played: all.length,
    won: won.length,
    onPar: won.filter((t) => steps(t) <= t.par).length,
    avgOver: won.length ? won.reduce((s, t) => s + (steps(t) - t.par), 0) / won.length : 0,
  };
}
