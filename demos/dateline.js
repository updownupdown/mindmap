// What day is it, all over the world, at one and the same moment?
import { panel, pen, sized } from './kit.js';
const DAYS = ['Monday', 'Tuesday', 'Wednesday'], TINT = ['#6FB4E8', '#F3B45B', '#7FCB9A'];
const PLACES = [['Baker Island', -12], ['Honolulu', -10], ['London', 0], ['Tokyo', 9], ['Kiritimati', 14]];
const two = (n) => String(n).padStart(2, '0');

export default function dateline(box) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite"></p>
    <canvas id="c" style="height:64px;width:100%" role="img" aria-label="The time zones from west to east, coloured by the day of the week"></canvas>
    <div class="ends note"><span>just east of the line</span><span>just west of it</span></div>
    <label class="slide"><span class="note">Tuesday in London, from midnight to midnight</span><input type="range" id="s" min="0" max="1435" step="5" value="630"></label>
    <div id="p" class="note" style="display:grid;grid-template-columns:1fr auto auto;gap:4px 14px"></div>`);
  const slider = $('#s'), day = (zone) => Math.floor((Number(slider.value) + zone * 60) / 1440) + 1;
  function draw() {
    const [g, w, h] = pen($('#c')), cell = w / 27;
    for (let i = 0; i < 27; i++) { g.fillStyle = TINT[day(i - 12)]; g.beginPath(); g.roundRect(i * cell + 1, 6, cell - 2, h - 12, 3); g.fill(); }
  }
  function show() {
    const seen = [...new Set(PLACES.map((p) => day(p[1])))].sort();
    $('#b').innerHTML = `<b>${seen.length} days</b> <span>at the same moment</span>`;
    $('#p').innerHTML = PLACES.map(([name, zone]) => { const t = (Number(slider.value) + zone * 60 + 1440) % 1440, d = day(zone); return `<span>${name}</span><span>${two(Math.floor(t / 60))}:${two(t % 60)}</span><b style="color:${TINT[d]}">${DAYS[d]}</b>`; }).join('');
    draw();
  }
  slider.oninput = show; show();
  return sized($('#c'), draw);
}
