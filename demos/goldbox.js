// Which rectangle do you like best? One of them is golden.
import { panel, pen, sized } from './kit.js';
const GOLD = (1 + Math.sqrt(5)) / 2;

export default function goldbox(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:210px" role="img" aria-label="A rectangle whose shape you can change"></canvas><label class="slide"><span>Make the rectangle that you find most beautiful.</span><input type="range" id="s" min="100" max="260" value="100" aria-label="Shape of the rectangle"></label>
    <button class="btn wide main" id="go">This one</button><p class="big" id="b" aria-live="polite" style="min-height:1.6em"></p><p class="note" id="n" style="min-height:4.2em"></p>`);
  let shown = false;
  function draw() { const [g, w, h] = pen($('#c')), r = $('#s').value / 100, area = Math.min(15000, w * 60), tall = Math.sqrt(area / r), wide = tall * r; g.fillStyle = ink; g.fillRect((w - wide) / 2, (h - tall) / 2, wide, tall); if (shown) { const t2 = Math.sqrt(area / GOLD); g.strokeStyle = '#F3F1EC'; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect((w - t2 * GOLD) / 2, (h - t2) / 2, t2 * GOLD, t2); g.setLineDash([]); } }
  $('#s').oninput = () => { shown = false; $('#b').textContent = $('#n').textContent = ''; draw(); };
  $('#go').onclick = () => { shown = true; const r = $('#s').value / 100, off = Math.abs(r - GOLD); $('#b').innerHTML = `<b>1 to ${r.toFixed(2)}</b> <span>golden is 1 to 1.62</span>`; $('#n').textContent = off < 0.05 ? 'Right on the golden one (dashed). Would you find it again tomorrow? Move it away and try once more.' : off < 0.2 ? 'Quite close to the golden one (dashed), as many people’s choices are. But so are 3 to 2 and 5 to 3.' : 'Not golden at all (dashed). That’s fine. In careful tests, people’s favourites are all over the place.'; draw(); };
  draw(); return sized($('#c'), draw);
}
