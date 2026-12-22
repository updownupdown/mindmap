// Take a compass back through the last five million years.
import { panel, pen, sized } from './kit.js';
// The times, in millions of years ago, at which the field flipped.
const FLIPS = [0.773, 0.99, 1.07, 1.18, 1.215, 1.775, 1.934, 2.116, 2.14, 2.595, 3.032, 3.116, 3.207, 3.33, 3.596, 4.187, 4.3, 4.493, 4.631, 4.799, 4.896, 4.997];
const SPAN = 5;

export default function compass(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" role="img" aria-label="A compass, and below it a striped band of the times when the field was the same as today"></canvas>
    <p class="big" id="b" aria-live="polite"></p>
    <label class="slide"><span class="note">Go back in time</span><input type="range" id="s" min="0" max="500" value="0"></label>
    <p class="note" id="n" style="min-height:2.8em"></p>`);
  const cv = $('#c'), slider = $('#s');
  let needle = 0, raf = 0;
  const flips = () => FLIPS.filter((f) => f < slider.value / 100).length;
  function draw() {
    const [g, w, h] = pen(cv), x = w / 2, y = 102, r = 84;
    g.fillStyle = '#1C2226'; g.strokeStyle = '#4A545B'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#F3F1EC'; g.font = '600 15px Outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]].forEach(([s, a, b]) => g.fillText(s, x + a * (r - 14), y + b * (r - 14)));
    g.save(); g.translate(x, y); g.rotate(needle);
    g.fillStyle = color; g.beginPath(); g.moveTo(0, -54); g.lineTo(9, 0); g.lineTo(-9, 0); g.fill();
    g.fillStyle = '#C9CED1'; g.beginPath(); g.moveTo(0, 54); g.lineTo(9, 0); g.lineTo(-9, 0); g.fill(); g.restore();
    const top = 206, tall = 34, left = 8, wide = w - 16, edges = [0, ...FLIPS, SPAN];
    for (let i = 0; i < edges.length - 1; i++) { g.fillStyle = i % 2 ? '#262D32' : ink; g.fillRect(left + (edges[i] / SPAN) * wide, top, ((edges[i + 1] - edges[i]) / SPAN) * wide, tall); }
    const px = left + (slider.value / 500) * wide;
    g.fillStyle = '#F3F1EC'; g.beginPath(); g.moveTo(px, top - 2); g.lineTo(px - 6, top - 12); g.lineTo(px + 6, top - 12); g.fill();
    g.fillStyle = '#A9AFB3'; g.font = '13px Outfit, sans-serif'; g.textAlign = 'left'; g.fillText('today', left, top + tall + 14);
    g.textAlign = 'right'; g.fillText('5 million years ago', w - left, top + tall + 14);
  }
  function swing() {
    const goal = flips() * Math.PI, gap = goal - needle;
    needle = Math.abs(gap) < 0.02 ? goal : needle + gap * 0.18;
    draw(); raf = needle === goal ? 0 : requestAnimationFrame(swing);
  }
  function show() {
    const ago = slider.value / 100, n = flips(), north = n % 2 === 0;
    $('#b').innerHTML = `<b>${ago ? `${ago.toFixed(2)} million years ago` : 'Today'}</b>`;
    $('#n').textContent = `The needle points ${north ? 'north' : 'south'}.${n ? ` The field has flipped ${n === 1 ? 'once' : `${n} times`} between then and now.` : ' Bright stripes are times like ours, and dark ones are the other way round.'}`;
    if (!raf) swing();
  }
  slider.oninput = show; show();
  const stop = sized(cv, draw);
  return () => { stop(); cancelAnimationFrame(raf); };
}
