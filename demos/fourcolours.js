// Colour a map so that no two neighbours match.
import { panel, dice } from './kit.js';
const W = 160, H = 130, C = [[255, 122, 107], [242, 193, 78], [111, 180, 232], [127, 203, 107]], N = 17;
export default function fourcolours(box, { ink }) {
  const $ = panel(box, `<canvas id="c" width="${W * 2}" height="${H * 2}" style="width:100%;height:auto;border-radius:14px;display:block" role="img" aria-label="A map of countries"></canvas>
    <div class="chips" id="k">${C.map((c, i) => `<button class="chip" data-k="${i}" aria-label="Colour ${i + 1}" style="padding:0;width:52px;height:40px"><i style="display:block;width:22px;height:22px;border-radius:50%;margin:auto;background:rgb(${c})"></i></button>`).join('')}</div><button class="btn wide" id="new">Another map</button><p class="note" id="n"></p>`);
  const cv = $('#c'), g = cv.getContext('2d'); let own, adj, col, pen = 0, seed = 5;
  function make() {
    const r = dice(seed++), S = Array.from({ length: N }, () => [r() * W, r() * H]), wob = Array.from({ length: 6 }, () => [r() * 6.3, r() * 0.09 + 0.03, r() * 0.09 + 0.03]); for (let q = 0; q < 2; q++) { const s = S.map(() => [0, 0, 0]); for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) { let b = 0, bd = 1e9; S.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; b = i; } }); s[b][0] += x; s[b][1] += y; s[b][2]++; } S.forEach((p, i) => { if (s[i][2]) { p[0] = p[0] * 0.4 + 0.6 * s[i][0] / s[i][2]; p[1] = p[1] * 0.4 + 0.6 * s[i][1] / s[i][2]; } }); }
    own = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x + 4 * Math.sin(y * wob[0][1] * 2 + wob[0][0]) + 2.4 * Math.sin(y * wob[1][1] * 4 + wob[1][0]), v = y + 4 * Math.sin(x * wob[2][1] * 2 + wob[2][0]) + 2.4 * Math.sin(x * wob[3][1] * 4 + wob[3][0]); let b = 0, bd = 1e9; S.forEach((p, i) => { const d = (p[0] - u) ** 2 + (p[1] - v) ** 2; if (d < bd) { bd = d; b = i; } }); own[y * W + x] = b; }
    const cnt = {}; for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) for (const o of [own[y * W + x + 1], own[(y + 1) * W + x]]) { const a = own[y * W + x]; if (a !== o) { const q = a < o ? `${a},${o}` : `${o},${a}`; cnt[q] = (cnt[q] || 0) + 1; } } adj = Object.entries(cnt).filter(([, c]) => c > 4).map(([q]) => q.split(',').map(Number)); col = Array(N).fill(-1); draw();
  }
  function draw() {
    const im = g.createImageData(W * 2, H * 2), bad = new Set(); adj.forEach(([a, b]) => { if (col[a] >= 0 && col[a] === col[b]) { bad.add(a); bad.add(b); } });
    for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) { const X = x >> 1, Y = y >> 1, o = own[Y * W + X], e = (X && own[Y * W + X - 1] !== o) || (Y && own[(Y - 1) * W + X] !== o), i = (y * W * 2 + x) * 4; let c = e ? [11, 12, 14] : col[o] < 0 ? [58, 65, 71] : C[col[o]]; if (!e && bad.has(o) && (x + y) % 12 < 4) c = [11, 12, 14]; im.data.set([...c, 255], i); }
    g.putImageData(im, 0, 0); const left = col.filter((c) => c < 0).length; $('#n').textContent = bad.size ? 'The striped ones touch a neighbour of the same colour.' : left ? `Pick a colour and tap a country. ${left} to go.` : `Done, with ${new Set(col).size} colours.`; box.querySelectorAll('.chip').forEach((b) => { b.style.boxShadow = +b.dataset.k === pen ? `0 0 0 2px ${ink}` : 'none'; });
  }
  $('#k').onclick = (e) => { const b = e.target.closest('.chip'); if (b) { pen = +b.dataset.k; draw(); } }; $('#new').onclick = make;
  cv.onclick = (e) => { const r = cv.getBoundingClientRect(), o = own[Math.min(H - 1, ((e.clientY - r.top) / r.height * H) | 0) * W + Math.min(W - 1, ((e.clientX - r.left) / r.width * W) | 0)]; col[o] = col[o] === pen ? -1 : pen; draw(); }; make();
}
