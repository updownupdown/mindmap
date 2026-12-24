// Slide a galaxy behind a heavy one, and watch its light bend round.
import { panel, pen, sized } from './kit.js';

export default function lens(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:auto;aspect-ratio:1;touch-action:none;cursor:grab" role="img" aria-label="A bright galaxy, with the bent image of a blue one behind it"></canvas>
    <label class="slide"><span>Mass in front: <b id="l"></b></span><input type="range" id="m" min="0" max="100" value="60"></label><p class="note" id="n" style="min-height:4.2em">Drag the blue galaxy. In truth, it’s where the small cross is.</p>`);
  const cv = $('#c'), SIZE = 220, sheet = document.createElement('canvas'); sheet.width = sheet.height = SIZE; const ink = sheet.getContext('2d'); let src = [0.32, -0.12], held = false;
  /** The brightness of the hidden galaxy at a place in the sky behind: a small tilted disc with a core. */
  function glow(x, y) { const u = (x - src[0]) * 0.8 + (y - src[1]) * 0.6, v = (y - src[1]) * 0.8 - (x - src[0]) * 0.6, d = (u * u) / 0.0075 + (v * v) / 0.0026; return Math.exp(-d) + 0.7 * Math.exp(-d * 9); }
  function draw() {
    const ring = ($('#m').value / 100) * 0.62, img = ink.createImageData(SIZE, SIZE), px = img.data;
    for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
      const x = (i / SIZE) * 2 - 1, y = (j / SIZE) * 2 - 1, r2 = x * x + y * y + 0.0004, bend = 1 - (ring * ring) / r2; // where a ray that we see here really started
      const b = Math.min(1.4, glow(x * bend, y * bend) * 1.3), lump = 1.1 * Math.exp(-r2 / (0.002 + ring * 0.022)), k = (j * SIZE + i) * 4;
      px[k] = 8 + 90 * b + 250 * lump; px[k + 1] = 10 + 160 * b + 200 * lump; px[k + 2] = 20 + 255 * b + 120 * lump; px[k + 3] = 255;
    }
    ink.putImageData(img, 0, 0); const [g, w] = pen(cv); g.save(); g.beginPath(); g.roundRect(0, 0, w, w, 14); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(sheet, 0, 0, w, w); g.restore();
    const x = ((src[0] + 1) / 2) * w, y = ((src[1] + 1) / 2) * w; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.moveTo(x, y - 6); g.lineTo(x, y + 6); g.stroke();
    const off = Math.hypot(...src); $('#l').textContent = ring < 0.02 ? 'none' : `${$('#m').value}%`;
    $('#n').textContent = ring < 0.05 ? 'With no mass in front, the galaxy’s just where it seems to be.' : off < 0.035 ? 'Exactly behind: the light comes round on every side, and you see a ring.' : off < ring ? 'You see it twice, as two arcs, one on each side. Neither is where the galaxy is.' : 'Its image is pushed outwards. Bring it closer to the middle.';
  }
  const to = (e) => { const r = cv.getBoundingClientRect(); src = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]; if (Math.hypot(...src) < 0.04) src = [0, 0]; draw(); };
  cv.onpointerdown = (e) => { held = true; cv.setPointerCapture(e.pointerId); to(e); }; cv.onpointermove = (e) => { if (held) to(e); }; cv.onpointerup = cv.onpointercancel = () => { held = false; }; $('#m').oninput = draw;
  draw(); return sized(cv, draw);
}
