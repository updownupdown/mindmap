"""Draws the logo and every app icon from the same glass as the map: python3 tools/icons.py"""
from pathlib import Path
import numpy as np
from PIL import Image
from glass import centre, clip, render

OUT = Path(__file__).resolve().parent.parent / 'icons'
# x, y, size, colour, second colour, and the name its streaks come from
PEBBLES = [
    (-4, -2, 23, 'P', 'D', 'logo-gold'),
    (-37, -30, 20, 'M', 'B', 'logo-rose'),
    (6, -44, 19, 'D', 'B', 'logo-ember'),
    (42, -21, 20, 'L', 'F', 'logo-leaf'),
    (37, 26, 21, 'W', 'N', 'logo-teal'),
    (-3, 42, 20, 'N', 'C', 'logo-blue'),
    (-43, 15, 20, 'C', 'A', 'logo-violet'),
]


def cells(edge=64):
    """Pebbles packed into one rounded, slightly uneven shape."""
    out = []
    t = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    r = edge * (1 + .030 * np.sin(2 * t + .6) + .022 * np.sin(3 * t + 2))
    rim = list(zip(r * np.cos(t), r * np.sin(t)))
    for i, (x, y, s, *_) in enumerate(PEBBLES):
        poly = rim
        for j, (u, v, q, *_) in enumerate(PEBBLES):
            if i != j: poly = clip(poly, u - x, v - y, (u * u + v * v - q * q - x * x - y * y + s * s) / 2)
        out.append(poly)
    return out


def draw(px, room, gap=1.7, ground=True):
    """px: finished size. room: half the width of the picture, in the pebbles' own units."""
    n = max(px * 2, 512); pieces = []
    for (x, y, s, a, b, name), c in zip(PEBBLES, cells()):
        z, area = centre(c); pieces.append(dict(id=name, a=a, b=b, cell=c, z=z, s=area))
    lit, _, mask = render(pieces, (-room, -room, 2 * room, 2 * room), n / (2 * room), bloom=(.34, .22), gap=gap)
    if not ground: lit.putalpha(Image.fromarray((mask * 255).astype(np.uint8)))
    return lit.resize((px, px), Image.LANCZOS)


if __name__ == '__main__':
    draw(512, 74).save(OUT / 'icon-512.png')
    draw(192, 74, 2).save(OUT / 'icon-192.png')
    draw(180, 76, 2).save(OUT / 'apple-touch-icon.png')
    draw(512, 92).save(OUT / 'maskable-512.png')   # room for a round mask
    draw(64, 66, 3.2, ground=False).save(OUT / 'favicon-64.png')
    draw(216, 66, 2.6, ground=False).save(OUT / 'mark.png')
