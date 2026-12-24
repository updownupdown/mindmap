// Bacteria that light up only when there are enough of them.
import { panel, pen, loop } from './kit.js';
const ENOUGH = 0.5;

export default function glow(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:240px" role="img" aria-label="Bacteria drifting in dark water, giving off a signal"></canvas>
    <p class="big" id="b" aria-live="polite"></p><p class="note">Every one of them leaks the same signal, all the time. The bar shows how strong the signal has become around them.</p>
    <button class="btn wide main" id="go">Let them double</button><button class="btn wide" id="out">Wash them out to sea</button>`);
  let cells = [], level = 0, light = 0, w = 300, h = 240;
  const cell = (x, y) => ({ x, y, a: Math.random() * 7, spin: Math.random() - 0.5 });
  const start = () => { cells = Array.from({ length: 5 }, () => cell(Math.random(), Math.random())); };
  const tell = () => { $('#b').innerHTML = `<b>${cells.length} bacteria</b> <span>${light > 0.5 ? 'and all of them glow' : 'in the dark'}</span>`; $('#go').disabled = cells.length >= 160; };
  $('#go').onclick = () => { cells = cells.flatMap((c) => [c, cell(Math.min(1, Math.max(0, c.x + (Math.random() - 0.5) * 0.2)), Math.min(1, Math.max(0, c.y + (Math.random() - 0.5) * 0.2)))]); tell(); };
  $('#out').onclick = () => { start(); tell(); }; start(); tell();
  return loop($('#c'), (dt, t) => {
    let g; [g, w, h] = pen($('#c')); level += (Math.min(1, cells.length / 120) - level) * Math.min(1, dt * 1.5);
    const before = light > 0.5; light += ((level > ENOUGH ? 1 : 0) - light) * Math.min(1, dt * 2); if (light > 0.5 !== before) tell();
    g.fillStyle = '#071019'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
    if (light > 0.02) { const m = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); m.addColorStop(0, `rgba(70,220,235,${0.34 * light})`); m.addColorStop(1, 'rgba(70,220,235,0)'); g.fillStyle = m; g.fillRect(0, 0, w, h); }
    for (const c of cells) {
      c.a += c.spin * dt; c.x += Math.cos(c.a) * dt * 0.02; c.y += Math.sin(c.a) * dt * 0.02; if (c.x < 0 || c.x > 1 || c.y < 0 || c.y > 1) c.a += Math.PI; c.x = Math.min(1, Math.max(0, c.x)); c.y = Math.min(1, Math.max(0, c.y));
      const x = 14 + c.x * (w - 28), y = 14 + c.y * (h - 44), pulse = (t * 0.6 + c.spin * 9) % 1;
      g.strokeStyle = `rgba(243,180,91,${0.45 * (1 - ((pulse + 1) % 1))})`; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 5 + ((pulse + 1) % 1) * 13, 0, 7); g.stroke();
      g.save(); g.translate(x, y); g.rotate(c.a); g.fillStyle = `rgb(${110 + 90 * light},${130 + 120 * light},${140 + 110 * light})`; g.beginPath(); g.roundRect(-6, -2.6, 12, 5.2, 2.6); g.fill(); g.restore();
    }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(14, h - 16, w - 28, 6); g.fillStyle = '#F3B45B'; g.fillRect(14, h - 16, (w - 28) * level, 6); g.fillStyle = '#F3F1EC'; g.fillRect(14 + (w - 28) * ENOUGH, h - 20, 2, 14);
  });
}
