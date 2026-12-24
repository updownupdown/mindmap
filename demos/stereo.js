// Makes a hidden 3D picture on the spot, out of random dots that repeat.
import { panel, dice } from './kit.js';
const W = 640, H = 400, STEP = 90, DEEP = 26;
const SHAPES = [
  ['a heart', (x, y) => { const u = x * 1.25, v = -y * 1.25 + 0.2; return (u * u + v * v - 0.42) ** 3 - u * u * v ** 3 * 0.9 < 0 ? 1 : 0; }],
  ['a ball', (x, y) => { const d = 0.5 - x * x - y * y; return d > 0 ? 0.35 + Math.sqrt(d) * 0.92 : 0; }],
  ['a star', (x, y) => { const a = Math.atan2(x, -y), r = Math.hypot(x, y), k = Math.abs((((a / (Math.PI * 2)) * 5 + 5.5) % 1) - 0.5) * 2; return r < 0.34 + 0.42 * k ? 1 : 0; }],
];
export default function stereo(box) {
  const $ = panel(box, `<canvas id="c" width="${W}" height="${H}" style="width:100%;height:auto;border-radius:12px;image-rendering:auto" role="img" aria-label="A field of coloured dots with a hidden shape"></canvas>
    <p class="note" style="margin-top:14px">Hold the screen close to your nose and let your eyes go soft, as if you were looking far through it. Then move it away very slowly. The two dots at the top should become three.</p>
    <button class="btn wide main" id="tell">I give up. What is it?</button><button class="btn wide" id="go">Another picture</button><p class="big" id="b" aria-live="polite" style="min-height:1.6em"></p>`);
  let shape = Math.floor(Math.random() * SHAPES.length), seed = 5;
  function draw() {
    const g = $('#c').getContext('2d'), img = g.createImageData(W, H), px = img.data, roll = dice(seed * 77 + shape), deep = SHAPES[shape][1];
    const tints = [[24, 40, 52], [58, 122, 140], [224, 176, 96], [196, 92, 74], [236, 230, 214]];
    for (let y = 0; y < H; y += 2) {
      const row = new Array(W / 2);
      for (let x = 0; x < W / 2; x++) { // each dot copies one that lies a step to the left; a shorter step looks nearer
        const near = deep(((x * 2 - STEP / 2) / W * 2 - 1) * (W / H), (y / H) * 2 - 1.02), back = Math.round((STEP - near * DEEP) / 2); row[x] = x >= back ? row[x - back] : tints[Math.floor(roll() * 5)];
        for (let k = 0; k < 4; k++) { const i = ((y + (k >> 1)) * W + x * 2 + (k & 1)) * 4; px[i] = row[x][0]; px[i + 1] = row[x][1]; px[i + 2] = row[x][2]; px[i + 3] = 255; }
      }
    }
    g.putImageData(img, 0, 0); [-1, 1].forEach((s) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2 + (s * STEP) / 2, 22, 10, 0, 7); g.fill(); g.fillStyle = '#15181B'; g.beginPath(); g.arc(W / 2 + (s * STEP) / 2, 22, 7, 0, 7); g.fill(); }); $('#b').textContent = '';
  }
  $('#tell').onclick = () => { $('#b').innerHTML = `<b>It’s ${SHAPES[shape][0]}.</b>`; }; $('#go').onclick = () => { shape = (shape + 1) % SHAPES.length; seed++; draw(); }; draw();
}
