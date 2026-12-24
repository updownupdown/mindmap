// Guess how many tanks there are from the serial numbers on five of them.
import { panel, pen, sized } from './kit.js';

export default function tanks(box, { ink }) {
  const $ = panel(box, `<div id="t" style="display:flex;gap:8px;flex-wrap:wrap;min-height:44px"></div><label class="slide" style="margin-top:14px"><span>How many do they have? <b id="l"></b></span><input type="range" id="s" min="10" max="500" value="250"></label>
    <canvas id="c" style="width:100%;height:66px" role="img" aria-label="The captured numbers on a line"></canvas><button class="btn wide main" id="go">That’s my guess</button><p class="note" id="n" style="min-height:5.6em" aria-live="polite"></p>`);
  let total, seen, done;
  function deal() {
    total = 60 + Math.floor(Math.random() * 380); seen = new Set(); while (seen.size < 5) seen.add(1 + Math.floor(Math.random() * total)); seen = [...seen].sort((a, b) => a - b); done = false;
    $('#t').innerHTML = seen.map((n) => `<b style="padding:8px 12px;border-radius:8px;background:#56614A;color:#F3F1EC;font-variant-numeric:tabular-nums">No. ${n}</b>`).join(''); $('#go').textContent = 'That’s my guess'; $('#n').textContent = 'You’ve captured five tanks. They’re numbered from 1 upwards, in the order in which they were built.'; $('#s').disabled = false; draw();
  }
  const best = () => Math.round(seen[4] + seen[4] / 5 - 1);
  function draw() {
    const [g, w] = pen($('#c')), x = (n) => 8 + (n / 500) * (w - 16), v = Number($('#s').value); $('#l').textContent = v;
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x(0), 34); g.lineTo(x(500), 34); g.stroke();
    if (done) { g.strokeStyle = '#7FB77E'; g.lineWidth = 6; g.beginPath(); g.moveTo(x(0), 34); g.lineTo(x(total), 34); g.stroke(); }
    seen.forEach((n) => { g.fillStyle = '#C9D0B8'; g.fillRect(x(n) - 2, 24, 4, 20); }); g.fillStyle = ink; g.beginPath(); g.moveTo(x(v), 20); g.lineTo(x(v) - 7, 6); g.lineTo(x(v) + 7, 6); g.fill();
    if (done) { g.strokeStyle = '#F3F1EC'; g.beginPath(); g.lineWidth = 2; g.moveTo(x(best()), 48); g.lineTo(x(best()), 62); g.stroke(); }
  }
  $('#s').oninput = draw;
  $('#go').onclick = () => {
    if (done) { deal(); return; } done = true; $('#s').disabled = true; const v = Number($('#s').value), mine = Math.abs(v - total), rule = Math.abs(best() - total);
    $('#n').textContent = `There were ${total}. The rule says ${seen[4]} + ${seen[4]} ÷ 5 − 1, which is ${best()} (white mark below the line). ${mine < rule ? 'You were closer this time. Try to do that ten times in a row.' : mine === rule ? 'It’s a tie.' : 'The rule was closer.'}`; $('#go').textContent = 'Capture five more'; draw();
  };
  deal(); return sized($('#c'), draw);
}
