#!/usr/bin/env python3
"""The outline of every thing in art/p, from its left foot over the top to its right foot, for the thread (src/js/23-thread.js).
Writes art/lines.json: name -> three characters a point (x and y, 0 to 852, over the picture's own box). Run it after adding a
thing:  python3 tools/lines.py   Needs Pillow and numpy."""
import json, os, sys
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); P = os.path.join(ROOT, 'art', 'p')
AB = [chr(c) for c in range(35, 127) if chr(c) != '\\'][:90]
def grow(m, r):
    for _ in range(r):
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; m = n
    return m
def largest(m):
    lab = np.zeros(m.shape, int); best = (0, 0); k = 0
    for s in zip(*np.nonzero(m)):
        if lab[s]: continue
        k += 1; st = [s]; lab[s] = k; n = 0
        while st:
            y, x = st.pop(); n += 1
            for a, b in ((y+1, x), (y-1, x), (y, x+1), (y, x-1)):
                if 0 <= a < m.shape[0] and 0 <= b < m.shape[1] and m[a, b] and not lab[a, b]: lab[a, b] = k; st.append((a, b))
        if n > best[0]: best = (n, k)
    return lab == best[1]
def walk(m):
    """Moore tracing, clockwise, of the outside of one shape"""
    D = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]
    y, x = np.nonzero(m); i = np.lexsort((x, y))[0]; s = (y[i], x[i]); p = s; d = 7; out = [s]
    for _ in range(40000):
        for k in range(8):
            q = (d + 6 + k) % 8; n = (p[0] + D[q][0], p[1] + D[q][1])
            if m[n]: break
        else: return out
        p = n; d = q
        if p == s and len(out) > 2: return out
        out.append(p)
    return out
def rdp(p, t):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; v = b - a; n = np.hypot(*v)
    d = np.abs(v[0] * (p[:, 1] - a[1]) - v[1] * (p[:, 0] - a[0])) / n if n > 1e-6 else np.hypot(*(p - a).T)
    i = int(d.argmax())
    return np.vstack([rdp(p[:i+1], t)[:-1], rdp(p[i:], t)]) if d[i] > t else np.array([a, b])
def line(f):
    im = Image.open(f).convert('RGBA'); k = 300 / max(im.size); w, h = max(8, round(im.width * k)), max(8, round(im.height * k))
    a = np.array(im.resize((w, h), Image.LANCZOS))[..., 3] > 110; G = 6
    m = np.zeros((h + 2 * G, w + 2 * G), bool); m[G:-G, G:-G] = a
    c = ~grow(~grow(m, 3), 3); m = c | m                       # small gaps closed, so spokes and strings don't break the line
    foot = max(1, round(h * .035)); ys = np.nonzero(m.any(1))[0].max(); xs = np.nonzero(m[ys - foot:ys + 1].any(0))[0]
    if xs[-1] - xs[0] > 0: m[ys - 1:ys + 1, xs[0]:xs[-1] + 1] = True  # the ground between two feet
    for x in range(xs[0], xs[-1] + 1):                        # a base drawn at a slant leaves a slit above that ground: closed
        up = np.nonzero(m[ys - 2 * foot:ys - 1, x])[0]
        if len(up): m[ys - 2 * foot + up[0]:ys, x] = True
    o = np.array(walk(largest(m)), float)[:, ::-1]
    # the two feet: the corners furthest down and out, so the thread goes straight up from the ground and never runs back along it
    L = o[(2.5 * o[:, 1] - o[:, 0]).argmax()]; R = o[(2.5 * o[:, 1] + o[:, 0]).argmax()]
    i, j = (int(np.hypot(*(o - q).T).argmin()) for q in (L, R)); q = o[i:j+1] if i < j else np.vstack([o[i:], o[:j+1]])  # clockwise: left foot, over the top, right foot
    if len(q) < 5: q = o
    s = np.array([np.convolve(np.pad(q[:, n], 2, mode='edge'), np.ones(5) / 5, 'valid') for n in (0, 1)]).T; s[0], s[-1] = q[0], q[-1]
    t = 1.0; r = rdp(s, t)
    while len(r) > 84: t *= 1.2; r = rdp(s, t)
    return [(min(852, max(0, round((x - G) / w * 852))), min(852, max(0, round((y - G) / h * 852)))) for x, y in r]
def pack(L):
    s = ''
    for x, y in L: v = x * 853 + y; s += AB[v // 8100] + AB[v // 90 % 90] + AB[v % 90]
    return s
if __name__ == '__main__':
    sys.setrecursionlimit(20000); o = {f[:-5]: pack(line(os.path.join(P, f))) for f in sorted(os.listdir(P)) if f.endswith('.webp')}
    json.dump(o, open(os.path.join(ROOT, 'art', 'lines.json'), 'w'), ensure_ascii=False, separators=(',', ':'), sort_keys=True); n = [len(v) // 3 for v in o.values()]
    print(len(o), 'things,', sum(n) // len(n), 'points each,', os.path.getsize(os.path.join(ROOT, 'art', 'lines.json')), 'bytes')
