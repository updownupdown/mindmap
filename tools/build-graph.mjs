#!/usr/bin/env node
// Builds Mindmap's map of psychology from Wikipedia: data/graph.json and data/report.md.
//
// For every title in data/concepts.txt it resolves redirects, reads the article's lead, short
// description and picture, and reads the links the article's own text makes to the other
// curated articles. Links are read from the wikitext with templates, tables, pictures and
// footnotes taken out, so navigation boxes and sidebars (which link everything to everything)
// don't count: a link is a link you can see and tap in the article's prose. The app's reader
// strips the same parts, so the links it shows match the graph.
//
// Run by the "Build the map" workflow (GitHub Actions can reach Wikipedia). Node 20+, no packages.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from './layout.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://en.wikipedia.org/w/api.php';
const UA = 'MindmapGraphBuilder/1.0 (https://github.com/updownupdown/mindmap)';

// ---------- Wikipedia API ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let calls = 0;
async function api(params) {
  const qs = new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params });
  for (let attempt = 0; ; attempt++) {
    calls++;
    let wait = 0;
    try {
      const res = await fetch(`${API}?${qs}`, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'gzip' } });
      if (res.status === 429 || res.status >= 500) {
        // Wikipedia asks robots to slow down; it may say for how long.
        wait = Number(res.headers.get('retry-after')) * 1000 || 0;
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      if (json.error?.code === 'maxlag') { wait = Number(res.headers.get('retry-after')) * 1000 || 5000; throw new Error('maxlag'); }
      if (json.error) throw Object.assign(new Error(`${json.error.code}: ${json.error.info}`), { fatal: true });
      return json;
    } catch (err) {
      if (err.fatal || attempt >= 8) throw err;
      const ms = Math.max(wait, Math.min(60000, 1500 * 2 ** attempt));
      console.log(`  ${err.message}; trying again in ${Math.round(ms / 1000)} s`);
      await sleep(ms);
    }
  }
}
// A query that may continue over several responses; pages are merged by title.
async function queryAll(params, merge) {
  let cont = {};
  for (;;) {
    const json = await api({ action: 'query', ...params, ...cont });
    merge(json.query || {});
    if (!json.continue) break;
    cont = json.continue;
  }
}
async function pool(items, n, fn) {
  let i = 0;
  const run = async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } };
  await Promise.all(Array.from({ length: n }, run));
}
const chunks = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));

// ---------- Titles ----------
const ENT = { '&ndash;': '–', '&mdash;': '—', '&amp;': '&', '&nbsp;': ' ', '&#39;': "'", '&quot;': '"', '&apos;': "'" };
function norm(t) {
  let s = String(t).replace(/&[a-z#0-9]+;/gi, (m) => ENT[m.toLowerCase()] ?? m);
  try { if (/%[0-9A-F]{2}/i.test(s)) s = decodeURIComponent(s); } catch { /* keep */ }
  s = s.replace(/_/g, ' ').replace(/\s+/g, ' ').trim().replace(/^:/, '');
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function readConcepts() {
  const realms = [];
  const items = [];
  for (const raw of readFileSync(join(root, 'data', 'concepts.txt'), 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('@')) {
      const [id, name, color, blurb] = line.slice(1).split('|').map((s) => s.trim());
      realms.push({ id, name, color, blurb });
      continue;
    }
    items.push({ input: line, realm: realms.length - 1 });
  }
  return { realms, items };
}

// ---------- Wikitext to prose links ----------
const TAIL = /^==+\s*(References|Notes|Footnotes|External links|Further reading|Bibliography|Sources|Citations|Works cited|Notes and references|References and notes|Explanatory notes|Selected works|Works|Publications|Selected publications|Bibliography and further reading)\s*==+\s*$/im;

// Removes balanced {{templates}}, [[File:...]] pictures and {| tables |}.
function stripBlocks(text) {
  let out = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    if (text.startsWith('{{', i)) {
      let depth = 0, j = i;
      while (j < n) {
        if (text.startsWith('{{', j)) { depth++; j += 2; continue; }
        if (text.startsWith('}}', j)) { depth--; j += 2; if (!depth) break; continue; }
        j++;
      }
      i = j; continue;
    }
    if (text.startsWith('{|', i) && (i === 0 || text[i - 1] === '\n')) {
      let depth = 0, j = i;
      while (j < n) {
        if (text.startsWith('{|', j) && (j === 0 || text[j - 1] === '\n')) { depth++; j += 2; continue; }
        if (text.startsWith('|}', j)) { depth--; j += 2; if (!depth) break; continue; }
        j++;
      }
      i = j; continue;
    }
    const pic = /^\[\[\s*(File|Image|Media)\s*:/i.exec(text.slice(i, i + 12));
    if (pic) {
      let depth = 0, j = i;
      while (j < n) {
        if (text.startsWith('[[', j)) { depth++; j += 2; continue; }
        if (text.startsWith(']]', j)) { depth--; j += 2; if (!depth) break; continue; }
        j++;
      }
      i = j; continue;
    }
    out += text[i++];
  }
  return out;
}

function prose(wikitext) {
  let t = wikitext
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/<ref[\s\S]*?<\/ref>/gi, '')
    .replace(/<(gallery|math|score|timeline|imagemap|syntaxhighlight|chem)[\s\S]*?<\/\1>/gi, '');
  const cut = t.search(TAIL);
  if (cut > 0) t = t.slice(0, cut);
  return stripBlocks(t);
}

function links(text) {
  const out = [];
  for (const m of text.matchAll(/\[\[([^\]|[{}]+)(?:\|[^\]]*)?\]\]/g)) {
    let target = m[1];
    const hash = target.indexOf('#');
    if (hash === 0) continue; // a link to a section of the same page
    if (hash > 0) target = target.slice(0, hash);
    target = norm(target);
    if (!target || /^[A-Za-z ]+:/.test(target) && !/^[A-Z][a-z]+: /.test(target)) continue; // namespaces and interwiki
    out.push(target);
  }
  return out;
}

function wordCount(text) {
  const plain = text.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<[^>]+>/g, ' ').replace(/^=+.*=+$/gm, '');
  return plain.split(/\s+/).filter((w) => /[A-Za-z]/.test(w)).length;
}

// Plain-text extracts keep the brackets that held pronunciations and other dropped templates.
function tidy(text) {
  return String(text || '')
    .replace(/\(\s*(?:[;,:]\s*)+/g, '(')
    .replace(/\s*(?:[;,]\s*)+\)/g, ')')
    .replace(/\(\s*\)/g, '')
    .replace(/\s+([,.;:])/g, '$1')
    .replace(/ {2,}/g, ' ');
}

function trimLead(extract) {
  const paras = tidy(extract).split('\n').map((p) => p.trim()).filter((p) => p.length > 40);
  let text = paras[0] || tidy(extract).trim();
  if (text.length < 180 && paras[1]) text += ' ' + paras[1];
  if (text.length <= 520) return text;
  const sentences = text.match(/[^.!?]+(?:[.!?]+["')\]]?|$)\s*/g) || [text];
  let s = '';
  for (const x of sentences) { if (s && (s + x).length > 520) break; s += x; }
  return s.trim() || text.slice(0, 517).replace(/\s+\S*$/, '') + '…';
}

// ---------- Graph checks ----------
function bfs(out, from) {
  const d = new Array(out.length).fill(-1);
  d[from] = 0;
  const q = [from];
  for (let h = 0; h < q.length; h++) for (const y of out[q[h]]) if (d[y] < 0) { d[y] = d[q[h]] + 1; q.push(y); }
  return d;
}
function sccs(out) {
  // Kosaraju, iterative.
  const n = out.length, seen = new Array(n).fill(false), order = [];
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    const stack = [[s, 0]]; seen[s] = true;
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top[1] < out[top[0]].length) { const y = out[top[0]][top[1]++]; if (!seen[y]) { seen[y] = true; stack.push([y, 0]); } }
      else { order.push(top[0]); stack.pop(); }
    }
  }
  const rev = Array.from({ length: n }, () => []);
  out.forEach((ys, x) => ys.forEach((y) => rev[y].push(x)));
  const comp = new Array(n).fill(-1); let c = 0;
  for (let k = n - 1; k >= 0; k--) {
    const s = order[k]; if (comp[s] >= 0) continue;
    const st = [s]; comp[s] = c;
    while (st.length) { const x = st.pop(); for (const y of rev[x]) if (comp[y] < 0) { comp[y] = c; st.push(y); } }
    c++;
  }
  return comp;
}

// ---------- Build ----------
async function main() {
  const started = Date.now();
  const { realms, items } = readConcepts();
  const report = [];
  const note = (s) => { report.push(s); console.log(s); };

  // 1. Resolve every title to its article.
  const resolved = new Map(); // input -> { title, pageid, missing, disambig }
  for (const group of chunks(items.map((x) => x.input), 50)) {
    const r = await api({ action: 'query', titles: group.join('|'), redirects: '1', prop: 'info|pageprops', ppprop: 'disambiguation' });
    const q = r.query || {};
    const step = new Map();
    for (const x of q.normalized || []) step.set(x.from, x.to);
    const red = new Map();
    for (const x of q.redirects || []) red.set(x.from, x.to);
    const pages = new Map((q.pages || []).map((p) => [p.title, p]));
    for (const input of group) {
      let t = step.get(input) || input;
      t = red.get(t) || t;
      const p = pages.get(t);
      resolved.set(input, { title: t, pageid: p?.pageid, missing: !p || p.missing || p.invalid, disambig: !!p?.pageprops && 'disambiguation' in p.pageprops });
    }
  }

  const nodes = [];
  const byTitle = new Map();
  const missing = [], disambig = [], dups = [], renamed = [];
  for (const it of items) {
    const r = resolved.get(it.input);
    if (!r || r.missing) { missing.push(it.input); continue; }
    if (r.disambig) { disambig.push(it.input); continue; }
    if (byTitle.has(r.title)) { dups.push(`${it.input} (same article as ${nodes[byTitle.get(r.title)].input}, kept in ${realms[nodes[byTitle.get(r.title)].realm].name})`); continue; }
    if (r.title !== it.input) renamed.push(`${it.input} → ${r.title}`);
    byTitle.set(r.title, nodes.length);
    nodes.push({ input: it.input, title: r.title, realm: it.realm });
  }
  console.log(`${nodes.length} articles resolved, ${missing.length} missing, ${disambig.length} disambiguation, ${dups.length} duplicates`);

  // 2. Every redirect that points at one of our articles, so a link to it counts.
  const alias = new Map(nodes.map((n, i) => [n.title, i]));
  for (const [input, r] of resolved) if (!r.missing && byTitle.has(r.title)) alias.set(norm(input), byTitle.get(r.title));
  for (const group of chunks(nodes.map((n) => n.title), 50)) {
    await queryAll({ titles: group.join('|'), prop: 'redirects', rdlimit: 'max', rdnamespace: '0', rdprop: 'title' }, (q) => {
      for (const p of q.pages || []) for (const rd of p.redirects || []) if (byTitle.has(p.title)) alias.set(rd.title, byTitle.get(p.title));
    });
  }
  console.log(`${alias.size} titles and redirects map to the curated articles`);

  // 3. Leads, short descriptions and pictures.
  const info = new Map();
  for (const group of chunks(nodes.map((n) => n.title), 20)) {
    await queryAll({ titles: group.join('|'), prop: 'extracts|description|pageimages|info', exintro: '1', explaintext: '1', exlimit: '20', piprop: 'thumbnail', pithumbsize: '480', pilimit: '20' }, (q) => {
      for (const p of q.pages || []) {
        const cur = info.get(p.title) || {};
        if (p.extract) cur.extract = p.extract;
        if (p.description) cur.desc = p.description;
        if (p.thumbnail?.source) cur.thumb = p.thumbnail.source;
        if (p.length) cur.length = p.length;
        info.set(p.title, cur);
      }
    });
  }

  // 4. Each article's wikitext, read for its prose links. Fetched 10 articles to a request
  // (the API's limit for page content is 50, but long articles make big answers).
  const source = new Map();
  for (const group of chunks(nodes.map((n) => n.title), 10)) {
    await queryAll({ titles: group.join('|'), prop: 'revisions', rvprop: 'ids|content', rvslots: 'main' }, (q) => {
      for (const p of q.pages || []) {
        const rev = p.revisions?.[0];
        if (rev?.slots?.main?.content != null) source.set(p.title, { text: rev.slots.main.content, rev: rev.revid });
      }
    });
  }
  // Anything a batch left out is read on its own.
  for (const n of nodes) {
    if (source.has(n.title)) continue;
    const r = await api({ action: 'parse', page: n.title, prop: 'wikitext|revid', redirects: '1' });
    source.set(n.title, { text: r.parse?.wikitext || '', rev: r.parse?.revid || 0 });
  }
  await pool(nodes, 1, async (n) => {
    const src = source.get(n.title);
    const text = prose(src.text);
    n.rev = src.rev || 0;
    n.words = wordCount(text);
    const seen = new Set();
    n.out = [];
    n.alias = {};
    n.rawLinks = 0;
    // Where links first appear: in the lead (before the first heading), in the body, or only in
    // "See also". Links are kept in order of first appearance, so two counts say where each is.
    const firstHead = text.search(/^==[^=]/m);
    const seeAlso = text.search(/^==\s*See also\s*==\s*$/im);
    const parts = [
      firstHead > 0 ? text.slice(0, firstHead) : text,
      firstHead > 0 ? text.slice(firstHead, seeAlso > firstHead ? seeAlso : undefined) : '',
      seeAlso > firstHead && firstHead > 0 ? text.slice(seeAlso) : '',
    ];
    const counts = [];
    for (const part of parts) {
      for (const t of links(part)) {
        n.rawLinks++;
        const j = alias.get(t);
        if (j === undefined || j === byTitle.get(n.title)) continue;
        // The app's reader sees links as written, often a redirect; it needs to know where they go.
        if (t !== nodes[j].title) n.alias[t] = j;
        if (seen.has(j)) continue;
        seen.add(j);
        n.out.push(j);
      }
      counts.push(n.out.length);
    }
    n.lead = counts[0];
    n.body = counts[1];
  });

  // 5. Checks.
  const out = nodes.map((n) => n.out);
  const inDeg = new Array(nodes.length).fill(0);
  out.forEach((ys) => ys.forEach((y) => inDeg[y]++));
  const comp = sccs(out);
  const sizes = new Map();
  comp.forEach((c) => sizes.set(c, (sizes.get(c) || 0) + 1));
  const big = [...sizes.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const core = comp.map((c) => c === big);
  const edges = out.reduce((s, ys) => s + ys.length, 0);

  // Shortest-path lengths between core articles, sampled.
  const hist = {};
  const coreIdx = nodes.map((_, i) => i).filter((i) => core[i]);
  for (let k = 0; k < Math.min(60, coreIdx.length); k++) {
    const s = coreIdx[(k * 7919) % coreIdx.length];
    for (const d of bfs(out, s)) if (d > 0) hist[d] = (hist[d] || 0) + 1;
  }

  // 6. Positions on the map.
  const pos = layout(nodes.map((n) => n.realm), out, realms.length);

  const graph = {
    v: 1,
    built: new Date().toISOString().slice(0, 10),
    source: 'en.wikipedia.org',
    realms: realms.map((r, i) => ({ ...r, n: nodes.filter((x) => x.realm === i).length })),
    nodes: nodes.map((n, i) => {
      const x = info.get(n.title) || {};
      const thumb = /^https:\/\/upload\.wikimedia\.org\/wikipedia\//.test(x.thumb || '') ? x.thumb.replace('https://upload.wikimedia.org/wikipedia/', '') : '';
      // Empty and default fields are left out to keep the file small.
      return {
        t: n.title,
        r: n.realm,
        ...(x.desc ? { d: x.desc } : {}),
        s: trimLead(x.extract),
        v: n.rev,
        w: n.words,
        ...(thumb ? { i: thumb } : {}),
        x: pos[i][0],
        y: pos[i][1],
        ...(core[i] ? {} : { c: 0 }),
        o: n.out,
        // Of o: how many appear first in the lead, and how many before "See also".
        l: [n.lead, n.body],
        ...(Object.keys(n.alias).length ? { a: n.alias } : {}),
      };
    }),
  };
  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(join(root, 'data', 'graph.json'), JSON.stringify(graph));

  // 7. Report.
  const name = (i) => nodes[i].title;
  note(`# Map build report\n\nBuilt ${graph.built} from ${graph.source} in ${Math.round((Date.now() - started) / 1000)} s with ${calls} API calls.\n`);
  note(`- Articles: ${nodes.length} in ${realms.length} realms`);
  note(`- Links between them: ${edges} (average ${(edges / nodes.length).toFixed(1)} out of each)`);
  note(`- Core (every article reachable from every other): ${coreIdx.length}`);
  note(`- Shortest trail lengths, sampled: ${Object.entries(hist).map(([d, c]) => `${d}: ${c}`).join(', ')}`);
  note(`- graph.json: ${(JSON.stringify(graph).length / 1024).toFixed(0)} KB\n`);
  note('## Realms\n');
  realms.forEach((r, i) => {
    const mine = nodes.map((n, k) => k).filter((k) => nodes[k].realm === i);
    const avg = mine.reduce((s, k) => s + out[k].length, 0) / (mine.length || 1);
    note(`- ${r.name}: ${mine.length} articles, ${avg.toFixed(1)} links out on average, ${mine.filter((k) => core[k]).length} in the core`);
  });
  const list = (title, arr) => { if (arr.length) note(`\n## ${title} (${arr.length})\n\n${arr.map((s) => `- ${s}`).join('\n')}`); };
  list('Titles not found', missing);
  list('Disambiguation pages', disambig);
  list('Duplicates, kept once', dups);
  list('Titles that redirect', renamed);
  list('No links out to the map', nodes.map((n, i) => i).filter((i) => !out[i].length).map(name));
  list('No links in from the map', nodes.map((n, i) => i).filter((i) => !inDeg[i]).map(name));
  list('Outside the core', nodes.map((n, i) => i).filter((i) => !core[i] && out[i].length && inDeg[i]).map((i) => `${name(i)} (${out[i].length} out, ${inDeg[i]} in)`));
  const top = nodes.map((n, i) => i).sort((a, b) => inDeg[b] - inDeg[a]).slice(0, 15);
  note(`\n## Most linked-to\n\n${top.map((i) => `- ${name(i)}: ${inDeg[i]}`).join('\n')}`);
  writeFileSync(join(root, 'data', 'report.md'), report.join('\n') + '\n');

  if (nodes.length < 50 || coreIdx.length < nodes.length * 0.5) {
    console.error('The map looks broken (too few articles or too small a core); not publishing it.');
    process.exit(1);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
