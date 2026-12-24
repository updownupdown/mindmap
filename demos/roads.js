// Braess's paradox: a town with two routes, and a shortcut to open or close.
export default function roads(box, { color, ink }) {
  box.innerHTML = `
  <div class="demo">
    <svg viewBox="0 8 340 180" role="img" aria-label="A map of two routes from home to work, with a shortcut between them">
      <g fill="none" stroke-linecap="round">
        <path id="sa" d="M34 107 L150 38" stroke="#3A4046" stroke-width="7"/><path id="ae" d="M150 38 L306 107" stroke="#3A4046" stroke-width="15"/>
        <path id="sb" d="M34 107 L190 176" stroke="#3A4046" stroke-width="15"/><path id="be" d="M190 176 L306 107" stroke="#3A4046" stroke-width="7"/>
        <path id="ab" d="M150 38 L190 176" stroke="#3A4046" stroke-width="7" stroke-dasharray="1 11"/>
      </g>
      <g id="cars"></g>
      <g font-size="13.500" font-weight="500" fill="#F3F1EC" text-anchor="middle">
        <circle cx="34" cy="107" r="9" fill="#F3F1EC"/><circle cx="306" cy="107" r="9" fill="${color}"/><circle cx="150" cy="38" r="6" fill="#F3F1EC"/><circle cx="190" cy="176" r="6" fill="#F3F1EC"/>
        <text x="34" y="138">Home</text><text x="306" y="138">Work</text>
        <text id="t-sa" x="70" y="56"></text><text id="t-ae" x="252" y="56">45 min</text><text id="t-sb" x="92" y="166">45 min</text><text id="t-be" x="276" y="172"></text>
      </g>
    </svg>
    <p class="big"><b id="trip"></b> <span id="said"></span></p>
    <button class="btn wide" id="open" aria-pressed="false"></button>
    <label class="slide"><span>Drivers <b id="n"></b></span><input type="range" min="1000" max="6000" step="100" value="4000"></label>
  </div>`;
  const $ = (s) => box.querySelector(s), svg = $('svg'), R = Object.fromEntries(['sa', 'ae', 'sb', 'be', 'ab'].map((k) => [k, $(`#${k}`)]));
  let open = false, n = 4000, goal, now, raf = 0, last = 0;
  // Where the traffic settles: cars on the top route, the bottom route and the shortcut.
  const settle = () => { if (!open) return [n / 2, n / 2, 0]; if (n <= 4500) return [0, 0, n]; return [n - 4500, n - 4500, 9000 - n]; };
  const trip = (o) => (o ? (n <= 4500 ? n / 50 : 90) : n / 200 + 45);
  goal = settle(); now = [...goal];
  const cars = Array.from({ length: 64 }, (_, i) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 3.2); c.setAttribute('fill', ink); $('#cars').append(c); return { c, at: i / 64, u: ((i * 0.618) % 1), way: null }; });
  const WAYS = [['sa', 'ae'], ['sb', 'be'], ['sa', 'ab', 'be']], len = Object.fromEntries(Object.entries(R).map(([k, p]) => [k, p.getTotalLength()]));
  const mins = () => { const top = (now[0] + now[2]) / 100, low = (now[1] + now[2]) / 100; return { sa: top, be: low, ae: 45, sb: 45, ab: 0.9 }; };
  function say() {
    const a = trip(false), b = trip(true), t = open ? b : a, d = Math.round(b - a);
    $('#trip').textContent = `${Math.round(t)} minutes`;
    $('#said').textContent = !open ? 'each way, for everyone' : d > 0 ? `${d} slower than without the shortcut` : d < 0 ? `${-d} faster than without the shortcut` : 'the same as without the shortcut';
    $('#open').textContent = open ? 'Close the shortcut' : 'Open the shortcut'; $('#open').setAttribute('aria-pressed', String(open));
    $('#n').textContent = n.toLocaleString('en-CA'); R.ab.setAttribute('stroke-dasharray', open ? 'none' : '1 11');
  }
  function draw(dt) {
    now = now.map((v, i) => v + (goal[i] - v) * Math.min(1, dt * 1.6));
    const m = mins(); $('#t-sa').textContent = `${Math.round(m.sa)} min`; $('#t-be').textContent = `${Math.round(m.be)} min`;
    R.sa.setAttribute('stroke', mix(m.sa)); R.be.setAttribute('stroke', mix(m.be));
    const all = now[0] + now[1] + now[2], show = Math.round(all / 6000 * cars.length);
    cars.forEach((k, i) => {
      if (k.way === null) k.way = choose(k.u);
      const legs = WAYS[k.way], T = legs.reduce((s, l) => s + m[l], 0); k.at += dt * 11 / T;
      if (k.at >= 1) { k.at %= 1; k.u = (k.u + 0.618) % 1; k.way = choose(k.u); }
      let at = k.at * T, leg = legs[0]; for (const l of legs) { leg = l; if (at <= m[l]) break; at -= m[l]; }
      const p = R[leg].getPointAtLength(Math.min(1, at / m[leg]) * len[leg]); k.c.setAttribute('cx', p.x); k.c.setAttribute('cy', p.y); k.c.style.opacity = i < show ? 1 : 0;
    });
  }
  const choose = (u) => { const s = now[0] + now[1] + now[2]; return u < now[0] / s ? 0 : u < (now[0] + now[1]) / s ? 1 : 2; };
  const mix = (m) => { const k = Math.max(0, Math.min(1, (m - 10) / 35)); return `rgb(${58 + 150 * k},${64 + 6 * k},${70 - 14 * k})`; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick = (t) => { draw(Math.min(0.05, (t - (last || t)) / 1000)); last = t; raf = requestAnimationFrame(tick); };
  const change = () => { goal = settle(); say(); if (calm) { now = [...goal]; draw(0); } };
  $('#open').onclick = () => { open = !open; change(); };
  $('input').oninput = (e) => { n = +e.target.value; change(); };
  say(); draw(0);
  const eye = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting && !calm) raf = requestAnimationFrame(tick); }); eye.observe(svg);
  return () => { eye.disconnect(); cancelAnimationFrame(raf); };
}
