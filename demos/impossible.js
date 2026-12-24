// A real object that looks like a Penrose triangle from just one side.
import { panel, sized, pen } from './kit.js';
export default function impossible(box) {
  const $ = panel(box, `<canvas class="square" id="c" role="img" aria-label="Three square beams, joined at right angles, seen from different sides"></canvas><label class="slide"><span>Walk round it</span><input type="range" min="0" max="100" step="1" value="0" aria-label="Walk round the object"></label><p class="note" id="n"></p>`);
  const n = 5, C = []; for (let i = 0; i <= n; i++) C.push([i, 0, 0]); for (let i = 1; i <= n; i++) C.push([n, i, 0]); for (let i = 1; i <= n; i++) C.push([n, n, i]); const has = new Set(C.map(String));
  const F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]].flatMap(([d, u, v]) => [[d, u, v], [d.map((x) => -x), u, v]]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function draw() {
    const t = $('input').value / 100, az = Math.PI / 4 + t * 1.5, el = Math.atan(Math.SQRT1_2) + t * 0.25, V = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)], X = [-Math.sin(az), Math.cos(az), 0], Y = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)], [g, w] = pen($('#c')), k = w / 8.6, mid = [n * 0.62, n * 0.42, n * 0.3];
    const P = (p) => { const q = p.map((x, i) => x - mid[i]); return [w / 2 + dot(q, X) * k, w * 0.53 - dot(q, Y) * k]; }, order = C.map((c, i) => [dot(c, V), c, i]).sort((a, b) => a[0] - b[0]); if (t === 0) { const last = order.findIndex((o) => o[2] === C.length - 1), [e] = order.splice(last, 1); order.unshift(e); order.splice(0, 0, ...order.splice(order.findIndex((o) => o[2] === C.length - 2), 1)); }
    for (const [, c, i] of order) for (const [d, u, v] of F) { if (dot(d, V) <= 1e-6) continue; const nb = c.map((x, q) => x + d[q]); if (has.has(String(nb))) continue; if (t === 0 && i === C.length - 1 && d[0] === 1) continue; const a = Math.abs(d[0]) ? '#F2C14E' : Math.abs(d[1]) ? '#B5523A' : '#F6E7C1', o = c.map((x, q) => x + d[q] / 2), pt = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, r]) => P(o.map((x, q) => x + (u[q] * s + v[q] * r) / 2))); g.fillStyle = a; g.strokeStyle = a; g.lineWidth = 1; g.beginPath(); pt.forEach((p, q) => (q ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke(); }
    $('#n').textContent = t === 0 ? 'From here, the three beams close up into a triangle.' : t < 0.12 ? 'One step to the side, and it comes apart.' : 'The two ends were never joined. One is far behind the other.';
  }
  $('input').oninput = draw; return sized($('#c'), draw);
}
