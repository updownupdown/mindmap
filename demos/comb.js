// Try to comb a hairy ball. There's always a tuft.
import { panel, pen, loop, still } from './kit.js';
export default function comb(box, { color, ink }) {
  const $ = panel(box, `<canvas class="square" id="c" style="touch-action:pan-y" role="img" aria-label="A hairy ball that you can turn"></canvas><div class="chips" id="k"><button class="chip" data-k="0">Round the middle</button><button class="chip" data-k="1">Top to bottom</button><button class="chip" data-k="2">As few tufts as possible</button><button class="chip" data-k="3">A doughnut</button></div><p class="note" id="n"></p>`);
  const cv = $('#c'), N = 620, G = Math.PI * (3 - Math.sqrt(5)), BALL = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y); return [r * Math.cos(i * G), y, r * Math.sin(i * G)]; });
  const NOTE = ['It’s neat round the middle, but there’s a bald spot at the top and another at the bottom.', 'All the hair leaves from one point, and it all has to meet at another.', 'You can get it down to one tuft. The hair loops out of that single point and back into it. Turn the ball to find it.', 'A doughnut can be combed flat all over. The hole makes the difference.'];
  let k = 0, ry = 0.4, rx = 0.5, drag = null, idle = 0;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (v, e = 1e-6) => { const l = Math.hypot(...v); return l < e ? [0, 0, 0] : v.map((x) => x / l); };
  function field(p) { if (k === 0) return cross([0, 1, 0], p); if (k === 1) return [p[1] * p[0], p[1] * p[1] - 1, p[1] * p[2]]; const [x, y, z] = p; return [1 - z - x * x, -x * y, x - x * z]; }
  function pieces() { if (k < 3) return BALL.map((p) => { const f = field(p), l = Math.hypot(...f); return [p, p, norm(f).map((v) => v * Math.min(1, l * (k === 2 ? 9 : 3.2)))]; }); const o = []; for (let i = 0; i < 44; i++) for (let j = 0; j < 14; j++) { const a = (i + (j % 2) / 2) / 44 * 2 * Math.PI, b = j / 14 * 2 * Math.PI, R = 0.68 + 0.3 * Math.cos(b), n = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; o.push([[R * Math.cos(a), 0.3 * Math.sin(b), R * Math.sin(a)], n, [-Math.sin(a), 0, Math.cos(a)]]); } return o; }
  let P = pieces(); const rot = ([x, y, z]) => { const c = Math.cos(ry), s = Math.sin(ry), X = x * c + z * s, Z = -x * s + z * c, C = Math.cos(rx), S = Math.sin(rx); return [X, y * C - Z * S, y * S + Z * C]; };
  function draw(dt) {
    if (!drag && !still()) ry += dt * 0.25; const [g, w] = pen(cv), R = w * 0.42, m = w / 2;
    if (k < 3) { const q = g.createRadialGradient(m - R * 0.3, m - R * 0.4, R * 0.1, m, m, R); q.addColorStop(0, '#4A5158'); q.addColorStop(1, '#15181B'); g.fillStyle = q; g.beginPath(); g.arc(m, m, R, 0, 7); g.fill(); }
    const all = P.map(([p, n, f]) => [rot(p), rot(n), rot(f)]).sort((a, b) => a[0][2] - b[0][2]);
    for (const [p, n, f] of all) { if (n[2] < -0.05) continue; const L = 0.105, x = m + p[0] * R, y = m - p[1] * R, len = Math.hypot(...f), up = 0.10 * (1 - len) + 0.03, x2 = x + (f[0] * L + n[0] * up) * R, y2 = y - (f[1] * L + n[1] * up) * R; if (k === 3) { g.fillStyle = '#20262B'; g.beginPath(); g.arc(x, y, R * 0.075, 0, 7); g.fill(); } g.globalAlpha = 0.45 + 0.55 * Math.max(0, n[2]); g.strokeStyle = len < 0.75 && k < 3 ? '#FF7A6B' : ink; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); g.globalAlpha = 1; }
  }
  const mark = () => { box.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', +c.dataset.k === k)); $('#n').textContent = `${NOTE[k]}${k === 0 ? ' Drag to turn it.' : ''}`; };
  $('#k').onclick = (e) => { if (e.target.dataset.k) { k = +e.target.dataset.k; P = pieces(); if (k === 3) rx = 0.9; mark(); } };
  cv.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = (e) => { if (!drag) return; ry += (e.clientX - drag[0]) * 0.01; rx += (e.clientY - drag[1]) * 0.01; drag = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  mark(); return loop(cv, draw);
}
