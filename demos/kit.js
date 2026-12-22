// Shared pieces for the things to try inside a pearl.
export { still } from '../app/ui.js';
import { ICON, still } from '../app/ui.js';

/** Fills the box with a panel and returns a finder for its parts. */
export function panel(box, html) {
  box.innerHTML = `<div class="demo">${html}</div>`;
  return (s) => box.querySelector(s);
}

/** Sizes a canvas to its place on the page. Returns its context with one unit to a pixel, plus the width and height. */
export function pen(cv) {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  return [g, w, h];
}

/** Redraws whenever the element changes size. Returns a function that stops it. */
export function sized(el, draw) { const ro = new ResizeObserver(() => { if (el.clientWidth) draw(); }); ro.observe(el); return () => ro.disconnect(); }

/** Runs step(dt, t), in seconds, while the element is on screen. Returns a function that stops it. */
export function loop(el, step) {
  let raf = 0, last = 0, t = 0;
  const tick = (now) => { const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt; step(dt, t); raf = requestAnimationFrame(tick); };
  const eye = new IntersectionObserver((es) => { cancelAnimationFrame(raf); last = 0; if (es[es.length - 1].isIntersecting) raf = requestAnimationFrame(tick); });
  eye.observe(el);
  return () => { eye.disconnect(); cancelAnimationFrame(raf); };
}

/** A play button that turns into a stop button. */
export const playLabel = (on, word = 'Play') => (on ? `${ICON.stop}Stop` : `${ICON.play}${word}`);

/** One audio context for each demo, made on the first tap because browsers insist on it. */
export function audio(level = 0.3) {
  let ctx = null, out = null;
  return {
    get on() { return !!ctx; },
    get out() { return out; },
    open() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = level; out.connect(ctx.destination); } ctx.resume(); return ctx; },
    /** A plain note with soft edges: frequency, start in seconds from now, length, loudness, and wave shape. */
    note(f, at = 0, len = 0.5, vol = 0.5, type = 'sine') {
      const c = this.open(), t = c.currentTime + at + 0.02, o = c.createOscillator(), v = c.createGain();
      o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + 0.015); v.gain.setValueAtTime(vol, t + Math.max(0.02, len - 0.06)); v.gain.linearRampToValueAtTime(0, t + len);
      o.connect(v).connect(out); o.start(t); o.stop(t + len + 0.02); return o;
    },
    close() { ctx?.close(); ctx = null; },
  };
}

/** A small seeded random number generator, for patterns that should look the same each time. */
export function dice(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
