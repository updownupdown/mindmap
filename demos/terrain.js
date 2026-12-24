// A landscape made of nothing but random numbers, smoothed and stacked.
import { panel, pen, sized, dice } from './kit.js';

export default function terrain(box) {
  const $ = panel(box, `<div class="chips" id="k"><button class="chip" data-m="raw" aria-pressed="false">Pure chance</button><button class="chip" data-m="soft" aria-pressed="true">Perlin’s noise</button></div>
    <canvas id="c" class="tall" style="height:220px" role="img" aria-label="A mountain landscape drawn from random numbers"></canvas>
    <label class="slide" id="w"><span>Layers: <b id="l"></b></span><input type="range" id="s" min="1" max="7" value="1"></label>
    <button class="btn wide main" id="go">Another world</button><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let seed = 7, mode = 'soft';
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  /** Perlin's idea along a line: a random slope at every whole number, blended smoothly in between. */
  function noise(slopes, x) { const i = Math.floor(x), t = x - i, n = slopes.length, a = slopes[i % n] * t, b = slopes[(i + 1) % n] * (t - 1); return a + (b - a) * fade(t); }
  function draw() {
    const [g, w, h] = pen($('#c')), layers = Number($('#s').value), sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#24304E'); sky.addColorStop(1, '#D99A72'); g.fillStyle = sky; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.save(); g.clip();
    ['#6A6F8F', '#4B5478', '#2A3350'].forEach((tint, row) => {
      const roll = dice(seed * 31 + row), slopes = Array.from({ length: 512 }, () => roll() * 2 - 1); g.fillStyle = tint; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x++) {
        let v = 0;
        if (mode === 'raw') v = (roll() - 0.5) * 0.9; else for (let k = 0; k < layers; k++) v += noise(slopes, (x / 90 + row * 3.7 + 11) * 2 ** k) / 1.9 ** k;
        g.lineTo(x, h * (0.44 + row * 0.18) - v * 62);
      }
      g.lineTo(w, h); g.fill();
    });
    g.restore();
  }
  function show() {
    const n = Number($('#s').value); $('#l').textContent = n; $('#w').hidden = mode === 'raw'; $('#k').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mode));
    $('#n').textContent = mode === 'raw' ? 'Every point has its own random height, and knows nothing of its neighbours. That’s static, not a landscape.' : n === 1 ? 'One layer: gentle hills. Add another, half as wide and about half as high.' : n < 5 ? 'Big hills with smaller hills on them.' : 'Hills, ridges, rocks and rubble. Every layer is the same trick at a smaller size.'; draw();
  }
  $('#k').onclick = (e) => { if (e.target.dataset.m) { mode = e.target.dataset.m; show(); } }; $('#s').oninput = show; $('#go').onclick = () => { seed++; show(); };
  show(); return sized($('#c'), draw);
}
