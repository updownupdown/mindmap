// Shapes that roll between two boards, or turn inside a square.
import { panel, pen, loop } from './kit.js';
const SHAPES = [['Circle', 0], ['Three sides', 3], ['Five sides', 5], ['Plain triangle', -3]];

/** The outline of a shape of width 1, round its centre, as points. */
function outline(n) {
  const pts = []; if (!n) { for (let i = 0; i < 90; i++) pts.push([Math.cos((i / 45) * Math.PI) / 2, Math.sin((i / 45) * Math.PI) / 2]); return pts; }
  const sides = Math.abs(n), r = 1 / (2 * Math.cos(Math.PI / (2 * sides))), corner = (i) => [r * Math.cos((2 * Math.PI * i) / sides), r * Math.sin((2 * Math.PI * i) / sides)];
  if (n < 0) return Array.from({ length: sides }, (_, i) => corner(i));
  for (let i = 0; i < sides; i++) { // each side is an arc round the corner opposite
    const c = corner(i), far = (sides - 1) / 2, a = corner(i + far), b = corner(i + far + 1), from = Math.atan2(a[1] - c[1], a[0] - c[0]); let turn = Math.atan2(b[1] - c[1], b[0] - c[0]) - from; if (turn < 0) turn += 2 * Math.PI;
    for (let k = 0; k < 24; k++) pts.push([c[0] + Math.cos(from + (turn * k) / 24), c[1] + Math.sin(from + (turn * k) / 24)]);
  }
  return pts;
}
export default function roller(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:210px" role="img" aria-label="A shape turning between two boards"></canvas><div class="chips" id="k">${SHAPES.map(([name], i) => `<button class="chip" data-i="${i}" aria-pressed="${i === 1}">${name}</button>`).join('')}</div>
    <button class="btn wide" id="m">Turn it inside a square</button><p class="note" id="n" style="min-height:4.2em"></p>`);
  let shape = outline(3), which = 1, square = false, trail = [];
  const tell = () => { $('#m').textContent = square ? 'Roll it between two boards' : 'Turn it inside a square'; $('#n').textContent = which === 3 ? 'An ordinary triangle has a different height from every side, so the board goes up and down.' : square ? (which === 1 ? 'It touches all four sides the whole time, and gets nearly into the corners. The dots are the path of its middle, which isn’t a circle.' : 'It touches all four sides the whole time.') : which ? 'The top board stays level, although the shape has corners. But its middle bobs up and down.' : 'The top board stays level, and so does the middle.'; };
  $('#k').onclick = (e) => { if (!e.target.dataset.i) return; which = Number(e.target.dataset.i); shape = outline(SHAPES[which][1]); trail = []; $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === which)); tell(); };
  $('#m').onclick = () => { square = !square; trail = []; tell(); }; tell();
  return loop($('#c'), (dt, t) => {
    const [g, w, h] = pen($('#c')), size = 130, floor = h - 32, a = t * 0.8, turned = shape.map(([x, y]) => [(x * Math.cos(a) - y * Math.sin(a)) * size, (x * Math.sin(a) + y * Math.cos(a)) * size]);
    const ys = turned.map((p) => p[1]), xs = turned.map((p) => p[0]), low = Math.max(...ys), high = Math.min(...ys), left = Math.min(...xs), right = Math.max(...xs), cy = floor - low, cx = square ? w / 2 - (left + right) / 2 : w / 2;
    g.fillStyle = '#8B6B4A';
    if (square) { g.strokeStyle = '#8B6B4A'; g.lineWidth = 6; g.strokeRect(w / 2 - size / 2 - 3, floor - size - 3, size + 6, size + 6); }
    else { g.fillRect(10, floor, w - 20, 10); g.fillRect(10, cy + high - 10, w - 20, 10); g.fillStyle = 'rgba(0,0,0,.35)'; const slide = (a * size * 0.5) % 40; for (let x = 10 + slide; x < w - 14; x += 40) { g.fillRect(x, cy + high - 7, 3, 4); } for (let x = w - 14 - slide; x > 10; x -= 40) g.fillRect(x, floor + 3, 3, 4); }
    g.fillStyle = color; g.strokeStyle = '#15181B'; g.lineWidth = 2; g.beginPath(); turned.forEach(([x, y]) => g.lineTo(cx + x, cy + y)); g.closePath(); g.fill(); g.stroke(); trail.push([cx, cy]); if (trail.length > 160) trail.shift();
    g.fillStyle = ink === color ? '#15181B' : '#15181B'; if (square) trail.forEach(([x, y]) => g.fillRect(x - 1, y - 1, 2, 2)); g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();
  });
}
