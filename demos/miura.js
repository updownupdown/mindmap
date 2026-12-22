// The Miura fold: one slider opens and closes the whole sheet, because every crease moves together.
import { panel, pen, sized, still } from './kit.js';
export default function miura(box, { color }) {
  const $ = panel(box, `
    <canvas class="tall" role="img" aria-label="A creased sheet that folds flat"></canvas>
    <label class="slide"><span>Fold <b id="p"></b></span><input type="range" min="0" max="100" value="45" aria-label="How far the sheet is folded"></label>
    <button class="btn wide" id="go">Fold it up</button>
    <p class="note" id="n"></p>`);
  const cv = $('canvas'), COLS = 10, ROWS = 8, A = 1, B = 1, G = 66 * Math.PI / 180;
  let fold = 45, raf = 0;
  const rgb = [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16));
  function mesh(f) {
    const th = f / 100 * 88 * Math.PI / 180, ct = Math.cos(th) * Math.tan(G), q = Math.sqrt(1 + ct * ct);
    const S = B * ct / q, V = B / q, H = A * Math.sin(th) * Math.sin(G), L = Math.sqrt(A * A - H * H);
    const at = (i, j) => [(i - COLS / 2) * S, (j - ROWS / 2) * L + (i % 2 ? V : 0) - V / 2, (j % 2 ? H : 0) - H / 2];
    return { at, w: COLS * S, h: ROWS * L + V };
  }
  const FLAT = mesh(0), flat = FLAT.w * FLAT.h;
  function draw() {
    const [g, w, h] = pen(cv), m = mesh(fold), tilt = 0.95, turn = -0.5, k = Math.min(w / 12.5, h / 9.5);
    const P = (p) => { const x = p[0] * Math.cos(turn) - p[1] * Math.sin(turn), y = p[0] * Math.sin(turn) + p[1] * Math.cos(turn); return [w / 2 + x * k, h / 2 + (y * Math.cos(tilt) - p[2] * Math.sin(tilt)) * k, y * Math.sin(tilt) + p[2] * Math.cos(tilt)]; };
    const faces = [];
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
      const c = [m.at(i, j), m.at(i + 1, j), m.at(i + 1, j + 1), m.at(i, j + 1)], u = c[1].map((v, n) => v - c[0][n]), v = c[3].map((x, n) => x - c[0][n]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); n = n.map((x) => x / l);
      const p = c.map(P); faces.push({ p, z: p.reduce((s, x) => s + x[2], 0), s: 0.42 + 0.58 * Math.max(0, n[0] * -0.55 + n[1] * -0.45 + n[2] * 0.7) });
    }
    faces.sort((a, b) => a.z - b.z).forEach((f) => { g.beginPath(); f.p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = `rgb(${rgb.map((c) => Math.round(c * f.s))})`; g.fill(); g.strokeStyle = 'rgba(6,7,8,.75)'; g.lineWidth = 1; g.stroke(); });
    const area = m.w * m.h / flat * 100;
    $('#p').textContent = `${Math.round(fold)}%`; $('input').value = fold; $('#go').textContent = fold > 50 ? 'Pull it open' : 'Fold it up';
    $('#n').textContent = fold < 2 ? 'Flat, with only the creases showing.' : `It now covers ${area < 10 ? area.toFixed(1) : Math.round(area)}% of its full size. Every face is still perfectly flat.`;
  }
  $('input').oninput = (e) => { cancelAnimationFrame(raf); fold = +e.target.value; draw(); };
  $('#go').onclick = () => { const to = fold > 50 ? 0 : 97; cancelAnimationFrame(raf); if (still()) { fold = to; draw(); return; } const go = () => { fold += (to - fold) * 0.07; if (Math.abs(to - fold) < 0.3) fold = to; draw(); if (fold !== to) raf = requestAnimationFrame(go); }; go(); };
  const end = sized(cv, draw); return () => { end(); cancelAnimationFrame(raf); };
}
