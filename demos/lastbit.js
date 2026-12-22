// A message hidden in the last bit of every pixel.
import { panel, dice } from './kit.js';
const W = 300, H = 180;
export default function lastbit(box) {
  const $ = panel(box, `
    <canvas width="${W}" height="${H}" style="width:100%;height:auto;border-radius:14px;display:block" role="img" aria-label="A painted sunset over hills"></canvas>
    <label class="slide"><span>Your message</span><input id="m" type="text" maxlength="24" value="Meet me at noon" autocomplete="off" style="width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid #3A4147;background:#15181B;color:#F3F1EC;font:inherit"></label>
    <button class="btn wide main" id="go"></button><p class="note" id="n"></p>`);
  const g = $('canvas').getContext('2d'), hid = Object.assign(document.createElement('canvas'), { width: W, height: H }), hg = hid.getContext('2d', { willReadFrequently: true });
  const base = new Uint8Array(W * H * 3), r = dice(4); let open = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = y / H, d = Math.hypot(x - 210, y - 78), n = r() * 9 - 4.5, hill = 118 + 16 * Math.sin(x / 34) + 7 * Math.sin(x / 13 + 2), far = 100 + 12 * Math.sin(x / 47 + 1);
    let c = [60 + 190 * t * 1.3, 52 + 110 * t * 1.2, 110 + 20 * t]; if (d < 24) c = [255, 226, 150]; else { const q = Math.max(0, 1 - d / 100); c = [c[0] + 60 * q, c[1] + 60 * q, c[2] + 20 * q]; }
    if (y > far) c = [92, 62, 96]; if (y > hill) c = [38, 40, 62]; c.forEach((v, i) => { base[(y * W + x) * 3 + i] = Math.max(0, Math.min(254, v + n)); });
  }
  function draw() {
    const words = ($('#m').value.trim() || '?').split(' '), lines = ['']; hg.fillStyle = '#000'; hg.fillRect(0, 0, W, H); hg.fillStyle = '#FFF'; hg.textAlign = 'center'; hg.textBaseline = 'middle'; hg.font = '700 38px Outfit, sans-serif';
    for (const w of words) { const l = lines[lines.length - 1], q = l ? `${l} ${w}` : w; if (l && hg.measureText(q).width > W - 24) lines.push(w); else lines[lines.length - 1] = q; }
    lines.forEach((l, i) => hg.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * 46, W - 16));
    const m = hg.getImageData(0, 0, W, H).data, im = g.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const bit = m[i * 4] > 127 ? 1 : 0; for (let c = 0; c < 3; c++) { const v = (base[i * 3 + c] & 254) | bit; im.data[i * 4 + c] = open ? (v & 1) * 235 + 12 : v; } im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); $('#go').textContent = open ? 'Back to the picture' : 'Look only at the last bit';
    $('#n').textContent = open ? 'It was in the picture all along. Each colour is a number from 0 to 255, and this shows only whether it’s odd or even.' : 'Your message is already in this picture. Can you see it?';
  }
  $('#go').onclick = () => { open = !open; draw(); }; $('#m').oninput = draw; draw(); document.fonts?.ready.then(draw);
}
