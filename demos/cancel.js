// Try to cancel a subscription that would rather keep you.
import { panel } from './kit.js';
const STEPS = [
  ['Before you go', 'You’ll lose your 4,210 Loyalty Sparkles.', [['Keep my Sparkles', 0], ['No, I don’t like nice things', 1]], 'Shaming: the way out is worded so that you feel silly taking it.'],
  ['Are you sure you don’t want to stop not receiving our offers?', '', [['Yes', 0], ['No', 1]], 'A trick question: with that many negatives, you’re guessing.'],
  ['We’ve paused your cancellation', 'Someone special is waiting to talk to you about it.', [['Continue', 0], ['skip this step', 1, 'small']], 'Misdirection: the big bright button does what they want, and yours looks like fine print.'],
  ['One last thing!', 'To finish, please tell us why you’re leaving.', [['I’d like a discount', 0], ['I made a mistake', 0], ['Other', 1]], 'Obstruction: signing up was one step, and leaving is four.'],
];
export default function cancel(box) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite" style="min-height:3em"></p><p class="note" id="n" style="min-height:4.2em"></p><div id="k"></div>`);
  let step = -1, caught = 0;
  const button = (text, way, small) => (small ? `<button data-w="${way}" style="background:none;border:0;color:#7C858A;font:inherit;font-size:13px;padding:12px;width:100%">${text}</button>` : `<button class="btn wide ${way === 0 ? 'main' : ''}" data-w="${way}">${text}</button>`);
  function show() {
    if (step < 0) { $('#b').innerHTML = '<b>Sparkle Plus</b> <span>$9.99 a month, forever</span>'; $('#n').textContent = 'You signed up with one tap. Now try to get out.'; $('#k').innerHTML = button('Cancel my subscription', 1); return; }
    if (step === STEPS.length) { $('#b').innerHTML = '<b>You’re out</b>'; $('#n').textContent = `It took four screens, and ${caught ? `you were caught ${caught === 1 ? 'once' : `${caught} times`}` : 'you never slipped'}. Every one of these tricks has been used by a real company.`; $('#k').innerHTML = button('Sign up again', 2); return; }
    const [title, text, buttons] = STEPS[step];
    $('#b').innerHTML = `<b style="font-size:21px">${title}</b>`; $('#n').textContent = text; $('#k').innerHTML = buttons.map((b) => button(...b)).join('');
  }
  function reveal(ok) {
    $('#n').textContent = `${ok ? 'Well done.' : 'Caught! You’re still subscribed.'} ${STEPS[step][3]}`;
    $('#k').innerHTML = `<button class="btn wide main" data-w="${ok ? 3 : 4}">${ok ? 'Next' : 'Try that one again'}</button>`;
  }
  $('#k').onclick = (e) => {
    const way = e.target.dataset.w; if (way === undefined) return;
    if (way === '2') { step = -1; caught = 0; show(); } else if (way === '3') { step++; show(); } else if (way === '4') show();
    else if (step < 0) { step = 0; show(); } else { if (way === '0') caught++; reveal(way === '1'); }
  };
  show();
}
