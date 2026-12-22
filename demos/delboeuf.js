// The Delboeuf illusion: match the dark circle on one plate to the same circle on another.
import { panel } from './kit.js';
export default function delboeuf(box, { color, ink }) {
  const $ = panel(box, `
    <svg viewBox="0 0 320 150" role="img" aria-label="Two servings of food, one on a small plate and one on a large plate"><g fill="#E9E6DE"><circle cx="66" cy="75" r="42"/><circle cx="238" cy="75" r="74"/></g><g fill="none" stroke="#C9C5BA" stroke-width="2"><circle cx="66" cy="75" r="37"/><circle cx="238" cy="75" r="67"/></g><circle id="a" cx="66" cy="75" r="32" fill="${color}"/><circle id="b" cx="238" cy="75" r="24" fill="${color}"/></svg>
    <label class="slide"><span>Make the two servings the same size</span><input type="range" min="20" max="46" step="0.5" value="22" aria-label="Size of the serving on the large plate"></label>
    <button class="btn wide" id="go">Check</button><p class="note" id="n">Trust your eye, and don’t measure.</p>`);
  let shown = false; const r = () => +$('input').value;
  const set = () => $('#b').setAttribute('r', r());
  $('input').oninput = () => { set(); if (shown) { shown = false; $('#a').setAttribute('cx', 66); $('#a').setAttribute('fill-opacity', 1); $('#go').textContent = 'Check'; $('#n').textContent = 'Trust your eye, and don’t measure.'; } };
  $('#go').onclick = () => {
    shown = !shown; $('#a').setAttribute('cx', shown ? 238 : 66); $('#a').setAttribute('fill', shown ? ink : color); $('#a').setAttribute('fill-opacity', shown ? 0.65 : 1); $('#go').textContent = shown ? 'Put it back' : 'Check';
    const d = Math.round((r() ** 2 / 32 ** 2 - 1) * 100);
    $('#n').textContent = !shown ? 'Trust your eye, and don’t measure.' : Math.abs(d) <= 4 ? 'Spot on. That’s rarer than you’d think.' : d > 0 ? `You served yourself ${d}% more food on the big plate.` : `You gave the big plate ${-d}% less food.`;
  };
  set();
}
