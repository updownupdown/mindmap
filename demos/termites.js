// Termites with no plan: wander, pick up a chip, put it down next to another one.
import { panel, pen, loop, dice, playLabel, still } from './kit.js';
const W = 64, H = 36, N = 90;
export default function termites(box, { color, ink }) {
  const $ = panel(box, `
    <canvas class="wide" id="c" style="height:190px" aria-label="Termites moving wood chips about"></canvas>
    <button class="btn wide main" id="go"></button><button class="btn wide" id="re">Scatter the chips again</button>
    <p class="note" id="n"></p>`);
  let chip, ants, on = false, seed = 5, t = 0;
  const near = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], at = (x, y) => ((y + H) % H) * W + ((x + W) % W);
  let r = dice(1);
  function reset() { r = dice(seed++); t = 0; chip = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) chip[i] = r() < 0.16 ? 1 : 0; ants = Array.from({ length: N }, () => ({ x: (r() * W) | 0, y: (r() * H) | 0, d: (r() * 8) | 0, load: 0, rest: 0 })); }
  function step() {
    t++;
    for (const a of ants) {
      if (r() < 0.35) a.d = (a.d + (r() < 0.5 ? 1 : 7)) % 8;
      const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]][a.d];
      a.x = (a.x + D[0] + W) % W; a.y = (a.y + D[1] + H) % H; if (a.rest) { a.rest--; continue; }
      const i = at(a.x, a.y), n = near.filter(([p, q]) => chip[at(a.x + p, a.y + q)]).length;
      if (!a.load && chip[i] && r() < ((8 - n) / 8) ** 3) { chip[i] = 0; a.load = 1; a.rest = 6; a.d = (a.d + 4) % 8; }
      else if (a.load && !chip[i] && n >= 2 && r() < (n / 5) ** 2) { chip[i] = 1; a.load = 0; a.rest = 12; a.d = (a.d + 4) % 8; }
    }
  }
  function piles() { const seen = new Uint8Array(W * H); let n = 0; for (let i = 0; i < W * H; i++) if (chip[i] && !seen[i]) { let s = 0; const q = [i]; seen[i] = 1; while (q.length) { const p = q.pop(); s++; for (const [dx, dy] of near) { const k = at((p % W) + dx, ((p / W) | 0) + dy); if (chip[k] && !seen[k]) { seen[k] = 1; q.push(k); } } } if (s > 3) n++; } return n; }
  function draw() {
    const [g, w, h] = pen($('#c')), s = Math.min(w / W, h / H), ox = (w - s * W) / 2, oy = (h - s * H) / 2;
    g.fillStyle = color; for (let i = 0; i < W * H; i++) if (chip[i]) g.fillRect(ox + (i % W) * s, oy + ((i / W) | 0) * s, s * 0.9, s * 0.9);
    for (const a of ants) { g.fillStyle = a.load ? color : ink; g.globalAlpha = 0.8; g.beginPath(); g.arc(ox + (a.x + 0.5) * s, oy + (a.y + 0.5) * s, s * 0.42, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  const label = () => { $('#go').innerHTML = playLabel(on, 'Let them loose'); $('#n').textContent = t < 5 ? 'Ninety termites, and chips scattered everywhere. No one’s in charge.' : `Groups of chips: ${piles()}. Nobody has told them to make piles.`; };
  $('#go').onclick = () => { on = !on; label(); }; $('#re').onclick = () => { reset(); draw(); label(); };
  reset(); label(); let f = 0;
  return loop($('#c'), () => { if (on) for (let i = 0; i < (still() ? 40 : 10); i++) step(); draw(); if (on && ++f % 30 === 0) label(); });
}
