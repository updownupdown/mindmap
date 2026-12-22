// Measure a wiggly coast with rulers of different lengths.
import { panel, dice } from './kit.js';
export default function coast(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 210" role="img" aria-label="An island whose coast is being measured with straight rulers"></svg>
    <label class="slide"><span>Your ruler <b id="r"></b></span><input type="range" min="0" max="6" step="1" value="0" aria-label="Length of the ruler"></label><p class="big"><b id="k"></b> <span>length of the coast</span></p><p class="note" id="n"></p>`);
  const R = dice(12); let pts = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 2 * Math.PI; return [160 + Math.cos(a) * (104 + R() * 30), 105 + Math.sin(a) * (62 + R() * 18)]; });
  for (let k = 0; k < 9; k++) pts = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], o = (R() - 0.5) * 0.74, t = 0.5 + (R() - 0.5) * 0.2; return [p, [p[0] + dx * t - dy * o, p[1] + dy * t + dx * o]]; });
  const KM = [200, 100, 50, 25, 12, 6, 3], SC = 4.6, land = `M${pts.filter((_, i) => i % 2 === 0).map((p) => p.map((v) => v.toFixed(1))).join('L')}Z`;
  function show() {
    const km = KM[+$('input').value], u = km / SC, out = [pts[0]]; let cur = pts[0];
    for (let i = 1; i < pts.length; i++) { if (Math.hypot(pts[i][0] - cur[0], pts[i][1] - cur[1]) >= u) { const a = pts[i - 1], b = pts[i]; let lo = 0, hi = 1; for (let q = 0; q < 12; q++) { const m = (lo + hi) / 2; if (Math.hypot(a[0] + (b[0] - a[0]) * m - cur[0], a[1] + (b[1] - a[1]) * m - cur[1]) < u) lo = m; else hi = m; } cur = [a[0] + (b[0] - a[0]) * hi, a[1] + (b[1] - a[1]) * hi]; out.push(cur); i--; if (out.length > 4000) break; } }
    const rest = Math.hypot(cur[0] - pts[0][0], cur[1] - pts[0][1]), L = (out.length - 1) * km + rest * SC; $('svg').innerHTML = `<path d="${land}" fill="#33443A"/><path d="M${out.map((p) => p.map((v) => v.toFixed(1))).join('L')}Z" fill="none" stroke="${color}" stroke-width="${km > 20 ? 2.6 : 1.6}" stroke-linejoin="round"/>${km >= 25 ? out.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${ink}"/>`).join('') : ''}`;
    $('#r').textContent = `${km} km`; $('#k').textContent = `${Math.round(L / 10) * 10 >= 1000 ? (Math.round(L / 10) * 10).toLocaleString('en-CA') : Math.round(L / 10) * 10} km`; $('#n').textContent = km === 200 ? 'A long ruler steps straight across the bays.' : km > 10 ? 'A shorter ruler goes into the bays, and finds more coast.' : 'And there’s no reason to stop here. Next come the rocks, and then the pebbles.';
  }
  $('input').oninput = show; show();
}
