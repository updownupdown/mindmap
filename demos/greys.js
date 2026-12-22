// The same grey on a dark and a light ground.
import { panel } from './kit.js';
export default function greys(box) {
  const $ = panel(box, `<svg viewBox="0 0 320 170" style="border-radius:12px" role="img" aria-label="A grey bar on a background that goes from dark to light"></svg><label class="slide"><span>Background</span><input type="range" min="0" max="100" step="1" value="0" aria-label="Make the background even"></label><div class="ends"><span>dark to light</span><span>all the same</span></div><p class="note" id="n"></p>`);
  function show() { const v = $('input').value / 100, m = 118, a = Math.round(18 + (m - 60 - 18) * v), b = Math.round(238 + (58 - 238) * v), c = (k) => `rgb(${k},${k},${k})`; $('svg').innerHTML = `<defs><linearGradient id="grb"><stop offset="0" stop-color="${c(a)}"/><stop offset="1" stop-color="${c(b)}"/></linearGradient></defs><path d="M0 0H320V170H0Z" fill="url(#grb)"/><rect x="36" y="66" width="248" height="38" fill="${c(m)}"/>`; $('#n').textContent = v > 0.95 ? 'There. It was one plain grey bar the whole time.' : 'Look at the bar. Its left end seems lighter than its right end.'; }
  $('input').oninput = show; show();
}
