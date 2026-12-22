// Garden-path sentences, one word at a time.
import { panel } from './kit.js';
const S = [
  ['The horse raced past the barn fell.', 'The horse <b>that was</b> raced past the barn fell.', 'You took “raced” for what the horse did. It was done to the horse, by a rider.'],
  ['The old man the boat.', '<b>Old people</b> man the boat.', '“The old” are the people, and “man” is what they do.'],
  ['The complex houses married and single soldiers and their families.', 'The <b>building</b> houses married and single soldiers.', '“Complex” is the thing, and “houses” is what it does.'],
  ['Fat people eat accumulates.', '<b>The</b> fat <b>that</b> people eat accumulates.', 'It isn’t about fat people. It’s about fat.'],
];
export default function gardenpath(box, { color }) {
  const $ = panel(box, `
    <p id="s" style="min-height:4.2em;font-size:23px;line-height:1.4;margin:0" aria-live="polite"></p>
    <button class="btn wide main" id="go"></button><p class="note" id="n" style="min-height:2.8em"></p>`);
  let k = 0, i = 1;
  function show() {
    const w = S[k][0].split(' '), done = i >= w.length;
    $('#s').innerHTML = i > w.length ? S[k][1].replace(/<b>/g, `<b style="color:${color}">`) : w.slice(0, i).join(' ');
    $('#go').textContent = !done ? 'Next word' : i === w.length ? 'What does it mean?' : 'Another one';
    $('#n').textContent = i > w.length ? S[k][2] : done ? 'It’s correct as it stands. Read it again.' : 'Read each word before you tap.';
  }
  $('#go').onclick = () => { if (i > S[k][0].split(' ').length) { k = (k + 1) % S.length; i = 1; } else i++; show(); };
  show();
}
