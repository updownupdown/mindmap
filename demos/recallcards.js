// Four questions about the page itself. Say the answer first, then look.
import { panel } from './kit.js';
const CARDS = [['In the experiment from 2006, which group had forgotten less after a week?', 'The one that had read the text once and then written down what they remembered. The other group had read it twice.'],
  ['And which group did better after five minutes?', 'The one that had read it twice. That’s why it fools us.'],
  ['What does looking up the answer afterwards do?', 'It makes the effect stronger, and keeps you from learning your own mistakes.'],
  ['What did Francis Bacon recommend, and in which century?', 'Trying to recite a text from memory while you read it, in the 17th century.']];

export default function recallcards(box) {
  const $ = panel(box, `<p class="note" id="k"></p><p id="q" style="min-height:4.5em;font-size:1.15em"></p><p class="note" id="a" style="min-height:6em" aria-live="polite"></p><button class="btn wide main" id="show">Show the answer</button><div class="chips" id="how"><button class="chip" data-ok="1">I knew it</button><button class="chip" data-ok="0">I didn’t</button></div>`);
  let queue, seen;
  function next() {
    $('#a').textContent = ''; $('#how').style.visibility = 'hidden';
    if (!queue.length) { $('#k').textContent = 'Done'; $('#q').textContent = 'You’ve had them all.'; $('#a').textContent = `It took ${seen} tries for ${CARDS.length} questions. Come back tomorrow and see what’s left. That try will be harder, and worth more.`; $('#show').textContent = 'Start again'; return; }
    $('#k').textContent = `${queue.length} to go. Say the answer out loud before you look.`; $('#q').textContent = CARDS[queue[0]][0]; $('#show').textContent = 'Show the answer';
  }
  const start = () => { queue = CARDS.map((_, i) => i); seen = 0; next(); };
  $('#show').onclick = () => { if (!queue.length) return start(); $('#a').textContent = CARDS[queue[0]][1]; $('#how').style.visibility = 'visible'; };
  $('#how').onclick = (e) => { if (!e.target.dataset.ok) return; const i = queue.shift(); seen++; if (e.target.dataset.ok === '0') queue.push(i); next(); };
  start();
}
