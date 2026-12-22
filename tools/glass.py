"""Cuts the glass: one pebble for each pearl, packed into a single stream."""
import hashlib
import numpy as np

W = 290          # width of the stream, in its own units (about one phone pixel each)
AREA = 1936      # space for each pebble, gaps included
HUE = 'BDPFLWTNCAME'  # the categories; their colours are in app/data.js
GAP, ROUND = 1.9, .62
seed = lambda name: int.from_bytes(hashlib.sha256(name.encode()).digest()[:6], 'big')


# ---------- Cutting ----------
def clip(poly, nx, ny, c):
    """The part of a polygon where nx*x + ny*y <= c."""
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        da, db = nx * a[0] + ny * a[1] - c, nx * b[0] + ny * b[1] - c
        if da <= 0: out.append(a)
        if (da < 0) != (db < 0) and da != db:
            t = da / (da - db)
            out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def centre(poly):
    a = np.array(poly); b = np.roll(a, -1, 0); x = a[:, 0] * b[:, 1] - b[:, 0] * a[:, 1]; s = x.sum() / 2
    return ((a + b) * x[:, None]).sum(0) / (6 * s), abs(s)


def layout(n):
    """n pebbles of mixed sizes, packed top to bottom. Returns height, polygons, centres and areas, in reading order."""
    g = np.random.default_rng(5); H = round(n * AREA / W)
    r = np.clip(g.lognormal(3.0, .34, n), 13, 40); r *= np.sqrt(W * H * .86 / (np.pi * (r ** 2).sum()))
    P = np.c_[g.uniform(0, W, n), g.uniform(0, H, n)]
    # An unseen row of pebbles all round the stream keeps its edges as uneven as its middle.
    ghosts, y = [], -10.0
    while y < H + 10:
        for x in (-1, 1):
            q = g.uniform(11, 22); ghosts.append(((-q * .75 if x < 0 else W + q * .75) + g.uniform(-3, 3), y + g.uniform(-5, 5), q))
        y += 27
    for x in np.arange(5, W, 30):
        for top in (True, False):
            q = g.uniform(11, 20); ghosts.append((x + g.uniform(-4, 4), -q * .8 if top else H + q * .8, q))
    G = np.array(ghosts); Q = np.r_[P, G[:, :2]]; R = np.r_[r, G[:, 2]]; m = len(Q)
    for _ in range(500):
        D = Q[:n, None] - Q[None]; d = np.sqrt((D ** 2).sum(2)); d[np.arange(n), np.arange(n)] = 1e9
        o = np.clip(R[:n, None] + R[None] + 1 - d, 0, None); Q[:n] += (D / d[..., None] * o[..., None]).sum(1) * .32
        Q[:n, 0] = np.clip(Q[:n, 0], 4, W - 4); Q[:n, 1] = np.clip(Q[:n, 1], 4, H - 4)
    cells = []
    for i in range(n):
        x, y = Q[i]; d = ((Q - Q[i]) ** 2).sum(1); poly = [(x - 60, y - 60), (x + 60, y - 60), (x + 60, y + 60), (x - 60, y + 60)]
        for j in np.argsort(d)[1:36]:
            dx, dy = Q[j] - Q[i]; poly = clip(poly, dx, dy, (Q[j] @ Q[j] - R[j] ** 2 - Q[i] @ Q[i] + R[i] ** 2) / 2)
        cells.append(poly)
    Z = [centre(c) for c in cells]; C = np.array([z for z, _ in Z]); S = np.array([s for _, s in Z])
    # Down the stream, with a wavering line between one category and the next.
    order = np.argsort(C[:, 1] + 16 * np.sin(C[:, 0] / 38 + C[:, 1] / 160) + 8 * np.sin(C[:, 0] / 17 + 2))
    return H, [cells[i] for i in order], C[order], S[order]


# ---------- Outlines ----------
def distance(poly, x, y):
    """Signed distance to the polygon's edge, negative inside."""
    a = np.array(poly); b = np.roll(a, -1, 0); D = np.full(x.shape, 1e9); inside = np.zeros(x.shape, bool)
    for (ax, ay), (bx, by) in zip(a, b):
        ex, ey = bx - ax, by - ay; q = ex * ex + ey * ey
        if q < 1e-6: continue
        wx, wy = x - ax, y - ay; t = np.clip((wx * ex + wy * ey) / q, 0, 1); D = np.minimum(D, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        inside ^= ((ay > y) != (by > y)) & (x < ex * (y - ay) / (ey if ey else 1e-9) + ax)
    return np.where(inside, -1, 1) * np.sqrt(D)


def inset(poly, d):
    q = list(poly); n = len(poly)
    for i in range(n):
        (ax, ay), (bx, by) = poly[i], poly[(i + 1) % n]; ex, ey = bx - ax, by - ay; l = np.hypot(ex, ey)
        if l < 1e-6: continue
        nx, ny = ey / l, -ex / l; q = clip(q, nx, ny, nx * ax + ny * ay - d)
        if len(q) < 3: return None
    return q


def shape(poly, s, gap=GAP):
    """The polygon and corner radius that make a pebble: pulled in from its cell, then rounded back out."""
    rr = np.sqrt(s) * .5 * ROUND; q = None
    while q is None and rr > .4:
        q = inset(poly, gap + rr); rr = rr if q else rr * .82
    if q is None: q = inset(poly, gap); rr = 0
    return q, rr


def outline(e, n=36, gap=GAP):
    """How far the pebble's edge is from its centre, in n directions."""
    q, rr = shape(e['cell'], e['s'], gap); t = np.arange(n) * 2 * np.pi / n; lo, hi = np.zeros(n), np.full(n, 80.)
    for _ in range(14):
        m = (lo + hi) / 2; out = distance(q, e['z'][0] + m * np.cos(t), e['z'][1] + m * np.sin(t)) > rr
        hi = np.where(out, m, hi); lo = np.where(out, lo, m)
    # No edge is ever quite straight.
    u = np.random.default_rng(seed(e['id'])).random(6) * 2 * np.pi; r = lo.mean()
    return lo + r * (.026 * np.sin(2 * t + u[0]) + .022 * np.sin(3 * t + u[1]) + .016 * np.sin(5 * t + u[2]))
