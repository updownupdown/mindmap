// Fifty voters, five districts, and three ways to draw the lines.
import { panel, pen, sized } from './kit.js';
const ACROSS = 5, DOWN = 10, TINT = ['#6FA8E8', '#F08A5B'], NAMES = ['Blue', 'Orange'];
// Which district each house belongs to, row by row. The first two columns vote orange.
const MAPS = [
  ['Down the columns', '01234'.repeat(10), 'Orange has 40% of the votes and 2 of the 5 seats. That’s fair, although not one voter here has a real choice: every seat is safe.'],
  ['Across', '00000000001111111111222222222233333333334444444444', 'Every district is a small copy of the whole town, so blue wins them all. 40% of the voters get nothing.'],
  ['With great care', '00000011100112201222012421144231422344443333433334', 'Two districts are packed full of blue voters, who win there by a mile. In the other three, orange has just enough. The minority wins.'],
];
const orange = (i) => i % ACROSS < 2;

export default function districts(box) {
  const $ = panel(box, `<div class="chips" id="k">${MAPS.map(([name], i) => `<button class="chip" data-i="${i}" aria-pressed="false">${name}</button>`).join('')}</div>
    <canvas id="c" style="width:100%;height:330px" role="img" aria-label="Fifty houses in blue and orange, with lines around five districts"></canvas>
    <p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:5.6em"></p>`);
  let map = 0;
  function seats() {
    const votes = Array.from({ length: 5 }, () => [0, 0]);
    [...MAPS[map][1]].forEach((d, i) => votes[d][orange(i) ? 1 : 0]++);
    return votes.map(([blue, other]) => (other > blue ? 1 : 0));
  }
  function draw() {
    const [g, w, h] = pen($('#c')), size = Math.min(w / ACROSS, (h - 8) / DOWN), left = (w - size * ACROSS) / 2, lines = MAPS[map][1], won = seats();
    for (let i = 0; i < 50; i++) {
      const x = left + (i % ACROSS) * size, y = 4 + Math.floor(i / ACROSS) * size;
      g.globalAlpha = 0.2; g.fillStyle = TINT[won[lines[i]]]; g.fillRect(x, y, size, size); g.globalAlpha = 1;
      g.fillStyle = TINT[orange(i) ? 1 : 0]; g.beginPath(); g.arc(x + size / 2, y + size / 2, size * 0.24, 0, 7); g.fill();
      g.strokeStyle = '#F3F1EC'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
      if (i % ACROSS === 0 || lines[i - 1] !== lines[i]) { g.moveTo(x, y); g.lineTo(x, y + size); }
      if (i < ACROSS || lines[i - ACROSS] !== lines[i]) { g.moveTo(x, y); g.lineTo(x + size, y); }
      if (i % ACROSS === ACROSS - 1) { g.moveTo(x + size, y); g.lineTo(x + size, y + size); }
      if (i >= 45) { g.moveTo(x, y + size); g.lineTo(x + size, y + size); }
      g.stroke();
    }
  }
  function show() {
    const other = seats().reduce((a, b) => a + b, 0), winner = other > 2 ? 1 : 0;
    $('#b').innerHTML = `<b>${NAMES[winner]} wins</b> <span>${5 - other} blue seats, ${other} orange</span>`; $('#n').textContent = MAPS[map][2];
    $('#k').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === map)); draw();
  }
  $('#k').onclick = (e) => { if (e.target.dataset.i) { map = Number(e.target.dataset.i); show(); } };
  show(); return sized($('#c'), draw);
}
