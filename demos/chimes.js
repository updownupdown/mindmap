// Ten bells, and a different order for every day of ten thousand years.
import { panel, audio, playLabel } from './kit.js';
const ALL = 3628800, STEP = 1000003; // 10!, and a stride that shares no factor with it
const TONES = [196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3, 659.3];
const DAY = 86400000, START = Date.UTC(2000, 0, 1);

/** The order of the bells on a given day. No two days in the cycle share one. */
function order(day) {
  let n = (day * STEP) % ALL;
  const left = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], out = [];
  for (let i = 10; i > 0; i--) { out.push(left.splice(n % i, 1)[0]); n = Math.floor(n / i); }
  return out;
}

export default function chimes(box, { color }) {
  const $ = panel(box, `<p class="big" id="b" aria-live="polite"></p>
    <div id="bells" style="display:flex;align-items:flex-end;gap:5px;height:120px;margin:10px 0" aria-hidden="true"></div>
    <button class="btn wide main" id="go"></button><button class="btn wide" id="next">The day after</button><button class="btn wide" id="far">A thousand years on</button>
    <p class="note" id="n"></p>`);
  const sound = audio(0.22);
  const now = new Date(), today = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - START) / DAY);
  let day = today, timers = [], playing = false;
  function show() {
    const d = new Date(START + day * DAY);
    $('#b').innerHTML = `<b>${d.getUTCDate()} ${d.toLocaleString('en', { month: 'long', timeZone: 'UTC' })} ${String(d.getUTCFullYear()).padStart(5, '0')}</b>`;
    $('#bells').innerHTML = order(day).map((k) => `<i style="flex:1;height:${100 - k * 7}%;border-radius:8px 8px 3px 3px;background:#4A545B;transition:background .2s"></i>`).join('');
    $('#n').textContent = `Day ${(day + 1).toLocaleString('en')} of ${ALL.toLocaleString('en')}. A long bar is a deep bell.`;
    $('#go').innerHTML = playLabel(playing, 'Ring the bells');
  }
  function stop() { timers.forEach(clearTimeout); timers = []; if (playing) sound.close(); playing = false; show(); }
  function play() {
    if (playing) { stop(); return; }
    playing = true; show(); sound.open();
    const bars = [...$('#bells').children];
    order(day).forEach((k, i) => {
      const at = i * 0.62;
      [[1, 0.42, 1.9], [2.01, 0.18, 1.2], [2.98, 0.1, 0.7]].forEach(([m, v, len]) => {
        const c = sound.open(), t = c.currentTime + at + 0.05, o = c.createOscillator(), e = c.createGain();
        o.frequency.value = TONES[k] * m; e.gain.setValueAtTime(v, t); e.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(e).connect(sound.out); o.start(t); o.stop(t + len);
      });
      timers.push(setTimeout(() => { bars[i].style.background = color; }, at * 1000 + 50));
    });
    timers.push(setTimeout(stop, 8200));
  }
  $('#go').onclick = play;
  $('#next').onclick = () => { stop(); day++; show(); };
  $('#far').onclick = () => { stop(); day = day + 365243 > ALL ? today : day + 365243; show(); };
  show();
  return () => { timers.forEach(clearTimeout); sound.close(); };
}
