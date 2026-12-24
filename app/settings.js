// The settings panel.
import { D, pearl, written } from './data.js';
import * as store from './store.js';
import { prefs } from './prefs.js';
import { savedArticles, clearArticles } from './wiki.js';
import { $, ICON, mark, toast } from './ui.js';

const VERSION = '2026.12.24-2059-d9ad1bb';
let box = null;

const pick = (key, title, options, note = '') => `<fieldset><legend>${title}</legend><div class="pick">${options.map(([v, n]) => `<label><input type="radio" name="${key}" value="${v}"${prefs[key] === v ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>${note ? `<p class="hint">${note}</p>` : ''}</fieldset>`;
const tally = () => { const n = store.count(), left = written().filter((p) => !store.has(p.id)).length; return `${n === 1 ? '1 pearl' : `${n} pearls`} collected${left ? `, and ${left} more ready to read` : ''}.`; };

export function openSettings() {
  if (box?.open) return;
  box?.remove();
  box = document.createElement('dialog');
  box.className = 'sheet';
  box.setAttribute('aria-labelledby', 'settings-title');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.innerHTML = `
    <header><h2 id="settings-title">Settings</h2><button class="tool" data-close aria-label="Close">${ICON.close}</button></header>
    <div class="body">
      <h3>The glass</h3>
      ${pick('light', 'Light', [['still', 'Still'], ['slow', 'Slow'], ['lively', 'Lively']], calm ? 'Your device asks for less motion, so the light holds still whichever you choose.' : '')}
      ${pick('unlit', 'Pebbles you haven’t collected', [['dim', 'Dim'], ['soft', 'Soft'], ['bright', 'Bright']])}
      <h3>Reading</h3>
      ${pick('text', 'Text size', [['s', 'Small'], ['m', 'Medium'], ['l', 'Large'], ['xl', 'Largest']])}
      ${navigator.vibrate && matchMedia('(pointer: coarse)').matches ? `<label class="switch"><span>Buzz when you collect a pearl</span><input type="checkbox" role="switch" name="buzz"${prefs.buzz ? ' checked' : ''}></label>` : ''}
      <h3>Your pearls</h3>
      <p id="tally">${tally()}</p>
      <p class="hint">They’re kept in this browser only. Save a backup to move them to another device.</p>
      <div class="acts"><button class="btn" data-save>Save a backup</button><button class="btn" data-load>Restore</button></div>
      <input type="file" accept=".json,application/json" hidden>
      <button class="btn quiet" data-reset>Clear my collection</button>
      <h3>Offline</h3>
      <p>Every finished pearl is kept for reading offline. Photos and Wikipedia articles are kept once you’ve opened them.</p>
      <p id="kept" hidden><span></span> <button class="link" data-clear>Clear them</button></p>
      <h3>About</h3>
      <div class="about">${mark(52)}<p>Neat ideas from every corner, one glass pebble each. There are ${D.pearls.length} on the map${written().length < D.pearls.length ? `, and ${written().length} are written so far` : ''}.</p></div>
      <p class="hint">Articles come from Wikipedia, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Photos are credited where they appear. The typeface is Outfit.</p>
      <p class="hint">Version ${VERSION.startsWith('__') ? 'for testing' : VERSION} <button class="link" data-update>Check for an update</button></p>
    </div>`;
  document.body.append(box);
  box.showModal();

  box.addEventListener('change', (e) => {
    if (e.target.type === 'radio') prefs.set(e.target.name, e.target.value);
    else if (e.target.name === 'buzz') { prefs.set('buzz', e.target.checked); if (e.target.checked) navigator.vibrate?.(18); }
    else if (e.target.type === 'file') load(e.target);
  });
  let sure = false;
  box.addEventListener('click', (e) => {
    if (e.target === box) { box.close(); return; } // outside the panel
    const b = e.target.closest('button'); if (!b) return;
    if ('close' in b.dataset) box.close();
    if ('save' in b.dataset) save();
    if ('load' in b.dataset) $('input[type=file]', box).click();
    if ('clear' in b.dataset) clearArticles().then(kept);
    if ('update' in b.dataset) update();
    if ('reset' in b.dataset) {
      if (!store.count()) say('There’s nothing to clear yet.');
      else if (!sure) { sure = true; b.textContent = `Clear ${store.count() === 1 ? 'your 1 pearl' : `all ${store.count()} pearls`}? Tap again.`; }
      else { store.reset(); sure = false; b.textContent = 'Clear my collection'; say('Your collection is cleared.'); }
    }
  });
  const off = store.onChange(() => { $('#tally', box).textContent = tally(); });
  box.addEventListener('close', () => { off(); box.remove(); });
  kept();
}
const say = (text) => toast(text, 2600, box?.open ? box : document.body); // a panel covers the page, so messages go inside it

function kept() {
  savedArticles().then((n) => { const p = $('#kept', box); if (!p) return; p.hidden = !n; $('span', p).textContent = `${n === 1 ? '1 article is' : `${n} articles are`} kept.`; });
}
function save() {
  if (!store.count()) { say('Collect a pearl first, then there’s something to save.'); return; }
  const a = document.createElement('a'), day = new Date().toLocaleDateString('en-CA');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'mindmap', saved: new Date().toISOString(), collected: store.got() }, null, 1)], { type: 'application/json' }));
  a.download = `mindmap-pearls-${day}.json`;
  box.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
async function load(input) {
  const file = input.files[0]; input.value = '';
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (d?.app !== 'mindmap' || typeof d.collected !== 'object' || !d.collected) throw new Error('not a backup');
    const n = store.merge(Object.fromEntries(Object.entries(d.collected).filter(([id]) => pearl(id))));
    say(n ? `${n === 1 ? '1 pearl' : `${n} pearls`} restored.` : 'You already have everything in that backup.');
  } catch { say('That file isn’t a Mindmap backup.'); }
}
async function update() {
  const r = await navigator.serviceWorker?.getRegistration().catch(() => null);
  if (!r) { say('Updates aren’t available here.'); return; }
  try { await r.update(); say(r.installing || r.waiting ? 'There’s a new version. It opens in a moment.' : 'You have the latest version.'); } catch { say('Couldn’t check just now.'); }
}
