// Two points that start a hair apart and follow Lorenz's three rules.
import { panel, pen, loop } from './kit.js';
const LONG = 900;

export default function lorenz(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:290px" role="img" aria-label="Two lines that draw a shape like the wings of a butterfly"></canvas><p class="big" id="b" aria-live="off"></p>
    <p class="note" id="n" style="min-height:4.2em"></p><button class="btn wide main" id="go">Start again</button>`);
  let a, b, trailA, trailB, time, split;
  const start = () => { a = [1, 1, 22]; for (let i = 0; i < 900 + Math.random() * 900; i++) step(a); b = [a[0] + 0.0001, a[1], a[2]]; trailA = []; trailB = []; time = 0; split = 0; $('#n').textContent = 'The two points start one ten-thousandth of a step apart. For now, you see only one line.'; };
  function step(p, d = 0.005) { const [x, y, z] = p; p[0] += 10 * (y - x) * d; p[1] += (x * (28 - z) - y) * d; p[2] += (x * y - (8 / 3) * z) * d; }
  $('#go').onclick = start; start();
  return loop($('#c'), (dt, t) => {
    const [g, w, h] = pen($('#c')), turn = t * 0.12, see = ([x, y, z]) => [w / 2 + (x * Math.cos(turn) - y * Math.sin(turn)) * w * 0.0165, h * 0.95 - z * h * 0.0178];
    for (let i = 0; i < Math.max(1, Math.round(dt * 260)); i++) { step(a); step(b); time += 0.005; trailA.push([...a]); trailB.push([...b]); } while (trailA.length > LONG) { trailA.shift(); trailB.shift(); }
    const apart = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    if (!split && apart > 5) { split = time; $('#n').textContent = 'Now they’ve parted for good. One may be in the left wing while the other’s in the right. But neither ever leaves the butterfly.'; }
    $('#b').innerHTML = `<b>${apart < 0.01 ? apart.toFixed(4) : apart.toFixed(2)}</b> <span>apart</span>`;
    g.lineWidth = 1.6; g.lineJoin = 'round';
    [[trailA, ink], [trailB, '#7FB8F0']].forEach(([trail, tint]) => { g.strokeStyle = tint; for (let k = 0; k < 6; k++) { g.globalAlpha = 0.15 + k * 0.15; g.beginPath(); trail.slice(Math.floor((trail.length * k) / 6), Math.floor((trail.length * (k + 1)) / 6) + 1).forEach((p) => g.lineTo(...see(p))); g.stroke(); } g.globalAlpha = 1; g.fillStyle = tint; g.beginPath(); g.arc(...see(trail[trail.length - 1]), 5, 0, 7); g.fill(); });
  });
}
