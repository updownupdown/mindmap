// Schelling's model: two kinds of people who'd each like a few neighbours like themselves.
import { panel, pen, sized, still, dice } from './kit.js';
export default function neighbours(box, { ink }) {
  const N = 26, $ = panel(box, `
    <canvas class="square" role="img" aria-label="A town of two colours of household"></canvas>
    <p class="big"><b id="pc"></b> <span id="s"></span></p>
    <label class="slide"><span>Each wants at least <b id="w"></b> of neighbours like them</span><input type="range" min="0" max="75" step="5" value="30" aria-label="Share of similar neighbours that each household wants"></label>
    <button class="btn wide" id="go">Let people move</button>
    <div class="chips"><button class="chip" id="mix">Mix them up again</button></div>`);
  const cv = $('canvas'), OTHER = '#6FD3FF'; let g = [], want = 0.3, timer = 0, seed = 7, turns = 0;
  const near = (i) => { const x = i % N, y = Math.floor(i / N), out = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < N && Y < N && g[Y * N + X]) out.push(g[Y * N + X]); } return out; };
  const alike = (i, k = g[i]) => { const n = near(i); return n.length ? n.filter((v) => v === k).length / n.length : 1; };
  const sad = () => g.map((v, i) => i).filter((i) => g[i] && alike(i) < want);
  function draw() {
    const [c, w] = pen(cv), s = w / N;
    g.forEach((v, i) => { const x = (i % N) * s, y = Math.floor(i / N) * s; c.fillStyle = v === 1 ? ink : v === 2 ? OTHER : '#15181B'; c.beginPath(); c.roundRect(x + 1, y + 1, s - 2, s - 2, s * 0.3); c.fill(); });
  }
  function say() {
    const f = g.map((v, i) => i).filter((i) => g[i]), m = f.reduce((s, i) => s + alike(i), 0) / f.length, u = sad().length;
    $('#pc').textContent = `${Math.round(m * 100)}% alike`; $('#w').textContent = `${Math.round(want * 100)}%`;
    $('#s').textContent = timer ? `${u} still want to move.` : u ? `is the average street. ${u} households want to move.` : 'is the average street, and everyone is content.';
    $('#go').textContent = timer ? 'Stop' : 'Let people move'; $('#go').disabled = !timer && !u;
  }
  function mix() { const r = dice(seed++); g = Array.from({ length: N * N }, (_, i) => (i < N * N * 0.12 ? 0 : i % 2 + 1)); for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [g[i], g[j]] = [g[j], g[i]]; } halt(); draw(); say(); }
  const halt = () => { clearInterval(timer); timer = 0; };
  function step() {
    const list = sad(); if (!list.length || ++turns > 160) { halt(); say(); return; }
    list.sort(() => Math.random() - 0.5).slice(0, Math.max(6, list.length / 4)).forEach((i) => { const free = g.map((v, j) => j).filter((j) => !g[j]), k = g[i]; g[i] = 0; const ok = free.filter((j) => alike(j, k) >= want), to = (ok.length ? ok : free)[Math.floor(Math.random() * (ok.length || free.length))]; g[to] = k; });
    draw(); say();
  }
  $('#go').onclick = () => { if (timer) { halt(); say(); return; } turns = 0; if (still()) { for (let i = 0; i < 160 && sad().length; i++) step(); say(); return; } timer = setInterval(step, 90); say(); };
  $('#mix').onclick = mix; $('input').oninput = (e) => { want = e.target.value / 100; turns = 0; say(); };
  mix(); const end = sized(cv, draw); return () => { end(); halt(); };
}
