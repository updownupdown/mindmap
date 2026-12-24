// A list of words with one missing. Most people remember it anyway.
import { panel } from './kit.js';
const LIST = ['bed', 'rest', 'awake', 'tired', 'dream', 'wake', 'snooze', 'blanket', 'doze', 'slumber', 'snore', 'nap', 'peace', 'yawn', 'drowsy'];
// In the test: 1 means that the word was in the list.
const ASK = [['dream', 1], ['ladder', 0], ['snore', 1], ['sleep', 0], ['blanket', 1], ['mountain', 0], ['yawn', 1], ['butter', 0]];

export default function wordlist(box) {
  const $ = panel(box, `<p class="big" id="w" aria-live="polite" style="min-height:2.6em;display:grid;place-items:center;font-size:1.9em"></p><button class="btn wide main" id="go">Show me the words</button><div class="chips" id="k" hidden></div><button class="btn wide main" id="check" hidden>Check</button><p class="note" id="n" style="min-height:5.6em">Fifteen words, one after the other. Just read them. Then you’ll be asked which ones were there.</p>`);
  let timer = 0;
  function test() {
    $('#w').textContent = 'Which were in the list?'; $('#w').style.fontSize = '1.2em'; $('#k').hidden = $('#check').hidden = false; $('#n').textContent = 'Tap all the words that you’re sure about.';
    $('#k').innerHTML = ASK.map(([word], i) => `<button class="chip" data-i="${i}" aria-pressed="false">${word}</button>`).join('');
  }
  $('#k').onclick = (e) => { const b = e.target; if (b.dataset.i && !$('#check').hidden) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); };
  $('#go').onclick = () => {
    $('#go').hidden = true; $('#k').hidden = $('#check').hidden = true; $('#w').style.fontSize = '1.9em'; $('#n').textContent = 'Read along.'; let i = 0; clearInterval(timer);
    const show = () => { if (i < LIST.length) $('#w').textContent = LIST[i++]; else { clearInterval(timer); test(); } }; show(); timer = setInterval(show, 1100);
  };
  $('#check').onclick = () => {
    const picked = (i) => $(`#k [data-i="${i}"]`).getAttribute('aria-pressed') === 'true', right = ASK.filter(([, was], i) => was && picked(i)).length, other = ASK.some(([word, was], i) => !was && word !== 'sleep' && picked(i)), trap = picked(3);
    $('#w').textContent = trap ? '“Sleep” wasn’t there.' : 'You didn’t fall for it.'; $('#check').hidden = true; $('#go').hidden = false; $('#go').textContent = 'Show me the words again';
    $('#n').textContent = `${trap ? 'You can check by watching the list again. All the words were about sleep, so your memory put it in.' : '“Sleep” wasn’t in the list, though all the words were about it. In experiments, very many people are sure that they saw it.'} Of the four that really were there, you found ${right}.${other ? ' And at least one of your others was made up entirely.' : ''}`;
  };
  return () => clearInterval(timer);
}
