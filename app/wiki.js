// Reading Wikipedia articles. The page is pruned to its prose (no infoboxes, tables, navigation boxes,
// footnotes or pictures), rebuilt from scratch with only safe tags, and kept on the device so it can be
// read again offline.
import { INK, pearlFor } from './data.js';
import { esc } from './ui.js';

const API = 'https://en.wikipedia.org/w/api.php';
const CACHE = 'mindmap-articles-v2';
const FRESH = 30 * 24 * 3600 * 1000; // a saved copy is used as it is for a month
export const slug = (title) => encodeURIComponent(title.replace(/ /g, '_'));
export const titleOf = (s) => { try { s = decodeURIComponent(s); } catch { /* already plain */ } return s.replace(/_/g, ' '); };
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
export function prune(html) {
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

  const out = document.createElement('div');
  const walk = (src, dst) => {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) { dst.append(document.createTextNode(n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName;
      if (tag === 'A') {
        const t = titleFromHref(n.getAttribute('href'));
        if (!t) { dst.append(document.createTextNode(n.textContent)); continue; }
        const p = pearlFor(t), a = document.createElement('a');
        if (p) { a.className = 'to-pearl'; a.href = `#/p/${p.id}`; a.style.color = INK[p.a]; } else a.href = `#/read/${slug(t)}`;
        a.textContent = n.textContent;
        dst.append(a);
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

  // Split into a lead and sections at each h2.
  const lead = document.createElement('div');
  const sections = [];
  let cur = null;
  for (const el of [...out.childNodes]) {
    if (el.nodeType === 3) { if (!el.nodeValue.trim()) continue; }
    if (el.nodeName === 'H2') { cur = { h: el.textContent, html: '', n: 0, box: document.createElement('div') }; sections.push(cur); continue; }
    (cur ? cur.box : lead).append(el);
  }
  return { lead: lead.innerHTML, sections: sections.filter((x) => x.box.textContent.trim()).map((x) => ({ h: x.h, html: x.box.innerHTML })) };
}

const keyFor = (title) => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}__article/${slug(title)}`;

async function fromWikipedia(title) {
  const q = new URLSearchParams({ action: 'parse', prop: 'text', page: title, redirects: '1', format: 'json', formatversion: '2', origin: '*', disableeditsection: '1', disabletoc: '1', disablelimitreport: '1', maxage: '86400', smaxage: '86400' });
  const res = await fetch(`${API}?${q}`);
  if (!res.ok) throw new Error(`Wikipedia ${res.status}`);
  const json = await res.json();
  if (json.error) throw new Error(json.error.info || json.error.code);
  return { ...prune(json.parse.text), title: json.parse.title, at: Date.now() };
}

/** The pruned article: from this device if it was saved in the last month, else from Wikipedia, else any saved copy. */
export function article(title) {
  if (memo.has(title)) return memo.get(title);
  const job = (async () => {
    const cache = await caches.open(CACHE).catch(() => null), key = keyFor(title);
    const saved = await cache?.match(key).then((r) => r?.json()).catch(() => null);
    if (saved && Date.now() - saved.at < FRESH) return saved;
    try {
      const a = await fromWikipedia(title);
      await cache?.put(key, new Response(JSON.stringify(a), { headers: { 'Content-Type': 'application/json' } })).catch(() => {});
      return a;
    } catch (err) { if (saved) return saved; throw err; }
  })();
  memo.set(title, job);
  job.catch(() => memo.delete(title));
  return job;
}

export const wikiUrl = (title) => `https://en.wikipedia.org/wiki/${slug(title)}`;
export const credit = (title) => `Text from <a href="${esc(wikiUrl(title))}" target="_blank" rel="noopener">Wikipedia</a>, available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.`;

/** How many articles are kept on this device, and a way to let them go. */
export const savedArticles = async () => { try { return (await caches.has(CACHE)) ? (await (await caches.open(CACHE)).keys()).length : 0; } catch { return 0; } };
export const clearArticles = async () => { memo.clear(); try { await caches.delete(CACHE); } catch { /* nothing kept */ } };
