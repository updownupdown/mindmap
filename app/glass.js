// The glass. Every pebble is drawn live by the graphics chip: its outline comes from data/pearls.json,
// and a small program works out how light from behind bends through it. One hidden WebGL canvas draws
// for the whole app, and the result is copied to whichever canvas asked for it.
import { D, HUE } from './data.js';
import * as store from './store.js';
import { still } from './ui.js';
import { VERT, FRAG, GROUND_VERT, GROUND_FRAG, AURA_FRAG } from './shader.js';
import { prefs } from './prefs.js';

const SEC = { B: '#FF8A3D', D: '#FFC23A', P: '#FF6E3A', F: '#4FB84A', L: '#1FA7A0', W: '#2D7BE8', T: '#7FC4C9', N: '#25B4E6', C: '#C04BE0', A: '#7A46F0', M: '#FF7A5C', E: '#8E6A8F' };
const num = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const lin = (h) => num(h).map((v) => v ** 2.2);
function spot(color) {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d'), l = g.createRadialGradient(48, 48, 0, 48, 48, 48), k = num(color).map((v) => Math.round(v * 255)).join(',');
  l.addColorStop(0, `rgba(${k},1)`); l.addColorStop(0.4, `rgba(${k},.5)`); l.addColorStop(1, `rgba(${k},0)`);
  g.fillStyle = l; g.fillRect(0, 0, 96, 96);
  return c;
}
/** The pebble's own edge, moved out by d. */
function round(g, e, d) {
  const n = e.edge.length, at = (k) => { const t = k * 2 * Math.PI / n, r = e.edge[k % n] + d; return [e.x + r * Math.cos(t), e.y + r * Math.sin(t)]; };
  g.beginPath();
  for (let k = 0; k <= n; k++) { const a = at(k), b = at(k + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (k) g.quadraticCurveTo(a[0], a[1], m[0], m[1]); else g.moveTo(m[0], m[1]); }
  g.closePath();
}
/** Four fields of soft noise that repeat without a seam, one in each channel. */
function noise(n = 256, cells = 32) {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, px = new Uint8Array(n * n * 4), f = (t) => t * t * t * (t * (6 * t - 15) + 10);
  for (let c = 0; c < 4; c++) {
    const v = Array.from({ length: cells * cells }, r);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = x / n * cells, Y = y / n * cells, i = Math.floor(X), j = Math.floor(Y), u = f(X - i), w = f(Y - j), at = (a, b) => v[(a % cells) + (b % cells) * cells];
      px[(y * n + x) * 4 + c] = 255 * ((at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - w) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * w);
    }
  }
  return px;
}

const DARK = 0, READY = 0.2, LIT = 1;
const PACE = { still: 0.5, slow: 0.5, lively: 1 }; // how fast the light drifts
const DIM = { dim: 0.045, soft: 0.085, bright: 0.17 }; // how much light an unlit pebble lets through
const levelOf = (p) => (store.has(p.id) ? LIT : p.written ? READY : DARK);

export const glass = {
  fine: 2, // the most pixels drawn for each point on screen; lowered on devices that can't keep up
  async load() {
    this.white = spot('#fff6e4');
    this.glow = Object.fromEntries(Object.entries(HUE).map(([k, h]) => [k, spot(h)]));
    this.level = new Float32Array(D.pearls.length);
    this.burst = new Map();
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 16;
    this.cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
    this.cv.addEventListener('webglcontextrestored', () => this.setup());
    this.setup();
    this.fill();
    store.onChange((id, on) => {
      if (!id) { this.fill(); return; }
      const p = D.pearls.find((q) => q.id === id);
      if (on && !still()) this.burst.set(p.i, null); // starts at the next frame anyone sees
      else { this.burst.delete(p.i); this.level[p.i] = levelOf(p); }
    });
  },
  fill() { this.burst.clear(); for (const p of D.pearls) this.level[p.i] = levelOf(p); },
  setup() {
    const gl = this.gl = this.cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) return;
    const n = D.pearls.length, m = D.pearls[0].edge.length, tex = (unit, w, h, inner, format, type, data, wrap, filter) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    };
    tex(0, m, n, gl.R32F, gl.RED, gl.FLOAT, new Float32Array(D.pearls.flatMap((p) => p.edge)), gl.CLAMP_TO_EDGE, gl.NEAREST);
    tex(1, 256, 256, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, noise(), gl.REPEAT, gl.LINEAR);
    // One row of numbers for each pebble: place, reach, three colours, four random numbers.
    let s = 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, rows = [];
    for (const p of D.pearls) {
      s = 1; for (const ch of p.id) s = (s * 31 + ch.charCodeAt(0)) % 2147483646 + 1; r(); r();
      const u = [r(), r(), r(), r()];
      rows.push(p.x, p.y, Math.max(...p.edge), p.edge.reduce((a, b) => a + b, 0) / m, ...lin(HUE[p.a]), ...lin(SEC[p.a]), ...lin(HUE[p.b]), ...u, p.i);
    }
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows), gl.STATIC_DRAW);
    let at = 0; for (const [k, size] of [[0, 4], [1, 3], [2, 3], [3, 3], [4, 4], [5, 1]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, size, gl.FLOAT, false, 72, at); gl.vertexAttribDivisor(k, 1); at += size * 4; }
    this.levels = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.levels); gl.bufferData(gl.ARRAY_BUFFER, n * 4, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 1, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(6, 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
    // One column of colour for the ground: each height takes the colours of the pebbles around it.
    const column = new Uint8Array(256 * 4), tones = D.pearls.map((p) => [p.y, num(HUE[p.a])]);
    for (let k = 0; k < 256; k++) {
      const y = (k + 0.5) / 256 * D.h, sum = [0, 0, 0]; let all = 1e-9;
      for (const [at, c] of tones) { const f = Math.exp(-(((y - at) / 34) ** 2)); all += f; c.forEach((v, i) => { sum[i] += v * f; }); }
      column.set([...sum.map((v) => 255 * v / all), 255], k * 4);
    }
    tex(2, 1, 256, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, column, gl.CLAMP_TO_EDGE, gl.LINEAR);
    this.ground = this.program(GROUND_VERT, GROUND_FRAG, ['view', 'size', 'time', 'noise', 'hues', 'tall', 'from']);
    gl.uniform1i(this.ground.u.noise, 1); gl.uniform1i(this.ground.u.hues, 2); gl.uniform1f(this.ground.u.tall, D.h);
    this.back = this.program(GROUND_VERT, AURA_FRAG, ['view', 'size', 'time', 'noise', 'from', 'warm', 'one', 'two']);
    gl.uniform1i(this.back.u.noise, 1);
    this.stone = this.program(VERT, FRAG(m), ['view', 'size', 'time', 'edges', 'noise', 'only', 'px', 'from', 'dim', 'halo']);
    gl.uniform1i(this.stone.u.edges, 0); gl.uniform1i(this.stone.u.noise, 1);
  },
  program(vert, frag, names) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) { const h = gl.createShader(type); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); }
    gl.linkProgram(p); gl.useProgram(p);
    return { p, u: Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p, k)])) };
  },
  /** Draws pebbles into a canvas's pixels. v: { x, y, z }, the stream point at the top left and the zoom.
   *  o.only: draw just this pebble. o.from: how far the page has scrolled, for the light's own slower drift.
   *  o.strip: [top, bottom], the only part to redraw. o.bare: leave the ground plain. */
  render(cv, v, W, H, t, o = {}) {
    const gl = this.gl, only = o.only ?? -1, dpr = Math.min(cv.width / W, only < 0 ? this.fine : 4), w = Math.round(W * dpr), h = Math.round(H * dpr), g = cv.getContext('2d');
    if (!gl || gl.isContextLost()) { this.plain(g, v, cv.width / W, only); return; }
    this.room(w, h);
    const y0 = o.strip ? Math.max(0, Math.floor(o.strip[0] * dpr)) : 0, y1 = o.strip ? Math.min(h, Math.ceil(o.strip[1] * dpr)) : h;
    gl.viewport(0, 0, w, h); gl.scissor(0, h - y1, w, y1 - y0); gl.clearColor(...num('#060708'), 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.levels); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.level);
    const use = ({ p, u }) => { gl.useProgram(p); gl.uniform1f(u.time, t * PACE[prefs.light]); gl.uniform3f(u.view, v.x, v.y, v.z); gl.uniform2f(u.size, W, H); gl.uniform2f(u.from, v.x, o.from ?? v.y); return u; };
    if (only < 0 && !o.bare) { use(this.ground); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const u = use(this.stone);
    gl.uniform1i(u.only, only); gl.uniform1f(u.px, 1 / (v.z * dpr)); gl.uniform1f(u.dim, DIM[prefs.unlit]);
    for (const halo of only < 0 ? [1, 0] : [0]) { gl.uniform1i(u.halo, halo); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, D.pearls.length); }
    const k = cv.height / h;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = o.strip ? 'source-over' : 'copy';
    g.drawImage(this.cv, 0, this.cv.height - h + y0, w, y1 - y0, 0, y0 * k, cv.width, (y1 - y0) * k);
    g.globalCompositeOperation = 'source-over';
  },
  /** The light behind a page. two: its colours. */
  aura(cv, two, { t, warm, scroll, unit }) {
    const gl = this.gl, w = cv.width, h = cv.height, g = cv.getContext('2d');
    if (!gl || gl.isContextLost()) { g.fillStyle = '#060708'; g.fillRect(0, 0, w, h); return; }
    this.room(w, h);
    const { p, u } = this.back;
    gl.useProgram(p); gl.viewport(0, 0, w, h); gl.scissor(0, 0, w, h);
    gl.uniform1f(u.time, t * PACE[prefs.light]); gl.uniform1f(u.warm, warm); gl.uniform3f(u.view, 0, scroll * 0.1, 1 / unit); gl.uniform2f(u.size, w, h); gl.uniform2f(u.from, 0, 0);
    gl.uniform3f(u.one, ...num(two[0])); gl.uniform3f(u.two, ...num(two[1]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    g.drawImage(this.cv, 0, this.cv.height - h, w, h, 0, 0, w, h);
  },
  room(w, h) { if (this.cv.width < w || this.cv.height < h) { this.cv.width = Math.max(this.cv.width, w); this.cv.height = Math.max(this.cv.height, h); } },
  /** Without WebGL: plain coloured pebbles that hold still. */
  plain(g, v, dpr, only) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#060708'; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(dpr * v.z, 0, 0, dpr * v.z, -v.x * v.z * dpr, -v.y * v.z * dpr);
    for (const p of D.pearls) { if (only >= 0 && p.i !== only) continue; const l = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 0.8); l.addColorStop(0, SEC[p.a]); l.addColorStop(1, HUE[p.a]); g.globalAlpha = 0.28 + 0.72 * this.level[p.i]; g.fillStyle = l; round(g, p, 0); g.fill(); }
    g.globalAlpha = 1;
  },
  paint(cv, v, W, H, t, o = {}) {
    for (const [i, t0] of this.burst) { // pebbles catching light
      if (t0 === null) this.burst.set(i, t);
      const k = t0 === null ? 0 : (t - t0) / 1.5;
      this.level[i] = READY + (LIT - READY) * Math.min(1, Math.max(0, k) * 1.6);
      if (k >= 1) { this.burst.delete(i); this.level[i] = LIT; }
    }
    this.render(cv, v, W, H, t, o);
    const g = cv.getContext('2d'), dpr = cv.width / W, z = v.z;
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (o.strip) { g.beginPath(); g.rect(0, o.strip[0], W, o.strip[1] - o.strip[0]); g.clip(); }
    g.globalCompositeOperation = 'lighter';
    for (const [i, t0] of this.burst) {
      if (t0 === null) continue;
      const p = D.pearls[i], r = p.s * z * 0.74, k = Math.min(1, (t - t0) / 1.5), e = 1 - (1 - k) ** 3, R = r * (1 + 1.5 * e), x = (p.x - v.x) * z, y = (p.y - v.y) * z;
      for (const [im, q, a] of [[this.white, R, (1 - k) * 0.95], [this.glow[p.a], R * 1.5, 1 - k]]) { g.globalAlpha = Math.max(0, a); g.drawImage(im, x - q, y - q, 2 * q, 2 * q); }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (o.pick) { g.setTransform(dpr * z, 0, 0, dpr * z, -v.x * z * dpr, -v.y * z * dpr); round(g, o.pick, 1.6); g.strokeStyle = '#fff'; g.lineWidth = 2.2 / z; g.stroke(); }
    g.restore();
  },
  hit(x, y) {
    return D.pearls.find((e) => {
      const p = e.cell, n = p.length; let s = false;
      for (let k = 0, j = n - 2; k < n; j = k, k += 2) if ((p[k + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[k]) * (y - p[k + 1]) / (p[j + 1] - p[k + 1]) + p[k]) s = !s;
      return s;
    });
  },
  /** One pebble on its own, holding still. */
  piece(cv, p) {
    const n = cv.width, r = Math.max(...p.edge) + 1, z = n / 2 / r;
    this.render(cv, { x: p.x - r, y: p.y - r, z }, n, n, 1 + p.i * 2, { only: p.i });
    this.cutOut(cv, { x: p.x - r, y: p.y - r, z }, [p]);
  },
  /** Clears away the ground around the pebbles. */
  cutOut(cv, v, list = D.pearls) {
    const g = cv.getContext('2d'), all = new Path2D();
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const p of list) { const one = new Path2D(); one.beginPath = () => {}; round(one, p, 0.3); all.addPath(one, new DOMMatrix([v.z, 0, 0, v.z, -v.x * v.z, -v.y * v.z])); }
    g.globalCompositeOperation = 'destination-in'; g.fill(all); g.globalCompositeOperation = 'source-over';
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
    let last = 0, slow = 0;
    const go = (now) => {
      if (now - last > 30) {
        if (last) { slow = now - last > 55 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && glass.fine > 1) { glass.fine = Math.max(1, glass.fine - 0.4); slow = 0; } }
        this.t += Math.min(0.1, (now - (last || now)) / 1000); last = now; this.f(this.t); }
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
