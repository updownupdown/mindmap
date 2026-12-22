// People on a team, and the number of pairs who have to stay in touch.
import { panel } from './kit.js';
export default function latecomers(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 250" role="img" aria-label="People in a circle, with a line between every two"></svg>
    <label class="slide"><span>People on the team <b id="p"></b></span><input type="range" min="2" max="20" step="1" value="4" aria-label="People on the team"></label><p class="big"><b id="k"></b> <span>pairs who may need to talk</span></p><p class="note" id="n"></p>`);
  function show() {
    const n = +$('input').value, pt = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [160 + 108 * Math.cos(a), 125 + 108 * Math.sin(a)]; }), pairs = n * (n - 1) / 2; let s = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) s += `<path d="M${pt[i].map((v) => v.toFixed(1))}L${pt[j].map((v) => v.toFixed(1))}" stroke="${color}" stroke-width="1.6" stroke-opacity="${Math.max(0.3, 1 - n / 26)}"/>`;
    s += pt.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${ink}"/>`).join(''); box.querySelector('svg').innerHTML = s; $('#p').textContent = n; $('#k').textContent = pairs;
    const hrs = 40 * n - 4 * pairs; $('#n').textContent = `If every pair spends two hours a week keeping in step, then out of ${40 * n} hours of work, ${hrs} are left for the job. That’s ${Math.round(hrs / n)} each.`;
  }
  $('input').oninput = show; show();
}
