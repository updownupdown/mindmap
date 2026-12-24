// Look at the dot, then jump to the clock.
import { panel, pen, loop } from './kit.js';

export default function stopclock(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:300px" role="img" aria-label="A dot at the top left and a clock with a ticking second hand at the bottom right"></canvas><p class="note">Look at the dot for a moment. Then jump to the clock with your eyes. Do it a few times. Now and then, the first second is a long one.</p>`);
  return loop($('#c'), () => {
    const [g, w, h] = pen($('#c')), r = 62, x = w - r - 14, y = h - r - 12, s = Math.floor(Date.now() / 1000) % 60, a = (s / 60) * 2 * Math.PI - Math.PI / 2;
    g.fillStyle = ink; g.beginPath(); g.arc(20, 20, 7, 0, 7); g.fill();
    g.fillStyle = '#F3F1EC'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#15181B'; g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const b = (i / 60) * 2 * Math.PI, k = i % 5 ? 0.92 : 0.84; g.lineWidth = i % 5 ? 1 : 2.5; g.beginPath(); g.moveTo(x + Math.cos(b) * r * k, y + Math.sin(b) * r * k); g.lineTo(x + Math.cos(b) * r * 0.96, y + Math.sin(b) * r * 0.96); g.stroke(); }
    g.strokeStyle = '#C8392F'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke(); g.fillStyle = '#C8392F'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill();
  });
}
