// Pull a random book from the Library of Babel and look for a word in it.
import { panel } from './kit.js';
const L = 'abcdefghijklmnopqrstuv', S = `${L},. `, WORDS = 'the and that this it is of to in as at be he on an or if so no me us go do are not but for his her she all can had one our out has him see two did its let put too use dog cat sun sea red bed ten old man men son day'.split(' ').filter((w) => [...w].every((c) => L.includes(c)));
export default function babel(box, { color }) {
  const $ = panel(box, `
    <div id="p" style="font:400 13.5px/1.55 ui-monospace,monospace;background:#EFE6D2;color:#3A3226;padding:16px;border-radius:10px;white-space:pre-wrap;word-break:break-all;height:230px;overflow:hidden"></div>
    <button class="btn wide main" id="go">Take down another book</button><p class="note" id="n"></p>`);
  let books = 0, best = '';
  function pull() {
    books++; let t = ''; for (let i = 0; i < 400; i++) t += S[Math.floor(Math.random() * S.length)];
    let found = []; const html = t.replace(/[a-v]+/g, (w) => { if (w.length > 1 && WORDS.includes(w)) { found.push(w); return `<b style="background:${color};color:#0B0C0E;border-radius:3px">${w}</b>`; } return w; });
    $('#p').innerHTML = html; found.forEach((w) => { if (w.length > best.length) best = w; });
    $('#n').textContent = `Books opened: ${books}. ${best ? `Best find so far: “${best}”.` : 'Not one word yet.'}`;
  }
  $('#go').onclick = pull; pull();
}
