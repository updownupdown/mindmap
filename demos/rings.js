// Slide a beam of unknown age along a dated row of rings until the pattern fits.
import { panel, pen, sized, dice } from './kit.js';
const YEARS = 110, BEAM = 45, FIRST = 1150;

export default function rings(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:210px" role="img" aria-label="Two jagged lines: ring widths of known years above, and those of the beam below"></canvas>
    <label class="slide"><span class="note">Slide the beam along</span><input type="range" id="s" min="0" max="${YEARS - BEAM}" value="0"></label>
    <p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:4.2em"></p>
    <button class="btn wide" id="new">Another beam</button>`);
  const slider = $('#s');
  let known, beam, home, seed = 7;
  function make() {
    const r = dice(seed++);
    known = Array.from({ length: YEARS }, () => 0.15 + r() * 0.85);
    home = 8 + Math.floor(r() * (YEARS - BEAM - 12));
    beam = Array.from({ length: BEAM }, (_, i) => Math.max(0.08, Math.min(1, known[home + i] + (r() - 0.5) * 0.3)));
    slider.value = home > 30 ? 0 : YEARS - BEAM; show();
  }
  function match() {
    const a = known.slice(+slider.value, +slider.value + BEAM), mean = (v) => v.reduce((x, y) => x + y) / v.length, ma = mean(a), mb = mean(beam);
    let ab = 0, aa = 0, bb = 0;
    a.forEach((v, i) => { ab += (v - ma) * (beam[i] - mb); aa += (v - ma) ** 2; bb += (beam[i] - mb) ** 2; });
    return Math.max(0, ab / Math.sqrt(aa * bb));
  }
  function draw() {
    const [g, w] = pen($('#c')), step = w / (YEARS - 1);
    const line = (values, from, base, colour) => { g.strokeStyle = colour; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); values.forEach((v, i) => g.lineTo((from + i) * step, base - v * 62)); g.stroke(); };
    g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(slider.value * step, 22, (BEAM - 1) * step, 168);
    line(known, 0, 96, '#C9CED1'); line(beam, +slider.value, 184, ink);
    g.fillStyle = '#A9AFB3'; g.font = '13px Outfit, sans-serif'; g.textBaseline = 'top';
    g.textAlign = 'left'; g.fillText(FIRST, 0, 2); g.textAlign = 'center'; g.fillText('known years', w / 2, 2); g.textAlign = 'right'; g.fillText(FIRST + YEARS - 1, w, 2);
    g.textAlign = 'left'; g.fillText('the beam', 0, 192);
  }
  function show() {
    const m = match(), hit = Number(slider.value) === home;
    $('#b').innerHTML = `<b>${Math.round(m * 100)}%</b> <span>match</span>`;
    $('#n').textContent = hit ? `That’s it. The last ring grew in ${FIRST + home + BEAM - 1}. If the bark’s still on it, that’s when the tree was cut down.` : 'High points are wide rings, from good years. Low ones are narrow. Nothing’s quite right until everything is.';
    draw();
  }
  slider.oninput = show; $('#new').onclick = make; make();
  return sized($('#c'), draw);
}
