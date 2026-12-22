"""Cuts the seven pebbles of the logo and prints them as JSON, for tools/icons.mjs to light."""
import json
import sys
import numpy as np
from glass import centre, clip, outline

# x, y, size, colour, second colour, and the name its light comes from
PEBBLES = [
    (-4, -2, 23, 'P', 'P', 'logo-gold'),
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


if __name__ == '__main__':
    gap = float(sys.argv[1]); out = []
    for (x, y, s, a, b, name), c in zip(PEBBLES, cells()):
        z, area = centre(c); e = dict(id=name, cell=c, z=z, s=area)
        out.append(dict(id=name, a=a, b=b, x=float(z[0]), y=float(z[1]), s=float(area ** .5), edge=[round(float(v), 2) for v in outline(e, gap=gap)]))
    print(json.dumps(out))
