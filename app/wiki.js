// Reading Wikipedia articles. Each article is fetched at the exact revision the map was built
// from, so the links you see in it are the links in the graph. The page is pruned to its prose
// (no infoboxes, tables, navigation boxes, footnotes or pictures, which the graph also leaves
// out), rebuilt from scratch with only safe tags, and kept on the device for offline reading.
import { G, byName, slug } from './data.js';
import { esc } from './ui.js';

const API = 'https://en.wikipedia.org/w/api.php';
const CACHE = 'mindmap-articles-v1';
const memo = new Map();

const DROP = [
  '.infobox', '.navbox', '.navbox-styles', '.vertical-navbox', '.sidebar', '.hatnote', '.dablink', '.rellink',
  '.reflist', '.refbegin', '.references', '.mw-references-wrap', 'sup.reference', '.reference', '.mw-ref',
  '.mw-editsection', '.metadata', '.ambox', '.ombox', '.tmbox', '.cmbox', '.fmbox', '.noprint', '.thumb', 'figure',
  'table', 'style', 'link', 'script', '.gallery', '.shortdescription', '.mw-empty-elt', '.navigation-not-searchable',
  '.portalbox', '.portal', '.side-box', '.sistersitebox', '.noviewer', '.mw-cite-backlink', '.toc', '#toc',
  '.wikitable', '.mw-authority-control', '.printfooter', '.catlinks', '.box-More_citations_needed', '.quotebox',
  '.rquote', '.pullquote', '.mbox-small', '.plainlinks.metadata', 'audio', 'video', '.haudio', '.mediaContainer',
].join(',');
const TAIL = /^(References|Notes|Footnotes|External links|Further reading|Bibliography|Sources|Citations|Works cited|Notes and references|References and notes|Explanatory notes|Selected works|Works|Publications|Selected publications|Bibliography and further reading)$/i;

const BLOCK = { P: 'p', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', DL: 'dl', DT: 'dt', DD: 'dd' };
const INLINE = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', CITE: 'i', VAR: 'i', SUB: 'sub', SUP: 'sup', CODE: 'code', Q: 'q', BR: 'br' };
const UNWRAP = new Set(['SPAN', 'DIV', 'SECTION', 'ABBR', 'SMALL', 'BDI', 'FONT', 'U', 'INS', 'MARK', 'TIME', 'DATA', 'CENTER', 'BIG', 'S', 'DEL', 'NOWIKI', 'DFN', 'KBD', 'SAMP', 'ARTICLE', 'MAIN', 'HEADER', 'FOOTER']);

function titleFromHref(href) {
  if (!href) return null;
  let path = href;
  if (/^https?:\/\/en\.(m\.)?wikipedia\.org\//.test(path)) path = path.replace(/^https?:\/\/en\.(m\.)?wikipedia\.org/, '');
  if (path.startsWith('./')) path = '/wiki/' + path.slice(2);
  if (!path.startsWith('/wiki/')) return null;
  let t = path.slice(6).split('#')[0].split('?')[0];
  try { t = decodeURIComponent(t); } catch { return null; }
  t = t.replace(/_/g, ' ').trim();
  if (!t || /^(File|Image|Media|Help|Category|Wikipedia|Template|Template talk|Special|Portal|Talk|User|Module|Draft|MOS|WP|H|Wikt|Wiktionary|Wikiquote|Wikisource|Commons|s|q|d|c):/i.test(t)) return null;
  return t[0].toUpperCase() + t.slice(1);
}

/** Rebuilds one article's HTML from Wikipedia into Mindmap's safe, pruned form. */
export function prune(html, from) {
  const doc = new DOMParser().parseFromString(`<div id="r">${html}</div>`, 'text/html');
  const root = doc.getElementById('r').querySelector('.mw-parser-output') || doc.getElementById('r');
  // Maths: keep the formula's plain text.
  for (const m of root.querySelectorAll('.mwe-math-element')) {
    const alt = m.querySelector('img')?.getAttribute('alt') || m.querySelector('annotation')?.textContent || '';
    m.replaceWith(doc.createTextNode(alt.replace(/^\{\\displaystyle\s*(.*)\}$/s, '$1')));
  }
  root.querySelectorAll(DROP).forEach((el) => el.remove());
  // Everything from the references onwards goes.
  let cut = false;
  for (const el of [...root.children]) {
    if (!cut) {
      const h = el.matches('h2') ? el : el.matches('.mw-heading2, .mw-heading') ? el.querySelector('h2') : null;
      if (h && TAIL.test(h.textContent.trim())) cut = true;
    }
    if (cut) el.remove();
  }

  const alias = from?.alias || {};
  let links = 0;
  const out = document.createElement('div');
  const walk = (src, dst) => {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) { dst.append(document.createTextNode(n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName;
      if (tag === 'A') {
        const t = titleFromHref(n.getAttribute('href'));
        const target = t && (byName(t) || (alias[t] != null ? G.nodes[alias[t]] : null));
        if (target && target.id !== from?.id) {
          const a = document.createElement('a');
          a.className = 'cl';
          a.dataset.id = target.id;
          a.href = `#/c/${slug(target.title)}`;
          a.style.setProperty('--c', G.realms[target.realm].color);
          a.textContent = n.textContent;
          dst.append(a);
          links++;
        } else dst.append(document.createTextNode(n.textContent));
        continue;
      }
      if (tag === 'IMG') { const alt = n.getAttribute('alt'); if (alt && n.closest('.mwe-math-element')) dst.append(alt); continue; }
      if (BLOCK[tag]) {
        const el = document.createElement(BLOCK[tag]);
        if (/^H[2-6]$/.test(tag)) el.textContent = n.textContent.replace(/\[edit\]$/, '').trim();
        else walk(n, el);
        dst.append(el);
        continue;
      }
      if (INLINE[tag]) { const el = document.createElement(INLINE[tag]); if (tag !== 'BR') walk(n, el); dst.append(el); continue; }
      if (UNWRAP.has(tag)) {
        // Headings in current MediaWiki sit inside div.mw-heading; keep them as headings.
        walk(n, dst);
        continue;
      }
      // Anything else (forms, iframes, unknown widgets) is dropped with its contents.
    }
  };
  walk(root, out);
  // Tidy: empty paragraphs and list items, stray whitespace.
  out.querySelectorAll('p, li, dd, dt, blockquote').forEach((el) => { if (!el.textContent.trim()) el.remove(); });
  out.querySelectorAll('ul, ol, dl').forEach((el) => { if (!el.children.length) el.remove(); });

  const words = (out.textContent.match(/[A-Za-z]+/g) || []).length;
  // Split into a lead and sections at each h2.
  const lead = document.createElement('div');
  const sections = [];
  let cur = null;
  for (const el of [...out.childNodes]) {
    if (el.nodeType === 3) { if (!el.nodeValue.trim()) continue; }
    if (el.nodeName === 'H2') { cur = { h: el.textContent, html: '', n: 0, box: document.createElement('div') }; sections.push(cur); continue; }
    (cur ? cur.box : lead).append(el);
  }
  return {
    lead: lead.innerHTML,
    sections: sections.filter((s) => s.box.textContent.trim()).map((s) => ({ h: s.h, html: s.box.innerHTML, n: s.box.querySelectorAll('a.cl').length })),
    links,
    words,
  };
}

async function cacheOpen() { try { return await caches.open(CACHE); } catch { return null; } }
const keyFor = (n) => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}__article/${n.rev || slug(n.title)}`;

async function fromWikipedia(n) {
  // A revision never changes, so Wikipedia's servers may cache the answer for a month.
  const base = { action: 'parse', prop: 'text', format: 'json', formatversion: '2', origin: '*', disableeditsection: '1', disabletoc: '1', disablelimitreport: '1', maxage: '2592000', smaxage: '2592000' };
  const tryUrl = async (params) => {
    const res = await fetch(`${API}?${new URLSearchParams({ ...base, ...params })}`);
    if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
    const json = await res.json();
    if (json.error) throw Object.assign(new Error(json.error.info || json.error.code), { code: json.error.code });
    return json.parse.text;
  };
  let html;
  try {
    html = n.rev ? await tryUrl({ oldid: n.rev }) : await tryUrl({ page: n.title, redirects: '1' });
  } catch (err) {
    if (!err.code) throw err; // offline or a network failure: no point asking again
    html = await tryUrl({ page: n.title, redirects: '1' }); // revision gone: read the current one
  }
  return prune(html, n);
}

/** Fetches an article in the background when the device is idle and the connection allows. */
export function prefetch(n) {
  if (!n || memo.has(n.id) || !navigator.onLine) return;
  const c = navigator.connection;
  if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))) return;
  const go = () => { article(n).catch(() => {}); };
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1200);
}

/** The pruned article, from the device if saved, else from Wikipedia (then saved). */
export function article(n) {
  if (memo.has(n.id)) return memo.get(n.id);
  const job = (async () => {
    const cache = await cacheOpen();
    const key = keyFor(n);
    const hit = cache && (await cache.match(key));
    if (hit) return hit.json();
    const a = await fromWikipedia(n);
    a.title = n.title;
    a.rev = n.rev;
    a.at = Date.now();
    if (cache) await cache.put(key, new Response(JSON.stringify(a), { headers: { 'Content-Type': 'application/json' } })).catch(() => {});
    return a;
  })();
  memo.set(n.id, job);
  job.catch(() => memo.delete(n.id));
  return job;
}

export async function isSaved(n) {
  const cache = await cacheOpen();
  return !!(cache && (await cache.match(keyFor(n))));
}

/** How many of the map's articles are saved on this device. */
export async function savedCount() {
  const cache = await cacheOpen();
  if (!cache) return 0;
  const keys = new Set((await cache.keys()).map((r) => r.url));
  return G.nodes.filter((n) => keys.has(keyFor(n))).length;
}

/** Saves every article for offline reading. onProgress(done, total). */
export async function saveAll(onProgress, signal) {
  try { await navigator.storage?.persist?.(); } catch { /* fine */ }
  const cache = await cacheOpen();
  if (!cache) throw new Error('This browser cannot store articles.');
  const keys = new Set((await cache.keys()).map((r) => r.url));
  const todo = G.nodes.filter((n) => !keys.has(keyFor(n)));
  let done = G.nodes.length - todo.length, failed = 0, i = 0;
  onProgress(done, G.nodes.length);
  const worker = async () => {
    while (i < todo.length && !signal?.aborted) {
      const n = todo[i++];
      try { await article(n); } catch { failed++; }
      done++;
      onProgress(done, G.nodes.length);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return { failed, aborted: !!signal?.aborted };
}

/** Bytes the app is using on this device, if the browser says. */
export async function usage() {
  try { const e = await navigator.storage.estimate(); return e.usage || 0; } catch { return 0; }
}

export async function clearSaved() {
  memo.clear();
  try { await caches.delete(CACHE); } catch { /* fine */ }
}

/** Removes saved copies of revisions the map no longer uses (after the map is rebuilt). */
export async function pruneOld() {
  const cache = await cacheOpen();
  if (!cache) return;
  const keep = new Set(G.nodes.map(keyFor));
  for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
}

export const wikiUrl = (title) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`;
export const credit = (title) => `Text from <a href="${esc(wikiUrl(title))}" target="_blank" rel="noopener">Wikipedia</a>, available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.`;
