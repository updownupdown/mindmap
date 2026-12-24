// Two ice cream carts on a beach. Everyone walks to the nearer one.
import { panel, pen, sized } from './kit.js';
const TINT = ['#6FB4E8', '#F3B45B'], PEOPLE = 40;

export default function beach(box) {
  const $ = panel(box, `<canvas id="c" style="width:100%;height:150px" role="img" aria-label="A beach with two carts, and sunbathers coloured by the cart they walk to"></canvas>
    <label class="slide"><span>Your cart (blue): <b id="al"></b></span><input type="range" id="a" min="0" max="100" value="25"></label>
    <label class="slide"><span>The other cart: <b id="bl"></b></span><input type="range" id="b" min="0" max="100" value="75"></label>
    <button class="btn wide main" id="go">Let the other cart make a move</button>
    <p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  const place = () => [Number($('#a').value), Number($('#b').value)];
  /** The share of the beach, in per cent, that walks to the blue cart. */
  function share() { const [a, b] = place(); return a === b ? 50 : a < b ? (a + b) / 2 : 100 - (a + b) / 2; }
  /** How far the average sunbather has to walk, as a share of the beach. */
  function walk() { const [a, b] = place(); let sum = 0; for (let x = 0; x <= 100; x++) sum += Math.min(Math.abs(x - a), Math.abs(x - b)); return Math.round(sum / 101); }
  function draw() {
    const [g, w, h] = pen($('#c')), [a, b] = place(), at = (p) => 16 + (p / 100) * (w - 32);
    g.fillStyle = '#24475C'; g.beginPath(); g.roundRect(0, 0, w, h, 12); g.fill();
    g.fillStyle = '#D9C49A'; g.beginPath(); g.roundRect(0, 34, w, h - 34, [0, 0, 12, 12]); g.fill();
    for (let i = 0; i < PEOPLE; i++) {
      const p = ((i + 0.5) / PEOPLE) * 100, near = a === b ? i % 2 : Math.abs(p - a) < Math.abs(p - b) ? 0 : 1;
      g.fillStyle = near ? '#B26A12' : '#1F6EA5'; g.beginPath(); g.arc(at(p), 100 + ((i * 7) % 4) * 11, 4, 0, 7); g.fill();
    }
    [a, b].forEach((p, i) => { const x = at(p), y = 44 + (Math.abs(a - b) < 9 ? i * 22 : 8); g.fillStyle = TINT[i]; g.strokeStyle = '#15181B'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 13, y, 26, 18, 4); g.fill(); g.stroke(); });
  }
  function show(text) {
    const mine = Math.round(share());
    $('#al').textContent = `${mine}% of the customers`; $('#bl').textContent = `${100 - mine}%`;
    $('#n').textContent = `${text ?? ''} On average, people walk ${walk()}% of the length of the beach.`.trim(); draw();
  }
  $('#a').oninput = () => show(); $('#b').oninput = () => show();
  $('#go').onclick = () => {
    const [a, b] = place();
    if (Math.abs(a - 50) <= 1 && Math.abs(b - 50) <= 1) { show('It stays put. In the middle, there’s nothing left to gain.'); return; }
    $('#b').value = a > 50 ? a - 1 : a < 50 ? a + 1 : 50; // right beside you, on the side with more beach
    show('It parks right beside you, on the side with more people. Now it’s your turn.');
  };
  show(); return sized($('#c'), draw);
}
