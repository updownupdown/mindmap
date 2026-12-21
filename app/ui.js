// Small shared pieces: escaping, icons, sheets, toasts and formatting.

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const P = (d, extra = '') => `<svg class="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const ICON = {
  today: P('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
  trail: P('<circle cx="5.5" cy="17.5" r="2"/><circle cx="18.5" cy="6.5" r="2"/><path d="M7.3 16.6c3.4-1.6 1.6-5.5 5-7.2 1.4-.7 2.8-.9 4.3-1.9"/><path d="M12 19h7M3 5h6" stroke-dasharray="1.5 2.5"/>'),
  map: P('<circle cx="6" cy="7" r="1.6"/><circle cx="17" cy="5" r="1.6"/><circle cx="12" cy="13" r="1.6"/><circle cx="18.5" cy="16.5" r="1.6"/><circle cx="6.5" cy="18.5" r="1.6"/><path d="M7.4 7.8l3.4 4M13.4 12.3l3-5.8M13.4 13.8l3.8 1.9M10.7 14l-3 3.5"/>'),
  library: P('<path d="M4.5 4.5h4v15h-4zM10 4.5h4v15h-4z"/><path d="M15.8 5.2l3.7-1 3.2 14.4-3.7 1z" transform="translate(-1.5 .6)"/>'),
  gear: P('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  back: P('<path d="M15 5l-7 7 7 7"/>'),
  next: P('<path d="M9 5l7 7-7 7"/>'),
  arrow: P('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  search: P('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
  undo: P('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  book: P('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  star: P('<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8L3.6 9.6l5.8-.8z"/>'),
  share: P('<path d="M12 15V3M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'),
  more: P('<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>'),
  external: P('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  shuffle: P('<path d="M3 7h3.5c4.5 0 6.5 10 11 10H21M3 17h3.5c1.8 0 3-1.6 4.2-3.6M14 8.8C15 7.6 16 7 17.5 7H21"/><path d="M18 4l3 3-3 3M18 14l3 3-3 3"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'),
  minus: P('<path d="M5 12h14"/>'),
  target: P('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>'),
  download: P('<path d="M12 3v12M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>'),
  flask: P('<path d="M9.5 3h5M10.5 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9V3"/><path d="M7.5 15h9"/>'),
  locate: P('<circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
};

export const mark = (size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M7 22L13 9l7 6 5-9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
  <circle cx="7" cy="22" r="3" fill="currentColor"/><circle cx="13" cy="9" r="2.4" fill="currentColor"/><circle cx="20" cy="15" r="2.8" fill="currentColor"/><circle cx="25" cy="6" r="2" fill="currentColor"/></svg>`;

export const dot = (color, cls = '') => `<span class="dot ${cls}" style="--c:${esc(color)}" aria-hidden="true"></span>`;

export function fmtDay(key, opts = { month: 'short', day: 'numeric' }) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, opts);
}
export const minutes = (words) => Math.max(1, Math.round((words || 0) / 230));
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// ---------- Toasts ----------
let toastTimer = 0;
export function toast(text, ms = 2600) {
  let el = $('#toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ---------- Bottom sheets ----------
let sheetClose = null;
export function sheet(html, { onOpen, label = 'Details' } = {}) {
  closeSheet(true);
  const root = $('#sheet-root');
  root.innerHTML = `<div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(label)}"><div class="grip" aria-hidden="true"></div>${html}</div>`;
  const el = $('.sheet', root);
  requestAnimationFrame(() => root.classList.add('open'));
  const prev = document.activeElement;
  const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };
  addEventListener('keydown', onKey);
  root.onclick = (e) => { if (e.target.closest('[data-close]')) closeSheet(); };
  // Drag the grip down to close.
  let y0 = null;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.grip')) { y0 = e.clientY; el.setPointerCapture(e.pointerId); } });
  el.addEventListener('pointermove', (e) => { if (y0 != null) el.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; });
  el.addEventListener('pointerup', (e) => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; el.style.transform = ''; if (dy > 80) closeSheet(); });
  sheetClose = () => { removeEventListener('keydown', onKey); prev?.focus?.({ preventScroll: true }); };
  onOpen?.(el);
  setTimeout(() => (el.querySelector('[autofocus]') || el.querySelector('button, a, input'))?.focus({ preventScroll: true }), 60);
  return el;
}
export function closeSheet(now = false) {
  const root = $('#sheet-root');
  if (!root || !root.firstChild) return;
  sheetClose?.(); sheetClose = null;
  root.classList.remove('open');
  if (now) { root.innerHTML = ''; return; }
  setTimeout(() => { if (!root.classList.contains('open')) root.innerHTML = ''; }, 260);
}

export function confirmSheet(title, body, yes, { danger = false } = {}) {
  return new Promise((resolve) => {
    let answered = false;
    const el = sheet(`<div class="sheet-body"><h2 class="sheet-title">${esc(title)}</h2><p class="muted">${esc(body)}</p>
      <div class="row gap mt"><button class="btn ghost grow" data-a="no">Cancel</button><button class="btn ${danger ? 'danger' : 'primary'} grow" data-a="yes">${esc(yes)}</button></div></div>`, { label: title });
    el.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (!a) return;
      answered = true;
      closeSheet();
      resolve(a === 'yes');
    });
    const obs = new MutationObserver(() => { if (!document.body.contains(el)) { obs.disconnect(); if (!answered) resolve(false); } });
    obs.observe($('#sheet-root'), { childList: true });
  });
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Little sparkle of dots from an element, for lighting a new star. */
export function sparkle(at, color = '#D4A63A') {
  if (reducedMotion() || !at) return;
  const r = at.getBoundingClientRect();
  const box = document.createElement('div');
  box.className = 'sparkle';
  box.style.left = `${r.left + r.width / 2}px`;
  box.style.top = `${r.top + r.height / 2}px`;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('i');
    const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
    const d = 26 + Math.random() * 26;
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
    s.style.background = color;
    box.append(s);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 900);
}
