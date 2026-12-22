// A lipogram: write without the letter e. The box refuses it.
import { panel } from './kit.js';
export default function lipogram(box, { ink }) {
  const $ = panel(box, `
    <label class="slide" for="lip"><span>Say what you did this morning, without the letter e</span></label>
    <textarea id="lip" rows="4" autocapitalize="sentences" autocomplete="off" spellcheck="false" style="width:100%;padding:14px;border:0;border-radius:14px;background:var(--plate);box-shadow:inset 0 0 0 1px #4A5056;color:var(--text);font:inherit;font-size:18px;resize:vertical"></textarea>
    <p class="big"><b id="w">0 words</b> <span id="s">Not one e so far.</span></p>
    <p class="note" id="n">Most of us can’t get past the first few words.</p>`);
  const t = $('#lip'); let no = 0;
  t.oninput = () => {
    const had = /[eéèêë]/gi.test(t.value);
    if (had) { const at = t.selectionStart, cut = t.value.slice(0, at).replace(/[eéèêë]/gi, ''); no += t.value.length - t.value.replace(/[eéèêë]/gi, '').length; t.value = t.value.replace(/[eéèêë]/gi, ''); t.setSelectionRange(cut.length, cut.length); t.style.boxShadow = `inset 0 0 0 2px ${ink}`; setTimeout(() => { t.style.boxShadow = 'inset 0 0 0 1px #4A5056'; }, 250); }
    const n = (t.value.match(/[\p{L}’'-]+/gu) || []).length;
    $('#w').textContent = `${n} word${n === 1 ? '' : 's'}`; $('#s').textContent = no ? `${no} e${no === 1 ? '' : 's'} turned away.` : 'Not one e so far.';
    $('#n').textContent = n < 5 ? 'No “the”, no “he” or “she”, no “were”, and nothing that ends in -ed.' : n < 15 ? 'Good going. You’ll find that you say odd things to avoid it.' : n < 30 ? 'Look at your own writing. Would you normally sound like this?' : 'Now do that for 300 pages.';
  };
}
