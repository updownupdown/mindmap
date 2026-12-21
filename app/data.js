// The map: articles, the links between them, and the realms they belong to.
// Built from Wikipedia by tools/build-graph.mjs and shipped as data/graph.json.

export const G = { realms: [], nodes: [], built: '', ready: false, box: { x0: 0, y0: 0, x1: 1000, y1: 1000 } };
const byTitle = new Map();
const bySlug = new Map();

export const slug = (title) => encodeURIComponent(title.replace(/ /g, '_')).replace(/%2C/g, ',').replace(/%3A/g, ':').replace(/%2F/g, '/');

export async function loadGraph() {
  const res = await fetch('./data/graph.json');
  if (!res.ok) throw new Error(`map ${res.status}`);
  const g = await res.json();
  G.realms = g.realms;
  G.built = g.built;
  G.nodes = g.nodes.map((n, id) => ({
    id, title: n.t, realm: n.r, desc: n.d || '', rev: n.v, words: n.w || 0,
    thumb: n.i ? `https://upload.wikimedia.org/wikipedia/${n.i}` : '',
    x: n.x, y: n.y, core: n.c !== 0, out: n.o, lead: n.s || '', inLead: n.l ? n.l[0] : n.o.length, beforeSeeAlso: n.l ? n.l[1] : n.o.length, alias: n.a || null, in: [],
  }));
  for (const n of G.nodes) for (const j of n.out) G.nodes[j].in.push(n.id);
  for (const n of G.nodes) { byTitle.set(n.title, n); bySlug.set(slug(n.title), n); }
  G.realms.forEach((r, i) => {
    const mine = G.nodes.filter((n) => n.realm === i);
    r.index = i;
    r.nodes = mine.map((n) => n.id);
    r.cx = mine.reduce((s, n) => s + n.x, 0) / (mine.length || 1);
    r.cy = mine.reduce((s, n) => s + n.y, 0) / (mine.length || 1);
  });
  const xs = G.nodes.map((n) => n.x), ys = G.nodes.map((n) => n.y);
  G.box = { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  G.ready = true;
  return G;
}

export const node = (id) => G.nodes[id];
export const byName = (title) => byTitle.get(title);
export const fromSlug = (s) => {
  if (bySlug.has(s)) return bySlug.get(s);
  try { return byTitle.get(decodeURIComponent(s).replace(/_/g, ' ')); } catch { return undefined; }
};
export const realmOf = (n) => G.realms[n.realm];

/** Distance from every article to `to`, following links forwards (so: steps left). */
export function distancesTo(to) {
  const d = new Int16Array(G.nodes.length).fill(-1);
  d[to] = 0;
  const q = [to];
  for (let h = 0; h < q.length; h++) for (const x of G.nodes[q[h]].in) if (d[x] < 0) { d[x] = d[q[h]] + 1; q.push(x); }
  return d;
}
export function distancesFrom(from) {
  const d = new Int16Array(G.nodes.length).fill(-1);
  d[from] = 0;
  const q = [from];
  for (let h = 0; h < q.length; h++) for (const y of G.nodes[q[h]].out) if (d[y] < 0) { d[y] = d[q[h]] + 1; q.push(y); }
  return d;
}
/** One shortest route, as ids. */
export function shortestPath(from, to) {
  const dist = distancesTo(to);
  if (dist[from] < 0) return null;
  const path = [from];
  let cur = from;
  while (cur !== to) {
    cur = G.nodes[cur].out.find((y) => dist[y] === dist[cur] - 1);
    path.push(cur);
  }
  return path;
}

// ---------- Picking trails ----------
export function rng(seedText) {
  let h = 2166136261;
  for (const ch of String(seedText)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  let s = h >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A start and a target `par` links apart. Options: realm (target's realm), to (fixed target),
 * from (fixed start), avoid (titles not to use as target).
 */
export function pickTrail(rand, par, opts = {}) {
  const ok = (n) => n.core && n.out.length >= 3;
  const starts = opts.from != null ? [G.nodes[opts.from]] : G.nodes.filter(ok);
  const avoid = new Set(opts.avoid || []);
  for (let tries = 0; tries < 400; tries++) {
    const want = tries > 200 ? par + (tries % 3) - 1 : par;
    if (opts.to != null) {
      const dist = distancesTo(opts.to);
      const pool = starts.filter((n) => dist[n.id] === want && n.id !== opts.to);
      if (pool.length) return { from: pool[Math.floor(rand() * pool.length)].id, to: opts.to, par: want };
      continue;
    }
    const s = starts[Math.floor(rand() * starts.length)];
    const dist = distancesFrom(s.id);
    let pool = G.nodes.filter((n) => dist[n.id] === want && n.in.length >= 3 && !avoid.has(n.title) && (opts.realm == null || n.realm === opts.realm));
    const other = pool.filter((n) => n.realm !== s.realm);
    if (other.length && opts.realm == null && rand() < 0.8) pool = other;
    if (pool.length) return { from: s.id, to: pool[Math.floor(rand() * pool.length)].id, par: want };
  }
  return null;
}
