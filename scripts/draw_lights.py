#!/usr/bin/env python3
"""Draws every post's light: the scene behind it, in the story's own colour, in layers that move as he scrolls.

Usage: python3 scripts/draw_lights.py DATE [DATE ...] [--all] [--library] [--only KEY,KEY] [--plan] [--jobs N]
  DATE        draw data/day-DATE.json; --all every published day; --library the cards of lib/timeless.json
  --plan      only say what each post would get (its thing, place, light and movement), draw nothing

A card may say what it wants in `li` (docs/DATA-SPEC.md, "The light of a post"). A card with no `li`, or one that does not
hold, gets a scene by itself: the words of its own headline choose the thing (lights/words.txt), and when no word fits, its
topic does (lights/topics.txt). Market moves become bars, and the day's first verse gets a candle. So no post is ever without a light, and drawing never stops a day from being published.

Writes data/lights/DATE.json (one line per post: colour, file, movement) and data/lights/DATE/KEY.HASH.sl, one small file
per post that holds its layers (8 to 25 KB). lights/ holds the drawn pieces and the painter; nothing in lights/ is served.
Needs numpy, scipy and pillow. No network, no key, no account, no paid service; the same words always give the same picture.
"""
import sys, os, re, json, glob, hashlib, struct, types, tempfile, shutil, time
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LD = os.path.join(ROOT, 'lights')
DATA = os.path.join(ROOT, 'data')
OUTD = os.path.join(DATA, 'lights')
KINDS = ('news', 'markets', 'world', 'lessons', 'poems', 'timeless', 'memes')

# ---------- the vocabulary: read from the painter's own files, so the checker, the picker and the painter always agree ----------
def _thing_names():
    """every name lights/things.txt can draw (read, not run, so the checker needs no picture library)"""
    out = {}
    for m in re.finditer(r"\bth\('([\w-]+)',\s*(\d+),\s*'([\w-]+)',\s*'([#\w-]+)'([^;\n]*)", open(os.path.join(LD, 'things.txt'), encoding='utf-8').read()):
        out[m[1]] = dict(h=int(m[2]), p=m[3], c=m[4], m=(re.search(r"m='(\w+)'", m[5]) or [None, 'near'])[1])
    src = open(os.path.join(LD, 'things.txt'), encoding='utf-8').read()
    for m in re.finditer(r"for n,h,c,m in \((.*?)\): th\(n,h,'(\w+)'", src, re.S):
        for t in re.finditer(r"\('([\w-]+)',(\d+),'(\w+)','(\w+)'\)", m[1]):
            out[t[1]] = dict(h=int(t[2]), p=m[2], c=t[3], m=t[4])
    return out

def _dict_keys(name):
    src = open(os.path.join(LD, 'compose.py'), encoding='utf-8').read()
    m = re.search(name + r"\s*=\s*dict\((.*?)\)\n", src, re.S)
    return dict(re.findall(r"(\w+)='(#[0-9A-Fa-f]{6})'", m[1]))

THINGS = _thing_names()
LIGHTS = _dict_keys('LIGHT')
PLACES = sorted(set(re.findall(r"name==?'(\w+)'", open(os.path.join(LD, 'compose.py'), encoding='utf-8').read())) | {'hills', 'desert'})
MOVES = ['near', 'pass', 'rise', 'fly', 'dive', 'turn', 'swing', 'open', 'build']
# three scenes that show a number or a verse (lights/special.py); bars and share carry their figures in `v`
SPECIAL = ('bars', 'share', 'candle')
SPECIAL_LOOK = dict(bars=('green', 'grow'), share=('brass', 'light up'), candle=('flame', 'burn'))
FALLS = ['rain', 'snow', 'leaves', 'dust', 'sparks', 'petals']

def _table(f):
    o = {}
    for ln in open(os.path.join(LD, f), encoding='utf-8'):
        ln = ln.strip()
        if ln and not ln.startswith('#'):
            k, v = ln.split(':', 1)
            o[k.strip()] = v
    return o

WORDS = {k: [w.strip().lower() for w in v.split('|') if w.strip()] for k, v in _table('words.txt').items()}
TOPICS = {k: v.split() for k, v in _table('topics.txt').items()}
_RX = {k: re.compile(r'(?<![\w-])(' + '|'.join(sorted((re.escape(w[:-1]) + r'[\w’\']*' if w.endswith('*') else re.escape(w) for w in v), key=len, reverse=True)) + r')(?![\w-])', re.I)
       for k, v in WORDS.items()}
# a grim story keeps the same frame but never a playful thing: only quiet ones, in slow grey light
QUIET = set('lantern bare-tree birds sailboat rowboat steamer ship palm house village temple gate ruins factory lighthouse pylon crane radio-mast '
            'fence brick-wall chair door tree reeds iceberg wave volcano pines umbrella queue family walker sitter person hospital mri parliament '
            'plane train bus skyline globe hourglass bell candle diya podium microscope'.split())
GRIM_BACK = ['lantern', 'bare-tree', 'birds', 'rowboat', 'lighthouse', 'reeds', 'chair']
# other places a thing may stand in, so the same thing never makes the same picture twice in a few days
ALT = dict(table=['table', 'stage', 'room'], hall=['hall', 'street', 'stage'], street=['street', 'city', 'hall'], hills=['hills', 'field', 'desert'], field=['field', 'hills', 'forest'],
           city=['city', 'hills', 'night'], desert=['desert', 'hills'], room=['room', 'hall'], stage=['stage', 'hall'], night=['night', 'hills'], forest=['forest', 'field'])
# a light may only change within its own family, so the colour still belongs to the thing (a wave is never green)
FAMILY = [['sun', 'dusk', 'lamp', 'dawn', 'ember', 'gold', 'copper', 'brass', 'brick', 'flame', 'red'], ['sea', 'river', 'ice', 'moon', 'steel', 'rain'],
          ['leaf', 'moss', 'glass', 'green'], ['rose', 'plum', 'violet'], ['paper', 'lamp', 'brass'], ['grey', 'moon', 'steel']]


def hue(h):
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    mx, mn = max(r, g, b), min(r, g, b)
    if mx - mn < .06:
        return None
    d = mx - mn
    x = ((g - b) / d) % 6 if mx == r else (b - r) / d + 2 if mx == g else (r - g) / d + 4
    return x * 60


def hexof(c):
    return LIGHTS.get(c, c if re.fullmatch(r'#[0-9A-Fa-f]{6}', str(c)) else LIGHTS['dusk'])


def apart(a, b):
    x, y = hue(hexof(a)), hue(hexof(b))
    if x is None or y is None:
        return (x is None) != (y is None)
    d = abs(x - y) % 360
    return min(d, 360 - d) >= 25


def tone(c):
    return 'grim' if c.get('tone') == 'grim' else c.get('tone') or ''


def cards(d):
    """(kind, key, card) for every post of a day, the Today run first, so neighbours in the feed are neighbours here"""
    A = [(k, c.get('key') or f'{k}-{i}', c) for k in KINDS for i, c in enumerate(d.get(k) or []) if isinstance(c, dict)]
    A += [('wow', f'wow-{i}', w) for i, w in enumerate(d.get('wow') or [])]
    order = {str(k).replace('wow:', 'wow-'): i for i, k in enumerate(d.get('today') or [])}
    return sorted(A, key=lambda x: order.get(x[1], 99))


def li_problems(li, grim=False):
    """what is wrong with a card's own `li` (used by scripts/check_day.py and by the picker)"""
    if not isinstance(li, dict):
        return ['li is not an object']
    o = [f'li has an unknown field {k!r}' for k in li if k not in ('t', 'p', 'c', 'm', 'n', 'v', 'why')]
    if li.get('t') in SPECIAL:
        v = li.get('v')
        ok = isinstance(v, list) and all(isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and 0 < len(x[0]) <= 18 and isinstance(x[1], (int, float)) and not isinstance(x[1], bool) for x in v)
        if li['t'] == 'bars' and not (ok and 2 <= len(v) <= 5 and all(0 < abs(x[1]) < 100 for x in v)):
            o.append('bars needs v: 2 to 5 pairs [short name, move in %], no zero')
        if li['t'] == 'share' and not (ok and len(v) in (1, 2) and 1 <= v[0][1] <= 99):
            o.append('share needs v: [[what the lit coins are, how many of 100]], and may add [what the rest is, the rest]')
        o += [f'li.{k} does nothing with {li["t"]}' for k in ('p', 'm', 'n') if k in li]
        if grim:
            o.append('a grim story gets a quiet thing, not ' + li['t'])
        if 'c' in li and li['c'] not in LIGHTS:
            o.append(f"li.c {li['c']!r} is not a light: {', '.join(LIGHTS)}")
        return o
    if 'v' in li:
        o.append('li.v is only for bars and share')
    if li.get('t') not in THINGS:
        o.append(f"li.t {li.get('t')!r} is not a thing we can draw (python3 scripts/draw_lights.py --things)")
    for k, L, nm in (('p', PLACES, 'place'), ('m', MOVES, 'movement'), ('n', FALLS, 'weather')):
        if k in li and li[k] not in L:
            o.append(f'li.{k} {li[k]!r} is not a {nm}: {", ".join(L)}')
    if 'c' in li and li['c'] not in LIGHTS:
        o.append(f"li.c {li['c']!r} is not a light: {', '.join(LIGHTS)}")
    if grim and not o:
        if li.get('t') not in QUIET:
            o.append(f"li.t {li.get('t')!r} is not quiet enough for a grim story: {', '.join(sorted(QUIET & set(THINGS)))}")
        if li.get('c', 'grey') not in ('grey', 'rain', 'moon'):
            o.append('a grim story stands in grey, rain or moon light')
        if li.get('m', 'near') != 'near':
            o.append('nothing races past in a grim story: leave li.m out')
    return o


def moves(c):
    """the % moves a markets post shows, as bars: those its headline names first; [] when there are not at least two"""
    v = c.get('v') if isinstance(c.get('v'), dict) else {}
    L = []
    if v.get('k') == 'snapshot':
        L = [(str(t.get('l')), t.get('c')) for t in v.get('tiles') or []]
        T = str(c.get('t') or '').lower()
        L.sort(key=lambda x: x[0].split()[0].lower() not in T)
        L = L[:4]
    elif v.get('k') == 'dbars' and v.get('unit') == '%':
        L = [(str(t.get('l')), t.get('v')) for t in v.get('items') or []][:5]
    elif v.get('k') == 'hbars' and v.get('items') and all(re.match(r'^[+−-]\d+(\.\d+)?%$', str(t.get('s') or '')) for t in v['items']):
        L = [(str(t.get('l')), (-1 if str(t['s'])[0] != '+' else 1) * abs(t.get('v') or 0)) for t in v['items']][:5]
    L = [[n[:18].strip(), round(float(x), 2)] for n, x in L if isinstance(x, (int, float)) and 0 < abs(x) < 100]
    return L if len(L) > 1 else []


def words_for(kind, c):
    f = lambda *k: ' . '.join(str(c.get(x) or '') for x in k).replace('*', '')
    b = str(c.get('b') or c.get('why') or '').replace('*', '')
    return [(6, f('idea', 'sh')), (5, f('t')), (2, f('hook', 'stl', 'see')), (1.2, b[:260])]


def match(kind, c):
    S = {}
    for w, txt in words_for(kind, c):
        for t, rx in _RX.items():
            if t in THINGS:
                m = rx.search(txt)
                if m:
                    # a longer match and one that comes early say more about the story
                    S[t] = S.get(t, 0) + w * (1 + min(len(m[0]), 14) / 28) * (1 - .25 * m.start() / max(1, len(txt)))
    return sorted(S.items(), key=lambda x: -x[1])


def recent(date, n=10):
    """thing -> how many days ago it was last used, from the indexes of earlier days"""
    o = {}
    fs = [f for f in sorted(glob.glob(os.path.join(OUTD, '20*.json'))) if os.path.basename(f)[:10] < date][-n:]
    for i, f in enumerate(reversed(fs)):
        for e in json.load(open(f, encoding='utf-8'))['c'].values():
            t = e.get('t')
            if t:
                o.setdefault(t, (i + 1, e.get('p'), e.get('k')))
    return o


def plan(d, date, past=None):
    """what every post of a day gets: key -> {t, p, c, m, n, how}"""
    past = recent(date) if past is None else past
    used, out, prev = {}, {}, None
    A = cards(d)
    M = {k: match(kd, c) for kd, k, c in A}
    own = {k: c['li'] for kd, k, c in A if c.get('li') and not li_problems(c['li'], tone(c) == 'grim')}
    for k, li in own.items():
        used[li['t']] = k
    verse = next((k for kd, k, c in A if kd == 'poems' and k not in own and tone(c) != 'grim'), None)
    for kd, k, c in A:
        sd = int(hashlib.md5((date + k).encode()).hexdigest()[:8], 16)
        grim = tone(c) == 'grim'
        fig = moves(c) if kd == 'markets' and not grim else []
        if k in own:
            sp = dict(own[k], how='own')
        elif fig:
            sp = dict(t='bars', v=fig, how='figure')
        elif k == verse and not any(s >= 7 for _, s in M[k][:1]):
            sp = dict(t='candle', how='verse')
        else:
            t = how = None
            for x, s in M[k]:
                if s < 4.5 or x in used or grim and x not in QUIET or past.get(x, (9,))[0] < 3 and s < 7:
                    continue
                t, how = x, 'word'
                break
            if not t:
                tp = c.get('tp') or {'memes': 'meme', 'wow': 'wow'}.get(kd, 'news')
                L = GRIM_BACK if grim else [x for x in TOPICS.get(tp, TOPICS['news']) if x in THINGS]
                rest = [x for x in ('signpost hourglass door stairs lantern key kite balloon sailboat bell').split() if x in THINGS]
                free = [x for x in L if x not in used] or [x for x in rest if x not in used] or L
                # the one least lately used, then by the post's own number, so days differ
                t = sorted(free, key=lambda x: (-past.get(x, (99,))[0], (sd ^ hash_(x)) % 97))[0]
                how = 'topic'
                if M[k] and M[k][0][1] >= 2 and M[k][0][0] not in used and (not grim or M[k][0][0] in QUIET):
                    t, how = M[k][0][0], 'hint'
            sp = dict(t=t, how=how)
        if sp['t'] in SPECIAL:
            sp['p'] = 'still'
            sp.setdefault('c', SPECIAL_LOOK[sp['t']][0])
            prev = sp['c']
            out[k] = sp
            continue
        th = THINGS[sp['t']]
        used[sp['t']] = k
        if 'p' not in sp:
            alt = ALT.get(th['p'], [th['p']])
            was = past.get(sp['t'])
            sp['p'] = th['p'] if not was else next((x for x in alt if x != was[1]), th['p'])
        if grim:
            sp['c'] = sp.get('c', 'grey')
            sp['m'] = 'near'
        if 'c' not in sp:
            fam = next((f for f in FAMILY if th['c'] in f), [])
            i0 = fam.index(th['c']) if fam else 0
            ch = [th['c']] + [fam[(i0 + 1 + i) % len(fam)] for i in range(len(fam) - 1)]
            was = past.get(sp['t'])
            sp['c'] = next((x for x in ch if (prev is None or apart(x, prev)) and not (was and hexof(x) == was[2])), th['c'])
        prev = sp['c']
        out[k] = sp
    return out


def hash_(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:6], 16)


# ---------- painting ----------
C = None


def painter():
    global C
    if C:
        return C
    sys.path.insert(0, LD)
    sys.modules.setdefault('cairosvg', types.ModuleType('cairosvg'))      # the painter's own sketch tool, never needed here
    import numpy as np
    from PIL import Image
    import compose
    J = json.load(open(os.path.join(LD, 'pieces.json')))
    mem = {}

    def piece(n):
        if n not in mem:
            mem[n] = (np.asarray(Image.open(os.path.join(LD, 'p', n + '.webp')).convert('RGBA')).astype(float) / 255, J[n])
        return mem[n]
    compose.piece = piece
    C = compose
    return C


def pack(sc, tmp):
    """one file for one post: a length, the list of layers, then the pictures one after another"""
    L, blob = [], b''
    for q in sc['l']:
        b = open(os.path.join(tmp, q['f']), 'rb').read()
        e = {k: v for k, v in q.items() if k != 'f'}
        e['b'] = [round(float(x), 1) for x in q['b']]
        e['o'] = [len(blob), len(b)]
        L.append(e)
        blob += b
    head = json.dumps(dict(v=1, c=sc['c'], w=sc.get('w', 412), h=sc.get('h', 300), l=L), separators=(',', ':'), default=float).encode()
    return struct.pack('<I', len(head)) + head + blob


def paint(job):
    date, key, sp = job
    tmp = tempfile.mkdtemp(prefix='sl-') + '/'
    try:
        P = painter()
        P.OUT = tmp
        if sp['t'] in SPECIAL:
            import special
            sc = special.special('s', sp)
        else:
            sc = P.scene('s', {k: v for k, v in sp.items() if k in ('t', 'p', 'c', 'm', 'n')}, date + key)
        return key, sc['c'], pack(sc, tmp), ''
    except Exception as ex:
        return key, hexof(sp.get('c')), None, f'{type(ex).__name__}: {ex}'
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def draw(name, d, jobs=4, only=None, date=None):
    """draws one day (or the library) and writes its index; returns (posts, drawn, notes)"""
    date = date or name
    pl = plan(d, date)
    A = [(k, c) for _, k, c in cards(d)]
    od = os.path.join(OUTD, name)
    ip = od + '.json'
    old = json.load(open(ip, encoding='utf-8'))['c'] if only and os.path.exists(ip) else {}
    os.makedirs(od, exist_ok=True)
    idx, notes, n = dict(old), [], 0
    J = [(name, k, pl[k]) for k, c in A if not only or k in only]
    with ProcessPoolExecutor(jobs) as ex:
        for key, col, blob, note in ex.map(paint, J, chunksize=2):
            sp = pl[key]
            e = dict(k=col, t=sp['t'], p=sp['p'], m=sp.get('m') or (THINGS.get(sp['t']) or {'m': 'still'})['m'], how=sp['how'])
            if sp['t'] in SPECIAL and sp.get('v'):
                e['v'] = sp['v']
            if blob:
                e['f'] = f"{re.sub(r'[^a-z0-9-]', '-', key.lower())[:60]}.{hashlib.md5(blob).hexdigest()[:6]}.sl"
                for f in glob.glob(os.path.join(glob.escape(od), glob.escape(e['f'].rsplit('.', 2)[0]) + '.*.sl')):
                    os.remove(f)
                with open(os.path.join(od, e['f']), 'wb') as f:
                    f.write(blob)
                n += 1
            if note:
                notes.append(f'{key}: {note}')
            idx[key] = e
    keep = {e.get('f') for e in idx.values()}
    for f in os.listdir(od):
        if f not in keep:
            os.remove(os.path.join(od, f))
    with open(ip + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(dict(v=1, d=name, c=idx), f, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    os.replace(ip + '.tmp', ip)
    return len(J), n, notes


def main(argv):
    if '--things' in argv:
        for n in sorted(THINGS):
            print(f"{n}: {THINGS[n]['p']}, {THINGS[n]['c']}, {THINGS[n]['m']}")
        print('scenes with a figure or a verse:', *SPECIAL)
        print('places:', *PLACES, '\nlights:', *LIGHTS, '\nmovements:', *MOVES, '\nweather:', *FALLS)
        return 0
    opt = lambda k, x=None: argv[argv.index(k) + 1] if k in argv else x
    days = [a for a in argv if re.fullmatch(r'\d{4}-\d\d-\d\d', a)]
    if '--all' in argv:
        days = [os.path.basename(f)[4:14] for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json')))]
    src = [(x, json.load(open(os.path.join(DATA, f'day-{x}.json'), encoding='utf-8'))) for x in days]
    if '--library' in argv:
        src.append(('library', dict(timeless=json.load(open(os.path.join(ROOT, 'lib', 'timeless.json'), encoding='utf-8'))['cards'])))
    if not src:
        print(__doc__)
        return 2
    only = set(opt('--only', '').split(',')) - {''}
    bad = 0
    for name, d in src:
        if '--plan' in argv:
            pl = plan(d, name)
            for (kd, k, c) in cards(d):
                sp = pl[k]
                print(f"{name} {sp['how']:5} {sp['t']:14} {sp['p']:7} {sp['c']:7} | {c.get('t', '')[:80]}")
            continue
        t0 = time.time()
        a, b, notes = draw(name, d, int(opt('--jobs', os.cpu_count() or 2)), only)
        sz = sum(os.path.getsize(f) for f in glob.glob(os.path.join(OUTD, name, '*.sl')))
        print(f'{name}: {b} of {a} posts drawn in {time.time() - t0:.0f} s, {sz / 1024:.0f} KB' + (''.join('\n  ' + x for x in notes) if notes else ''))
        bad += a - b
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
