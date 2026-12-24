"""The checker for a day in format 3: 20 short posts, each an ordinary thing turned over (docs/FORMAT.md).
scripts/check_day.py calls it by itself for a file whose "fmt" is 3; days before that keep the old rules.

What it can see: that a post is whole, that its figures and quotes are on its source pages (--live), that nothing was
told before, that a photo or a verse may be used, that the day has its mix, and that the writing passes the tripwires in
scripts/voice.py. What it can't see: whether the underside is true, new to the reader and worth telling. That is the
writer's second read (DAILY-EDITION.md, step 5).

Faults belong to one post (`post[key]`) or to the day. The writer fixes both. The publishing workflow leaves out a post
that still fails and publishes the rest, as long as MIN_LIVE posts are left (import_day.py), so one bad post never costs
a morning.
Standard library only.
"""
import glob, html, json, os, re, sys
from datetime import date, datetime, timedelta, timezone

import check_day as C
import voice as V

RULES = '3.0'               # goes up with every change to the writing rules or this file; written into the day as `made`
SUBS = ('people', 'power', 'ai', 'science', 'cricket', 'thinkers', 'shayari', 'news')
MADE = {'people': 3, 'power': 3, 'ai': 2, 'science': 3, 'cricket': 2, 'thinkers': 2, 'shayari': 2, 'news': 3}   # the usual 20
SHOWN = {'people': 2, 'power': 2, 'ai': 1, 'science': 2, 'cricket': 1, 'thinkers': 1, 'shayari': 1, 'news': 2}  # the first 12
LEAST = {'people': 2, 'power': 2, 'ai': 1, 'science': 2, 'cricket': 1, 'thinkers': 1, 'shayari': 1, 'news': 1}
MOODS = ('light', 'warm', 'calm', 'tense', 'grim')
FIELDS = {'key', 'sub', 'side', 'idea', 'mood', 'top', 'turn', 'line', 'more', 'say', 's', 'proof', 'ph', 'scene', 'after', 'new',
          'kept', 'verse', 'who', 'work'}
DAY_FIELDS = {'fmt', 'date', 'updated', 'posts', 'tomorrow', 'hello', 'bye', 'mkt', 'made', 'cut', 'read'}
N_POSTS, MIN_LIVE = (18, 20), 14
SAY_POST, SAY_POEM = 50, 62   # spoken words: a poem has more, because its verse is read out whole
OPENED = {}                  # what the last look at the sources could open: {'ok': n, 'of': n}
FLIPS, YOU_OPEN, SAME_OPEN, ASK_OPEN, NO_TURNS, STUDIES = 3, 6, 3, 2, 7, 7
SAY_DAY = (560, 900)        # spoken words in the whole day: about 4 to 6 minutes and what a morning's recording costs today
KEY = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
FIG = re.compile(r'(?<![\w.])[₹$€£]?\d[\d,]*(?:\.\d+)?%?')
IST = timezone(timedelta(hours=5, minutes=30))
WEAK = {'way', 'people', 'person', 'life', 'story', 'real', 'big', 'small', 'old', 'day', 'year', 'time', 'world', 'work', 'man', 'men',
        'woman', 'women', 'india', 'indian', 'us', 'more', 'less', 'better', 'like', 'about', 'every', 'good', 'bad', 'one', 'first'}


# ---------- what already ran ----------
def past(before):
    """every post, lesson, poem and story before a day, newest last: {k, tp, t, i, d, kind}"""
    return [e for e in C.history_entries(before=before) if e.get('k')]


def shelf():
    """ideas that are taken without having run: the gold posts, the reserve, the old library and the starter lessons"""
    out = []
    for f, n in (('docs/gold.json', 'the gold posts'), ('lib/reserve.json', 'the reserve'), ('lib/timeless.json', 'the library')):
        p = os.path.join(C.ROOT, f)
        if os.path.exists(p):
            j = json.load(open(p, encoding='utf-8'))
            for c in j.get('posts') or j.get('cards') or []:
                out.append({'k': c.get('key', ''), 'i': c.get('idea') or c.get('sh') or '', 't': c.get('top') or c.get('t', ''), 'd': n, 'tp': c.get('sub') or c.get('tp')})
    out += [{'k': '', 'i': t.split(':')[0], 't': t, 'd': 'the starter lessons', 'tp': ''} for t in C.starter_titles()]
    return out


def stems(t):
    return frozenset(x for x in C.idea_stems(t) if x not in WEAK)


def same_idea(a, b):
    """two ideas told in different words but built on the same few"""
    if not a or not b:
        return False
    n = len(a & b)
    return n >= 2 and n / min(len(a), len(b)) >= .75


def posts_of(d):
    return [p for p in d.get('posts') or [] if isinstance(p, dict)]


def past_days3(before):
    out = []
    for f in sorted(glob.glob(os.path.join(C.DATA, 'day-*.json'))):
        if os.path.basename(f)[4:14] < before:
            try:
                d = json.load(open(f, encoding='utf-8'))
            except Exception:
                continue
            out.append(d)
    return out


# ---------- one post ----------
def text_of(p):
    """every word of a post a reader can see, as one string"""
    out = [p.get('top'), *(p.get('turn') or []), p.get('line')]
    for m in p.get('more') or []:
        out += [m] if isinstance(m, str) else [m.get('q'), m.get('a')] if isinstance(m, dict) else []
    return ' '.join(V.norm(x) for x in out if x)


def shape_faults(p):
    out = []
    bad = out.append
    extra = set(p) - FIELDS
    if extra:
        bad(f'has fields the app does not know: {", ".join(sorted(extra))} (docs/FORMAT.md)')
    if not (isinstance(p.get('key'), str) and KEY.match(p['key']) and len(p['key']) <= 48):
        bad('key is small letters, digits and hyphens, up to 48 characters')
    if p.get('sub') not in SUBS:
        bad(f'sub is one of {", ".join(SUBS)}')
    if p.get('mood') not in MOODS:
        bad(f'mood is one of {", ".join(MOODS)}')
    if p.get('sub') == 'science' and p.get('side') not in ('made', 'nature'):
        bad('a science post has side: "made" (things people built) or "nature"')
    for f in ('top', 'line', 'idea'):
        if not (isinstance(p.get(f), str) and p[f].strip()):
            bad(f'{f} is missing')
    if not (isinstance(p.get('turn'), list) and 1 <= len(p['turn']) <= 3 and all(isinstance(x, str) and x.strip() for x in p['turn'])):
        bad('turn is a list of 1 to 3 short paragraphs')
        return out
    n = len(V.words(' '.join(p['turn'])))
    if not 25 <= n <= 105:
        bad(f'turn is {n} words; a phone screen holds the thought at about 40 to 90')
    if len(str(p.get('top') or '')) > 150:
        bad(f'top is {len(p["top"])} characters; it is set large, so 150 at most')
    if len(str(p.get('line') or '')) > 115:
        bad(f'line is {len(p["line"])} characters; a line people remember is shorter than 115')
    if len(str(p.get('idea') or '').split()) > 16:
        bad('idea is a few plain words (16 at most) that say what the post is about, for the search and the no-repeat check')
    more = p.get('more')
    if not (isinstance(more, list) and 2 <= len(more) <= 5):
        bad('more is a list of 2 to 5 items: the fuller story behind a tap')
    else:
        q = 0
        for x in more:
            if isinstance(x, dict):
                q += 1
                if set(x) != {'q', 'a'} or not all(isinstance(v, str) and v.strip() for v in x.values()):
                    bad('a question in more is {"q": what the reader would ask, "a": the reply}')
            elif not (isinstance(x, str) and x.strip()):
                bad('each item of more is a paragraph or a {q, a}')
            if len(V.words(x if isinstance(x, str) else str(x.get('a')) if isinstance(x, dict) else '')) > 85:
                bad('a paragraph in more is over 85 words; it looks like a wall on a phone. Cut it or split it')
        tot = len(V.words(' '.join(x if isinstance(x, str) else f'{x.get("q")} {x.get("a")}' for x in more if isinstance(x, (str, dict)))))
        if not 60 <= tot <= 260:
            bad(f'more is {tot} words in all; about 90 to 180 is a story, more is an article')
        if q > 1 or (q and (p.get('mood') == 'grim' or p.get('sub') == 'shayari')):
            bad('at most one question in more, and none on a grim or shayari post')
        terms = V.TERM.findall(' '.join(x if isinstance(x, str) else str(x.get('a')) for x in more if isinstance(x, (str, dict))))
        if len(terms) > 2:
            bad('at most two {word|meaning} in more; if it needs a third, use plainer words')
        for w, m in terms:
            if not (w.strip() and 4 <= len(m.split()) <= 40):
                bad(f'{{{w}|...}}: the meaning is one plain sentence')
    if V.TERM.search(str(p.get('top')) + ' '.join(p['turn']) + str(p.get('line'))):
        bad('{word|meaning} belongs in more only; the face needs no dictionary')
    for t in C.walk_strings({k: v for k, v in p.items() if k not in ('s', 'ph', 'proof')}):
        if re.search(r'[<>`\\]|["]|\*', t[1]):
            bad(f'{t[0]} holds a character the page can’t show plainly (straight quotes, <, >, * or a backslash). Use “ ” and ’')
            break
        if C.PLACEHOLDER.search(t[1]):
            bad(f'{t[0]} still holds a placeholder')
            break
    if p.get('sub') == 'thinkers' and not (p.get('who') and p.get('work')):
        bad('a thinkers post names who and work: the person, and the book, letter or speech it comes from')
    if p.get('after') and not (isinstance(p.get('new'), str) and 5 <= len(p['new']) <= 110):
        bad('a post with after has new: one short line on what changed')
    if p.get('mood') == 'light' and p.get('sub') == 'news' and re.search(r'\b(dead|died|killed|bodies|deaths?|funeral|missing)\b', ' '.join([str(p.get('top')), *p['turn']]), re.I):
        bad('people died in this story, so its mood is calm, tense or grim, never light')
    return out


def _nums(t):
    out = []
    for m in FIG.findall(t):
        x = m.strip('₹$€£%').replace(',', '')
        if len(x.replace('.', '')) >= 2 or '%' in m or m[0] in '₹$€£':
            try:
                out.append((m, float(x), len(x.split('.')[1]) if '.' in x else 0))
            except ValueError:
                pass
    return out


def proof_faults(p):
    """every post shows where its underside comes from, and every figure on its face stands in a quoted line of a source"""
    out, s, pr = [], p.get('s'), p.get('proof')
    if not (isinstance(s, list) and 1 <= len(s) <= 4 and all(isinstance(x, list) and len(x) == 2 and all(isinstance(y, str) and y.strip() for y in x) for x in s)):
        return ['s is 1 to 4 sources: ["Publisher", "https://the exact page you read"]']
    for n, u in s:
        if not re.match(r'^https://[^\s/]+\.[^\s/]+/\S*$', u):
            out.append(f'{u!r} is not the full https address of a page')
        elif C.CACHE_HOST.match(u):
            out.append(f'{u} is a cached or archive copy; use the publisher’s own page')
        elif C.HOME_PATH.match(u) and u.rstrip('/').rsplit('/', 1)[-1].count('-') < 2:
            out.append(f'{u} is a front page; give the page that says it')
        elif re.search(r'(google|bing|duckduckgo)\.[a-z.]+/(search|url)|vertexaisearch|grounding-api-redirect', u):
            out.append(f'{u} is a search result, not a page you read')
    if p.get('sub') == 'news' and len({C.site_of(u) for _, u in s}) < 2:
        out.append('a news post rests on two different sites that both report it')
    if p.get('sub') == 'shayari' and not (p.get('verse') or {}).get('own') and len({C.site_of(u) for _, u in s}) < 2:
        out.append('a verse needs two different sites that print it under this poet’s name; many couplets online carry the wrong one')
    if not (isinstance(pr, list) and pr and all(isinstance(x, list) and len(x) == 2 and isinstance(x[0], int) and 1 <= x[0] <= len(s) and isinstance(x[1], str) for x in pr)):
        return out + ['proof is missing: [[1, "the source’s own words, copied exactly"]], where 1 is the first source in s. Copy the sentence your underside rests on']
    for n, q in pr:
        if not 3 <= len(q.split()) <= 60:
            out.append(f'a proof is one sentence or part of one, 3 to 60 words, copied exactly: {q[:60]!r}')
    have = [x for _, q in pr for x in _nums(V.norm(q))]
    raw = ' '.join([q for _, q in pr] + [u for _, u in s])
    for m, v, dp in dict.fromkeys(_nums(' '.join([str(p.get('top')), *(p.get('turn') or []), str(p.get('line'))]))):
        if any(abs(v - h) < 1e-9 or abs(round(h, dp) - v) < 1e-9 or (v > 10 and abs(h - v) / v < .05 and not 1900 < v < 2100) for _, h, _ in have):
            continue
        if re.search(rf'(?<!\d){re.escape(m.strip("₹$€£%,"))}(?!\d)', raw):
            continue
        out.append(f'the figure {m} on the face is in no proof. Add the source’s sentence that gives it, or leave the figure out')
    return out


def verse_faults(p, W, printed, no):
    v = p.get('verse')
    if p.get('sub') != 'shayari':
        return ['verse belongs to shayari posts only'] if v else []
    if not isinstance(v, dict):
        return ['a shayari post has verse: {by, years, year, lines, roman, en}']
    out = []
    lines, rom = v.get('lines') or [], v.get('roman') or []
    if not (isinstance(lines, list) and 1 <= len(lines) <= 6 and all(isinstance(x, str) and x.strip() and len(x) <= 90 for x in lines)):
        return ['verse.lines is 1 to 6 lines, each up to 90 characters']
    deva = any(C.DEVA.search(x) for x in lines)
    if deva and len(rom) != len(lines):
        out.append('verse.roman gives each line in English letters, one for one')
    if deva and any(re.search(r'[a-zA-Z]', x) for x in lines):
        out.append('verse.lines are all in Devanagari; the English letters go in roman')
    if not (isinstance(v.get('en'), str) and 6 <= len(v['en'].split()) <= 45):
        out.append('verse.en says plainly what the lines mean, in one or two sentences')
    x = C.writer_of(v.get('by'), W)
    if not x:
        return out + [f'verse.by {v.get("by")!r} is not on the roster lib/writers.json (python3 scripts/check_day.py --brief shows whose turn it is)']
    if x['lines'] == 'own':
        if v.get('own') is not True:
            out.append(f'nothing {x["n"]} wrote may be printed. Tell the life and the idea, write lines of our own, and set verse.own to true')
        if v.get('own') is True and not re.search(r'\bour (?:own )?(?:lines|words)\b|\blines are ours\b|\bwe wrote\b', text_of(p), re.I):
            out.append(f'say in more, plainly, that the lines are our own and not {x["n"]}’s')
    elif v.get('own'):
        out.append(f'{x["n"]}’s own lines may be used ({x["may"]}); don’t invent lines for a poet whose real ones we can print')
    else:
        if not (isinstance(v.get('year'), int) and v['year'] < C.PD_YEAR):
            out.append(f'verse.year is the year the lines were first published (or the poet’s last year), a number before {C.PD_YEAR}')
        if not deva and x['lang'] != 'en' and not C._tr_ok('tr. ' + str(v.get('tr', ''))):
            out.append(f'{x["n"]} did not write in English: verse.tr names the translator and a year before {C.PD_YEAR} ("Edward FitzGerald, 1859"), or "Sutras" for our own')
    for ln in (rom or lines):
        n = C._wn(ln)
        if n in printed:
            out.append(f'the line {ln[:40]!r} already ran ({printed[n]}); choose another')
    t = C._wn(json.dumps({k: p.get(k) for k in ('verse', 'more', 'turn')}, ensure_ascii=False))
    for n in no:
        if any(C._wn(h) in t for h in n['has']):
            out.append(f'holds “{n["has"][0]}...”, which is never printed: {n["why"]}')
    return out


def say_faults(p):
    s = p.get('say')
    if not (isinstance(s, list) and len(s) == 2 and all(isinstance(x, str) and x.strip() for x in s)):
        return ['say is two spoken parts: [the ordinary side, the underside with the line]']
    out, tx = [], ' '.join(s)
    hi, n, _ = C._brief_mix(tx)
    top = SAY_POEM if p.get('sub') == 'shayari' else SAY_POST
    if not 22 <= n <= top:
        out.append(f'say is {n} words; about 40 is right and {top} is the most (each word is paid for, and the listener is making chai)')
    if re.search(r'\d', tx):
        out.append('say has digits; write numbers as they are spoken (seventeen percent, दस रुपये)')
    if p.get('sub') == 'shayari':
        q = tx   # lines quoted in English don't count: the talk around them is Hindi
        for x in (p.get('verse') or {}).get('lines') or []:
            if not C.DEVA.search(str(x)):
                q = re.sub(r'\W+'.join(map(re.escape, re.findall(r'\w+', str(x)))), ' ', q, flags=re.I)
        hi, n, _ = C._brief_mix(q)
        if n and hi / n < .8:
            out.append(f'say is {round(100 * hi / n)}% Hindi; a poem and its meaning are spoken about 90% in Hindi')
        v = p.get('verse') or {}
        if any(C.DEVA.search(str(x)) for x in v.get('lines') or []):
            miss = [x for x in v['lines'] if not _has_line(x, tx)]
            if miss:
                out.append(f'the verse is spoken word for word; missing from say: {miss[0][:40]}')
    elif n and not .22 <= hi / n <= .62:
        out.append(f'say is {round(100 * hi / n)}% Hindi (Devanagari); the talking is about 60% English and 40% Hindi')
    return out


def _has_line(line, tx):
    a = re.findall(r'[\u0900-\u0963\u0971-\u097F]+', line)
    b = set(re.findall(r'[\u0900-\u0963\u0971-\u097F]+', tx))
    return sum(x in b for x in a) >= .8 * len(a)


def science_faults(p):
    """how sure we may sound"""
    out, t = [], text_of(p)
    m = re.search(r'(?<!the )(?<!those )(?<!these )(?<!two )\b(stud(?:y|ies)|science|research(?:ers)?|psychology|psychologists|scientists) (?:has |have )?(?:shows?|showed|shown|proves?|proved|proven|says?|confirms?|confirmed)\b', t, re.I)
    if m:
        out.append(f'“{m.group(0)}” hides who found it. Say who, and how many people or where, or say “one small study”')
    m = re.search(r'\b(proves|proven|proved) that\b', t, re.I)
    if m and p.get('sub') in ('people', 'ai', 'power'):
        out.append('a study suggests; it doesn’t prove. Say it at the strength it has')
    return out


def scene_faults(p):
    """scene names come from lib/scenes.json, which the app writes (docs/SCENES.md)"""
    import difflib
    x, f = p.get('scene'), os.path.join(C.ROOT, 'lib', 'scenes.json')
    if x is None:
        return ['scene is missing: how the post opens (docs/SCENES.md)']
    if not isinstance(x, dict) or set(x) - {'how', 'a', 'b', 'light', 'light2', 'place', 'n', 'of', 'focus'}:
        return ['scene is an object: {"how", "a", "b", "light", "light2", "place"} (docs/SCENES.md)']
    if not os.path.exists(f):
        return []
    S, out = json.load(open(f, encoding='utf-8')), []
    for k, names in (('how', S.get('how')), ('a', S.get('things')), ('b', S.get('things')), ('light', S.get('lights')), ('light2', S.get('lights')), ('place', S.get('places'))):
        if x.get(k) is not None and names and x[k] not in names:
            near = difflib.get_close_matches(str(x[k]), list(names), 3, .5)
            out.append(f'scene.{k}: the app has no {x[k]!r}' + (f'; nearest: {", ".join(near)}' if near else '') + ' (docs/SCENES.md)')
    how = x.get('how')
    if p.get('mood') == 'grim':
        if how != 'still' and not p.get('ph'):
            out.append('a grim post uses scene.how "still"')
    elif p.get('ph'):
        if not (x.get('b') or x.get('focus') or how == 'still'):
            out.append('with a photo, scene names what it opens to: {"b": ..., "light2": ...} (or focus)')
    elif not how or not x.get('a') or (how not in ('counts', 'still') and not x.get('b')):
        out.append('scene needs how, a (the ordinary thing) and b (the underside)')
    if how == 'counts' and not (isinstance(x.get('n'), int) and isinstance(x.get('of'), int) and 0 < x['n'] <= x['of'] <= 20):
        out.append('scene.how "counts" needs n and of, 20 at most: {"n": 3, "of": 10}')
    return out


def post_faults(p, ctx):
    out = shape_faults(p)
    if not isinstance(p.get('turn'), list) or not all(isinstance(x, str) for x in p.get('turn') or ['']):
        return out
    out += V.face_faults(p) + V.all_faults(p) + science_faults(p) + proof_faults(p) + say_faults(p) + verse_faults(p, ctx['W'], ctx['printed'], ctx['no'])
    key, idea = p.get('key'), stems(p.get('idea'))
    if key in ctx['keys']:
        out.append(f'the key {key} was used before')
    if not p.get('after'):
        for e in ctx['past']:
            if same_idea(idea, stems(e.get('i'))) or same_idea(stems(p.get('top')), stems(e.get('t'))):
                out.append(f'this was told before: “{e.get("t")}” ({e.get("d")}). Choose another idea; if a story moved on, set after to {e.get("k")!r} and tell what changed')
                break
    elif p['after'] not in ctx['keys']:
        out.append(f'after {p["after"]!r} is no earlier post (python3 scripts/check_day.py --brief lists the running stories)')
    if p.get('sub') == 'thinkers' and p.get('who') and p.get('work'):
        w = C.work_id({'a': p['who'], 'w': p['work']})
        if w in ctx['works']:
            out.append(f'{p["work"]} already had its post ({ctx["works"][w]})')
        a = ' '.join(sorted(C.idea_stems(p['who'])))
        if ctx['authors'].get(a, '') > ctx['month']:
            out.append(f'{p["who"]} had a post on {ctx["authors"][a]}; wait 30 days')
    if p.get('ph') is not None:
        out += C.photo_problems(p['ph'])
        if isinstance(p['ph'], dict):
            i = C._ph_id(p['ph'].get('pg') or p['ph'].get('u'))
            if i in ctx['photos']:
                out.append(f'this photo already ran with {ctx["photos"][i]}')
    out += scene_faults(p)
    return out


# ---------- the day ----------
def order_faults(P):
    out, head = [], P[:12]
    n = {s: sum(p.get('sub') == s for p in head) for s in SUBS}
    for s in SUBS:
        if not max(0, SHOWN[s] - 1) <= n[s] <= SHOWN[s] + 1:
            out.append(f'the first 12 posts have {n[s]} {s}; about {SHOWN[s]} is the mix')
    if n['people'] < 1 or n['science'] < 1:
        out.append('the first 12 need people and science in them')
    for a, b in zip(head, head[1:]):
        if a.get('sub') == b.get('sub'):
            out.append(f'{a.get("key")} and {b.get("key")} are both {a.get("sub")} and stand side by side')
        if a.get('mood') == 'grim' and b.get('mood') in ('grim', 'tense'):
            out.append(f'{b.get("key")} is heavy right after a grim post; put something light or calm between them')
    if head and head[0].get('mood') in ('grim', 'tense'):
        out.append('the first post is heavy; open the day with the one a sleepy person would smile or stop at')
    if len(P) > 13 and all(p.get('mood') == 'grim' for p in P[-2:]):
        out.append('the day ends on two sad posts; put a lighter one last')
    if sum(p.get('mood') == 'grim' for p in head) > 2:
        out.append('more than two grim posts among the first 12')
    return out


def arrange(P):
    """the same posts in an order that keeps the rules above: used after a post was left out"""
    left, out = list(P), []
    want = dict(SHOWN)
    while left:
        prev = out[-1] if out else None
        def cost(p):
            c = left.index(p) * .1
            if prev and prev.get('sub') == p.get('sub'):
                c += 100
            if p.get('mood') in ('grim', 'tense') and (not prev or prev.get('mood') == 'grim'):
                c += 50
            if len(out) < 12 and want.get(p.get('sub'), 0) <= 0:
                c += 20
            return c
        p = min(left, key=cost)
        left.remove(p)
        out.append(p)
        want[p.get('sub')] = want.get(p.get('sub'), 0) - 1
    return out


def day_faults(d, live=False):
    """faults of the day as a whole; live=True is the publishing run, after bad posts were left out"""
    out, P = [], posts_of(d)
    extra = set(d) - DAY_FIELDS
    if extra:
        out.append(f'the day has fields the app does not know: {", ".join(sorted(extra))}')
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', str(d.get('date', ''))):
        out.append('date is YYYY-MM-DD')
    try:
        if not str(d.get('updated', '')).endswith('+05:30'):
            raise ValueError
        datetime.fromisoformat(d['updated'])
    except (ValueError, TypeError):
        out.append('updated is the time in India, like 2026-12-24T06:40:00+05:30')
    lo = MIN_LIVE if live else N_POSTS[0]
    if not lo <= len(P) <= N_POSTS[1]:
        out.append(f'{len(P)} posts; a day has {N_POSTS[0]} to {N_POSTS[1]}')
    keys = [p.get('key') for p in P]
    if len(set(keys)) != len(keys):
        out.append('two posts share a key')
    n = {s: sum(p.get('sub') == s for p in P) for s in SUBS}
    if not live:
        for s in SUBS:
            if not LEAST[s] <= n[s] <= MADE[s] + 1:
                out.append(f'{n[s]} {s} posts; a day has {LEAST[s]} to {MADE[s] + 1} ({MADE[s]} is usual)')
        if {'made', 'nature'} - {p.get('side') for p in P if p.get('sub') == 'science'}:
            out.append('science needs at least one post on a thing people made and one from nature')
        c = d.get('cut')
        if not (isinstance(c, list) and len(c) >= 3 and all(isinstance(x, list) and len(x) == 2 and all(isinstance(y, str) and len(y) > 5 for y in x) for x in c)):
            out.append('cut is missing: write at least 3 posts more than you need, throw the weakest away, and list them as [["what it was", "why it was weaker"], ...]')
        rd = d.get('read')
        rd = [[V.norm(y).strip() for y in x] for x in rd if isinstance(x, list) and len(x) == 3 and all(isinstance(y, str) for y in x)] if isinstance(rd, list) else []
        lines = {V.norm(p.get(f)).strip().lower() for p in P for f in ('top', 'line', 'idea')}
        miss = {p.get('key') for p in P} - {k for k, a, b in rd if len(a.split()) >= 4 and len(b.split()) >= 2 and a.lower() not in lines}
        if miss or len({a.lower() for _, a, _ in rd}) < len(rd):
            out.append('read is your second read (DAILY-EDITION.md, step 7): [["key", "what you didn’t know a minute ago", "who you’d send it to"], ...] for every post, no two alike, '
                       'not the post’s own line again' + (f'. Missing: {", ".join(sorted(map(str, miss)))[:300]}' if miss else ''))
    out += order_faults(P)
    faces = [(p.get('key'), ' '.join([*(x for x in p.get('turn') or [] if isinstance(x, str)), str(p.get('line') or '')])) for p in P]
    fl = [(k, V.flips(t)) for k, t in faces]
    fl = [(k, x[0]) for k, x in fl if x]
    if len(fl) > FLIPS:
        out.append(f'{len(fl)} posts turn on the same shape, “it isn’t this, it’s that” (at most {FLIPS} a day): ' + '; '.join(f'{k}: “{x[:70]}”' for k, x in fl)
                   + '. Turn the others another way: a plain fact, a number, what happened next, something a person said')
    first = [(p.get('key'), (V.words(p.get('top')) or [''])[0].lower()) for p in P if '“' not in str(p.get('top'))[:1]]
    you = [k for k, w in first if w in ('you', 'your', 'you’re', 'you’ve')]
    if len(you) > YOU_OPEN:
        out.append(f'{len(you)} posts open with “you” (at most {YOU_OPEN}): {", ".join(you)}')
    for w in {w for _, w in first} - {'you', 'your', 'you’re', 'you’ve', 'the', 'a', 'in', ''}:
        k = [a for a, b in first if b == w]
        if len(k) > SAME_OPEN:
            out.append(f'{len(k)} posts open with “{w}”: {", ".join(k)}')
    for (a, x), (b, y) in zip(first[:12], first[1:12]):
        if x == y and x not in ('the', 'a', ''):
            out.append(f'{a} and {b} stand side by side and both open with “{x}”')
    ask = [p['key'] for p in P if str(p.get('top') or '').rstrip('”').endswith('?') and '“' not in p['top'] and p.get('sub') != 'shayari']
    if len(ask) > ASK_OPEN:
        out.append(f'{len(ask)} posts open with a question (at most {ASK_OPEN}): {", ".join(ask)}')
    no = [p.get('key') for p in P if p.get('turn') and V.sents(p['turn'][0]) and V.NEG.search(V.sents(p['turn'][0])[0]) and len(V.words(V.sents(p['turn'][0])[0])) <= 9]
    if len(no) > NO_TURNS:
        out.append(f'{len(no)} turns begin by saying no (“It isn’t…”, “You didn’t…”); at most {NO_TURNS}: {", ".join(no)}')
    st = [p.get('key') for p in P if re.search(r'\b(researchers|scientists|psychologists|study|studies|experiment)\b', ' '.join(x for x in p.get('turn') or [] if isinstance(x, str)), re.I)]
    if len(st) > STUDIES:
        out.append(f'{len(st)} posts rest their turn on a study (at most {STUDIES}): {", ".join(st)}. Life has other proof: a price, a letter, a score, a law, a scene')
    allt = ' '.join(text_of(p) for p in P)
    for w, m in (('quietly', 2), ('actually', 4), ('simply', 3), ('turns out', 2), ('secretly', 1), ('hidden', 3), ('truly', 2), ('whisper', 1), ('dance', 1)):
        k = len(re.findall(rf'\b{w}\w*', allt, re.I))
        if k > m:
            out.append(f'“{w}” appears {k} times in the day (at most {m})')
    seen = {}
    for p in P:
        for r in {' '.join(x) for x in zip(*[[w.lower() for w in V.words(' '.join([str(p.get('top')), *map(str, p.get('turn') or []), str(p.get('line'))]))][i:] for i in range(6)])}:
            if r in seen and seen[r] != p.get('key'):
                out.append(f'{seen[r]} and {p.get("key")} both say “{r}”')
                break
            seen[r] = p.get('key')
    for i, a in enumerate(P):
        for b in P[i + 1:]:
            if same_idea(stems(a.get('idea')), stems(b.get('idea'))):
                out.append(f'{a.get("key")} and {b.get("key")} are the same idea')
    ways = [str((p.get('scene') or {}).get('how')) for p in P if isinstance(p.get('scene'), dict) and p['scene'].get('how')]
    for w in set(ways) - {'still'}:
        if ways.count(w) > 3:
            out.append(f'{ways.count(w)} scenes open the same way ({w}); 3 at most in a day')
    ph = [p for p in P if p.get('sub') in ('news', 'cricket')]
    if not live and ph and sum(bool(p.get('ph')) for p in ph) < len(ph) / 2:
        out.append('fewer than half of the news and cricket posts have a real photo; look again on Wikimedia Commons for the place, the person or the thing itself')
    # the poets take turns
    if not live:
        W = C.roster()['writers']
        his, _, _, _ = C.writer_queues(str(d.get('date')), W)
        got = [C.writer_of((p.get('verse') or {}).get('by'), W) for p in P if p.get('sub') == 'shayari']
        got = [x['id'] for x in got if x]
        if got and not set(got) & {x['id'] for x in his[:C.HIS_WINDOW]}:
            out.append('one shayari post goes to a poet of his list who has waited longest: ' + ', '.join(x['n'] for x in his[:C.HIS_WINDOW]))
        if len(set(got)) != len(got):
            out.append('two posts by the same poet')
    # spoken
    tot = hi = n_ = 0
    for p in P:
        s = p.get('say')
        if isinstance(s, list):
            h, n1, _ = C._brief_mix(' '.join(map(str, s)))
            tot += n1
            if p.get('sub') != 'shayari':
                hi, n_ = hi + h, n_ + n1
    if not SAY_DAY[0] * (.7 if live else 1) <= tot <= SAY_DAY[1]:
        out.append(f'the spoken parts come to {tot} words; {SAY_DAY[0]} to {SAY_DAY[1]} in all, about 40 a post')
    if n_ and not .33 <= hi / n_ <= .47:
        out.append(f'the talking is {round(100 * hi / n_)}% Hindi over the day; about 40% (Devanagari), the rest English')
    for f in ('hello', 'bye'):
        x = d.get(f)
        if not (isinstance(x, str) and 4 <= len(C.BRIEF_TOKEN.findall(x)) <= 34 and not re.search(r'\d', x)):
            out.append(f'{f} is the briefing’s {"first" if f == "hello" else "last"} line, spoken, up to 30 words, no digits, and names no post (each reader hears a different 12)')
    t = d.get('tomorrow')
    if t is not None and not (isinstance(t, dict) and set(t) == {'t', 'idea'} and 15 <= len(str(t['t'])) <= 110 and str(t['idea']).strip()):
        out.append('tomorrow is {"t": one line, up to 110 characters, "idea": what tomorrow’s post is about}, or leave it out')
    m = d.get('mkt')
    if m is not None:
        rows = m.get('rows') if isinstance(m, dict) else None
        if not (isinstance(rows, list) and [str(r.get('l')) for r in rows if isinstance(r, dict)] == ['Sensex', 'Nifty 50', 'USD/INR', 'Gold', 'Brent']):
            out.append('mkt.rows are Sensex, Nifty 50, USD/INR, Gold and Brent, in that order, each {l, v, ch}; leave mkt out when you can’t confirm all five')
        elif not (m.get('when') and isinstance(m.get('s'), list) and len({C.site_of(x[1]) for x in m['s'] if isinstance(x, list) and len(x) == 2}) >= 2):
            out.append('mkt has when ("Close, Wed 23 Dec") and s: pages from two different sites that show these closes')
        else:
            for r in rows:
                if not (re.search(r'\d', str(r.get('v'))) and re.fullmatch(r'[+−-]?\d+(\.\d+)?%', str(r.get('ch')))):
                    out.append(f'mkt {r.get("l")}: v is the close and ch the change, like "+0.24%"')
    return out


def context(ds, incoming=None, with_shelf=True):
    P = past(ds)
    W = C.roster()['writers']
    _, printed = C.writer_runs(ds, W)
    works, authors, photos, promise = {}, {}, {}, None
    for d in past_days3(ds):
        for p in posts_of(d):
            if p.get('who') and p.get('work'):
                works[C.work_id({'a': p['who'], 'w': p['work']})] = d['date']
                authors[' '.join(sorted(C.idea_stems(p['who'])))] = d['date']
        for c in posts_of(d) + [c for _, _, c in C.all_cards(d)]:
            if isinstance(c.get('ph'), dict):
                photos.setdefault(C._ph_id(c['ph'].get('pg') or c['ph'].get('u')), f'{c.get("key")} on {d["date"]}')
        promise = (d.get('tomorrow'), d['date']) if d.get('fmt') == 3 else None
    for e in P:
        if e.get('wk'):
            works.setdefault(e['wk'], e.get('d'))
        if e.get('wa'):
            authors[e['wa']] = max(e.get('d', ''), authors.get(e['wa'], ''))
    mine = {p.get('key') for p in posts_of(incoming or {})}
    sh = [e for e in shelf() if e['k'] not in mine or e['d'] != 'the reserve'] if with_shelf else []
    try:
        month = str(date.fromisoformat(ds) - timedelta(days=30))
    except ValueError:
        month = ''
    return {'past': P + sh, 'keys': {e['k'] for e in P} | {e['k'] for e in sh if e['k']}, 'W': W, 'no': C.roster()['no'], 'printed': printed, 'works': works,
            'authors': authors, 'photos': photos, 'promise': promise, 'month': month}


def faults(d, live=False, published=False):
    """({key: [faults]}, [the day's faults])"""
    ds = str(d.get('date', ''))
    ctx = context(ds, d, not published)
    by = {}
    for i, p in enumerate(posts_of(d)):
        f = post_faults(p, ctx)
        if f:
            by[str(p.get('key') or f'post {i + 1}')] = f
    day = day_faults(d, live)
    pr = ctx['promise']
    if pr and pr[0] and pr[1] == str(date.fromisoformat(ds) - timedelta(days=1)) and not live and not any(p.get('kept') for p in posts_of(d)):
        day.append(f'yesterday promised: “{pr[0].get("t")}”. One post keeps that promise ({pr[0].get("idea")}) and has kept: true')
    return by, day


def second_look(d):
    """things that are often wrong but not always: printed for the writer, never a reason to refuse"""
    out = []
    for p in posts_of(d):
        t = text_of(p)
        m = re.search(r'\b(compan(?:y|ies)|governments?|banks?|brands?|they|he|she|leaders?|politicians?|Google|Apple|Meta|China|America|Washington|Beijing|Delhi) (?:just |only |really )?(?:wants?|wanted|hopes?|hoped|knows?|knew|hides?|hid|fears?|feared|pretends?|is trying|are trying|plans?) (?:you|to|that|your)\b[^.]{0,60}', t)
        if m:
            out.append(f'{p.get("key")}: “…{m.group(0)}…” says what somebody intends. Is that in the source, in their own words or from someone who would know? If not, say only what they did')
        if p.get('sub') in ('news', 'cricket') and not p.get('ph') and p.get('mood') != 'grim':
            out.append(f'{p.get("key")}: no photo. Is there really none on Commons of the place, the person or the ground?')
    return out


# ---------- the source pages (needs the internet) ----------
def _flat(t):
    t = re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>', ' ', str(t or ''))
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t)).lower()
    return re.sub(r'[^a-z0-9\u0900-\u097F]+', '', t.translate(str.maketrans('āīūñṭḍṇśṣṛḥṃáéíóú', 'aiuntdnssrhmaeiou')))


def _raw(h):
    """the page with its data blocks too: many news sites keep the article in a script and draw it later"""
    t = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m.group(1), 16)), h)
    t = re.sub(r'\\[nrt]', ' ', t).replace('\\', '')
    return re.sub(r'[^a-z0-9\u0900-\u097F]+', '', html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(t))).lower())


def _has_story(h):
    """does the page as served hold an article, or only a headline and a menu?"""
    return sum(len(re.sub(r'<[^>]+>', '', x)) for x in re.findall(r'(?is)<p\b[^>]*>(.*?)</p>', re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>', ' ', h))) > 1200


def _nearest(q, h):
    """the page's own words nearest to a proof that isn't there, so the writer can copy them"""
    t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'(?is)<(script|style|noscript)\b.*?</\1>', ' ', h))).split()
    want, n = {_flat(x) for x in q.split()} - {''}, len(q.split())
    if not want or len(t) < n:
        return ''
    tf = [_flat(x) for x in t]
    k = max(range(0, len(t) - n + 1), key=lambda i: len(want & set(tf[i:i + n])))
    return ' '.join(t[max(0, k - 3):k + n + 4]) if len(want & set(tf[k:k + n])) >= .5 * len(want) else ''


def live_faults(d, fetch=None):
    """({key: faults}, summary line). A page that is gone, or a post none of whose proofs is on its own readable pages, is a
    fault. Pages that can't be read from here are counted and never held against the post."""
    from concurrent.futures import ThreadPoolExecutor
    fetch, P = fetch or C.fetch_page, posts_of(d)
    urls = sorted({u for p in P for _, u in p.get('s') or []} | {x for p in P if isinstance(p.get('ph'), dict) for x in (p['ph'].get('u'), p['ph'].get('pg')) if x})
    with ThreadPoolExecutor(12) as ex:
        res = dict(zip(urls, ex.map(fetch, urls)))
    by, day, seen, checked, thin = {}, date.fromisoformat(d['date']), 0, 0, []
    for p in P:
        f, ds, hit, readable = [], [], 0, 0
        for _, u in p.get('s') or []:
            st, h = res[u]
            if st == 'gone':
                f.append(f'the source {u} does not open (page not found)')
            ds += C.page_dates(h) + ([C.url_date(u)] if C.url_date(u) else [])
        miss = []
        for n, q in p.get('proof') or []:
            st, h = res.get((p.get('s') or [])[n - 1][1], ('unknown', ''))
            if st != 'ok' or h.lstrip().startswith('%PDF') or len(_flat(h)) < 1500:
                continue
            found = _flat(q) in _flat(h) or _flat(q) in _raw(h)
            if not found and not _has_story(h):
                thin.append(p['s'][n - 1][0])
                continue
            readable += 1
            if found:
                hit += 1
            else:
                miss.append(q)
                near = _nearest(q, h)
                print(f'  {p.get("key")}: not on the page word for word: “{q[:160]}”' + (f'\n      the page says: “{near[:260]}”' if near else ''))
        seen, checked = seen + hit, checked + readable
        if miss:
            if hit == 0:
                f.append(f'not on the page word for word: “{miss[0][:110]}”. Copy the proof exactly from the page, or the post has no proof')
            else:   # a figure on the face that only stands in words the page doesn't have
                good = [v for _, q in p['proof'] if q not in miss for _, v, _ in _nums(V.norm(q))]
                bad = {v: q for q in miss for _, v, _ in _nums(V.norm(q))}
                for m, v, _ in dict.fromkeys(_nums(' '.join([str(p.get('top')), *(p.get('turn') or []), str(p.get('line'))]))):
                    if v in bad and v not in good:
                        f.append(f'the figure {m} on the face rests on words that are not on the page: “{bad[v][:110]}”')
        for x in ('u', 'pg'):
            if isinstance(p.get('ph'), dict) and res.get(p['ph'].get(x), ('ok',))[0] == 'gone':
                f.append(f'the photo {p["ph"][x]} does not open')
        ds = [x for x in ds if x <= day + timedelta(days=1)]
        if p.get('sub') == 'news' and ds and (day - max(ds)).days > C.FRESH_DAYS:
            f.append(f'its newest page is from {max(ds)}; news rests on a page from the last {C.FRESH_DAYS} days')
        if f:
            by[p.get('key')] = f
    ok = sum(1 for s, _ in res.values() if s == 'ok')
    OPENED.update(ok=ok, of=len(urls))
    if thin:
        print(f'  {len(thin)} proofs stand on pages that show their story only in a browser ({", ".join(sorted(set(thin)))}): not checked here, never held against a post')
    return by, f'{len(urls)} pages: {ok} opened, {sum(1 for s, _ in res.values() if s == "unknown")} could not be read from here; {seen} of {checked} proofs found word for word'


# ---------- for check_day.py ----------
def check(D, published=False):
    """published: a day already in data/, as the import left it (posts may have been left out, and later rules may differ)"""
    if published and D.d['made'].get('rules') != RULES:   # a day keeps the rules it was made under; only its shape is checked now
        for p in posts_of(D.d):
            for x in shape_faults(p):
                D.bad(str(p.get('key')), x)
        return D
    by, day = faults(D.d, live=published, published=published)
    if published:
        day = [x for x in day if x not in order_faults(posts_of(D.d))]
    for k, f in by.items():
        for x in f:
            D.bad(k, x)
    for x in day:
        D.bad('the day', x)
    look = second_look(D.d)
    if look and D.d.get('date', '') >= str(datetime.now(IST).date() - timedelta(days=1)):
        print('Worth a second look (not faults):')
        for x in look:
            print('  - ' + x)
    return D


def check_live(D):
    by, note = live_faults(D.d)
    print('Sources: ' + note)
    for k, f in by.items():
        for x in f:
            D.bad(k, x)


def brief(day=None):
    """everything the writer needs from the past, on one page: python3 scripts/check_day.py --brief"""
    ds = day or str(datetime.now(IST).date())
    ctx = context(ds)
    print(f'BEFORE YOU WRITE {ds}\n')
    pr = ctx['promise']
    if pr and pr[0]:
        print(f'PROMISED on {pr[1]}: “{pr[0].get("t")}” One post today keeps it: {pr[0].get("idea")} (set kept: true).\n')
    lim = str(date.fromisoformat(ds) - timedelta(days=14))
    print('RUNNING STORIES of the last 14 days (if one moved, a post may continue it: after = the key, new = what changed)')
    for e in ctx['past']:
        if e.get('d', '')[:2] == '20' and e['d'] >= lim and (e.get('tp') in ('news', 'power', 'cricket', 'ai')):
            print(f'  {e["d"]}  {e["k"]}: {e["t"]}')
    print('\nPOETS. One shayari post goes to one of the first six (longest waiting first); the other to anyone here.')
    his, less, _, last = C.writer_queues(ds, ctx['W'])
    for tag, L in (('his list', his[:C.HIS_WINDOW]), ('should be better known', less[:C.LESS_WINDOW])):
        print(f' {tag}:')
        for x in L:
            print(f'  {x["n"]} ({x["years"]}), last {last.get(x["id"], "never")}. {x["idea"]}\n     '
                  + ('NO LINES of theirs may be printed: tell the life and the idea, with lines of our own (own: true). ' if x['lines'] == 'own' else 'Lines you may use: ') + x['may'])
            for s in x.get('start') or []:
                print(f'     a place to start: “{s["first"]}” ({s["from"]}); {" and ".join(s["read"])}')
    print('\nTAKEN. These ideas were told already; the checker refuses them in any words.')
    g = {}
    for e in ctx['past']:
        if e.get('tp') in ('news', 'markets', 'world'):
            continue
        g.setdefault({'poem': 'poems'}.get(e.get('tp'), e.get('tp') or 'more'), []).append((e.get('i') or e.get('t') or e.get('k')).split(':')[0])
    for k in sorted(g):
        print(f'  {k}: ' + '; '.join(dict.fromkeys(g[k])))
    if ctx['works']:
        print('\nBOOKS AND PEOPLE that had their post (a work once ever, a person once in 30 days):')
        print('  ' + '; '.join(sorted(f'{w} ({d})' for w, d in ctx['works'].items())))
        print('  people: ' + '; '.join(sorted(f'{a} ({d})' for a, d in ctx['authors'].items() if d > ctx['month'])))
    tops = [(d['date'], p.get('top')) for d in past_days3(ds)[-3:] for p in posts_of(d)]
    if tops:
        print('\nTOPS of the last 3 days, so today sounds different:')
        for x, t in tops:
            print(f'  {x} {t}')
    return 0


def reserve_problems():
    """lib/reserve.json: posts that never age, for a morning that never comes (docs/FORMAT.md)"""
    P = json.load(open(os.path.join(C.ROOT, 'lib', 'reserve.json'), encoding='utf-8'))['posts']
    W, no, out, seen = C.roster()['writers'], C.roster()['no'], [], {}
    for p in P:
        f = shape_faults({**p, 'say': 'x'}) + V.face_faults(p) + V.all_faults(p) + science_faults(p) + proof_faults(p) + scene_faults(p)
        f += [x for x in verse_faults(p, W, {}, no) if 'say' not in x]
        f += C.photo_problems(p['ph']) if p.get('ph') is not None else []
        out += [f'{p.get("key")}: {x}' for x in f]
        if p.get('key') in seen:
            out.append(f'{p.get("key")} is there twice')
        if p.get('sub') == 'news' or p.get('after'):
            out.append(f'{p.get("key")}: the reserve holds nothing that ages')
        if re.search(r'\b(yesterday|this week|last week|this month|today’s)\b', ' '.join([str(p.get('top')), *p.get('turn', [])]), re.I):
            out.append(f'{p.get("key")}: tied to a date, so it will sound wrong on another day')
        for k, i in seen.items():
            if same_idea(i, stems(p.get('idea'))):
                out.append(f'{p.get("key")} and {k} are the same idea')
        seen[p.get('key')] = stems(p.get('idea'))
    return P, out


def main(argv):
    if argv[:1] == ['--reserve']:
        P, out = reserve_problems()
        n = {s: sum(p['sub'] == s for p in P) for s in SUBS}
        print(f'reserve: {len(P)} posts, {n}')
        for x in out:
            print('  ' + x)
        return 1 if out else 0
    if argv[:1] == ['--pages'] and len(argv) == 2:   # needs the internet: GitHub runs it ("Library sources")
        P = json.load(open(argv[1], encoding='utf-8'))['posts']
        P = [{**p, 'sub': 'power' if p['sub'] == 'news' else p['sub']} for p in P]   # these don't have to be fresh
        by, note = live_faults({'date': str(datetime.now(IST).date()), 'posts': P})
        print(note)
        for k, f in by.items():
            for x in f:
                print(f'  {k}: {x}')
        return 1 if by else 0
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
