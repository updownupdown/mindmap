// Hanging-chain arches: let a chain hang, add a weight, then flip it into an arch.
export default function chain(box, { color, ink }) {
  box.innerHTML = `
  <div class="demo">
    <canvas class="wide tall" role="img" aria-label="A hanging chain that turns over into a stone arch"></canvas>
    <button class="btn wide main" id="flip"></button>
    <label class="slide"><span>Length of chain</span><input id="len" type="range" min="110" max="230" value="165"></label>
    <label class="slide"><span>Extra weight</span><input id="kg" type="range" min="0" max="100" value="0"></label>
    <p class="note" id="say"></p>
  </div>`;
  const $ = (s) => box.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), N = 23, AT = 7; let up = false, turn = 0, raf = 0, last = 0, P = null, O = null, quiet = 0;
  // The chain is really simulated: links of fixed length, pulled down until they settle.
  function settle(steps) {
    const seg = +$('#len').value / 100 / N, load = +$('#kg').value / 100 * 9;
    if (!P) { P = Array.from({ length: N + 1 }, (_, i) => [i / N, 0.3 * Math.sin(Math.PI * i / N)]); O = P.map((p) => [...p]); }
    let moved = 0;
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i < N; i++) { const p = P[i], vx = (p[0] - O[i][0]) * 0.96, vy = (p[1] - O[i][1]) * 0.96; O[i] = [...p]; p[0] += vx; p[1] += vy + 0.00035; moved = Math.max(moved, Math.abs(vx) + Math.abs(vy)); }
      for (let k = 0; k < 40; k++) for (let i = 0; i < N; i++) {
        const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-6, e = (d - seg) / d;
        const m = (j) => (j === 0 || j === N ? 0 : 1 / (j === AT || j === AT + 1 ? 1 + load : 1)), wa = m(i), wb = m(i + 1), t = wa + wb; if (!t) continue;
        a[0] += dx * e * wa / t; a[1] += dy * e * wa / t; b[0] -= dx * e * wb / t; b[1] -= dy * e * wb / t;
      }
    }
    return moved;
  }
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !P) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const deep = Math.max(...P.map((p) => p[1])), S = Math.min(w * 0.62, (h - 56) / Math.max(0.6, deep)), e = turn * turn * (3 - 2 * turn), c = Math.cos(Math.PI * e), mid = h / 2, half = deep * S / 2;
    const X = (p) => w / 2 + (p[0] - 0.5) * S, Y = (p) => mid + (p[1] * S - half) * c;
    // the ground, or the beam the chain hangs from
    const y0 = mid - half * c; g.strokeStyle = '#5C6470'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 - S / 2 - 26, y0 + (c > 0 ? -5 : 5)); g.lineTo(w / 2 + S / 2 + 26, y0 + (c > 0 ? -5 : 5)); g.stroke();
    const stone = Math.max(0, (e - 0.5) * 2), kg = +$('#kg').value / 100;
    for (let i = 0; i < N; i++) {
      const a = [X(P[i]), Y(P[i])], b = [X(P[i + 1]), Y(P[i + 1])], an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.rotate(an);
      if (stone < 1) { g.globalAlpha = 1 - stone; g.strokeStyle = i % 2 ? '#C9CED2' : '#8E969C'; g.lineWidth = i % 2 ? 2.4 : 3; g.beginPath(); g.ellipse(0, 0, l * 0.62, i % 2 ? 1.6 : 4.6, 0, 0, 7); g.stroke(); }
      if (stone > 0) { g.globalAlpha = stone; g.fillStyle = i % 2 ? color : ink; g.beginPath(); g.roundRect(-l * 0.5 + 0.8, -10, l - 1.6, 20, 2.5); g.fill(); }
      g.restore();
    }
    if (kg > 0) { const i = AT, x = (X(P[i]) + X(P[i + 1])) / 2, y = (Y(P[i]) + Y(P[i + 1])) / 2, r = 7 + 9 * kg; g.fillStyle = '#F3F1EC'; g.beginPath(); if (c > 0) { g.fillRect(x - 1, y, 2, 16); g.arc(x, y + 16 + r, r, 0, 7); } else g.roundRect(x - r, y - 12 - 2 * r, 2 * r, 2 * r, 3); g.fill(); }
  }
  const say = () => { $('#flip').textContent = up ? 'Let it hang' : 'Flip it over'; $('#say').textContent = up ? (+$('#kg').value > 5 ? 'The arch leans towards its load, and every stone is still only squeezed.' : 'Every stone is squeezed along the curve. None of them is bent.') : (+$('#kg').value > 5 ? 'The chain finds a new shape to carry the weight.' : 'Every link is pulled along the curve. None of them is bent.'); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick(t) {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const goal = up ? 1 : 0; turn += Math.sign(goal - turn) * Math.min(Math.abs(goal - turn), dt / 1.1);
    const m = settle(2); quiet = m < 1e-5 && turn === goal ? quiet + 1 : 0; draw(); raf = quiet > 20 ? 0 : requestAnimationFrame(tick);
  }
  const wake = () => { quiet = 0; if (calm) { turn = up ? 1 : 0; settle(400); draw(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  $('#flip').onclick = () => { up = !up; say(); wake(); };
  $('#len').oninput = wake; $('#kg').oninput = () => { say(); wake(); };
  settle(300); say(); const ro = new ResizeObserver(() => { draw(); }); ro.observe(cv);
  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}
