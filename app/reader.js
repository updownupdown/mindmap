// Reads a Wikipedia article inside the app, pruned to its prose. Links to articles that are pearls
// take their category's colour and open the pearl; other links open the next article here.
import { INK, HUE, pearlFor } from './data.js';
import { article, credit, wikiUrl, titleOf } from './wiki.js';
import { $, ICON, esc } from './ui.js';
import { back } from './main.js';

export function showReader(page, s) {
  const title = titleOf(s), p = pearlFor(title); let gone = false;
  page.innerHTML = `<article class="plain reader" style="--c:${p ? HUE[p.a] : '#888'};--ink:${p ? INK[p.a] : '#F3F1EC'}"><button class="back" aria-label="Back">${ICON.back}</button><div class="progress"><i></i></div><div class="col">
    <p class="kind">Wikipedia</p><h1>${esc(title)}</h1><div class="text"><p class="wait">Fetching the article…</p></div></div></article>`;
  $('.back', page).onclick = () => back('#/');
  const bar = $('.progress i', page), text = $('.text', page);
  const onScroll = () => { const m = page.scrollHeight - page.clientHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, page.scrollTop / m) : 0})`; };
  page.addEventListener('scroll', onScroll, { passive: true });
  const open = () => article(title).then((a) => {
    if (gone) return;
    $('h1', page).textContent = a.title;
    text.innerHTML = `${a.lead}${a.sections.map((x) => `<details><summary>${esc(x.h)}</summary>${x.html}</details>`).join('')}
      <div class="acts"><a class="btn" href="${esc(wikiUrl(a.title))}" target="_blank" rel="noopener">${ICON.external}Open on Wikipedia</a></div><p class="wait">${credit(a.title)}</p>`;
    onScroll();
  }).catch(() => {
    if (gone) return;
    text.innerHTML = `<p class="wait">${navigator.onLine ? 'Wikipedia didn’t answer just now.' : 'You’re offline, and this article isn’t saved on this device yet.'}</p><div class="acts"><button class="btn" data-again>Try again</button><a class="btn" href="${esc(wikiUrl(title))}" target="_blank" rel="noopener">${ICON.external}Open on Wikipedia</a></div>`;
    $('[data-again]', text).onclick = () => { text.innerHTML = '<p class="wait">Fetching the article…</p>'; open(); };
  });
  open();
  return () => { gone = true; page.removeEventListener('scroll', onScroll); };
}
