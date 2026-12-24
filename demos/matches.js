// Matching students and hospitals, one offer at a time.
import { panel } from './kit.js';
const STUDENTS = ['Ana', 'Ben', 'Cleo', 'Dev'], HOSPITALS = ['North', 'Lake', 'Hill', 'Port'];
const WANT = [[1, 0, 2, 3], [1, 2, 0, 3], [0, 1, 3, 2], [1, 0, 3, 2]]; // each student's list, best first
const RANK = [[0, 3, 1, 2], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 0, 1]]; // each hospital's list, best first

export default function matches(box, { color }) {
  const $ = panel(box, `<div id="t" style="display:grid;gap:8px"></div>
    <p class="note" id="n" style="min-height:5.6em" aria-live="polite"></p><button class="btn wide main" id="go">First application</button>`);
  let next, holds, done, steps;
  const reset = () => { next = [0, 0, 0, 0]; holds = [null, null, null, null]; done = false; steps = 0; $('#n').textContent = 'Every student has a list of hospitals, and every hospital has a list of students. Each hospital has one place.'; $('#go').textContent = 'First application'; draw(); };
  function draw(busy = -1) {
    $('#t').innerHTML = HOSPITALS.map((name, i) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:10px 14px;border-radius:12px;background:${i === busy ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.05)'}">
      <span>${name}<br><small style="color:#A9AFB3">wants ${RANK[i].map((s) => STUDENTS[s]).join(', ')}</small></span><b style="color:${holds[i] === null ? '#7C858A' : color};align-self:center">${holds[i] === null ? 'free' : STUDENTS[holds[i]]}</b></div>`).join('');
  }
  $('#go').onclick = () => {
    if (done) { reset(); return; }
    const s = STUDENTS.findIndex((_, i) => !holds.includes(i));
    if (s < 0) { done = true; $('#n').textContent = `Everyone has a place, after ${steps} applications. Is there a student and a hospital who’d both rather have each other? No. Nobody has a reason to break the deal.`; $('#go').textContent = 'Start again'; draw(); return; }
    const h = WANT[s][next[s]++], old = holds[h], name = STUDENTS[s]; steps++;
    if (old === null) { holds[h] = s; $('#n').textContent = `${name} applies to ${HOSPITALS[h]}, choice number ${next[s]}. The place is free, so ${HOSPITALS[h]} says “maybe”.`; }
    else if (RANK[h].indexOf(s) < RANK[h].indexOf(old)) { holds[h] = s; $('#n').textContent = `${name} applies to ${HOSPITALS[h]}, which likes ${name} better than ${STUDENTS[old]}. ${STUDENTS[old]} is out, and has to try the next one on the list.`; }
    else $('#n').textContent = `${name} applies to ${HOSPITALS[h]}, but it would rather keep ${STUDENTS[old]}. ${name} has to try the next one.`;
    $('#go').textContent = holds.includes(null) ? 'Next application' : 'Is everybody happy?'; draw(h);
  };
  reset();
}
