// A ring of neighbours, and what a few long-distance friendships do to it.
import { panel, dice } from './kit.js';
export default function shortcuts(box, { color, ink }) {
  const N = 60, $ = panel(box, `<svg viewBox="0 0 320 300" role="img" aria-label="Sixty people in a ring, joined to their neighbours and by a few shortcuts"></svg><label class="slide"><span>Friends far away <b id="s"></b></span><input type="range" min="0" max="30" step="1" value="0" aria-label="Number of long-distance friendships"></label><p class="big"><b id="k"></b> <span>handshakes between two people, on average</span></p><p class="note" id="n"></p>`);
  const r = dice(17), far = []; while (far.length < 30) { const a = (r() * N) | 0, b = (r() * N) | 0, d = Math.min((a - b + N) % N, (b - a + N) % N); if (d > 8) far.push([a, b]); } const P = (i) => [160 + 138 * Math.sin(i / N * 2 * Math.PI), 150 - 138 * Math.cos(i / N * 2 * Math.PI)];
  function show() {
    const m = +$('input').value, E = Array.from({ length: N }, (_, i) => [(i + 1) % N, (i + 2) % N, (i + N - 1) % N, (i + N - 2) % N]); far.slice(0, m).forEach(([a, b]) => { E[a].push(b); E[b].push(a); }); let sum = 0, way = null, worst = 0;
    for (let s = 0; s < N; s++) { const d = Array(N).fill(-1), up = Array(N).fill(-1), q = [s]; d[s] = 0; for (const x of q) for (const y of E[x]) if (d[y] < 0) { d[y] = d[x] + 1; up[y] = x; q.push(y); } d.forEach((v, i) => { sum += v; if (s === 0 && i === 30) { way = [i]; while (up[way[0]] >= 0) way.unshift(up[way[0]]); } worst = Math.max(worst, v); }); }
    const ln = (a, b, c, w, o = 1) => `<path d="M${P(a)}L${P(b)}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"/>`; $('svg').innerHTML = Array.from({ length: N }, (_, i) => ln(i, (i + 1) % N, '#5B646B', 1.6) + ln(i, (i + 2) % N, '#5B646B', 1.2)).join('') + far.slice(0, m).map(([a, b]) => ln(a, b, '#7C8790', 1.4, 0.7)).join('') + way.slice(1).map((x, i) => ln(way[i], x, color, 4)).join('') + Array.from({ length: N }, (_, i) => `<circle cx="${P(i)[0]}" cy="${P(i)[1]}" r="${way.includes(i) ? 5.5 : 3.4}" fill="${way.includes(i) ? color : ink}"/>`).join('');
    $('#s').textContent = m; $('#k').textContent = (sum / N / (N - 1)).toFixed(1); $('#n').textContent = `The coloured line is the shortest way from the top to the bottom: ${way.length - 1} handshakes. The longest trip in the whole ring is ${worst}.`;
  }
  $('input').oninput = show; show();
}
