// Which side of the Atlantic did it come from?
import { panel } from './kit.js';
const THINGS = [
  ['Tomatoes', 1, 'From South America and Mexico. In Italy, people looked at them with suspicion for a long time.'],
  ['Coffee', 0, 'From Ethiopia. Brazil only got it in the 1700s.'],
  ['Chillies', 1, 'From Mexico and South America. Before 1500, no curry in India was ever hot from chillies.'],
  ['Bananas', 0, 'From New Guinea and south-east Asia. The Spanish took them to the Caribbean.'],
  ['Potatoes', 1, 'From the Andes. Ireland had none until the late 1500s.'],
  ['Apples', 0, 'From the mountains of Kazakhstan. America’s apple pie is an immigrant.'],
  ['Vanilla', 1, 'From Mexico. Today, most of it grows on Madagascar.'],
  ['Sugar cane', 0, 'From New Guinea. Columbus brought it along on his second voyage.'],
  ['Sunflowers', 1, 'From North America. Van Gogh’s most famous flowers aren’t European at all.'],
  ['Oranges', 0, 'From China and its neighbours. Florida’s had them for some 450 years.'],
];
export default function oldnew(box) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite"></p><p class="note" id="n" style="min-height:4.2em"></p><div id="k"></div>`);
  let i = 0, right = 0, told = false;
  const button = (id, text, main) => `<button class="btn wide ${main ? 'main' : ''}" data-a="${id}">${text}</button>`;
  function show() {
    told = false;
    if (i === THINGS.length) { $('#b').innerHTML = `<b>${right} of ${THINGS.length}</b>`; $('#n').textContent = 'Until 1492, nobody on Earth had ever eaten from both lists.'; $('#k').innerHTML = button('again', 'Start again', true); return; }
    $('#b').innerHTML = `<span>${i + 1} of ${THINGS.length}</span> <b>${THINGS[i][0]}</b>`;
    $('#n').textContent = 'Where was this growing in 1491?';
    $('#k').innerHTML = button('1', 'In the Americas') + button('0', 'In Europe, Asia or Africa');
  }
  $('#k').onclick = (e) => {
    const a = e.target.dataset.a; if (!a) return;
    if (a === 'again') { i = 0; right = 0; show(); return; }
    if (a === 'next') { i++; show(); return; }
    if (told) return; told = true;
    const ok = Number(a) === THINGS[i][1]; right += ok;
    $('#n').textContent = `${ok ? 'Yes.' : 'No.'} ${THINGS[i][2]}`;
    $('#k').innerHTML = button('next', i === THINGS.length - 1 ? 'How did I do?' : 'Next', true);
  };
  show();
}
