// A population with far too few sons, and what happens to the ones who have more.
import { panel, pen, sized } from './kit.js';
const COUNT = 1200, SPAN = 100;

export default function ratio(box, { ink }) {
  const $ = panel(box, `<label class="slide"><span>At the start, sons make up <b id="l"></b></span><input type="range" id="s" min="5" max="95" step="5" value="15"></label>
    <canvas id="c" style="width:100%;height:190px" role="img" aria-label="A chart of the share of sons over a hundred generations"></canvas>
    <button class="btn wide main" id="go">Let a hundred generations go by</button><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  let line = [], raf = 0;
  const noise = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.09;
  /** Everyone carries a leaning: the chance that one of their children is a son. Children get the mean of their parents' leanings, give or take. */
  function run() {
    const first = $('#s').value / 100; let sons = [], daughters = []; line = [];
    for (let i = 0; i < COUNT; i++) (Math.random() < first ? sons : daughters).push(Math.min(0.98, Math.max(0.02, first + noise() * 1.5)));
    for (let n = 0; n <= SPAN; n++) {
      line.push(sons.length / (sons.length + daughters.length));
      const nextSons = [], nextDaughters = [];
      for (let i = 0; i < COUNT; i++) {
        const m = daughters[Math.floor(Math.random() * daughters.length)], f = sons[Math.floor(Math.random() * sons.length)];
        const lean = Math.min(0.98, Math.max(0.02, (m + f) / 2 + noise())); (Math.random() < m ? nextSons : nextDaughters).push(lean); // the mother's leaning decides
      }
      if (!nextSons.length || !nextDaughters.length) break;
      sons = nextSons; daughters = nextDaughters;
    }
  }
  function draw(upto = line.length) {
    const [g, w, h] = pen($('#c')), at = (i, v) => [34 + (i / SPAN) * (w - 44), 10 + (1 - v) * (h - 34)];
    g.font = '12px sans-serif'; g.fillStyle = '#A9AFB3'; g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1;
    [[0, '0%'], [0.5, '50%'], [1, '100%']].forEach(([v, name]) => { const [x, y] = at(0, v); g.fillText(name, 0, y + 4); g.beginPath(); g.moveTo(x, y); g.lineTo(w - 10, y); g.stroke(); });
    g.fillText('generations', w - 74, h - 4); g.strokeStyle = ink; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); line.slice(0, upto).forEach((v, i) => g.lineTo(...at(i, v))); g.stroke();
    if (!line.length) { g.fillStyle = ink; g.beginPath(); g.arc(...at(0, $('#s').value / 100), 5, 0, 7); g.fill(); }
  }
  const reset = () => { cancelAnimationFrame(raf); line = []; const v = $('#s').value; $('#l').textContent = `${v}% of the children`; $('#n').textContent = v < 50 ? `Each son will have ${((100 - v) / v).toFixed(1).replace('.0', '')} times as many children as a daughter, on average.` : v > 50 ? `Each daughter will have ${(v / (100 - v)).toFixed(1).replace('.0', '')} times as many children as a son, on average.` : 'Sons and daughters do equally well. Nothing pulls either way.'; draw(); };
  $('#s').oninput = reset;
  $('#go').onclick = () => { run(); let n = 0; const step = () => { n += 2; draw(n); if (n < line.length) raf = requestAnimationFrame(step); else $('#n').textContent = `It ends up at about ${Math.round((line.slice(-20).reduce((a, b) => a + b) / 20) * 100)}%. Nobody aimed for that. Whichever was rarer did better, until neither was rare.`; }; cancelAnimationFrame(raf); step(); };
  reset(); const stop = sized($('#c'), () => draw()); return () => { stop(); cancelAnimationFrame(raf); };
}
