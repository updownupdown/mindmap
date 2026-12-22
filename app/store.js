// What Mindmap remembers: the pearls you have collected. Kept in localStorage, on this device only.
const KEY = 'mindmap.pearls.v1';
const blank = () => ({ got: {}, last: '', look: '' }); // got: pearl id -> time collected; last: the pearl last picked on the map
let state = blank();
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* start fresh */ }
const listeners = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ } };

export const has = (id) => !!state.got[id];
export const got = () => state.got;
export const count = () => Object.keys(state.got).length;
export const last = () => state.last;
export const look = () => state.look;
export function setLook(id) { state.look = id; save(); }
export function setLast(id) { state.last = id; save(); }
export function collect(id, on) {
  if (on) state.got[id] = Date.now(); else delete state.got[id];
  save();
  listeners.forEach((f) => f(id, on));
}
export function reset() { state = { ...blank(), look: state.look }; save(); listeners.forEach((f) => f(null, false)); }
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
// Two tabs open at once stay in step.
addEventListener('storage', (e) => { if (e.key === KEY) { try { state = { ...blank(), ...JSON.parse(e.newValue || '{}') }; } catch { return; } listeners.forEach((f) => f(null, false)); } });
