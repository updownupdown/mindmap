// Agreeing on a secret colour in public, by mixing paint.
import { panel } from './kit.js';
const COL = { Red: [226, 60, 52], Green: [52, 168, 83], Violet: [120, 70, 200], White: [245, 245, 240], Teal: [20, 150, 160] };
const YELLOW = [250, 205, 60], rgb = (c) => `rgb(${c.map(Math.round)})`, mix = (...cs) => [0, 1, 2].map((i) => cs.reduce((s, c) => s * (c[i] / 255), 1) ** (1 / cs.length) * 255);
export default function paints(box) {
  const names = Object.keys(COL), chips = (id) => `<div class="chips" id="${id}">${names.map((n) => `<button class="chip" data-n="${n}"><i style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${rgb(COL[n])};margin-right:6px;vertical-align:-1px"></i>${n}</button>`).join('')}</div>`;
  const $ = panel(box, `<p style="margin:0 0 6px">Your secret colour</p>${chips('a')}<p style="margin:12px 0 6px">Your friend’s secret colour</p>${chips('b')}
    <svg viewBox="0 0 320 226" role="img" aria-label="Both start from yellow, add their own secret colour, swap the mixtures and add their secret again. Both finish with the same colour." style="margin-top:10px"></svg><p class="note" id="n"></p>`);
  let a = 'Red', b = 'Teal';
  const pot = (x, y, c, r = 21) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rgb(c)}" stroke="#0B0C0E" stroke-width="2"/>`, tx = (x, y, s, f = '#A9AFB3', w = 400) => `<text x="${x}" y="${y}" font-size="13" text-anchor="middle" fill="${f}" font-weight="${w}">${s}</text>`;
  function show() {
    const A = COL[a], B = COL[b], pa = mix(YELLOW, A), pb = mix(YELLOW, B), end = mix(YELLOW, A, B);
    box.querySelector('svg').innerHTML = `<rect x="98" y="0" width="124" height="226" rx="16" fill="#20262B"/>${tx(48, 16, 'You', '#F3F1EC', 600)}${tx(160, 16, 'In public', '#F3F1EC', 600)}${tx(272, 16, 'Friend', '#F3F1EC', 600)}
      ${pot(160, 46, YELLOW)}${tx(160, 84, 'the same yellow')}${pot(48, 60, A, 14)}${tx(48, 40, 'your secret')}${pot(272, 60, B, 14)}${tx(272, 40, 'their secret')}
      ${pot(133, 122, pa)}${pot(187, 122, pb)}<path d="M62 74 L110 112 M258 74 L210 112" stroke="#7C8790" stroke-width="2" stroke-dasharray="3 5"/>
      <path d="M170 136 L70 180 M150 136 L250 180" stroke="#7C8790" stroke-width="2"/>${tx(160, 164, 'mixtures, swapped').replace('<text', '<text stroke="#20262B" stroke-width="6" paint-order="stroke"')}${pot(48, 186, end, 25)}${pot(272, 186, end, 25)}${tx(160, 206, 'The two of you', '#F3F1EC')}${tx(160, 221, 'now match', '#F3F1EC')}`;
    for (const [id, v] of [['a', a], ['b', b]]) box.querySelectorAll(`#${id} .chip`).forEach((c) => c.setAttribute('aria-pressed', c.dataset.n === v));
    $('#n').textContent = 'Each of you adds your own secret to the other one’s mixture. An onlooker has seen the three colours in the middle, and can’t un-mix any of them.';
  }
  $('#a').onclick = (e) => { const c = e.target.closest('.chip'); if (c) { a = c.dataset.n; show(); } }; $('#b').onclick = (e) => { const c = e.target.closest('.chip'); if (c) { b = c.dataset.n; show(); } };
  show();
}
