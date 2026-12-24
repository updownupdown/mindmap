// Four odd dice. You pick first, and the machine always has a better one.
import { panel } from './kit.js';
const DICE = [['Red', '#E0665A', [4, 4, 4, 4, 0, 0]], ['Blue', '#5E9BE0', [3, 3, 3, 3, 3, 3]], ['Green', '#5DB27B', [6, 6, 2, 2, 2, 2]], ['Gold', '#DDAA45', [5, 5, 5, 1, 1, 1]]];

export default function crookeddice(box) {
  const face = (i, small) => `<span style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:8px">${DICE[i][2].map((n) => `<span style="background:${DICE[i][1]};color:#15181B;border-radius:5px;padding:${small ? 1 : 4}px 0;font-weight:600">${n}</span>`).join('')}</span>`;
  const $ = panel(box, `<div id="k" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${DICE.map(([name], i) => `<button class="btn" data-i="${i}" aria-pressed="false" style="display:block;height:auto;padding:10px 6px;text-align:center;line-height:1.3;font-size:14px">${name}${face(i, true)}</button>`).join('')}</div>
    <p class="big" id="b" aria-live="polite" style="min-height:2.6em">Pick a die.</p><p class="note" id="n" style="min-height:4.2em">These are the six sides of each one. After you, the machine picks one of the other three.</p><button class="btn wide main" id="go" disabled>Roll 100 times</button>`);
  let mine = null;
  const rival = () => (mine + 3) % 4; // the one before yours in the circle beats it two times out of three
  const roll = (i) => DICE[i][2][Math.floor(Math.random() * 6)];
  $('#k').onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; mine = Number(b.dataset.i); $('#k').querySelectorAll('button').forEach((x, i) => { x.setAttribute('aria-pressed', i === mine); x.style.outline = i === mine ? '2px solid #F3F1EC' : i === rival() ? '2px dashed #A9AFB3' : 'none'; }); $('#b').innerHTML = `<b>${DICE[mine][0]} for you, ${DICE[rival()][0].toLowerCase()} for me.</b>`; $('#n').textContent = 'The higher number wins.'; $('#go').disabled = false; };
  $('#go').onclick = () => { let won = 0; for (let i = 0; i < 100; i++) if (roll(mine) > roll(rival())) won++; $('#b').innerHTML = `<b>You ${won}, me ${100 - won}.</b>`; $('#n').textContent = won > 50 ? 'You were very lucky. Try again.' : `Was ${DICE[mine][0].toLowerCase()} a bad choice? Take ${DICE[rival()][0].toLowerCase()} this time.`; };
}
