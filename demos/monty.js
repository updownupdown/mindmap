// Three doors, one car, and a host who knows.
import { panel } from './kit.js';
export default function monty(box, { color, ink }) {
  const $ = panel(box, `
    <div id="d" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px"></div><p class="note" id="n" style="min-height:2.8em"></p>
    <div id="b" style="display:grid;gap:10px"></div><div class="ends"><span>Switched <b id="s"></b></span><span>Stayed <b id="t"></b></span></div><button class="btn wide" id="many">Play 1,000 games each way</button>`);
  const tally = { s: [0, 0], t: [0, 0] }; let car, pick, open, end;
  const fresh = () => { car = (Math.random() * 3) | 0; pick = open = null; end = null; show(); };
  const pct = ([w, n]) => (n ? `${w} of ${n.toLocaleString('en-CA')} (${Math.round(100 * w / n)}%)` : '–');
  function show() {
    $('#d').innerHTML = [0, 1, 2].map((i) => { const shown = end !== null || open === i, what = i === car ? 'Car' : 'Goat'; return `<button data-i="${i}" aria-label="Door ${i + 1}" ${pick !== null && end === null ? 'disabled' : ''} style="height:120px;border-radius:14px;border:3px solid ${(end ?? pick) === i ? ink : 'transparent'};background:${shown ? '#15181B' : color};color:${shown ? (what === 'Car' ? color : '#8C979E') : '#0B0C0E'};font:600 ${shown ? 19 : 34}px Outfit,sans-serif">${shown ? what : i + 1}</button>`; }).join('');
    $('#n').textContent = end !== null ? (end === car ? 'You’ve won the car.' : 'It’s a goat.') : pick === null ? 'One door hides a car, and the others hide goats. Pick one.' : `The host knows where the car is. He opens door ${open + 1}, and it’s a goat. Do you want to swap?`;
    $('#b').innerHTML = end !== null ? '<button class="btn wide main" data-a="new">Play again</button>' : pick === null ? '' : `<button class="btn wide main" data-a="sw">Switch to door ${3 - pick - open + 1}</button><button class="btn wide" data-a="st">Stay with door ${pick + 1}</button>`;
    $('#s').textContent = pct(tally.s); $('#t').textContent = pct(tally.t);
  }
  $('#d').onclick = (e) => { const i = e.target.dataset.i; if (i === undefined || pick !== null) return; pick = +i; const o = [0, 1, 2].filter((k) => k !== pick && k !== car); open = o[(Math.random() * o.length) | 0]; show(); };
  $('#b').onclick = (e) => { const a = e.target.dataset.a; if (a === 'new') return fresh(); if (!a) return; end = a === 'sw' ? 3 - pick - open : pick; const t = tally[a === 'sw' ? 's' : 't']; t[1]++; if (end === car) t[0]++; show(); };
  $('#many').onclick = () => { for (let i = 0; i < 1000; i++) { if (Math.random() * 3 >= 1) tally.s[0]++; tally.s[1]++; if (Math.random() * 3 < 1) tally.t[0]++; tally.t[1]++; } show(); }; fresh();
}
