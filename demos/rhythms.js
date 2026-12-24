// Two hands, two counts, and one place where they meet.
import { panel, pen, loop, audio, playLabel } from './kit.js';
const PAIRS = [[3, 2], [4, 3], [5, 4], [7, 4]];

export default function rhythms(box, { ink }) {
  const $ = panel(box, `<canvas id="c" class="tall" style="height:230px" role="img" aria-label="Two rings of beats, with a hand going round"></canvas><button class="btn wide main" id="go"></button>
    <div class="chips" id="k" style="margin-top:12px">${PAIRS.map(([a, b], i) => `<button class="chip" data-i="${i}" aria-pressed="${!i}">${a} against ${b}</button>`).join('')}</div>
    <label class="slide"><span>Speed: <b id="l"></b></span><input type="range" id="s" min="0" max="100" value="30"></label><p class="note" id="n" style="min-height:4.2em" aria-live="polite"></p>`);
  const sound = audio(0.35); let pair = 0, on = false, phase = 0, lit = [], tones = null;
  const rate = () => 0.35 * 2 ** (($('#s').value / 100) * 8.2); // rounds a second, from slow clapping to a hum
  function hum(yes) { if (yes && !tones) { const c = sound.open(); tones = PAIRS[pair].map(() => { const o = c.createOscillator(), v = c.createGain(); o.type = 'triangle'; v.gain.value = 0.25; o.connect(v).connect(sound.out); o.start(); return o; }); } if (!yes && tones) { tones.forEach((o) => o.stop()); tones = null; } tones?.forEach((o, i) => { o.frequency.value = rate() * PAIRS[pair][i]; }); }
  function show() {
    const r = rate(), [a, b] = PAIRS[pair], fast = r > 12; $('#go').innerHTML = playLabel(on); $('#l').textContent = r < 12 ? `${r.toFixed(1)} rounds a second` : `${Math.round(r)} rounds a second`; $('#k').querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', i === pair));
    const chord = ['a fifth, the start of “Twinkle, Twinkle, Little Star”', 'a fourth, the start of “Here Comes the Bride”', 'a major third, bright and sweet', 'a seventh, rather bluesy'][pair];
    $('#n').textContent = fast ? `Too fast to count. Now it’s two notes, ${Math.round(r * a)} and ${Math.round(r * b)} beats a second, and together they make ${chord}.` : `One hand beats ${a} times a round, the other ${b} times. They only meet at the top.`; hum(on && fast);
  }
  $('#go').onclick = () => { on = !on; if (on) { sound.open(); phase = 0; [0, 1].forEach(tick); } show(); }; $('#k').onclick = (e) => { if (e.target.dataset.i) { pair = Number(e.target.dataset.i); phase = 0; hum(false); show(); } }; $('#s').oninput = show;
  const tick = (i) => { lit[i] = 1; sound.note(i ? 330 : 780, 0, 0.09, i ? 0.8 : 0.55, 'triangle'); };
  show(); const stop = loop($('#c'), (dt) => {
    const [g, w, h] = pen($('#c')), r = rate(), before = phase; if (on) phase += dt * Math.min(r, 3);
    if (on && r <= 12) { const step = dt * r, from = r > 3 ? (before / Math.min(r, 3)) * r : before; PAIRS[pair].forEach((n, i) => { if (Math.floor((from + step) * n) > Math.floor(from * n)) tick(i); }); }
    PAIRS[pair].forEach((n, i) => { const R = i ? 58 : 94; lit[i] = Math.max(0, (lit[i] ?? 0) - dt * 5); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, R, 0, 7); g.stroke();
      const now = Math.floor((((phase % 1) + 1) % 1) * n + 1e-6); for (let k = 0; k < n; k++) { const a = (k / n) * 2 * Math.PI - Math.PI / 2; g.fillStyle = i ? '#F3F1EC' : ink; g.globalAlpha = on && k === now ? 1 : 0.55; g.beginPath(); g.arc(w / 2 + Math.cos(a) * R, h / 2 + Math.sin(a) * R, 7 + (k === now ? lit[i] * 6 : 0), 0, 7); g.fill(); g.globalAlpha = 1; } });
    const a = phase * 2 * Math.PI - Math.PI / 2; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.cos(a) * 104, h / 2 + Math.sin(a) * 104); g.stroke();
  });
  return () => { stop(); hum(false); sound.close(); };
}
