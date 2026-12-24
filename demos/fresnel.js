// Take the useless glass out of a lens, ring by ring, and see that it still gathers the light.
import { panel, pen, sized } from './kit.js';

export default function fresnel(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" role="img" aria-label="A lens from the side, with light from a lamp leaving it in straight, level rays"></canvas>
    <label class="slide"><span>Rings on each side: <b id="l"></b></span><input type="range" id="s" min="1" max="8" value="1"></label>
    <p class="note" id="n" style="min-height:2.8em" aria-live="polite"></p>`);
  const DEEP = 74; // thickness in the middle of the whole lens
  /** The curved face of the full lens: thickness at height k, from 0 in the middle to 1 at the rim. */
  const full = (k) => DEEP * (Math.sqrt(1 - 0.75 * k * k) - 0.5) * 2;
  /** The same face, with the glass behind each ring taken out. */
  const cut = (k, rings) => { const ring = Math.min(rings - 1, Math.floor(k * rings)); return full(k) - full((ring + 1) / rings); };
  function draw() {
    const rings = Number($('#s').value), [g, w, h] = pen($('#c')), mid = h / 2, half = h / 2 - 14, flat = w * 0.42, lamp = w * 0.08;
    g.strokeStyle = color; g.globalAlpha = 0.75; g.lineWidth = 1.5;
    for (let i = -5; i <= 5; i++) { const y = mid + (i / 5.6) * half; g.beginPath(); g.moveTo(lamp, mid); g.lineTo(flat, y); g.lineTo(w, y); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = '#F7E7B0'; g.beginPath(); g.arc(lamp, mid, 6, 0, 7); g.fill();
    g.beginPath(); g.moveTo(flat, mid - half);
    const face = (k, from) => flat + 7 + cut(k, from);
    for (let r = rings - 1; r >= 0; r--) for (let i = 20; i >= 0; i--) { const k = (r + Math.min(i / 20, 0.9999)) / rings; g.lineTo(face(k, rings), mid - k * half); }
    for (let r = 0; r < rings; r++) for (let i = 0; i <= 20; i++) { const k = (r + Math.min(i / 20, 0.9999)) / rings; g.lineTo(face(k, rings), mid + k * half); }
    g.lineTo(flat, mid + half); g.closePath(); g.fillStyle = 'rgba(190,225,240,.34)'; g.strokeStyle = ink; g.lineWidth = 2; g.fill(); g.stroke();
  }
  function show() {
    const rings = Number($('#s').value), area = (r) => { let a = 0; for (let i = 0; i < 400; i++) a += 7 + cut((i + 0.5) / 400, r); return a; };
    const left = Math.round((area(rings) / area(1)) * 100);
    $('#l').textContent = rings;
    $('#n').textContent = rings === 1 ? 'An ordinary lens. Light from the lamp leaves it in level rays.' : `Every bit of the surface has the same slope as before, so the rays leave just as they did. Only about ${left}% of the glass is left in this slice.`;
    draw();
  }
  $('#s').oninput = show; show(); return sized($('#c'), draw);
}
