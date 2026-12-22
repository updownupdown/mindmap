// The map: every pearl, its category, and the shape of its pebble. Made by tools/build.py.
export const HUE = { B: '#F0384E', D: '#FF6A2B', P: '#FFA81F', F: '#B9CF2A', L: '#22B573', W: '#16B8C4', T: '#5F93B4', N: '#2E6BF0', C: '#6F48E8', A: '#C03FD6', M: '#F2458F', E: '#C79A62' };
/** The same colours, lightened where needed to be readable as text on black. */
export const INK = { ...HUE, B: '#FF7384', N: '#7BA4FF', C: '#AC94FF', A: '#E08BEE', T: '#8DB9D6', M: '#FF82B4', L: '#3CCB8B' };

export const D = { w: 0, h: 0, cats: [], groups: [], pearls: [], ready: false };
const byId = new Map(), byArticle = new Map();

export async function load() {
  const res = await fetch('./data/pearls.json');
  if (!res.ok) throw new Error(`pearls ${res.status}`);
  const d = await res.json();
  Object.assign(D, d);
  D.pearls = d.pearls.map(([id, t, w, a, b, g, h, written, cell, z, edge], i) => ({ i, id, t, w, a, b, g, h, written: !!written, cell, edge, x: z[0], y: z[1], s: z[2] }));
  for (const p of D.pearls) { byId.set(p.id, p); byArticle.set(p.w, p); }
  D.cats.forEach((c) => {
    c.pearls = D.pearls.filter((p) => p.a === c.k);
    const tops = c.pearls.map((p) => p.y - p.s * 0.55).sort((m, n) => m - n);
    c.top = Math.max(0, tops[Math.floor(tops.length * 0.1)]); // where its name sits beside the stream
  });
  D.ready = true;
}
export const pearl = (id) => byId.get(id);
export const pearlFor = (article) => byArticle.get(article);
export const cat = (k) => D.cats.find((c) => c.k === k);
export const written = () => D.pearls.filter((p) => p.written);

/** Pearls near this one: others in its group first, then the closest pebbles in its category. */
export function near(p, n = 3) {
  const d = (q) => Math.hypot(q.x - p.x, q.y - p.y);
  const rest = D.pearls.filter((q) => q !== p && q.a === p.a).sort((m, k) => d(m) - d(k));
  return [...rest.filter((q) => q.g === p.g), ...rest.filter((q) => q.g !== p.g)].slice(0, n);
}
