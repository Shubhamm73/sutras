"""Three scenes that show a number or a verse, from the mockup's hero.py, drawn for any day (no hand work):
   bars(vals)  market moves in %, to one scale: what rose stands above the line of the day before, what fell hangs under it
   share(n)    n out of 100, as coins in ten stacks; n of them are lit
   candle()    a verse stands in its light, and the candle burns down as he reads
   All are 412 by 300, like every other scene. The words and figures on top are the app's own text, never part of the picture."""
import numpy as np
from PIL import Image, ImageDraw
import compose as C
from compose import *

def poly(ps, h):
    """polygons (lists of points in frame px) as a soft mask"""
    q = 3
    im = Image.new('L', (int((W + 2 * OV) * S * q), int(h * S * q)), 0); d = ImageDraw.Draw(im)
    for p in ps: d.polygon([((x + OV) * S * q, y * S * q) for x, y in p], fill=255)
    return np.asarray(im.resize((int((W + 2 * OV) * S), int(h * S)), Image.BOX)).astype(float) / 255
def rect(x, y, w, h, r=2.5):
    r = min(r, w / 2, h / 2); o = []
    for cx, cy, a in ((x + w - r, y + r, -90), (x + w - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)):
        o += [(cx + r * np.cos(np.radians(a + t)), cy + r * np.sin(np.radians(a + t))) for t in range(0, 91, 15)]
    return o
def bez(p0, *cs, n=14):
    o = [p0]
    for a, b, c in cs:
        p = o[-1]
        for i in range(1, n + 1):
            t = i / n; u = 1 - t; o.append(tuple(u**3 * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t**3 * c[k] for k in (0, 1)))
    return o
def fb(a, b, c, o=4): return fbm(H, a, b, c, o)

def layout(vals):
    """where the bars stand: (middle of each bar, its top, its height, the line); the app puts its words with the same sums (barsAt in 24zzzz1-lights.js)"""
    up = max([v for v in vals if v > 0] or [0]); dn = max([-v for v in vals if v < 0] or [0]); tot = max(up + dn, .01)
    room = 164; k = room / tot; gr = 62 + (up * k if up else 0) + (0 if up else -10)
    n = len(vals); st = min(95, 380 / n); x0 = 206 - st * n / 2
    return [(x0 + st * (i + .5), gr - v * k if v > 0 else gr + 2, max(3, abs(v) * k)) for i, v in enumerate(vals)], gr, st

def bars(sc, vals):
    B, gr, st = layout(vals); X, Y = grid(); r = np.random.default_rng(3); R = np.zeros_like(X); w = min(60, st * .64)
    i0 = int(np.argmax([abs(v) for v in vals])); bx, by, bh = B[i0]
    for i in range(7): a = -20 + i * 74; R += np.exp(-((X - a - (Y - gr) * (-.30 + .1 * i)) / (8 + (Y - gr).clip(0) * .08))**2) * r.uniform(.08, .18)
    sea = np.where(Y > gr, (.10 + R) * np.clip(1 - (Y - gr) / 135, 0, 1)**1.2 * (.7 + .5 * fb(160, 30, 6)), 0)
    up = soft(halo(X, Y, bx, gr - min(60, gr * .5), 60, 1.05, 1.25, 1.5) * .66, .5) * (.62 + .55 * fb(170, 46, 4)) * (Y < gr)
    up = np.maximum(up, up + .17 * np.exp(-np.clip(gr - Y, 0, None) / 44) * (Y < gr) * np.exp(-((X - 206) / 230)**4) * (.7 + .5 * fb(150, 16, 6)))
    line = np.exp(-((Y - gr - 1.2 * np.sin(X / 19)) / 1.0)**2) * (.16 + .60 * halo(X, Y, bx, gr, 60, .9, 1.6, 9))
    I = np.maximum(np.maximum(up, sea), line) * ease(X, Y, 40, 54, H); sc.add(I, None, 'bk', (T(-.4), T(.4)))
    for (cx, y0, h), v in zip(B, vals):
        b = poly([rect(cx - w / 2, y0, w, h)], H)
        if v > 0:
            t = (gr - Y) / h; sc.add(.42 + .50 * np.clip(t, 0, 1) + .05 * np.cos((X - cx) / 30 * 1.5) + .07 * (fb(40, 30, 8) - .5), b, 'ba up', (T(), T()), origin=(cx, gr), hexc=LIGHT['green'])
        else:
            g = soft(sum(gf(b, s * 1.25) * q for s, q in ((8, .5), (20, .7), (44, 1.2))), .6) * (Y > gr) * ease(X, Y, 40, 40, H); t = (Y - gr) / h
            sc.add(np.where(b > .5, .60 + .34 * np.clip(t, 0, 1), .62), np.maximum(b, g * .62), 'ba dn', (T(), T()), hexc='#F0605F', origin=(cx, gr + 2))

def share(sc, n):
    n = int(round(max(1, min(99, n)))); X, Y = grid(); gr = 212; u = 33.5; x0 = 206 - 4.5 * 37.6
    base = soft(halo(X, Y, x0 + 34, gr - 20, 56, .95, 1.7, 1.3) * .95, .6) * (.70 + .4 * fb(200, 40, 4)); I = np.where(Y < gr, base, 0)
    I = np.where(Y < gr, I, mirror(gf(I, 2), gr, 2, 54, .7, seed=4)) * ease(X, Y, 40, 60, H); sc.add(I, None, 'bk', (T(-.8), T(.8)))
    off = blank(); on = []
    def stack(c, k, x, y):                                             # k coins from the ready stacks of 10, 6 and 4
        for m in ([10] if k == 10 else _parts(k)): cut(c, m, x, y, u); y -= int(m) * .1802 * u
    for i in range(10):
        x = x0 + i * 37.6; k = min(10, max(0, n - i * 10))
        if k: c = blank(); stack(c, k, x, gr + 2); on.append((c, x))
        if k < 10: stack(off, 10 - k, x, gr + 2 - k * .1802 * u)
    lamp = np.exp(-np.clip(X - x0 - 37.6 * n / 10 + 24, 0, None) / 120); st = lambda c: np.maximum(c[1] * (Y < gr + 5), under(c[1], gr + 2, 1.5, 44, .6))
    if n < 100: sc.add(np.clip(off[0] * (1.5 + 2.0 * lamp), 0, .62) + .02, st(off), 'th', (T(-.8), T(.8)))
    # the lit ones come on in three steps, whatever their number, so a scene never has more than nine layers
    G = np.array_split(np.arange(len(on)), min(3, len(on)))
    for i, g in enumerate(G):
        c = blank()
        for j in g: np.copyto(c[0], on[j][0][0], where=on[j][0][1] > .5); np.maximum(c[1], on[j][0][1], out=c[1])
        L, A = c; ln = np.clip(L / .30, 0, 1)**.62
        sc.add(np.clip(.03 + L * .9, 0, .4) * (Y < gr + 3), A, 'dk', (T(-.8), T(.8)))
        sc.add(np.where(Y < gr + 3, np.clip(.34 + .60 * ln, 0, .97), .40), st(c), f'on o{i}', (T(-.8), T(.8)))
def _parts(k): return {1: ['1'], 2: ['1', '1'], 3: ['1'] * 3, 4: [4], 5: [4, '1'], 6: [6], 7: [6, '1'], 8: [4, 4], 9: [4, 4, '1']}[k]
def cut(c, m, x, y, u):
    if m == '1':                                                       # one coin: the lowest of a stack of four
        d = blank(); put(d, 'stack4', x, y, u); X, Y = grid(); keep = Y > y - .1802 * u - 1.5; d = (d[0] * keep, d[1] * keep)
    else: d = blank(); put(d, f'stack{m}', x, y, u)
    np.copyto(c[0], d[0], where=d[1] > .5); np.maximum(c[1], d[1], out=c[1])

def candle(sc):
    X, Y = grid(); fx, fy = 350, 84
    g = soft(halo(X, Y, fx, fy, 40, .80, 1.7, 1.35) * .62, .5) * (.78 + .3 * fb(220, 120, 4)) * ease(X, Y, 40, 90, H); sc.add(g, None, 'bk', (T(0, -1), T(0, 6)))
    fl = lambda s: [[(fx + a * s, fy + b * s) for a, b in bez((0, -38), ((6, -20), (13, -9), (13, 5)), ((13, 14), (7, 20), (0, 20)), ((-7, 20), (-13, 14), (-13, 5)), ((-13, -7), (-4, -18), (0, -38)))]]
    o, i = poly(fl(1), H), poly(fl(.62), H); f = np.maximum(gf(o, 1.6) * .82, gf(i, 2.8)); f = np.maximum(f, .42 * halo(X, Y, fx, fy, 17, 1.6) * (1 - o))
    sc.add(np.clip(f, 0, 1)**.8, np.clip(f * 1.5, 0, 1) * (np.hypot(X - fx, Y - fy) < 76), 'fl', (T(0, -2), T(0, 11)), origin=(fx, fy + 20))
    c = poly([[(fx - 13, fy + 33), (fx - 6, fy + 29.5), (fx, fy + 31), (fx + 13, fy + 31), (fx + 13, fy + 200), (fx - 13, fy + 200)]], H); wick = poly([rect(fx - .9, fy + 16, 1.8, 17, .5)], H)
    w = np.exp(-np.clip(Y - fy - 30, 0, None) / 40) * .78 * (1 - .45 * ((X - fx) / 13)**2) * (.92 + .16 * fb(20, 70, 3)); al = np.maximum(c * np.clip(1 - (Y - fy - 50) / 110, 0, 1), wick)
    sc.add(np.where(wick > .4, .16, w), al, 'cn', (T(0, -2), T(0, 11)))

KIND = dict(bars='green', share='brass', candle='lamp')
def special(id, sp):
    hexc = LIGHT.get(sp.get('c') or KIND[sp['t']], LIGHT['dusk']); sc = Scene(id, hexc)
    if sp['t'] == 'bars': bars(sc, [float(x[1]) for x in sp['v']])
    elif sp['t'] == 'share': share(sc, sp['v'][0][1])
    else: candle(sc)
    return dict(l=sc.L, c=hexc)
