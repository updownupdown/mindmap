// Everything Mindmap remembers lives in this one record in localStorage, on this device only.
// Articles are keyed by title, so progress survives the map being rebuilt.
const KEY = 'mindmap.v1';

const blank = () => ({
  seen: {},      // title -> time first opened (in a trail, on its page or in the reader)
  read: {},      // title -> time the article was read through
  daily: {},     // 'YYYY-MM-DD' -> trail
  trails: [],    // free trails, newest last
  settings: { hints: 'direction', labels: true },
  made: Date.now(),
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') {
      const b = blank();
      return { ...b, ...raw, settings: { ...b.settings, ...(raw.settings || {}) } };
    }
  } catch { /* start fresh */ }
  return blank();
}

let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 120);
}
export function flush() {
  clearTimeout(saveTimer);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
}
addEventListener('pagehide', flush);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

export const get = () => state;
export function update(fn) {
  fn(state);
  save();
  listeners.forEach((l) => l(state));
}
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Marks an article seen; returns true when it is new. */
export function markSeen(title) {
  if (state.seen[title]) return false;
  update((s) => { s.seen[title] = Date.now(); });
  return true;
}
export function markRead(title) {
  if (state.read[title]) return false;
  update((s) => { s.read[title] = Date.now(); if (!s.seen[title]) s.seen[title] = Date.now(); });
  return true;
}
export function reset() {
  state = blank();
  flush();
  listeners.forEach((l) => l(state));
}

/** Local calendar day as YYYY-MM-DD. */
export function today(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return today(new Date(y, m - 1, d + n));
}

/** Days in a row with a finished daily trail, ending today or yesterday. */
export function streak() {
  const done = (k) => state.daily[k]?.done && !state.daily[k]?.gaveUp;
  let k = today();
  if (!done(k)) k = addDays(k, -1);
  let n = 0;
  while (done(k)) { n++; k = addDays(k, -1); }
  return n;
}
export function bestStreak() {
  const keys = Object.keys(state.daily).filter((k) => state.daily[k].done && !state.daily[k].gaveUp).sort();
  let best = 0, run = 0, prev = null;
  for (const k of keys) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return best;
}
