// Add rope to a loop round a ball. The gap doesn't depend on the ball.
import { panel } from './kit.js';
const BALLS = { Orange: [0.04, '4 cm'], House: [5, '5 m'], Earth: [6371000, '6,371 km'], Sun: [696000000, '696,000 km'] };
export default function rope(box, { color }) {
  const $ = panel(box, `<svg style="overflow:hidden" viewBox="0 0 320 170" role="img" aria-label="A piece of the ball's surface with a rope hanging above it, and a cat"></svg><div class="chips" id="k">${Object.keys(BALLS).map((b) => `<button class="chip" data-k="${b}">${b}</button>`).join('')}</div>
    <label class="slide"><span>Extra rope <b id="x"></b></span><input type="range" min="0" max="12" step="0.5" value="6" aria-label="Metres of extra rope"></label><p class="big"><b id="g"></b> <span>gap, all the way round</span></p><p class="note" id="n"></p>`);
  let k = 'Earth';
  function show() {
    const x = +$('input').value, gap = x / (2 * Math.PI), [r, t] = BALLS[k], px = gap * 62, R = r < 1 ? 30 : r < 100 ? 210 : 6000, cy = 140 + R - (r < 1 ? 14 : 0); let s = `<circle cx="160" cy="${cy}" r="${R}" fill="#3A5A4A"/><circle cx="160" cy="${cy}" r="${R + px}" fill="none" stroke="${color}" stroke-width="3.5"/>`;
    s += `<path d="M160 ${cy - R}V${cy - R - px}" stroke="#F3F1EC" stroke-width="2" stroke-dasharray="3 4"/>`; if (R > 100) s += `<g transform="translate(${208} ${140 + (R < 1000 ? 6 : 0)}) scale(.44)"><path d="M0 -14 Q-6 -24 0 -36 L6 -30 14 -30 20 -36 Q26 -26 22 -18 L58 -20 Q70 -34 66 -50 L72 -50 Q78 -30 66 -14 V0 H60 V-10 H26 V0 H18 V-12Z" fill="#F3F1EC"/></g>`;
    $('svg').innerHTML = s; $('#x').textContent = `${x} m`; $('#g').textContent = gap >= 1 ? `${gap.toFixed(2)} m` : `${Math.round(gap * 100)} cm`; $('#n').textContent = `The ${k.toLowerCase() === 'earth' ? 'Earth' : k.toLowerCase() === 'sun' ? 'Sun' : k.toLowerCase()} has a radius of about ${t}. Change it, and watch the gap.`; box.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.k === k));
  }
  $('#k').onclick = (e) => { if (e.target.dataset.k) { k = e.target.dataset.k; show(); } }; $('input').oninput = show; show();
}
