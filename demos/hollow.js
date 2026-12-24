// A turning mask. When you see it from behind, it seems to turn the other way.
import { panel, pen, loop, still } from './kit.js';
const COLS = 44, ROWS = 56;
const bump = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - (((y - cy) / sy) ** 2));
/** How far the face stands out at a point, with x and y from -1 to 1. */
function relief(x, y) {
  const edge = 1 - x * x - y * y; if (edge <= 0) return 0;
  let z = 0.62 * Math.sqrt(edge);
  z += 0.24 * bump(x, y, 0, 0.12, 0.13, 0.2) + 0.1 * bump(x, y, 0, -0.12, 0.09, 0.22); // nose
  z -= 0.17 * (bump(x, y, -0.36, -0.14, 0.2, 0.12) + bump(x, y, 0.36, -0.14, 0.2, 0.12)); // eye sockets
  z += 0.09 * (bump(x, y, -0.36, -0.13, 0.12, 0.07) + bump(x, y, 0.36, -0.13, 0.12, 0.07)); // eyes
  z += 0.06 * (bump(x, y, -0.36, -0.32, 0.24, 0.06) + bump(x, y, 0.36, -0.32, 0.24, 0.06)); // brows
  z += 0.09 * (bump(x, y, 0, 0.46, 0.22, 0.045) + bump(x, y, 0, 0.58, 0.18, 0.05)) - 0.05 * bump(x, y, 0, 0.52, 0.24, 0.02); // lips
  return z + 0.1 * bump(x, y, 0, 0.82, 0.2, 0.12); // chin
}
const POINTS = Array.from({ length: (COLS + 1) * (ROWS + 1) }, (_, i) => { const u = ((i % (COLS + 1)) / COLS) * 2 - 1, y = (Math.floor(i / (COLS + 1)) / ROWS) * 2 - 1, x = u * Math.sqrt(Math.max(0, 1 - y * y)); return [x * 0.76, y, relief(x * 0.999, y * 0.999)]; });

export default function hollow(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:300px" role="img" aria-label="A mask turning slowly, seen from the front and then from behind"></canvas><button class="btn wide main" id="stop">Stop it</button><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let angle = -0.6, going = !still(); const label = () => { $('#stop').textContent = going ? 'Stop it' : 'Turn it'; }; label();
  $('#stop').onclick = () => { going = !going; label(); };
  let behind = null;
  return loop($('#c'), (dt) => {
    if (going) angle += dt * 0.55;
    const [g, w, h] = pen($('#c')), s = h * 0.43, c = Math.cos(angle), n = Math.sin(angle);
    const at = POINTS.map(([x, y, z]) => { const zz = z - 0.3, X = x * c + zz * n, Z = -x * n + zz * c, k = 3.6 / (3.6 - Z); return [w / 2 + X * s * k, h / 2 + y * s * k, Z, X, y]; });
    const quads = [];
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
      const i = r * (COLS + 1) + q, a = at[i], b = at[i + 1], d = at[i + COLS + 1], e = at[i + COLS + 2];
      const ux = e[3] - a[3], uy = e[4] - a[4], uz = e[2] - a[2], vx = d[3] - b[3], vy = d[4] - b[4], vz = d[2] - b[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const len = Math.hypot(nx, ny, nz) || 1; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      quads.push([a, b, e, d, (a[2] + e[2]) / 2, Math.max(0, (nz * 0.86 + 0 * nx + 0 * ny) / len)]);
    }
    quads.sort((p, q) => p[4] - q[4]);
    // The light comes from straight ahead, so the shading is the same for a face that bulges and one that caves in.
    for (const [a, b, e, d, , lit] of quads) { const v = 0.16 + 0.95 * lit ** 1.7; g.fillStyle = g.strokeStyle = `rgb(${Math.round(232 * v)},${Math.round(196 * v)},${Math.round(160 * v)})`; g.lineWidth = 0.7; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(e[0], e[1]); g.lineTo(d[0], d[1]); g.closePath(); g.fill(); g.stroke(); }
    const back = c < 0; if (back !== behind) { behind = back; $('#n').textContent = back ? 'You’re looking into the back of the mask now. The nose points away from you. Can you see it that way?' : 'This is the front of the mask. The nose points towards you. Wait until it’s turned round.'; }
  });
}
