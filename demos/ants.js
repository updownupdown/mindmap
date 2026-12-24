// Ants choosing between a short way and a long way to the food.
import { panel, pen, loop } from './kit.js';
export default function ants(box, { color }) {
  const $ = panel(box, `
    <canvas class="wide" id="c" style="height:200px" aria-label="Ants walking between a nest and some food by two routes"></canvas>
    <label class="slide"><span>The scent fades <b id="f"></b></span><input type="range" min="0" max="4" step="1" value="2" aria-label="How fast the scent fades"></label>
    <button class="btn wide" id="re">Start again</button><p class="note" id="n"></p>`);
  const cv = $('#c'), FADE = [0, 0.01, 0.03, 0.08, 0.5], WORD = ['never', 'very slowly', 'slowly', 'quickly', 'almost at once'];
  let list, s, t, spawn, count;
  const reset = () => { list = []; s = [1, 1]; t = 0; spawn = 0; count = []; };
  const pt = (r, k, w, h) => { const x0 = 34, x1 = w - 34, y = h / 2, a = Math.PI * k, H = r ? h * 0.40 : h * 0.16; return [x0 + (x1 - x0) * (r ? k - 0.06 * Math.sin(2 * a) : k), y + (r ? 1 : -1) * Math.sin(a) ** (r ? 0.6 : 1) * H]; };
  const pick = () => { const a = (s[0] + 2) ** 2, b = (s[1] + 2) ** 2; return Math.random() < a / (a + b) ? 0 : 1; };
  function tick(dt) {
    t += dt; spawn += dt; const fade = FADE[+$('input').value]; s = s.map((v) => v * Math.exp(-fade * dt * 4));
    if (list.length < 44 && spawn > 0.18) { spawn = 0; list.push({ r: pick(), k: 0, d: 1, j: Math.random() * 6 - 3 }); }
    for (const a of list) { a.k += a.d * dt * (a.r ? 0.17 : 0.3); if (a.k >= 1 || a.k <= 0) { s[a.r] += 1; count.push(a.r); if (count.length > 40) count.shift(); a.k = a.k >= 1 ? 1 : 0; a.d = -a.d; a.r = pick(); } }
    const [g, w, h] = pen(cv), m = s[0] + s[1];
    for (const r of [0, 1]) { g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(...pt(r, i / 40, w, h)); g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#262C31'; g.stroke(); g.globalAlpha = 0.1 + 0.75 * s[r] / m; g.lineWidth = 12; g.strokeStyle = color; g.stroke(); g.globalAlpha = 1; }
    g.fillStyle = '#8C6B4A'; g.beginPath(); g.arc(34, h / 2, 17, 0, 7); g.fill(); g.fillStyle = '#7FCB6B'; g.beginPath(); g.arc(w - 34, h / 2, 17, 0, 7); g.fill();
    g.fillStyle = '#0B0C0E'; for (const a of list) { const [x, y] = pt(a.r, a.k, w, h); g.beginPath(); g.ellipse(x, y + a.j, 3.6, 2.4, 0, 0, 7); g.fill(); g.strokeStyle = '#F3F1EC'; g.lineWidth = 0.8; g.stroke(); }
    g.font = '600 12px Outfit, sans-serif'; g.fillStyle = '#A9AFB3'; g.textAlign = 'center'; g.fillText('nest', 34, h / 2 + 34); g.fillText('food', w - 34, h / 2 + 34);
    $('#f').textContent = WORD[+$('input').value]; const sh = count.length ? Math.round(100 * count.filter((r) => !r).length / count.length) : 50; $('#n').textContent = `${sh}% of the latest trips took the short way.`;
  }
  $('#re').onclick = reset; reset(); return loop(cv, tick);
}
