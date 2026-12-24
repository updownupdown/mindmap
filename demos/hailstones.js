// Follow a number: halve it if it's even, triple it and add one if it's odd.
import { panel } from './kit.js';
export default function hailstones(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 170" role="img" aria-label="The path of a number, rising and falling until it reaches one"></svg><label class="slide"><span>Start with <b id="s"></b></span><input type="range" min="1" max="100" step="1" value="26" aria-label="Starting number"></label><p class="big"><b id="k"></b> <span id="w"></span></p><p class="note" id="n" style="overflow-wrap:anywhere"></p><div class="chips"><button class="chip" data-v="27">27</button><button class="chip" data-v="32">32</button><button class="chip" data-v="97">97</button></div>`);
  function show() {
    let x = +$('input').value; const p = [x]; while (x !== 1) { x = x % 2 ? 3 * x + 1 : x / 2; p.push(x); } const top = Math.max(...p, 4), n = Math.max(p.length - 1, 1), pt = p.map((v, i) => [6 + 308 * i / n, 160 - 146 * Math.log(v) / Math.log(top)]);
    $('svg').innerHTML = `<path d="M0 160H320" stroke="#3A4147" stroke-width="1.5"/><path d="M${pt.map((q) => q.map((v) => v.toFixed(1))).join('L')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${pt.map((q, i) => (i === p.indexOf(Math.max(...p)) || i === 0 || i === n ? `<circle cx="${q[0]}" cy="${q[1]}" r="4.5" fill="${ink}"/>` : '')).join('')}`;
    $('#s').textContent = p[0]; $('#k').textContent = p.length - 1; $('#w').textContent = `step${p.length === 2 ? '' : 's'} to reach 1. The highest point is ${Math.max(...p).toLocaleString('en-CA')}.`; $('#n').textContent = p.length <= 22 ? p.join(', ') : `${p.slice(0, 13).join(', ')} … ${p.slice(-5).join(', ')}`;
  }
  $('input').oninput = show; box.querySelector('.chips').onclick = (e) => { if (e.target.dataset.v) { $('input').value = e.target.dataset.v; show(); } }; show();
}
