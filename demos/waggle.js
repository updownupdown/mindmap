// Read the dance: move the flowers, and the bee on the comb changes her tune.
import { panel, pen, loop } from './kit.js';
export default function waggle(box, { color, ink }) {
  const $ = panel(box, `
    <canvas class="wide" id="c" style="height:200px" aria-label="On the left a field with the sun, a hive and flowers. On the right a bee dancing on the comb."></canvas>
    <label class="slide"><span>Direction <b id="a"></b></span><input id="A" type="range" min="-150" max="150" step="10" value="50" aria-label="Angle between the sun and the flowers"></label>
    <label class="slide"><span>Distance <b id="d"></b></span><input id="D" type="range" min="200" max="3000" step="100" value="1200" aria-label="Distance to the flowers"></label>
    <p class="note" id="n"></p>`);
  const cv = $('#c'); let phase = 0, side = 1, run = 0;
  const val = () => [+$('#A').value, +$('#D').value];
  function show() {
    const [a, d] = val(); $('#a').textContent = a === 0 ? 'straight at the sun' : `${Math.abs(a)}° ${a > 0 ? 'right' : 'left'} of the sun`; $('#d').textContent = d < 1000 ? `${d} m` : `${(d / 1000).toFixed(1)} km`;
    $('#n').textContent = `She waggles for about ${(d / 1000).toFixed(1)} seconds, ${a === 0 ? 'straight up' : `${Math.abs(a)}° to the ${a > 0 ? 'right' : 'left'} of straight up`}. On the comb, up stands for the sun.`;
  }
  $('#A').oninput = $('#D').oninput = () => { phase = 0; run = 0; show(); };
  function bee(g, x, y, rot, s) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = 'rgba(255,255,255,.55)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 6, 2, 4, 9, k * -0.5, 0, 7); g.fill(); } g.fillStyle = '#F2B52E'; g.beginPath(); g.ellipse(0, 3, 5, 10, 0, 0, 7); g.fill(); g.fillStyle = '#241B0A'; for (const k of [1, 6]) g.fillRect(-4.6, k, 9.2, 2.6); g.beginPath(); g.arc(0, -8, 4, 0, 7); g.fill(); g.restore(); }
  function draw(dt) {
    const [g, w, h] = pen(cv), [a, d] = val(), half = w / 2, r = a * Math.PI / 180;
    g.fillStyle = '#1C2A1E'; g.beginPath(); g.roundRect(0, 0, half - 6, h, 14); g.fill(); g.fillStyle = '#33260F'; g.beginPath(); g.roundRect(half + 6, 0, half - 6, h, 14); g.fill();
    const hx = half / 2 - 3, hy = h * 0.55, len = 16 + 50 * d / 3000;
    g.strokeStyle = 'rgba(255,214,90,.5)'; g.setLineDash([3, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, 26); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#FFD65A'; g.beginPath(); g.arc(hx, 20, 11, 0, 7); g.fill();
    const fx = hx + Math.sin(r) * len, fy = hy - Math.cos(r) * len; g.strokeStyle = ink; g.beginPath(); g.moveTo(hx, hy); g.lineTo(fx, fy); g.stroke();
    g.fillStyle = '#C98F3E'; g.beginPath(); g.roundRect(hx - 8, hy - 7, 16, 14, 4); g.fill();
    g.fillStyle = color; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(fx + Math.cos(i * 1.257) * 5, fy + Math.sin(i * 1.257) * 5, 4, 0, 7); g.fill(); } g.fillStyle = '#FFF'; g.beginPath(); g.arc(fx, fy, 3, 0, 7); g.fill();
    // comb
    g.strokeStyle = 'rgba(242,181,46,.22)'; g.lineWidth = 1.2; g.save(); g.beginPath(); g.roundRect(half + 6, 0, half - 6, h, 14); g.clip();
    for (let y = 0, j = 0; y < h + 12; y += 13.5, j++) for (let x = half + (j % 2 ? 8 : 0); x < w + 12; x += 15.6) { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + 8.6 * Math.sin(i * Math.PI / 3), y + 8.6 * Math.cos(i * Math.PI / 3)); g.closePath(); g.stroke(); }
    const cx = half + 6 + (half - 6) / 2, cy = h / 2, L = 24 + 34 * d / 3000, u = [Math.sin(r), -Math.cos(r)], tw = 0.35 + d / 1000, tb = 1.3;
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, 12); g.stroke(); g.setLineDash([]); g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - u[0] * L / 2, cy - u[1] * L / 2); g.lineTo(cx + u[0] * L / 2, cy + u[1] * L / 2); g.stroke();
    phase += dt; let x, y, rot;
    if (!run) { const k = Math.min(1, phase / tw), wob = Math.sin(phase * 80) * 3; x = cx + u[0] * L * (k - 0.5) - u[1] * wob; y = cy + u[1] * L * (k - 0.5) + u[0] * wob; rot = r + Math.sin(phase * 80) * 0.25; if (k >= 1) { run = 1; phase = 0; } } else {
      const k = Math.min(1, phase / tb), t = Math.PI * k, n = [-u[1] * side, u[0] * side], R = L * 0.55 + 12; x = cx + u[0] * L / 2 * Math.cos(t) + n[0] * R * Math.sin(t); y = cy + u[1] * L / 2 * Math.cos(t) + n[1] * R * Math.sin(t);
      const vx = -u[0] * L / 2 * Math.sin(t) + n[0] * R * Math.cos(t), vy = -u[1] * L / 2 * Math.sin(t) + n[1] * R * Math.cos(t); rot = Math.atan2(vx, -vy); if (k >= 1) { run = 0; phase = 0; side = -side; }
    }
    bee(g, x, y, rot, 1.15); g.restore();
    g.fillStyle = 'rgba(243,241,236,.75)'; g.font = '13px Outfit, sans-serif'; g.fillText('The field', 10, h - 10); g.fillText('The comb', half + 16, h - 10);
  }
  show(); return loop(cv, (dt) => draw(dt));
}
