// Looks for photos on Wikimedia Commons, for choosing the pictures in pearls.
//
// Reads data/photo-search.txt (one search per line) and writes data/photo-finds.txt: for every search, the
// file names that could go in data/photos.txt, with their size, licence and description.
// Runs in the Wikipedia job, because it needs the network.
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://commons.wikimedia.org/w/api.php';
const HEADERS = { 'User-Agent': 'pearl-photo-search/1.0' };
const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

async function search(words) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '8',
    gsrsearch: `filetype:bitmap ${words}`, prop: 'imageinfo', iiprop: 'size|extmetadata',
  });
  const answer = await fetch(`${API}?${query}`, { headers: HEADERS });
  if (!answer.ok) throw new Error(`${answer.status} for ${words}`);
  const pages = Object.values((await answer.json()).query?.pages ?? {});
  return pages.sort((a, b) => a.index - b.index).map((page) => {
    const info = page.imageinfo[0], about = info.extmetadata;
    const text = plain(about.ImageDescription?.value).slice(0, 140);
    return `  ${page.title.replace('File:', '')} | ${info.width}x${info.height} | ${plain(about.LicenseShortName?.value)} | ${text}`;
  });
}

const lines = (await readFile('data/photo-search.txt', 'utf8')).split('\n').map((l) => l.trim());
const out = [];
for (const words of lines.filter((l) => l && !l.startsWith('#'))) {
  try { out.push(words, ...(await search(words))); } catch (error) { out.push(words, `  failed: ${error.message}`); }
  await new Promise((done) => setTimeout(done, 300));
}
await writeFile('data/photo-finds.txt', `${out.join('\n')}\n`);
