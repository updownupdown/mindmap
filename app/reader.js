// Reads a Wikipedia article inside the app, pruned to its prose. Links to articles that are pearls
// take their category's colour and open the pearl; other links open the next article here.
import { D, INK, HUE, pearl, pearlFor } from './data.js';
import { aura } from './aura.js';
import { scene } from './pearl.js';
import * as store from './store.js';
import { article, credit, wikiUrl, titleOf } from './wiki.js';
import { $, ICON, esc } from './ui.js';
import { back } from './main.js';

export function showReader(page, s) {
  const title = titleOf(s), p = pearlFor(title) || pearl(store.last()) || D.pearls[0]; let gone = false;
  page.innerHTML = `<article class="pearl reader" style="--c:${HUE[p.a]};--ink:${INK[p.a]}"><div class="hero"><canvas aria-hidden="true"></canvas></div><button class="back" aria-label="Back">${ICON.back}</button><div class="progress"><i></i></div><div class="col">
    <header><p class="kind">${ICON.book}Wikipedia</p><h1>${esc(title)}</h1></header><div class="text"><p class="wait">Fetching the article…</p></div></div></article>`;
  $('.back', page).onclick = () => back('#/');
  const view = scene(page, p, [[$('.hero canvas', page), 1.9]]); // lit by its own pearl, or by the one that led here
  aura.set(p, store.has(p.id));
  const bar = $('.progress i', page), text = $('.text', page);
  const onScroll = () => { const m = page.scrollHeight - page.clientHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, page.scrollTop / m) : 0})`; };
  page.addEventListener('scroll', onScroll, { passive: true });
  const open = () => article(title).then((a) => {
    if (gone) return;
    $('h1', page).textContent = a.title;
    text.innerHTML = `${a.lead}${a.sections.map((x) => `<details><summary>${esc(x.h)}${ICON.next}</summary>${x.html}</details>`).join('')}
      <div class="acts"><a class="btn" href="${esc(wikiUrl(a.title))}" target="_blank" rel="noopener">${ICON.external}Open on Wikipedia</a></div><p class="wait">${credit(a.title)}</p>`;
    onScroll();
  }).catch(() => {
    if (gone) return;
    text.innerHTML = `<p class="wait">${navigator.onLine ? 'Wikipedia didn’t answer just now.' : 'You’re offline, and this article isn’t saved on this device yet.'}</p><div class="acts"><button class="btn" data-again>Try again</button><a class="btn" href="${esc(wikiUrl(title))}" target="_blank" rel="noopener">${ICON.external}Open on Wikipedia</a></div>`;
    $('[data-again]', text).onclick = () => { text.innerHTML = '<p class="wait">Fetching the article…</p>'; open(); };
  });
  open();
  return () => { gone = true; view.end(); page.removeEventListener('scroll', onScroll); };
}
