// The glass. Two pictures of the whole stream, one lit and one unlit, are joined pebble by pebble
// into one canvas. Each frame draws a slice of it and lets light move across: slow shade drifting
// behind the window, and every lit pebble breathing at its own pace.
import { D, HUE } from './data.js';
import * as store from './store.js';
import { still } from './ui.js';

const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)).join(',');
function spot(color, a = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), l = g.createRadialGradient(48, 48, 0, 48, 48, 48), k = rgb(color);
  l.addColorStop(0, `rgba(${k},${a})`); l.addColorStop(0.4, `rgba(${k},${a * 0.5})`); l.addColorStop(1, `rgba(${k},0)`);
  g.fillStyle = l; g.fillRect(0, 0, 96, 96);
  return c;
}
/** A soft tile of light and shade that repeats without a seam. */
function shade() {
  const n = 160, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d'); g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, n, n);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 70; k++) {
    const x = r() * n, y = r() * n, d = 14 + r() * 30, v = k % 2 ? 255 : 0;
    for (const X of [x - n, x, x + n]) for (const Y of [y - n, y, y + n]) {
      const l = g.createRadialGradient(X, Y, 0, X, Y, d);
      l.addColorStop(0, `rgba(${v},${v},${v},.34)`); l.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = l; g.fillRect(X - d, Y - d, 2 * d, 2 * d);
    }
  }
  return c;
}
function trace(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) g.lineTo(p[k], p[k + 1]); g.closePath(); }
/** The pebble's own edge, moved out by d. */
function round(g, e, d) {
  const n = e.edge.length, at = (k) => { const t = k * 2 * Math.PI / n, r = e.edge[k % n] + d; return [e.x + r * Math.cos(t), e.y + r * Math.sin(t)]; };
  g.beginPath();
  for (let k = 0; k <= n; k++) { const a = at(k), b = at(k + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (k) g.quadraticCurveTo(a[0], a[1], m[0], m[1]); else g.moveTo(m[0], m[1]); }
  g.closePath();
}

const DARK = 0, READY = 0.42, LIT = 1;
export const levelOf = (p) => (store.has(p.id) ? LIT : p.written ? READY : DARK);

export const glass = {
  async load() {
    const get = (n) => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(`${n} picture`)); im.src = `./glass/${n}.webp?v=${D.pic}`; });
    [this.litPic, this.darkPic] = await Promise.all([get('lit'), get('dark')]);
    this.k = Math.min(3, Math.sqrt(14e6 / (D.w * D.h)));
    this.c = document.createElement('canvas');
    this.c.width = Math.round(D.w * this.k); this.c.height = Math.round(D.h * this.k);
    this.g = this.c.getContext('2d');
    this.glow = Object.fromEntries(Object.entries(HUE).map(([k, h]) => [k, spot(h)]));
    this.white = spot('#fff6e4');
    this.air = shade();
    this.level = new Float32Array(D.pearls.length);
    this.burst = new Map();
    this.fill();
    store.onChange((id, on) => {
      if (!id) { this.fill(); return; }
      const p = D.pearls.find((q) => q.id === id);
      if (on && !still()) this.burst.set(p.i, null); // starts at the next frame anyone sees
      else { this.burst.delete(p.i); this.draw(p, levelOf(p)); }
    });
  },
  fill() {
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.drawImage(this.darkPic, 0, 0, this.c.width, this.c.height);
    this.burst.clear();
    for (const p of D.pearls) { this.level[p.i] = 0; const l = levelOf(p); if (l) this.draw(p, l); }
  },
  draw(p, level) {
    const g = this.g, k = this.k, q = this.litPic.naturalWidth / D.w, c = p.cell;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(D.w, x1); y1 = Math.min(D.h, y1);
    const w = x1 - x0, h = y1 - y0, put = (im) => g.drawImage(im, x0 * q, y0 * q, w * q, h * q, x0, y0, w, h);
    g.save(); g.setTransform(k, 0, 0, k, 0, 0); trace(g, c); g.clip();
    g.globalAlpha = 1; put(this.darkPic);
    if (level) { g.globalAlpha = level; put(this.litPic); }
    g.restore();
    this.level[p.i] = level;
  },
  /** Draws the stream into a canvas. v: { x, y, z }, the stream point at the top left and the zoom. */
  paint(cv, v, W, H, t, o = {}) {
    const g = cv.getContext('2d'), dpr = cv.width / W, z = v.z, X = (a) => (a - v.x) * z, Y = (b) => (b - v.y) * z;
    for (const [i, t0] of this.burst) { // pebbles catching light
      if (t0 === null) this.burst.set(i, t);
      const k = t0 === null ? 0 : (t - t0) / 1.5;
      this.draw(D.pearls[i], READY + (1 - READY) * Math.min(1, Math.max(0, k) * 1.6));
      if (k >= 1) this.burst.delete(i);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#060708'; g.fillRect(0, 0, W, H);
    // Only the slice in view is copied.
    const sy0 = Math.max(0, v.y), sy1 = Math.min(D.h, v.y + H / z), sx0 = Math.max(0, v.x), sx1 = Math.min(D.w, v.x + W / z);
    if (sy1 > sy0 && sx1 > sx0) g.drawImage(this.c, sx0 * this.k, sy0 * this.k, (sx1 - sx0) * this.k, (sy1 - sy0) * this.k, X(sx0), Y(sy0), (sx1 - sx0) * z, (sy1 - sy0) * z);
    g.globalCompositeOperation = 'overlay';
    const S = 430;
    for (const [mx, my, a] of [[13, 7, 0.55], [-9, 11, 0.4]]) {
      g.globalAlpha = a;
      const ox = (((t * mx - v.x * z * 0.4) % S) + S) % S - S, oy = (((t * my - v.y * z * 0.6) % S) + S) % S - S;
      for (let a1 = ox; a1 < W; a1 += S) for (let b1 = oy; b1 < H; b1 += S) g.drawImage(this.air, a1, b1, S, S);
    }
    g.globalCompositeOperation = 'lighter';
    const blob = (im, x, y, r, a) => { g.globalAlpha = Math.min(1, a); g.drawImage(im, x - r, y - r, 2 * r, 2 * r); };
    for (const p of D.pearls) {
      const cy = Y(p.y), r = p.s * z * 0.74;
      if (cy < -3 * r || cy > H + 3 * r) continue;
      const cx = X(p.x), l = this.level[p.i], b = 0.5 + 0.5 * Math.sin(t * (0.5 + (p.i * 0.37) % 0.7) + p.i * 2.4);
      if (l > READY) { blob(this.glow[p.a], cx, cy, r, 0.12 + 0.26 * b * b); if (b > 0.75) blob(this.white, cx + r * 0.2 * Math.sin(p.i), cy - r * 0.15, r * 0.7, (b - 0.75) * 0.9); }
      else if (l > 0) { const q = 0.5 + 0.5 * Math.sin(t * 1.5 + p.i); blob(this.white, cx, cy, r * 0.75, 0.05 + 0.2 * q); }
      const t0 = this.burst.get(p.i);
      if (t0 !== undefined && t0 !== null) { const k = Math.min(1, (t - t0) / 1.5), e = 1 - (1 - k) ** 3, R = r * (1 + 1.5 * e); blob(this.white, cx, cy, R, (1 - k) * 0.95); blob(this.glow[p.a], cx, cy, R * 1.5, 1 - k); }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (o.pick) { g.setTransform(dpr * z, 0, 0, dpr * z, -v.x * z * dpr, -v.y * z * dpr); round(g, o.pick, 1.6); g.strokeStyle = '#fff'; g.lineWidth = 2.2 / z; g.stroke(); }
  },
  hit(x, y) {
    return D.pearls.find((e) => {
      const p = e.cell, n = p.length; let s = false;
      for (let k = 0, j = n - 2; k < n; j = k, k += 2) if ((p[k + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[k]) * (y - p[k + 1]) / (p[j + 1] - p[k + 1]) + p[k]) s = !s;
      return s;
    });
  },
  /** One pebble on its own. */
  piece(cv, p) {
    const g = cv.getContext('2d'), n = cv.width, z = n / 2 / (Math.max(...p.edge) + 1);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n);
    g.setTransform(z, 0, 0, z, n / 2 - p.x * z, n / 2 - p.y * z);
    g.save(); round(g, p, 0.4); g.clip(); g.drawImage(this.c, 0, 0, D.w, D.h); g.restore();
  },
};

/** Calls f(t) about 30 times a second while its canvas is on screen. It rests after two quiet minutes,
 *  and draws single frames only when motion is turned down. */
export class Clock {
  constructor(f) { this.f = f; this.t = 3; this.on = true; this.vis = () => { if (document.hidden) this.halt(); else this.wake(); }; document.addEventListener('visibilitychange', this.vis); }
  wake() {
    if (!this.on || document.hidden) return;
    this.until = performance.now() + 120000;
    if (this.raf) return;
    let last = 0;
    const go = (now) => {
      if (now - last > 30) { this.t += Math.min(0.1, (now - (last || now)) / 1000); last = now; this.f(this.t); }
      this.raf = still() || now > this.until ? 0 : requestAnimationFrame(go);
    };
    this.raf = requestAnimationFrame(go);
  }
  halt() { cancelAnimationFrame(this.raf); this.raf = 0; }
  run(on) { this.on = on; if (on) this.wake(); else this.halt(); }
  end() { this.halt(); this.on = false; document.removeEventListener('visibilitychange', this.vis); }
}
/** Matches a canvas's pixels to its size on screen. */
export function fit(cv, w, h) { const d = Math.min(3, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cv.style.width = `${w}px`; cv.style.height = `${h}px`; }
