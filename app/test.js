// Test me: the guess questions from pearls that have been collected, up to ten at a time.
// Those never asked come first, then the ones that were missed, then the ones asked longest ago.
import { D, INK, HUE, cat, pearl } from './data.js';
import { glass } from './glass.js';
import { aura } from './aura.js';
import * as store from './store.js';
import { $, CAT, ICON, esc } from './ui.js';
import { guess, scene } from './pearl.js';
import { back } from './main.js';

const ROUND = 10;
let round = null; // { asks: [{ p, html }], n, picks: [index of the button chosen] }; kept, so that a look at a pearl doesn't end it
let reworded = null;
// data/questions.json holds questions that make sense away from their pearl: "question", ["question", "answer"], or null to leave it out.
const getReworded = () => (reworded ||= fetch('./data/questions.json').then((r) => (r.ok ? r.json() : {})).catch(() => { reworded = null; return {}; }));

async function ask(p) {
  const [html, words] = await Promise.all([fetch(`./pearls/${p.id}.html`).then((r) => (r.ok ? r.text() : '')).catch(() => ''), getReworded()]);
  const box = new DOMParser().parseFromString(html, 'text/html').querySelector('.guess'), own = words[p.id];
  if (!box || own === null) return null;
  const [q, a] = [own].flat();
  if (q) box.querySelector('p').innerHTML = q;
  if (a) box.querySelector('.reveal').innerHTML = a;
  box.querySelectorAll('[data-wiki], [data-pearl]').forEach((x) => x.replaceWith(...x.childNodes));
  return { p, html: box.innerHTML };
}
async function begin() {
  const turn = (id) => { const t = store.tested(id); return !t ? 0 : t[0] ? 2 : 1; }, luck = new Map(Object.keys(store.got()).map((id) => [id, Math.random()]));
  const line = [...luck.keys()].filter(pearl).sort((a, b) => turn(a) - turn(b) || (turn(a) === 2 ? store.tested(a)[1] - store.tested(b)[1] : 0) || luck.get(a) - luck.get(b)), asks = [];
  for (let i = 0; i < line.length && asks.length < ROUND; i += ROUND) asks.push(...(await Promise.all(line.slice(i, i + ROUND).map((id) => ask(pearl(id))))).filter(Boolean));
  return { asks: asks.slice(0, ROUND), n: 0, picks: [] };
}

export function showTest(page) {
  let gone = false, view = null;
  const shell = (p, inner) => {
    view?.end(); view = null;
    page.innerHTML = `<article class="pearl test" style="--c:${HUE[p.a]};--ink:${INK[p.a]}"><div class="hero"><canvas aria-hidden="true"></canvas></div><button class="back" aria-label="Back">${ICON.back}</button><div class="col">${inner}</div></article>`;
    page.scrollTop = 0; page.classList.remove('down');
    $('.back', page).onclick = () => back('#/list');
    view = scene(page, p, [[$('.hero canvas', page), 1.9]]);
    aura.set(p, true);
  };
  const some = () => pearl(store.last()) || D.pearls[0];
  const message = (text, act = '') => shell(some(), `<header><h1>Test me</h1></header><div class="text"><p>${text}</p></div>${act}`);

  const question = () => {
    const { asks, n, picks } = round, { p, html } = asks[n];
    shell(p, `<header><p class="kind">${CAT[p.a]}${esc(cat(p.a).name)}<span class="turn">${n + 1} of ${asks.length}</span></p><h1>${esc(p.t)}</h1></header>
      <div class="text"><div class="guess">${html}</div></div>
      <div class="acts" hidden><button class="btn main" data-next>${n + 1 < asks.length ? 'Next' : 'Finish'}</button><a class="btn" href="#/p/${p.id}">Read it again</a></div>`);
    const box = $('.guess', page), all = [...box.querySelectorAll('button')], after = () => { $('.acts', page).hidden = false; };
    guess(box);
    if (picks[n] !== undefined) { all[picks[n]].click(); after(); }
    else box.addEventListener('guessed', (e) => { picks[n] = all.indexOf(e.detail.button); store.setTested(p.id, e.detail.right); after(); $('.acts', page).scrollIntoView({ block: 'nearest' }); });
    $('[data-next]', page).onclick = () => { round.n++; draw(); page.focus({ preventScroll: true }); };
  };
  const finish = () => {
    const { asks, picks } = round, missed = asks.filter(({ html }, i) => { const t = document.createElement('div'); t.innerHTML = html; return !('right' in t.querySelectorAll('button')[picks[i]].dataset); }).map((a) => a.p), right = asks.length - missed.length;
    shell(asks.at(-1).p, `<header><h1>${missed.length ? `You remembered ${right} of ${asks.length}` : asks.length > 1 ? `You remembered all ${asks.length}` : 'You remembered it'}</h1></header>
      <div class="acts"><button class="btn main" data-again>Test me again</button><a class="btn" href="#/list">Back to the list</a></div>
      ${missed.length ? '<h2 class="missed">Worth another read</h2><ul class="near"></ul>' : ''}`);
    if (missed.length) {
      $('.near', page).innerHTML = missed.map((q) => `<li><a class="row" href="#/p/${q.id}"><canvas width="88" height="88" aria-hidden="true"></canvas><span><b>${esc(q.t)}</b><span>${esc(q.h)}</span></span></a></li>`).join('');
      page.querySelectorAll('.near canvas').forEach((cv, i) => glass.piece(cv, missed[i]));
    }
    $('[data-again]', page).onclick = () => { round = null; draw(); page.focus({ preventScroll: true }); };
  };
  const draw = () => {
    if (round && round.n >= round.asks.length) { finish(); return; }
    if (round) { question(); return; }
    if (!store.count()) { message('Collect a pearl or two first, and their questions will turn up here.', '<div class="acts"><a class="btn" href="#/">Find a pearl</a></div>'); return; }
    message('Finding your questions…');
    begin().then((r) => {
      if (gone) return;
      if (r.asks.length) { round = r; question(); } else message(navigator.onLine ? 'The pearls you’ve collected so far don’t have a question.' : 'You’re offline, and those questions aren’t saved on this device yet.');
    });
  };
  // A finished round, or one whose pearls are no longer collected, isn't taken up again when the page is opened anew.
  if (round && (!round.asks.every(({ p }) => store.has(p.id)) || (round.n >= round.asks.length && !round.kept))) round = null;
  draw();
  return () => { gone = true; view?.end(); if (round) round.kept = round.n >= round.asks.length && location.hash.startsWith('#/p/'); };
}
