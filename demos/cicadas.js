// Pick a cycle for the cicadas and see how often each hungry enemy can meet them.
import { panel } from './kit.js';
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export default function cicadas(box, { color }) {
  const $ = panel(box, `
    <label class="slide"><span>Cicadas come up every <b id="n"></b> years</span><input type="range" min="10" max="18" step="1" value="12" aria-label="Years between cicada summers"></label>
    <svg viewBox="0 0 320 196" role="img" aria-label="How often enemies with different cycles meet the cicadas"></svg>
    <p class="note" id="t"></p>`);
  function show() {
    const n = +$('input').value; $('#n').textContent = n; let s = '<text x="0" y="14" font-size="13" fill="#A9AFB3">An enemy that peaks every…</text><text x="320" y="14" text-anchor="end" font-size="13" fill="#A9AFB3">…meets them every</text>', bad = 0;
    for (let e = 2, y = 24; e <= 9; e++, y += 21.5) { const m = n * e / gcd(n, e), hit = m === n; bad += m < n * e; s += `<text x="0" y="${y + 13}" font-size="13.5" fill="#F3F1EC">${e} years</text><rect x="62" y="${y + 1}" width="190" height="14" rx="6" fill="#2A3036"/><rect x="62" y="${y + 1}" width="${Math.max(12, 190 * m / 162)}" height="14" rx="6" fill="${hit ? '#FF7A6B' : color}"/><text x="320" y="${y + 13}" text-anchor="end" font-size="13.5" fill="#F3F1EC">${m} years</text>`; }
    box.querySelector('svg').innerHTML = s;
    $('#t').textContent = bad ? `${bad} of these 8 enemies would keep in step with a ${n}-year cycle. The red ones would get a feast every single time.` : `None of them can keep in step. ${n} is a prime number, so nothing smaller divides into it.`;
  }
  $('input').oninput = show; show();
}
