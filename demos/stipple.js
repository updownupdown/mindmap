// Dots of two or three pure colours, seen from near and far.
import { panel, sized, pen, dice } from './kit.js';
const MIX = { 'Red and green': ['#E5342B', '#2FA84F'], 'Blue and yellow': ['#2B5BD7', '#F4D03A'], 'Blue and red': ['#2B5BD7', '#E5342B'], 'Red, green, blue': ['#FF3B30', '#34D058', '#2F6BFF'] };
export default function stipple(box) {
  const $ = panel(box, `<canvas class="square" id="c" style="border-radius:12px" role="img" aria-label="A field of coloured dots"></canvas><label class="slide"><span>Step back <b id="s"></b></span><input type="range" min="0" max="100" step="1" value="15" aria-label="How far away you stand"></label><div class="chips" id="k">${Object.keys(MIX).map((m) => `<button class="chip" data-k="${m}">${m}</button>`).join('')}</div>`);
  let k = 'Red and green'; const cv = $('#c');
  function draw() { const [g, w] = pen(cv), C = MIX[k], v = $('input').value / 100, r = 9 * (0.75 / 9) ** v, r0 = dice(4), step = r * 1.72; g.fillStyle = k === 'Red, green, blue' ? '#0B0C0E' : '#EFE9DC'; g.fillRect(0, 0, w, w); let q = 0; for (let y = 0; y < w + step; y += step * 0.87, q++) for (let x = (q & 1) * step / 2, i = 0; x < w + step; x += step, i++) { const j = r > 2 ? step * 0.22 : 0; g.fillStyle = C[(i + (C.length === 3 ? (q & 1 ? 2 : 0) + (r > 2 ? (r0() * 1.3 | 0) : 0) : r > 2 ? (r0() * 2 | 0) : q % 4 < 2 ? 0 : 1)) % C.length]; g.beginPath(); g.arc(x + (r0() - 0.5) * j, y + (r0() - 0.5) * j, r, 0, 7); g.fill(); } $('#s').textContent = v < 0.2 ? 'nose to the canvas' : v < 0.65 ? 'a few steps' : 'across the room'; box.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k)); }
  $('input').oninput = draw; $('#k').onclick = (e) => { if (e.target.dataset.k) { k = e.target.dataset.k; draw(); } }; return sized(cv, draw);
}
