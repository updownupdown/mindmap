"""Cuts and lights the glass: one pebble for each pearl, packed into a single stream."""
import hashlib
import numpy as np
from PIL import Image, ImageFilter

W = 290          # width of the stream, in its own units (about one phone pixel each)
AREA = 1936      # space for each pebble, gaps included
HUE = dict(B='#F0384E', D='#FF6A2B', P='#FFA81F', F='#B9CF2A', L='#22B573', W='#16B8C4', T='#5F93B4', N='#2E6BF0', C='#6F48E8', A='#C03FD6', M='#F2458F', E='#C79A62')
SEC = dict(B='#FF8A3D', D='#FFC23A', P='#FF6E3A', F='#4FB84A', L='#1FA7A0', W='#2D7BE8', T='#7FC4C9', N='#25B4E6', C='#C04BE0', A='#7A46F0', M='#FF7A5C', E='#8E6A8F')
GAP, ROUND, WARP = 1.9, .62, 2.2
GROUND = np.array([.022, .024, .030])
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


# ---------- Lighting ----------
hx = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])
_g = np.random.default_rng(1); _N = [_g.random((128, 128)) for _ in range(6)]
def noise(x, y, s=0):
    L = _N[s % 6]; xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi, y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    a, b = xi.astype(int) % 128, yi.astype(int) % 128; a1, b1 = (a + 1) % 128, (b + 1) % 128
    return (L[b, a] * (1 - fx) + L[b, a1] * fx) * (1 - fy) + (L[b1, a] * (1 - fx) + L[b1, a1] * fx) * fy
def clouds(x, y, s=0, o=3): return sum(noise(x * 2 ** k + 17 * k, y * 2 ** k + 31 * k, s + k) * .5 ** k for k in range(o)) / sum(.5 ** k for k in range(o))
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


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


def outline(e, n=36):
    """How far the pebble's edge is from its centre, in n directions."""
    q, rr = shape(e['cell'], e['s']); t = np.arange(n) * 2 * np.pi / n; lo, hi = np.zeros(n), np.full(n, 80.)
    for _ in range(14):
        m = (lo + hi) / 2; out = distance(q, e['z'][0] + m * np.cos(t), e['z'][1] + m * np.sin(t)) > rr
        hi = np.where(out, m, hi); lo = np.where(out, lo, m)
    # No edge is ever quite straight.
    u = np.random.default_rng(seed(e['id'])).random(6) * 2 * np.pi; r = lo.mean()
    return lo + r * (.026 * np.sin(2 * t + u[0]) + .022 * np.sin(3 * t + u[1]) + .016 * np.sin(5 * t + u[2]))


def render(pieces, box, sc, ground=GROUND, bloom=(.13, .10), gap=GAP):
    """pieces: dicts of id, a, b (category keys), cell, z, s. box: (x, y, w, h) in stream units; sc: pixels per unit.
    Each piece's streaks, ripples and bubbles come from its id, so it looks the same wherever it ends up."""
    x0, y0, w, h = box; PW, PH = round(w * sc), round(h * sc); lit = np.zeros((PH, PW, 3), np.float32) + ground.astype(np.float32); dark = lit.copy(); mask = np.zeros((PH, PW), np.float32)
    for e in pieces:
        poly = e['cell']; a = np.array(poly); lo, hi = a.min(0) - 3, a.max(0) + 3
        X0, Y0, X1, Y1 = max(0, int((lo[0] - x0) * sc)), max(0, int((lo[1] - y0) * sc)), min(PW, int((hi[0] - x0) * sc) + 1), min(PH, int((hi[1] - y0) * sc) + 1)
        if X1 - X0 < 2 or Y1 - Y0 < 2: continue
        y, x = np.mgrid[Y0:Y1, X0:X1].astype(np.float32) + .5; x = x / sc + x0; y = y / sc + y0; g = np.random.default_rng(seed(e['id'])); u = g.random(24); cx, cy = e['z']
        k1, k2 = u[13] * 40, u[14] * 40; wx = x + WARP * 2 * (noise(x * .055 + k1, y * .055, 1) - .5) + .7 * (noise(x * .21, y * .21 + k2, 2) - .5); wy = y + WARP * 2 * (noise(x * .055 + 40, y * .055 + k1, 3) - .5) + .7 * (noise(x * .21 + k2, y * .21 + 9, 4) - .5)
        s = np.sqrt(e['s']); q, rr = shape(poly, e['s'], gap)
        if q is None: continue
        d = -(distance(q, wx, wy) - rr); cov = np.clip(d * sc + .5, 0, 1); ang = u[0] * np.pi
        c, sn = np.cos(ang), np.sin(ang); p = (x - cx) * c + (y - cy) * sn; v = -(x - cx) * sn + (y - cy) * c; sx, sy = u[1] * 90, u[2] * 90
        kind = int(u[3] * 5); sw = clouds(p * .030 + sx, v * .034 + sy, 1); p2 = p + 22 * (sw - .5); v2 = v + 22 * (clouds(p * .03 + sy, v * .03 + sx, 2) - .5)
        if kind == 0: tex = clouds(p2 * .022 + sx, v2 * .20 + sy, 3); bump = tex * 1.5
        elif kind == 1: tex = clouds(p2 * .05 + sx, v2 * .05 + sy, 2); bump = noise(x * .30 + sx, y * .30 + sy, 5) * 1.7
        elif kind == 2: rp = .5 + .5 * np.sin(v2 * (.22 + .2 * u[12]) + 7 * sw + 5 * clouds(p * .05 + sx, v * .05, 4)); tex = rp * .24 + .76 * clouds(p2 * .05 + sy, v2 * .05 + sx, 3); bump = rp * 1.5
        elif kind == 3: tex = np.clip(1.6 * np.abs(2 * clouds(p2 * .040 + sx, v2 * .060 + sy, 2) - 1), 0, 1); bump = tex * 1.1
        else:
            tex = clouds(p2 * .06 + sx, v2 * .045 + sy, 4); bump = tex * .8
            for _ in range(int(3 + u[4] * 5)):
                bx, by, br = cx + (g.random() - .5) * s * .9, cy + (g.random() - .5) * s * .9, .7 + g.random() * 1.5; bd = np.hypot(x - bx, y - by); tex = tex + .55 * np.exp(-((bd - br) / .45) ** 2) - .15 * (bd < br)
        A, B = hx(HUE[e['a']]), hx(SEC[e['a']]); C2 = hx(HUE[e['b']]) if u[5] < .30 else B
        m = smooth(.38, .72, clouds(p2 * .026 + sy + 7, v2 * .030 + sx, 5)) * (.25 + .65 * u[6]); tilt = (u[7] - .5) * .22; base = np.clip(A * (1 - m[..., None]) + C2 * m[..., None], 0, 1); base = np.clip(base * (1 + tilt * np.array([1, .1, -1])), 0, 1)
        t = np.clip((tex - .5) * 1.5 + .5, 0, 1); hot = np.array([cx, cy]) + (u[8:10] - .5) * s * .75; L = .40 + .95 * np.exp(-((x - hot[0]) ** 2 + (y - hot[1]) ** 2) / (2 * (s * .40) ** 2)); L *= .86 + .32 * u[10]; L *= .62 + .75 * t
        lum = base @ np.array([.3, .59, .11]); deep = base ** 1.7 * .55
        col = deep + (base - deep) * smooth(.05, .62, t * L)[..., None]; pale = base * .45 + .55 * np.array([1, .96, .88]); wsp = (smooth(.74, 1.25, t * L) * (.35 + .45 * u[11]))[..., None]; col = col * (1 - wsp) + pale * wsp; col = col * (.40 + .95 * L)[..., None]
        ew = min(4.6, s * .13); ed = np.clip(d / ew, 0, 1); col *= (.46 + .54 * ed ** .8)[..., None]
        Hh = np.sqrt(np.clip(1 - (1 - np.clip(d / (ew * 1.15), 0, 1)) ** 2, 0, 1)) * ew * .75 + bump * .8 * ed; gy, gx = np.gradient(Hh, 1 / sc); nl = 1 / np.sqrt(1 + gx ** 2 + gy ** 2)
        lam = (gx * .55 + gy * .62 + .56) * nl; spec = np.clip(lam, 0, 1) ** 22 * .62; rim = np.exp(-((d - 1.1) / .6) ** 2) * np.clip(gx * .6 + gy * .7, -.2, 1)
        litc = col * (.80 + .36 * np.clip(lam, 0, 1))[..., None] + spec[..., None] * (.5 * pale + .5) * .55 + (rim * .30)[..., None] * pale
        litc = 1 - np.exp(-litc * 1.55); g3 = litc @ np.array([.3, .59, .11]); litc = np.clip(g3[..., None] + (litc - g3[..., None]) * 1.16, 0, 1)
        un = base * .60 + lum[..., None] * .40; dk = un * (.20 + .19 * t + .13 * L)[..., None] * (.55 + .45 * ed)[..., None] + spec[..., None] * .14 + (rim * .14)[..., None] * pale + .008
        k = cov[..., None]; lit[Y0:Y1, X0:X1] = lit[Y0:Y1, X0:X1] * (1 - k) + litc * k; dark[Y0:Y1, X0:X1] = dark[Y0:Y1, X0:X1] * (1 - k) + dk * k; mask[Y0:Y1, X0:X1] = np.maximum(mask[Y0:Y1, X0:X1], cov)
    pic = lambda im: Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8))
    im = pic(lit); b1 = np.asarray(im.filter(ImageFilter.GaussianBlur(2.2 * sc)), np.float32) / 255
    b2 = np.asarray(im.resize((max(1, PW // 4), max(1, PH // 4)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(11 * sc / 4)).resize((PW, PH), Image.BICUBIC), np.float32) / 255
    # The glow brightens the glass itself; the space between the pebbles stays black.
    keep = (.25 + .75 * mask)[..., None]
    return pic(1 - (1 - np.clip(lit, 0, 1)) * (1 - bloom[0] * b1 * keep) * (1 - bloom[1] * b2 * keep)), pic(dark), mask
