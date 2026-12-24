// The dollar auction, against a bidder who hates losing as much as you do.
import { panel } from './kit.js';
export default function auction(box, { ink }) {
  const $ = panel(box, `
    <p class="big" style="text-align:center"><b id="top" style="font-size:44px"></b> <span id="lead"></span></p>
    <button class="btn wide main" id="bid"></button><button class="btn wide" id="quit"></button>
    <p class="note" id="n"></p>`);
  const $$ = (c) => `$${(c / 100).toFixed(2)}`; let me, it, over, limit;
  function start() { me = 0; it = 10; over = false; limit = 260 + Math.floor(Math.random() * 12) * 20; show('Someone opens at ten cents. A whole dollar for twenty would be a bargain.'); }
  function show(t) {
    $('#top').textContent = $$(Math.max(me, it)); $('#lead').textContent = over ? '' : it > me ? 'The other bidder is ahead.' : 'You’re ahead.'; $('#n').textContent = t;
    $('#bid').textContent = over ? 'Try again' : `Bid ${$$(it + 10)}`; $('#quit').hidden = over; $('#quit').textContent = me ? `Give up, and pay ${$$(me)}` : 'Walk away now';
  }
  $('#bid').onclick = () => {
    if (over) { start(); return; }
    me = it + 10;
    if (me >= limit) { over = true; show(`They’ve given up. You’ve won one dollar for ${$$(me)}. The seller made ${$$(me + it - 100)} from the two of you.`); return; }
    it = me + 10;
    show(it < 60 ? 'They’ve raised you. Stop now and you’ll lose what you bid.' : it < 100 ? 'Look at the seller. Your two bids already come to more than a dollar.' : it <= 120 ? 'The bidding has reached a dollar. Losing one or two dimes still beats losing all of it. Doesn’t it?' : it < 200 ? 'You’re both paying more than a dollar for a dollar, and stopping still costs more than one more bid.' : 'Every step so far made sense. How did you get here?');
  };
  $('#quit').onclick = () => { over = true; show(me ? `You pay ${$$(me)} for nothing. They pay ${$$(it)} for a dollar. ${me + it > 100 ? `The seller made ${$$(me + it - 100)}` : me + it < 100 ? `The seller lost ${$$(100 - me - it)}` : 'The seller broke even'}.` : 'You lose nothing at all. This was the only winning move, and it was only on offer at the start.'); };
  start();
}
