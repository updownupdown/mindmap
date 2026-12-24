// A crowd of 200 people, and how many of them a pill makes a difference to.
import { panel, pen, sized } from './kit.js';
const CROWD = 200, ACROSS = 20;

const SPARED = '#7FD6B0', ILL = '#E7685D';

export default function treated(box) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite"></p>
    <canvas id="c" style="width:100%;height:170px" role="img" aria-label="200 dots, one for each person"></canvas>
    <p class="note" id="n" style="min-height:4.2em"></p>
    <label class="slide"><span>Would fall ill without it: <b id="rl"></b></span><input type="range" id="r" min="1" max="50" value="4"></label>
    <label class="slide"><span>The pill cuts that by: <b id="cl"></b></span><input type="range" id="k" min="10" max="90" step="5" value="50"></label>`);
  let ill = 0, saved = 0;
  function draw() {
    const [g, w, h] = pen($('#c')), rows = CROWD / ACROSS, step = Math.min(w / ACROSS, h / rows), left = (w - step * ACROSS) / 2;
    for (let i = 0; i < CROWD; i++) {
      g.fillStyle = i < saved ? SPARED : i < ill ? ILL : '#3A4349';
      g.beginPath(); g.arc(left + (i % ACROSS + 0.5) * step, (Math.floor(i / ACROSS) + 0.5) * step, step * 0.34, 0, 7); g.fill();
    }
  }
  function show() {
    const risk = $('#r').value / 100, cut = $('#k').value / 100;
    ill = Math.round(CROWD * risk); saved = Math.round(ill * cut);
    $('#rl').textContent = `${$('#r').value} in 100`; $('#cl').textContent = `${$('#k').value}%`;
    $('#b').innerHTML = `<b>${Math.ceil(1 / (risk * cut) - 1e-9)}</b> <span>people take it for one to benefit</span>`;
    $('#n').textContent = `Of these ${CROWD} people, about ${saved} ${saved === 1 ? 'is' : 'are'} spared by the pill (green), and ${ill - saved} fall${ill - saved === 1 ? 's' : ''} ill anyway (red). The ${CROWD - ill} grey dots would have been fine without it.`;
    draw();
  }
  $('#r').oninput = show; $('#k').oninput = show; show();
  return sized($('#c'), draw);
}
