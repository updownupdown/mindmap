// Bid for a jar of coins against eleven others who are guessing just like you.
import { panel, pen, sized } from './kit.js';

export default function jar(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:200px" role="img" aria-label="A glass jar with coins in it"></canvas>
    <label class="slide"><span>Your bid: <b id="l"></b></span><input type="range" id="s" min="5" max="60" value="25"></label>
    <button class="btn wide main" id="go">Bid</button><p class="note" id="n" style="min-height:7em" aria-live="polite"></p>`);
  let coins = 0, bids = null, spots = [];
  function fill() {
    coins = 18 + Math.floor(Math.random() * 25); bids = null;
    spots = Array.from({ length: coins }, (_, i) => [((i % 5) + (Math.floor(i / 5) % 2) * 0.5) / 4.5, Math.floor(i / 5) + Math.random() * 0.3, Math.random()]);
    $('#n').textContent = 'Every coin is worth $1. Twelve people bid, and the highest bid gets the jar.'; $('#go').textContent = 'Bid'; draw();
  }
  function draw() {
    const [g, w, h] = pen($('#c')), jarW = 130, x = bids ? w * 0.08 : (w - jarW) / 2;
    spots.forEach(([a, b, c]) => { g.fillStyle = c > 0.5 ? '#D9B25A' : '#C49A3F'; g.strokeStyle = '#6E5420'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x + 18 + a * (jarW - 36), h - 22 - b * 15, 13, 7 + c * 5, c * 3, 0, 7); g.fill(); g.stroke(); });
    g.strokeStyle = 'rgba(220,235,240,.7)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, 22, jarW, h - 30, 18); g.stroke(); g.beginPath(); g.moveTo(x + 12, 14); g.lineTo(x + jarW - 12, 14); g.stroke();
    if (!bids) return;
    const left = x + jarW + 24, wide = w - left - 12, at = (v) => left + (v / 70) * wide;
    g.strokeStyle = '#F3F1EC'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(at(coins), 20); g.lineTo(at(coins), h - 12); g.stroke(); g.setLineDash([]);
    [...bids].sort((p, q) => q.v - p.v).forEach((b, i) => { g.fillStyle = b.me ? ink : '#6B757B'; g.fillRect(left, 26 + i * 13, at(b.v) - left, 9); });
  }
  $('#s').oninput = () => { $('#l').textContent = `$${$('#s').value}`; }; $('#s').oninput();
  $('#go').onclick = () => {
    if (bids) { fill(); return; }
    // The others look at the same jar. Their errors go both ways and cancel out on average.
    bids = Array.from({ length: 11 }, () => ({ v: Math.max(4, Math.round(coins * (1 + (Math.random() + Math.random() + Math.random() - 1.5) * 0.7))) }));
    bids.push({ v: Number($('#s').value), me: true });
    const top = Math.max(...bids.map((b) => b.v)), mean = Math.round(bids.reduce((a, b) => a + b.v, 0) / 12), mine = bids[11].v === top, gain = coins - top;
    const result = gain < 0 ? `loses $${-gain}` : gain ? `makes $${gain}` : 'breaks even';
    $('#n').textContent = `There was $${coins} in the jar (dashed line). The average bid was $${mean}. The winner paid $${top} and ${result}${mine ? '. And that’s you.' : '.'}`;
    $('#go').textContent = 'Another jar'; draw();
  };
  fill(); return sized($('#c'), draw);
}
