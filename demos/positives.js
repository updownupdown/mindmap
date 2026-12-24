// A thousand people take a test. How many of the positives are really ill?
import { panel, pen, sized, dice } from './kit.js';
export default function positives(box, { color }) {
  const $ = panel(box, `<canvas class="wide" id="c" style="height:180px" role="img" aria-label="A thousand people as dots"></canvas>
    <p style="margin:8px 0 0;display:flex;gap:16px;flex-wrap:wrap;font-size:14.5px;color:#A9AFB3"><span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#FF7A6B;margin-right:6px"></i>ill, positive</span><span><i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${color};margin-right:6px"></i>healthy, positive</span></p>
    <label class="slide"><span>People who are ill <b id="a"></b></span><input id="A" type="range" min="1" max="200" step="1" value="10" aria-label="How many in a thousand are ill"></label>
    <label class="slide"><span>False alarms <b id="b"></b></span><input id="B" type="range" min="0" max="20" step="1" value="5" aria-label="Percent of healthy people who test positive"></label>
    <p class="big"><b id="k"></b> <span>of the positives are really ill</span></p><p class="note" id="n"></p>`);
  const r = dice(21), order = Array.from({ length: 1000 }, (_, i) => i); for (let i = 999; i > 0; i--) { const j = (r() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  function draw() {
    const ill = +$('#A').value, fp = Math.round((1000 - ill) * +$('#B').value / 100), [g, w, h] = pen($('#c')), C = 40, s = w / C, sy = h / 25;
    order.forEach((spot, i) => { const x = (spot % C + 0.5) * s, y = (((spot / C) | 0) + 0.5) * sy, a = i < ill, b = !a && i < ill + fp; g.fillStyle = a ? '#FF7A6B' : b ? color : '#39434A'; g.beginPath(); g.arc(x, y, a || b ? 3.4 : 2, 0, 7); g.fill(); });
    $('#a').textContent = `${ill} in 1,000`; $('#b').textContent = `${$('#B').value}%`; $('#k').textContent = `${Math.round(100 * ill / (ill + fp))}%`; $('#n').textContent = `${ill + fp} positives: ${ill} ill and ${fp} healthy. (This test never misses anyone who’s ill.)`;
  }
  $('#A').oninput = $('#B').oninput = draw; const end = sized($('#c'), draw); return end;
}
