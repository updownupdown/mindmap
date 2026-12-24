// Three pearls to choose from, each from a different category. They stay put until they're read, or swapped for others.
import { D, pearl, written } from './data.js';
import * as store from './store.js';

const fresh = (p) => p?.written && !store.has(p.id) && !store.place(p.id);
const any = (list) => list[Math.floor(Math.random() * list.length)];

/** Fills `kept` up to three. */
function fill(kept) {
  let pool = written().filter((p) => fresh(p) && !kept.includes(p));
  const seen = new Set(store.shown()), unseen = pool.filter((p) => !seen.has(p.id));
  if (unseen.length >= 3) pool = unseen;
  const got = Object.entries(store.got()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => pearl(id)).filter(Boolean);
  const share = new Map(D.cats.map((c) => [c.k, c.pearls.filter((p) => store.has(p.id)).length / (c.pearls.length || 1) + Math.random() * 0.12]));
  const out = [...kept];
  while (out.length < 3 && pool.length) {
    const used = new Set(out.map((p) => p.a)), open = pool.filter((p) => !used.has(p.a)), from = open.length ? open : pool;
    let next = null;
    // The first follows something collected lately: a pearl where that one's two categories meet.
    if (!out.length && got.length) { const g = any(got); next = any(from.filter((p) => p.a === g.b || p.b === g.a)); }
    // The others come from the categories that have been explored least.
    if (!next) { const k = from.map((p) => p.a).reduce((a, b) => (share.get(b) < share.get(a) ? b : a)); next = any(from.filter((p) => p.a === k)); }
    out.push(next); pool = pool.filter((p) => p !== next);
  }
  store.suggest(out.map((p) => p.id));
  return out;
}
export function three() {
  const kept = store.ideas().map(pearl).filter(fresh);
  return kept.length === 3 ? kept : fill(kept);
}
export const others = () => fill([]);
