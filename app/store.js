// What Mindmap remembers: the pearls you have collected, and where you are in the ones you haven't finished. Kept in localStorage, on this device only.
const KEY = 'mindmap.pearls.v1';
// got: pearl id -> time collected; last: the pearl last picked on the map; at: pearl id -> [part, how far through it, when], for pearls left partway;
// ideas: the three suggested now; shown: those suggested lately; tested: pearl id -> [1 if remembered, when]
const blank = () => ({ got: {}, last: '', at: {}, ideas: [], shown: [], tested: {} });
let state = blank();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }
const listeners = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } };

export const has = (id) => !!state.got[id];
export const got = () => state.got;
export const count = () => Object.keys(state.got).length;
export const last = () => state.last;
export function setLast(id) { state.last = id; save(); }
export function collect(id, on) {
  if (on) state.got[id] = Date.now(); else delete state.got[id];
  save();
  listeners.forEach((f) => f(id, on));
}
export const place = (id) => state.at[id];
export const started = () => Object.keys(state.at).sort((a, b) => state.at[b][2] - state.at[a][2]);
/** Where someone stopped reading, or null once they've reached the end or gone back to the start. */
export function setPlace(id, at) { if (at) state.at[id] = [at[0], Math.round(at[1] * 1000) / 1000, Date.now()]; else if (state.at[id]) delete state.at[id]; else return; save(); }
export const ideas = () => state.ideas;
export const shown = () => state.shown;
export function suggest(ids) { state.ideas = ids; state.shown = [...ids, ...state.shown.filter((id) => !ids.includes(id))].slice(0, 60); save(); }
export const tested = (id) => state.tested[id];
export function setTested(id, right) { state.tested[id] = [right ? 1 : 0, Date.now()]; save(); }
export function reset() { state = blank(); save(); listeners.forEach((f) => f(null, false)); }
/** Adds pearls from a backup. Returns how many were new. */
export function merge(got) {
  let n = 0;
  for (const [id, at] of Object.entries(got)) if (!state.got[id]) { state.got[id] = Number(at) || Date.now(); n++; }
  save(); listeners.forEach((f) => f(null, false));
  return n;
}
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
// Two tabs open at once stay in step.
addEventListener('storage', (e) => { if (e.key === KEY) { try { state = { ...blank(), ...JSON.parse(e.newValue || '{}') }; } catch { return; } listeners.forEach((f) => f(null, false)); } });
