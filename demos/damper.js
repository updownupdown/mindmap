// A tower in the wind, with a heavy pendulum at the top that can be locked or let loose.
import { panel, pen, loop } from './kit.js';
const TOWER = 2.1, SHARE = 0.03; // the tower's own rhythm (radians a second), and the ball's share of its weight

export default function damper(box, { color, ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" role="img" aria-label="A tower swaying, and a line that records how far"></canvas>
    <button class="btn wide main" id="go"></button>
    <p class="note" id="n" style="min-height:2.8em" aria-live="polite"></p>`);
  let loose = false, x = 0, v = 0, y = 0, u = 0, clock = 0, trail = [];
  const cv = $('#c');
  // The ball is tuned a touch slower than the tower and has some friction, the classic recipe for this kind of damper.
  const pace = TOWER / (1 + SHARE), drag = 2 * pace * Math.sqrt((3 * SHARE) / (8 * (1 + SHARE)));
  function push(dt) {
    const steps = 8, d = dt / steps;
    for (let i = 0; i < steps; i++) {
      clock += d;
      const wind = 0.16 * Math.sin(TOWER * clock), pull = loose ? pace * pace * (y - x) + drag * (u - v) : 0;
      v += (wind - TOWER * TOWER * x - 0.05 * v + SHARE * pull) * d; x += v * d;
      if (loose) { u += -pull * d; y += u * d; } else { y = x; u = v; }
    }
  }
  function show() {
    $('#go').textContent = loose ? 'Lock the ball' : 'Let the ball swing';
    $('#n').textContent = loose ? 'The ball lags behind the tower, and pulls it back each time. Much less sway is left.' : 'The ball’s locked in place. The wind pushes in just the tower’s own rhythm, and the sway builds up.';
  }
  $('#go').onclick = () => { loose = !loose; show(); }; show();
  for (let i = 0; i < 600; i++) push(0.05);
  return loop(cv, (dt) => {
    push(dt); trail.push(x); if (trail.length > 260) trail.shift();
    const [g, w, h] = pen(cv), base = h - 14, top = 30, foot = w * 0.3, lean = x * 42, reach = y * 42;
    g.strokeStyle = '#4A545B'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, base); g.lineTo(w * 0.6, base); g.stroke();
    const at = (k) => foot + lean * k * k; // a tower bends more towards the top
    g.fillStyle = '#2A3237'; g.strokeStyle = '#8C979E'; g.beginPath();
    for (let i = 0; i <= 12; i++) g.lineTo(at(i / 12) - 26 + i * 0.7, base - (base - top) * (i / 12));
    for (let i = 12; i >= 0; i--) g.lineTo(at(i / 12) + 26 - i * 0.7, base - (base - top) * (i / 12));
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#C9CED1'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(at(1), top + 4); g.lineTo(foot + reach * 0.9, top + 44); g.stroke();
    g.fillStyle = color; g.strokeStyle = ink; g.beginPath(); g.arc(foot + reach * 0.9, top + 48, 11, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = ink; g.lineWidth = 2; g.beginPath();
    trail.forEach((s, i) => g.lineTo(w * 0.62 + (i / 260) * w * 0.36, h / 2 - s * 60)); g.stroke();
    g.fillStyle = '#A9AFB3'; g.font = '13px Outfit, sans-serif'; g.textAlign = 'center'; g.fillText('sway over time', w * 0.8, h - 14);
  });
}
