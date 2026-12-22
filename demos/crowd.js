// The wisdom of the crowd: guess the beans, then see how a simulated crowd does.
import { panel, pen, sized, dice } from './kit.js';
export default function crowd(box, { color, ink }) {
  const TRUE = 317, $ = panel(box, `
    <canvas class="square" style="max-width:300px" role="img" aria-label="A jar full of beans"></canvas>
    <label class="slide"><span>Your guess <b id="g"></b></span><input type="range" min="50" max="900" step="1" value="200" aria-label="Your guess"></label>
    <button class="btn wide main" id="go">That’s my guess</button>
    <div id="res" hidden><canvas class="wide" style="height:110px" role="img" aria-label="Everyone’s guesses, with the crowd’s middle guess and the true number"></canvas><p class="big" style="margin-top:12px"><b id="t"></b> <span id="s"></span></p></div>`);
  const cv = $('canvas'), r = dice(11), beans = [];
  for (let tries = 0; beans.length < TRUE && tries < 90000; tries++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.455, b = { x: 0.5 + d * Math.cos(a), y: 0.5 + d * Math.sin(a), t: r() * 3.14, c: Math.floor(r() * 3) }, lim = tries < 60000 ? 0.0021 : 0.0015; if (beans.every((o) => (o.x - b.x) ** 2 + (o.y - b.y) ** 2 > lim * 0.85)) beans.push(b); }
  while (beans.length < TRUE) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.455; beans.push({ x: 0.5 + d * Math.cos(a), y: 0.5 + d * Math.sin(a), t: r() * 3.14, c: Math.floor(r() * 3) }); }
  function jar() { const [g, w] = pen(cv); g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 1, 0, 7); g.fillStyle = '#1D2125'; g.fill(); beans.forEach((b) => { g.beginPath(); g.ellipse(b.x * w, b.y * w, w * 0.021, w * 0.0135, b.t, 0, 7); g.fillStyle = [color, ink, '#D8CFC0'][b.c]; g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.stroke(); }); }
  let guess = 200, all = null, mid = 0;
  function make() { const q = () => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / 0.707; }; all = Array.from({ length: 200 }, () => Math.round(TRUE * Math.exp(q() * 0.42 + 0.015))); all.push(guess); const o = [...all].sort((a, b) => a - b); mid = o[100]; }
  function plot() {
    if (!all) return; const c = $('#res canvas'), [g, w, h] = pen(c), X = (v) => 6 + (w - 12) * Math.min(1, v / 950), bins = {};
    all.forEach((v, i) => { const k = Math.round(X(v) / 7); bins[k] = (bins[k] || 0) + 1; g.beginPath(); g.arc(k * 7, h - 20 - bins[k] * 5.2, 2.4, 0, 7); g.fillStyle = i === 200 ? '#FFF' : color; g.globalAlpha = i === 200 ? 1 : 0.65; g.fill(); }); g.globalAlpha = 1;
    [[TRUE, '#B9E769'], [mid, ink], [guess, '#FFFFFF']].forEach(([v, k]) => { g.fillStyle = k; g.fillRect(X(v) - 1, h - 20, 2, 14); });
  }
  const off = (v) => `${Math.round(Math.abs(v - TRUE) / TRUE * 100)}%`;
  $('input').oninput = (e) => { guess = +e.target.value; $('#g').textContent = guess; }; $('#g').textContent = guess;
  $('#go').onclick = () => { make(); $('#res').hidden = false; plot(); const beat = all.slice(0, 200).filter((v) => Math.abs(v - TRUE) > Math.abs(mid - TRUE)).length; $('#t').textContent = `${TRUE} beans`; $('#s').textContent = `You were out by ${off(guess)}. The middle guess of 200 made-up people, whose mistakes go both ways, was ${mid}, out by ${off(mid)}. It beat ${beat} of the 200.`; };
  const end = sized(cv, () => { jar(); plot(); }); return end;
}
