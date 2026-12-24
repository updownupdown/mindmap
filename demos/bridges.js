// The seven bridges of Königsberg. Cross each of them once.
import { panel, pen, sized } from './kit.js';
// Places: 0 north bank, 1 island, 2 south bank, 3 the east. Bridges: two places, and a line on a 320 by 230 map.
const PLACE = [[150, 26], [104, 115], [150, 206], [262, 115]];
const BRIDGES = [[0, 1, 78, 46, 78, 88], [0, 1, 130, 46, 130, 88], [1, 2, 78, 142, 78, 184], [1, 2, 130, 142, 130, 184], [1, 3, 160, 115, 204, 115], [0, 3, 246, 46, 246, 80], [2, 3, 246, 150, 246, 184]];

export default function bridges(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:auto;aspect-ratio:320/230" role="img" aria-label="A town on two river banks, an island and a spit of land, joined by seven bridges"></canvas>
    <p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:4.2em"></p>
    <button class="btn wide main" id="again">Start again</button><button class="btn wide" id="more">Build an eighth bridge</button>`);
  let used, here, extra = false;
  const all = () => (extra ? [...BRIDGES, [0, 2, 26, 46, 26, 184]] : BRIDGES), open = () => all().map((b, i) => i).filter((i) => !used.includes(i) && all()[i].slice(0, 2).includes(here));
  function show() {
    const left = all().length - used.length; $('#b').innerHTML = here === null ? '<b>Tap the place where you want to start.</b>' : `<b>${used.length} crossed</b> <span>${left} to go</span>`;
    $('#n').textContent = here === null ? 'Then tap a bridge next to you to cross it. You can’t use a bridge twice.' : !left ? 'You did it! With the eighth bridge, only two places have an odd number of bridges: one to start from, and one to end at.' : !open().length ? `Stuck. There’s no bridge left here, and ${left === 1 ? 'one hasn’t' : `${left} haven’t`} been crossed.` : 'Tap a bridge next to you.';
    $('#more').textContent = extra ? 'Take the eighth bridge away' : 'Build an eighth bridge'; draw();
  }
  function draw() {
    const [g, w] = pen($('#c')), k = w / 320; g.scale(k, k); g.fillStyle = '#28506B'; g.beginPath(); g.roundRect(0, 0, 320, 230, 12); g.fill(); g.fillStyle = '#5C7F56';
    [[0, 0, 320, 48], [54, 86, 108, 58], [0, 182, 320, 48]].forEach((r) => { g.beginPath(); g.roundRect(...r, r[0] ? 20 : 12); g.fill(); }); g.beginPath(); g.roundRect(202, 78, 130, 74, 20); g.fill(); g.fillStyle = '#121517'; g.fillRect(320, 0, 20, 230);
    all().forEach(([, , x1, y1, x2, y2], i) => { const gone = used.includes(i); g.strokeStyle = gone ? 'rgba(255,255,255,.22)' : here !== null && open().includes(i) ? color : '#E8E1CF'; g.lineWidth = gone ? 5 : 11; g.setLineDash(gone ? [3, 6] : []); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); });
    g.setLineDash([]); PLACE.forEach(([x, y], i) => { g.fillStyle = here === i ? ink : 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x, y, here === i ? 11 : 7, 0, 7); g.fill(); });
  }
  const reset = () => { used = []; here = null; show(); };
  $('#c').onclick = (e) => {
    const r = $('#c').getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 320, y = ((e.clientY - r.top) / r.height) * 230;
    if (here === null) { here = PLACE.map(([a, b], i) => [Math.hypot(a - x, b - y), i]).sort((a, b) => a[0] - b[0])[0][1]; show(); return; }
    const near = open().map((i) => { const [, , x1, y1, x2, y2] = all()[i]; return [Math.hypot((x1 + x2) / 2 - x, (y1 + y2) / 2 - y), i]; }).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 34) { used.push(near[1]); const [a, b] = all()[near[1]]; here = here === a ? b : a; show(); }
  };
  $('#again').onclick = reset; $('#more').onclick = () => { extra = !extra; reset(); }; reset(); return sized($('#c'), draw);
}
