// Two imaginary chemicals react and spread (the Gray-Scott model), and a pattern grows by itself.
import { panel, loop, dice } from './kit.js';
const W = 132, H = 84;
const SKINS = { Spots: [0.0367, 0.0649], Stripes: [0.029, 0.057], Net: [0.039, 0.058] };
export default function turing(box, { color }) {
  const $ = panel(box, `
    <canvas class="wide" id="c" width="${W}" height="${H}" aria-label="A pattern growing out of a few specks" style="height:auto;aspect-ratio:${W}/${H};border-radius:14px"></canvas>
    <div class="chips" id="k">${Object.keys(SKINS).map((k) => `<button class="chip" data-k="${k}">${k}</button>`).join('')}</div>
    <button class="btn wide" id="go">Start again</button>
    <p class="note">Every point on the screen follows the same small rule. Rub the pattern with your finger, and see it heal.</p>`);
  const cv = $('#c'), g = cv.getContext('2d'), img = g.createImageData(W, H);
  const hex = parseInt(color.slice(1), 16), C = [hex >> 16, (hex >> 8) & 255, hex & 255];
  let a, b, a2, b2, kind = 'Spots', seed = 3;
  const reset = () => {
    a = new Float32Array(W * H).fill(1); b = new Float32Array(W * H); a2 = a.slice(); b2 = b.slice();
    const r = dice(seed++); for (let i = 0; i < 26; i++) blot((r() * W) | 0, (r() * H) | 0, 2, 1);
  };
  function blot(x, y, r, v) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const p = ((y + j + H) % H) * W + ((x + i + W) % W); b[p] = v; a[p] = v ? 0.5 : 1; } }
  function step() {
    const [F, K] = SKINS[kind];
    for (let y = 0; y < H; y++) {
      const u = ((y + H - 1) % H) * W, m = y * W, d = ((y + 1) % H) * W;
      for (let x = 0; x < W; x++) {
        const l = x ? x - 1 : W - 1, r = x < W - 1 ? x + 1 : 0, i = m + x, A = a[i], B = b[i], R = A * B * B;
        const la = 0.2 * (a[u + x] + a[d + x] + a[m + l] + a[m + r]) + 0.05 * (a[u + l] + a[u + r] + a[d + l] + a[d + r]) - A;
        const lb = 0.2 * (b[u + x] + b[d + x] + b[m + l] + b[m + r]) + 0.05 * (b[u + l] + b[u + r] + b[d + l] + b[d + r]) - B;
        a2[i] = A + la - R + F * (1 - A); b2[i] = B + 0.5 * lb + R - (K + F) * B;
      }
    }
    [a, a2] = [a2, a]; [b, b2] = [b2, b];
  }
  function draw() {
    for (let i = 0; i < W * H; i++) { const t = Math.min(1, Math.max(0, (b[i] - 0.08) * 5)); for (let c = 0; c < 3; c++) img.data[i * 4 + c] = [22, 26, 30][c] * (1 - t) + C[c] * t; img.data[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
  }
  const mark = () => box.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.dataset.k === kind));
  $('#k').onclick = (e) => { const k = e.target.dataset.k; if (k) { kind = k; reset(); mark(); } };
  $('#go').onclick = reset;
  cv.style.touchAction = 'pan-y';
  cv.onpointermove = (e) => { if (e.pointerType === 'mouse' && !e.buttons) return; const r = cv.getBoundingClientRect(); blot(((e.clientX - r.left) / r.width * W) | 0, ((e.clientY - r.top) / r.height * H) | 0, 4, 0); };
  reset(); mark();
  return loop(cv, () => { for (let i = 0; i < 10; i++) step(); draw(); });
}
