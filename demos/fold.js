// Fold a sheet in half, again and again, and see whether it keeps its shape.
import { panel, pen, sized } from './kit.js';
const SHEETS = [['A paper', Math.SQRT2], ['US Letter', 11 / 8.5], ['A square', 1], ['Golden', 1.618]];

export default function fold(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" role="img" aria-label="A sheet of paper, with the sizes you get by folding it drawn one inside the other"></canvas>
    <div class="chips" id="k">${SHEETS.map(([name], i) => `<button class="chip" data-i="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>
    <button class="btn wide main" id="go">Fold it in half</button>
    <p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let sheet = 0, folds = 0;
  /** The long and short side after a number of folds, starting from a short side of 1. */
  function size(n) { let long = SHEETS[sheet][1], short = 1; for (let i = 0; i < n; i++) { const half = long / 2; [long, short] = half > short ? [half, short] : [short, half]; } return [long, short]; }
  function draw() {
    const [g, w, h] = pen($('#c')), scale = Math.min((h - 12) / SHEETS[sheet][1], w * 0.42);
    for (let n = 0; n <= folds; n++) {
      const [long, short] = size(n), last = n === folds;
      g.fillStyle = last ? color : 'rgba(255,255,255,.05)'; g.strokeStyle = last ? ink : '#5B646B'; g.lineWidth = 1.5;
      g.beginPath(); g.rect(6, h - 6 - long * scale, short * scale, long * scale); g.fill(); g.stroke();
    }
    // The current sheet again, enlarged to full height, so that only its shape is left to compare.
    const [long, short] = size(folds), tall = Math.min(h - 40, (w * 0.46 * long) / short), x = w * 0.74;
    g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(x - (tall * short) / long / 2, 8, (tall * short) / long, tall);
    g.fillStyle = '#A9AFB3'; g.font = '13px Outfit, sans-serif'; g.textAlign = 'center'; g.fillText('its shape, enlarged', x, h - 10);
  }
  function show() {
    const [long, short] = size(folds), ratio = (long / short).toFixed(2);
    $('#n').textContent = `${folds ? `Folded ${folds === 1 ? 'once' : `${folds} times`}` : 'Not folded yet'}. The long side is ${ratio} times the short one. ${folds && !sheet ? 'The shape hasn’t changed at all.' : folds ? 'Watch the outline on the right: it keeps switching between two shapes.' : ''}`;
    $('#go').textContent = folds < 5 ? 'Fold it in half' : 'Unfold it';
    $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === sheet)); draw();
  }
  $('#go').onclick = () => { folds = folds < 5 ? folds + 1 : 0; show(); };
  $('#k').onclick = (e) => { const i = e.target.dataset.i; if (i) { sheet = Number(i); folds = 0; show(); } };
  show(); return sized($('#c'), draw);
}
