// Huygens's two clocks: on their own they drift apart; on one beam they pull each other into opposite swings.
import { panel, loop, still } from './kit.js';
export default function clocks(box, { color, ink }) {
  const clock = (x, id, c) => `<g transform="translate(${x} 34)"><rect x="-34" y="0" width="68" height="126" rx="12" fill="#1D2125"/><circle cy="28" r="20" fill="#F3F1EC"/><path d="M0 28 V15 M0 28 L9 33" stroke="#0B0C0E" stroke-width="2.500" stroke-linecap="round"/><g id="${id}"><path d="M0 52 V108" stroke="${c}" stroke-width="3"/><circle cy="108" r="10" fill="${c}"/></g></g>`;
  const $ = panel(box, `
    <svg viewBox="0 0 320 176" role="img" aria-label="Two pendulum clocks side by side"><rect id="beam" x="40" y="22" width="240" height="10" rx="5" fill="#5C6470"/>${clock(95, 'a', color)}${clock(225, 'b', ink)}</svg>
    <canvas class="wide" style="height:64px" role="img" aria-label="How far apart the two swings are over time"></canvas>
    <button class="btn wide" id="on" aria-pressed="false"></button>
    <p class="note" id="n"></p>`);
  let on = false, p = 0.2, q = 0, trail = [], count = 0;
  const cv = $('canvas');
  function step(dt) {
    const w = 3.6, gap = 0.11, k = on ? 0.55 : 0, d = p - q;
    p += dt * (w + gap / 2 + k / 2 * Math.sin(d)); q += dt * (w - gap / 2 - k / 2 * Math.sin(d));
    const sway = on ? (Math.sin(p) + Math.sin(q)) * 1.6 : 0;
    $('#a').setAttribute('transform', `rotate(${18 * Math.sin(p)} 0 52)`); $('#b').setAttribute('transform', `rotate(${18 * Math.sin(q)} 0 52)`); $('#beam').setAttribute('transform', `translate(${sway} 0)`);
    if (++count % 6 === 0) { trail.push((1 - Math.cos(p - q)) / 2); if (trail.length > 160) trail.shift(); graph(); say(); }
  }
  function graph() {
    const w = cv.clientWidth, h = cv.clientHeight, s = Math.min(3, devicePixelRatio || 1); if (!w) return; cv.width = w * s; cv.height = h * s; const g = cv.getContext('2d'); g.scale(s, s);
    g.font = '13px Outfit, sans-serif'; g.fillStyle = '#A9AFB3'; g.fillText('Opposite', 0, 12); g.fillText('Together', 0, h - 4);
    g.beginPath(); trail.forEach((v, i) => { const x = 66 + (w - 66) * i / 160, y = h - 6 - v * (h - 14); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.strokeStyle = ink; g.lineWidth = 2; g.stroke();
  }
  function say() {
    const far = (1 - Math.cos(p - q)) / 2; $('#n').textContent = !on ? 'On separate walls, one clock runs a hair faster. They slide in and out of step.' : far > 0.93 ? 'Locked. When one swings left, the other swings right, and the beam barely moves.' : 'Each swing shakes the beam a little, and the other clock feels it.';
  }
  const label = () => { $('#on').textContent = on ? 'Put them on separate walls' : 'Hang them from one beam'; $('#on').setAttribute('aria-pressed', String(on)); $('#beam').style.opacity = on ? 1 : 0; };
  $('#on').onclick = () => { on = !on; label(); if (still()) { for (let i = 0; i < 1500; i++) step(0.02); } say(); };
  label(); say(); step(0);
  return still() ? undefined : loop($('svg'), step);
}
