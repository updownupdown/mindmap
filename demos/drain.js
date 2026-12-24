// Shut the gate at Gibraltar and watch the Mediterranean dry up. The profile is simplified.
import { panel, pen, sized } from './kit.js';
// Sea floor from west to east: share of the width, metres above sea level.
const FLOOR = [[0, -2600], [0.05, -900], [0.1, 250], [0.15, -1200], [0.24, -2750], [0.36, -2800], [0.44, -700], [0.5, -450], [0.56, -2300], [0.66, -3900], [0.8, -3000], [0.93, -1500], [1, 400]];
const GATE = 0.1;

export default function drain(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:220px" role="img" aria-label="A cut through the Mediterranean from Gibraltar to the east, with its water level"></canvas><label class="slide"><span>Since the gate closed: <b id="v"></b></span><input type="range" id="s" min="0" max="3000" step="50" value="0" aria-label="Years since the gate closed"></label><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  function draw() {
    const years = Number($('#s').value), level = -years * 1.2, [g, w, h] = pen($('#c')), X = (p) => p * w, Y = (m) => 46 - (m / 4300) * (h - 60);
    const floor = (x) => { let i = 1; while (i < FLOOR.length - 1 && FLOOR[i][0] < x) i++; const [a, u] = FLOOR[i - 1], [b, v] = FLOOR[i], t = (x - a) / (b - a), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
    g.fillStyle = '#0B1016'; g.fillRect(0, 0, w, h); g.fillStyle = '#2F6E9E'; g.fillRect(0, Y(0), X(GATE), h);
    for (let x = X(GATE); x < w; x++) { const f = floor(x / w); if (f < level) g.fillRect(x, Y(level), 1, Y(f) - Y(level)); }
    g.fillStyle = '#6F5B45'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, Y(floor(x / w))); g.lineTo(w, h); g.fill();
    // Salt settles where there is, or was, deep water.
    const thick = Math.max(0, years - 900) / 2100; g.fillStyle = '#F1ECE1'; for (let x = X(GATE); x < w; x += 2) { const f = floor(x / w); if (f < -2000) g.fillRect(x, Y(f), 2, 1 + 5 * thick); }
    g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(GATE), Y(0)); g.lineTo(w, Y(0)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#E8E6E0'; g.font = '12px sans-serif'; g.textAlign = 'left'; g.fillText('Atlantic', 3, 18); g.fillText('Gibraltar', X(0.1) + 2, 34); g.textAlign = 'center'; g.fillText('Sicily', X(0.485), 34); g.textAlign = 'right'; g.fillText('Cyprus', X(0.93), 34);
    $('#v').textContent = `${years.toLocaleString('en-CA')} years`;
    $('#n').textContent = !years ? 'The strait’s open. Water flows in from the Atlantic all the time, because the sun takes away more than the rivers bring.' : level > -500 ? `The level’s down by about ${Math.round(-level / 50) * 50} metres. What’s left is getting saltier.` : level > -2300 ? 'The sea has split in two at Sicily. The rivers now plunge down the old slopes and start cutting canyons.' : 'Only salty lakes are left, kilometres below the ocean outside. The white layer is salt.';
  }
  $('#s').oninput = draw; draw(); return sized($('#c'), draw);
}
