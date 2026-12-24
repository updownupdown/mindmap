// Drop needles on a striped floor and count your way to pi.
import { panel, pen, sized } from './kit.js';

export default function needles(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:240px" role="img" aria-label="Needles scattered over a floor of parallel boards"></canvas><p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:2.8em"></p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><button class="btn main" data-n="10">10</button><button class="btn" data-n="1000">1,000</button><button class="btn" data-n="100000">100,000</button></div>`);
  let dropped = 0, hits = 0, shown = [];
  function draw() {
    const [g, w, h] = pen($('#c')), gap = h / 5; g.fillStyle = '#4A3A2C'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill(); g.strokeStyle = '#1E1712'; g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * gap); g.lineTo(w, i * gap); g.stroke(); }
    g.lineCap = 'round'; for (const [x, y, a, hit] of shown) { const dx = (Math.cos(a) * gap) / 2, dy = (Math.sin(a) * gap) / 2, cx = gap / 2 + x * (w - gap), cy = y * gap; g.strokeStyle = hit ? ink : 'rgba(230,225,214,.55)'; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.lineTo(cx + dx, cy + dy); g.stroke(); }
  }
  const show = () => { $('#b').innerHTML = dropped ? `<b>${hits ? ((2 * dropped) / hits).toFixed(4) : '…'}</b> <span>so far. Pi is 3.1416.</span>` : '<b>No needles yet</b>'; $('#n').textContent = dropped ? `${hits.toLocaleString('en-CA')} of ${dropped.toLocaleString('en-CA')} needles touch a line. Twice the needles, divided by the hits, gives the number above.` : 'Drop 10, 1,000 or 100,000. Each needle is just as long as the boards are wide.'; draw(); };
  box.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { for (let i = 0; i < b.dataset.n; i++) { const y = 0.5 + Math.random() * 4, a = Math.random() * Math.PI, reach = Math.sin(a) / 2, hit = Math.floor(y - reach) !== Math.floor(y + reach); dropped++; if (hit) hits++; if (b.dataset.n - i <= 160) { shown.push([Math.random(), y, a, hit]); if (shown.length > 160) shown.shift(); } } show(); }; });
  show(); return sized($('#c'), draw);
}
