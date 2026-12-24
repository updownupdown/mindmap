// Make the famous Dunning-Kruger graph out of invented people.
import { panel, pen, sized, dice } from './kit.js';

export default function knowing(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:250px" role="img" aria-label="Real and guessed scores for four groups, from worst to best"></canvas><label class="slide"><span>How well they know themselves: <b id="v"></b></span><input type="range" id="s" min="0" max="100" step="5" value="0" aria-label="How well people know themselves"></label><button class="btn wide main" id="again">Another 1,000 people</button><p class="note" id="n" style="min-height:5.6em" aria-live="polite"></p>`);
  let seed = 7;
  function draw() {
    const know = $('#s').value / 100, r = dice(seed), N = 1000;
    // Everyone has a real rank. The guess is part self-knowledge, part pure chance, and all of it a little too rosy.
    const folk = Array.from({ length: N }, () => { const rank = r() * 100, luck = 40 + r() * 50; return [rank, know * rank + (1 - know) * luck]; }).sort((a, b) => a[0] - b[0]);
    const mean = (q, k) => folk.slice((q * N) / 4, ((q + 1) * N) / 4).reduce((s, p) => s + p[k], 0) / (N / 4), real = [0, 1, 2, 3].map((q) => mean(q, 0)), guess = [0, 1, 2, 3].map((q) => mean(q, 1));
    const [g, w, h] = pen($('#c')), X = (q) => 44 + (q * (w - 78)) / 3, Y = (v) => h - 40 - (v / 100) * (h - 66); g.font = '12px sans-serif';
    [0, 50, 100].forEach((v) => { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(30, Y(v)); g.lineTo(w - 12, Y(v)); g.stroke(); g.fillStyle = '#A9AFB3'; g.textAlign = 'right'; g.fillText(v, 25, Y(v) + 4); });
    g.textAlign = 'center'; ['worst', '', '', 'best'].forEach((t, q) => g.fillText(t || (q === 1 ? '2nd' : '3rd'), X(q), h - 20)); g.fillText('quarter of the group', w / 2, h - 4);
    [[real, '#A9AFB3'], [guess, ink]].forEach(([a, colour]) => { g.strokeStyle = g.fillStyle = colour; g.lineWidth = 2.5; g.beginPath(); a.forEach((v, q) => g.lineTo(X(q), Y(v))); g.stroke(); a.forEach((v, q) => { g.beginPath(); g.arc(X(q), Y(v), 4.5, 0, 7); g.fill(); }); });
    const gap = guess[0] - real[0]; g.textAlign = 'left'; g.fillStyle = ink; g.fillText('what they guess', X(0) - 6, Math.min(Y(guess[0]), Y(guess[1])) - 12); g.fillStyle = '#A9AFB3'; if (gap > 12) g.fillText('how they really did', X(0) + 14, Y(real[0]) + 14);
    $('#v').textContent = `${$('#s').value}%`; $('#n').textContent = know === 0 ? `These people haven’t a clue. Each has picked a number at random, a bit above the middle. And there’s the famous picture: the worst put themselves ${Math.round(gap)} points too high.` : know < 0.95 ? `The worst quarter puts itself ${Math.round(gap)} points too high. Nobody was made more foolish than the others here. They’re just at the bottom, so there’s more room to be wrong upwards.` : 'Now everybody knows exactly how good they are, and the two lines are the same.';
  }
  $('#s').oninput = draw; $('#again').onclick = () => { seed++; draw(); }; draw(); return sized($('#c'), draw);
}
