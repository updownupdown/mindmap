// Adelson's checkerboard, drawn from scratch: two squares of the very same grey.
import { panel } from './kit.js';
export default function checkers(box) {
  const $ = panel(box, `<svg viewBox="0 0 320 250" style="border-radius:12px" role="img" aria-label="A checkerboard with a cylinder that throws a shadow over it. Two squares are marked A and B."></svg><button class="btn wide main" id="go"></button><p class="note" id="n"></p>`); let step = 0;
  const L = 178, D = 108, K = D / L, P = (i, j) => [160 + (i - j) * 28.5, 76 + (i + j) * 15.2 + 4], poly = (p, f, o = '') => `<path d="M${p.map((q) => q.map((v) => v.toFixed(1))).join('L')}Z" fill="${f}" ${o}/>`, gr = (v) => { const k = Math.round(v); return `rgb(${k},${k},${k})`; };
  function show() {
    let s = `<path d="M0 0H320V250H0Z" fill="#8FA3AE"/>`; const n = 5, clip = [], cell = (i, j) => [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += poly(cell(i, j), gr((i + j) % 2 ? D : L));
    const sh = 'M218 92L118 134Q58 168 82 188Q112 204 160 180L262 128Z'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) clip.push(poly(cell(i, j), gr(((i + j) % 2 ? D : L) * K)));
    s += `<defs><filter id="chb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><mask id="chm"><path d="${sh}" fill="#fff" filter="url(#chb)"/></mask><linearGradient id="chc"><stop offset="0" stop-color="#2F6B48"/><stop offset=".6" stop-color="#69B58A"/><stop offset="1" stop-color="#4F9A70"/></linearGradient></defs><g mask="url(#chm)">${clip.join('')}</g>`;
    const A = cell(0, 3), B = cell(2, 2), mid = (c) => [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2], a = mid(A), b = mid(B); s += poly(A, gr(D)) + poly(B, gr(D));
    s += `<path d="${[P(0, 5), P(5, 5), P(5, 0)].map((q, i) => (i ? 'L' : 'M') + q).join('')}l0 14L${P(5, 5)[0]} ${P(5, 5)[1] + 14}L${P(0, 5)[0]} ${P(0, 5)[1] + 14}Z" fill="#4A5258"/><path d="M206 40V108A30 13 0 0 0 266 108V40Z" fill="url(#chc)"/><ellipse cx="236" cy="40" rx="30" ry="13" fill="#8CCFA8"/>`;
    if (step) s += `<path d="M${a[0] - 11} ${a[1] - 4}L${a[0] + 11} ${a[1] - 4}L${b[0] + 11} ${b[1] + 3}L${b[0] - 11} ${b[1] + 3}Z" fill="${gr(D)}"/>`; s += `<text x="${a[0]}" y="${a[1] + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#111">A</text><text x="${b[0]}" y="${b[1] + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#111">B</text>`;
    $('svg').innerHTML = s; $('#go').textContent = step ? 'Take the strip away' : 'Join A and B with a strip'; $('#n').textContent = step ? `The strip is one plain grey, number ${D} on a scale from 0 to 255. So are A and B.` : 'A is a dark square in the light. B is a light square in the shadow.';
  }
  $('#go').onclick = () => { step = 1 - step; show(); }; show();
}
