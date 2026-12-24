// Sunlight through thin and thick air.
import { panel } from './kit.js';
export default function sunset(box) {
  const $ = panel(box, `<svg viewBox="0 0 320 190" style="overflow:hidden;border-radius:12px" role="img" aria-label="A sky with the sun in it, changing colour as it sinks"></svg><label class="slide"><span>Height of the sun <b id="h"></b></span><input type="range" min="0" max="90" step="1" value="60" aria-label="Height of the sun in degrees"></label><div class="ends"><span>Air in the way <b id="m"></b></span><span>Blue that gets through <b id="b"></b></span></div>`);
  const L = [630, 540, 460], tau = L.map((l) => 0.1 * (550 / l) ** 4), rgb = (c) => `rgb(${c.map((v) => Math.round(255 * Math.min(1, Math.max(0, v)) ** 0.45)).join(',')})`;
  function show() {
    const h = +$('input').value, m = 1 / (Math.sin(h * Math.PI / 180) + 0.50572 * (h + 6.07995) ** -1.6364), through = tau.map((t) => Math.exp(-t * m)), top = Math.max(...through), sun = through.map((v) => 0.35 * v / top + 0.65 * v / top), dim = Math.min(1, 0.25 + m ** -0.4), x = Math.max(0, 1 - h / 22);
    const zen = tau.map((t, i) => (1 - Math.exp(-t * 1.6)) * Math.exp(-t * m * 0.18) * 1.15 * dim), low = tau.map((t, i) => (0.45 * (1 - x) * (1 - Math.exp(-t * 6)) + x * 1.5 * through[i] ** 0.62) * dim), y = 160 - h * 1.55, r = 15;
    $('svg').innerHTML = `<defs><linearGradient id="ssk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(zen)}"/><stop offset=".45" stop-color="${rgb(zen.map((v, i) => v * 0.65 + low[i] * 0.35))}"/><stop offset="1" stop-color="${rgb(low)}"/></linearGradient><radialGradient id="ssg"><stop offset="0" stop-color="${rgb(sun)}" stop-opacity=".9"/><stop offset="1" stop-color="${rgb(sun)}" stop-opacity="0"/></radialGradient></defs><path d="M0 0H320V190H0Z" fill="url(#ssk)"/><circle cx="160" cy="${y}" r="${44 + 40 * x}" fill="url(#ssg)"/><circle cx="160" cy="${y}" r="${r}" fill="${rgb(sun)}"/><path d="M0 164Q70 146 130 162T250 158 320 164V190H0Z" fill="#101614"/>`;
    $('#h').textContent = h ? `${h}°` : 'on the horizon'; $('#m').textContent = `${m < 10 ? m.toFixed(1) : Math.round(m)}×`; $('#b').textContent = through[2] < 0.01 ? 'under 1%' : `${Math.round(100 * through[2])}%`;
  }
  $('input').oninput = show; show();
}
