// The whole of Earth's past, squeezed into one day.
import { panel, pen, sized } from './kit.js';
const AGE = 4540; // millions of years
const EVENTS = [
  [4540, 'Earth takes shape', 'Dust and rocks clump together.'],
  [4500, 'The Moon', 'Something as big as Mars crashes into the young Earth. The Moon forms out of the pieces.'],
  [3700, 'The first traces of life', 'Just single cells, in the water. It stays that way for most of the day.'],
  [2400, 'Oxygen in the air', 'Tiny green cells have been giving it off as waste.'],
  [1700, 'Complex cells', 'Cells with a nucleus, like yours.'],
  [575, 'The first animals', 'Soft, flat things on the sea floor. It’s already dark outside.'],
  [470, 'Plants on land', 'Until now, the land was bare rock.'],
  [230, 'Dinosaurs', 'They’ve got a bit less than an hour.'],
  [66, 'The asteroid', 'Twenty-one minutes to go.'],
  [0.3, 'People like us', 'Less than six seconds before midnight.'],
  [0.005, 'Writing', 'All of written history fits into the last tenth of a second.'],
];
const seconds = (ago) => (1 - ago / AGE) * 86400;
const two = (n) => String(n).padStart(2, '0');

export default function dayclock(box, { color }) {
  const $ = panel(box, `<canvas class="square" id="c" role="img" aria-label="A clock with 24 hours on it"></canvas>
    <p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:4.2em"></p>
    <button class="btn wide main" id="go">What came next?</button>`);
  let at = 0;
  function draw() {
    const [g, w, h] = pen($('#c')), r = Math.min(w, h) / 2 - 26, x = w / 2, y = h / 2;
    const angle = (s) => (s / 86400) * Math.PI * 2 - Math.PI / 2, now = angle(seconds(EVENTS[at][0]));
    g.lineWidth = 20; g.strokeStyle = '#262D32'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    if (at) { g.strokeStyle = color; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, now); g.stroke(); }
    g.fillStyle = '#A9AFB3'; g.font = '13px Outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 24; i++) {
      const a = angle(i * 3600);
      if (i % 6 === 0) g.fillText(i || '0/24', x + Math.cos(a) * (r - 26), y + Math.sin(a) * (r - 24));
    }
    EVENTS.slice(0, at + 1).forEach(([ago]) => { const a = angle(seconds(ago)); g.fillStyle = '#F3F1EC'; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 0, 7); g.fill(); });
    g.strokeStyle = '#F3F1EC'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(now) * (r - 42), y + Math.sin(now) * (r - 42)); g.stroke();
  }
  function show() {
    const [ago, name, text] = EVENTS[at], s = seconds(ago);
    const clock = `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}`, tail = ago < 1 ? `:${(s % 60).toFixed(1).padStart(4, '0')}` : '';
    $('#b').innerHTML = `<b>${clock}${tail}</b> <span>${name}</span>`;
    $('#n').textContent = text;
    $('#go').textContent = at === EVENTS.length - 1 ? 'Begin the day again' : 'What came next?';
    draw();
  }
  $('#go').onclick = () => { at = (at + 1) % EVENTS.length; show(); };
  show();
  return sized($('#c'), draw);
}
