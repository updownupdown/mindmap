// Phyllotaxis: place seeds one after another, each a fixed turn from the last.
export default function seeds(box, { color, ink }) {
  box.innerHTML = `
  <div class="demo">
    <canvas class="square" role="img" aria-label="Seeds placed around a centre at the chosen angle"></canvas>
    <label class="slide"><span>Turn <b id="deg"></b></span><input type="range" min="90" max="180" step="0.1" value="120" aria-label="Turn between one seed and the next, in degrees"></label>
    <div class="chips"><button class="chip" data-a="120">120°</button><button class="chip" data-a="137">137°</button><button class="chip" data-a="137.5">137.5°</button><button class="chip" id="spin" aria-pressed="false">Spirals</button></div>
    <p class="note"></p>
  </div>`;
  const $ = (s) => box.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'), N = 600; let a = 120, shown = 120, spin = 0, raf = 0;
  const palette = ['#FFD166', color, '#6FD3FF', '#FF9BC2', '#B9E769'];
  function draw() {
    const w = cv.clientWidth, d = Math.min(3, devicePixelRatio || 1); if (!w) return; if (cv.width !== Math.round(w * d)) cv.width = cv.height = Math.round(w * d);
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, w);
    const step = (w / 2 - 8) / Math.sqrt(N), turn = (Math.abs(shown - 137.5) < 0.051 ? 137.50776 : shown) * Math.PI / 180;
    for (let n = 1; n <= N; n++) {
      const r = step * Math.sqrt(n), t = n * turn, k = n / N; g.beginPath(); g.arc(w / 2 + r * Math.cos(t), w / 2 + r * Math.sin(t), step * (0.42 + 0.34 * k), 0, 7);
      const m = spin && n % spin; g.fillStyle = spin ? (m % 5 === 0 ? palette[0] : m % 5 === 1 ? palette[2] : m % 5 === 2 ? palette[3] : m % 5 === 3 ? palette[4] : color) : color; g.globalAlpha = spin ? (n > spin * 1.2 ? 1 : 0.35) : 0.55 + 0.45 * k; g.fill();
    }
    g.globalAlpha = 1;
  }
  const NOTE = (v) => (Math.abs(v - 137.5) < 0.06 ? 'The golden angle. No gaps and no crowding, all the way out.' : Math.abs(v - 120) < 0.06 ? 'A third of a circle: three arms, and a lot of wasted space.' : Math.abs(v - 144) < 0.06 ? 'Two fifths of a circle: five arms.' : Math.abs(v - 135) < 0.06 ? 'Three eighths of a circle: eight arms.' : Math.abs(v - 90) < 0.06 ? 'A quarter of a circle: four arms.' : Math.abs(v - 180) < 0.06 ? 'Half a circle: two arms.' : Math.abs(v - 137.5) < 0.8 ? 'So close, and still there are gaps. Half a degree matters.' : 'The seeds bunch into arms, with gaps between them.');
  function say() {
    $('#deg').textContent = `${a.toFixed(1).replace('.0', '')}°`; $('input').value = a;
    box.querySelectorAll('[data-a]').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.a - a) < 0.05)));
    const gold = Math.abs(a - 137.5) < 0.06; if (!gold) spin = 0; $('#spin').hidden = !gold; $('#spin').setAttribute('aria-pressed', String(!!spin)); $('#spin').textContent = spin ? `${spin} spirals` : 'Spirals';
    $('.note').textContent = spin === 34 ? 'The same seeds, coloured in 34 arms. Tap again for the 55 that curl the other way.' : spin ? 'And here are the 55. Both sets were there all along.' : NOTE(a);
  }
  const move = () => { shown += (a - shown) * 0.16; if (Math.abs(a - shown) < 0.004) { shown = a; raf = 0; draw(); return; } draw(); raf = requestAnimationFrame(move); };
  $('input').oninput = (e) => { a = +e.target.value; shown = a; say(); draw(); };
  box.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { a = +b.dataset.a; say(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { shown = a; draw(); } else if (!raf) raf = requestAnimationFrame(move); }; });
  $('#spin').onclick = () => { spin = spin === 0 ? 34 : spin === 34 ? 55 : 0; say(); draw(); };
  const ro = new ResizeObserver(draw); ro.observe(cv); say();
  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}
