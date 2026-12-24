// One wild plant, and what you get when you keep the seeds of the odd ones.
import { panel, pen, sized } from './kit.js';
const PARTS = [
  ['The wild plant', '', 'Loose leaves, a thin stalk and small yellow flowers. It grows on sea cliffs, and tastes bitter.'],
  ['The leaves', 'Kale', 'Keep the seeds of the plants with the largest leaves, again and again. The Greeks already had something like it.'],
  ['The top bud', 'Cabbage', 'The bud at the top never opens. It just goes on wrapping leaves round itself.'],
  ['The side buds', 'Brussels sprouts', 'The same thing, only with the dozens of little buds along the stalk.'],
  ['The stalk', 'Kohlrabi', 'The stalk swells up into a ball above the ground.'],
  ['The flower stems', 'Broccoli', 'Thick stems, full of green buds. If you leave it standing, it goes yellow all over.'],
  ['The flower head', 'Cauliflower', 'Flowers that never get as far as becoming flowers. They branch, and branch again, and stay white.'],
];
export default function cabbage(box, { color }) {
  const $ = panel(box, `<canvas id="c" class="tall" role="img" aria-label="A drawing of a cabbage plant"></canvas><p class="big" id="b" aria-live="polite" style="min-height:3.4em"></p>
    <p class="note" id="n" style="min-height:4.2em"></p><div class="chips" id="k">${PARTS.map(([p], i) => `<button class="chip" data-i="${i}" aria-pressed="false">${p}</button>`).join('')}</div>`);
  let part = 0;
  function draw() {
    const [g, w, h] = pen($('#c')), x = w / 2, soil = h - 24, green = '#6F9E63', dark = '#4F7A4A', on = (i) => part === i;
    const ball = (px, py, r, c, line = '#2D4A2C') => { g.fillStyle = c; g.strokeStyle = line; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke(); };
    const leaf = (px, py, len, angle, c) => { g.save(); g.translate(px, py); g.rotate(angle); g.fillStyle = c; g.strokeStyle = '#2D4A2C'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -len * 0.42, len * 0.95, -len * 0.36, len, 0); g.bezierCurveTo(len * 0.95, len * 0.36, len * 0.3, len * 0.42, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.9, 0); g.stroke(); g.restore(); };
    g.strokeStyle = '#7B6248'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 90, soil); g.lineTo(x + 90, soil); g.stroke();
    const top = on(3) ? 62 : on(1) ? 96 : on(0) ? 76 : 120;
    g.strokeStyle = dark; g.lineWidth = on(0) ? 5 : 11; g.beginPath(); g.moveTo(x, soil); g.lineTo(x, top); g.stroke();
    if (on(4)) ball(x, soil - 44, 34, color);
    const size = on(1) ? 82 : on(3) ? 40 : 56, tint = on(1) ? color : green, base = on(4) ? soil - 70 : on(3) ? top + 6 : soil - 34;
    [[-2.75, 0], [-0.4, 0], [-2.35, 22], [-0.8, 22], ...(on(1) ? [[-1.95, 44], [-1.2, 44], [-1.57, 40]] : [])].forEach(([a, up]) => leaf(x, base - (on(3) ? up * 0.3 : up), size, a, tint));
    if (on(0)) { [[0, 0], [-16, 12], [15, 10], [-9, -12], [10, -13]].forEach(([a, b]) => { g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.moveTo(x, top + 26); g.lineTo(x + a, top + b); g.stroke(); ball(x + a, top + b, 5, '#E9CF55', '#8A7520'); }); }
    if (on(2)) { ball(x, 122, 48, color); g.strokeStyle = 'rgba(20,40,20,.55)'; g.lineWidth = 2; [[-1, 30], [1, 30], [-1, 14], [1, 14]].forEach(([s, r]) => { g.beginPath(); g.moveTo(x, 76); g.quadraticCurveTo(x + s * r * 1.9, 110, x + s * r * 0.6, 165); g.stroke(); }); }
    if (on(3)) for (let i = 0; i < 12; i++) ball(x + (i % 2 ? 15 : -15), top + 38 + i * 11, 9, color);
    if (on(5)) { [[-34, 98], [-14, 84], [12, 82], [34, 96], [0, 100]].forEach(([a, y]) => { g.strokeStyle = '#8DB46C'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 146); g.lineTo(x + a, y); g.stroke(); }); [[-38, 90], [-22, 74], [0, 66], [22, 74], [38, 90], [-12, 88], [13, 88]].forEach(([a, y]) => ball(x + a, y, 15, color)); }
    if (on(6)) { ball(x, 118, 40, '#F1EBD6', '#A79F80'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 36; ball(x + Math.cos(a) * r, 112 + Math.sin(a) * r * 0.85, 9, '#F7F2E2', '#C9C1A4'); } }
  }
  function show() { $('#b').innerHTML = part ? `<b>${PARTS[part][1]}</b> <span>if you breed for ${PARTS[part][0].toLowerCase()}</span>` : '<b>Wild cabbage</b>'; $('#n').textContent = PARTS[part][2]; $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === part)); draw(); }
  $('#k').onclick = (e) => { if (e.target.dataset.i) { part = Number(e.target.dataset.i); show(); } };
  show(); return sized($('#c'), draw);
}
