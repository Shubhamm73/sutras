#!/usr/bin/env python3
"""The worlds of the app (data/worlds.json, src/js/43-worlds.js): is every one whole?

  python3 scripts/worlds.py --check     every stop is a post we have, on its day; four to twelve stops; never more than three of a kind in a row; no sad post; every figure in a
                                        stop's words stands in its post; its picture is one the app can draw
A stop: k the post, d its day, art its picture (the names in WAYS), sh the few words that lead in, t and b its own short telling, n a date shown on what can change."""
import json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
load = lambda p: json.load(open(os.path.join(R, p), encoding='utf-8'))
WORDS = dict(zip('two three four five six seven eight nine ten eleven twelve fifteen eighteen'.split(), [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18]))


def figures(s):
    return {re.sub(r'[,\s]', '', x) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', s)}


def faults():
    out, js = [], open(os.path.join(R, 'src/js/43-worlds.js'), encoding='utf-8').read()
    days, W = {}, load('data/worlds.json')['worlds']
    for w in W:
        n, st = w['id'], w['stops']
        if f'{n}=' not in js and f'const {n}' not in js:
            out.append(f'{n}: the app has no way to draw it')
        if not 4 <= len(st) <= 12:
            out.append(f'{n}: {len(st)} stops; four to twelve')
        subs = []
        for s in st:
            d = days.setdefault(s['d'], None) or {p['key']: p for p in load(f"data/day-{s['d']}.json")['posts']}
            days[s['d']] = d
            p = d.get(s['k'])
            if not p:
                out.append(f"{n}: {s['k']} is not in the day {s['d']}")
                continue
            if p.get('mood') == 'grim':
                out.append(f"{n}: {s['k']} is a sad story")
            if not re.search(r'\b' + re.escape(s['art']) + r'\b[:(]', js):
                out.append(f"{n}: no picture called {s['art']}")
            body = json.dumps(p, ensure_ascii=False)
            have = figures(body) | {str(round(float(x))) for x in figures(body)} | {str(v) for k, v in WORDS.items() if re.search(rf'\b{k}\b', body, re.I)}
            miss = [x for x in figures(' '.join([s['sh'], s['t'], s['b']])) if x not in have]
            if miss:
                out.append(f"{n}: {s['k']}: {', '.join(miss)} is not in the post")
            subs.append((s['k'], p.get('sub')))
        run = 1
        for a, b in zip(subs, subs[1:]):
            run = run + 1 if a[1] == b[1] else 1
            if run > 3:
                out.append(f'{n}: {run} stops of one kind in a row, up to {b[0]}')
    return out


if __name__ == '__main__':
    F = faults()
    print('\n'.join(F) or 'every world is whole')
    sys.exit(1 if F else 0)
