// Run a program that prints itself, then run what it printed.
import { panel } from './kit.js';
const CODE = '(f=()=>console.log("(f="+f+")()"))()';
export default function quine(box, { color }) {
  const mono = 'font:500 15px/1.5 ui-monospace,monospace;padding:14px;border-radius:12px;background:#0B0C0E;overflow-wrap:anywhere', $ = panel(box, `
    <p style="margin:0 0 6px" id="h">The program</p><div style="${mono}" id="a"></div><p style="margin:12px 0 6px">What it prints</p><div style="${mono};color:${color};min-height:3em" id="b"></div>
    <button class="btn wide main" id="go">Run it</button><p class="note" id="n">It really does run, in your browser.</p>`);
  let src = CODE, out = '', runs = 0; $('#a').textContent = src;
  $('#go').onclick = () => {
    if (out) { src = out; out = ''; $('#a').textContent = src; $('#b').textContent = ''; $('#h').textContent = 'The program (that’s what was printed)'; $('#go').textContent = 'Run it'; return; }
    new Function('console', src)({ log: (s) => { out = String(s); } }); runs++; $('#b').textContent = out; $('#go').textContent = 'Now run the output';
    $('#n').textContent = `Compared letter by letter: ${out === CODE ? 'the same' : 'different'}. ${runs === 1 ? 'It’s been run once.' : `Generation ${runs}, and nothing’s been lost.`}`;
  };
}
