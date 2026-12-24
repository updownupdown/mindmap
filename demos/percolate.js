// A block of ground with random holes. Does the water get through?
import { panel, pen, sized } from './kit.js';
const N = 48;

export default function percolate(box) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:auto;aspect-ratio:1" role="img" aria-label="A grid with random holes, and water running in from the top"></canvas>
    <label class="slide"><span>Holes: <b id="l"></b></span><input type="range" id="s" min="40" max="75" value="50"></label><p class="big" id="b" aria-live="polite"></p>
    <button class="btn wide main" id="go">Another block</button><button class="btn wide" id="many">Test 200 blocks at this setting</button><p class="note" id="n"></p>`);
  let luck = [];
  const deal = () => Array.from({ length: N * N }, Math.random);
  /** Fills every hole that the water can reach from the top. */
  function flood(cells, share) {
    const wet = new Uint8Array(N * N), todo = []; for (let x = 0; x < N; x++) if (cells[x] < share) { wet[x] = 1; todo.push(x); }
    while (todo.length) { const i = todo.pop(), x = i % N; for (const j of [x ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]) if (j >= 0 && j < N * N && !wet[j] && cells[j] < share) { wet[j] = 1; todo.push(j); } }
    return [wet, wet.subarray(N * (N - 1)).some(Boolean)];
  }
  function draw() {
    const share = $('#s').value / 100, [g, w] = pen($('#c')), s = w / N, [wet, through] = flood(luck, share); $('#l').textContent = `${$('#s').value}%`; g.fillStyle = '#3B3129'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < N * N; i++) if (luck[i] < share) { g.fillStyle = wet[i] ? '#58B4E6' : '#8F8273'; g.fillRect((i % N) * s, Math.floor(i / N) * s, s + 0.5, s + 0.5); }
    $('#b').innerHTML = through ? '<b>The water gets through.</b>' : '<b>The water’s stuck.</b>';
  }
  $('#s').oninput = () => { $('#n').textContent = ''; draw(); }; $('#go').onclick = () => { luck = deal(); draw(); };
  $('#many').onclick = () => { let yes = 0; for (let i = 0; i < 200; i++) if (flood(deal(), $('#s').value / 100)[1]) yes++; $('#n').textContent = `With ${$('#s').value}% holes, the water got through ${yes} of 200 blocks.`; };
  luck = deal(); draw(); return sized($('#c'), draw);
}
