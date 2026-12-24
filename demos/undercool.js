// Very clean water, far below freezing, waiting for a reason.
import { panel, pen, loop } from './kit.js';

export default function undercool(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:250px" role="img" aria-label="A bottle of water with a thermometer"></canvas><p class="big" id="b" aria-live="polite"></p>
    <button class="btn wide main" id="tap">Tap the bottle</button><button class="btn wide" id="warm">Start with fresh water</button><p class="note" id="n" style="min-height:4.2em"></p>`);
  let temp, front, done;
  const reset = () => { temp = 12; front = 0; done = false; $('#n').textContent = 'The bottle’s in the freezer. The water in it is very clean, and nobody touches it.'; }; reset();
  $('#warm').onclick = reset;
  $('#tap').onclick = () => { if (front) return; if (temp < -1.5) { front = 0.001; $('#n').textContent = 'A few molecules happened to line up. That was all it needed.'; } else $('#n').textContent = 'Nothing happens. It isn’t cold enough yet.'; };
  return loop($('#c'), (dt, t) => {
    const [g, w, h] = pen($('#c')), x = w / 2 - 70, top = 58, tall = h - 74;
    if (!front) temp = Math.max(-9, temp - dt * 2.4); else if (front < 1) { front = Math.min(1, front + dt * 0.55); temp += (0 - temp) * Math.min(1, dt * 3); if (front === 1 && !done) { done = true; $('#n').textContent = 'It isn’t all ice. Freezing gives off heat, so the bottle has warmed itself up to 0 °C, and most of the water’s still liquid slush.'; } }
    $('#b').innerHTML = `<b>${temp > -0.05 && temp < 0.05 ? '0.0' : temp.toFixed(1).replace('-', '−')} °C</b> <span>${front ? (front < 1 ? 'freezing' : 'slush') : temp < 0 ? 'and still liquid' : 'liquid'}</span>`;
    g.save(); g.beginPath(); g.roundRect(x, top - 4, 92, tall + 4, 18); g.clip(); g.fillStyle = '#3F86B5'; g.fillRect(x, top + 12, 92, tall);
    if (front) { const r = front * (tall + 40), cy = top + 12; g.fillStyle = '#DCEBF3'; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI, k = r * (0.82 + 0.18 * Math.abs(Math.sin(i * 2.3))); g.lineTo(x + 46 + Math.cos(a) * k, cy + Math.sin(a) * k); } g.fill(); g.strokeStyle = 'rgba(120,165,190,.6)'; g.lineWidth = 1; for (let i = 1; i < 24; i += 2) { const a = (i / 24) * Math.PI; g.beginPath(); g.moveTo(x + 46, cy); g.lineTo(x + 46 + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85); g.stroke(); } }
    else { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, top + 12 + Math.sin(t * 2) * 0.6, 92, 3); }
    g.restore(); g.strokeStyle = 'rgba(225,238,245,.75)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, top - 4, 92, tall + 4, 18); g.stroke(); g.beginPath(); g.roundRect(x + 28, top - 34, 36, 32, 5); g.stroke(); g.fillStyle = '#C9D6DD'; g.beginPath(); g.roundRect(x + 24, top - 44, 44, 14, 4); g.fill();
    const tx = w / 2 + 66, scale = (v) => top + 10 + ((12 - v) / 24) * (tall - 30); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(tx, top, 10, tall - 10, 5); g.fill(); g.fillStyle = '#E0665A'; g.beginPath(); g.arc(tx + 5, h - 24, 11, 0, 7); g.fill(); g.fillRect(tx + 2, scale(temp), 6, h - 24 - scale(temp));
    g.fillStyle = '#C9CDD0'; g.font = '12px sans-serif'; g.textAlign = 'left'; [10, 0, -10].forEach((v) => { g.fillRect(tx + 14, scale(v), 6, 1); g.fillText(`${String(v).replace('-', '−')}°`, tx + 24, scale(v) + 4); });
  });
}
