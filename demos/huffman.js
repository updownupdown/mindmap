// Type something, and watch the common letters get the short codes.
import { panel } from './kit.js';

/** Joins the two rarest bundles again and again, and reads the codes off the tree. */
function codes(text) {
  const count = {}; for (const ch of text) count[ch] = (count[ch] ?? 0) + 1;
  let nodes = Object.entries(count).map(([ch, n]) => ({ ch, n })); const out = {};
  if (nodes.length === 1) return [count, { [nodes[0].ch]: '0' }];
  while (nodes.length > 1) { nodes.sort((a, b) => a.n - b.n); const [a, b, ...rest] = nodes; nodes = [...rest, { n: a.n + b.n, kids: [b, a] }]; }
  const walk = (node, code) => { if (node.kids) node.kids.forEach((kid, i) => walk(kid, code + i)); else out[node.ch] = code; };
  if (nodes[0]) walk(nodes[0], ''); return [count, out];
}
export default function huffman(box, { ink }) {
  const $ = panel(box, `<label class="slide"><span>Your message</span><input type="text" id="t" maxlength="80" value="she sells sea shells" autocomplete="off" style="width:100%;font:inherit;color:inherit;background:rgba(255,255,255,.07);border:0;border-radius:12px;padding:12px 14px"></label>
    <div id="k" style="display:flex;flex-wrap:wrap;gap:6px;margin:14px 0"></div><p id="s" style="font-family:ui-monospace,monospace;font-size:14px;line-height:1.7;overflow-wrap:anywhere;margin:0 0 12px"></p><p class="big" id="b"></p><p class="note" id="n"></p>`);
  function show() {
    const text = $('#t').value.toLowerCase(), safe = (ch) => (ch === ' ' ? 'space' : ch.replace(/[<&]/g, (c) => `&#${c.charCodeAt(0)};`));
    if (!text) { $('#k').innerHTML = $('#s').innerHTML = $('#b').innerHTML = ''; $('#n').textContent = 'Type a few words.'; return; }
    const [count, code] = codes(text), chars = [...text], bits = chars.reduce((a, ch) => a + code[ch].length, 0);
    $('#k').innerHTML = Object.keys(code).sort((a, b) => code[a].length - code[b].length || count[b] - count[a]).map((ch) => `<span style="padding:5px 10px;border-radius:10px;background:rgba(255,255,255,.07)"><b>${safe(ch)}</b> <span style="font-family:ui-monospace,monospace;color:${ink}">${code[ch]}</span></span>`).join('');
    $('#s').innerHTML = chars.map((ch, i) => `<span style="color:${i % 2 ? ink : '#F3F1EC'}">${code[ch]}</span>`).join('');
    $('#b').innerHTML = `<b>${bits} bits</b> <span>instead of ${chars.length * 8}</span>`; $('#n').textContent = 'The colours only show where one letter ends and the next begins. A computer doesn’t need them.';
  }
  $('#t').oninput = show; show();
}
