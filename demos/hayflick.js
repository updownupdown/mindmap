// The Hayflick limit: a cell that divides, losing a little off the end of its chromosomes each time.
import { panel } from './kit.js';
export default function hayflick(box, { color, ink }) {
  const MAX = 50, FULL = 100;
  const $ = panel(box, `
    <svg viewBox="0 0 320 96" role="img" aria-label="A chromosome with protective tips that shorten with each division">
      <rect x="0" y="30" width="320" height="26" rx="13" fill="#1D2125"/><rect id="core" x="106" y="30" width="108" height="26" fill="#5C6470"/>
      <rect id="l" y="30" height="26" rx="13" fill="${ink}"/><rect id="r" y="30" height="26" rx="13" fill="${ink}"/>
      <text x="160" y="80" text-anchor="middle" font-size="14" fill="#F3F1EC">the genes</text><text x="4" y="18" font-size="14" fill="#F3F1EC">cap</text><text x="316" y="18" text-anchor="end" font-size="14" fill="#F3F1EC">cap</text>
    </svg>
    <p class="big"><b id="n"></b> <span id="s"></span></p>
    <button class="btn wide" id="one">Divide</button>
    <div class="chips"><button class="chip" id="ten">Divide 10 times</button><button class="chip" id="enz" aria-pressed="false">Add telomerase</button><button class="chip" id="again">Start again</button></div>`);
  let n = 0, cap = FULL, enz = false;
  function show() {
    const done = cap <= 0, w = Math.max(0, cap);
    $('#l').setAttribute('x', 106 - w); $('#l').setAttribute('width', w + (w ? 6 : 0)); $('#r').setAttribute('x', 214 - (w ? 6 : 0)); $('#r').setAttribute('width', w + (w ? 6 : 0));
    $('#core').setAttribute('fill', done ? color : '#5C6470');
    $('#n').textContent = `${n} division${n === 1 ? '' : 's'}`;
    $('#s').textContent = done ? 'The caps have run out. The cell stays alive, but it won’t divide again.' : enz ? 'The enzyme rebuilds the caps every time. This could go on forever.' : n ? 'The caps are a little shorter each time.' : 'A young cell, with long caps.';
    $('#one').disabled = $('#ten').disabled = done; $('#enz').setAttribute('aria-pressed', String(enz));
  }
  const go = (k) => { for (; k && cap > 0; k--) { n++; if (enz) cap = Math.min(FULL, cap + 6); else cap -= FULL / MAX; if (cap < 0.01) cap = 0; } show(); };
  $('#one').onclick = () => go(1); $('#ten').onclick = () => go(10); $('#enz').onclick = () => { enz = !enz; if (enz && cap <= 0) cap = 2; show(); }; $('#again').onclick = () => { n = 0; cap = FULL; enz = false; show(); };
  show();
}
