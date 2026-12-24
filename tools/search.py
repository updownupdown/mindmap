"""Gathers the pearls' text for the app's search: python3 tools/search.py [output]

Writes data/search.json, one plain text for each pearl. The deploy job runs this, so the file isn't kept in git.
Guess boxes are left out, so that a search result never gives an answer away.
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'data/search.json'


def words(s):
    s = re.sub(r'<div class="guess">.*?</div>', ' ', s, flags=re.S)
    s = re.sub(r'<(svg|script|style)\b.*?</\1>', ' ', s, flags=re.S)
    s = re.sub(r'(?<![.?!…:])(</h\d>)', r'.\1', s)  # so that a heading doesn't run into the sentence after it
    s = re.sub(r'</?(?:p|h\d|li|ul|ol|div|figure|figcaption|br)\b[^>]*>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', s))).strip()


texts = {f.stem: words(f.read_text('utf8')) for f in sorted((ROOT / 'pearls').glob('*.html'))}
out.write_text(json.dumps(texts, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf8')
print(f'{len(texts)} pearls, {out.stat().st_size // 1024} KB of text')
