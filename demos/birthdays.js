// Fill rooms with people and look for shared birthdays.
import { panel } from './kit.js';
export default function birthdays(box, { color, ink }) {
  const $ = panel(box, `
    <svg viewBox="0 0 322 112" role="img" aria-label="A year of days, with a dot for each birthday"></svg>
    <label class="slide"><span>People in the room <b id="p"></b></span><input type="range" min="2" max="70" step="1" value="23" aria-label="People in the room"></label>
    <p class="big"><b id="k"></b> <span>chance that two of them share a birthday</span></p>
    <button class="btn wide main" id="go">Fill a room</button><button class="btn wide" id="many">Fill 1,000 rooms</button><p class="note" id="n"></p>`);
  let day = [], n = 23; const deal = () => Array.from({ length: n }, () => (Math.random() * 365) | 0), hit = (d) => new Set(d).size < d.length;
  const DAY = (d) => new Date(Date.UTC(2023, 0, 1 + d)).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  function draw() {
    const c = {}; day.forEach((d) => { c[d] = (c[d] || 0) + 1; }); let s = '';
    for (let i = 0; i < 365; i++) { const x = 5 + (i % 46) * 6.95, y = 7 + ((i / 46) | 0) * 14, k = c[i] || 0; s += `<circle cx="${x}" cy="${y}" r="${k > 1 ? 5.4 : k ? 3.6 : 1.7}" fill="${k > 1 ? color : k ? ink : '#39434A'}"/>`; } $('svg').innerHTML = s;
  }
  function odds() { let q = 1; for (let i = 0; i < n; i++) q *= (365 - i) / 365; $('#p').textContent = n; $('#k').textContent = `${((1 - q) * 100).toFixed(n > 45 ? 1 : 0)}%`; }
  $('input').oninput = (e) => { n = +e.target.value; odds(); };
  $('#go').onclick = () => { day = deal(); draw(); const twice = [...new Set(day.filter((d, i) => day.indexOf(d) !== i))]; $('#n').textContent = twice.length ? `A match: ${twice.slice(0, 3).map(DAY).join(', ')}${twice.length > 3 ? ' and more' : ''}.` : `${n} people, and ${n} different days. No match this time.`; };
  $('#many').onclick = () => { let k = 0; for (let i = 0; i < 1000; i++) if (hit(deal())) k++; $('#n').textContent = `Out of 1,000 rooms with ${n} people, ${k} had a match.`; };
  odds(); $('#go').onclick();
}
