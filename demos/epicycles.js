// Draw any shape. A chain of turning circles will copy it.
import { panel, pen, loop } from './kit.js';
const POINTS = 256;

export default function epicycles(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:290px;touch-action:none;cursor:crosshair" role="img" aria-label="A chain of circles whose tip draws a shape"></canvas>
    <label class="slide"><span>Circles: <b id="l"></b></span><input type="range" id="s" min="1" max="60" value="4"></label><p class="note" id="n">Slowly add circles. Then draw a shape of your own with your finger, in one go.</p>`);
  const cv = $('#c'); let wheels = [], drawing = null, own = [], trail = [], phase = 0;
  /** Spreads the drawn points evenly along the line, so the pen moves at a steady speed. */
  function even(pts) {
    const ring = [...pts, pts[0]], far = [0]; for (let i = 1; i < ring.length; i++) far.push(far[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
    let k = 1; return Array.from({ length: POINTS }, (_, i) => { const d = (i / POINTS) * far[far.length - 1]; while (far[k] < d) k++; const t = (d - far[k - 1]) / (far[k] - far[k - 1] || 1); return [ring[k - 1][0] + (ring[k][0] - ring[k - 1][0]) * t, ring[k - 1][1] + (ring[k][1] - ring[k - 1][1]) * t]; });
  }
  /** Fourier's sum: how large each wheel is and where it starts, for every whole number of turns. */
  function learn(pts) {
    own = even(pts); wheels = [];
    for (let f = -POINTS / 2; f < POINTS / 2; f++) { let x = 0, y = 0; own.forEach(([a, b], i) => { const u = (-2 * Math.PI * f * i) / POINTS; x += a * Math.cos(u) - b * Math.sin(u); y += a * Math.sin(u) + b * Math.cos(u); }); wheels.push({ f, r: Math.hypot(x, y) / POINTS, a: Math.atan2(y, x) }); }
    const still = wheels.find((v) => v.f === 0); wheels = [still, ...wheels.filter((v) => v.f).sort((p, q) => q.r - p.r)]; trail = []; phase = 0;
  }
  const star = () => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 2 * Math.PI - Math.PI / 2, r = i % 2 ? 0.17 : 0.4; return [Math.cos(a) * r, Math.sin(a) * r]; });
  learn(star()); $('#s').oninput = () => { $('#l').textContent = $('#s').value; trail = []; }; $('#s').oninput();
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - r.width / 2) / r.height, (e.clientY - r.top - r.height / 2) / r.height]; };
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); drawing = [at(e)]; }; cv.onpointermove = (e) => { if (drawing) drawing.push(at(e)); };
  cv.onpointerup = cv.onpointercancel = () => { if (drawing?.length > 12) { learn(drawing); $('#n').textContent = 'That’s your line. The circles always come back to where they started, so they close it.'; } drawing = null; };
  return loop(cv, (dt) => {
    const [g, w, h] = pen(cv), see = ([x, y]) => [w / 2 + x * h, h / 2 + y * h]; g.lineJoin = g.lineCap = 'round';
    if (drawing) { g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); drawing.forEach((p) => g.lineTo(...see(p))); g.stroke(); return; }
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.beginPath(); own.forEach((p) => g.lineTo(...see(p))); g.closePath(); g.stroke();
    phase += dt / 9; const count = Number($('#s').value); let x = wheels[0].r * Math.cos(wheels[0].a), y = wheels[0].r * Math.sin(wheels[0].a);
    for (const v of wheels.slice(1, count + 1)) { const [px, py] = see([x, y]), a = v.a + 2 * Math.PI * v.f * phase; x += v.r * Math.cos(a); y += v.r * Math.sin(a); const [qx, qy] = see([x, y]); g.strokeStyle = 'rgba(190,205,215,.32)'; g.lineWidth = 1; g.beginPath(); g.arc(px, py, v.r * h, 0, 7); g.stroke(); g.strokeStyle = 'rgba(240,240,235,.7)'; g.beginPath(); g.moveTo(px, py); g.lineTo(qx, qy); g.stroke(); }
    trail.push([phase, x, y]); while (trail[0][0] < phase - 0.98) trail.shift(); g.strokeStyle = ink; g.lineWidth = 3; g.beginPath(); trail.forEach(([, a, b]) => g.lineTo(...see([a, b]))); g.stroke();
  });
}
