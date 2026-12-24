// Remembers how far down a pearl someone was, and takes them back there.
// A place is [which part of the text was at the top, how far through that part], so it holds when the text size or the screen changes.
import * as store from './store.js';
import { $ } from './ui.js';

const EDGE = 90; // the line, this far down the page, that counts as where someone is reading
const visits = new Map(); // where each entry in the browser's history was left, for the Back button

/** Call once the text and the footer are in the page. Returns a function that ends it. */
export function keepPlace(page, text, footer, id) {
  const visit = history.state?.n, parts = () => [...text.children, footer];
  let moving = false, timer = 0, note = null;

  const now = () => {
    const y = page.getBoundingClientRect().top + EDGE, all = parts(); let i = 0;
    all.forEach((el, k) => { if (el.getBoundingClientRect().top <= y) i = k; });
    const b = all[i].getBoundingClientRect();
    return [i, b.height ? Math.min(1, Math.max(0, (y - b.top) / b.height)) : 0];
  };
  const save = () => {
    clearTimeout(timer); timer = 0;
    if (moving || !footer.isConnected) return;
    const at = now(), end = footer.getBoundingClientRect().top < page.getBoundingClientRect().bottom - 60;
    if (visit !== undefined) visits.set(visit, at);
    store.setPlace(id, end || at[0] < 2 ? null : at); // the two opening paragraphs don't count as having started
  };
  const onScroll = () => { if (!timer) timer = setTimeout(save, 400); };
  const onHide = () => { if (document.hidden) save(); };

  let settle = null;
  const goTo = ([i, f]) => {
    const el = parts()[i]; if (!el) return;
    const put = () => { const b = el.getBoundingClientRect(); page.scrollTop += b.top + f * b.height - page.getBoundingClientRect().top - EDGE; };
    // Things to try and pictures arrive a moment later and push the text down, so hold the place until the person moves.
    const ro = new ResizeObserver(put), hands = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const done = () => { ro.disconnect(); clearTimeout(limit); hands.forEach((h) => removeEventListener(h, done, true)); moving = false; settle = null; };
    const limit = setTimeout(done, 3000);
    moving = true; settle = done; put(); ro.observe(text);
    hands.forEach((h) => addEventListener(h, done, { capture: true, passive: true }));
  };

  const back = visits.get(visit), left = store.place(id);
  if (back) goTo(back);
  else if (left) {
    goTo(left);
    note = document.createElement('div');
    note.className = 'resumed'; note.setAttribute('role', 'status');
    note.innerHTML = '<span>Where you left off</span><button>Start again</button>';
    $('button', note).onclick = () => { settle?.(); page.scrollTop = 0; note.remove(); page.focus({ preventScroll: true }); save(); };
    page.append(note);
    setTimeout(() => { if (!note.contains(document.activeElement)) note.remove(); }, 7000);
  }
  page.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onHide);
  return () => { settle?.(); save(); note?.remove(); page.removeEventListener('scroll', onScroll); document.removeEventListener('visibilitychange', onHide); };
}
