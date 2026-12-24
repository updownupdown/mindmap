// How the person likes the app: kept in localStorage, on this device only.
const KEY = 'mindmap.settings.v1';
export const CHOICES = { light: ['still', 'slow', 'lively'], unlit: ['dim', 'soft', 'bright'], text: ['s', 'm', 'l', 'xl'], buzz: [true, false] };
const listeners = new Set();
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* start fresh */ }

export const prefs = {
  light: 'slow', unlit: 'soft', text: 'm', buzz: true,
  set(key, value) {
    if (!CHOICES[key]?.includes(value)) return;
    this[key] = value; apply();
    try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(Object.keys(CHOICES).map((k) => [k, this[k]])))); } catch { /* storage full or blocked */ }
    listeners.forEach((f) => f(key));
  },
  onChange(f) { listeners.add(f); return () => listeners.delete(f); },
};
function apply() { document.documentElement.dataset.text = prefs.text; }
for (const k of Object.keys(CHOICES)) if (CHOICES[k].includes(saved?.[k])) prefs[k] = saved[k];
apply();
