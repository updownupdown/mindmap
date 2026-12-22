import { D, written } from './data.js';
import * as store from './store.js';
import { $, ICON, mark, toast } from './ui.js';
import { back, VERSION } from './main.js';

export function showAbout(page) {
  page.innerHTML = `<article class="plain"><button class="back" aria-label="Back">${ICON.back}</button><div class="col">
    ${mark(64)}<h1>Mindmap</h1>
    <p>Neat ideas from every corner, one pebble each. There are ${D.pearls.length} on the map, and ${written().length} are written so far.</p>
    <p>Glowing pebbles are ready to read. When you’ve read one, collect it, and it lights up for good.</p>
    <p>What you’ve collected is kept in this browser, on this device only.</p>
    <p><a class="btn" href="#/looks">Try other glass</a></p>
    <p><button class="btn" id="reset">Put out all the lights</button></p>
    <p class="wait">Articles come from Wikipedia, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Photos are credited where they appear. The typeface is Outfit.</p>
    <p class="wait">Version ${VERSION.startsWith('__') ? 'for testing' : VERSION}</p></div></article>`;
  $('.back', page).onclick = () => back('#/list');
  const b = $('#reset', page); let sure = false;
  b.onclick = () => { if (!store.count()) { toast('Nothing is lit yet.'); return; } if (!sure) { sure = true; b.textContent = `Un-collect ${store.count() === 1 ? 'your pearl' : `all ${store.count()} pearls`}? Tap again.`; return; } store.reset(); sure = false; b.textContent = 'Put out all the lights'; toast('All the lights are out.'); };
}
