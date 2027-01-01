#!/usr/bin/env python3
"""How the posts are joined: writes data/links.json, which the app reads for the threads, the years, the words met before and the stories that
moved on (src/js/36-more.js). It is made whole each time from the day files and lib/links-old.json (the posts of 24 to 31 December 2026, which
were made before the writer joined them), so it can always be made again and nobody edits it by hand.
  python3 scripts/make_links.py            write it (scripts/import_day.py does this for every day)
  python3 scripts/make_links.py --check    say whether it is up to date
Keys: names {thread id: name}; posts {key: i its place in the day's thread of lessons, d day, t thread id, to the older post it is joined to, join the line, top, a thing, l light, w [year, place, what]};
next {key: {k, d, t}} the newer post of a story; words {key: words} of the first verses; met {word: [[key, day, where]]}."""
import glob, json, os, re, sys, unicodedata
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, OLD = os.path.join(ROOT, 'data', 'links.json'), os.path.join(ROOT, 'lib', 'links-old.json')


def slug(name):
    t = unicodedata.normalize('NFKD', name.lower()).replace('’', '').replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', t.encode('ascii', 'ignore').decode()).strip('-')[:48] or 'thread'


def plain(w):
    """the same word in two verses, whatever stands at its end (plainW in 36-more.js)"""
    w = re.sub(r'[।॥,.;:!?’\'“”"|]', '', unicodedata.normalize('NFC', w))
    return re.sub(r'[ःंम्]+$', '', w).strip()


def days(root=ROOT):
    for f in sorted(glob.glob(os.path.join(root, 'data', 'day-????-??-??.json'))):
        try:
            d = json.load(open(f, encoding='utf-8'))
        except ValueError:
            continue
        if d.get('fmt') == 3:
            yield d


def make(extra=None):
    old = json.load(open(OLD, encoding='utf-8')) if os.path.exists(OLD) else {}
    names, by = dict(old.get('names') or {}), {}
    for i, n in names.items():
        by[n.strip().lower()] = i
    posts, nxt, met, words = {}, {}, {}, dict(old.get('words') or {})
    D = {d['date']: d for d in days()}
    if extra:
        D[extra['date']] = extra
    for date in sorted(D):
        for p in D[date].get('posts') or []:
            k = p.get('key')
            if not k or not p.get('top'):
                continue
            o, s = (old.get('posts') or {}).get(k) or {}, p.get('scene') if isinstance(p.get('scene'), dict) else {}
            e = {'d': date, 'top': p['top'], 'sub': p.get('sub', '')}
            if s.get('b' if p.get('ph') else 'a'):
                e['a'] = s['b' if p.get('ph') else 'a']
            if s.get('light'):
                e['l'] = s['light']
            th = p.get('thread') if isinstance(p.get('thread'), dict) else None
            pa = D[date].get('path') if p.get('sub') == 'lesson' else None
            if isinstance(pa, dict) and pa.get('name'):   # a lesson hangs on its day's thread, by the question that led to it
                i = 'path-' + date
                names[i] = pa['name']
                e['t'], th = i, {}
                L = [q for q in D[date]['posts'] if q.get('sub') == 'lesson']
                j = [q['key'] for q in L].index(k)
                e['i'] = j
                if j:
                    e['to'], e['join'] = L[j - 1]['key'], str(L[j - 1].get('ask') or '')
            if 'i' in e:
                pass
            elif th and str(th.get('name') or '').strip():
                n, o_ = th['name'].strip(), posts.get(th.get('to')) if th.get('join') else None
                i = o_.get('t') if o_ and o_.get('t') else by.get(n.lower())   # a post joined to an older one hangs on that one's thread
                if not i:
                    i = slug(n)
                    while i in names:
                        i += '-2'
                    names[i] = n; by[n.lower()] = i
                e['t'] = i
                if o_ and not o_.get('t'):
                    o_['t'] = i
                if th.get('to') in posts and th.get('join'):
                    e['to'], e['join'] = th['to'], th['join'].strip()
            else:
                for q in ('t', 'to', 'join'):
                    if o.get(q):
                        e[q] = o[q]
            w = p.get('when') if isinstance(p.get('when'), dict) else None
            if w and isinstance(w.get('y'), int) and w.get('what'):
                e['w'] = [w['y'], str(w.get('at') or ''), w['what']]
            elif o.get('w'):
                e['w'] = o['w']
            posts[k] = e
            a = p.get('after')
            if a and a != k and p.get('new'):
                nxt[a] = {'k': k, 'd': date, 't': p['new']}
            v = p.get('verse') if isinstance(p.get('verse'), dict) else None
            if v:
                at = ' '.join(x for x in (str(v.get('by') or ''), str(v.get('at') or '')) if x).strip()
                for r in v.get('words') or words.get(k) or []:
                    if isinstance(r, list) and r and len(plain(str(r[0]))) > 1:
                        met.setdefault(plain(str(r[0])), []).append([k, date, at])
    # a thread's posts in order of day; a post joined to one that left the day is joined to nothing
    for e in posts.values():
        if e.get('to') and e['to'] not in posts:
            e.pop('to'); e.pop('join', None)
    met = {w: r[-4:] for w, r in met.items() if len({x[0] for x in r}) > 1}
    used = {e['t'] for e in posts.values() if e.get('t')}
    return {'names': {i: n for i, n in names.items() if i in used}, 'posts': posts, 'next': nxt,
            'words': {k: w for k, w in words.items() if k in posts}, 'met': met}


def text(j):
    out = ['{']
    for n, (a, v) in enumerate(j.items()):
        rows = ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(x, ensure_ascii=False, separators=(',', ':')) for k, x in v.items())
        out.append(json.dumps(a) + ':{' + ('\n' + rows + '\n' if rows else '') + '}' + (',' if n < len(j) - 1 else ''))
    return '\n'.join(out) + '\n}\n'


def write(extra=None):
    t = text(make(extra))
    if not os.path.exists(OUT) or open(OUT, encoding='utf-8').read() != t:
        open(OUT, 'w', encoding='utf-8').write(t)
    try:
        import worlds   # the posts that hang in a world (data/worlds.json)
        worlds.write(extra)
    except Exception as ex:   # the worlds of yesterday stay: nothing here keeps a day back
        print(f'::warning title=The worlds stayed as they were::{type(ex).__name__}: {ex}')
    return t


if __name__ == '__main__':
    if '--check' in sys.argv:
        ok = os.path.exists(OUT) and open(OUT, encoding='utf-8').read() == text(make())
        print('data/links.json is up to date' if ok else 'data/links.json is out of date: run python3 scripts/make_links.py')
        sys.exit(0 if ok else 1)
    j = json.loads(write())
    print(f"data/links.json: {len(j['posts'])} posts, {len(j['names'])} threads, {sum('w' in p for p in j['posts'].values())} with a year, {len(j['met'])} words met twice")
