// Strangers offer you a share of ten dollars. Take it, or nobody gets anything.
import { panel } from './kit.js';
const OFFERS = [5, 3, 1, 4, 2];

export default function offers(box) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:4.2em"></p>
    <button class="btn wide main" id="yes">Take it</button><button class="btn wide" id="no">Turn it down</button>`);
  let round = 0, mine = 0, refused = [];
  function show() {
    if (round === OFFERS.length) {
      $('#b').innerHTML = `<b>$${mine}</b> <span>is what you take home. You could have had $15.</span>`;
      const paid = 15 - mine;
      $('#n').textContent = refused.length ? `You paid $${paid} to punish ${refused.length === 1 ? 'one stranger' : `${refused.length} strangers`} you’ll never meet. The smallest offer you accepted or refused says where fair ends for you.` : 'You took everything, just as the textbook says you should. Most people don’t.';
      $('#yes').textContent = 'Play again'; $('#no').hidden = true; return;
    }
    const you = OFFERS[round];
    $('#b').innerHTML = `<span>Stranger ${round + 1} of ${OFFERS.length} has $10</span> <b>$${you} for you, $${10 - you} for them</b>`;
    $('#n').textContent = 'If you turn it down, neither of you gets anything. You’ll never meet again.'; $('#yes').textContent = `Take the $${you}`; $('#no').hidden = false;
  }
  $('#yes').onclick = () => { if (round === OFFERS.length) { round = 0; mine = 0; refused = []; } else mine += OFFERS[round++]; show(); };
  $('#no').onclick = () => { refused.push(OFFERS[round++]); show(); };
  show();
}
