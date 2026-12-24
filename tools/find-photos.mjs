// Looks for photos on Wikimedia Commons, for choosing the pictures in pearls.
//
// Reads data/photo-search.txt (one search per line) and writes data/photo-finds.txt: for every search, the
// file names that could go in data/photos.txt, with their size, licence and description.
// Runs in the Wikipedia job, because it needs the network.
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://commons.wikimedia.org/w/api.php';
const HEADERS = { 'User-Agent': 'pearl-photo-search/1.0' };
const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const wait = (seconds) => new Promise((done) => setTimeout(done, seconds * 1000));

/** Asks politely: when Commons says "too many requests", waits as long as it wants before trying again. */
async function ask(url) {
  for (let tries = 0; tries < 3; tries++) {
    const answer = await fetch(url, { headers: HEADERS });
    const found = answer.ok ? await answer.json() : null;
    if (found && !found.error) return found; // a busy search server says so in a normal answer
    if (!answer.ok && answer.status !== 429) throw new Error(`status ${answer.status}`);
    await wait(Number(answer.headers.get('retry-after')) || 15 * (tries + 1));
  }
  throw new Error('too many requests');
}

async function search(words) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '8',
    gsrsearch: `filetype:bitmap ${words}`, prop: 'imageinfo', iiprop: 'size|extmetadata',
  });
  const found = await ask(`${API}?${query}`);
  const pages = Object.values(found.query?.pages ?? {});
  return pages.sort((a, b) => a.index - b.index).map((page) => {
    const info = page.imageinfo[0], about = info.extmetadata;
    const text = plain(about.ImageDescription?.value).slice(0, 140);
    return `  ${page.title.replace('File:', '')} | ${info.width}x${info.height} | ${plain(about.LicenseShortName?.value)} | ${text}`;
  });
}

const lines = (await readFile('data/photo-search.txt', 'utf8')).split('\n').map((l) => l.trim());
const out = [], end = Date.now() + 5 * 60 * 1000; // the job has other work to save, so this can't go on for ever
for (const words of lines.filter((l) => l && !l.startsWith('#'))) {
  if (Date.now() > end) { out.push(words, '  not searched: out of time'); continue; }
  try { out.push(words, ...(await search(words))); } catch (error) { out.push(words, `  failed: ${error.message}`); }
  await wait(2);
}
await writeFile('data/photo-finds.txt', `${out.join('\n')}\n`);
