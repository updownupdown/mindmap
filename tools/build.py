"""Turns data/catalog.txt into the map: python3 tools/build.py   (needs numpy and Pillow)

Reads the catalog and the pearls written so far, lays out one pebble for each pearl, and writes
  data/pearls.json   the pearls, their categories and the shape of every pebble
  glass/lit.webp     the whole stream with every pebble lit
  glass/dark.webp    the same stream unlit
Add --copies 2 to try the layout with twice as many pearls, writing to /tmp/mindmap instead.
"""
import hashlib, json, re, sys, unicodedata
from pathlib import Path
from glass import W, layout, outline, render, HUE

ROOT = Path(__file__).resolve().parent.parent
copies = int(sys.argv[sys.argv.index('--copies') + 1]) if '--copies' in sys.argv else 1
OUT = ROOT if copies == 1 else Path('/tmp/mindmap')
SCALE = 3


def slug(title):
    t = title.replace('’', '').replace('œ', 'oe').replace('4′33″', '4-33').replace('…', ' ').replace('–', '-')
    return re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()).strip('-')


cats, groups, pearls = [], [], []
for n, line in enumerate((ROOT / 'data/catalog.txt').read_text('utf8').split('\n'), 1):
    line = line.strip()
    if not line or line[0] == '#': continue
    if line.startswith('= '): cats.append(dict(k=line[2], name=line[4:])); continue
    if line.startswith('- '): groups.append(line[2:]); continue
    parts = [s.strip() for s in line.split(' | ')]
    if len(parts) != 4: sys.exit(f'data/catalog.txt line {n}: expected four parts, found {len(parts)}: {line}')
    t, w, b, h = parts
    pearls.append(dict(id=slug(t), t=t, w=w.replace('’', "'"), a=cats[-1]['k'], b=b, g=len(groups) - 1, h=h))
if copies > 1:
    pearls = [dict(p, id=f"{p['id']}-{c}" if c else p['id']) for p in pearls for c in range(copies)]

ids = [p['id'] for p in pearls]
problems = [f'two pearls share the id {i}' for i in sorted({i for i in ids if ids.count(i) > 1})]
problems += [f"{p['t']}: no category {p['b']}" for p in pearls if p['b'] not in HUE or p['b'] == p['a']]
written = {f.stem for f in (ROOT / 'pearls').glob('*.html')}
problems += [f'pearls/{i}.html is not in the catalog' for i in sorted(written - set(ids))]
if problems: sys.exit('\n'.join(problems))

H, cells, Z, S = layout(len(pearls))
for p, c, z, s in zip(pearls, cells, Z, S): p.update(cell=c, z=z, s=float(s))
lit, dark, _ = render(pearls, (0, 0, W, H), SCALE)
(OUT / 'glass').mkdir(parents=True, exist_ok=True); (OUT / 'data').mkdir(exist_ok=True)
lit.save(OUT / 'glass/lit.webp', quality=82, method=5); dark.save(OUT / 'glass/dark.webp', quality=80, method=5)
pic = hashlib.sha256(b''.join((OUT / f'glass/{n}.webp').read_bytes() for n in ('lit', 'dark'))).hexdigest()[:10]
rows = [[p['id'], p['t'], p['w'], p['a'], p['b'], p['g'], p['h'], int(p['id'] in written), [round(float(v), 1) for q in p['cell'] for v in q], [round(float(p['z'][0]), 1), round(float(p['z'][1]), 1), round(p['s'] ** .5, 1)], [round(float(v), 1) for v in outline(p)]] for p in pearls]
(OUT / 'data/pearls.json').write_text(json.dumps(dict(w=W, h=H, pic=pic, cats=cats, groups=groups, pearls=rows), ensure_ascii=False, separators=(',', ':')) + '\n', 'utf8')
print(f'{len(pearls)} pearls in {len(cats)} categories, {len(written)} written; the stream is {W} by {H}; pictures {sum((OUT / f"glass/{n}.webp").stat().st_size for n in ("lit", "dark")) // 1024} KB')
