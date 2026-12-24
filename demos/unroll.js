// Unrolling a charred scroll on a computer: find the spiral, flatten it, look for ink.
import { panel, pen, sized, dice } from './kit.js';
const WORD = 'ΠΟΡΦΥΡΑϹ', TURNS = 5.5, N = 700;

export default function unroll(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:290px" role="img" aria-label="A slice through a rolled-up scroll that is flattened into a strip with letters"></canvas><label class="slide"><span>Unroll it</span><input type="range" id="s" min="0" max="100" value="0" aria-label="How far the scroll is unrolled"></label><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  const r = dice(3), rough = Array.from({ length: 40 }, () => r() - 0.5), crack = Array.from({ length: 60 }, () => [r(), r(), r()]);
  // Where along the sheet there is ink: one stretch for each letter.
  const inked = (t) => { const k = t * WORD.length, f = k % 1; return f > 0.28 && f < 0.72; };
  function draw() {
    const open = $('#s').value / 100, [g, w, h] = pen($('#c')), flat = w - 28, line = 168, left = 1 - open, R = 70 * Math.sqrt(left); g.lineCap = 'butt';
    // The outer end lies flat on the table, and the rest is still rolled up at the end of it.
    const cx = 14 + open * flat + (1 - open) * (w / 2 - 14), cy = line - R * 0.92, start = 14 + open * flat;
    const point = (t) => { if (open > 0 && t <= open) return [14 + t * flat, line]; const u = (1 - t) / left, a = Math.PI / 2 - (1 - u) * TURNS * Math.sqrt(left) * 2 * Math.PI, bend = rough[Math.floor(Math.abs(a) * 1.3) % 40] * 3, q = 5 + u * (R - 5) + (u > 0.93 ? 0 : bend); return [cx + Math.cos(a) * q * 1.08, cy + Math.sin(a) * q * 0.92]; };
    if (open > 0 && open < 1) { g.strokeStyle = '#8C7A66'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(start, line); g.lineTo(cx, line); g.stroke(); }
    for (let i = 0; i < N; i++) { const t = i / N, t2 = Math.min(1, (i + 1.4) / N); if (t <= open && t2 > open && open > 0) continue; const [x, y] = point(t), [x2, y2] = point(t2), on = inked(t) && t < open; g.strokeStyle = on ? ink : '#8C7A66'; g.globalAlpha = on ? 1 : 0.8; g.lineWidth = on ? 4.5 : 2.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); }
    g.globalAlpha = 1; const top = 206, seen = open; g.fillStyle = '#2A221B'; g.fillRect(14, top, flat, 74); g.save(); g.beginPath(); g.rect(14, top, flat * seen, 74); g.clip(); g.fillStyle = '#4A3C2F'; g.fillRect(14, top, flat, 74);
    g.fillStyle = ink; g.textAlign = 'center'; g.font = `${Math.min(40, flat / 8.2)}px Georgia, serif`; [...WORD].forEach((c, i) => g.fillText(c, 14 + ((i + 0.5) * flat) / WORD.length, top + 50));
    g.strokeStyle = 'rgba(20,14,10,.55)'; g.lineWidth = 1.2; crack.forEach(([a, b, c]) => { g.beginPath(); g.moveTo(14 + a * flat, top + b * 74); g.lineTo(14 + a * flat + (c - 0.5) * 26, top + b * 74 + 7); g.stroke(); }); g.restore();
    g.fillStyle = '#A9AFB3'; g.font = '12px sans-serif'; g.textAlign = 'left'; g.fillText('A slice through the scroll', 14, 14); g.fillText('The sheet, seen from above', 14, top - 8);
    $('#n').textContent = open < 0.03 ? 'In the scan, the scroll is a black lump. The first job is to follow a single sheet through all its windings.' : seen < 0.95 ? 'The sheet’s being flattened. Only now can you look for ink. The coloured spots are where it is.' : 'Porphyras, “purple”. It was the first word that anybody read inside a closed scroll from Herculaneum. (This is a drawing, not the real scan.)';
  }
  $('#s').oninput = draw; draw(); return sized($('#c'), draw);
}
