// The potato paradox: 100 squares, one of them solid potato. Dry the pile and see what has to go.
export default function potatoes(box, { color, ink }) {
  const N = 100, cells = Array.from({ length: N }, (_, i) => `<rect x="${(i % 10) * 20 + 1.5}" y="${Math.floor(i / 10) * 20 + 1.5}" width="17" height="17" rx="5" data-i="${i}"/>`).join('');
  box.innerHTML = `
  <div class="demo potatoes">
    <svg viewBox="0 0 200 200" class="square" role="img" aria-label="A hundred squares for a hundred kilos, one of them solid potato">${cells}</svg>
    <p class="big"><b id="kg"></b> <span id="how"></span></p>
    <label class="slide"><span>Water <b id="pc"></b></span><input type="range" min="0" max="80" value="0" aria-label="Dry the potatoes"></label>
    <p class="note"><i class="key" style="background:${ink}"></i>1 kilo of solid potato <i class="key" style="background:#4FA3D8"></i>water</p>
  </div>`;
  const $ = (s) => box.querySelector(s), all = [...box.querySelectorAll('rect')], order = all.map((r, i) => i).filter((i) => i).sort((a, b) => ((b % 10) + Math.floor(b / 10)) - ((a % 10) + Math.floor(a / 10)));
  all[0].setAttribute('fill', ink);
  function show() {
    const w = 99 - +$('input').value / 10, kg = 100 / (100 - w), left = Math.round(kg);
    order.forEach((i, k) => { const on = N - 1 - k < left; all[i].style.fill = on ? '#4FA3D8' : '#1D2125'; });
    $('#pc').textContent = `${w.toFixed(1).replace('.0', '')}%`; $('#kg').textContent = `${kg < 20 ? kg.toFixed(1).replace('.0', '') : Math.round(kg)} kilos`;
    $('#how').textContent = `1 kilo is ${(100 - w).toFixed(1).replace('.0', '')}% of that`;
  }
  $('input').oninput = show; show();
}
