// Two generals, one valley, and messengers who don't always arrive.
import { panel, pen, loop } from './kit.js';
const KNOWS = ['A proposes to attack at dawn.', 'B knows the plan.', 'A knows that B knows.', 'B knows that A knows that B knows.', 'A knows that B knows that A knows that B knows.'];

export default function messengers(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:170px" role="img" aria-label="Two camps on hills, with a valley between them"></canvas>
    <p class="big" id="b" aria-live="polite" style="min-height:2.6em"></p><p class="note" id="n" style="min-height:4.2em"></p>
    <button class="btn wide main" id="go">Send a messenger from A to B</button><button class="btn wide" id="again">Start again</button>`);
  let arrived = 0, at = -1, lost = false, said = '';
  const tell = () => {
    const from = arrived % 2 ? 'B' : 'A', to = arrived % 2 ? 'A' : 'B';
    $('#b').textContent = arrived < KNOWS.length ? KNOWS[arrived] : `${arrived} messengers got through.`;
    $('#n').textContent = said || (arrived ? `But ${from} can’t be sure that ${to} will hear about it. If the next messenger is caught, ${to} doesn’t know that this one arrived, and may not dare to attack.` : 'One messenger in three is caught in the valley. Whoever attacks alone is lost.');
    $('#go').textContent = `Send a messenger from ${from} to ${to}`; $('#go').disabled = at >= 0;
  };
  $('#go').onclick = () => { at = 0; lost = Math.random() < 1 / 3; said = 'On the way through the valley…'; tell(); };
  $('#again').onclick = () => { at = -1; arrived = 0; said = ''; tell(); }; tell();
  return loop($('#c'), (dt) => {
    const [g, w, h] = pen($('#c')), y = (p) => h * 0.42 + Math.sin(p * Math.PI) * h * 0.4;
    if (at >= 0) {
      at += dt / 1.3;
      if (lost && at > 0.55) { at = -1; said = 'The messenger was caught. Nobody on either side knows that yet. All you can do is wait, and then send another.'; tell(); }
      else if (at >= 1) { at = -1; arrived++; said = ''; tell(); }
    }
    g.fillStyle = '#1C2A2E'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = '#2F4A40'; g.beginPath(); g.moveTo(0, h);
    for (let i = 0; i <= 40; i++) g.lineTo((i / 40) * w, y(i / 40) + 8); g.lineTo(w, h); g.fill();
    g.fillStyle = '#7A3B34'; g.beginPath(); g.roundRect(w / 2 - 26, h * 0.72, 52, 20, 4); g.fill(); g.fillStyle = '#F3F1EC'; g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText('enemy', w / 2, h * 0.72 + 14);
    [['A', 0.07], ['B', 0.93]].forEach(([name, p]) => { const x = p * w, top = y(p); g.fillStyle = '#E8E1CF'; g.beginPath(); g.moveTo(x - 17, top + 8); g.lineTo(x, top - 22); g.lineTo(x + 17, top + 8); g.fill(); g.fillStyle = '#15181B'; g.font = '600 14px sans-serif'; g.fillText(name, x, top + 4); });
    if (at >= 0) { const p = arrived % 2 ? 0.88 - at * 0.76 : 0.12 + at * 0.76; g.fillStyle = ink; g.beginPath(); g.arc(p * w, y(p), 6, 0, 7); g.fill(); }
  });
}
