// A round trip through 30 towns, improved by shaking it hard and then cooling.
import { panel, pen, dice, still } from './kit.js';
export default function annealing(box, { color, ink }) {
  const N = 30, $ = panel(box, `
    <canvas class="square" role="img" aria-label="A route joining thirty towns"></canvas>
    <div class="ends"><span>Length <b id="l"></b></span><span id="h"></span></div>
    <button class="btn wide main" id="hot">Shake, then cool</button><button class="btn wide" id="cold">Only ever accept improvements</button><p class="note" id="n"></p>`);
  let seed = 11, P, o, raf = 0, T = 0, T0 = 0, step = 0, best = { hot: 0, cold: 0 }, mode = '';
  const d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]), len = () => o.reduce((s, v, i) => s + d(v, o[(i + 1) % N]), 0);
  const deal = () => { const r = dice(seed); P = Array.from({ length: N }, () => [0.06 + r() * 0.88, 0.06 + r() * 0.88]); o = P.map((_, i) => i); };
  function draw() {
    const [g, w] = pen($('canvas')); g.strokeStyle = color; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); o.forEach((v) => g.lineTo(P[v][0] * w, P[v][1] * w)); g.closePath(); g.stroke(); g.fillStyle = ink; P.forEach(([x, y]) => { g.beginPath(); g.arc(x * w, y * w, 4, 0, 7); g.fill(); });
    $('#l').textContent = Math.round(len() * 100); $('#h').textContent = !mode ? '' : mode === 'cold' ? 'No shaking' : T > 0.12 ? 'Hot' : T > 0.03 ? 'Warm' : T > 0.004 ? 'Cooling' : 'Cold';
  }
  function moves(n) { for (let k = 0; k < n; k++) { let i = (Math.random() * N) | 0, j = (Math.random() * N) | 0; if (i > j) [i, j] = [j, i]; if (j - i < 1 || (i === 0 && j === N - 1)) continue; const a = o[(i + N - 1) % N], b = o[i], c = o[j], e = o[(j + 1) % N], D = d(a, c) + d(b, e) - d(a, b) - d(c, e); if (D < 0 || (T > 0 && Math.random() < Math.exp(-D / T))) { while (i < j) { [o[i], o[j]] = [o[j], o[i]]; i++; j--; } } } }
  function run(m) {
    cancelAnimationFrame(raf); mode = m; o = P.map((_, i) => i); T0 = m === 'hot' ? 0.35 : 0; step = 0; $('#n').textContent = m === 'hot' ? 'At first it takes bad steps nearly as gladly as good ones.' : 'It takes a step only if that makes the trip shorter.';
    const F = m === 'hot' ? 420 : 150, go = () => { T = T0 * Math.exp(-6.5 * step / F); if (step > F * 0.93) T = 0; moves(m === 'hot' ? 160 : 14); step++; if (step < F && (still() || step % 1 === 0)) { if (!still()) { draw(); raf = requestAnimationFrame(go); return; } while (step < F) { T = T0 * Math.exp(-6.5 * step / F); if (step > F * 0.93) T = 0; moves(160); step++; } } T = 0; draw(); const L = Math.round(len() * 100); best[m] = best[m] ? Math.min(best[m], L) : L; $('#h').textContent = 'Done'; $('#n').textContent = `Finished at ${L}. ${best.hot && best.cold ? `Best so far: ${best.hot} with shaking, ${best.cold} without.` : 'Now try the other button, and compare.'}`; };
    go();
  }
  $('#hot').onclick = () => run('hot'); $('#cold').onclick = () => run('cold'); deal(); const ro = new ResizeObserver(() => { if ($('canvas')?.clientWidth) draw(); }); ro.observe($('canvas')); $('#n').textContent = 'Thirty towns, visited in no sensible order. Pick a way to improve it.';
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}
