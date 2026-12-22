// Looks up every article named in data/catalog.txt on Wikipedia (does it exist, where does it redirect,
// is it a disambiguation page, how does it open) and downloads the photos listed in data/photos.txt.
// Run by the "Check against Wikipedia" workflow, or by hand: node tools/wikipedia.mjs
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';

const AGENT = { 'User-Agent': 'MindmapCatalogCheck/1.0 (https://github.com/updownupdown/mindmap)' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let k = 0; k < 6; k++) {
    const res = await fetch(url, { headers: AGENT });
    if (res.ok) return res;
    await wait(2000 * (k + 1));
  }
  throw new Error(`No answer from ${url}`);
}
const api = async (host, params) => (await get(`https://${host}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`)).json();

// ---------- Articles ----------
const text = await readFile('data/catalog.txt', 'utf8');
const names = [...new Set(text.split('\n').filter((l) => l.includes(' | ') && !l.startsWith('#')).map((l) => l.split(' | ')[1].trim().replace(/’/g, "'")))];
const found = {};
for (let i = 0; i < names.length; i += 20) {
  const batch = names.slice(i, i + 20);
  const { query: q } = await api('en.wikipedia.org', { action: 'query', titles: batch.join('|'), redirects: '1', prop: 'extracts|description|pageprops', exintro: '1', explaintext: '1', exlimit: '20', ppprop: 'disambiguation' });
  const step = Object.fromEntries([...(q.normalized || []), ...(q.redirects || [])].map((r) => [r.from, r]));
  const pages = Object.fromEntries(q.pages.map((p) => [p.title, p]));
  for (const name of batch) {
    let t = name, part = '';
    for (let k = 0; k < 4 && step[t]; k++) { part = step[t].tofragment || part; t = step[t].to; }
    const p = pages[t];
    found[name] = !p || p.missing ? { missing: true } : { title: t, ...(part && { part }), ...(p.pageprops && { disambiguation: true }), about: p.description || '', opens: (p.extract || '').replace(/\s+/g, ' ').slice(0, 900) };
  }
  await wait(300);
}
await writeFile('data/wikipedia.json', JSON.stringify(found, null, 1) + '\n');
const bad = Object.entries(found).filter(([, v]) => v.missing || v.disambiguation);
console.log(`${names.length} articles, ${bad.length} to fix`, bad.map(([k]) => k));

// ---------- Photos ----------
// Each line of data/photos.txt: file name to save as | file name on Wikimedia Commons | width in pixels
await mkdir('photos', { recursive: true });
const list = (await readFile('data/photos.txt', 'utf8').catch(() => '')).split('\n').filter((l) => l.includes(' | ') && !l.startsWith('#')).map((l) => l.split(' | ').map((s) => s.trim()));
const credits = JSON.parse(await readFile('photos/credits.json', 'utf8').catch(() => '{}'));
const plain = (h) => (h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
for (const [save, file, width] of list) {
  try { // one photo that won't download shouldn't lose the others
    if (credits[save]?.file === file && credits[save]?.width === +width && await access(`photos/${save}`).then(() => true, () => false)) continue;
    const { query } = await api('commons.wikimedia.org', { action: 'query', titles: `File:${file}`, prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: width });
    const info = query.pages[0].imageinfo?.[0];
    if (!info) { console.log('No such photo:', file); credits[save] = { file, missing: true }; continue; }
    const m = info.extmetadata;
    await writeFile(`photos/${save}`, Buffer.from(await (await get(info.thumburl || info.url)).arrayBuffer()));
    credits[save] = { file, width: +width, w: info.thumbwidth, h: info.thumbheight, by: plain(m.Artist?.value).slice(0, 120), licence: plain(m.LicenseShortName?.value), licenceUrl: m.LicenseUrl?.value || '', page: info.descriptionurl, about: plain(m.ImageDescription?.value).slice(0, 300) };
    console.log('Saved', save, credits[save].licence);
    await wait(400);
  } catch (err) { console.log('Skipped', save, err.message); }
}
await writeFile('photos/credits.json', JSON.stringify(credits, null, 1) + '\n');
