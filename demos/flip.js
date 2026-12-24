// A spinning T-handle, worked out with Euler's equations for a body that nothing pushes.
import { panel, pen, loop } from './kit.js';
// How hard the body is to turn around each of its own axes.
const INERTIA = [1, 2, 2.7], AXES = [['Long way', 0], ['Middle way', 1], ['Flat way', 2]];

export default function flip(box, { color }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:260px" role="img" aria-label="A racket spinning in empty space"></canvas><div class="chips" id="k">${AXES.map(([name], i) => `<button class="chip" data-i="${i}" aria-pressed="${i === 1}">${name}</button>`).join('')}</div>
    <p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let spin, turn;
  const NOTES = ['Spinning round its handle, like a drill. It stays that way.', 'Tossed head over handle. It spins cleanly for a while. Then it flips over, spins cleanly again, and flips back.', 'Turning flat, like a frisbee. It stays that way, too.'];
  const start = (axis) => { spin = [0.02, 0.02, 0.02]; spin[axis] = 5; turn = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; $('#n').textContent = NOTES[axis]; $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === axis)); };
  $('#k').onclick = (e) => { if (e.target.dataset.i) start(Number(e.target.dataset.i)); };
  const rate = ([x, y, z]) => [((INERTIA[1] - INERTIA[2]) / INERTIA[0]) * y * z, ((INERTIA[2] - INERTIA[0]) / INERTIA[1]) * z * x, ((INERTIA[0] - INERTIA[1]) / INERTIA[2]) * x * y];
  function step(d) {
    const k = rate(spin), mid = spin.map((v, i) => v + k[i] * d * 0.5), k2 = rate(mid), [x, y, z] = mid; spin = spin.map((v, i) => v + k2[i] * d);
    turn = turn.map(([a, b, c]) => [a + (b * z - c * y) * d, b + (c * x - a * z) * d, c + (a * y - b * x) * d]);
    const len = (v) => Math.hypot(...v), [p, q] = turn, u = p.map((v) => v / len(p)), dot = u[0] * q[0] + u[1] * q[1] + u[2] * q[2]; let w = q.map((v, i) => v - dot * u[i]); w = w.map((v) => v / len(w)); // keep it from stretching
    turn = [u, w, [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]];
  }
  start(1);
  // The racket: its own x runs along the handle, y across the head and z through the strings.
  const ring = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI; return [0.5 + 0.62 * Math.cos(a), 0.46 * Math.sin(a), 0]; });
  return loop($('#c'), (dt) => {
    for (let i = 0; i < 8; i++) step(dt / 8);
    const [g, w, h] = pen($('#c')), s = h * 0.36, view = ([x, y, z]) => { const v = turn.map((r) => r[0] * x + r[1] * y + r[2] * z); const depth = 1 + v[2] * 0.14; return [w / 2 + (v[0] * 0.9 + v[2] * 0.42) * s * depth, h / 2 - (v[1] + v[2] * 0.12) * s * depth, v[2]]; };
    const normal = turn[2][2] - turn[0][2] * 0.4 > 0; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); ring.forEach((p) => { const [x, y] = view(p); g.lineTo(x, y); }); g.closePath(); g.fillStyle = normal ? color : '#F3F1EC'; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#D9DEE2'; g.lineWidth = 5; g.stroke();
    g.strokeStyle = '#B98A5A'; g.lineWidth = 11; g.beginPath(); g.moveTo(...view([-0.12, 0, 0]).slice(0, 2)); g.lineTo(...view([-1.1, 0, 0]).slice(0, 2)); g.stroke();
  });
}
