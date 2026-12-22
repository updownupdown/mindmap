// The friendship paradox: tap anyone in a small group and compare them with their friends.
import { panel } from './kit.js';
export default function friends(box, { color, ink }) {
  const P = [['Ana', 160, 104], ['Ben', 82, 62], ['Cleo', 238, 58], ['Dev', 84, 156], ['Eve', 236, 158], ['Finn', 24, 28], ['Gus', 26, 98], ['Hana', 298, 24], ['Ivy', 298, 98], ['Jo', 34, 190], ['Kit', 160, 192], ['Lou', 296, 190], ['Max', 160, 24]];
  const E = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 10], [0, 12], [1, 5], [1, 6], [1, 3], [2, 7], [2, 8], [3, 9], [4, 11], [2, 12], [4, 10]];
  const of = P.map((_, i) => E.filter((e) => e.includes(i)).map(([a, b]) => (a === i ? b : a))), avg = of.map((f) => f.reduce((s, j) => s + of[j].length, 0) / f.length), one = (v) => v.toFixed(1).replace('.0', '');
  const $ = panel(box, `
    <svg viewBox="0 0 320 216" role="img" aria-label="Thirteen people and the friendships between them"><g id="e">${E.map(([a, b], i) => `<path data-e="${i}" d="M${P[a][1]} ${P[a][2]} L${P[b][1]} ${P[b][2]}" stroke="#3A4046" stroke-width="2"/>`).join('')}</g>
    ${P.map(([n, x, y], i) => `<g data-p="${i}" tabindex="0" role="button" aria-label="${n}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="21" fill="transparent"/><circle class="c" cx="${x}" cy="${y}" r="${9 + of[i].length * 1.4}" fill="#5C6470"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="600" fill="#F3F1EC">${of[i].length}</text></g>`).join('')}</svg>
    <p class="big"><b id="t"></b> <span id="s"></span></p><button class="btn wide" id="all">Check everyone</button>`);
  const less = of.filter((f, i) => f.length < avg[i]).length, mean = of.reduce((s, f) => s + f.length, 0) / P.length, fm = avg.reduce((s, v) => s + v, 0) / P.length;
  const paint = (fn, lit) => { P.forEach((_, i) => { box.querySelector(`[data-p="${i}"] .c`).setAttribute('fill', fn(i)); }); E.forEach((e, i) => { const p = box.querySelector(`[data-e="${i}"]`), on = lit !== undefined && e.includes(lit); p.setAttribute('stroke', on ? ink : '#3A4046'); }); };
  function pick(i) { paint((j) => (j === i ? color : of[i].includes(j) ? '#8A7440' : '#5C6470'), i); $('#t').textContent = `${P[i][0]} has ${of[i].length} friend${of[i].length === 1 ? '' : 's'}`; $('#s').textContent = of[i].length === 1 ? `and that friend has ${one(avg[i])}.` : `and they have ${one(avg[i])} on average.`; }
  box.querySelectorAll('[data-p]').forEach((g) => { g.onclick = () => pick(+g.dataset.p); g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+g.dataset.p); } }; });
  $('#all').onclick = () => { paint((i) => (of[i].length < avg[i] ? '#6FA8C9' : color)); $('#t').textContent = `${less} of ${P.length}`; $('#s').textContent = `(in blue) have fewer friends than their friends do. The average person has ${one(mean)} friends. The average friend has ${one(fm)}.`; };
  pick(5);
}
