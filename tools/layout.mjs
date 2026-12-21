// Places the articles on Mindmap's constellation map. Deterministic: the same graph always gives
// the same picture. Realms are laid out first, as clusters pulled together by the links between
// them, then each article settles inside its realm, near the articles it links with.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

export function layout(realmOf, out, realmCount) {
  const n = realmOf.length;
  const rand = rng(20261221);
  // Undirected edges, with weight 2 when the link goes both ways.
  const pair = new Map();
  out.forEach((ys, x) => ys.forEach((y) => {
    const k = x < y ? `${x},${y}` : `${y},${x}`;
    pair.set(k, (pair.get(k) || 0) + 1);
  }));
  const edges = [...pair.entries()].map(([k, w]) => { const [a, b] = k.split(',').map(Number); return [a, b, w]; });

  // 1. Realm centres.
  const size = Array.from({ length: realmCount }, (_, r) => realmOf.filter((x) => x === r).length);
  const rw = Array.from({ length: realmCount }, () => new Array(realmCount).fill(0));
  for (const [a, b, w] of edges) { const ra = realmOf[a], rb = realmOf[b]; if (ra !== rb) { rw[ra][rb] += w; rw[rb][ra] += w; } }
  const maxW = Math.max(1, ...rw.flat());
  const C = Array.from({ length: realmCount }, (_, r) => {
    const a = (r / realmCount) * Math.PI * 2;
    return [Math.cos(a) * 400, Math.sin(a) * 400];
  });
  const rad = size.map((s) => 34 * Math.sqrt(s + 1));
  for (let it = 0; it < 900; it++) {
    const t = 1 - it / 900;
    const F = C.map(() => [0, 0]);
    for (let a = 0; a < realmCount; a++) {
      for (let b = a + 1; b < realmCount; b++) {
        const dx = C[b][0] - C[a][0], dy = C[b][1] - C[a][1];
        const d = Math.hypot(dx, dy) || 1;
        const want = (rad[a] + rad[b]) * 1.08;
        // Repel when closer than the two clusters' sizes; attract in proportion to shared links.
        let f = d < want ? (want - d) * 0.5 : 0;
        f -= (rw[a][b] / maxW) * 0.06 * (d - want * 0.9);
        const ux = dx / d, uy = dy / d;
        F[a][0] -= ux * f; F[a][1] -= uy * f; F[b][0] += ux * f; F[b][1] += uy * f;
      }
      F[a][0] -= C[a][0] * 0.004; F[a][1] -= C[a][1] * 0.004; // gentle pull to the middle
    }
    C.forEach((c, i) => { c[0] += F[i][0] * (0.3 + t); c[1] += F[i][1] * (0.3 + t); });
  }

  // 2. Articles: start on a sunflower spiral inside their realm, then relax.
  const P = new Array(n);
  const k = new Array(realmCount).fill(0);
  for (let i = 0; i < n; i++) {
    const r = realmOf[i], j = k[r]++;
    const ang = j * 2.39996 + rand() * 0.2, dist = 30 * Math.sqrt(j + 0.5);
    P[i] = [C[r][0] + Math.cos(ang) * dist, C[r][1] + Math.sin(ang) * dist];
  }
  const ideal = 34;
  const iters = 500;
  for (let it = 0; it < iters; it++) {
    const temp = 6 * (1 - it / iters) + 0.3;
    const F = P.map(() => [0, 0]);
    // Repulsion within a cut-off radius, using a grid so this stays fast.
    const cell = ideal * 3;
    const grid = new Map();
    P.forEach((p, i) => { const key = `${Math.floor(p[0] / cell)},${Math.floor(p[1] / cell)}`; (grid.get(key) || grid.set(key, []).get(key)).push(i); });
    for (let i = 0; i < n; i++) {
      const gx = Math.floor(P[i][0] / cell), gy = Math.floor(P[i][1] / cell);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        for (const j of grid.get(`${gx + ox},${gy + oy}`) || []) {
          if (j <= i) continue;
          let dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1];
          let d2 = dx * dx + dy * dy;
          if (d2 < 0.01) { dx = rand() - 0.5; dy = rand() - 0.5; d2 = 0.5; }
          const d = Math.sqrt(d2);
          if (d > cell) continue;
          const same = realmOf[i] === realmOf[j];
          const f = (ideal * ideal) / d * (same ? 0.9 : 1.6);
          F[i][0] -= (dx / d) * f; F[i][1] -= (dy / d) * f;
          F[j][0] += (dx / d) * f; F[j][1] += (dy / d) * f;
        }
      }
    }
    for (const [a, b, w] of edges) {
      const same = realmOf[a] === realmOf[b];
      const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1];
      const d = Math.hypot(dx, dy) || 1;
      const f = ((d * d) / ideal) * (same ? 0.05 : 0.004) * w;
      F[a][0] += (dx / d) * f; F[a][1] += (dy / d) * f;
      F[b][0] -= (dx / d) * f; F[b][1] -= (dy / d) * f;
    }
    for (let i = 0; i < n; i++) {
      const c = C[realmOf[i]];
      F[i][0] += (c[0] - P[i][0]) * 0.06; F[i][1] += (c[1] - P[i][1]) * 0.06;
      const m = Math.hypot(F[i][0], F[i][1]);
      if (m > 0) { const s = Math.min(m, temp * 4) / m; P[i][0] += F[i][0] * s; P[i][1] += F[i][1] * s; }
    }
  }

  // 3. Fit into a 0–1000 box (keeping proportions) and round.
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = 1000 / Math.max(maxX - minX, maxY - minY, 1);
  const ox = (1000 - (maxX - minX) * s) / 2, oy = (1000 - (maxY - minY) * s) / 2;
  return P.map(([x, y]) => [Math.round((x - minX) * s + ox), Math.round((y - minY) * s + oy)]);
}
