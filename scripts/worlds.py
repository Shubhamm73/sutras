#!/usr/bin/env python3
"""The worlds of the app. lib/worlds.json holds them as they were made by hand; a day's post that belongs in one says so itself (`world`, docs/FORMAT.md)
and is hung at its place. data/worlds.json is the two together, which the app reads (src/js/43-worlds.js). It is made again with every day, never by hand.

  python3 scripts/worlds.py             write it (scripts/make_links.py does this too)
  python3 scripts/worlds.py --check     is it up to date, and every world whole: every stop a post we have, on its day; four to twelve stops; never two of a kind
                                        side by side, but in a world of one kind (`one`); no sad post; every figure in a stop's words stands in its post; its picture is one the app can draw
A stop: k the post, d its day, art its picture (the names in WAYS, or "scene": the post's own, in `s`), sh the few words that lead in, t and b its own short
telling, n a date shown on what can change. `also`: posts that belong here and have no stop now; the world still lies under them."""
import glob, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
HAND, OUT = os.path.join(R, 'lib', 'worlds.json'), os.path.join(R, 'data', 'worlds.json')
MOST = 12
load = lambda p: json.load(open(os.path.join(R, p), encoding='utf-8'))
WORDS = dict(zip('two three four five six seven eight nine ten eleven twelve fifteen eighteen'.split(), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18]))
kind = lambda p: p.get('corner') or p.get('sub')


def figures(s):
    return {re.sub(r'[,\s]', '', x) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', s)}


def unproved(words, p):
    """the figures in a stop's words that don't stand in its post"""
    body = json.dumps({f: v for f, v in p.items() if f != 'world'}, ensure_ascii=False)
    have = figures(body) | {str(round(float(x))) for x in figures(body)} | {str(v) for k, v in WORDS.items() if re.search(rf'\b{k}\b', body, re.I)}
    return [x for x in figures(words) if x not in have]


def posts(extra=None):
    """{day: {key: post}} of every day in format 3"""
    D = {}
    for f in sorted(glob.glob(os.path.join(R, 'data', 'day-????-??-??.json'))):
        try:
            d = json.load(open(f, encoding='utf-8'))
        except ValueError:
            continue
        if d.get('fmt') == 3:
            D[d['date']] = d
    if extra:
        D[extra['date']] = extra
    return {ds: {p['key']: p for p in D[ds].get('posts') or [] if p.get('key')} for ds in sorted(D)}


def hang(st, s, K, one=False):
    """put a stop after the one it names, or as near to it as it can hang without two of a kind side by side (in a world of one kind, `one`, anywhere); False when there is no such place"""
    at = next((i + 1 for i, x in enumerate(st) if x['k'] == s.pop('after', None)), len(st))
    for i in sorted(range(1, len(st) + 1), key=lambda i: (abs(i - at), -i)):
        if one or all(K.get(x['k']) != K[s['k']] for x in st[i - 1:i + 1]):
            st.insert(i, s)
            return True
    return False


def make(extra=None):
    D = posts(extra)
    K = {k: kind(p) for d in D.values() for k, p in d.items()}
    out = []
    for w in load('lib/worlds.json')['worlds']:
        st, also = [dict(s) for s in w['stops']], list(w.get('also') or [])
        here = {s['k'] for s in st}
        new = []
        for ds, d in D.items():
            for k, p in d.items():
                h = p.get('world')
                if isinstance(h, dict) and h.get('in') == w['id'] and k not in here and p.get('mood') != 'grim' and isinstance(p.get('scene'), dict):
                    new.append({'k': k, 'd': ds, 'art': 'scene', 'sh': h['sh'], 't': p['top'], 'b': h['say'], 's': {f: p['scene'][f] for f in ('a', 'b', 'light', 'light2') if p['scene'].get(f)}, 'after': h.get('after')})
        room = max(0, MOST - len(st))
        also += [s['k'] for s in new[:-room or None]] if len(new) > room else []
        for s in new[-room:] if room else []:
            if not hang(st, s, K, w.get('one')):
                also.append(s['k'])
        out.append({**{f: v for f, v in w.items() if f not in ('stops', 'also')}, **({'also': also} if also else {}), 'stops': st})
    return {'v': 1, 'worlds': out}


text = lambda j: json.dumps(j, ensure_ascii=False, separators=(',', ':')) + '\n'


def write(extra=None):
    t = text(make(extra))
    if not os.path.exists(OUT) or open(OUT, encoding='utf-8').read() != t:
        open(OUT, 'w', encoding='utf-8').write(t)


def faults():
    out, js = [], open(os.path.join(R, 'src/js/43-worlds.js'), encoding='utf-8').read()
    if not os.path.exists(OUT) or open(OUT, encoding='utf-8').read() != text(make()):
        out.append('data/worlds.json is out of date: python3 scripts/worlds.py')
    D = posts()
    for w in make()['worlds']:
        n, st = w['id'], w['stops']
        if f'{n}=' not in js and f'const {n}' not in js:
            out.append(f'{n}: the app has no way to draw it')
        if not 4 <= len(st) <= MOST:
            out.append(f'{n}: {len(st)} stops; four to twelve')
        for k in w.get('also') or []:
            if not any(k in d for d in D.values()):
                out.append(f'{n}: {k} in `also` is no post')
        subs = []
        for s in st:
            p = D.get(s['d'], {}).get(s['k'])
            if not p:
                out.append(f"{n}: {s['k']} is not in the day {s['d']}")
                continue
            if p.get('mood') == 'grim':
                out.append(f"{n}: {s['k']} is a sad story")
            if s['art'] != 'scene' and not re.search(r'\b' + re.escape(s['art']) + r'\b[:(]', js):
                out.append(f"{n}: no picture called {s['art']}")
            miss = unproved(' '.join([s['sh'], s['t'], s['b']]), p)
            if miss:
                out.append(f"{n}: {s['k']}: {', '.join(miss)} is not in the post")
            subs.append((s['k'], kind(p)))
        for a, b in zip(subs, subs[1:]):
            if a[1] == b[1] and not w.get('one'):
                out.append(f'{n}: {a[0]} and {b[0]} are of one kind, side by side')
    return out


if __name__ == '__main__':
    if '--check' not in sys.argv:
        write()
    F = faults()
    print('\n'.join(F) or 'every world is whole')
    sys.exit(1 if F else 0)
