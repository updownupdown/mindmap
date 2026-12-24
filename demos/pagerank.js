// Six pages and their links. Tap one page and then another to add or remove a link.
import { panel } from './kit.js';
const P = [[160, 40], [262, 84], [262, 176], [160, 220], [58, 176], [58, 84]], N = 'ABCDEF';
export default function pagerank(box, { color, ink }) {
  const $ = panel(box, `<svg viewBox="0 0 320 262" role="img" aria-label="Six pages joined by links. Bigger circles have a higher rank."></svg><p class="note" id="n"></p><button class="btn wide" id="re">Back to the start</button>`);
  const START = ['BA', 'CA', 'DA', 'AF', 'EF', 'FE', 'CB', 'DC']; let L = new Set(START), from = null;
  function rank() { let v = Array(6).fill(1 / 6); for (let k = 0; k < 80; k++) { const w = Array(6).fill(0.15 / 6); for (let i = 0; i < 6; i++) { const out = [...L].filter((l) => l[0] === N[i]); if (out.length) out.forEach((l) => { w[N.indexOf(l[1])] += 0.85 * v[i] / out.length; }); else for (let j = 0; j < 6; j++) w[j] += 0.85 * v[i] / 6; } v = w; } return v; }
  function show() {
    const v = rank(), R = v.map((x) => 12 + 32 * Math.sqrt(x)); let s = `<defs><marker id="pr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M1 1 9 5 1 9Z" fill="#8C979E"/></marker></defs>`;
    for (const l of L) { const a = N.indexOf(l[0]), b = N.indexOf(l[1]), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], d = Math.hypot(dx, dy), o = L.has(l[1] + l[0]) ? 6 : 0, nx = -dy / d * o, ny = dx / d * o; s += `<path d="M${P[a][0] + dx / d * R[a] + nx} ${P[a][1] + dy / d * R[a] + ny}L${P[b][0] - dx / d * (R[b] + 5) + nx} ${P[b][1] - dy / d * (R[b] + 5) + ny}" stroke="#8C979E" stroke-width="2" marker-end="url(#pr)"/>`; }
    const top = v.indexOf(Math.max(...v));
    P.forEach(([x, y], i) => { s += `<g data-i="${i}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="30" fill="transparent"/><circle cx="${x}" cy="${y}" r="${R[i]}" fill="${i === top ? color : '#39434A'}" stroke="${from === i ? ink : 'none'}" stroke-width="3"/><text x="${x}" y="${y - 1}" text-anchor="middle" font-size="16" font-weight="600" fill="${i === top ? '#0B0C0E' : '#F3F1EC'}">${N[i]}</text><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="12" fill="${i === top ? '#0B0C0E' : '#C9CFD2'}">${Math.round(v[i] * 100)}%</text></g>`; });
    $('svg').innerHTML = s; $('#n').textContent = from !== null ? `Now tap the page that ${N[from]} should link to. Tap one that it already links to, and the link goes away.` : `${N[top]} is on top. Tap a page, and then another, to change a link.`;
  }
  $('svg').onclick = (e) => { const g = e.target.closest('g[data-i]'); if (!g) return; const i = +g.dataset.i; if (from === null) from = i; else { if (from !== i) { const l = N[from] + N[i]; if (!L.delete(l)) L.add(l); } from = null; } show(); };
  $('#re').onclick = () => { L = new Set(START); from = null; show(); }; show();
}
