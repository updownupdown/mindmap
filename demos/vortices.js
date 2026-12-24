// Air flowing past a post. A small lattice Boltzmann simulation.
import { panel, pen, loop } from './kit.js';
const W = 168, H = 60, U = 0.1, D = 11, EX = [0, 1, 0, -1, 0, 1, -1, -1, 1], EY = [0, 0, 1, 0, -1, 1, 1, -1, -1], WT = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36], OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];
export function flow() {
  let f = new Float32Array(9 * W * H), f2 = new Float32Array(9 * W * H); const ux = new Float32Array(W * H), uy = new Float32Array(W * H), wall = new Uint8Array(W * H);
  const eq = (i, r, x, y) => { const c = 3 * (EX[i] * x + EY[i] * y); return WT[i] * r * (1 + c + 0.5 * c * c - 1.5 * (x * x + y * y)); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y * W + x; wall[c] = Math.hypot(x - 32, y - H / 2 + 0.5) < D / 2 ? 1 : 0; const v = x > 32 ? 0.03 * Math.sin(x / 7) * Math.exp(-(((y - H / 2) / 9) ** 2)) : 0; for (let i = 0; i < 9; i++) f[c * 9 + i] = eq(i, 1, U, v); }
  function step(om) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = y * W + x, k = c * 9; if (wall[c]) { ux[c] = uy[c] = 0; for (let i = 1; i < 9; i++) { const n = ((y + EY[i] + H) % H) * W + x + EX[i]; f2[n * 9 + i] = f[k + OPP[i]]; } continue; }
      let r = 0, a = 0, b = 0; for (let i = 0; i < 9; i++) { const v = f[k + i]; r += v; a += v * EX[i]; b += v * EY[i]; } a /= r; b /= r; if (x === 0) { r = 1; a = U; b = 0; } ux[c] = a; uy[c] = b; const s = 1 - 1.5 * (a * a + b * b);
      for (let i = 0; i < 9; i++) { const X = x + EX[i], q = 3 * (EX[i] * a + EY[i] * b), e = WT[i] * r * (s + q + 0.5 * q * q); if (X < 0 || X >= W) continue; f2[(((y + EY[i] + H) % H) * W + X) * 9 + i] = x === 0 ? e : f[k + i] + om * (e - f[k + i]); }
    }
    for (let y = 0; y < H; y++) { const c = (y * W + W - 1) * 9; for (let i = 0; i < 9; i++) f2[c + i] = f2[c - 9 + i]; } [f, f2] = [f2, f];
  }
  return { step, ux, uy, wall };
}
export default function vortices(box, { color }) {
  const $ = panel(box, `<canvas class="wide" id="c" style="height:auto;aspect-ratio:${W - 6}/${H};border-radius:12px" role="img" aria-label="Air flowing from left to right past a round post, with whirls behind it"></canvas><label class="slide"><span>Wind <b id="s"></b></span><input type="range" min="0" max="100" step="1" value="80" aria-label="Strength of the wind"></label><p class="note" id="n"></p>`);
  const cv = $('#c'), S = flow(), im = document.createElement('canvas'); im.width = W; im.height = H; const ig = im.getContext('2d'), d = ig.createImageData(W, H), dots = Array.from({ length: 170 }, () => [Math.random() * W, Math.random() * H]); let re = 0;
  const say = () => { const v = +$('input').value; re = 12 + v * 1.4; $('#s').textContent = v < 25 ? 'a breath' : v < 60 ? 'a breeze' : 'strong'; $('#n').textContent = re < 47 ? 'The air closes up behind the post, smoothly and evenly.' : 'The whirls come off one side and then the other. Orange turns one way, blue the other.'; }; $('input').oninput = say; say(); let pace = 9;
  return loop(cv, (dt) => {
    const om = 1 / (3 * U * D / re + 0.5), t0 = performance.now(); for (let i = 0; i < pace; i++) S.step(om); const ms = performance.now() - t0; pace = ms > 9 && pace > 3 ? pace - 1 : ms < 5 && pace < 12 ? pace + 1 : pace;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = y * W + x, k = c * 4; let q = 0; if (x > 0 && x < W - 1 && y > 0 && y < H - 1) q = S.uy[c + 1] - S.uy[c - 1] - S.ux[c + W] + S.ux[c - W]; const a = Math.min(1, Math.abs(q) * 14) ** 0.8; const [r, g, b] = q > 0 ? [255, 160, 80] : [90, 170, 240]; d.data[k] = 18 + (r - 18) * a; d.data[k + 1] = 22 + (g - 22) * a; d.data[k + 2] = 26 + (b - 26) * a; d.data[k + 3] = 255; } ig.putImageData(d, 0, 0);
    const [g, w, h] = pen(cv), s = w / (W - 6); g.imageSmoothingEnabled = true; g.drawImage(im, 0, 0, W - 6, H, 0, 0, w, h); g.fillStyle = 'rgba(243,241,236,.75)'; dots.forEach((p) => { const c = (Math.min(H - 1, Math.max(0, p[1])) | 0) * W + (p[0] | 0); p[0] += S.ux[c] * pace; p[1] += S.uy[c] * pace; if (p[0] > W - 7 || S.wall[c]) { p[0] = 0; p[1] = Math.random() * H; } g.fillRect(p[0] * s, p[1] * s, 1.7, 1.7); });
    g.fillStyle = '#A9AFB3'; g.beginPath(); g.arc(32.5 * s, H / 2 * s, D / 2 * s, 0, 7); g.fill();
  });
}
