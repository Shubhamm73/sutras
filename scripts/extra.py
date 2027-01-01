"""What a post gives beyond its telling (docs/FORMAT.md, "More than the briefing"): the second turn, the floors under it, the thread, its place in a
world, the words of a verse, the year, something to try, the real thing; and on Sundays the week joined up. scripts/day3.py calls it.
A faulty piece never costs the post, the day or the recording: the writer is told to put it right, and the import takes only that piece out and
names it in made.pieces.
Standard library only.
"""
import re
from datetime import date, timedelta

import check_day as C
import voice as V

SECOND = ('next', 'disagrees', 'stops', 'home', 'person', 'found')
SECOND_SAME, SECOND_LEAST = 6, 14       # of one kind in a day, and how many of the day's posts have one
JOINED = 12                             # posts of a day that hang on an older one
TRIES, REALS = 3, 3                     # a day, at most
TUNES = ('jingle-bells', 'happy-birthday', 'twinkle', 'ode-to-joy', 'wedding-march', 'frere-jacques', 'mary-lamb')   # src/js/19-tunes.js
FLOORED, FLOORS = (2, 3), 2             # posts of a day that go deeper, and how many floors each
PARTS = ('second', 'floors', 'thread', 'world', 'words', 'when', 'try', 'real')
CARE = re.compile(r'\b(doctor|poison\w*|ambulance|helpline|112|emergency|overdose|allerg\w+)\b', re.I)
word = lambda t: re.findall(r"[^\W_]+", V.norm(t).lower())
txt = lambda x: isinstance(x, str) and bool(x.strip())


def all_text(s):
    return ' '.join(str(x) for x in [s.get('top'), *(s.get('turn') or []), s.get('line')] if x)


def tame(p, name, *texts):
    """nothing the page can't show plainly"""
    t = ' '.join(str(x) for x in texts if x)
    return [f'{name} holds a character the page can’t show plainly (straight quotes, <, >, *, a backslash)'] if re.search(r'[<>`\\"*]', t) else [f'{name} still holds a placeholder'] if C.PLACEHOLDER.search(t) else []


def as_post(p, s):
    """a second turn or a floor as a post of its own, so that it is judged like any other face"""
    return {**{k: p.get(k) for k in ('key', 'sub', 'mood')}, 'top': s.get('top'), 'turn': s.get('turn') or [], 'line': s.get('line'), 'idea': p.get('idea'), 'more': [],
            's': [*(p.get('s') or []), *(s.get('s') or [])], 'proof': s.get('proof') or [], 'verse': None, 'who': p.get('who'), 'work': p.get('work')}


def said(x):
    """every seven words in a row of a text"""
    w = word(x if isinstance(x, str) else f'{x.get("q")} {x.get("a")}')
    return [tuple(w[i:i + 7]) for i in range(len(w) - 6)]


def small_faults(p, s, n, over):
    """a small post of its own inside a post: a second turn or a floor. n: its name; over: the texts a reader has met before they come to it"""
    import day3 as D
    out = []
    if not (txt(s.get('top')) and len(s['top']) <= 150 and txt(s.get('line')) and len(s['line']) <= 115 and isinstance(s.get('turn'), list) and 1 <= len(s['turn']) <= 2 and all(map(txt, s['turn']))):
        return [f'{n} has a top (150 characters at most), a turn of 1 or 2 paragraphs and a line (115 at most), like a post']
    k = len(V.words(' '.join(s['turn'])))
    if not 20 <= k <= 95:
        out.append(f'{n}.turn is {k} words; about 35 to 70')
    if not (s.get('s') is None or isinstance(s['s'], list) and len(s['s']) <= 2 and all(isinstance(x, list) and len(x) == 2 and all(map(txt, x)) and re.match(r'^https://[^\s/]+\.[^\s/]+/\S+$', x[1]) for x in s['s'])):
        return out + [f'{n}.s is up to 2 more pages, opened for it: ["Publisher", "https://the exact page"], or leave it out']
    q = as_post(p, s)
    k = len(q['s'])
    if not (isinstance(s.get('proof'), list) and s['proof'] and all(isinstance(x, list) and len(x) == 2 and isinstance(x[0], int) and 1 <= x[0] <= k and isinstance(x[1], str) and 3 <= len(x[1].split()) <= 60 for x in s['proof'])):
        return out + [f'{n}.proof is [[page, "the page’s own words"], ...]: pages 1 to {k} are those in s and then those in {n}.s']
    out += tame(p, n, s['top'], *s['turn'], s['line'])
    out += [f'{n}: {x}' for x in V.face_faults(q) + V.all_faults(q) + D.science_faults(q) + D.figure_faults(q) + D.borrowed_faults(q)]
    same = {x for t in over if isinstance(t, (str, dict)) for x in said(t)}
    hit = next((x for x in said(all_text(s)) if x in same), None)
    if hit:
        out.append(f'{n} says the post again: “{" ".join(hit)}”')
    t = ' '.join(map(str, (p.get('tell') or {}).get('say') or []))
    if t:
        out += given_away(p, s, n, t)
    care = CARE.search(all_text(s))
    if care and not re.search(care.group(0)[:5], D.text_of({**p, 'more': []}) + ' ' + t, re.I) and not re.search(r'डॉक्टर|अस्पताल|ज़हर', t):
        out.append(f'“{care.group(0)}” is only in {"the second turn" if n == "second" else n}. What keeps somebody safe is said at once, on the face and in the telling')
    if s.get('scene') is not None:
        out += [f'{n}.{x}' for x in D.scene_faults({'scene': s['scene'], 'mood': p.get('mood')})]
    return out


def face_of(p):
    return [p.get('top'), p.get('line'), *(p.get('turn') or []), *(p.get('more') or [])]


def second_faults(p, ctx):
    s = p['second']
    if not isinstance(s, dict) or set(s) - {'kind', 'top', 'turn', 'line', 's', 'proof', 'scene'}:
        return ['second is {"kind", "top", "turn", "line", "s", "proof"}, and "scene" if it opens on another picture']
    if p.get('mood') == 'grim':
        return ['a sad story has no second: say it once and stop']
    return ([] if s.get('kind') in SECOND else [f'second.kind is one of {", ".join(SECOND)}']) + small_faults(p, s, 'second', face_of(p))


def floors_faults(p, ctx):
    F = p['floors']
    if not (isinstance(F, list) and 1 <= len(F) <= FLOORS and all(isinstance(f, dict) and not set(f) - {'ask', 'top', 'turn', 'line', 's', 'proof', 'scene'} for f in F)):
        return [f'floors is a list of {FLOORS}, each {{"ask", "top", "turn", "line", "s", "proof"}}, and "scene" if it opens on another picture']
    if p.get('mood') == 'grim':
        return ['a sad story has no floors: say it once and stop']
    out, sec = [], p.get('second') if isinstance(p.get('second'), dict) else {}
    over = [*face_of(p), sec.get('top'), *(sec.get('turn') or []), sec.get('line')]
    for i, f in enumerate(F, 1):
        if not (txt(f.get('ask')) and 8 <= len(f['ask']) <= 70) or '—' in f['ask']:
            out.append(f'floors {i}: ask is the question the reader has by now, 70 characters at most')
        else:
            out += tame(p, f'floors {i}', f['ask'])
        g = small_faults(p, f, f'floors {i}', over)
        out += g
        if not g:
            over += [f['top'], *f['turn'], f['line']]
    if len({str(f.get('ask')).lower() for f in F}) < len(F):
        out.append('two floors ask the same question')
    return out


def world_faults(p, ctx):
    import worlds as W
    h = p['world']
    if not isinstance(h, dict) or set(h) - {'in', 'sh', 'say', 'after'} or not (txt(h.get('sh')) and len(h['sh']) <= 36 and txt(h.get('say')) and 20 <= len(h['say']) <= 190):
        return ['world is {"in": which one, "sh": up to 36 characters that lead in, "say": one or two sentences (190 characters), "after": the stop it hangs under}']
    w = next((w for w in W.make()['worlds'] if w['id'] == h.get('in')), None)
    if not w:
        return [f'there is no world {h.get("in")!r}; --brief lists them']
    if p.get('mood') == 'grim':
        return ['a sad story hangs in no world']
    if not isinstance(p.get('scene'), dict):
        return ['a post that hangs in a world needs its scene: that is its picture there']
    out = tame(p, 'world', h['sh'], h['say'])
    if h.get('after') and h['after'] not in {s['k'] for s in w['stops']}:
        out.append(f'world.after {h["after"]!r} is no stop of {w["name"]}')
    miss = W.unproved(h['sh'] + ' ' + h['say'], p)
    if miss:
        out.append(f'world.say: {", ".join(miss)} is not in the post')
    return out + [f'world: {x}' for x in V.all_faults({'top': h['say'], 'turn': [], 'line': '', 'mood': p.get('mood'), 'sub': p.get('sub')})]


def given_away(p, s, n, t):
    """what the voice has already told: the names and numbers that belong to the second turn, or to a floor, alone"""
    import day3 as D
    have = V.norm(D.text_of(p)).lower()
    face = ' '.join([s['top'], *s['turn'], s['line']])
    names = {x for x in re.findall(r"(?<![.?!“] )(?<!^)\b[A-Z][a-zA-Z\u00C0-\u024F]{3,}", face) if x.lower() not in have and x.lower() not in V.SMALL and x.lower() not in D.KNOWN}
    nums = {v for _, v, _ in D._nums(V.norm(face))} - {v for _, v, _ in D._nums(have)}
    said = set(map(float, D.said_numbers(t)))
    both = [x for x in names if re.search(rf'\b{re.escape(x)}\b', t)] + [f'{v:g}' for v in nums if v in said]
    if len(both) > 1 or both and len(both) == len(names) + len(nums):
        return [f'the telling already gives {"the second turn" if n == "second" else n} away: {", ".join(sorted(both))}. The listener must find it here for the first time: tell it only here']
    return []


def thread_faults(p, ctx):
    t, L, day = p['thread'], ctx.get('links') or {}, ctx.get('date') or '9999'
    if not isinstance(t, dict) or set(t) - {'name', 'to', 'join'} or not (txt(t.get('name')) and 2 <= len(t['name']) <= 40):
        return ['thread is {"name": 40 characters at most, "to": an older post, "join": the line between them}']
    out = tame(p, 'thread', t['name'], t.get('join'))
    if bool(t.get('to')) != bool(t.get('join')):
        out.append('thread.to and thread.join go together: the older post, and the line that joins the two')
    if t.get('to'):
        o = (L.get('posts') or {}).get(t['to'])
        if not o or o['d'] >= day:
            out.append(f'thread.to {t["to"]!r} is no post of an earlier day (python3 scripts/check_day.py --brief lists them)')
        if txt(t.get('join')):
            if not 5 <= len(t['join'].split()) or len(t['join']) > 125:
                out.append('thread.join is one line of 5 words or more, 125 characters at most')
            if V.STOCK.search(t['join']) or V.SHOUT.search(t['join']) or re.search(r'\b(similar(ly)?|related|connects?|also about|another (example|story|post))\b', t['join'], re.I):
                out.append(f'thread.join only announces that two posts are alike: “{t["join"]}”. Say what one does to the other')
            if '—' in t['join']:
                out.append('thread.join holds a dash')
    return out


def words_faults(p, ctx):
    W, v = p['verse']['words'], p['verse']
    if not (isinstance(W, list) and 1 <= len(W) <= 14 and all(isinstance(x, list) and 2 <= len(x) <= 3 and all(map(txt, x)) for x in W)):
        return ['verse.words is a list of [word, meaning, what it is made of], and the last may be left out']
    lines = ' '.join(map(str, v.get('lines') or []))
    out = [f'verse.words: {x[0]} does not stand in the verse letter by letter' for x in W if x[0] not in lines][:3]
    out += [f'verse.words: {x[0]} has more than a few words under it' for x in W if len(x[1]) > 90 or len(x) > 2 and len(x[2]) > 130][:2]
    if any(re.search(r'[a-z]{4}', x[0]) for x in W) and C.DEVA.search(lines):
        out.append('verse.words gives each word in the verse’s own letters')
    return out + tame(p, 'verse.words', *(y for x in W for y in x))


def when_faults(p, ctx):
    w = p['when']
    if not (isinstance(w, dict) and set(w) <= {'y', 'at', 'what'} and isinstance(w.get('y'), int) and not isinstance(w['y'], bool) and -3000 <= w['y'] <= 2100 and txt(w.get('what')) and len(w['what']) <= 75 and len(str(w.get('at') or '')) <= 30):
        return ['when is {"y": the year as a number (before Christ: -300), "at": the place, "what": what happened there, in up to 75 characters}']
    import day3 as D
    pool = ' '.join([D.text_of(p), str((p.get('verse') or {}).get('year')), str((p.get('verse') or {}).get('years')), *(x[1] for x in p.get('proof') or []), *(x[1] for x in (p.get('second') or {}).get('proof') or []),
                     *(x[1] for x in (p.get('tell') or {}).get('proof') or []), *(u for _, u in p.get('s') or [])])
    y = abs(w['y'])
    if not re.search(rf'(?<!\d){y}(?!\d)', pool) and y not in D.said_numbers(pool) and w['y'] > 1500 and w['y'] != int((ctx.get('date') or '0')[:4]):
        return [f'the year {w["y"]} stands neither in the post nor in a proof']
    return tame(p, 'when', w['what'], w.get('at'))


def try_faults(p, ctx):
    import day3 as D
    t = p['try']
    if not isinstance(t, dict) or t.get('kind') not in ('guess', 'pick', 'taps') or not txt(t.get('ask')) or len(t['ask']) > 110:
        return ['try is {"kind": "guess", "pick" or "taps", "ask": the question, 110 characters at most, ...} (docs/FORMAT.md)']
    if p.get('mood') == 'grim':
        return ['nothing to play with on a sad story']
    out = tame(p, 'try', *(str(x) for x in [t['ask'], t.get('say'), t.get('o')] if x and not isinstance(x, list)))
    k, o = t['kind'], t.get('o')
    if k != 'pick' and not (txt(t.get('say')) and len(t['say']) <= 220):
        out.append('try.say is what they learn when they see the answer, 220 characters at most')
    if k == 'guess':
        x = [t.get(f) for f in ('min', 'max', 'a')]
        if not all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in x) or not x[0] < x[2] < x[1]:
            return out + ['a guess has min, max and a, the true number, somewhere between them']
        if not .06 <= (x[2] - x[0]) / (x[1] - x[0]) <= .94:
            out.append('the true number stands at the very end of the scale: widen it')
        pool = V.norm(' '.join([D.text_of(p), str(t.get('say')), *(q[1] for q in (p.get('proof') or []) + ((p.get('second') or {}).get('proof') or []) + (t.get('proof') or []))]))
        have = {v for _, v, _ in D._nums(pool)} | {float(v) for v in re.findall(r'(?<![\d.,])\d+(?:\.\d+)?', pool.replace(',', ''))} | set(map(float, D.said_numbers(pool)))
        face = V.norm(' '.join(map(str, [p.get('top'), *(p.get('turn') or []), p.get('line')])))
        if any(abs(v - x[2]) < 1e-9 for _, v, _ in D._nums(face)) or float(x[2]) in set(map(float, D.said_numbers(face))):
            out.append(f'the answer {x[2]} is on the face already, so there is nothing left to guess. Ask for another number of the story')
        if not any(abs(v - x[2]) < 1e-9 or v == x[2] * 100 for v in have):
            out.append(f'the true number {x[2]} stands neither in the post nor in a proof')
    elif k == 'pick':
        if not (isinstance(o, list) and 2 <= len(o) <= 4 and all(isinstance(x, list) and len(x) == 2 and all(map(txt, x)) and len(x[0]) <= 60 and len(x[1]) <= 220 for x in o)):
            out.append('a pick has o: 2 to 4 of [what they choose (60 characters), what comes of it (220)]')
    elif t.get('tune') not in TUNES or not (isinstance(o, list) and 2 <= len(o) <= 4 and all(map(txt, o)) and isinstance(t.get('a'), int) and 0 <= t['a'] < len(o)):
        out.append(f'taps has tune ({", ".join(TUNES)}), o: 2 to 4 names, and a: which one it is, counting from 0')
    return out


def real_faults(p, ctx):
    h = p['real']
    if not isinstance(h, dict):
        return ['real is a photo, and what: one plain line on what it shows']
    if p.get('ph'):
        return ['this post already opens with a real photo, so it needs no real']
    out = [x.replace('ph.', 'real.') for x in C.photo_problems({k: v for k, v in h.items() if k != 'what'})]
    if not (txt(h.get('what')) and 15 <= len(h['what']) <= 160):
        out.append('real.what says what the reader sees and why it is worth a look, 160 characters at most')
    i = C._ph_id(h.get('pg') or h.get('u'))
    if i in (ctx.get('photos') or {}):
        out.append(f'this photo already ran with {ctx["photos"][i]}')
    return out + tame(p, 'real', h.get('what'))


HOLD = {'words': lambda p: (p.get('verse') or {}).get('words') if isinstance(p.get('verse'), dict) else None}
JUDGE = {'second': second_faults, 'floors': floors_faults, 'world': world_faults, 'thread': thread_faults, 'words': words_faults, 'when': when_faults, 'try': try_faults, 'real': real_faults}


def has(p, part):
    return (HOLD['words'](p) if part == 'words' else p.get(part)) is not None


def faults(p, ctx):
    """{piece: what is wrong with it}"""
    out = {}
    for part in PARTS:
        if has(p, part):
            try:
                f = JUDGE[part](p, ctx)
            except Exception as ex:   # a piece in a shape nobody thought of is a faulty piece, never a stopped morning
                f = [f'{part} is not in the shape docs/FORMAT.md gives ({type(ex).__name__})']
            if f:
                out[part] = f
    return out


def drop(p, part):
    if part == 'words':
        p['verse'].pop('words', None)
    else:
        p.pop(part, None)


def pages(p):
    """the proofs of the second turn and the floors with their addresses, for the last look at the sources"""
    out = []
    for n, s in [('second', p.get('second')), *(('floors', f) for f in (p.get('floors') if isinstance(p.get('floors'), list) else []))]:
        if isinstance(s, dict):
            S = [*(p.get('s') or []), *(s.get('s') or [])]
            out += [(n, S[i - 1][1], q) for i, q in s.get('proof') or []]
    return out


def day_faults(d, ctx=None):
    """what the writer still owes the day as a whole; the import never asks this"""
    import day3 as D
    P, out = D.posts_of(d)[:D.N_POSTS[1]], []
    if not P:
        return out
    glad = [p for p in P if p.get('mood') != 'grim']
    sec = [p for p in P if isinstance(p.get('second'), dict)]
    if len(sec) < min(SECOND_LEAST, len(glad)):
        out.append(f'{len(sec)} posts have a second turn; at least {SECOND_LEAST}, because whoever hears the briefing finds only that new. Missing on: ' + ', '.join(p['key'] for p in glad if p not in sec))
    for k in SECOND:
        n = [p['key'] for p in sec if p['second'].get('kind') == k]
        if len(n) > SECOND_SAME:
            out.append(f'{len(n)} second turns are of the kind “{k}” ({SECOND_SAME} at most): {", ".join(n)}')
    fl = [p['key'] for p in P if p.get('floors')]
    if not FLOORED[0] <= len(fl) <= FLOORED[1] or any(len(p['floors']) < FLOORS for p in P if isinstance(p.get('floors'), list)):
        out.append(f'{len(fl)} posts have floors{": " + ", ".join(fl) if fl else ""}; {FLOORED[0]} or {FLOORED[1]}, with {FLOORS} floors each')
    w = [p['world'].get('in') for p in P if isinstance(p.get('world'), dict)]
    if len(set(w)) < len(w):
        out.append('two posts of a day hang in one world; one a day for each, so that it grows slowly')
    j = [p for p in P if isinstance(p.get('thread'), dict) and p['thread'].get('to')]
    if len(j) < JOINED:
        out.append(f'{len(j)} posts hang on an older one; at least {JOINED}. `--brief` lists the threads with their posts. Nothing on: ' + ', '.join(p['key'] for p in glad if p not in j))
    no = [p['key'] for p in P if p.get('sub') in ('shloka', 'shayari') and not (p.get('verse') or {}).get('words')]
    if no:
        out.append(f'no verse.words on {", ".join(no)}: each word of the verse, with what it means')
    for f, n in (('try', TRIES), ('real', REALS)):
        k = [p['key'] for p in P if p.get(f)]
        if len(k) > n:
            out.append(f'{len(k)} posts have {f}; {n} at most, so that it stays a treat: {", ".join(k)}')
    if not any(p.get('try') for p in P):
        out.append('nothing to try today: give one or two posts a try (docs/FORMAT.md)')
    try:
        sunday = date.fromisoformat(str(d.get('date'))).weekday() == 6
    except ValueError:
        return out
    if sunday and d.get('week') is None:
        out.append('it is Sunday: week is missing, the piece that joins up the week (docs/FORMAT.md)')
    return out


def week_faults(d, ctx):
    """Sunday's piece. A faulty one is taken out and the day goes on"""
    import day3 as D
    w = d.get('week')
    if w is None:
        return []
    try:
        day = date.fromisoformat(str(d.get('date')))
    except ValueError:
        return []
    if day.weekday() != 6:
        return ['week belongs to a Sunday']
    if not (isinstance(w, dict) and set(w) <= {'top', 'text', 'line', 'keys'} and txt(w.get('top')) and len(w['top']) <= 120 and isinstance(w.get('text'), list) and 3 <= len(w['text']) <= 6 and all(map(txt, w['text']))
            and txt(w.get('line')) and len(w['line']) <= 115 and isinstance(w.get('keys'), list) and 3 <= len(w['keys']) <= 5):
        return ['week is {"top", "text": 3 to 6 paragraphs, "line", "keys": the 3 to 5 posts it joins}']
    n, L = len(V.words(' '.join(w['text']))), (ctx.get('links') or {}).get('posts') or {}
    out = [] if 110 <= n <= 300 else [f'week.text is {n} words; about 150 to 250']
    lost = [k for k in w['keys'] if not (k in L and str(day - timedelta(days=7)) <= L[k]['d'] < str(day))]
    if lost:
        out.append(f'week.keys are posts of the last seven days; not {", ".join(map(str, lost))}')
    q = {'top': w['top'], 'turn': w['text'], 'line': w['line'], 'mood': 'calm', 'sub': 'week'}
    return out + tame(w, 'week', w['top'], *w['text'], w['line']) + [f'week: {x}' for x in V.face_faults(q) + V.all_faults(q)]
