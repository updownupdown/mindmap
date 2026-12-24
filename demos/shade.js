// Light from above, a painted body, and how the two can cancel out.
import { panel, pen, sized } from './kit.js';

export default function shade(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:230px" role="img" aria-label="A round fish in front of a plain grey background"></canvas>
    <label class="slide"><span>Paint: <b id="pl"></b></span><input type="range" id="p" min="0" max="100" value="0"></label>
    <label class="slide"><span>Light from above: <b id="ll"></b></span><input type="range" id="l" min="0" max="100" value="100"></label>
    <button class="btn wide" id="t">Turn the fish upside down</button><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let flipped = false;
  const BACK = 118, STEPS = 60;
  function draw() {
    const [g, w, h] = pen($('#c')), paint = $('#p').value / 100, light = $('#l').value / 100, cx = w / 2, cy = h / 2, rx = Math.min(120, w * 0.36), ry = 58;
    g.fillStyle = `rgb(${BACK},${BACK + 8},${BACK + 14})`; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.moveTo(cx - rx * 0.8, cy); g.lineTo(cx - rx * 1.32, cy - 32); g.quadraticCurveTo(cx - rx * 1.16, cy, cx - rx * 1.32, cy + 32); g.closePath(); g.clip();
    for (let i = 0; i < STEPS; i++) {
      const up = 1 - (2 * (i + 0.5)) / STEPS; // 1 at the top edge, -1 at the bottom
      const lit = 1 + light * 0.62 * up, coat = 1 / (1 + 0.62 * paint * (flipped ? -up : up)), v = lit * coat;
      g.fillStyle = `rgb(${BACK * v},${(BACK + 8) * v},${(BACK + 14) * v})`; g.fillRect(0, cy - ry + (i * 2 * ry) / STEPS, w, (2 * ry) / STEPS + 1);
    }
    g.restore();
    const ey = cy + (flipped ? 12 : -12); g.fillStyle = '#15181B'; g.beginPath(); g.arc(cx + rx * 0.68, ey, 5, 0, 7); g.fill();
  }
  function show() {
    const p = Number($('#p').value), l = Number($('#l').value); $('#pl').textContent = p < 5 ? 'the same colour all over' : p > 95 ? 'dark back, pale belly' : `${p}%`; $('#ll').textContent = l < 5 ? 'none' : l > 95 ? 'strong' : `${l}%`;
    const gap = Math.abs(l - (flipped ? -p : p));
    $('#n').textContent = gap < 12 ? (p < 12 ? 'No light from above, so no shadow. In a world like that, one colour would do.' : 'The paint is dark where the light is strong, and pale where it’s weak. Only the eye gives the fish away.') : flipped && p > 12 ? 'Upside down, the paint makes it worse. The shape jumps out at you.' : 'The top is bright and the belly is in shadow. Your eye turns that into a round, solid body.';
    $('#t').textContent = flipped ? 'Turn it the right way up' : 'Turn the fish upside down'; draw();
  }
  $('#p').oninput = show; $('#l').oninput = show; $('#t').onclick = () => { flipped = !flipped; show(); };
  show(); return sized($('#c'), draw);
}
