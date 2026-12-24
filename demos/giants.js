// The square-cube law: scale an animal up and watch the load on its legs.
import { panel } from './kit.js';
const BEAST = 'M8 40 Q2 30 8 22 Q14 14 24 18 L30 10 33 19 Q40 22 40 30 L72 30 Q86 28 90 14 Q92 8 96 12 Q98 26 88 40 V52 H18 Q10 50 8 40Z';
export default function giants(box, { color }) {
  const $ = panel(box, `
    <svg viewBox="0 0 320 150" role="img" aria-label="A cat beside a larger copy of itself"><line x1="0" y1="140" x2="320" y2="140" stroke="#3A4147" stroke-width="2"/><g id="s"></g><g id="l"></g></svg>
    <label class="slide"><span>Make the cat <b id="n"></b></span><input type="range" min="1" max="20" step="1" value="2" aria-label="How many times taller"></label>
    <div class="ends" style="gap:10px"><span>Skin and bone<br><b id="a" style="font-size:20px"></b></span><span>Weight<br><b id="v" style="font-size:20px"></b></span><span>Load on the legs<br><b id="p" style="font-size:20px"></b></span></div>
    <p class="note" id="t"></p>`);
  const cat = (x, s, legs) => `<g transform="translate(${x} ${140 - 78 * s}) scale(${s})">${[20, 32, 68, 80].map((i) => `<rect x="${i}" y="44" width="7" height="34" rx="3" fill="${legs}"/>`).join('')}<path d="${BEAST}" fill="${color}"/><circle cx="17" cy="28" r="2.4" fill="#101315"/></g>`;
  function show() {
    const n = +$('input').value, k = Math.min(1, (n - 1) / 9), big = Math.min(1.72, 0.5 * n), small = big / n;
    const legs = `rgb(${[[143, 255], [154, 70], [160, 60]].map(([a, b]) => Math.round(a + (b - a) * k))})`;
    $('#s').innerHTML = cat(8, small, 'rgb(143,154,160)'); $('#l').innerHTML = cat(130, big, legs);
    $('#n').textContent = n === 1 ? 'its normal size' : `${n} times as tall`; $('#a').textContent = `× ${n * n}`; $('#v').textContent = `× ${(n ** 3).toLocaleString('en-CA')}`; $('#p').textContent = `× ${n}`;
    $('#t').textContent = n === 1 ? 'An ordinary cat, about 25 cm tall and 4 kilos.' : n < 4 ? `It weighs about ${4 * n ** 3} kilos. It’s slower on its feet and no longer jumps on shelves.` : n < 9 ? `It weighs about ${(4 * n ** 3 / 1000).toFixed(1)} tonnes, and still has a cat’s thin legs. It can hardly stand.` : n < 11 ? `About ${Math.round(4 * n ** 3 / 1000)} tonnes. If it tries to walk, its bones will snap.` : `About ${Math.round(4 * n ** 3 / 1000)} tonnes. It never got up.`;
  }
  $('input').oninput = show; show();
}
