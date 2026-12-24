// Small shared pieces: escaping, icons, toasts.
import { prefs } from './prefs.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);

const P = (d) => `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const ICON = {
  back: P('<path d="M15 5l-7 7 7 7"/>'),
  next: P('<path d="M9 5l7 7-7 7"/>'),
  close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  search: P('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  external: P('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  list: P('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.1" fill="currentColor"/><circle cx="4.5" cy="12" r="1.1" fill="currentColor"/><circle cx="4.5" cy="18" r="1.1" fill="currentColor"/>'),
  whole: P('<rect x="4" y="3" width="6" height="18" rx="3"/><path d="M14 6h6M14 12h6M14 18h6"/>'),
  book: P('<path d="M12 6.5C10 5 7 4.500 4 5v13.500c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500V20"/>'),
  play: P('<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>'),
  stop: P('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
};
const cog = Array.from({ length: 8 }, (_, i) => [[-0.27, 6.9], [-0.17, 9.4], [0.17, 9.4], [0.27, 6.9]].map(([d, r]) => { const a = i * Math.PI / 4 + d; return `${(12 + r * Math.sin(a)).toFixed(2)} ${(12 - r * Math.cos(a)).toFixed(2)}`; }).join('L')).join('L');
ICON.gear = P(`<path d="M${cog}z"/><circle cx="12" cy="12" r="2.7"/>`);
ICON.pebbles = P('<circle cx="8" cy="8" r="4.3"/><circle cx="17.500" cy="7" r="2.700"/><circle cx="16.300" cy="16" r="4.300"/><circle cx="7" cy="17.700" r="2.700"/>');
/** An icon for each category. */
export const CAT = {
  B: P('<path d="M12 20S4.300 15.400 4.300 9.800A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 7.700 2.300C19.700 15.400 12 20 12 20z"/>'),
  D: P('<circle cx="12" cy="5" r="1.900"/><path d="M11 6.700L6 20M13 6.700L18 20M7.900 14.800c2.500 1.500 5.700 1.500 8.200 0"/>'),
  P: P('<circle cx="9" cy="8" r="3.200"/><path d="M3.300 19.500c0-3.500 2.400-5.700 5.700-5.700s5.700 2.200 5.700 5.700M15.800 5.600a2.700 2.700 0 0 1 0 5.200M17.300 14.200c2.200.6 3.500 2.600 3.500 5.300"/>'),
  F: P('<path d="M5 9.500h11.500V15a4.500 4.500 0 0 1-4.500 4.500H9.500A4.500 4.500 0 0 1 5 15zM16.500 11H18a2.300 2.300 0 0 1 0 4.600h-1.500M8.700 3.500c-1 1.200 1 2 0 3.200M12.800 3.500c-1 1.200 1 2 0 3.200"/>'),
  L: P('<path d="M6.500 17.300C3.500 9.500 9.500 4.300 19.700 4.500 20.300 14.800 14 20.500 6.500 17.300zM4.300 20.500c1.700-4.800 5-8.300 9.700-10.500"/>'),
  W: P('<path d="M6.500 5h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H12l-4.200 3.700V16H6.500a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8.500 9h7M8.500 12.200h4.200"/>'),
  T: P('<rect x="6.800" y="6.800" width="10.400" height="10.400" rx="2.200"/><path d="M10 3.500v3.300M14 3.500v3.300M10 17.200v3.300M14 17.200v3.300M3.500 10h3.300M3.500 14h3.300M17.200 10h3.300M17.200 14h3.300"/>'),
  N: P('<rect x="4.300" y="4.300" width="15.400" height="15.400" rx="3.800"/><g fill="currentColor" stroke="none"><circle cx="8.600" cy="8.600" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="15.400" cy="15.400" r="1.400"/></g>'),
  C: P('<circle cx="12" cy="12" r="5"/><path d="M7.300 14.400c-3 2-4.700 3.800-4.200 4.600.9 1.300 5.900-.9 11.200-4.900S22.100 6.300 21.200 5c-.6-.8-3 .1-6.200 1.900"/>'),
  A: P('<path d="M9.200 17.300V6.200l10-2v11"/><circle cx="6.700" cy="17.300" r="2.500"/><circle cx="16.700" cy="15.200" r="2.500"/>'),
  M: P('<path d="M2.500 12S6 5.700 12 5.700 21.500 12 21.500 12 18 18.300 12 18.300 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
  E: P('<path d="M6.300 3.500h11.400M6.300 20.500h11.400M8 3.500v2.700c0 2.800 4 3.800 4 5.800s-4 3-4 5.800v2.700M16 3.500v2.700c0 2.800-4 3.800-4 5.800s4 3 4 5.800v2.700"/>'),
};
export const mark = (n = 26) => `<img class="mark" src="./icons/mark.png" width="${n}" height="${n}" alt="">`;
export const still = () => prefs.light === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wide = () => matchMedia('(min-width: 900px)').matches;

let timer = 0;
export function toast(text, ms = 2600, into = document.body) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); }
  if (el.parentNode !== into) into.append(el);
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('show'), ms);
}
