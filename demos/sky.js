// Olbers's paradox: how much of the sky is covered by stars if you can see out to a given distance.
export default function sky(box) {
  box.innerHTML = `
  <div class="demo">
    <canvas class="wide tall" role="img" aria-label="A night sky that fills with stars as you look further"></canvas>
    <p class="big"><b id="pc"></b> <span>of the sky is star</span></p>
    <label class="slide"><span>How far you can see</span><input type="range" min="0" max="100" value="12" aria-label="How far you can see"></label>
    <p class="note" id="say"></p>
  </div>`;
  const $ = (s) => box.querySelector(s), cv = $('canvas'), g = cv.getContext('2d'); let raf = 0;
  // Stars spread evenly through space: each layer covers the same share of the sky, so what's still dark shrinks steadily.
  const LAYERS = 100, EACH = 0.052; let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, tint = ['#FFF6E0', '#FFE9BE', '#FFFFFF', '#DCE8FF', '#FFDCA8'];
  const stars = []; for (let d = 1; d <= LAYERS; d++) { const R = 0.052 / Math.sqrt(d) , n = EACH * 0.62 / (Math.PI * R * R); let k = Math.floor(n) + (r() < n % 1 ? 1 : 0); while (k--) stars.push([d, r(), r() * 0.62, R, tint[Math.floor(r() * 5)]]); }
  function draw() {
    raf = 0; const v = +$('input').value, w = cv.clientWidth, h = cv.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w) return;
    if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
    g.setTransform(q, 0, 0, q, 0, 0); g.fillStyle = '#04050A'; g.fillRect(0, 0, w, h);
    for (let i = stars.length - 1; i >= 0; i--) { const [d, x, y, R, c] = stars[i]; if (d > v) continue; g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.arc(x * w, y / 0.62 * h, R * w, 0, 7); g.fill(); }
    // Counted from the picture itself.
    const px = g.getImageData(0, 0, cv.width, cv.height).data; let on = 0, all = 0; for (let i = 0; i < px.length; i += 4 * 37) { all++; on += Math.min(1, px[i] / 220); }
    const pc = Math.round(100 * on / all); $('#pc').textContent = `${pc}%`;
    $('#say').textContent = v < 5 ? 'Only the nearest stars. Plenty of dark between them.' : pc < 60 ? 'Further stars look smaller, but there are more of them.' : pc < 95 ? 'The gaps are closing. Every direction is starting to end on a star.' : 'Daylight in every direction, all night long.';
  }
  $('input').oninput = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const ro = new ResizeObserver(draw); ro.observe(cv);
  return () => { ro.disconnect(); cancelAnimationFrame(raf); };
}
