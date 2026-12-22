// A drop of water on a pan at different temperatures.
import { panel, pen, loop } from './kit.js';
// How long a small drop lasts, in seconds (roughly, after Boutigny and others).
const T = [[60, 300], [80, 160], [100, 60], [120, 12], [145, 3], [168, 0.6], [185, 25], [202, 152], [240, 130], [300, 95], [350, 75]];
export default function pan(box, { color }) {
  const $ = panel(box, `<canvas class="wide" id="c" role="img" aria-label="A drop of water on a hot pan, from the side"></canvas><label class="slide"><span>The pan is at <b id="t"></b></span><input type="range" min="60" max="350" step="1" value="150" aria-label="Temperature of the pan"></label><p class="big"><b id="k"></b> <span id="w"></span></p><p class="note" id="n"></p>`);
  const cv = $('#c'), life = (t) => { let i = 1; while (T[i][0] < t) i++; const [a, x] = T[i - 1], [b, y] = T[i]; return Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * (t - a) / (b - a)); }; let left = 1, x = 0.5, v = 0.2, puffs = [], rest = 0;
  const say = () => { const t = +$('input').value, s = life(t); $('#t').textContent = `${t} °C`; $('#k').textContent = s < 1 ? 'Gone at once' : s > 90 ? `${Math.round(s / 30) / 2} minutes` : `${Math.round(s)} seconds`; $('#w').textContent = s < 1 ? '' : 'before it’s gone'; $('#n').textContent = t < 100 ? 'It spreads out flat and dries slowly.' : t < 160 ? 'It boils, hisses and spits.' : t < 180 ? 'This is the worst place for a drop to be.' : t < 195 ? 'Something’s changing. It’s starting to lift off.' : 'It’s floating on its own steam. The gap’s about as thick as a hair.'; left = 1; rest = 0; };
  $('input').oninput = say; say();
  return loop(cv, (dt, now) => {
    const [g, w, h] = pen(cv), t = +$('input').value, s = life(t), fl = t >= 190, y0 = h - 34; if (rest > 0) { rest -= dt; if (rest <= 0) { left = 1; x = 0.3 + Math.random() * 0.4; v = (Math.random() < 0.5 ? -1 : 1) * (0.15 + Math.random() * 0.2); } } else { left -= dt / Math.max(0.35, Math.min(s, 400) * (s > 20 ? 0.25 : 1)); if (left <= 0) { rest = 0.9; } }
    const hot = Math.max(0, (t - 100) / 250), gr = g.createLinearGradient(0, y0, 0, h); gr.addColorStop(0, `rgb(${70 + 150 * hot},${76 + 10 * hot},${82 - 40 * hot})`); gr.addColorStop(1, '#22282C'); g.fillStyle = gr; g.beginPath(); g.roundRect(0, y0, w, 20, 5); g.fill();
    if (left > 0 && rest <= 0) {
      const r = 23 * Math.cbrt(Math.max(left, 0.02)); if (fl) { x += v * dt; if (x < 0.12 || x > 0.88) { v = -v; x = Math.max(0.12, Math.min(0.88, x)); } } const X = x * w, wob = fl ? 1 + 0.06 * Math.sin(now * 13) : t > 100 ? 1 + 0.12 * Math.sin(now * 40) * Math.random() : 1, wide = (fl ? 1.12 : t < 100 ? 2 : 1.6) * r * wob, tall = (fl ? 0.92 : t < 100 ? 0.42 : 0.6) * r / wob, Y = y0 - tall * (fl ? 1 : 0) - (fl ? 5 : 0);
      if (fl) { g.fillStyle = 'rgba(230,240,245,.25)'; g.fillRect(X - wide * 0.8, y0 - 5, wide * 1.6, 5); } const q = g.createRadialGradient(X - wide * 0.3, Y - tall * 0.5, 1, X, Y, wide); q.addColorStop(0, '#E8F6FF'); q.addColorStop(1, '#4E8FB8'); g.fillStyle = q; g.beginPath(); g.ellipse(X, Y, wide, tall, 0, fl ? 0 : Math.PI, fl ? 7 : 2 * Math.PI); g.fill();
      if (Math.random() < dt * (t < 100 ? 2 : fl ? 8 : 60)) puffs.push([X + (Math.random() - 0.5) * wide * 2, y0 - tall, 1, t > 100 && !fl ? 90 : 26]);
    }
    puffs = puffs.filter((p) => { p[2] -= dt * 0.9; p[1] -= dt * p[3]; g.fillStyle = `rgba(225,232,236,${0.22 * Math.max(p[2], 0)})`; g.beginPath(); g.arc(p[0], p[1], 4 + (1 - p[2]) * 12, 0, 7); g.fill(); return p[2] > 0; });
  });
}
