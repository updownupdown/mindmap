// A dropped ball and a beam of light, in a room that stands on Earth or flies through space.
import { panel, pen, loop } from './kit.js';

export default function tilt(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:270px" role="img" aria-label="A small room with a person who drops a ball"></canvas><div class="chips" id="k"><button class="chip" data-m="in" aria-pressed="true">From inside</button><button class="chip" data-m="earth" aria-pressed="false">On Earth</button><button class="chip" data-m="space" aria-pressed="false">In space</button></div>
    <button class="btn wide main" id="go">Drop the ball</button><p class="note" id="n" style="min-height:5.6em" aria-live="polite"></p>`);
  let mode = 'in', t = 9; const NOTES = { in: 'You’re in a closed room without windows. The ball falls to the floor, faster and faster. Where are you?', earth: 'You’re standing on Earth. The room’s at rest, and gravity pulls the ball down to the floor.', space: 'You’re in a rocket far from any planet. There’s no gravity. The ball just hangs there, and the floor rushes up to meet it.' };
  const tell = () => { $('#n').textContent = NOTES[mode]; $('#k').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mode)); }; tell();
  $('#k').onclick = (e) => { if (e.target.dataset.m) { mode = e.target.dataset.m; t = 0; tell(); } }; $('#go').onclick = () => { t = 0; };
  return loop($('#c'), (dt, now) => {
    t += dt; const [g, w, h] = pen($('#c')), land = 1.5, k = Math.min(1, t / land), fall = 78 * k * k, size = 128, lift = mode === 'space' ? fall : 0, x = w / 2 - size / 2, y = (mode === 'space' ? h - size - 26 : h - size - 34) - lift;
    g.fillStyle = mode === 'earth' ? '#3E6E93' : mode === 'space' ? '#090D16' : '#121820'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.save(); g.clip();
    if (mode === 'earth') { g.fillStyle = '#4F7F4B'; g.fillRect(0, h - 32, w, 32); }
    if (mode === 'space') { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect((i * 83.7) % w, (i * 47.3) % h, 1.6, 1.6); g.fillStyle = '#F3A14B'; g.beginPath(); g.moveTo(x + 40, y + size + 4); g.lineTo(w / 2, y + size + 26 + Math.sin(now * 40) * 5); g.lineTo(x + size - 40, y + size + 4); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([4, 5]); g.beginPath(); g.moveTo(0, h - size - 26 + 42); g.lineTo(w, h - size - 26 + 42); g.stroke(); g.setLineDash([]); }
    g.fillStyle = '#D9D3C4'; g.fillRect(x, y, size, size); g.strokeStyle = '#6B7378'; g.lineWidth = 6; g.strokeRect(x, y, size, size);
    g.fillStyle = '#39434A'; g.beginPath(); g.arc(x + 36, y + 38, 12, 0, 7); g.fill(); g.beginPath(); g.roundRect(x + 26, y + 52, 20, 40, 8); g.fill(); g.fillRect(x + 27, y + 88, 7, 36); g.fillRect(x + 38, y + 88, 7, 36); g.lineWidth = 6; g.lineCap = 'round'; g.strokeStyle = '#39434A'; g.beginPath(); g.moveTo(x + 42, y + 58); g.lineTo(x + 78, y + 48); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(x + 88, y + 42 + (t > 8 ? 0 : fall), 7, 0, 7); g.fill(); g.restore();
  });
}
