// A flock of starlings that follow three rules, and a falcon under your finger.
import { panel, pen, loop } from './kit.js';
const COUNT = 170, RULES = [['apart', 'Don’t bump into anyone'], ['same', 'Fly the same way'], ['close', 'Stay close to the others']];

export default function flock(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="touch-action:pan-y" role="img" aria-label="A flock of small birds, turning in the air"></canvas>
    <div class="chips" id="k">${RULES.map(([id, name]) => `<button class="chip" data-r="${id}" aria-pressed="true">${name}</button>`).join('')}</div>
    <p class="note">Switch the rules off and on. Touch the sky, and you’re a falcon.</p>`);
  const cv = $('#c'), rule = { apart: true, same: true, close: true }; let falcon = null, birds = null;
  $('#k').onclick = (e) => { const id = e.target.dataset.r; if (id) { rule[id] = !rule[id]; e.target.setAttribute('aria-pressed', rule[id]); } };
  const at = (e) => { const r = cv.getBoundingClientRect(); falcon = [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = at; cv.onpointermove = (e) => { if (falcon || e.pointerType === 'mouse') at(e); };
  cv.onpointerup = cv.onpointerleave = cv.onpointercancel = () => { falcon = null; };
  return loop(cv, (dt) => {
    const [g, w, h] = pen(cv), k = Math.min(2, dt * 60);
    birds ??= Array.from({ length: COUNT }, () => { const a = Math.random() * 7; return { x: w * (0.3 + Math.random() * 0.4), y: h * (0.3 + Math.random() * 0.4), u: Math.cos(a) * 1.6, v: Math.sin(a) * 1.6 }; });
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#2B3A55'); sky.addColorStop(1, '#C98A6B'); g.fillStyle = sky; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill();
    for (const b of birds) {
      const near = []; // the seven nearest, however far away they are
      for (const o of birds) {
        if (o === b) continue;
        const d = (o.x - b.x) ** 2 + (o.y - b.y) ** 2;
        if (near.length < 7 || d < near[6][0]) { let i = near.length; while (i && near[i - 1][0] > d) i--; near.splice(i, 0, [d, o]); if (near.length > 7) near.pop(); }
      }
      let mx = 0, my = 0, mu = 0, mv = 0, ax = 0, ay = 0;
      for (const [d, o] of near) { mx += o.x - b.x; my += o.y - b.y; mu += o.u; mv += o.v; if (d < 150) { ax -= (o.x - b.x) / (d + 8); ay -= (o.y - b.y) / (d + 8); } }
      if (rule.close) { b.u += (mx / 7) * 0.0035 * k; b.v += (my / 7) * 0.0035 * k; }
      if (rule.same) { b.u += (mu / 7 - b.u) * 0.09 * k; b.v += (mv / 7 - b.v) * 0.09 * k; }
      if (rule.apart) { b.u += ax * 0.28 * k; b.v += ay * 0.28 * k; }
      b.u += (w / 2 - b.x) * 0.00022 * k + (Math.random() - 0.5) * 0.08; b.v += (h / 2 - b.y) * 0.0004 * k + (Math.random() - 0.5) * 0.08; // they don't want to leave
      if (falcon) { const dx = b.x - falcon[0], dy = b.y - falcon[1], d = Math.hypot(dx, dy) + 1; if (d < 90) { b.u += (dx / d) * (90 - d) * 0.012 * k; b.v += (dy / d) * (90 - d) * 0.012 * k; } }
      const speed = Math.hypot(b.u, b.v) || 1, want = Math.min(3.2, Math.max(1.3, speed)); b.u *= want / speed; b.v *= want / speed;
      b.nx = b.x + b.u * k; b.ny = b.y + b.v * k;
    }
    g.fillStyle = '#10141C';
    for (const b of birds) {
      b.x = b.nx; b.y = b.ny; const a = Math.atan2(b.v, b.u); g.save(); g.translate(b.x, b.y); g.rotate(a); g.beginPath(); g.moveTo(5, 0); g.lineTo(-3, 3); g.lineTo(-1.5, 0); g.lineTo(-3, -3); g.fill(); g.restore();
    }
    if (falcon) { g.fillStyle = ink; g.beginPath(); g.arc(falcon[0], falcon[1], 7, 0, 7); g.fill(); }
  });
}
