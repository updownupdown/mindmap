// Sand on a vibrating plate runs to the lines that stand still.
import { panel, pen, loop, audio } from './kit.js';
const MODES = [[1, 2, 1], [1, 3, -1], [2, 3, 1], [1, 4, 1], [2, 4, -1], [3, 4, 1], [1, 5, -1], [2, 5, 1], [3, 5, -1], [4, 5, 1], [2, 6, -1], [3, 6, 1], [4, 6, -1], [5, 6, 1], [4, 7, -1]];
export default function sandplate(box, { color }) {
  const $ = panel(box, `<canvas class="square" id="c" role="img" aria-label="A square plate with sand on it, seen from above"></canvas><label class="slide"><span>Pitch <b id="f"></b></span><input type="range" min="0" max="${MODES.length - 1}" step="1" value="4" aria-label="Pitch of the note"></label><button class="btn wide main" id="go">Hear the note</button><button class="btn wide" id="more">Throw on fresh sand</button><p class="note" id="n"></p>`);
  const cv = $('#c'), N = 3200, P = new Float32Array(N * 2), out = audio(0.16); let k = 4;
  const hz = (i) => Math.round(26 * (MODES[i][0] ** 2 + MODES[i][1] ** 2)), scatter = () => { for (let i = 0; i < N * 2; i++) P[i] = Math.random(); };
  const amp = (x, y) => { const [m, n, s] = MODES[k], C = Math.cos, p = Math.PI; return (C(m * p * x) * C(n * p * y) + s * C(n * p * x) * C(m * p * y)) / 2; };
  const say = () => { $('#f').textContent = `${hz(k)} Hz`; $('#n').textContent = 'The sand is thrown off the parts that shake, and stays where the plate is still.'; };
  $('input').oninput = (e) => { k = +e.target.value; say(); out.open(); out.note(hz(k), 0, 0.5, 1); }; $('#go').onclick = () => { out.open(); out.note(hz(k), 0, 1.6, 1); }; $('#more').onclick = scatter; scatter(); say();
  const end = loop(cv, (dt) => {
    const [g, w] = pen(cv), q = Math.min(1, dt * 60); g.fillStyle = '#1C2126'; g.beginPath(); g.roundRect(0, 0, w, w, 14); g.fill(); g.fillStyle = '#F0D9A8';
    for (let i = 0; i < N; i++) { let x = P[2 * i], y = P[2 * i + 1]; const a = Math.abs(amp(x, y)), j = 0.055 * a * q + 0.0006, t = Math.random() * 6.283; x += Math.cos(t) * j; y += Math.sin(t) * j; const nx = x < 0 ? -x : x > 1 ? 2 - x : x, ny = y < 0 ? -y : y > 1 ? 2 - y : y; if (Math.abs(amp(nx, ny)) < a + 0.03 * Math.random()) { P[2 * i] = nx; P[2 * i + 1] = ny; } g.fillRect(P[2 * i] * w, P[2 * i + 1] * w, 1.6, 1.6); }
  });
  return () => { end?.(); out.close(); };
}
