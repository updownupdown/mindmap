// Finds pearls by their title, one-liner, group or category, or by anything written in them.
// The words themselves come from data/search.json, made by tools/search.py when the site is published.
import { D, cat } from './data.js';

let texts = null, asked = null;
/** Fetches the pearls' text, once. Until it's here (or if it can't be had), search covers everything but that. */
export function loadText() {
  return (asked ||= fetch('./data/search.json').then((r) => { if (!r.ok) throw new Error(`search ${r.status}`); return r.json(); })
    .then((d) => { texts = d; }).catch(() => { asked = null; }));
}

export const plain = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').toLowerCase();
const SMALL = new Set('a an and are as at be by did do does for from how in is it its of on or that the this to was what when where who why with'.split(' '));
const cut = (s) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** A word in a text counts if it begins like the one typed. Short ones must match whole, so “bee” finds bees and not “been”. */
const pattern = (w) => `(?<![\\p{L}\\p{N}])${w}${w.length > 3 ? '' : '(?:s|es)?(?![\\p{L}\\p{N}])'}`;

const fields = new Map(), flat = new Map();
const field = (p) => { let f = fields.get(p.i); if (!f) fields.set(p.i, f = { t: plain(p.t), h: plain(p.h), g: plain(`${D.groups[p.g]} ${cat(p.a).name}`) }); return f; };
const body = (p) => { if (!texts?.[p.id]) return ''; let s = flat.get(p.i); if (s === undefined) flat.set(p.i, s = plain(texts[p.id])); return s; };

/** The pearls that match, best first: { p, said }, where said is a piece of the text if that's where the match was. */
export function find(query, among = D.pearls) {
  const q = plain(query.trim()), all = cut(query), words = all.filter((w) => !SMALL.has(w)), use = words.length ? words : all;
  if (!q) return among.map((p) => ({ p }));
  const starts = use.map((w) => new RegExp(pattern(w), 'u')), every = use.map((w) => new RegExp(pattern(w), 'gu')), hits = [];
  for (const p of among) {
    const f = field(p), has = (s) => starts.length > 0 && starts.every((r) => r.test(s));
    let rank = f.t.startsWith(q) ? 0 : has(f.t) ? 1 : f.t.includes(q) ? 2 : has(f.h) || f.h.includes(q) ? 3 : has(f.g) ? 4 : 9, n = 0;
    if (rank === 9 && q.length > 1) {
      const s = body(p);
      if (has(`${f.t} ${f.h} ${f.g} ${s}`)) { rank = 5; n = every.reduce((m, r) => m + (s.match(r)?.length || 0), 0); }
    }
    if (rank < 9) hits.push({ p, rank, n });
  }
  return hits.sort((a, b) => a.rank - b.rank || b.n - a.n || a.p.i - b.p.i).map(({ p, rank }) => ({ p, said: rank === 5 ? () => quote(texts?.[p.id], starts) : null }));
}

/** The few words around the first match, as [before, match, after]. */
function quote(text, starts) {
  if (!text) return null;
  for (const m of text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}’'\u0300-\u036f]*/gu)) {
    if (!starts.some((r) => r.test(plain(m[0])))) continue;
    const from = m.index, to = from + m[0].length;
    let a = Math.max(0, from - 34), b = Math.min(text.length, to + 60);
    if (a) a = text.indexOf(' ', a) + 1;
    if (b < text.length) b = Math.max(to, text.lastIndexOf(' ', b));
    return [`${a ? '…' : ''}${text.slice(a, from)}`, m[0], `${text.slice(to, b)}${b < text.length ? '…' : ''}`];
  }
  return null;
}
