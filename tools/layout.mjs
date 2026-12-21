// Places the articles on Mindmap's constellation map. Deterministic: the same graph always gives
// the same picture. Each realm gets a round patch of sky sized to its number of articles; realms
// that link to each other a lot sit side by side, but patches never overlap. Inside a patch,
// articles settle near the ones they link to, and lean towards the realms they link out to.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}

export function layout(realmOf, out, realmCount) {
  const n = realmOf.length;
  const rand = rng(20261221);
  const SP = 30; // spacing between neighbouring stars

  // Undirected edges, weight 2 when the link goes both ways.
  const pair = new Map();
  out.forEach((ys, x) => ys.forEach((y) => {
    const k = x < y ? x * 100000 + y : y * 100000 + x;
    pair.set(k, (pair.get(k) || 0) + 1);
  }));
  const edges = [...pair.entries()].map(([k, w]) => [Math.floor(k / 100000), k % 100000, w]);

  // 1. Realm patches.
  const size = Array.from({ length: realmCount }, (_, r) => realmOf.filter((x) => x === r).length);
  const rad = size.map((s) => SP * 0.62 * Math.sqrt(s) + SP * 0.6);
  const aff = Array.from({ length: realmCount }, () => new Array(realmCount).fill(0));
  for (const [a, b, w] of edges) { const ra = realmOf[a], rb = realmOf[b]; if (ra !== rb) { aff[ra][rb] += w; aff[rb][ra] += w; } }
  for (let a = 0; a < realmCount; a++) for (let b = 0; b < realmCount; b++) aff[a][b] /= Math.sqrt((size[a] || 1) * (size[b] || 1));
  const maxA = Math.max(1e-9, ...aff.flat());
  const C = Array.from({ length: realmCount }, (_, r) => {
    const a = (r / realmCount) * Math.PI * 2;
    const R = SP * 9;
    return [Math.cos(a) * R * 0.7, Math.sin(a) * R * 1.4];
  });
  const gap = SP * 1.6;
  for (let it = 0; it < 3000; it++) {
    const t = 1 - it / 3000;
    // Attraction by affinity, and a pull to the middle so the sky stays round.
    for (let a = 0; a < realmCount; a++) {
      // Pull to the middle, harder sideways, so the sky comes out taller than wide: a phone's shape.
      let fx = -C[a][0] * 0.009, fy = -C[a][1] * 0.0008;
      for (let b = 0; b < realmCount; b++) {
        if (a === b) continue;
        const dx = C[b][0] - C[a][0], dy = C[b][1] - C[a][1];
        const d = Math.hypot(dx, dy) || 1;
        const f = (aff[a][b] / maxA) * 0.02 * (d - (rad[a] + rad[b]));
        fx += (dx / d) * f; fy += (dy / d) * f;
      }
      C[a][0] += fx * (0.5 + t); C[a][1] += fy * (0.5 + t);
    }
    // Patches never overlap.
    for (let a = 0; a < realmCount; a++) for (let b = a + 1; b < realmCount; b++) {
      const dx = C[b][0] - C[a][0], dy = C[b][1] - C[a][1];
      const d = Math.hypot(dx, dy) || 0.01, want = rad[a] + rad[b] + gap;
      if (d < want) {
        const push = (want - d) / 2, ux = dx / d, uy = dy / d;
        C[a][0] -= ux * push; C[a][1] -= uy * push; C[b][0] += ux * push; C[b][1] += uy * push;
      }
    }
  }

  // 2. Articles: start on a sunflower spiral inside their patch, then relax.
  const P = new Array(n);
  const k = new Array(realmCount).fill(0);
  for (let i = 0; i < n; i++) {
    const r = realmOf[i], j = k[r]++;
    const ang = j * 2.39996 + rand() * 0.3, dist = rad[r] * 0.9 * Math.sqrt((j + 0.5) / size[r]);
    P[i] = [C[r][0] + Math.cos(ang) * dist, C[r][1] + Math.sin(ang) * dist];
  }
  const byRealm = Array.from({ length: realmCount }, () => []);
  realmOf.forEach((r, i) => byRealm[r].push(i));
  const iters = 600;
  for (let it = 0; it < iters; it++) {
    const temp = SP * 0.35 * (1 - it / iters) + 0.2;
    const F = P.map(() => [0, 0]);
    // Repulsion between stars of the same patch.
    for (const ids of byRealm) {
      for (let x = 0; x < ids.length; x++) for (let y = x + 1; y < ids.length; y++) {
        const i = ids[x], j = ids[y];
        let dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1];
        let d2 = dx * dx + dy * dy;
        if (d2 < 0.01) { dx = rand() - 0.5; dy = rand() - 0.5; d2 = 0.5; }
        const d = Math.sqrt(d2);
        const f = Math.min((SP * SP) / d2 * SP * 0.16, SP);
        F[i][0] -= (dx / d) * f; F[i][1] -= (dy / d) * f;
        F[j][0] += (dx / d) * f; F[j][1] += (dy / d) * f;
      }
    }
    // Links: within a patch they pull stars together; across patches they only lean a star
    // towards the other realm.
    for (const [a, b, w] of edges) {
      const ra = realmOf[a], rb = realmOf[b];
      if (ra === rb) {
        const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1];
        const d = Math.hypot(dx, dy) || 1;
        const f = (d / SP) * 0.6 * w;
        F[a][0] += (dx / d) * f; F[a][1] += (dy / d) * f;
        F[b][0] -= (dx / d) * f; F[b][1] -= (dy / d) * f;
      } else {
        for (const [me, other] of [[a, rb], [b, ra]]) {
          const dx = C[other][0] - P[me][0], dy = C[other][1] - P[me][1];
          const d = Math.hypot(dx, dy) || 1;
          F[me][0] += (dx / d) * 0.07 * w; F[me][1] += (dy / d) * 0.07 * w;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const r = realmOf[i], c = C[r];
      // Stay inside the patch.
      const dx = P[i][0] - c[0], dy = P[i][1] - c[1];
      const d = Math.hypot(dx, dy);
      const lim = rad[r] - SP * 0.25;
      F[i][0] -= dx * 0.01; F[i][1] -= dy * 0.01;
      if (d > lim) { F[i][0] -= (dx / d) * (d - lim) * 2; F[i][1] -= (dy / d) * (d - lim) * 2; }
      const m = Math.hypot(F[i][0], F[i][1]);
      if (m > 0) { const s = Math.min(m, temp) / m; P[i][0] += F[i][0] * s; P[i][1] += F[i][1] * s; }
    }
  }

  // 3. Fit into a box 1000 across its longer side (keeping proportions) and round.
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = 1000 / Math.max(maxX - minX, maxY - minY, 1);
  return P.map(([x, y]) => [Math.round((x - minX) * s), Math.round((y - minY) * s)]);
}
