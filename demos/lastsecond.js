// The 32-bit clock, live, and what happens at the end.
import { panel } from './kit.js';
const MAX = 2147483647;
export default function lastsecond(box, { color }) {
  const $ = panel(box, `
    <p class="big" style="margin:0"><b id="s" style="font-variant-numeric:tabular-nums"></b></p><p class="note" id="d" style="margin:4px 0 12px"></p>
    <div id="b" style="display:grid;grid-template-columns:repeat(16,1fr);gap:4px" aria-hidden="true"></div>
    <button class="btn wide main" id="go">Jump to 10 seconds before the end</button><p class="note" id="n"></p>`);
  let off = 0; const now = () => Math.floor(Date.now() / 1000) + off;
  function show() {
    const t = now(), v = t > MAX ? t - 2 ** 32 : t, u = v >>> 0, dt = new Date(v * 1000), wrap = t > MAX;
    $('#s').textContent = v.toLocaleString('en-CA').replace('-', '−'); $('#d').textContent = `${dt.toLocaleString('en-CA', { timeZone: 'UTC', dateStyle: 'long', timeStyle: 'medium' })}, universal time`;
    $('#b').innerHTML = Array.from({ length: 32 }, (_, i) => { const on = (u >>> (31 - i)) & 1; return `<i style="aspect-ratio:1;border-radius:5px;background:${on ? (i ? color : '#FF7A6B') : '#2A3036'}"></i>`; }).join('');
    $('#n').textContent = wrap ? 'The first switch flipped, and that one means “minus”. The clock now believes that it’s 1901.' : off ? 'Watch the switches. Nearly all of them are on.' : `These are the 32 switches at this moment. ${Math.ceil((MAX - t) / 86400).toLocaleString('en-CA')} days to go.`; $('#go').textContent = off ? 'Back to today' : 'Jump to 10 seconds before the end';
  }
  $('#go').onclick = () => { off = off ? 0 : MAX - 10 - Math.floor(Date.now() / 1000); show(); }; show(); const id = setInterval(show, 250); return () => clearInterval(id);
}
