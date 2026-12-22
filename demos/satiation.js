// The same word, thirty times over.
import { panel } from './kit.js';
export default function satiation(box, { color }) {
  const WORDS = ['spoon', 'milk', 'sweater', 'door'], N = 30, $ = panel(box, `
    <div style="height:120px;display:grid;place-items:center;overflow:hidden"><b id="w" style="font-size:46px;font-weight:600;line-height:1" aria-live="off">spoon</b></div>
    <div style="height:5px;border-radius:3px;background:#2A3036;overflow:hidden"><div id="p" style="height:100%;width:0;background:${color}"></div></div>
    <button class="btn wide main" id="go">Start</button><p class="note" id="n">Say it aloud each time it appears. It takes about 25 seconds.</p>`);
  let t = 0, i = 0, k = 0;
  const stop = () => { clearInterval(t); t = 0; };
  $('#go').onclick = () => {
    if (t) { stop(); $('#go').textContent = 'Start'; $('#p').style.width = 0; return; }
    i = 0; $('#go').textContent = 'Stop'; $('#n').textContent = 'Keep going. Say it every time.';
    const beat = () => { i++; $('#p').style.width = `${i / N * 100}%`; const w = $('#w'); w.style.opacity = 0; setTimeout(() => { if (box.isConnected) w.style.opacity = 1; }, 160);
      if (i >= N) { stop(); $('#go').textContent = 'Try another word'; $('#n').textContent = `Now look at it. ${WORDS[k][0].toUpperCase() + WORDS[k].slice(1)}. What an odd thing to call it.`; k = (k + 1) % WORDS.length; $('#go').dataset.next = 1; } };
    $('#w').textContent = WORDS[k]; beat(); t = setInterval(beat, 850);
  };
  return stop;
}
