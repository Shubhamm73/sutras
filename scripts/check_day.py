#!/usr/bin/env python3
"""Check one Sutras day file against docs/FORMAT.md (from 25 Dec 2026, by scripts/day3.py) or the old docs/old/ rules.

Usage:
  python3 scripts/check_day.py data/day-2026-12-15.json      # a day already in the repo
  python3 scripts/check_day.py --incoming /tmp/new-day.json  # a day about to be added
  python3 scripts/check_day.py --all                         # every day in data/
  python3 scripts/check_day.py --brief [DATE]                # for the writer: what is promised, running, whose turn, taken
  python3 scripts/check_day.py --ideas                       # every lesson idea and work already taught
  python3 scripts/check_day.py --keys                        # every card key a go (Wander on) may point at
  python3 scripts/check_day.py --memes                       # every meme already shown (none may repeat)
  python3 scripts/check_day.py --writers [DATE]              # whose turn it is for the poems and the Wisdom card
  python3 scripts/check_day.py --as-of 2026-12-19 --incoming /tmp/new-day.json
        # also apply every rule that starts on or before that date (a rule "from 19 Dec" checked on a 17 Dec day)
  python3 scripts/check_day.py --all-rules --incoming /tmp/new-day.json   # apply every dated rule, whatever the date
  python3 scripts/check_day.py --live --incoming /tmp/new-day.json
        # also open every source page (from GATE_FROM): a page that is not found refuses the day, and each news and world
        # story needs a source dated in the last 4 days when its pages show a date (needs the internet)
  python3 scripts/check_day.py --live-only /tmp/new-day.json
        # only open the source pages, for a day that already passed the checker (the publishing workflows run it)

Dated rules: a rule added after days were already published starts on a date (the *_FROM constants below and
DEEP), so every published day still passes --all. A day is checked by the rules in force on its own date, unless
--as-of or --all-rules is given. --as-of only adds rules; it never drops one. Never use it with --all.

Exits 0 when the day passes, 1 with a numbered list of problems otherwise.
What the app can draw is read from scripts/vocab.json, which scripts/vocab.cjs writes from the built app,
so the checker never accepts a name the app cannot draw.
Standard library only.
"""
import collections, json, os, re, sys, glob, unicodedata, urllib.parse
from datetime import date, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
VOCAB = json.load(open(os.path.join(ROOT, 'scripts', 'vocab.json'), encoding='utf-8'))

FIRST_DAILY = '2026-12-15'  # first day written in format 2 by the daily process
FMT3_FROM = '2026-12-25'    # the first day that must be in format 3 (scripts/day3.py); 24 Dec was redone in it
KINDS = ['news', 'markets', 'world', 'lessons', 'poems']
COUNTS = {'news': (8, 10), 'markets': (5, 7), 'world': (0, 5), 'lessons': (13, 17), 'poems': (2, 3)}
# From 17 Dec lessons are deeper (DATA-SPEC 4 "Lessons, from 17 Dec") and three topics join:
# macro (the whole economy), fin (finance: world, country, business or personal) and wis (Wisdom: one great work a day).
DEEP = '2026-12-17'
COUNTS_DEEP = {'lessons': (14, 18)}
LESSON_TOPICS = 'micro game psych pers ethics math cs ai ml philo veda macro fin wis phys chem envs mnat anim grit'.split()
NEW_TOPICS = {'macro', 'fin', 'wis'}
# Shubham's six topics of 19 Dec (DATA-SPEC 4.1): Physics, Everyday chemistry, Environmental science, Mother nature,
# Animal kingdom, and Manhood and mental toughness. Every day from SCI_FROM has one lesson of each.
SCI_TOPICS = {'phys', 'chem', 'envs', 'mnat', 'anim', 'grit'}
SCI_FROM = '2026-12-20'
FIN_SIDES = {'world', 'country', 'business', 'personal'}
WORK_KINDS = {'book', 'novel', 'biography', 'autobiography', 'memoir', 'essay', 'article', 'speech', 'letter',
              'poem', 'play', 'story', 'note', 'talk', 'diary'}
DEVA = re.compile(r'[\u0900-\u097F]')
VERSE_SRC = re.compile(r"^[A-Z][A-Za-z' -]{2,40} \d{1,3}(\.\d{1,4}){1,2}$")
TP_OF = {'news': {'news'}, 'markets': {'markets'}, 'world': {'world'}, 'poems': {'poem'}, 'lessons': set(LESSON_TOPICS)}
TONES = set(VOCAB['tones']) | {'steady'}
MOODS = {'markets': {'up', 'down', 'flat'}, 'news': {'good', 'bad', 'tense', 'neutral'}, 'world': {'good', 'bad', 'tense', 'neutral'},
         'lessons': {'curious', 'thinking', 'playful', 'tender', 'proud', 'calm'}, 'poems': {'curious', 'thinking', 'playful', 'tender', 'proud', 'calm'}}
# Which moods fit each tone (news and world). Markets: grim never goes with "up", upbeat never with "down"
# (a tense card can be "up": the fear gauge rising).
TONE_MOOD = {'grim': {'bad'}, 'tense': {'bad', 'tense', 'neutral'}, 'steady': {'good', 'bad', 'tense', 'neutral'},
             'hopeful': {'good', 'neutral'}, 'upbeat': {'good', 'neutral'}}
CHEERFUL_SCENES = {'deal', 'summit', 'peace', 'duo', 'meet', 'space', 'bubbles'}
CHEERFUL_PARTS = {'dove'}
CHEERFUL_POSES = {'cheer', 'wave'}
CALM_HEADLINES = {'rise', 'blur', 'slide'}
# "Soft motion" (DATA-SPEC 7): from SOFT_FROM, poems, grim and tense cards and reflective lettering use only these parts
SOFT_FROM = '2026-12-18'
SOFT_ENTRANCES = {'rise', 'slide', 'iris', 'curtain', 'unfold'}
SOFT_BACKGROUNDS = {'aurora', 'silk', 'stars', 'waves', 'orbs'}
# A source must be the page itself, read live today: never a cache, archive or reader copy (DAILY-EDITION STEP 3)
CACHE_HOST = re.compile(r'^https://(?:[^/]*\.)?(?:web\.archive\.org|archive\.(?:ph|today|is|li|vn|md)|webcache\.googleusercontent\.com|'
                        r'cachedview\.[a-z]+|[^/]*\.cdn\.ampproject\.org|[^/]*\.translate\.goog|r\.jina\.ai|12ft\.io|'
                        r'removepaywall\.com|archive\.org/wayback)(?:[/:?#]|$)', re.I)
ENTRANCES = 'rise zoom iris tilt slide flip curtain drop swirl unfold'.split()
BACKGROUNDS = 'orbs aurora grid rays dots waves stars silk'.split()
PLACEHOLDER = re.compile(r'\b(TODO|TBD|FIXME|XXX)\b|lorem ipsum|\{\{|\}\}|\[insert|\?\?\?')
NOT_TEXT = {'none', 'null', 'nan', 'undefined', 'n/a', '-', '—', '...', '…'}
BAD_CHARS = re.compile(r'[<>"`\\]')
STOP = set('a an the who how why of to in on for and or but is are was were be been at by with from as it its this that these those after over into than then new says said will would can could may might has have had not no'.split())

# Length limits: (path inside a card, max length) - "<n" in the spec means at most n-1 characters.
LIMITS = {'t': 89, 'hook': 109, 'b': 379, 'why': 259, 'take': 199, 'try': 159}
POEM_B = 299


class Day:
    def __init__(self, path, d):
        self.path, self.d, self.problems = path, d, []

    def bad(self, where, msg):
        self.problems.append(f'{where}: {msg}')


def load(path):
    with open(path, encoding='utf-8') as f:
        raw = f.read()
    return raw, json.loads(raw)


def cards(d):
    for kind in KINDS:
        for i, c in enumerate(d.get(kind) or []):
            if isinstance(c, dict):
                yield kind, i, c


def all_cards(d):
    """the day's cards and its timeless cards (DATA-SPEC 3.2)"""
    yield from cards(d)
    for i, c in enumerate(d.get('timeless') or []):
        if isinstance(c, dict):
            yield 'timeless', i, c


def where(kind, i, c):
    return f'{kind}[{i}] {c.get("key", "?")}'


def walk_strings(x, path=''):
    if isinstance(x, str):
        yield path, x
    elif isinstance(x, dict):
        for k, v in x.items():
            yield from walk_strings(v, f'{path}.{k}' if path else k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from walk_strings(v, f'{path}[{i}]')


def walk_numbers(x, path=''):
    if isinstance(x, bool):
        return
    if isinstance(x, (int, float)):
        yield path, x
    elif isinstance(x, dict):
        for k, v in x.items():
            yield from walk_numbers(v, f'{path}.{k}' if path else k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from walk_numbers(v, f'{path}[{i}]')


def fingerprint(t):
    t = re.sub(r"[’']s\b", '', t.lower())
    out = []
    for x in re.findall(r"[a-z0-9]+", unicodedata.normalize('NFKD', t)):
        if len(x) > 1 and x not in STOP and x not in out:
            out.append(x)
    return out[:8]


def canon(x):
    return json.dumps(x, sort_keys=True, ensure_ascii=False) if x is not None else None


def history_entries(before=None, exclude_date=None):
    out = []
    for f in sorted(glob.glob(os.path.join(DATA, 'history-*.json'))):
        try:
            for e in json.load(open(f, encoding='utf-8')).get('entries', []):
                if exclude_date and e.get('d') == exclude_date:
                    continue
                if before and e.get('d', '') >= before:
                    continue
                out.append(e)
        except Exception as ex:
            print(f'warning: could not read {f}: {ex}', file=sys.stderr)
    return out


def past_days(day_str, n):
    out = []
    y = date.fromisoformat(day_str)
    for k in range(1, n + 1):
        f = os.path.join(DATA, f'day-{(y - timedelta(days=k)).isoformat()}.json')
        if os.path.exists(f):
            try:
                out.append(json.load(open(f, encoding='utf-8')))
            except Exception:
                pass
    return out


# ---------------------------------------------------------------- checks

def check_day_fields(D):
    d = D.d
    if d.get('fmt') != 2:
        D.bad('day', 'fmt must be 2')
    ds = d.get('date')
    try:
        date.fromisoformat(ds)
    except Exception:
        D.bad('day', f'date {ds!r} is not YYYY-MM-DD')
        return
    name = os.path.basename(D.path)
    if name.startswith('day-') and name != f'day-{ds}.json':
        D.bad('day', f'file name {name} does not match date {ds}')
    up = d.get('updated', '')
    if not re.fullmatch(r'\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?\+05:30', str(up)):
        D.bad('day', f'updated {up!r} must be an IST time ending +05:30')
    elif not str(up).startswith(ds):
        D.bad('day', f'updated {up} is not on {ds}')
    note = d.get('note')
    if not isinstance(note, str) or not note.strip() or len(note) >= 200:
        D.bad('day', 'note must be one line under 200 characters')
    if ds < FIRST_DAILY:  # days published before the daily format keep their original card counts
        return
    for kind, (lo, hi) in COUNTS.items():
        if ds >= DEEP and kind in COUNTS_DEEP:
            lo, hi = COUNTS_DEEP[kind]
        if kind == 'lessons':
            # the six topics of 19 Dec (DATA-SPEC 4.1) come on top of the other lessons, never in their place
            sci = len({c.get('tp') for c in d.get('lessons') or [] if isinstance(c, dict) and c.get('tp') in SCI_TOPICS})
            lo, hi = (lo + 6, hi + 6) if ds >= SCI_FROM else (lo + sci, hi + sci)
        n = len(d.get(kind) or [])
        if not lo <= n <= hi:
            D.bad('day', f'{kind} has {n} cards; allowed {lo}-{hi}')
    extra = set(d) - {'fmt', 'date', 'updated', 'note', 'listen', 'self', 'timeless', 'wow', 'memes', 'today', 'mkt', 'one', 'call', *KINDS}
    if extra:
        D.bad('day', f'unknown top-level fields: {", ".join(sorted(extra))}')


def check_text(D):
    for p, s in walk_strings(D.d):
        if not s.strip():
            D.bad(p, 'empty string')
        if BAD_CHARS.search(s) and not p.endswith(('.s', ']')) and 'http' not in s:
            D.bad(p, f'forbidden character {BAD_CHARS.search(s).group()!r} (plain text only)')
        if PLACEHOLDER.search(s) and not s.startswith('https://'):
            D.bad(p, f'placeholder-looking text {PLACEHOLDER.search(s).group()!r}')
        if s.strip().lower() in NOT_TEXT:
            D.bad(p, f'{s!r} is not real text')
    for p, x in walk_numbers(D.d):
        if x != x or x in (float('inf'), float('-inf')):
            D.bad(p, 'NaN or infinite number')


def check_sources(D, w, lst, need):
    if not lst:
        if need:
            D.bad(w, 'no sources')
        return
    if not isinstance(lst, list):
        D.bad(w, 'sources must be a list of [name, url]')
        return
    for s in lst:
        if not (isinstance(s, list) and len(s) == 2 and isinstance(s[0], str) and isinstance(s[1], str)):
            D.bad(w, f'bad source entry {s!r}')
        elif not re.fullmatch(r'https://[^\s/]+\.[^\s]+', s[1]):
            D.bad(w, f'source is not an https link: {s[1]}')
        elif CACHE_HOST.match(s[1]):
            D.bad(w, f'source {s[1]} is a cached or archived copy; give the publisher’s own page, read live today')


def check_art(D, kind, w, c):
    a = c.get('art')
    need = kind in ('news', 'markets', 'poems')
    if a is None:
        if need:
            D.bad(w, 'art is required')
        return
    if not isinstance(a, dict):
        D.bad(w, 'art must be an object')
        return
    s = a.get('s')
    if s not in VOCAB['scenes']:
        D.bad(w, f'art scene {s!r} is not one the app draws')
        return
    if s == 'scene':
        D.bad(w, 'the raw "scene" drawing is never written by the daily run')
    # the app draws poems in line art (LPOEM, vocab poemMotifs); the older painted set (poemScenes) still counts
    # before PICTURE_FROM, and from then check_picture asks for a line-art motif
    if s == 'poem' and a.get('m') not in set(VOCAB['poemScenes']) | set(VOCAB.get('poemMotifs') or []):
        D.bad(w, f'poem picture m {a.get("m")!r} is not one of {", ".join(sorted(set(VOCAB["poemScenes"]) | set(VOCAB.get("poemMotifs") or [])))}')
    for f in a.get('flags') or []:
        if f not in VOCAB['flags']:
            D.bad(w, f'flag {f!r} cannot be drawn')
    tone = c.get('tone')
    if tone in ('grim', 'tense') and s in CHEERFUL_SCENES:
        D.bad(w, f'{tone} card uses the cheerful scene {s!r}')
    if s == 'kit':
        if a.get('set') not in VOCAB['kitSets']:
            D.bad(w, f'kit set {a.get("set")!r} unknown')
        if a.get('sky') not in VOCAB['kitSkies']:
            D.bad(w, f'kit sky {a.get("sky")!r} unknown')
        if tone == 'grim' and a.get('sky') in ('day', 'dawn'):
            D.bad(w, f'grim card with a {a.get("sky")} sky')
        if tone == 'tense' and a.get('sky') == 'day':
            D.bad(w, 'tense card with a day sky')
        if tone in ('hopeful', 'upbeat') and a.get('sky') == 'storm':
            D.bad(w, f'{tone} card with a storm sky')
        parts = a.get('parts')
        if not isinstance(parts, list) or not 1 <= len(parts) <= 8:
            D.bad(w, 'kit needs 1-8 parts')
            parts = []
        for j, p in enumerate(parts):
            pn = p.get('p') if isinstance(p, dict) else None
            if pn not in VOCAB['kitParts']:
                D.bad(w, f'kit part {pn!r} unknown')
                continue
            x, y, z = p.get('x'), p.get('y'), p.get('z', 1)
            if not (isinstance(x, (int, float)) and 0 <= x <= 360 and isinstance(y, (int, float)) and -40 <= y <= 200):
                D.bad(w, f'part {j} {pn} sits outside the 360x200 frame')
            if not (isinstance(z, (int, float)) and 0.3 <= z <= 2.4):
                D.bad(w, f'part {j} {pn} scale z={z} outside 0.3-2.4')
            if p.get('f') and p['f'] not in VOCAB['flags']:
                D.bad(w, f'part {j} flag {p["f"]!r} cannot be drawn')
            if p.get('l') and len(p['l']) > 22:
                D.bad(w, f'part {j} label longer than 22 characters')
            if p.get('c') and not re.fullmatch(r'#[0-9a-fA-F]{6}', str(p['c'])):
                D.bad(w, f'part {j} colour {p["c"]!r} is not #rrggbb')
            if tone in ('grim', 'tense') and (pn in CHEERFUL_PARTS or p.get('pose') in CHEERFUL_POSES):
                D.bad(w, f'{tone} card has a cheerful part ({pn} {p.get("pose", "")})'.strip())
    if c.get('hero') and s != 'kit':
        D.bad(w, 'a hero card must use a composed (kit) picture')
    if need and not a.get('cap') and s not in ('poem',):
        D.bad(w, 'art needs cap (the picture described in words)')


def check_chart(D, w, v, where_):
    if v is None:
        return None
    if not isinstance(v, dict) or v.get('k') not in VOCAB['charts']:
        D.bad(w, f'{where_} chart kind {v.get("k") if isinstance(v, dict) else v!r} is not one the app draws')
        return None
    k = v['k']
    if v.get('chart') and v['chart'] not in VOCAB['chartForms'] and v['chart'] not in VOCAB['charts']:
        D.bad(w, f'{where_} chart shape {v["chart"]!r} unknown')
    if v.get('cap') and len(v['cap']) > 60:
        D.bad(w, f'{where_} chart caption over 60 characters')
    items = v.get('items')
    rng = {'bars': (2, 6), 'hbars': (2, 6), 'dbars': (2, 6), 'donut': (2, 5), 'steps': (2, 5), 'quad': (4, 4)}
    if k in rng:
        lo, hi = rng[k]
        if not isinstance(items, list) or not lo <= len(items) <= hi:
            D.bad(w, f'{where_} {k} chart needs {lo}-{hi} items')
        elif k in ('bars', 'hbars', 'dbars', 'donut'):
            for it in items:
                if not isinstance(it, dict) or not isinstance(it.get('v'), (int, float)) or isinstance(it.get('v'), bool):
                    D.bad(w, f'{where_} {k} item without a number: {it!r}')
                lim = {'bars': 12, 'hbars': 22, 'donut': 30}.get(k, 40)
                if isinstance(it, dict) and len(str(it.get('l', ''))) > lim:
                    D.bad(w, f'{where_} {k} label {it.get("l")!r} over {lim} characters')
    if k == 'line' and (not isinstance(v.get('pts'), list) or not 2 <= len(v['pts']) <= 12):
        D.bad(w, f'{where_} line chart needs 2-12 points')
    if k == 'gauge' and not isinstance(v.get('v'), (int, float)):
        D.bad(w, f'{where_} gauge needs a number v')
    if k == 'stat' and v.get('v') in (None, ''):
        D.bad(w, f'{where_} stat needs v')
    if k == 'snapshot' and (not isinstance(v.get('tiles'), list) or len(v['tiles']) != 8):
        D.bad(w, f'{where_} snapshot needs 8 tiles')
    if k == 'spans':
        if not isinstance(items, list) or not items:
            D.bad(w, f'{where_} spans chart needs items with a and b (YYYY-MM-DD or year)')
        else:
            for it in items:
                if not isinstance(it, dict) or it.get('a') in (None, '') or it.get('b') in (None, ''):
                    D.bad(w, f'{where_} spans item needs start a and end b (YYYY-MM-DD or year): {it!r}')
    if k in SHAPE_ITEMS:
        lo, hi = SHAPE_ITEMS[k]
        if not isinstance(items, list) or not lo <= len(items) <= hi:
            D.bad(w, f'{where_} {k} drawing needs {lo}-{hi} items' if lo != hi else f'{where_} {k} drawing needs exactly {lo} items')
        else:
            for it in items:
                l, sub = (it, '') if isinstance(it, str) else ((it.get('l') or ''), (it.get('s') or '')) if isinstance(it, dict) else ('', '')
                if not isinstance(l, str) or not l.strip():
                    D.bad(w, f'{where_} {k} item without a label: {it!r}')
                elif len(l) > 34:
                    D.bad(w, f'{where_} {k} label {l!r} over 34 characters')
                if isinstance(sub, str) and len(sub) > 40:
                    D.bad(w, f'{where_} {k} line {sub!r} over 40 characters')
        if v.get('c') is not None and (not isinstance(v['c'], str) or len(v['c']) > 24):
            D.bad(w, f'{where_} {k} middle label c must be text of 24 characters at most')
        if k == 'balance' and v.get('tilt') not in (None, 'a', 'b'):
            D.bad(w, f'{where_} balance tilt must be "a" or "b"')
    return k


# the drawings shaped like the idea (G25): a three-way trade-off, a loop, two sides that weigh against each other
SHAPE_ITEMS = {'tri': (3, 3), 'cycle': (3, 5), 'balance': (2, 2)}


def check_cards(D):
    d = D.d
    keys = {}
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        key = c.get('key')
        if not isinstance(key, str) or not re.fullmatch(r'[a-z0-9][a-z0-9-]{1,40}', key):
            D.bad(w, 'key must be a lower-case slug')
        elif key in keys:
            D.bad(w, f'key repeats {keys[key]}')
        else:
            keys[key] = w
    D.keys = keys
    counts = {'stat': 0, 'steps': 0, 'barsish': 0}
    scenes = {}
    entr, back = set(), set()
    topics_seen = set()
    heroes = 0
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        tp = c.get('tp')
        if tp not in TP_OF[kind]:
            D.bad(w, f'tp {tp!r} does not belong in {kind}')
        if kind == 'lessons':
            topics_seen.add(tp)
        for f, lim in LIMITS.items():
            if f in c and isinstance(c[f], str) and len(c[f]) > lim:
                D.bad(w, f'{f} is {len(c[f])} characters; limit {lim}')
        if kind == 'poems' and isinstance(c.get('b'), str) and len(c['b']) > POEM_B:
            D.bad(w, f'b is {len(c["b"])} characters; limit {POEM_B}')
        if not c.get('t'):
            D.bad(w, 'missing headline t')
        sh = c.get('sh')
        if not isinstance(sh, str) or not 1 <= len(sh.split()) <= 3 or len(sh) > 16:
            D.bad(w, 'sh must be a 1-3 word short name of at most 16 characters (the app cuts the rest)')
        # The app cuts these fields; anything past the cut would silently vanish.
        for f, cut in (('by', 60), ('when', 40)):
            if isinstance(c.get(f), str) and len(c[f]) > cut:
                D.bad(w, f'{f} is {len(c[f])} characters; the app shows only {cut}')
        for f in ('art', 'v'):
            for pth, txt in walk_strings(c.get(f)):
                if re.search(r'(^|\.)tiles\[\d+\]\.x\[', pth):
                    continue  # a snapshot tile's x (its two checked sources) is never drawn, so the 80 cut does not apply
                if len(txt) > 80:
                    D.bad(w, f'{f}.{pth} is {len(txt)} characters; the app shows only 80')
        if isinstance(c.get('s'), list) and len(c['s']) > 3:
            D.bad(w, f'{len(c["s"])} sources; the card shows only 3 (put the rest in dt.s)')
        for src in c.get('s') or []:
            if isinstance(src, list) and src and len(str(src[0])) > 40:
                D.bad(w, f'source name {src[0]!r} over 40 characters')
        tone, mood = c.get('tone'), c.get('mood')
        if tone not in TONES:
            D.bad(w, f'tone {tone!r} not one of {", ".join(sorted(TONES))}')
        if mood not in MOODS[kind]:
            D.bad(w, f'mood {mood!r} not allowed for {kind}')
        if kind in ('news', 'world') and tone in TONE_MOOD and mood in MOODS[kind] and mood not in TONE_MOOD[tone]:
            D.bad(w, f'tone {tone} disagrees with mood {mood}')
        if kind == 'markets' and ((tone == 'grim' and mood == 'up') or (tone == 'upbeat' and mood == 'down')):
            D.bad(w, f'tone {tone} disagrees with mood {mood}')
        if c.get('ty') is not None and c['ty'] not in VOCAB['ty']:
            D.bad(w, f'ty {c["ty"]!r} is not a lettering style')
        fx = str(c.get('fx', ''))
        parts = fx.split('/')
        if len(parts) != 3:
            D.bad(w, f'fx {fx!r} must be entrance/background/headline')
        else:
            e, b, h = parts
            if e not in ENTRANCES:
                D.bad(w, f'fx entrance {e!r} unknown')
            if b not in BACKGROUNDS:
                D.bad(w, f'fx background {b!r} unknown')
            if h not in VOCAB['headlineFx']:
                D.bad(w, f'fx headline {h!r} is not one the app draws')
            soft_day = str(D.d.get('date', '')) >= SOFT_FROM
            calm = kind == 'poems' or tone == 'grim' or c.get('ty') in ('elegy', 'ink', 'essay') or (soft_day and tone == 'tense')
            if calm and h not in CALM_HEADLINES:
                D.bad(w, f'grief, poems and reflective lettering use calm headline motion ({", ".join(sorted(CALM_HEADLINES))}), not {h!r}')
            if calm and soft_day and (e not in SOFT_ENTRANCES or b not in SOFT_BACKGROUNDS):
                D.bad(w, f'soft motion only on poems, grim and tense cards and reflective lettering: entrance one of '
                         f'{", ".join(sorted(SOFT_ENTRANCES))}, background one of {", ".join(sorted(SOFT_BACKGROUNDS))}; not {fx!r}')
            entr.add(e)
            back.add(b)
        prop = c.get('prop')
        if prop is not None and prop not in VOCAB['props'] and not (
                isinstance(prop, str) and re.fullmatch(r'flags:[a-z]{2}(,[a-z]{2})?', prop)
                and all(x in VOCAB['flags'] for x in prop[6:].split(','))):
            D.bad(w, f'prop {prop!r} cannot be drawn')
        if c.get('ic') is not None and c['ic'] not in VOCAB['icons']:
            D.bad(w, f'lesson icon {c["ic"]!r} unknown')
        check_art(D, kind, w, c)
        a = c.get('art') or {}
        if a.get('s') and a.get('s') not in ('kit', 'poem', 'chalk'):
            scenes.setdefault(a['s'], []).append(w)
        if c.get('hero'):
            heroes += 1
            if kind != 'news':
                D.bad(w, 'hero is only for news cards')
        for where_, v in (('card', c.get('v')), ('numbers page', ((c.get('dt') or {}).get('n') or {}).get('v'))):
            k = check_chart(D, w, v, where_)
            if k == 'stat':
                counts['stat'] += 1
            if k == 'steps':
                counts['steps'] += 1
            if k in ('bars', 'hbars'):
                counts['barsish'] += 1
            if k == 'quad':
                for it in (v.get('items') or []):
                    if isinstance(it, dict) and it.get('go') and it['go'] not in keys:
                        D.bad(w, f'quad points at {it["go"]!r}, which is not a card today')
                    # each box is 148 wide: a short caps label, one big word or value, a short caption (DATA-SPEC 8.1)
                    if isinstance(it, dict):
                        for f, lim in (('l', 12), ('v', 8), ('s', 24)):
                            x = it.get(f)
                            if not isinstance(x, (str, int, float)) or not str(x).strip():
                                D.bad(w, f'quad box needs {f!r} (label, big word, caption): {it!r}')
                            elif len(str(x)) > lim:
                                D.bad(w, f'quad box {f!r} is {len(str(x))} characters, at most {lim}, or it runs over the next box: {str(x)!r}')
        need_src = kind in ('news', 'markets', 'world')
        check_sources(D, w, c.get('s'), need_src)
        check_sources(D, w + ' dt.s', (c.get('dt') or {}).get('s'), False)
        links = c.get('links') or []
        if not isinstance(links, list):
            D.bad(w, 'links must be a list')
            links = []
        for L in links:
            to = L.get('to') if isinstance(L, dict) else None
            if to not in keys:
                D.bad(w, f'link to {to!r}, which is not a card today')
            elif to == c.get('key'):
                D.bad(w, 'links to itself')
            if isinstance(L, dict) and len(str(L.get('r', ''))) >= 90:
                D.bad(w, 'link reason r must be under 90 characters')
        if kind == 'news' and not links and str(D.d.get('date')) >= FIRST_DAILY:
            D.bad(w, 'every news card links to at least one card')
        if kind in ('news', 'markets'):
            facts = c.get('facts') or []
            if len(facts) > 3:
                D.bad(w, 'at most 3 facts')
            for f in facts:
                if not (isinstance(f, list) and len(f) == 2):
                    D.bad(w, f'fact {f!r} must be [label, value]')
                elif len(str(f[0])) > 14 or len(str(f[1])) > 12:
                    D.bad(w, f'fact {f!r} too long (label 14, value 12)')
            dt = c.get('dt') or {}
            dd = dt.get('d') or {}
            if dd:
                # round 5: a section keeps only what is said nowhere else, so it may be short or have no paragraph
                if len(dd.get('p', '')) > 460:
                    D.bad(w, f'dt.d.p is {len(dd.get("p", ""))} characters; at most 460')
                if len(dd.get('pts') or []) > 4:
                    D.bad(w, 'dt.d.pts has at most 4 points')
                if not dd.get('p') and not dd.get('pts'):
                    D.bad(w, 'dt.d has neither p nor pts; leave dt.d out instead')
        if kind == 'lessons':
            q = c.get('q')
            qlo, qhi = (2, 3) if str(D.d.get('date', '')) >= GUESS_FROM else (3, 4)
            if not (isinstance(q, dict) and isinstance(q.get('o'), list) and qlo <= len(q['o']) <= qhi
                    and isinstance(q.get('a'), int) and 0 <= q['a'] < len(q['o']) and q.get('q') and q.get('w')):
                D.bad(w, f'lesson quiz q needs q, {qlo}-{qhi} options o, a valid answer index a and why w')
            if c.get('lv') not in (1, 2, 3):
                D.bad(w, 'lesson lv must be 1, 2 or 3')
            for f in ('hook', 'b', 'take', 'try'):
                if not c.get(f):
                    D.bad(w, f'lesson missing {f}')
            if c.get('tp') == 'veda':
                check_veda(D, w, c)
            elif c.get('vr') or c.get('sk'):
                D.bad(w, 'vr (verse) and sk (Sanskrit terms) are for Shastras and Vedas cards (tp veda) only')
        if kind == 'poems':
            lines = c.get('lines')
            if not isinstance(lines, list) or not 2 <= len(lines) <= 6:
                D.bad(w, 'poem needs 2-6 lines')
            else:
                for ln in lines:
                    if re.search(r'[\u0900-\u0DFF\u0600-\u06FF]', str(ln)):
                        D.bad(w, 'poem lines must be in Roman script')
            if not c.get('by'):
                D.bad(w, 'poem must be attributed (by)')
            check_poem_en(D, w, c)
    for s, ws in scenes.items():
        if len(ws) > 2:
            D.bad('day', f'scene {s!r} used by {len(ws)} cards (at most 2): {", ".join(ws)}')
    if counts['stat'] > 8:
        D.bad('day', f'{counts["stat"]} stat charts (at most 8)')
    if counts['steps'] > 10:
        D.bad('day', f'{counts["steps"]} steps charts (at most 10)')
    if counts['barsish'] > 10:
        D.bad('day', f'{counts["barsish"]} bars + hbars charts (at most 10)')
    if heroes > 5:
        D.bad('day', f'{heroes} hero cards (at most 5)')
    missing = set(LESSON_TOPICS) - topics_seen - (set() if str(d.get('date')) >= DEEP else NEW_TOPICS) - (set() if str(d.get('date')) >= SCI_FROM else SCI_TOPICS)
    if missing and str(d.get('date')) >= FIRST_DAILY:
        D.bad('day', f'lesson topics with no card today: {", ".join(sorted(missing))}')
    if len(entr) < 7:
        D.bad('day', f'only {len(entr)} different entrances (at least 7)')
    if len(back) < 6:
        D.bad('day', f'only {len(back)} different backgrounds (at least 6)')
    # within the day: no two cards share the same picture, composed scene, chart or whole motion
    same_art, same_kit, same_v, same_fx = {}, {}, {}, {}
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        a = c.get('art')
        if isinstance(a, dict) and a.get('s') not in ('poem', 'chalk'):
            same_art.setdefault(canon(a), []).append(w)
        if isinstance(a, dict) and a.get('s') == 'kit':
            same_kit.setdefault((a.get('set'), tuple(sorted(str(x.get('p', '')) for x in a.get('parts') or [] if isinstance(x, dict)))), []).append(w)
        if isinstance(c.get('v'), dict):
            same_v.setdefault(canon(c['v']), []).append(w)
        if c.get('fx'):
            same_fx.setdefault(str(c['fx']), []).append(w)
    for what, m in (('picture', same_art), ('composed scene (same place and parts)', same_kit), ('chart', same_v), ('motion', same_fx)):
        for ws in m.values():
            if len(ws) > 1:
                D.bad('day', f'same {what} on {len(ws)} cards: {", ".join(ws)}')
    # no part of a card's motion (entrance, background or headline) equals the same part on the card before it
    for kind in KINDS:
        prev = None
        for i, c in enumerate(d.get(kind) or []):
            fx = str(c.get('fx') or '')
            parts = fx.split('/')
            if prev and fx:
                same = [n for n, a, b in zip(('entrance', 'background', 'headline'), parts, prev) if a and a == b]
                if same:
                    D.bad(where(kind, i, c), f'motion {fx} repeats the card before it ({", ".join(same)})')
            prev = parts if fx else None


def check_against_past(D):
    d = D.d
    ds = d.get('date')
    if not isinstance(ds, str):
        return
    hist = history_entries(before=ds)
    hkeys = {e.get('k') for e in hist}
    hfp = [(set(e.get('fp') or []), e) for e in hist]
    week = past_days(ds, 7)
    yday = past_days(ds, 1)
    seen_t, seen_art, seen_v, seen_kit = set(), set(), set(), set()
    for p in week:
        for kind, i, c in cards(p):
            if kind == 'world':
                continue
            seen_t.add(str(c.get('t', '')).strip().lower())
            a = c.get('art')
            if a and a.get('s') not in ('poem', 'chalk'):
                seen_art.add(canon(a))
            if a and a.get('s') == 'kit':
                seen_kit.add((a.get('set'), tuple(sorted(x.get('p', '') for x in a.get('parts') or []))))
            if c.get('v'):
                seen_v.add(canon(c['v']))
    yfx = {}
    for p in yday:
        for kind, i, c in cards(p):
            yfx.setdefault(c.get('tp'), set()).add(c.get('fx'))
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        if c.get('key') in hkeys:
            D.bad(w, 'key was already used on an earlier day')
        fp = set(fingerprint(str(c.get('t', ''))))
        for hf, e in hfp:
            if len(fp & hf) > 4:
                D.bad(w, f'headline is a near-duplicate of {e.get("k")} ({e.get("d")})')
                break
        if str(c.get('t', '')).strip().lower() in seen_t:
            D.bad(w, 'same headline as a card in the last 7 days')
        a = c.get('art')
        if a and a.get('s') not in ('poem', 'chalk') and canon(a) in seen_art:
            D.bad(w, 'picture identical to one in the last 7 days')
        if a and a.get('s') == 'kit':
            sig = (a.get('set'), tuple(sorted(x.get('p', '') for x in a.get('parts') or [])))
            if sig in seen_kit:
                D.bad(w, 'composed picture uses the same place and parts as one in the last 7 days')
        if c.get('v') and canon(c['v']) in seen_v:
            D.bad(w, 'chart identical to one in the last 7 days')
        if c.get('fx') and c.get('fx') in yfx.get(c.get('tp'), set()):
            D.bad(w, f'motion {c["fx"]} reuses yesterday’s for topic {c.get("tp")}')
    for kind, i, c in cards(d):
        if kind == 'lessons' and c.get('ref'):
            if c['ref'] not in hkeys:
                D.bad(where(kind, i, c), f'ref {c["ref"]!r} is not an earlier lesson')


def check_format1(D):
    d = D.d
    for kind in KINDS:
        if kind in d and not isinstance(d[kind], list):
            D.bad('day', f'{kind} must be a list')
    for kind, i, c in cards(d):
        if not c.get('t'):
            D.bad(where(kind, i, c), 'missing headline')
        if kind in ('news', 'markets', 'world'):
            check_sources(D, where(kind, i, c), c.get('s'), True)
    check_text(D)


# ---------- emphasis: key words, key points and quotes (DATA-SPEC 5.1) ----------
MARK = re.compile(r'\*([^*\n]+)\*')
MARK_OK = re.compile(r'^[a-z]+\[\d+\]\.(b|rl\.[sx]|why|take|try|dt\.[dn]\.p|dt\.[dw]\.pts\[\d+\])$')


def check_emphasis(D):
    for p, s in walk_strings(D.d):
        if '*' not in s and '\u201c' not in s and '\u201d' not in s:
            continue
        if '*' in s:
            if not MARK_OK.match(p):
                D.bad(p, 'key-word stars (*...*) are only allowed in b, why, take, try, dt.d.p, dt.n.p and the dt.d / dt.w points (DATA-SPEC 5.1)')
            elif s.count('*') % 2:
                D.bad(p, 'an unpaired * : every key word or phrase needs a star on both sides (DATA-SPEC 5.1)')
            else:
                ms = MARK.findall(s)
                if len(ms) > 2:
                    D.bad(p, f'{len(ms)} marked phrases; mark at most 2 per field (DATA-SPEC 5.1)')
                for m in ms:
                    if m != m.strip() or not m.strip():
                        D.bad(p, f'marked phrase {m!r} starts or ends with a space')
                    elif len(m.split()) > 8 or len(m) > 60:
                        D.bad(p, f'marked phrase {m[:40]!r}... is too long: 1 to 8 words, at most 60 characters')
        if s.count('\u201c') != s.count('\u201d'):
            D.bad(p, 'unbalanced curly quotes: open with \u201c and close with \u201d (DATA-SPEC 5.1)')
    for kind, i, c in cards(D.d):
        w = where(kind, i, c)
        b = c.get('b')
        if isinstance(b, str) and b and not MARK.search(b):
            D.bad(w, 'b marks no key word or phrase: wrap 1 or 2 of its key words in *stars* (DATA-SPEC 5.1)')
        q = c.get('qt')
        if q is None:
            continue
        if not isinstance(q, dict) or not isinstance(q.get('q'), str) or not isinstance(q.get('by'), str):
            D.bad(w, 'qt must be {"q": the quoted words, "by": who said it} (DATA-SPEC 5.1)')
            continue
        if not 20 <= len(q['q']) <= 220:
            D.bad(w, f'qt.q is {len(q["q"])} characters; keep it 20 to 220')
        if not 2 <= len(q['by']) <= 80:
            D.bad(w, 'qt.by must name who said it (2 to 80 characters)')
        if '*' in q['q'] or '\u201c' in q['q'] or '\u201d' in q['q']:
            D.bad(w, 'qt.q is the bare quoted words: no stars and no quote marks, the app adds them')
        if kind in ('news', 'markets') and not (c.get('s') or []):
            D.bad(w, 'a quote needs the source it was read in, listed in s (QUALITY-RULES 2 and 6a)')


# ---------- one fact, one place (DATA-SPEC 5.2, QUALITY-RULES 6b) ----------
# A number or a phrase lives in one part of a card. The headline carries no numbers.
NUM = re.compile(r'(?<![\w.\-/])[+\-−]?[$₹€£]?\d[\d,]*(?:[.:]\d+)?(?![\w])')
# a figure with its scale, so 20M, 20 million and 20,000,000 are the same fact
SCALED = re.compile(r'(?<![\w.\-/])[+\-−]?[$₹€£]?(\d[\d,]*(?:\.\d+)?)\s?(K|M|B|T|bn|mn|tn|cr|thousand|million|billion|trillion|crore|lakh)(?![A-Za-z])', re.I)
SCALE = {'k': 1e3, 'thousand': 1e3, 'm': 1e6, 'mn': 1e6, 'million': 1e6, 'b': 1e9, 'bn': 1e9, 'billion': 1e9,
         't': 1e12, 'tn': 1e12, 'trillion': 1e12, 'cr': 1e7, 'crore': 1e7, 'lakh': 1e5}
HEAD_NUM = re.compile(r'(?<![\w.\-/])[+\-−]?[$₹€£]?\d[\d,]*(?:[.:]\d+)?%?(?![\w\-])')
WORD = re.compile(r"[a-z0-9À-ɏ]+(?:['’][a-z]+)?")
NGRAM = 4


def _plain(t):
    return str(t or '').replace('*', '')


# numbers that are part of a name, not a figure: S&P 500, Nifty 50, Voyager 1, Boeing 737-400
NAME_NUM = re.compile(r'\b(?:S&P|Nifty|Nikkei|FTSE|Sensex|Russell|Stoxx|DAX|CAC|Voyager|Boeing|Airbus|Dash|Ascend|Gemini|GPT|Claude|Llama|Apollo|Artemis|Chandrayaan|Gaganyaan)\s\d[\d\-]*(?![\d.,%])|\b\d+-(?:year|month|week|day|party)\b')


def _nums(t):
    out = set()
    txt = NAME_NUM.sub(' ', _plain(t))
    for m in SCALED.finditer(txt):
        unit = m.group(2)
        # a capital M/B/T/K only; a lone small m or t is metres or tonnes
        if len(unit) == 1 and unit.islower():
            continue
        try:
            out.add(_key(float(m.group(1).replace(',', '')) * SCALE[unit.lower()]))
        except ValueError:
            pass
    for m in NUM.finditer(txt):
        raw = m.group(0)
        core = re.sub(r'^[+\-−]?[$₹€£]?', '', raw).replace(',', '')
        if ':' in core:
            out.add(core)
            continue
        try:
            n = float(core)
        except ValueError:
            continue
        # small whole counts (0-9) are too common to tell apart; everything else must live in one place
        if n.is_integer() and n < 10 and '.' not in core:
            continue
        out.add(_key(n))
    return out


def _key(n):
    """One spelling per value, so the message reads like the card: 20M, $22.1B and 22,100,000,000 all match."""
    for lim, suf in ((1e12, 'T'), (1e9, 'B'), (1e6, 'M')):
        if abs(n) >= lim:
            return '%g%s' % (round(n / lim, 6), suf)
    return '%g' % n


def _grams(t):
    w = WORD.findall(_plain(t).lower().replace('’', "'"))
    g = set()
    for i in range(len(w) - NGRAM + 1):
        seg = w[i:i + NGRAM]
        if sum(1 for x in seg if x not in STOP and not x.isdigit()) >= 2:
            g.add(' '.join(seg))
    return g


def _chart_text(v):
    """Numbers and words a chart draws."""
    if not isinstance(v, dict):
        return ''
    bits = []
    for k in ('v', 'l', 'sub', 'from', 'to', 'c', 'cl'):
        if v.get(k) is not None:
            bits.append(str(v[k]))
    for k in ('items', 'tiles', 'pts', 'rows', 'marks'):
        for it in v.get(k) or []:
            if isinstance(it, dict):
                bits += [str(it.get(x)) for x in ('l', 'v', 'a', 'b', 's', 'c', 'la', 'lb') if it.get(x) is not None]
            else:
                bits.append(str(it))
    return ' '.join(bits)


def places_of(kind, c):
    """Every part of a card a reader sees, as (name, text)."""
    P = []
    add = lambda n, t: P.append((n, t)) if t not in (None, '') else None
    # a hook is only shown on lessons; news, markets and world cards open on the headline
    for f in ('t', 'hook', 'b', 'why', 'take', 'try', 'st'):
        if f == 'hook' and kind != 'lessons':
            continue
        add(f, c.get(f) if isinstance(c.get(f), str) else None)
    for i, f in enumerate(c.get('facts') or []):
        if isinstance(f, list):
            add(f'facts[{i}]', ' '.join(map(str, f)))
    for i, r in enumerate(c.get('sb') or []):
        if isinstance(r, dict):
            add(f'sb[{i}]', ' '.join(str(r.get(x, '')) for x in ('l', 'v', 'ex', 'n')))
    v = c.get('v')
    if isinstance(v, dict):
        add('picture (v)', _chart_text(v))
        add('picture caption (v.cap)', v.get('cap'))
    if isinstance(c.get('see'), str):
        add('picture line (see)', c['see'])
    q = c.get('qt')
    if isinstance(q, dict):
        add('qt', q.get('q'))
    for i, x in enumerate(c.get('said') or []):
        if isinstance(x, dict):
            add(f'said[{i}]', x.get('w'))
    tm = c.get('term')
    if isinstance(tm, dict):
        add('term', tm.get('m'))
    if kind == 'poems':
        add('lines', ' '.join(map(str, c.get('lines') or [])))
        for i, g in enumerate(c.get('gl') or []):
            if isinstance(g, list):
                add(f'gl[{i}]', ' '.join(map(str, g)))
    dt = c.get('dt') or {}
    d = dt.get('d') or {}
    add('dt.d.p', d.get('p'))
    for i, x in enumerate(d.get('pts') or []):
        add(f'dt.d.pts[{i}]', x)
    n = dt.get('n') or {}
    for i, f in enumerate(n.get('f') or []):
        if isinstance(f, list):
            add(f'dt.n.f[{i}]', ' '.join(map(str, f)))
    add('dt.n.p', n.get('p'))
    if isinstance(n.get('v'), dict):
        add('dt.n.v', _chart_text(n['v']))
    for i, f in enumerate(n.get('vs') or []):
        if isinstance(f, list):
            add(f'dt.n.vs[{i}]', ' '.join(map(str, f)))
    for i, x in enumerate((dt.get('w') or {}).get('pts') or []):
        add(f'dt.w.pts[{i}]', x)
    for f in ('e', 'm'):
        add(f'dt.{f}.p', (dt.get(f) or {}).get('p') if isinstance(dt.get(f), dict) else None)
    add('amp', c.get('amp') if isinstance(c.get('amp'), str) else None)
    return P


def check_one_place(D):
    for kind, i, c in cards(D.d):
        w = where(kind, i, c)
        t = c.get('t')
        if isinstance(t, str):
            # a plain number right after a capitalised word is part of a name (Voyager 1, Nifty 50, S&P 500)
            hn = [m.group(0) for m in HEAD_NUM.finditer(t)
                  if not (re.fullmatch(r'\d+', m.group(0)) and re.search(r'(?:^|\s)[A-Z][\w&]*\s$', t[:m.start()]))]
            if hn:
                D.bad(w, f'headline has a number ({", ".join(hn)}); headlines carry no numbers, put it in the picture, strip or text (DATA-SPEC 5.2)')
        P = places_of(kind, c)
        seen_n, seen_g = {}, {}
        for name, txt in P:
            base = re.sub(r'\[\d+\]$', '', name)  # points of one list count as one place
            for n in sorted(_nums(txt)):
                if n in seen_n and seen_n[n] != base:
                    D.bad(w, f'number {n} is in both {seen_n[n]} and {name}; say it in one place (DATA-SPEC 5.2)')
                else:
                    seen_n.setdefault(n, base)
            if name in ('picture (v)',):
                continue  # chart labels are single words; phrases are checked in text
            for g in sorted(_grams(txt)):
                if g in seen_g and seen_g[g] != base:
                    D.bad(w, f'the words "{g}" are in both {seen_g[g]} and {name}; say it in one place (DATA-SPEC 5.2)')
                else:
                    seen_g.setdefault(g, base)


# ---------- nothing repeats across topics or days (DATA-SPEC 9) ----------
DISTINCT = re.compile(r'^(?:\d+\.\d{2,}|\d{5,}(?:\.\d+)?)$')
CHARTS = {'picture (v)', 'dt.n.v'}
SAME_TEXT = 3  # shared 4-word phrases that make two cards the same story


def _figures(txt):
    """Figures exact enough that two cards sharing one are saying the same thing: 24.61, 84602.6, 110000."""
    # four or more significant digits: 24.61, 84602.6, 110000 is round and so left out; 2.89 is too short to tell apart
    return {n for n in _nums(txt) if DISTINCT.match(n) and not re.fullmatch(r'\d+0{3,}', n)
            and len(re.sub(r'^[0.]+', '', n).replace('.', '')) >= 4}


def _story(kind, c):
    txt = ' '.join(str(c.get(f) or '') for f in ('t', 'b'))
    if kind == 'poems':
        txt += ' ' + ' '.join(map(str, c.get('lines') or []))
    vr = c.get('vr')
    if isinstance(vr, dict):
        tr = vr.get('tr') or ''
        txt += ' ' + (' '.join(map(str, tr)) if isinstance(tr, list) else str(tr))
    return _grams(txt)


def check_no_repeats(D):
    d = D.d
    ds = d.get('date')
    mk = d.get('markets') or []
    snap = mk[0].get('key') if mk and isinstance(mk[0], dict) else None
    C = [(kind, i, c) for kind, i, c in cards(d)]
    # 1. two cards on one day
    info = []
    for kind, i, c in C:
        figs = {}
        for name, txt in places_of(kind, c):
            base = re.sub(r'\[\d+\]$', '', name)
            if c.get('key') == snap and base in CHARTS:
                continue  # the snapshot board is the one place for closing levels; checked against text below
            for n in _figures(txt):
                figs.setdefault(n, base)
        info.append((kind, i, c, figs, _story(kind, c)))
    for a in range(len(info)):
        ka, ia, ca, fa, ga = info[a]
        for b in range(a + 1, len(info)):
            kb, ib, cb, fb, gb = info[b]
            both = sorted(set(fa) & set(fb))
            if both:
                D.bad(where(kb, ib, cb), f'figure {", ".join(both[:3])} is also on {ca.get("key")}; each figure lives on one card (DATA-SPEC 9)')
            if len(ga & gb) >= SAME_TEXT:
                D.bad(where(kb, ib, cb), f'tells the same story as {ca.get("key")} ("{sorted(ga & gb)[0]}"); one card per story (DATA-SPEC 9)')
    if snap:
        sc = mk[0]
        board = _figures(_chart_text(sc.get('v')))
        for kind, i, c in C:
            if c is sc:
                continue
            for name, txt in places_of(kind, c):
                if re.sub(r'\[\d+\]$', '', name) in CHARTS:
                    continue
                rep = sorted(board & _figures(txt))
                if rep:
                    D.bad(where(kind, i, c), f'{name} repeats {", ".join(rep[:3])} from the markets snapshot board; say what moved it, not the level (DATA-SPEC 9)')
    # 2. against earlier days
    if not isinstance(ds, str):
        return
    seen_src = {}
    for p in past_days(ds, 60):
        pd = p.get('date', '?')
        for kind, i, c in cards(p):
            g = _story(kind, c)
            vr = c.get('vr')
            if isinstance(vr, dict) and vr.get('src'):
                seen_src.setdefault(str(vr['src']).strip().lower(), (c.get('key'), pd))
            for kind2, i2, c2 in C:
                if c2.get('key') == c.get('key'):
                    D.bad(where(kind2, i2, c2), f'already ran on {pd}; a card never repeats, world cards included (DATA-SPEC 9)')
                    continue
                sh = _story(kind2, c2) & g
                if len(sh) >= SAME_TEXT:
                    D.bad(where(kind2, i2, c2), f'repeats {c.get("key")} from {pd} ("{sorted(sh)[0]}"); tell only what is new (DATA-SPEC 9)')
    for kind, i, c in C:
        vr = c.get('vr')
        if isinstance(vr, dict) and str(vr.get('src') or '').strip().lower() in seen_src:
            k, pd = seen_src[str(vr['src']).strip().lower()]
            D.bad(where(kind, i, c), f'verse {vr["src"]} already ran on {pd} ({k}); pick another (DATA-SPEC 5.4)')


# ---------- the pieces each area can use (DATA-SPEC 5.3) ----------
SB_R = {'beat', 'miss', 'met'}


# ---------- deeper lessons, new topics and no repeats across all history (DATA-SPEC 4 and 9.2, from 17 Dec) ----------
# Each lesson teaches one idea fully but briskly: hook, the idea in plain words (b), how it works step by step
# (dt.d), a real example (dt.e), where it goes wrong (dt.m), how to use it in life (dt.w), take, try and a quiz.
DEEP_LEN = {'hook': (50, 109), 'b': (180, 379), 'take': (50, 199), 'try': (60, 159)}
IDEA_STOP = STOP | set('what your you when one two do does make makes made why idea ideas thing things'.split())


def _stem(w):
    for suf in ('ities', 'ity', 'ness', 'ments', 'ment', 'ings', 'ing', 'ies', 'ed', 'es', 's'):
        if len(w) > len(suf) + 3 and w.endswith(suf):
            w = w[:-len(suf)] + ('y' if suf == 'ies' else '')
            break
    return w


def idea_stems(t):
    t = unicodedata.normalize('NFKD', str(t).lower().replace('-', ' '))
    return frozenset(_stem(x) for x in re.findall(r'[a-z0-9]+', t) if len(x) > 1 and x not in IDEA_STOP)


def work_id(wk):
    """an author and a title, reduced so that spelling, case and a leading 'The' do not hide a repeat"""
    if not isinstance(wk, dict):
        return None
    a = ' '.join(sorted(idea_stems(wk.get('a', ''))))
    t = ' '.join(sorted(idea_stems(re.sub(r'^(the|a|an)\s+', '', str(wk.get('w', '')).lower()))))
    return f'{a}|{t}' if a and t else None


def starter_titles():
    """titles of the built-in starter lessons in the app, which no daily lesson repeats"""
    out = []
    for f in glob.glob(os.path.join(ROOT, 'src', 'js', '0[36]-*.js')):
        try:
            out += re.findall(r"\{tp:'[a-z]+',t:'([^']+)'", open(f, encoding='utf-8').read())
        except Exception:
            pass
    return out


def past_lessons(before):
    """every lesson ever published before this day: (key, idea, title, work, fin side, date)"""
    out = []
    for e in history_entries(before=before):
        if e.get('kind') == 'lesson':
            out.append({'k': e.get('k', ''), 'i': e.get('i') or '', 't': e.get('t', ''), 'wk': e.get('wk'),
                        'a': e.get('wa'), 'kd': e.get('wkk'), 'fs': e.get('fs'), 'd': e.get('d', ''), 'tp': e.get('tp')})
    return out


def _same_idea(a, b):
    return bool(a) and bool(b) and (a == b or (len(a) >= 2 and a <= b) or (len(b) >= 2 and b <= a))


def check_lessons_deep(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < DEEP:
        return
    past = past_lessons(ds)
    starters = [idea_stems(t) for t in starter_titles()]
    yday = str(date.fromisoformat(ds) - timedelta(days=1)) if re.fullmatch(r'\d{4}-\d\d-\d\d', ds) else ''
    today_ideas, today_works = {}, {}
    for kind, i, c in cards(d):
        if kind != 'lessons':
            continue
        w = where(kind, i, c)
        tp = c.get('tp')
        for f, (lo, hi) in DEEP_LEN.items():
            v = c.get(f)
            if isinstance(v, str) and not lo <= len(v) <= hi:
                D.bad(w, f'{f} is {len(v)} characters; a lesson from 17 Dec keeps it {lo} to {hi} (DATA-SPEC 4)')
        dt = c.get('dt') if isinstance(c.get('dt'), dict) else {}
        dd = dt.get('d') if isinstance(dt.get('d'), dict) else None
        if not dd or not isinstance(dd.get('p'), str) or not 220 <= len(dd['p']) <= 460:
            D.bad(w, 'dt.d is "How it works": p of 220 to 460 characters explaining the mechanism (DATA-SPEC 4)')
        pts = (dd or {}).get('pts') or []
        if not (isinstance(pts, list) and 3 <= len(pts) <= 4 and all(isinstance(x, str) and 30 <= len(x) <= 160 for x in pts)):
            D.bad(w, 'dt.d.pts are the steps of how it works: 3 or 4 steps of 30 to 160 characters, in order')
        for f, lo, hi, what in (('e', 180, 460, 'A real example: one concrete case, from today’s news where the link is honest'),
                                ('m', 100, 320, 'Watch out: the common mistake or the limit of the idea')):
            x = dt.get(f)
            if not (isinstance(x, dict) and isinstance(x.get('p'), str) and lo <= len(x['p']) <= hi):
                D.bad(w, f'dt.{f} is "{what}": p of {lo} to {hi} characters (DATA-SPEC 4)')
            elif x.get('h') is not None and not (isinstance(x['h'], str) and 3 <= len(x['h']) <= 24):
                D.bad(w, f'dt.{f}.h is a heading of 3 to 24 characters, or leave it out')
        wp = (dt.get('w') or {}).get('pts') if isinstance(dt.get('w'), dict) else None
        if not (isinstance(wp, list) and 3 <= len(wp) <= 4 and all(isinstance(x, str) and 50 <= len(x) <= 130 for x in wp)):
            D.bad(w, 'dt.w is "In your life": 3 or 4 points of 50 to 130 characters, each a different place to use the idea')
        if not isinstance(c.get('s'), list) or not any(isinstance(x, list) and len(x) > 1 and str(x[1]).startswith('https://') for x in c['s'] + (dt.get('s') or [])):
            D.bad(w, 'a lesson lists at least one https source it was checked against, in s or dt.s')
        # the one idea, named plainly, never taught before
        idea = c.get('idea')
        if not (isinstance(idea, str) and 3 <= len(idea) <= 60 and 1 <= len(idea.split()) <= 6):
            D.bad(w, 'idea names the one idea the lesson teaches, in 1 to 6 words (such as "price elasticity of demand")')
            continue
        st = idea_stems(idea)
        for oi, ow in today_ideas.items():
            if _same_idea(st, oi):
                D.bad(w, f'idea "{idea}" is the same as {ow} today')
        today_ideas[st] = w
        deepen = c.get('lv') in (2, 3) and c.get('ref')
        for e in past:
            if _same_idea(st, idea_stems(e['i'])) or _same_idea(st, idea_stems(e['k'])):
                if not (deepen and c['ref'] == e['k']):
                    D.bad(w, f'idea "{idea}" was taught on {e["d"]} ({e["k"]}): pick a new idea, or go a level deeper with lv 2 or 3 and ref "{e["k"]}"')
                break
        else:
            for sst in starters:
                if len(st) >= 2 and st <= sst:
                    D.bad(w, f'idea "{idea}" is a built-in starter lesson in the app: pick a new idea')
                    break
        if tp == 'fin':
            if c.get('fs') not in FIN_SIDES:
                D.bad(w, 'a finance lesson needs fs: world, country, business or personal')
        elif c.get('fs') is not None:
            D.bad(w, 'fs is for finance lessons (tp fin) only')
        if tp == 'wis':
            check_wisdom(D, w, c, past, yday, today_works)
        elif c.get('wk') is not None or c.get('amp') is not None:
            D.bad(w, 'wk and amp are for Wisdom cards (tp wis) only')
    # finance turns: today's finance lessons are not all on the side yesterday's were
    fs_today = {c.get('fs') for k, i, c in cards(d) if k == 'lessons' and c.get('tp') == 'fin'}
    fs_y = {e['fs'] for e in past if e['d'] == yday and e['tp'] == 'fin' and e['fs']}
    if fs_today and fs_y and fs_today <= fs_y:
        D.bad('day', f'finance lessons are all on the {", ".join(sorted(fs_today))} side again: turn between world, country, business and personal (yesterday: {", ".join(sorted(fs_y))})')


def check_wisdom(D, w, c, past, yday, today_works):
    """Wisdom (tp wis): one great work a day: a book, novel, biography, essay, article, speech or short note.
    Credited, explained in our own words, what it strengthens in a person, and how to bring it into a day."""
    wk = c.get('wk')
    if not (isinstance(wk, dict) and isinstance(wk.get('a'), str) and 2 <= len(wk['a']) <= 60
            and isinstance(wk.get('w'), str) and 2 <= len(wk['w']) <= 90 and wk.get('k') in WORK_KINDS):
        D.bad(w, 'wk credits the work: a (author, 2 to 60), w (title, 2 to 90), k (one of ' + ', '.join(sorted(WORK_KINDS)) + ')')
        return
    if wk.get('y') is not None and not (isinstance(wk['y'], (int, str)) and re.fullmatch(r'-?\d{1,4}s?', str(wk['y']))):
        D.bad(w, 'wk.y is the year it came out, such as 1952 or -400 (BCE), or leave it out')
    if set(wk) - {'a', 'w', 'k', 'y'}:
        D.bad(w, 'wk takes only a, w, k and y')
    amp = c.get('amp')
    if not (isinstance(amp, str) and 60 <= len(amp) <= 200):
        D.bad(w, 'amp says what the work strengthens in a reader (60 to 200 characters)')
    q = c.get('qt')
    if q is not None:
        if isinstance(q, dict) and isinstance(q.get('q'), str):
            if len(q['q'].split()) > 25 or len(q['q']) > 160:
                D.bad(w, 'a Wisdom quote is one short line: at most 25 words and 160 characters, the rest in our own words')
            if q.get('by') != wk['a']:
                D.bad(w, 'qt.by on a Wisdom card is the author, written as in wk.a')
    srcs = [x for x in (c.get('s') or []) if isinstance(x, list) and len(x) > 1 and str(x[1]).startswith('https://')]
    if not srcs:
        D.bad(w, 'a Wisdom card lists at least one https page about the work, read today, in s')
    wid = work_id(wk)
    if wid in today_works:
        D.bad(w, f'the same work as {today_works[wid]} today')
    today_works[wid] = w
    deepen = c.get('lv') in (2, 3) and c.get('ref')
    for e in past:
        if e['wk'] and e['wk'] == wid and not (deepen and c['ref'] == e['k']):
            D.bad(w, f'{wk["w"]} by {wk["a"]} already ran on {e["d"]} ({e["k"]}): choose another work, or go deeper with lv 2 or 3 and ref "{e["k"]}"')
            break
    aid = ' '.join(sorted(idea_stems(wk['a'])))
    lim = str(date.fromisoformat(str(D.d['date'])) - timedelta(days=30))
    for e in past:
        if e['a'] and e['a'] == aid and e['d'] >= lim and e['wk'] != wid:
            D.bad(w, f'{wk["a"]} already had a Wisdom card on {e["d"]}: the same author waits 30 days')
            break
    ky = {e['kd'] for e in past if e['d'] == yday and e['tp'] == 'wis'}
    if wk['k'] in ky:
        D.bad(w, f'yesterday’s Wisdom card was also a {wk["k"]}: turn between books, novels, biographies, essays, speeches and notes')


def list_ideas():
    """everything already taught, for whoever writes tomorrow's lessons: python3 scripts/check_day.py --ideas"""
    rows = past_lessons('9999')
    for e in sorted(rows, key=lambda e: (e['tp'] or '', e['d'])):
        extra = f'  [{e["wk"]}]' if e['wk'] else (f'  [{e["fs"]}]' if e['fs'] else '')
        print(f'{e["tp"]:6} {e["d"]}  {e["k"]:32} {e["i"] or "-":34} {e["t"]}{extra}')
    print('\nbuilt-in starter lessons in the app:')
    for t in starter_titles():
        print('  ' + t)
    print('\ntimeless library (lib/timeless.json), also taken:')
    for c in library_cards():
        print(f'  {c["key"]:32} {c.get("t", "")}')


def check_veda(D, w, c):
    """Shastras and Vedas (DATA-SPEC 5.4): a real verse, cited, in Devanagari with transliteration and meaning,
    and 2 to 5 key terms in Devanagari with transliteration and a short meaning."""
    vr = c.get('vr')
    if not isinstance(vr, dict):
        D.bad(w, 'a Shastras and Vedas card needs vr: the verse it teaches (DATA-SPEC 5.4)')
    else:
        dv, tr = vr.get('dv'), vr.get('tr')
        if not (isinstance(dv, list) and 1 <= len(dv) <= 4 and all(isinstance(x, str) and DEVA.search(x)
                                                                    and not re.search(r'[A-Za-z]', x) for x in dv)):
            D.bad(w, 'vr.dv is the verse in Devanagari: 1 to 4 lines, Devanagari only')
        if not (isinstance(tr, list) and isinstance(dv, list) and len(tr) == len(dv)
                and all(isinstance(x, str) and x.strip() and not DEVA.search(x) for x in tr)):
            D.bad(w, 'vr.tr is the transliteration (IAST), one Roman line for each Devanagari line')
        if not (isinstance(vr.get('en'), str) and 20 <= len(vr['en']) <= 420):
            D.bad(w, 'vr.en is the meaning in English (20 to 420 characters)')
        if not (isinstance(vr.get('src'), str) and VERSE_SRC.match(vr['src'])):
            D.bad(w, 'vr.src cites the verse as text name and number, such as "Rig Veda 1.164.46" or "Bhagavad Gita 2.47"')
        if vr.get('by') is not None and not (isinstance(vr['by'], str) and 3 <= len(vr['by']) <= 80):
            D.bad(w, 'vr.by credits the translation used (3 to 80 characters)')
    srcs = [x for x in (c.get('s') or []) if isinstance(x, list) and len(x) > 1 and str(x[1]).startswith('https://')]
    if len(srcs) < 2:
        D.bad(w, 'a Shastras and Vedas card lists at least 2 sources in s, where the verse text was checked (never from memory)')
    sk = c.get('sk')
    if not (isinstance(sk, list) and 2 <= len(sk) <= 5):
        D.bad(w, 'sk is 2 to 5 key terms, each [Devanagari, transliteration, short meaning]')
    else:
        for x in sk:
            if not (isinstance(x, list) and len(x) == 3 and all(isinstance(y, str) and y.strip() for y in x)):
                D.bad(w, 'each sk term is [Devanagari, transliteration, short meaning]')
            elif not DEVA.search(x[0]) or re.search(r'[A-Za-z]', x[0]):
                D.bad(w, f'sk term {x[0]!r}: the first part is the word in Devanagari')
            elif DEVA.search(x[1]) or DEVA.search(x[2]):
                D.bad(w, f'sk term {x[0]!r}: transliteration and meaning are in Roman script')
            elif len(x[0]) > 30 or len(x[1]) > 40 or not 3 <= len(x[2]) <= 80:
                D.bad(w, f'sk term {x[0]!r}: word <=30, transliteration <=40, meaning 3-80 characters')
    for f in ('t', 'hook', 'b', 'take', 'try'):
        if DEVA.search(str(c.get(f) or '')):
            D.bad(w, f'{f} stays in Roman script; Devanagari goes in vr.dv and sk only')


def check_pieces(D):
    for kind, i, c in cards(D.d):
        w = where(kind, i, c)
        news_like = kind in ('news', 'markets', 'world')
        st = c.get('st')
        if st is not None:
            if not news_like:
                D.bad(w, 'st (status tag) is for news, markets and world cards')
            elif not isinstance(st, str) or not 3 <= len(st) <= 24:
                D.bad(w, 'st is a status tag of 3 to 24 characters, such as "Early count" or "Not signed yet"')
        said = c.get('said')
        if said is not None:
            if not news_like or not isinstance(said, list) or not 1 <= len(said) <= 3:
                D.bad(w, 'said is 1 to 3 who-said-what lines, on news, markets or world cards')
            else:
                for x in said:
                    if not (isinstance(x, dict) and isinstance(x.get('by'), str) and 2 <= len(x['by']) <= 40
                            and isinstance(x.get('w'), str) and 10 <= len(x['w']) <= 140):
                        D.bad(w, 'each said line is {"by": who (2-40), "w": what they said in our words (10-140), "r": optional role or where (<=40)}')
                    elif re.search(r'[“”*]', x['w']) or len(str(x.get('r', ''))) > 40:
                        D.bad(w, 'said.w is a paraphrase: no quote marks or stars; said.r at most 40 characters')
                if not (c.get('s') or []):
                    D.bad(w, 'said lines need the sources they were read in, listed in s')
        sb = c.get('sb')
        if sb is not None:
            if kind != 'markets' or not isinstance(sb, list) or not 1 <= len(sb) <= 3:
                D.bad(w, 'sb (scoreboard) is 1 to 3 rows, on markets cards only')
            else:
                for r in sb:
                    if not (isinstance(r, dict) and isinstance(r.get('l'), str) and len(r['l']) <= 18 and isinstance(r.get('v'), str)
                            and len(r['v']) <= 10 and r.get('r') in SB_R and len(str(r.get('ex', ''))) <= 12 and len(str(r.get('n', ''))) <= 20):
                        D.bad(w, 'each sb row is {"l": label <=18, "v": actual <=10, "ex": expected <=12, "r": beat/miss/met, "n": note <=20}')
            if c.get('facts'):
                D.bad(w, 'a card with a scoreboard (sb) has no facts strip; the scoreboard takes its place')
        tm = c.get('term')
        if tm is not None and not (isinstance(tm, dict) and isinstance(tm.get('w'), str) and 2 <= len(tm['w']) <= 30
                                   and isinstance(tm.get('m'), str) and 10 <= len(tm['m']) <= 120 and '*' not in tm['m']):
            D.bad(w, 'term is {"w": the word (2-30), "m": its meaning in plain words (10-120)}')
        vs = ((c.get('dt') or {}).get('n') or {}).get('vs')
        if vs is not None and not (isinstance(vs, list) and len(vs) == 2 and all(isinstance(x, list) and len(x) == 2
                                   and len(str(x[0])) <= 22 and len(str(x[1])) <= 12 for x in vs)):
            D.bad(w, 'dt.n.vs is two [source, value] pairs (source <=22, value <=12) for sources that disagree')
        gl = c.get('gl')
        if gl is not None and not (kind == 'poems' and isinstance(gl, list) and 1 <= len(gl) <= 5 and all(
                isinstance(x, list) and len(x) == 2 and len(str(x[0])) <= 16 and len(str(x[1])) <= 24 for x in gl)):
            D.bad(w, 'gl (glossary) is 1 to 5 [word <=16, meaning <=24] pairs, on poems only')
        if kind in ('news', 'markets', 'world') and isinstance(c.get('take'), str) and len(c['take']) > 199:
            D.bad(w, 'take (Remember line) is at most 199 characters')


# ---------- listen mode script (DATA-SPEC 12) and story follow-ups (DATA-SPEC 9.1) ----------
LISTEN_ORDER = ['open', 'news', 'markets', 'world', 'lessons', 'poems', 'verse', 'close']
LISTEN_WPS = 2.3    # words a second, the measured pace of the spoken briefing (15 and 16 Dec)
LISTEN_MIN = 290    # seconds: 5 to 6 minutes (Shubham, 16 Dec), with a little room either way
LISTEN_MAX = 370
LISTEN_FROM = '2026-12-17'  # first day the length rule and a listen script are required
BRIEF_LESSONS_FROM = '2026-12-18'  # from here the lessons chapter covers exactly BRIEF_LESSONS lessons (DATA-SPEC 12)
BRIEF_LESSONS = 5
BRIEF_LESSON_MUST = ('macro', 'fin', 'wis')
SNAP_FROM = '2026-12-19'  # from here each snapshot tile's change agrees with yesterday's tile (DAILY-EDITION market rule)
# It starts a day after the market rule itself (18 Dec) because the comparison needs yesterday's tile made by the same rule.
XCHECK_FROM = '2026-12-18'  # from here every snapshot tile names the two sources its figure was checked against (x)
SNAP_TOL = 0.15           # percentage points, for rounding
FU_DAYS = 14
FU_KIND = {'news': 'news', 'markets': 'markets', 'world': 'world'}


def _card_numbers(c, d=None):
    out = set()
    for _, t in walk_strings(c):
        out |= _nums(t)
    for _, n in walk_numbers(c):
        out |= _nums(str(n))
    return out


def _rounds_to(m, n):
    try:
        sm, sn = re.fullmatch(r'(-?[\d.]+)([MBT]?)', m), re.fullmatch(r'(-?[\d.]+)([MBT]?)', n)
        if not sm or not sn or sm.group(2) != sn.group(2):
            return False
        dec = len(sn.group(1).split('.')[1]) if '.' in sn.group(1) else 0
        return round(float(sm.group(1)), dec) == float(sn.group(1)) or round(float(sm.group(1))) == float(sn.group(1))
    except ValueError:
        return False


def check_listen(D):
    d = D.d
    L = d.get('listen')
    if L is None:
        if str(d.get('date', '')) >= LISTEN_FROM:
            D.bad('listen', 'every day from 17 Dec has a listen script (the spoken briefing, DATA-SPEC 12)')
        return  # older days: the briefing script falls back to a plainer one built from the cards
    if not isinstance(L, dict) or not isinstance(L.get('parts'), list):
        D.bad('listen', 'must be {"parts": [...]}')
        return
    P = L['parts']
    if set(L) - {'parts'}:
        D.bad('listen', f'unknown fields: {", ".join(sorted(set(L) - {"parts"}))}')
    if not 4 <= len(P) <= 40:
        D.bad('listen', f'has {len(P)} parts; allowed 4-40')
    byk = {c.get('key'): (kind, c) for kind, i, c in cards(d)}
    last, words, used = -1, 0, set()
    for i, p in enumerate(P):
        w = f'listen.parts[{i}]'
        if not isinstance(p, dict):
            D.bad(w, 'must be an object')
            continue
        if set(p) - {'ch', 'to', 'say'}:
            D.bad(w, f'unknown fields: {", ".join(sorted(set(p) - {"ch", "to", "say"}))}')
        ch, to, say = p.get('ch'), p.get('to'), p.get('say')
        if ch not in LISTEN_ORDER:
            D.bad(w, f'ch {ch!r} must be one of {", ".join(LISTEN_ORDER)}')
            continue
        o = LISTEN_ORDER.index(ch)
        if o < last:
            D.bad(w, f'chapter {ch} is out of order; the order is {" > ".join(LISTEN_ORDER)}')
        last = max(last, o)
        if not isinstance(say, str) or not say.strip() or len(say) > 700:
            D.bad(w, 'say must be text, 1-700 characters')
            continue
        if '*' in say or re.search(r'https?://', say):
            D.bad(w, 'say is spoken: no *markup* and no links')
        words += len(say.split())
        if ch in ('open', 'close'):
            if to is not None:
                D.bad(w, f'{ch} names no card')
            if _nums(say) - {str(int(dd)) for dd in [d.get('date', '0000-00-00')[8:]] if dd.isdigit()}:
                D.bad(w, f'{ch} must not carry figures; numbers belong to the cards they come from')
            continue
        if not isinstance(to, str) or to not in byk:
            D.bad(w, f'to {to!r} is not a card key on this day')
            continue
        if to in used:
            D.bad(w, f'{to} is read twice; each card gets one part')
        used.add(to)
        kind, c = byk[to]
        want = 'lessons' if ch == 'verse' else ch
        if kind != want:
            D.bad(w, f'{to} is a {kind} card but sits in the {ch} chapter')
        if ch == 'verse' and not (c.get('tp') == 'veda' and isinstance(c.get('vr'), dict)):
            D.bad(w, f'the verse chapter must point to a Shastras and Vedas card with vr; {to} has none')
        if ch == 'verse' and DEVA.search(say) and any(str(x).strip() and str(x).strip() in say for x in (c.get('vr') or {}).get('dv') or []):
            D.bad(w, 'the shloka itself is read from the card (vr.dv); say holds only its meaning and how to use it')
        have = _card_numbers(c)
        # a figure may be spoken rounded (494.33 -> 494, 1.52 -> 1.5), never changed
        extra = [n for n in sorted(_nums(say) - have) if not any(_rounds_to(m, n) for m in have)]
        if extra:
            D.bad(w, f'figure {", ".join(extra[:3])} is not on card {to}; never add a number the card does not have')
    if P and P[0].get('ch') != 'open' or P and P[-1].get('ch') != 'close':
        D.bad('listen', 'starts with an open part and ends with a close part')
    if not any(isinstance(p, dict) and p.get('ch') == 'verse' for p in P) and any(c.get('tp') == 'veda' for _, _, c in cards(d)):
        D.bad('listen', 'has no verse part though the day has a Shastras and Vedas card')
    if str(d.get('date', '')) >= BRIEF_LESSONS_FROM:
        les = [p.get('to') for p in P if isinstance(p, dict) and p.get('ch') == 'lessons' and p.get('to') in byk]
        tps = [byk[k][1].get('tp') for k in les]
        if len(set(les)) != BRIEF_LESSONS:
            D.bad('listen', f'the lessons chapter covers {len(set(les))} lessons; it covers exactly {BRIEF_LESSONS}: the Economics, '
                            f'Finance and Wisdom lessons and the two most tied to today\'s news (DATA-SPEC 12)')
        for t in BRIEF_LESSON_MUST:
            if t not in tps:
                D.bad('listen', f'the lessons chapter must include the day\'s {t} lesson')
        if 'veda' in tps:
            D.bad('listen', 'the Shastras and Vedas lesson is read in the verse chapter, not the lessons chapter')
    est = words / LISTEN_WPS + 0.6 * len(P)
    if str(d.get('date', '')) >= LISTEN_FROM:
        if not LISTEN_MIN <= est <= LISTEN_MAX:
            D.bad('listen', f'about {round(est)} s when read ({words} words in {len(P)} parts); the briefing runs 5 to 6 minutes, '
                            f'so write about {int((LISTEN_MIN + 10 - 0.6 * len(P)) * LISTEN_WPS)} to {int((LISTEN_MAX - 15 - 0.6 * len(P)) * LISTEN_WPS)} words (DATA-SPEC 12)')
    elif est > 360 * 1.12:
        D.bad('listen', f'about {round(est)} s when read; keep it under 360 s')


def check_snapshot_vs_yesterday(D):
    """Each snapshot tile's change (c) is the move from the level on yesterday's tile, so every day uses the same
    instrument and the same kind of close for each tile (DAILY-EDITION, market figures). A tile whose level is the same
    as yesterday's (no new session: weekend or holiday) is left alone."""
    d = D.d
    ds = str(d.get('date', ''))
    if ds < SNAP_FROM:
        return
    try:
        yd = (date.fromisoformat(ds) - timedelta(days=1)).isoformat()
    except ValueError:
        return
    yp = os.path.join(DATA, f'day-{yd}.json')
    if not os.path.exists(yp) or os.path.abspath(yp) == os.path.abspath(D.path):
        return

    def tiles(day):
        for c in (day.get('markets') or [])[:1]:
            v = c.get('v') if isinstance(c, dict) else None
            if isinstance(v, dict) and v.get('k') == 'snapshot':
                return {t.get('l'): t for t in v.get('tiles') or [] if isinstance(t, dict)}
        return {}
    try:
        y = tiles(json.load(open(yp, encoding='utf-8')))
    except Exception:
        return
    for l, t in tiles(d).items():
        p = y.get(l)
        try:
            v, c, pv = float(t['v']), float(t['c']), float(p['v'])
        except (TypeError, KeyError, ValueError):
            continue
        if not pv or v == pv:
            continue
        implied = (v / pv - 1) * 100
        if abs(implied - c) > SNAP_TOL:
            D.bad(f'markets[0] tile {l}', f'change {c:+.2f}% does not match the move from yesterday\'s tile ({pv} to {v} is '
                                         f'{implied:+.2f}%); use the same instrument and the same official close as yesterday')


def check_snapshot_sources(D):
    """From XCHECK_FROM every snapshot tile carries x: the two pages its figure was read from today, each as
    [publisher, https address, the figure on that page], from two different sites, both agreeing with v
    (DAILY-EDITION market rule 3). On 17 Dec a gold tile was read from a page that showed a different figure from
    the official settlement; naming both readings makes the hand cross-check visible and checkable."""
    d = D.d
    if str(d.get('date', '')) < XCHECK_FROM:
        return
    m = (d.get('markets') or [None])[0]
    v = m.get('v') if isinstance(m, dict) else None
    if not isinstance(v, dict) or v.get('k') != 'snapshot':
        return
    for t in v.get('tiles') or []:
        if not isinstance(t, dict):
            continue
        w = f'markets[0] tile {t.get("l")}'
        x = t.get('x')
        if not isinstance(x, list) or len(x) != 2 or not all(isinstance(e, list) and len(e) == 3 for e in x):
            D.bad(w, 'needs x: the two pages its figure was checked against, as [publisher, https address, figure on '
                     'that page] (DAILY-EDITION market rule 3, DATA-SPEC 8.1)')
            continue
        hosts = []
        for e in x:
            name, url, fig = e
            if not isinstance(name, str) or not name.strip() or not isinstance(url, str) or not url.startswith('https://'):
                D.bad(w, f'x entry {e!r} needs a publisher name and an https address')
                continue
            if CACHE_HOST.match(url):
                D.bad(w, f'x address {url} is a cache, archive or proxy copy; read the page itself')
            hosts.append(re.sub(r'^www\.', '', url.split('/')[2].lower()))
            try:
                tv, fv, dec = float(t.get('v')), float(str(fig).replace(',', '').lstrip('$')), int(t.get('dec') or 0)
            except (TypeError, ValueError):
                D.bad(w, f'x entry for {name} needs the figure that page shows, as a number')
                continue
            tol = max(10 ** -dec, 0.0005 * abs(tv))
            if abs(fv - tv) > tol + 1e-9:
                D.bad(w, f'{name} shows {fv} but the tile says {tv}: read a third source and use the figure two of them '
                         f'share (DAILY-EDITION market rule 3)')
        if len(hosts) == 2 and hosts[0] == hosts[1]:
            D.bad(w, 'the two x sources are the same site; check the figure against a second, different site')


# ---------- insight on the card face (Shubham, 17 Dec: cards other than markets felt vague and shallow) ----------
# The timeline shows a news or world card as: headline, the FIRST SENTENCE of b, the picture, and up to 3 fact
# tiles; a lesson as: hook and headline. That face must carry the substance (DAILY-EDITION "Insight on every card").
INSIGHT_FROM = '2026-12-18'
FACE_MIN, FACE_MAX = 90, 240
WHY_MIN = 80
GENERIC = re.compile(r"remains? to be seen|time will tell|only time will|raises? the stakes|could have (?:wide|far)[- ]?\w* ?implications|"
                     r"(?:is|are|being) (?:closely )?watched|watched closely|a sign of the times|significant development|"
                     r"important development|underscores? the|highlights? the (?:importance|need)|sends? a (?:strong )?message|"
                     r"a reminder that|in a major move|it is worth noting|game[- ]changer|amid growing|"
                     r"all eyes (?:are|will be) on|in the spotlight|"
                     r"marks a (?:new|major) (?:chapter|milestone)|a new era|more than meets the eye", re.I)
# teasers hold back the point; the face gives it (headline, hook and the face line only)
TEASER = re.compile(r"read on\b|find out (?:why|how|what)|here'?s (?:why|how|what)|you won'?t believe|what happens next|"
                    r"the answer may surprise|keep reading|stay tuned", re.I)


def face_sents(t):
    """The app's own sentence split (src/js/12-overlays..., sents), so the checker sees the face line the reader sees."""
    x = str(t or '').strip()
    x = re.sub(r'(\d)\.(\d)', '\\1\u2024\\2', x)
    x = re.sub(r'\b(U\.S|U\.K|U\.N|e\.g|i\.e|vs|Mr|Mrs|Ms|Dr|St|No|Inc|Ltd|Co)\.', lambda m: m.group(0).replace('.', '\u2024'), x)
    if not x:
        return []
    out = [z.replace('\u2024', '.').strip() for z in (re.findall(r'[^.!?]+(?:[.!?]+["”’)]?|$)', x) or [x])]
    m = []
    for q in [z for z in out if z]:
        if m and (len(q) < 28 or re.match(r'^[a-z]', q)):
            m[-1] += ' ' + q
        else:
            m.append(q)
    return m


def _words(t):
    return {w for w in WORD.findall(str(t).lower()) if len(w) > 2 and w not in STOP}


def check_insight(D):
    d = D.d
    if str(d.get('date', '')) < INSIGHT_FROM:
        return
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        for path, t in walk_strings(c):
            if re.sub(r'\[\d+\]', '', path.split('.')[-1]) in ('k', 'key', 'p', 'f', 'set', 'sky', 's', 'fx', 'ty', 'tp', 'tone', 'mood', 'ic', 'prop', 'to', 'ref'):
                continue
            m = GENERIC.search(t)
            if m:
                D.bad(w, f'{path}: “{m.group(0)}” is a stock phrase that says nothing; state the fact or what it means instead')
        for f in ('t', 'hook'):
            m = TEASER.search(str(c.get(f) or ''))
            if m:
                D.bad(w, f'{f}: “{m.group(0)}” teases instead of telling; give the point itself on the card face')
        if kind in ('news', 'world'):
            face = (face_sents(c.get('b')) or [''])[0]
            m = TEASER.search(face)
            if m:
                D.bad(w, f'b: “{m.group(0)}” teases instead of telling; give the point itself on the card face')
            if not FACE_MIN <= len(face) <= FACE_MAX:
                D.bad(w, f'the first sentence of b is the line the timeline shows ({len(face)} characters); it gives the concrete '
                         f'what, who and how much in {FACE_MIN} to {FACE_MAX} characters')
            facts = c.get('facts') or []
            if not (isinstance(facts, list) and 2 <= len(facts) <= 3):
                D.bad(w, 'a news or world card shows 2 or 3 fact tiles under its picture (the key numbers and names a reader takes away)')
            elif not any(re.search(r'\d', str(f[1])) for f in facts if isinstance(f, list) and len(f) > 1):
                D.bad(w, 'at least one fact tile carries a figure (an amount, a count, a date or a share)')
            why = c.get('why')
            if not (isinstance(why, str) and len(why) >= WHY_MIN):
                D.bad(w, f'why says what the story means and for whom, in {WHY_MIN} to 259 characters')
            v = c.get('v')
            if isinstance(v, dict) and v.get('k') == 'stat' and v.get('of') is None:
                D.bad(w, 'a lone stat chart tells the reader little; show the figure against something (of, bars, split, line, '
                         'steps with figures) so the chart explains the story')
            a = c.get('art')
            if isinstance(a, dict) and a.get('s') == 'kit':
                text = ' '.join(str(x) for x in (c.get('t'), c.get('b'), c.get('why'), c.get('facts'), c.get('dt')))
                tw = _words(text)
                labels = [str(p.get('l')) for p in a.get('parts') or [] if isinstance(p, dict) and p.get('l')]
                good = [l for l in labels if _words(l) & tw or re.search(r'\d', l)]
                if len(good) < 2:
                    D.bad(w, 'a composed picture explains the story: at least 2 parts carry labels taken from the story’s own facts '
                             '(who, what, how many), not just flags and figures')
        if kind == 'lessons':
            hook = str(c.get('hook', ''))
            ss = face_sents(hook)
            if ss and all(x.rstrip('"”’)').endswith('?') for x in ss):
                D.bad(w, 'the hook is the lesson’s face: state the insight itself (one plain claim), not only a question')


def check_follow_ups(D):
    d = D.d
    ds = d.get('date')
    if not isinstance(ds, str):
        return
    for kind, i, c in cards(d):
        fu = c.get('fu')
        if fu is None:
            continue
        w = where(kind, i, c)
        if kind not in FU_KIND:
            D.bad(w, 'only news, markets and world cards can follow up an earlier story')
            continue
        if not isinstance(fu, dict) or set(fu) - {'d', 'k'} or not isinstance(fu.get('d'), str) or not isinstance(fu.get('k'), str):
            D.bad(w, 'fu must be {"d": "YYYY-MM-DD", "k": "earlier card key"}')
            continue
        try:
            gap = (date.fromisoformat(ds) - date.fromisoformat(fu['d'])).days
        except ValueError:
            D.bad(w, f'fu.d {fu["d"]!r} is not a date')
            continue
        if not 1 <= gap <= FU_DAYS:
            D.bad(w, f'fu.d must be an earlier day within {FU_DAYS} days')
            continue
        f = os.path.join(DATA, f'day-{fu["d"]}.json')
        if not os.path.exists(f):
            D.bad(w, f'fu.d {fu["d"]}: no such day file')
            continue
        try:
            p = json.load(open(f, encoding='utf-8'))
        except Exception:
            D.bad(w, f'fu.d {fu["d"]}: day file unreadable')
            continue
        old = next((c2 for k2, _, c2 in cards(p) if c2.get('key') == fu['k'] and k2 == kind), None)
        if old is None:
            D.bad(w, f'fu.k {fu["k"]!r} is not a {kind} card on {fu["d"]}')
            continue
        if fu['k'] == c.get('key'):
            D.bad(w, 'a follow-up gets its own new key')
        new_txt = ' '.join(str(c.get(f) or '') for f in ('t', 'b', 'why'))
        old_figs = set()
        for _, t in walk_strings({k: old.get(k) for k in ('t', 'b', 'why', 'facts')}):
            old_figs |= _nums(t)
        yr = re.compile(r'(19|20)\d\d$')
        rep = sorted(n for n in _nums(new_txt) & old_figs if not yr.match(n))
        if rep:
            D.bad(w, f'repeats {", ".join(rep[:3])} from {fu["k"]} on {fu["d"]}; a follow-up says only what changed (DATA-SPEC 9.1)')


# ---------- the quality gate (Shubham, 18 Dec: "only a good day reaches the app, whichever AI writes it") ----------
# From GATE_FROM, rules that used to need judgement but a script can measure (QUALITY-RULES 12):
# two sites per story, fresh sources, no story told again from an old page, one figure on one card, real Hinglish,
# and the writer's self-score against the gold cards (docs/GOLD.md). --live also opens every source page.
GATE_FROM = '2026-12-19'
FRESH_DAYS = 4          # a news or world card's newest dated source is at most this many days older than the day
SITE_CARDS_MAX = 3      # one site is a source on at most this many news and world cards a day
SELF_KEYS = ('story', 'picture', 'depth', 'hinglish', 'verse')
SELF_MIN = 4            # the writer publishes only a day it rates at least 4 against the gold cards on every point
HINDI_PART_MIN = 0.25   # each briefing part: at least this share of its letters in Devanagari
HINDI_ALL = (0.45, 0.92)  # the whole briefing: Hindi in Devanagari with English words in Roman (DATA-SPEC 12)
ROMAN_HINDI = set('hai hain aur ka ki ke ko se mein nahi nahin yeh ye woh kya tha thi bhi lekin aap hum karo kar raha '
                  'rahi gaya gayi diya liya hota hoti sakta sakte jab tab apna apni apne kyunki yahan wahan'.split())
# From BRIEF_EN_FROM (Shubham, 21 Dec: listeners from the South and others who know little Hindi could not follow the
# briefing): news, markets, world, lessons, open, close and the verse's meaning are mostly English, about 80%, with Hindi
# only as short, common words anyone across India knows (अच्छा, मतलब, यानी), still in Devanagari for the voice. A poem
# is read in its original lines, then its meaning in plain English (its en); the shloka is read from vr.dv, then its
# meaning in English (DATA-SPEC 12).
BRIEF_EN_FROM = '2026-12-22'
BRIEF_HI_PART_MAX = 0.30    # each part: at most this share of its words in Hindi (Devanagari)
BRIEF_HI_ALL = (0.05, 0.25)  # those parts together: Hindi words between these shares, so it stays Hinglish, mostly English
BRIEF_HI_RUN = 3            # at most this many Hindi words in a row: short common words, never a Hindi sentence
# From BRIEF_MIX_FROM (Shubham, 23 Dec: "95% is English only ... that is not acceptable. I wanted 60-40", then "60% English, 40%
# Hindi. And when it comes to poems, shairis, and slokas, it needed to be mostly Hindi. Means 90 to 10") the mix is counted
# twice, so that one never hides the other: the talking chapters (open, news, markets, world, lessons, close) and the
# poems and verse chapters. It replaces the BRIEF_EN_FROM mix from that day, on his word.
BRIEF_MIX_FROM = '2026-12-23'
MIX_TALK = (0.37, 0.43)       # all the talking parts together: Hindi words, about 40%
MIX_TALK_PART = (0.27, 0.53)  # each talking part, so the Hindi is spread and not kept for one part
MIX_RUN = (8, 9)              # in a talking part: at most this many Hindi, and this many English, words in a row
MIX_VERSE = (0.86, 0.95)      # the poems and verse parts together: Hindi words, about 90% (Sanskrit counts as Hindi)
MIX_VERSE_PART = 0.80         # each of them at least this
BRIEF_TOKEN = re.compile(r"[A-Za-z]+(?:['’][A-Za-z]+)?|[\u0900-\u0963\u0971-\u097F]+")
URL_DATE = re.compile(r'(?<!\d)(20\d\d)[/-](0[1-9]|1[0-2])[/-](0[1-9]|[12]\d|3[01])(?!\d)')
TWO_PART_SUFFIX = {'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'co.in', 'gov.in', 'nic.in', 'org.in', 'ac.in', 'com.au', 'net.au',
                   'org.au', 'gov.au', 'co.nz', 'co.jp', 'co.za', 'com.br', 'com.cn', 'com.sg', 'com.hk', 'com.pk', 'com.tr',
                   'co.kr', 'com.mx', 'com.ar', 'co.ke', 'com.ng', 'com.my', 'com.ph', 'co.id', 'com.bd', 'com.np', 'gov.cn'}
DEC3 = re.compile(r'^\d+\.\d+$')


def site_of(url):
    """The site a page belongs to: its registrable domain (www.bbc.co.uk and news.bbc.co.uk are one site)."""
    m = re.match(r'https://([^/:?#]+)', str(url))
    if not m:
        return ''
    parts = m.group(1).lower().rstrip('.').split('.')
    n = 3 if len(parts) >= 3 and '.'.join(parts[-2:]) in TWO_PART_SUFFIX else 2
    return '.'.join(parts[-n:])


def _norm_url(u):
    return re.sub(r'[#?].*$', '', str(u)).rstrip('/').lower().replace('://www.', '://')


def card_urls(c):
    """Every source page a card names: s, dt.s and a snapshot tile's x."""
    out = []
    for _, t in walk_strings({k: c.get(k) for k in ('s', 'dt', 'v')}):
        if t.startswith('https://') and t not in out:
            out.append(t)
    return out


def url_date(u):
    m = URL_DATE.search(str(u))
    if not m:
        return None
    try:
        return date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    except ValueError:
        return None


# ---------- the picture carries the insight (Shubham, 18 Dec: "every card should have a meaning") ----------
# DAILY-EDITION "A picture that says something", DATA-SPEC 6.7, QUALITY-RULES 4a. From PICTURE_FROM every card has
# `see`, one plain sentence drawn on the picture that says what it shows and what that means; a lesson carries a
# diagram `v`; every chart is one the line-art app really draws (not an icon); a poem's motif is one the app draws;
# and no picture text is cut short. `see` holds no digits: each figure already lives in one place, and see says
# what it means.
PICTURE_FROM = '2026-12-19'
SEE_MIN, SEE_MAX = 40, 110
UNMK = re.compile(r'\*([^*\n]{1,60})\*')


def wrap_lines(t, fs, w):
    """The app's own line wrap (src/js/15t-line-kit.js, lWrap): words onto lines of w / (fs x 0.56) characters."""
    cpl = max(6, int(w // (fs * .56)))
    L, cur = [], ''
    for x in UNMK.sub(r'\1', str(t or '')).split():
        if len((cur + ' ' + x).strip()) > cpl and cur:
            L.append(cur)
            cur = x
        else:
            cur = (cur + ' ' + x).strip()
    if cur:
        L.append(cur)
    return L


def see_room(kind, c):
    """(font size, width, most lines) the app gives `see` on this card (SC.line in 15t-line-kit.js; keep in step)."""
    k = (c.get('v') or {}).get('k')
    if kind == 'poems':
        return 10.5, 186, 3
    if k in ('steps', 'quad', 'levers', 'tri', 'cycle', 'balance'):
        return (12, 316, 3) if kind == 'lessons' else (11.5, 292, 3)
    return 12, 150, 6


def check_picture(D):
    d = D.d
    if str(d.get('date', '')) < PICTURE_FROM:
        return
    line_charts = set(VOCAB.get('lineCharts') or [])
    motifs = set(VOCAB.get('poemMotifs') or [])
    fields = set(VOCAB.get('cardFields') or [])
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        lost = sorted(set(c) - fields) if fields else []
        if lost:
            D.bad(w, f'the app drops these fields when it loads the day, so they never show: {", ".join(lost)} '
                     '(a new card field must be added to san() in src/js/13-ranking…js; vocab cardFields)')
        see = c.get('see')
        if not isinstance(see, str) or not see.strip():
            D.bad(w, 'see is missing: one plain sentence on the picture saying what it shows and what that means (DATA-SPEC 6.7)')
        else:
            if not SEE_MIN <= len(see) <= SEE_MAX:
                D.bad(w, f'see is {len(see)} characters; {SEE_MIN} to {SEE_MAX}')
            if re.search(r'\d', see):
                D.bad(w, 'see has a digit; the figure lives in the chart or the text, and see says what it means')
            if '?' in see:
                D.bad(w, 'see asks a question; it states what the picture shows')
            for rx, what in ((GENERIC, 'an empty stock phrase'), (TEASER, 'a teaser')):
                m = rx.search(see)
                if m:
                    D.bad(w, f'see uses {what}: {m.group(0)!r}')
            fs, wd, mx = see_room(kind, c)
            L = wrap_lines(see, fs, wd)
            if len(L) > mx:
                D.bad(w, f'see needs {len(L)} lines on the picture, which has room for {mx}, so the app cuts it: {" / ".join(L)}')
        if kind == 'poems':
            m = (c.get('art') or {}).get('m')
            if m not in motifs:
                D.bad(w, f'poem motif art.m {m!r} is not one the app draws ({", ".join(sorted(motifs))})')
            continue
        v = c.get('v')
        if not isinstance(v, dict) or not v.get('k'):
            D.bad(w, 'no picture chart v: ' + ('a lesson needs a diagram (steps or quad for an idea without numbers, or tri, cycle or balance when the idea has that shape)'
                                            if kind == 'lessons' else 'the picture needs the story\u2019s chart'))
            continue
        if v['k'] not in line_charts:
            D.bad(w, f'chart kind {v["k"]!r} is drawn only as an icon in the app; use one of {", ".join(sorted(line_charts))}')
        if v['k'] == 'quad':
            for it in v.get('items') or []:
                cap = it.get('s') if isinstance(it, dict) else None
                if cap and len(wrap_lines(cap, 8, 59)) > 2:
                    D.bad(w, f'quad caption {cap!r} needs more than 2 lines in its box, so the app cuts it (about 13 characters a line)')

# ---------- plain English (Shubham, 21 Dec: "the explanation is very tough to follow ... I am getting lost") ----------
# From PLAIN_FROM every card's everyday text (the Standard level: t aside, hook, b, why, you, rl.s, a lesson's take, try and
# sections, one.b, a Wait, what? fact) is written so a 14-year-old follows it on one read: short sentences with one idea
# each, the point first, every hard word explained the first time, one thing to try today. Poems and the verse card keep
# their own words; the Expert level (rl.x, xp) may go deeper (DATA-SPEC 3.23, QUALITY-RULES 15).
PLAIN_FROM = '2026-12-22'
PLAIN_SENT_MAX = 24      # words in any one sentence
PLAIN_SENT_MEAN = 16     # average words a sentence, over a card's everyday text
PLAIN_GRADE_MAX = 8.0    # Flesch-Kincaid grade of a card's everyday text (names left out): a 14-year-old reads it
PLAIN_OPEN = (6, 20)     # words in b's first sentence, which says what happened or what the idea is
PLAIN_OPEN_BAN = re.compile(r'^(Following|Despite|Amid|Amidst|Developed by|Even as|Against|In a move|Citing|Buoyed|Spurred|'
                            r'Notwithstanding|Having|Building on|On the back of|In the wake of)\b', re.I)
PLAIN_TRY_WHEN = re.compile(r'\b(today|tonight|this morning|this evening|this afternoon|this week|tomorrow|next time|'
                            r'the next time|when you|next)\b', re.I)
PLAIN_EXPLAINED = re.compile(r'\b(means|meaning|mean|that is|i\.e\.|in other words|is when|are when|which is|which are|'
                             r'is a|is the|are the|is how|or simply|works like|is like|are like|called|known as)\b|\(', re.I)
# words that stop a reader who is not in the trade, unless the same or the next sentence says what they mean
PLAIN_JARGON = re.compile(r'\b(capital flows?|capital flight|exchange rates?|peg(?:ged|s)?|currency pegs?|yields?|bond yields?|'
                          r'carry trades?|liquidity|arbitrage|contagion|benchmark|consolidation|fiscal|monetary|'
                          r'quantitative|tightening|easing|basis points?|bps|derivatives?|leverage|leveraged|volatility|'
                          r'hedg(?:e|es|ing|ed)|equit(?:y|ies)|treasur(?:y|ies)|sovereign|deficit|surplus|inflation|deflation|'
                          r'recession|stagflation|GDP|margins?|valuations?|dividends?|earnings|outflows?|inflows?|reserves|'
                          r'central bank|repo rate|policy rate|rate hike|rate cut|tariffs?|sanctions|ceasefire|coalition|'
                          r'algorithm|neural network|cryptograph\w*|hash(?:es|ing)?|encryption|protocol|latency|bandwidth|'
                          r'dataset|training data|parameters|inference|retrieval|embedding|regression|overfitting|'
                          r'heuristics?|cognitive|bias|paradox|equilibrium|incentives?|externalit(?:y|ies)|elasticity|'
                          r'marginal|opportunity cost|utility|axiom|theorem|probability|distribution|median|logarithm\w*|'
                          r'electrochemi\w*|oxidation|electrolyte|catalyst|molecules?|photosynthesis|metabolism|'
                          r'evolution(?:ary)?|ecosystems?|biodiversity|emissions|albedo|troposphere|stratosphere|'
                          r'jet stream|pressure gradient|velocity|momentum|friction|kinetic|thermodynamic\w*|'
                          r'echolocation|frequency|wavelength|ultrasonic|epistemolog\w*|empiric\w*|induction|deduction|'
                          r'utilitarian\w*|deontolog\w*|autonomy|jurisdiction|indictment|plaintiff|injunction|'
                          r'dewatering|borehole|methane|pathogen|antibod(?:y|ies)|contacts|transmission|incubation)\b', re.I)
PLAIN_SKIP_TP = {'veda'}


def _plain_sents(t):
    t = re.sub(r'\s+', ' ', _plain(t)).strip()
    if not t:
        return []
    t = re.sub(r'(?<=\b[A-Z])\.(?=[A-Z]\.)|(?<=\bU)\.(?=S\b)|(?<=\bMr)\.|(?<=\bDr)\.|(?<=\bMrs)\.|(?<=\bvs)\.|(?<=\bSt)\.', '', t)
    return [x.strip() for x in re.split(r'(?<=[.!?;])\s+|(?<=[.!?])$', t) if x.strip()]


def _plain_wordlist(t):
    return re.findall(r"[A-Za-z][A-Za-z'’\-]*|\d[\d,.%]*", _plain(t))


def _plain_syl(w):
    w = w.lower().strip("'’-")
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    w = re.sub(r'(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$', '', w)
    w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))


def _plain_grade(sents):
    """Flesch-Kincaid grade over these sentences. Figures and capitalised names inside a sentence are left out of the
    syllable count, since a long place name is not hard English; they still count as words for sentence length."""
    nw = ns = sy = sw = 0
    for x in sents:
        ws = _plain_wordlist(x)
        if not ws:
            continue
        ns += 1
        nw += len(ws)
        for i, w in enumerate(ws):
            if w[0].isdigit() or (i and w[0].isupper()) or (w.isupper() and len(w) > 1):
                continue
            sy += _plain_syl(w)
            sw += 1
    if not ns or not sw:
        return 0.0, 0.0
    return 0.39 * nw / ns + 11.8 * sy / sw - 15.59, nw / ns


def _plain_texts(kind, c):
    """(name, text) of a card's everyday text, and whether each piece is a list item."""
    out = [('hook', c.get('hook')), ('b', c.get('b')), ('why', c.get('why')), ('you', c.get('you')),
           ('rl.s', (c.get('rl') or {}).get('s') if isinstance(c.get('rl'), dict) else None)]
    if kind == 'timeless' and isinstance(c.get('ask'), dict):
        out.append(('ask.a', c['ask'].get('a')))
    if kind == 'lessons':
        out += [('take', c.get('take')), ('try', c.get('try'))]
        for sk, sec in (c.get('dt') or {}).items() if isinstance(c.get('dt'), dict) else []:
            if isinstance(sec, dict):
                out.append((f'dt.{sk}.p', sec.get('p')))
                for k, x in enumerate(sec.get('pts') or []):
                    out.append((f'dt.{sk}.pts[{k}]', x))
    if isinstance(c.get('mine'), dict):
        out += [(f'mine.{k}', v) for k, v in c['mine'].items()]
    out += [(f'links[{k}].r', l.get('r')) for k, l in enumerate(c.get('links') or []) if isinstance(l, dict)]
    return [(n, str(t)) for n, t in out if isinstance(t, str) and t.strip()]


def _plain_card(D, w, kind, c, opening=True):
    texts = _plain_texts(kind, c)
    gl = {_plain(g[0]).lower() for g in c.get('gloss') or [] if isinstance(g, list) and g}
    allsents, explained = [], set()
    for name, t in texts:
        ss = _plain_sents(t)
        allsents += ss
        for k, x in enumerate(ss):
            n = len(_plain_wordlist(x))
            if n > PLAIN_SENT_MAX:
                D.bad(w, f'{name}: a sentence of {n} words ({x[:50]!r}...); keep each sentence to one idea, {PLAIN_SENT_MAX} words '
                         f'at most (plain English, DATA-SPEC 3.23)')
            if name in ('hook', 'b', 'why', 'take', 'rl.s', 'you') or name.startswith('dt.'):
                for m in PLAIN_JARGON.finditer(_plain(x)):
                    term = m.group(0).lower()
                    if m.start() > 0 and m.group(0)[0].isupper() and not m.group(0).isupper():
                        continue  # a name (Sextus Empiricus), not the word
                    if term in explained or any(term in g or g in term for g in gl):
                        continue
                    near = x + ' ' + (ss[k + 1] if k + 1 < len(ss) else '')
                    if PLAIN_EXPLAINED.search(near):
                        explained.add(term)
                        continue
                    D.bad(w, f'{name}: “{m.group(0)}” is a hard word for a reader outside the trade; say what it means in '
                             f'the same or the next sentence (“... which means ...”), make it the card’s gloss, or use a plain word')
                    explained.add(term)
    t = c.get('t')
    if isinstance(t, str):  # the headline: no hard word the card does not explain
        for m in PLAIN_JARGON.finditer(_plain(t)):
            term = re.sub(r's$', '', m.group(0).lower())
            if (m.start() > 0 and m.group(0)[0].isupper() and not m.group(0).isupper()) \
                    or any(term == re.sub(r's$', '', x) for x in explained) or any(term in g or g in term for g in gl):
                continue
            D.bad(w, f't: “{m.group(0)}” in the headline is a hard word the card never explains; use a plain word or explain it in b')
            break
    g, mean = _plain_grade(allsents)
    if mean > PLAIN_SENT_MEAN:
        D.bad(w, f'its sentences average {mean:.1f} words; plain English averages {PLAIN_SENT_MEAN} or fewer (DATA-SPEC 3.23)')
    if g > PLAIN_GRADE_MAX:
        D.bad(w, f'it reads at grade {g:.1f}; write so a 14-year-old follows it on one read (grade {PLAIN_GRADE_MAX:.0f} or '
                 f'lower): shorter sentences, everyday words (DATA-SPEC 3.23)')
    b = c.get('b')
    if opening and isinstance(b, str) and b.strip():
        first = (_plain_sents(b) or [''])[0]
        n = len(_plain_wordlist(first))
        if not PLAIN_OPEN[0] <= n <= PLAIN_OPEN[1]:
            D.bad(w, f'b opens with a sentence of {n} words; its first sentence says what happened or what the idea is, in '
                     f'{PLAIN_OPEN[0]} to {PLAIN_OPEN[1]} words')
        if PLAIN_OPEN_BAN.search(first.strip()):
            D.bad(w, f'b opens with a lead-in clause ({first.split()[0]} ...); open with what happened or what the idea is')


def check_plain(D):
    d = D.d
    if str(d.get('date', '')) < PLAIN_FROM:
        return
    for kind, i, c in all_cards(d):
        if kind == 'poems' or c.get('tp') in PLAIN_SKIP_TP:
            continue
        w = where(kind, i, c)
        _plain_card(D, w, kind, c)
        if kind == 'lessons':
            t = c.get('try')
            if not isinstance(t, str) or not t.strip():
                D.bad(w, 'a lesson ends with try: one thing to do or notice today (plain English, DATA-SPEC 3.23)')
            else:
                n = len(_plain_wordlist(t))
                if not 6 <= n <= 25 or len(_plain_sents(t)) > 2:
                    D.bad(w, f'try is one small act in 6 to 25 words, one or two sentences (it has {n} words)')
                if not PLAIN_TRY_WHEN.search(t):
                    D.bad(w, 'try says when to do it: today, tonight, this week, next time ... (one thing to try or notice today)')
    for j, f in enumerate(d.get('wow') or []):
        if isinstance(f, dict):
            _plain_card(D, f'wow[{j}]', 'wow', {'b': f.get('t'), 'why': f.get('why')}, opening=False)
    o = d.get('one')
    if isinstance(o, dict) and isinstance(o.get('b'), str):
        _plain_card(D, 'one', 'one', {'b': o.get('b')})


def _brief_mix(say):
    """(Hindi words, all words, longest run of Hindi words in a row) of a briefing part; digits and dandas are not words."""
    toks = BRIEF_TOKEN.findall(say)
    hi = run = top = 0
    for t in toks:
        if DEVA.search(t):
            hi, run = hi + 1, run + 1
            top = max(top, run)
        else:
            run = 0
    return hi, len(toks), top


def _brief_norm(t):
    return re.sub(r'\s+', ' ', re.sub(r"[^\w\s\u0900-\u097F']", ' ', str(t or '').lower())).strip()


def check_brief_en(D):
    """From BRIEF_EN_FROM: the spoken briefing is mostly English, and poems and the shloka carry an English meaning
    straight after the original (DATA-SPEC 12, QUALITY-RULES 12)."""
    d = D.d
    if str(d.get('date', '')) < BRIEF_EN_FROM:
        return
    if str(d.get('date', '')) >= BRIEF_MIX_FROM:
        return check_brief_mix(D)
    L = d.get('listen')
    if not (isinstance(L, dict) and isinstance(L.get('parts'), list)):
        return
    byk = {c.get('key'): c for _, _, c in cards(d)}
    hi_all = all_all = 0
    for j, p in enumerate(L['parts']):
        if not isinstance(p, dict) or not isinstance(p.get('say'), str):
            continue
        w, ch, say, c = f'listen.parts[{j}]', p.get('ch'), p['say'], byk.get(p.get('to')) or {}
        if ch == 'poems':
            lines = [str(x) for x in c.get('lines') or [] if str(x).strip()]
            en = str(c.get('en') or '').strip()
            if not en:
                D.bad(w, f'the poem {p.get("to")} has no en, so the briefing cannot give its meaning in English')
                continue
            ns, ne = _brief_norm(say), _brief_norm(en)
            at = ns.find(ne)
            if at < 0:
                D.bad(w, 'a poem is read in its original lines, then its meaning in plain English: say carries the card’s en, '
                         'word for word, straight after the lines (DATA-SPEC 12)')
                continue
            before = ns[:at]
            lw = sum(len(BRIEF_TOKEN.findall(x)) for x in lines)
            if _is_english_lines(lines):
                miss = [x for x in lines if _brief_norm(x) and _brief_norm(x) not in before]
                if miss:
                    D.bad(w, f'an English poem is read in its own lines before its meaning; missing {miss[0][:40]!r}')
            else:
                dv = sum(1 for t in BRIEF_TOKEN.findall(before) if DEVA.search(t))
                if lw and not 0.7 * lw <= dv <= 1.5 * lw:
                    D.bad(w, f'a Hindi or Urdu poem is read in its original lines, written in Devanagari for the voice, before its '
                             f'English meaning: {dv} Devanagari words before en for {lw} words of lines')
            tail = ns[at + len(ne):]
            hi, n, top = _brief_mix(tail)
        elif ch == 'verse':
            first = re.split(r'(?<=[.!?])\s|[।॥]', say.strip(), maxsplit=1)[0]
            fw = BRIEF_TOKEN.findall(first)
            if DEVA.search(first) or len(fw) < 6:
                D.bad(w, 'after the shloka (read from vr.dv) comes its meaning in plain English: say opens with an English '
                         'sentence of 6 words or more, no Devanagari in it (DATA-SPEC 12)')
            hi, n, top = _brief_mix(say)
        else:
            hi, n, top = _brief_mix(say)
        hi_all, all_all = hi_all + hi, all_all + n
        if n and hi / n > BRIEF_HI_PART_MAX:
            D.bad(w, f'{round(100 * hi / n)}% of its words are Hindi; from {BRIEF_EN_FROM} the briefing is mostly English (at most '
                     f'{int(BRIEF_HI_PART_MAX * 100)}% Hindi words a part), Hindi only as short common words such as मतलब or यानी')
        if top > BRIEF_HI_RUN:
            D.bad(w, f'{top} Hindi words in a row; keep Hindi to short common words (at most {BRIEF_HI_RUN} in a row) so a '
                     f'listener who knows little Hindi follows every sentence')
    if all_all:
        sh = hi_all / all_all
        if not BRIEF_HI_ALL[0] <= sh <= BRIEF_HI_ALL[1]:
            D.bad('listen', f'{round(100 * sh)}% of its words (poem lines aside) are Hindi; the briefing keeps between '
                            f'{int(BRIEF_HI_ALL[0] * 100)}% and {int(BRIEF_HI_ALL[1] * 100)}%: mostly English, still with a few '
                            f'common Hindi words (DATA-SPEC 12)')


def _lat_run(say):
    """the longest run of English (Latin) words in a row; a figure or a danda does not break it"""
    run = top = 0
    for t in BRIEF_TOKEN.findall(say):
        run = 0 if DEVA.search(t) else run + 1
        top = max(top, run)
    return top


def brief_mix_of(d):
    """((Hindi, all) words of the talking parts, (Hindi, all) of the poems and verse parts, [problem lines per part])."""
    byk = {c.get('key'): c for _, _, c in cards(d)}
    talk, verse, out = [0, 0], [0, 0], []
    for j, p in enumerate((d.get('listen') or {}).get('parts') or []):
        if not isinstance(p, dict) or not isinstance(p.get('say'), str):
            continue
        w, ch, say, c = f'listen.parts[{j}] {p.get("to") or p.get("ch")}', p.get('ch'), p['say'], byk.get(p.get('to')) or {}
        if ch == 'poems':
            lines = [str(x) for x in c.get('lines') or [] if str(x).strip()]
            m = re.search(r'“([^”]+)”(.*)$', say, re.S)
            if not m:
                out.append((w, 'a poem is read in its own lines first: put them between “ and ” in say, then explain them in Hindi (DATA-SPEC 12)'))
                continue
            q, after = m.group(1), m.group(2)
            if _is_english_lines(lines):
                miss = [x for x in lines if _brief_norm(x) and _brief_norm(x) not in _brief_norm(q)]
                if miss:
                    out.append((w, f'an English poem is read in its own lines, word for word; missing {miss[0][:40]!r}'))
                say = say.replace(q, ' ')  # its own lines stay as written and are left out of the count
            else:
                lw = sum(len(BRIEF_TOKEN.findall(x)) for x in lines)
                dv = sum(1 for t in BRIEF_TOKEN.findall(q) if DEVA.search(t))
                if lw and not 0.7 * lw <= dv <= 1.5 * lw:
                    out.append((w, f'the lines between “ and ” are the card’s own lines, all of them, in Devanagari for the voice: {dv} Devanagari '
                                   f'words for {lw} words of lines'))
            if len(BRIEF_TOKEN.findall(after)) < 10:
                out.append((w, 'after the lines, explain them in simple Hindi, 10 words or more (DATA-SPEC 12)'))
            hi, n, _ = _brief_mix(say)
        elif ch == 'verse':
            hi, n, _ = _brief_mix(say)
            if n < 12:
                out.append((w, 'after the shloka (read from vr.dv) say gives its meaning in simple Hindi and how to use it today, 12 words or more'))
            sk, _, _ = _brief_mix(' '.join(map(str, (c.get('vr') or {}).get('dv') or [])))
            hi, n = hi + sk, n + sk
        else:
            hi, n, top = _brief_mix(say)
            talk[0] += hi
            talk[1] += n
            if n >= 10 and not MIX_TALK_PART[0] <= hi / n <= MIX_TALK_PART[1]:
                out.append((w, f'{round(100 * hi / n)}% of its words are Hindi; the briefing talks about 60% English and 40% Hindi, and every part '
                               f'keeps between {round(100 * MIX_TALK_PART[0])}% and {round(100 * MIX_TALK_PART[1])}% Hindi'))
            if top > MIX_RUN[0]:
                out.append((w, f'{top} Hindi words in a row (at most {MIX_RUN[0]}): mix the two inside each sentence, as people talk'))
            if _lat_run(say) > MIX_RUN[1]:
                out.append((w, f'{_lat_run(say)} English words in a row (at most {MIX_RUN[1]}): mix the two inside each sentence, as people talk'))
            continue
        verse[0] += hi
        verse[1] += n
        if n and hi / n < MIX_VERSE_PART:
            out.append((w, f'{round(100 * hi / n)}% of its words are Hindi; poems, shayari and the shloka are about 90% Hindi, their explanation '
                           f'included (at least {round(100 * MIX_VERSE_PART)}% in each part)'))
    return talk, verse, out


def check_brief_mix(D):
    """From BRIEF_MIX_FROM: 60% English and 40% Hindi in the talking parts, 90% Hindi in the poems and the shloka."""
    d = D.d
    if not (isinstance(d.get('listen'), dict) and isinstance(d['listen'].get('parts'), list)):
        return
    talk, verse, out = brief_mix_of(d)
    for w, p in out:
        D.bad(w, p)
    for (hi, n), (lo, top), what in ((talk, MIX_TALK, 'the talking parts (open, news, markets, world, lessons, close) are 60% English and 40% Hindi'),
                                     (verse, MIX_VERSE, 'the poems and verse parts are 90% Hindi and 10% English')):
        if n and not lo <= hi / n <= top:
            D.bad('listen', f'{100 * hi / n:.1f}% of the words are Hindi; {what}, so keep it between {round(100 * lo)}% and {round(100 * top)}% '
                            f'Hindi (Shubham, 23 Dec; DATA-SPEC 12)')


def _is_english_lines(lines):
    w = re.findall(r"[A-Za-z']+", ' '.join(lines).lower())
    common = {'the', 'a', 'is', 'it', 'and', 'of', 'to', 'in', 'were', 'was', 'i', 'you', 'my', 'we', 'be', 'that', 'on', 'for', 'with'}
    return bool(w) and not any(DEVA.search(x) for x in lines) and sum(x in common for x in w) / len(w) > 0.2


def check_gate(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < GATE_FROM:
        return
    try:
        day = date.fromisoformat(ds)
    except ValueError:
        return
    # 1. every news and world story rests on two different sites; no one site carries the day
    per_site = {}
    for kind, i, c in cards(d):
        if kind not in ('news', 'world'):
            continue
        w = where(kind, i, c)
        srcs = [x[1] for x in (c.get('s') or []) + ((c.get('dt') or {}).get('s') or [])
                if isinstance(x, list) and len(x) > 1 and str(x[1]).startswith('https://')]
        sites = {site_of(u) for u in srcs} - {''}
        if len(sites) < 2:
            D.bad(w, f'its sources come from {len(sites)} site; a news or world story rests on pages from at least 2 different '
                     f'sites (two publishers reporting the same fact; QUALITY-RULES 12)')
        for s_ in sites:
            per_site.setdefault(s_, []).append(c.get('key'))
        # 2. fresh sources: when a page address carries its date, the newest one is recent
        dts = [x for x in (url_date(u) for u in srcs) if x]
        if dts and len(dts) == len(srcs) and (day - max(dts)).days > FRESH_DAYS:
            D.bad(w, f'every source is dated in its address and the newest is {max(dts).isoformat()}, more than {FRESH_DAYS} days '
                     f'old; a story rests on at least one page from the last {FRESH_DAYS} days')
    for s_, ks in sorted(per_site.items()):
        if len(ks) > SITE_CARDS_MAX:
            D.bad('day', f'{s_} is a source on {len(ks)} news and world cards ({", ".join(ks)}); at most {SITE_CARDS_MAX}: read '
                         f'the other stories at other publishers')
    # 3. a story is never told again from an old page: a page that was a news or world source in the last 60 days
    old = {}
    for p in past_days(ds, 60):
        for kind, i, c in cards(p):
            if kind in ('news', 'world'):
                for u in card_urls(c):
                    old.setdefault(_norm_url(u), (c.get('key'), p.get('date')))
    for kind, i, c in cards(d):
        if kind not in ('news', 'world') or c.get('fu'):
            continue
        for u in card_urls(c):
            if _norm_url(u) in old:
                k, pd = old[_norm_url(u)]
                D.bad(where(kind, i, c), f'source {u} was already a source of {k} on {pd}; a story that moved on is a follow-up '
                                         f'(fu) and says only what changed; otherwise read today’s pages')
    # 4. one figure, one card: also exact decimals with 3 or more digits (2.75, 63.61), not only 4 or more
    mk = d.get('markets') or []
    snap = mk[0].get('key') if mk and isinstance(mk[0], dict) else None
    info = []
    for kind, i, c in cards(d):
        figs = {}
        for name, txt in places_of(kind, c):
            base = re.sub(r'\[\d+\]$', '', name)
            if c.get('key') == snap and base in CHARTS:
                continue
            for n in _nums(txt):
                if DEC3.match(n) and len(re.sub(r'^[0.]+', '', n).replace('.', '')) >= 3 and not _figures(n):
                    figs.setdefault(n, base)
        info.append((kind, i, c, figs))
    for a in range(len(info)):
        for b in range(a + 1, len(info)):
            both = sorted(set(info[a][3]) & set(info[b][3]))
            if both:
                kb, ib, cb = info[b][:3]
                D.bad(where(kb, ib, cb), f'figure {", ".join(both[:3])} is also on {info[a][2].get("key")}; each figure lives on one '
                                         f'card (a lesson says “almost five times” or “rose sharply”, never the news card’s figure)')
    # 5. the spoken briefing is real Hinglish: Hindi in Devanagari, English words in Roman, never Hindi in Roman letters
    L = d.get('listen')
    if isinstance(L, dict) and isinstance(L.get('parts'), list):
        dev_all = lat_all = 0
        old_mix = str(d.get('date', '')) < BRIEF_EN_FROM  # from BRIEF_EN_FROM the mix is mostly English (check_brief_en)
        for j, p in enumerate(L['parts']):
            say = p.get('say') if isinstance(p, dict) else None
            if not isinstance(say, str):
                continue
            dev, lat = len(DEVA.findall(say)), len(re.findall(r'[A-Za-z]', say))
            dev_all, lat_all = dev_all + dev, lat_all + lat
            if old_mix and dev + lat and dev / (dev + lat) < HINDI_PART_MIN:
                D.bad(f'listen.parts[{j}]', f'only {round(100 * dev / (dev + lat))}% of its letters are Devanagari; the briefing is '
                                            f'Hinglish, Hindi in Devanagari with English words in Roman (at least {int(HINDI_PART_MIN * 100)}%)')
            rh = [x for x in re.findall(r'[a-z]+', say.lower()) if x in ROMAN_HINDI]
            if len(rh) >= 3 and len(set(rh)) >= 2:
                D.bad(f'listen.parts[{j}]', f'Hindi written in Roman letters ({", ".join(sorted(set(rh))[:4])}); the voice cannot read '
                                            f'it: write Hindi in Devanagari (DATA-SPEC 12)')
        if old_mix and dev_all + lat_all:
            sh = dev_all / (dev_all + lat_all)
            if not HINDI_ALL[0] <= sh <= HINDI_ALL[1]:
                D.bad('listen', f'{round(100 * sh)}% of its letters are Devanagari; Hinglish keeps between {int(HINDI_ALL[0] * 100)}% and '
                                f'{int(HINDI_ALL[1] * 100)}% (Hindi in Devanagari, names and English words in Roman)')
    # 6. the writer's own score against the gold cards, before publishing (DATA-SPEC 2, docs/GOLD.md)
    S = d.get('self')
    if not isinstance(S, dict):
        D.bad('self', 'every day from 19 Dec carries self: the writer’s own score against the gold cards in docs/GOLD.md '
                      '(DAILY-EDITION STEP 5.6, DATA-SPEC 2)')
        return
    extra = set(S) - set(SELF_KEYS) - {'weak'}
    if extra:
        D.bad('self', f'unknown fields: {", ".join(sorted(extra))}')
    for k in SELF_KEYS:
        v = S.get(k)
        if not (isinstance(v, int) and not isinstance(v, bool) and 1 <= v <= 5):
            D.bad('self', f'{k} must be a whole score from 1 to 5')
        elif v < SELF_MIN:
            D.bad('self', f'{k} is {v}: fix the day until it is at least {SELF_MIN} against the gold cards before publishing')
    weak = S.get('weak')
    keys = {c.get('key') for _, _, c in cards(d)}
    if not (isinstance(weak, str) and 30 <= len(weak) <= 240):
        D.bad('self', 'weak is one line, 30 to 240 characters: the weakest card by key and what you did to lift it')
    elif not any(k and k in weak for k in keys):
        D.bad('self', 'weak names the weakest card by its key')


# ---------- --live: open every source page (the publishing workflows run it; so can the writer) ----------
LIVE_UA = ('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 '
           'SutrasSourceCheck')
PAGE_DATE = re.compile(r'(?:article:(?:published|modified)_time|og:updated_time|datePublished|dateModified|dateCreated|'
                       r'"pubdate"|name="date"|itemprop="date(?:Published|Modified)")[^0-9]{0,40}(20\d\d)-(\d\d)-(\d\d)', re.I)


def fetch_page(url, timeout=20):
    """(status, html). status: 'ok', 'gone' (404 or 410 twice, or the site's name does not exist), or 'unknown'
    (blocked, slow, a server error: the page may be fine, so it never counts against the day)."""
    import socket, ssl, time, urllib.request, urllib.error
    last = 'unknown'
    for attempt in range(2):
        req = urllib.request.Request(url, headers={'User-Agent': LIVE_UA if attempt == 0 else 'Mozilla/5.0',
                                                   'Accept': 'text/html,application/xhtml+xml,*/*;q=0.8',
                                                   'Accept-Language': 'en'})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return 'ok', r.read(6_000_000).decode('utf-8', 'replace')   # whole: until 31 December 2026 only the first 600,000 bytes were read, and words further down a heavy news page counted as missing
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                last = 'gone'
                time.sleep(2)
                continue
            return 'unknown', ''
        except urllib.error.URLError as e:
            if isinstance(e.reason, socket.gaierror) and e.reason.errno in (socket.EAI_NONAME, getattr(socket, 'EAI_NODATA', -5)):
                return 'gone', ''
            return 'unknown', ''
        except (socket.timeout, ssl.SSLError, ConnectionError, OSError, ValueError):
            return 'unknown', ''
    return last, ''


def page_dates(html):
    out = []
    for m in PAGE_DATE.finditer(html or ''):
        try:
            out.append(date(int(m.group(1)), int(m.group(2)), int(m.group(3))))
        except ValueError:
            pass
    return out


def check_live(D, fetch=None):
    """Every source page opens (404, 410 or a site that does not exist refuses the day), and every news and world
    story has a source dated within FRESH_DAYS when its pages show a date. Blocked or slow pages are counted, never
    held against the day."""
    from concurrent.futures import ThreadPoolExecutor
    d = D.d
    ds = str(d.get('date', ''))
    if ds < GATE_FROM:
        print(f'--live: rules start {GATE_FROM}; {ds} is checked without them')
        return
    day = date.fromisoformat(ds)
    fetch = fetch or fetch_page
    urls = []
    for _, _, c in all_cards(d):
        for u in card_urls(c):
            if u not in urls:
                urls.append(u)
    for u in wow_urls(d):
        if u not in urls:
            urls.append(u)
    for u in meme_urls(d) + photo_urls(d) + [x[-1] for x in signal_urls(d)]:
        if u not in urls:
            urls.append(u)
    with ThreadPoolExecutor(12) as ex:
        res = dict(zip(urls, ex.map(fetch, urls)))
    n_ok = sum(1 for s, _ in res.values() if s == 'ok')
    n_unknown = sum(1 for s, _ in res.values() if s == 'unknown')
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        for u in card_urls(c):
            if res[u][0] == 'gone':
                D.bad(w, f'source {u} does not open (page not found); give a page that exists, read today')
        if kind in ('news', 'world'):
            dts = []
            for u in card_urls(c):
                dts += page_dates(res[u][1])
                if url_date(u):
                    dts.append(url_date(u))
            dts = [x for x in dts if x <= day + timedelta(days=1)]
            if dts and (day - max(dts)).days > FRESH_DAYS:
                D.bad(w, f'its newest source page is dated {max(dts).isoformat()}, more than {FRESH_DAYS} days before {ds}; a story '
                         f'rests on at least one page from the last {FRESH_DAYS} days')
    for i, u in wow_urls(d, True):
        if res[u][0] == 'gone':
            D.bad(f'wow[{i}]', f'source {u} does not open (page not found); give a page that exists, read today')
    for i, u in meme_urls(d, True):
        if res[u][0] == 'gone':
            D.bad(f'memes[{i}]', f'{u} does not open (not found); pick a meme whose post and media are still up')
    for (kind, i, c), u in photo_urls(d, True):
        if res[u][0] == 'gone':
            D.bad(where(kind, i, c), f'photo {u} does not open (not found); pick a photo that is still up')
    for kind, i, c, f, u in signal_urls(d):
        st, html = res[u]
        if st == 'gone':
            D.bad(where(kind, i, c), f'{f}.s {u} does not open (page not found); give the page that exists, read today')
        elif f == 'pq' and st == 'ok' and html and not html.lstrip().startswith('%PDF') and not u.lower().endswith('.pdf'):
            q = _flat(c['pq'].get('q') or '').strip(' ."\'')
            if q and q not in _flat(html):
                D.bad(where(kind, i, c), f'pq.q is not on {u} word for word; quote one sentence exactly as the document has it (no paraphrase, '
                                         'no joined sentences), or leave pq out')
    print(f'--live: {len(urls)} source pages; {n_ok} opened, {n_unknown} could not be read from here (blocked or slow, not '
          f'held against the day)')


def check(path, raw=None):
    try:
        if raw is None:
            raw, d = load(path)
        else:
            d = json.loads(raw)
    except Exception as ex:
        D = Day(path, {})
        D.bad('file', f'not valid JSON: {ex}')
        return D
    D = Day(path, d)
    if not isinstance(d, dict):
        D.bad('file', 'top level must be an object')
        return D
    if d.get('fmt') == 3:
        import day3
        # only a day the import wrote into data/ is a published one; a handed-in file can't call itself that
        return day3.check(D, published=isinstance(d.get('made'), dict) and os.path.dirname(os.path.abspath(path)) == os.path.abspath(DATA))
    if d.get('fmt') == 2 and str(d.get('date', '')) >= FMT3_FROM:
        D.bad('file', f'from {FMT3_FROM} a day is written in format 3: 20 short posts (DAILY-EDITION.md, docs/FORMAT.md)')
        return D
    if d.get('fmt') != 2:
        D.note = 'format 1 (old day): basic checks only'
        check_format1(D)
        return D
    if raw.endswith('\n'):
        D.bad('file', 'must not end with a newline (compact JSON)')
    check_day_fields(D)
    check_text(D)
    check_emphasis(D)
    check_cards(D)
    check_pieces(D)
    check_one_place(D)
    check_no_repeats(D)
    check_listen(D)
    check_snapshot_vs_yesterday(D)
    check_snapshot_sources(D)
    check_insight(D)
    check_follow_ups(D)
    check_against_past(D)
    check_lessons_deep(D)
    check_gate(D)
    check_brief_en(D)
    check_writers(D)
    check_plain(D)
    check_picture(D)
    check_go(D)
    check_timeless(D)
    check_levels(D)
    check_sides(D)
    check_arcs(D)
    check_mine(D)
    check_wow(D)
    check_looks(D)
    check_big(D)
    check_memes(D)
    check_levels_deep(D)
    check_sci(D)
    check_photos(D)
    check_xp_all(D)
    check_signal(D)
    check_quality(D)
    check_once(D)
    check_today(D)
    check_hooks(D)
    check_pic_all(D)
    check_guess(D)
    check_mkt(D)
    check_one(D)
    check_one_story(D)
    check_stories(D)
    check_story_so_far(D)
    check_gloss(D)
    check_call(D)
    check_you(D)
    check_frames(D)
    check_say_once(D)
    check_pic_says(D)
    check_rupee(D)
    check_shape_day(D)
    return D


# ---------- wander on: every card opens onward ideas (Shubham, 18 Dec: rabbit holes) ----------
# DATA-SPEC 3.1, QUALITY-RULES 4b, DAILY-EDITION "Wander on". From GO_FROM every card has `go`: 2 or 3 onward ideas
# {to, w}; `to` is another card today, a card on an earlier day or a built-in lesson (any key in data/history-*.json
# before this day, "starter" included), at least one of them beyond today; `w` says what the reader finds there.
GO_FROM = '2026-12-19'
GO_W_MIN, GO_W_MAX, GO_MAX_IN = 20, 80, 3


def check_go(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < GO_FROM:
        return
    today = {c.get('key') for _, _, c in all_cards(d) if c.get('key')}
    hist = {e.get('k'): e for e in history_entries(before=ds) if e.get('k')}
    for e in history_entries():
        if e.get('d') == 'starter' and e.get('k'):
            hist.setdefault(e['k'], e)
    for e in library_cards():
        hist.setdefault(e['key'], e)
    used = {}
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        go = c.get('go')
        if not isinstance(go, list) or not 2 <= len(go) <= 3:
            D.bad(w, 'go needs 2 or 3 onward ideas [{to, w}] (DATA-SPEC 3.1)')
            continue
        seen, beyond = set(), False
        for g in go:
            if not isinstance(g, dict):
                D.bad(w, f'go entry must be {{to, w}}: {g!r}')
                continue
            to, why = g.get('to'), g.get('w')
            if to == c.get('key'):
                D.bad(w, 'go points at the card itself')
            elif to in seen:
                D.bad(w, f'go names {to!r} twice')
            elif to in today:
                used[to] = used.get(to, 0) + 1
            elif to in hist:
                beyond = True
                used[to] = used.get(to, 0) + 1
            else:
                D.bad(w, f'go to {to!r}: not a card today, on an earlier day, in the built-in lessons or in lib/timeless.json (python3 scripts/check_day.py --keys)')
            seen.add(to)
            if not isinstance(why, str) or not why.strip():
                D.bad(w, f'go to {to!r} needs w: what the reader finds there')
                continue
            if not GO_W_MIN <= len(why) <= GO_W_MAX:
                D.bad(w, f'go w is {len(why)} characters; {GO_W_MIN} to {GO_W_MAX}: {why!r}')
            if '?' in why:
                D.bad(w, f'go w asks a question; it says what is there: {why!r}')
            for rx, what in ((GENERIC, 'an empty stock phrase'), (TEASER, 'a teaser')):
                m = rx.search(why)
                if m:
                    D.bad(w, f'go w uses {what}: {m.group(0)!r}')
            tgt = hist.get(to) or next((x for _, _, x in all_cards(d) if x.get('key') == to), None)
            if tgt and str(tgt.get('t', '')).strip().lower() == why.strip().lower():
                D.bad(w, 'go w only repeats the headline it points at; say what the reader finds there')
        if not beyond:
            D.bad(w, 'go needs at least one idea from an earlier day, the built-in lessons or the timeless library, not only today')
    for to, n in used.items():
        if n > GO_MAX_IN:
            D.bad('day', f'{n} cards send readers to {to!r}; at most {GO_MAX_IN}, so the onward ideas spread out')


# ---------- timeless cards (Shubham, 18 Dec: "an endless timeless feed", about 8 a day) ----------
# DATA-SPEC 3.2, QUALITY-RULES 4c, DAILY-EDITION "Timeless cards". From TIMELESS_FROM a day has `timeless`: 7 to 10
# short cards that never go out of date (a true story, how something works, a big idea, a word's history), in at least
# 4 of the timeless topics, never two of the same topic in a row, at least one an "ask" card (a question first, the
# answer behind Show me). Each is new: its key and its idea are in no earlier day, the built-in lessons or the starter
# library lib/timeless.json, which scripts/check_library.py checks with the same card rules.
TIMELESS_FROM = '2026-12-19'
TIMELESS_COUNT = (7, 10)
TIMELESS_TOPICS = ('hist', 'how', 'big', 'story', 'nature', 'words')
TL_MIN_TOPICS = 4
TL_FIELDS = {'key', 'tp', 'sh', 't', 'hook', 'b', 'take', 'see', 's', 'go', 'ask', 'v', 'rl', 'xp', 'ph', 'look', 'ba', 'stl', 'gloss', 'frames'}  # xp: the expert layer, required from XP_ALL_FROM
TL_LIMITS = {'sh': (3, 16), 't': (12, 89), 'hook': (40, 109), 'b': (160, 379), 'take': (20, 150), 'ask.q': (15, 150), 'ask.a': (15, 200)}
LIBRARY = os.path.join(ROOT, 'lib', 'timeless.json')
KEY_RX = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')


def library_cards():
    try:
        return [c for c in json.load(open(LIBRARY, encoding='utf-8')).get('cards', []) if isinstance(c, dict) and c.get('key')]
    except FileNotFoundError:
        return []


def timeless_card_problems(c, ds=''):
    """the rules every timeless card meets, in a day file or in the library; a list of problems"""
    out = []
    lost = sorted(set(c) - TL_FIELDS)
    if lost:
        out.append(f'fields a timeless card does not have: {", ".join(lost)} (DATA-SPEC 3.2)')
    if 'xp' in c:
        out += xp_problems(c, ds)
    k = c.get('key')
    if not isinstance(k, str) or not KEY_RX.match(k) or not 3 <= len(k) <= 60:
        out.append(f'key {k!r}: lower-case words joined by hyphens, 3 to 60 characters')
    if c.get('tp') not in TIMELESS_TOPICS:
        out.append(f'tp {c.get("tp")!r} is not a timeless topic ({", ".join(TIMELESS_TOPICS)})')
    for f, (lo, hi) in TL_LIMITS.items():
        a, _, b = f.partition('.')
        v = (c.get(a) or {}).get(b) if b else c.get(a)
        if b and not c.get(a):
            continue
        if not isinstance(v, str) or not v.strip():
            out.append(f'{f} is missing')
        elif not lo <= len(UNMK.sub(r'\1', v)) <= hi:
            n = len(UNMK.sub(r'\1', v))
            out.append(f'{f} is {n} characters; {lo} to {hi}')
    t = str(c.get('t') or '')
    if re.search(r'\d', t):
        out.append('t has a digit; headlines carry no numbers (QUALITY-RULES 1)')
    b = str(c.get('b') or '')
    if len(UNMK.findall(b)) != 1:
        out.append('b marks exactly one key phrase with *stars* (DATA-SPEC 5.1)')
    if '*' in str(c.get('hook') or '') + t + str(c.get('take') or ''):
        out.append('stars go only in b')
    ask = c.get('ask')
    if ask is not None:
        if not isinstance(ask, dict) or set(ask) not in ({'q', 'a'}, {'q', 'a', 'o', 'i'}):
            out.append('ask is {q, a} or {q, a, o, i} (o: 2-3 choices, i: right index)')
        elif 'o' in ask and not (isinstance(ask.get('o'), list) and 2 <= len(ask['o']) <= 3 and all(isinstance(x, str) and x.strip() for x in ask['o']) and isinstance(ask.get('i'), int) and 0 <= ask['i'] < len(ask['o'])):
            out.append('ask.o needs 2-3 non-empty choices and ask.i a valid integer index')
        elif not str(ask.get('q', '')).rstrip().endswith('?'):
            out.append('ask.q is a question and ends with ?')
        elif str(ask.get('a', '')).strip().lower() in b.lower():
            out.append('ask.a is already in b word for word; the answer says it in its own words')
    see = c.get('see')
    if not isinstance(see, str) or not see.strip():
        out.append('see is missing: one plain sentence the picture shows, what the card means (DATA-SPEC 6.7)')
    else:
        if not SEE_MIN <= len(see) <= SEE_MAX:
            out.append(f'see is {len(see)} characters; {SEE_MIN} to {SEE_MAX}')
        if re.search(r'\d', see) or '?' in see:
            out.append('see has no digits and asks no question')
        v = c.get('v')
        fs, wd, mx = (13.5, 200, 6) if not v else see_room('lessons', c)
        if len(wrap_lines(see, fs, wd)) > mx:
            out.append(f'see needs more than {mx} lines on the picture, so the app cuts it')
        if v is not None:
            lc = set(VOCAB.get('lineCharts') or [])
            if not isinstance(v, dict) or v.get('k') not in lc:
                out.append(f'v is a chart the app draws ({", ".join(sorted(lc))}), or leave v out')
            elif v.get('k') == 'quad':
                for it in v.get('items') or []:
                    cap = it.get('s') if isinstance(it, dict) else None
                    if cap and len(wrap_lines(cap, 8, 59)) > 2:
                        out.append(f'quad caption {cap!r} needs more than 2 lines in its box, so the app cuts it (about 13 characters a line)')
    for f in ('t', 'hook', 'b', 'take', 'see'):
        for rx, what in ((GENERIC, 'an empty stock phrase'), (TEASER, 'a teaser')):
            m = rx.search(str(c.get(f) or ''))
            if m:
                out.append(f'{f} uses {what}: {m.group(0)!r}')
    for f in ('sh', 't', 'hook', 'b', 'take', 'see'):
        m = BAD_CHARS.search(str(c.get(f) or '')) or PLACEHOLDER.search(str(c.get(f) or ''))
        if m:
            out.append(f'{f} has {m.group(0)!r}: plain text only, curly quotes and no placeholders')
    srcs = c.get('s')
    if not isinstance(srcs, list) or not 1 <= len(srcs) <= 3:
        out.append('s needs 1 to 3 sources [name, https address]')
    else:
        seen_u = set()
        for x in srcs:
            if not (isinstance(x, list) and len(x) == 2 and isinstance(x[0], str) and x[0].strip()
                    and isinstance(x[1], str) and x[1].startswith('https://')):
                out.append(f'source {x!r} must be [name, https address]')
            elif CACHE_HOST.match(x[1]):
                out.append(f'source {x[1]} is a cache or archive copy; give the page itself')
            elif x[1] in seen_u:
                out.append(f'source {x[1]} is named twice')
            else:
                seen_u.add(x[1])
    return out


def check_timeless(D):
    d = D.d
    ds = str(d.get('date', ''))
    T = d.get('timeless')
    if T is None:
        if ds >= TIMELESS_FROM:
            D.bad('day', f'timeless is missing: {TIMELESS_COUNT[0]} to {TIMELESS_COUNT[1]} timeless cards (DATA-SPEC 3.2)')
        return
    if not isinstance(T, list):
        D.bad('day', 'timeless must be a list of cards')
        return
    lo, hi = TIMELESS_COUNT
    if ds >= TIMELESS_FROM and not lo <= len(T) <= hi:
        D.bad('day', f'timeless has {len(T)} cards; allowed {lo}-{hi}')
    lib = library_cards()
    old_k = {e.get('k') for e in history_entries(before=ds)} | {c['key'] for c in lib}
    old_fp = {tuple(e.get('fp') or ()) for e in history_entries(before=ds)} | {tuple(fingerprint(str(c.get('t', '')))) for c in lib}
    today_k = [c.get('key') for _, _, c in cards(d)]
    tps = []
    for i, c in enumerate(T):
        w = f'timeless[{i}] {c.get("key", "?") if isinstance(c, dict) else "?"}'
        if not isinstance(c, dict):
            D.bad(w, 'not a card')
            continue
        for p in timeless_card_problems(c, ds):
            D.bad(w, p)
        k = c.get('key')
        if k in old_k:
            D.bad(w, f'key {k!r} is already used on an earlier day or in the library; each timeless card is new')
        if k in today_k:
            D.bad(w, f'key {k!r} is also another card today')
        today_k.append(k)
        if tuple(fingerprint(str(c.get('t', '')))) in old_fp:
            D.bad(w, 'the same headline ran before or is in the library; each timeless card is a new idea')
        tps.append(c.get('tp'))
    if ds < TIMELESS_FROM:
        return
    if len(set(tps)) < TL_MIN_TOPICS:
        D.bad('day', f'timeless cards span {len(set(tps))} topics; at least {TL_MIN_TOPICS} of {", ".join(TIMELESS_TOPICS)}')
    for i in range(1, len(tps)):
        if tps[i] == tps[i - 1]:
            D.bad(f'timeless[{i}]', f'two {tps[i]} cards in a row; never two of the same topic in a row')
    if not any(isinstance(c, dict) and c.get('ask') for c in T):
        D.bad('day', 'no ask card: at least one timeless card asks a question first, with the answer behind Show me')


# ---------- reading levels: Simple, Standard and Expert on every card (Shubham, 18 Dec) ----------
# DATA-SPEC 3.3, QUALITY-RULES 4d, DAILY-EDITION "Reading levels". From RL_FROM every news, markets, world, lessons
# and timeless card has rl {s, x}: s tells b simply, x tells it in expert depth. Standard is b. Poems have none.
RL_FROM = '2026-12-19'
RL_KINDS = ('news', 'markets', 'world', 'lessons', 'timeless')
RL_S = (100, 320)
RL_X = (220, 600)
RL_S_OVER_B = 40       # s is at most this many characters longer than b
RL_X_OVER_B = 40       # x is at least this many characters longer than b
RL_S_WORDS = (16, 24)  # s: at most 16 words a sentence on average, and no sentence over 24


def level_problems(kind, c):
    """the rules a card's rl meets, in a day file or in the library; a list of (field, problem)"""
    out = []
    rl, b = c.get('rl'), c.get('b')
    if not isinstance(b, str) or not b.strip():
        return out
    if not isinstance(rl, dict) or set(rl) != {'s', 'x'} or not all(isinstance(rl[k], str) and rl[k].strip() for k in 'sx'):
        return [('rl', 'rl must be {"s": the simple telling, "x": the expert telling} (DATA-SPEC 3.3)')]
    pb = _plain(b)
    for k, (lo, hi), name in (('s', RL_S, 'simple'), ('x', RL_X, 'expert')):
        t = rl[k]
        n = len(_plain(t))
        if not lo <= n <= hi:
            out.append((f'rl.{k}', f'the {name} telling is {n} characters; {lo} to {hi}'))
        if _plain(t).strip() == pb.strip():
            out.append((f'rl.{k}', f'the {name} telling is b word for word; tell it {name}'))
        ms = [m.strip().lower() for m in MARK.findall(t)]
        if not 1 <= len(ms) <= 2:
            out.append((f'rl.{k}', f'the {name} telling marks {len(ms)} key phrases; mark 1 or 2 with *stars* (DATA-SPEC 5.1)'))
        if t.count('*') % 2:
            out.append((f'rl.{k}', 'an unpaired * (DATA-SPEC 5.1)'))
        bm = {m.strip().lower() for m in MARK.findall(b)}
        if bm and not bm & set(ms):
            out.append((f'rl.{k}', f'the {name} telling keeps the key phrase that b marks ({", ".join(sorted(bm))}), marked the same way'))
    ns, nx = len(_plain(rl['s'])), len(_plain(rl['x']))
    if ns > len(pb) + RL_S_OVER_B:
        out.append(('rl.s', f'the simple telling is {ns - len(pb)} characters longer than b; at most {RL_S_OVER_B} longer'))
    if nx < len(pb) + RL_X_OVER_B:
        out.append(('rl.x', f'the expert telling is {nx} characters against {len(pb)} in b; it goes deeper, at least {RL_X_OVER_B} longer than b'))
    ss = face_sents(_plain(rl['s']))
    wc = [len(re.findall(r"[\w'’-]+", x)) for x in ss] or [0]
    if sum(wc) / len(wc) > RL_S_WORDS[0]:
        out.append(('rl.s', f'the simple telling averages {sum(wc) / len(wc):.0f} words a sentence; at most {RL_S_WORDS[0]}'))
    if max(wc) > RL_S_WORDS[1]:
        out.append(('rl.s', f'a sentence of the simple telling has {max(wc)} words; at most {RL_S_WORDS[1]}'))
    extra = sorted(_nums(rl['s']) - _nums(b))
    if extra:
        out.append(('rl.s', f'the simple telling has figures b does not ({", ".join(extra)}); simpler means fewer figures, never new ones'))
    # each fact in one place: s and x stand in for b, so they share nothing with the card's other parts
    others = [(n, t) for n, t in places_of(kind, c) if n != 'b']
    for k in 'sx':
        for n in sorted(_nums(rl[k])):
            hit = next((nm for nm, t in others if n in _nums(t)), None)
            if hit:
                out.append((f'rl.{k}', f'number {n} is also in {hit}; say it in one place (DATA-SPEC 5.2)'))
        for g in sorted(_grams(rl[k])):
            hit = next((nm for nm, t in others if nm not in CHARTS and g in _grams(t)), None)
            if hit:
                out.append((f'rl.{k}', f'the words "{g}" are also in {hit}; say it in one place (DATA-SPEC 5.2)'))
    return out


def check_levels(D):
    d = D.d
    if str(d.get('date', '')) < RL_FROM:
        return
    for kind, i, c in all_cards(d):
        if kind not in RL_KINDS:
            continue
        w = where(kind, i, c)
        if c.get('rl') is None and isinstance(c.get('b'), str) and c['b'].strip():
            D.bad(w, 'rl is missing: a simple and an expert telling of b, {"s": ..., "x": ...} (DATA-SPEC 3.3)')
            continue
        for f, p in level_problems(kind, c):
            D.bad(w, f'{f}: {p}')


# ---------- both sides: one hard question, the strongest case each way (Shubham, 18 Dec: mockup "Both sides") ----------
# DATA-SPEC 3.5, QUALITY-RULES 4e, DAILY-EDITION "Both sides". From SIDES_FROM one or two news or world cards a day
# carry sides {q, yes: {l, pts: [2]}, no: {l, pts: [2]}}: a question the story raises that fair people answer both ways,
# and the strongest two points for each answer. Arguments, not facts: no figures (the card holds those once), no words
# shared with the rest of the card, and neither side much longer than the other.
SIDES_FROM = '2026-12-19'
SIDES_KINDS = ('news', 'world')
SIDES_PER_DAY = (1, 2)
SIDES_Q = (30, 140)
SIDES_L = (3, 28)
SIDES_PT = (40, 170)
SIDES_BALANCE = 1.4    # the longer side is at most this many times the shorter, in characters


def sides_problems(kind, c):
    """the rules a card's sides meets; a list of (field, problem)"""
    sd = c.get('sides')
    shape = 'sides must be {"q": "...?", "yes": {"l": label, "pts": [2 points]}, "no": {"l": label, "pts": [2 points]}} (DATA-SPEC 3.5)'
    if not isinstance(sd, dict) or set(sd) != {'q', 'yes', 'no'} or not isinstance(sd.get('q'), str):
        return [('sides', shape)]
    out, texts = [], [('sides.q', sd['q'])]
    for side in ('yes', 'no'):
        x = sd.get(side)
        if not isinstance(x, dict) or set(x) != {'l', 'pts'} or not isinstance(x.get('l'), str) \
                or not isinstance(x.get('pts'), list) or len(x['pts']) != 2 or not all(isinstance(t, str) and t.strip() for t in x['pts']):
            return [('sides', shape)]
        texts.append((f'sides.{side}.l', x['l']))
        texts += [(f'sides.{side}.pts[{j}]', t) for j, t in enumerate(x['pts'])]
    q = sd['q'].strip()
    if not SIDES_Q[0] <= len(q) <= SIDES_Q[1]:
        out.append(('sides.q', f'the question is {len(q)} characters; {SIDES_Q[0]} to {SIDES_Q[1]}'))
    if not q.endswith('?'):
        out.append(('sides.q', 'the question ends with a question mark'))
    for side in ('yes', 'no'):
        l = sd[side]['l'].strip()
        if not SIDES_L[0] <= len(l) <= SIDES_L[1]:
            out.append((f'sides.{side}.l', f'the label is {len(l)} characters; {SIDES_L[0]} to {SIDES_L[1]}'))
        for j, t in enumerate(sd[side]['pts']):
            n = len(t.strip())
            if not SIDES_PT[0] <= n <= SIDES_PT[1]:
                out.append((f'sides.{side}.pts[{j}]', f'the point is {n} characters; {SIDES_PT[0]} to {SIDES_PT[1]}'))
    if sd['yes']['l'].strip().lower() == sd['no']['l'].strip().lower():
        out.append(('sides', 'the two labels are the same; name each answer'))
    for f, t in texts:
        if '*' in t:
            out.append((f, 'no *stars* in sides; the key phrase is marked in b'))
        ns = sorted(_nums(t))
        if ns:
            out.append((f, f'figures ({", ".join(ns)}) in sides; a side argues, the card holds the facts once (DATA-SPEC 5.2)'))
    ly, ln = (sum(len(t.strip()) for t in sd[s]['pts']) for s in ('yes', 'no'))
    if min(ly, ln) and max(ly, ln) / min(ly, ln) > SIDES_BALANCE:
        out.append(('sides', f'one side is {max(ly, ln) / min(ly, ln):.2f} times as long as the other ({ly} and {ln} characters); give each its strongest case, at most {SIDES_BALANCE} times'))
    gy = set().union(*(_grams(t) for t in sd['yes']['pts']))
    gn = set().union(*(_grams(t) for t in sd['no']['pts']))
    both = sorted(gy & gn)
    if both:
        out.append(('sides', f'the words "{both[0]}" are on both sides; each side makes its own case'))
    others = places_of(kind, c)
    for f, t in texts:
        for g in sorted(_grams(t)):
            hit = next((nm for nm, o in others if nm not in CHARTS and g in _grams(o)), None)
            if hit:
                out.append((f, f'the words "{g}" are also in {hit}; say it in one place (DATA-SPEC 5.2)'))
                break
    return out


def check_sides(D):
    d = D.d
    if str(d.get('date', '')) < SIDES_FROM:
        return
    n = 0
    for kind, i, c in all_cards(d):
        if c.get('sides') is None:
            continue
        w = where(kind, i, c)
        if kind not in SIDES_KINDS:
            D.bad(w, f'sides is only for news and world cards, not {kind}')
            continue
        n += 1
        for f, p in sides_problems(kind, c):
            D.bad(w, f'{f}: {p}')
    if not SIDES_PER_DAY[0] <= n <= SIDES_PER_DAY[1]:
        D.bad('day', f'{n} cards carry sides; {SIDES_PER_DAY[0]} or {SIDES_PER_DAY[1]} news or world cards a day (DATA-SPEC 3.5)')


# ---------- series: a few parts of one idea over a few days (Shubham, 18 Dec: mockup "story arcs") ----------
# DATA-SPEC 3.6, QUALITY-RULES 4f, DAILY-EDITION "Series". Optional. A lessons card may carry
# arc {k, n, i, of, next}: the series key and name, this part's number, how many parts, and the next part's title
# (every part but the last). Part 1 starts a key no earlier day used; every later part follows the part before it
# on an earlier day, with the same name and length.
ARC_FROM = '2026-12-19'
ARC_KINDS = ('lessons',)
ARC_OF = (2, 7)
ARC_N = (3, 40)
ARC_NEXT = (6, 80)
ARC_PER_DAY = 2
ARC_LOOKBACK = 21      # days to look back for the part before


def arc_problems(c):
    a = c.get('arc')
    shape = 'arc must be {"k": series key, "n": name, "i": part, "of": parts, "next": next part\'s title} (DATA-SPEC 3.6)'
    if not isinstance(a, dict) or not {'k', 'n', 'i', 'of'} <= set(a) or not set(a) <= {'k', 'n', 'i', 'of', 'next'}:
        return [shape]
    k, nm, i, of = a.get('k'), a.get('n'), a.get('i'), a.get('of')
    if not isinstance(k, str) or not KEY_RX.match(k) or not isinstance(nm, str) or type(i) is not int or type(of) is not int:
        return [shape]
    out = []
    if not ARC_N[0] <= len(nm.strip()) <= ARC_N[1]:
        out.append(f'arc.n is {len(nm.strip())} characters; {ARC_N[0]} to {ARC_N[1]}')
    if not ARC_OF[0] <= of <= ARC_OF[1]:
        out.append(f'a series has {ARC_OF[0]} to {ARC_OF[1]} parts, not {of}')
    if not 1 <= i <= of:
        out.append(f'part {i} of {of} is not a part of the series')
    nx = a.get('next')
    if i < of:
        if not isinstance(nx, str) or not ARC_NEXT[0] <= len(nx.strip()) <= ARC_NEXT[1]:
            out.append(f'arc.next names the next part in {ARC_NEXT[0]} to {ARC_NEXT[1]} characters (every part but the last)')
    elif nx is not None:
        out.append('the last part has no arc.next')
    return out


def check_arcs(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < ARC_FROM:
        return
    past = []
    for pd in past_days(ds, ARC_LOOKBACK):
        for kind, i, c in all_cards(pd):
            if isinstance(c.get('arc'), dict):
                past.append((str(pd.get('date')), c['arc']))
    keys, n = set(), 0
    for kind, i, c in all_cards(d):
        if c.get('arc') is None:
            continue
        w = where(kind, i, c)
        n += 1
        if kind not in ARC_KINDS:
            D.bad(w, f'arc is only for lessons cards, not {kind}')
            continue
        ps = arc_problems(c)
        for p in ps:
            D.bad(w, p)
        if ps:
            continue
        a = c['arc']
        if a['k'] in keys:
            D.bad(w, f'two parts of the series {a["k"]!r} on one day; one part a day')
        keys.add(a['k'])
        same = [(pd, x) for pd, x in past if x.get('k') == a['k']]
        if a['i'] == 1:
            if same:
                D.bad(w, f'part 1 of {a["k"]!r}, but {same[0][0]} already used that series key; a new series takes a new key')
            continue
        prev = [(pd, x) for pd, x in same if x.get('i') == a['i'] - 1]
        if not prev:
            D.bad(w, f'part {a["i"]} of {a["k"]!r} has no part {a["i"] - 1} in the last {ARC_LOOKBACK} days; parts follow in order')
            continue
        pd, x = max(prev, key=lambda t: t[0])
        if x.get('n') != a['n'] or x.get('of') != a['of']:
            D.bad(w, f'part {a["i"] - 1} ({pd}) calls the series {x.get("n")!r} in {x.get("of")} parts; keep the name and length')
        if any(px.get('i', 0) >= a['i'] for _, px in same):
            D.bad(w, f'part {a["i"]} of {a["k"]!r} already ran; a part runs once')
    if n > ARC_PER_DAY:
        D.bad('day', f'{n} series parts today; at most {ARC_PER_DAY}')


# ---------- For you lines: `mine` (Shubham, 18 Dec: "What's in your life" chips in Your mix) ----------
# DATA-SPEC 3.8, QUALITY-RULES 4g, DAILY-EDITION "For you lines". Optional. A card may carry mine {area: line}:
# one plain line on what the story means for someone whose life touches that area. The app shows the line only to
# a reader who picked that area under You, Your mix. Areas are the app's life chips; at most MINE_MAX areas a card.
MINE_FROM = '2026-12-19'
MINE_KEYS = ('money', 'tech', 'biz', 'health', 'exams', 'home', 'travel')
MINE_MAX = 4
MINE_LEN = (20, 160)


def mine_problems(c):
    m = c.get('mine')
    if not isinstance(m, dict) or not m:
        return ['mine must be {"area": one line}, areas from ' + ', '.join(MINE_KEYS) + ' (DATA-SPEC 3.8)']
    out = []
    if len(m) > MINE_MAX:
        out.append(f'mine names {len(m)} areas; at most {MINE_MAX}')
    for k, v in m.items():
        if k not in MINE_KEYS:
            out.append(f'mine area {k!r} is not one of ' + ', '.join(MINE_KEYS))
            continue
        if not isinstance(v, str) or not MINE_LEN[0] <= len(v.strip()) <= MINE_LEN[1]:
            out.append(f'mine.{k} is one line of {MINE_LEN[0]} to {MINE_LEN[1]} characters')
        elif '\n' in v:
            out.append(f'mine.{k} is one line')
    return out


def check_mine(D):
    d = D.d
    if str(d.get('date', '')) < MINE_FROM:
        return
    for kind, i, c in all_cards(d):
        if c.get('mine') is None:
            continue
        for p in mine_problems(c):
            D.bad(where(kind, i, c), p)


# ---------- Wait, what? (`wow`, DATA-SPEC 3.9): one or two surprising true facts a day, each with its source ----------
# From WOW_FROM every day has 1 or 2; a day before it may have them, checked the same way. A fact never repeats a
# figure that a card of the day already gives (each fact in one place).
WOW_FROM = '2026-12-20'
WOW_N = (1, 2)
WOW_T = (60, 220)
WOW_WHY = (40, 240)


def wow_urls(d, numbered=False):
    out = []
    for i, w in enumerate(d.get('wow') or [] if isinstance(d.get('wow'), list) else []):
        s = w.get('s') if isinstance(w, dict) else None
        if isinstance(s, list) and len(s) == 2 and isinstance(s[1], str) and s[1].startswith('https://'):
            out.append((i, s[1]) if numbered else s[1])
    return out


def card_figures(c):
    txt = ' '.join(str(x) for x in [c.get('t', ''), c.get('b', ''), c.get('why', ''), c.get('hook', ''),
                                     json.dumps(c.get('facts') or [], ensure_ascii=False)])
    return {m for m in re.findall(r'\d[\d,.]*\d|\d', txt) if not re.fullmatch(r'(19|20)\d\d', m)}


def check_wow(D):
    d = D.d
    ds = str(d.get('date', ''))
    W = d.get('wow')
    if W is None:
        if ds >= WOW_FROM:
            D.bad('wow', f'a day from {WOW_FROM} has 1 or 2 "Wait, what?" facts in `wow` (DATA-SPEC 3.9)')
        return
    if not isinstance(W, list) or not WOW_N[0] <= len(W) <= WOW_N[1]:
        D.bad('wow', f'wow is a list of {WOW_N[0]} or {WOW_N[1]} facts (DATA-SPEC 3.9)')
        return
    keys = {c.get('key'): c for _, _, c in all_cards(d) if isinstance(c, dict) and c.get('key')}
    figs = set()
    for c in keys.values():
        figs |= card_figures(c)
    seen = set()
    for i, w in enumerate(W):
        at = f'wow[{i}]'
        if not isinstance(w, dict):
            D.bad(at, 'each wow fact is {"t", "why", "s", "k"?}')
            continue
        extra = set(w) - {'t', 'why', 's', 'k', 'xp', 'gs'}
        if extra:
            D.bad(at, f'unknown fields: {", ".join(sorted(extra))}')
        t, why, s = w.get('t'), w.get('why'), w.get('s')
        if not isinstance(t, str) or not WOW_T[0] <= len(t.strip()) <= WOW_T[1]:
            D.bad(at, f't is the surprising fact in one or two sentences, {WOW_T[0]} to {WOW_T[1]} characters')
        if not isinstance(why, str) or not WOW_WHY[0] <= len(why.strip()) <= WOW_WHY[1]:
            D.bad(at, f'why says in plain words why it is true or why it matters, {WOW_WHY[0]} to {WOW_WHY[1]} characters')
        if isinstance(t, str) and isinstance(why, str) and t.strip().lower() == why.strip().lower():
            D.bad(at, 'why repeats t; say something new')
        if not (isinstance(s, list) and len(s) == 2 and all(isinstance(x, str) and x.strip() for x in s)
                and s[1].startswith('https://')):
            D.bad(at, 's is ["Source name", "https://the page that says it"]')
        elif s[1] in seen:
            D.bad(at, 'the two facts cite the same page; each has its own')
        else:
            seen.add(s[1])
        k = w.get('k')
        if k is not None and k not in keys:
            D.bad(at, f'k {k!r} is not the key of a card in this day')
        if isinstance(t, str):
            rep = sorted(f for f in set(re.findall(r'\d[\d,.]*\d|\d', t)) if f in figs and not re.fullmatch(r'(19|20)\d\d', f) and len(f) > 1)
            if rep:
                D.bad(at, f'repeats {", ".join(rep)} from a card of the day; each fact lives in one place')


# ---------- the mockup's looks are filled every day (Shubham, 19 Dec: "always goes to fall back to the flat cards") ----------
# DATA-SPEC 3.10, QUALITY-RULES 4h, DAILY-EDITION "Every look, every day". The app draws For you's varied looks from a
# day's fields; a day that leaves them out shows plain cards. From LOOKS_FROM every day fills each look the mockup
# shows: a series part (arc), For you lines (mine) on at least LOOKS_MINE cards, the Wisdom card's quote (qt), a
# chart on every timeless card (v, so none is a sentence beside an icon) and at least LOOKS_ASK timeless questions
# (ask). Both sides (sides, check_sides) and Wait, what? (wow, check_wow) are checked on their own.
LOOKS_FROM = '2026-12-20'
LOOKS_MINE = 2
LOOKS_ASK = 2

# The big number (Shubham's review, 19 Dec: "9%, Peak share" told a reader nothing): For you shows one news card in
# three with its first figure, big, and under it `big`, one plain sentence on what that figure counts. From BIG_FROM
# every news card with facts carries it. It has no digits (the figure is right above it) and shares no 4-word run
# with the headline or hook it sits beside.
BIG_FROM = '2026-12-20'
# From BIGFIG_FROM a news card's first fact is a real figure, not a year, a decade or a span of years: For you may draw that
# figure big with `big` under it, and a date drawn big tells the reader nothing (23 Dec: "2015–2025" over a pollution study)
BIGFIG_FROM = '2026-12-24'
FIGYR = re.compile(r'^(?:1[5-9]\d\d|20\d\d)(?:s|\s?[–-]\s?(?:\d\d|1[5-9]\d\d|20\d\d))?$')
# a calendar date is not a figure either (23 Dec: "Mon Dec 21" and "Dec 10" led two news cards)
FIGDATE = re.compile(r'^(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+)?(?:\d{1,2}\s+)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?(?:\s+\d{1,2})?(?:,?\s+\d{4})?$', re.I)
BIG_LEN = (40, 120)


def check_big(D):
    d = D.d
    ds = str(d.get('date', ''))
    for i, c in enumerate(d.get('news') or []):
        if not isinstance(c, dict):
            continue
        w, b = where('news', i, c), c.get('big')
        fx0 = (c.get('facts') or [None])[0]
        if ds >= BIGFIG_FROM and isinstance(fx0, (list, tuple)) and len(fx0) >= 2 and (FIGYR.match(str(fx0[1]).strip()) or FIGDATE.match(str(fx0[1]).strip())):
            D.bad(w, f'the first fact\'s figure "{fx0[1]}" is a year, a span of years or a date; For you may draw the first figure big, so lead '
                     'with a count, an amount or a share and put the dates later (DATA-SPEC 4)')
        if b is None:
            if ds >= BIG_FROM and c.get('facts'):
                D.bad(w, 'no big: one plain sentence saying what the first fact\'s figure counts, shown under the figure when For you '
                         'draws it big (DATA-SPEC 4 and 3.10)')
            continue
        if not isinstance(b, str) or not BIG_LEN[0] <= len(b.strip()) <= BIG_LEN[1]:
            D.bad(w, f'big is one sentence of {BIG_LEN[0]} to {BIG_LEN[1]} characters on what the first figure counts')
            continue
        if re.search(r'\d', b):
            D.bad(w, 'big has a digit; the figure is drawn big right above it, so big says what it counts in words')
        if '\n' in b or '*' in b:
            D.bad(w, 'big is one plain line, no stars')
        bw = re.findall(r"[a-z']+", b.lower())
        for f in ('t', 'hook'):
            ow = re.findall(r"[a-z']+", str(c.get(f, '')).lower())
            grams = {tuple(ow[k:k + 4]) for k in range(len(ow) - 3)}
            if any(tuple(bw[k:k + 4]) in grams for k in range(len(bw) - 3)):
                D.bad(w, f'big repeats a 4-word run from {f}; say what the figure counts in new words')
                break


# ---------- Simple, Standard and Expert that truly differ (Shubham, 19 Dec), and the full story's link ----------
# "From simple to standard to expert, the content and the data representation should expand ... The expert mode should
# actually feel like expert mode." DATA-SPEC 3.12, QUALITY-RULES 4k. From LEVELS_FROM every news, markets, world and
# lessons card carries xp, the expert layer the app shows only at Expert: how it works underneath, the numbers as a
# table, what came before, what is uncertain or argued, key terms and primary sources. Simple (rl.s) is clearly shorter
# than Standard (b). And every news, markets and world story carries full: the exact article (one of its s pages, never
# a home or section page) that "Read the full story" opens.
LEVELS_FROM = '2026-12-20'
XPONE_FROM = '2026-12-22'   # one part of the expert layer is enough (his yes, 21 Dec: "Loosen all three"); G7
XP_KINDS = ('news', 'markets', 'world', 'lessons')
XP_FIELDS = {'how', 'data', 'past', 'unk', 'terms', 'src'}
XP_LEN = {'how': (250, 700), 'past': (150, 450), 'unk': (120, 400)}
XP_ROWS = (3, 8)
XP_TERMS = (2, 5)
SIMPLE_SHARE = 0.8   # rl.s at most this share of b's length
FULL_KINDS = ('news', 'markets', 'world')


def xp_problems(c, ds=''):
    """the expert layer of a story (DATA-SPEC 3.12). From XPONE_FROM a day's card may carry only the parts that add
    something (at least one of how, past, unk and data, and its sources); every part it does carry keeps its limits.
    The starter library (ds '') keeps the whole layer."""
    x = c.get('xp')
    if not isinstance(x, dict):
        return ['xp is the expert layer: {"how", "data", "past", "unk", "terms", "src"} (DATA-SPEC 3.12)']
    one = bool(ds) and ds >= XPONE_FROM
    out = []
    if one and not any(x.get(f) for f in ('how', 'past', 'unk', 'data')):
        out.append(f'xp needs at least one part that adds something: how, past, unk or data (from {XPONE_FROM}, one part is enough)')
    extra = sorted(set(x) - XP_FIELDS)
    if extra:
        out.append(f'xp has fields it does not take: {", ".join(extra)}')
    if isinstance(x.get('data'), dict) and set(x['data']) - {'cap', 'rows', 's', 'cols'}:
        out.append(f'xp.data has fields it does not take: {", ".join(sorted(set(x["data"]) - {"cap", "rows", "s", "cols"}))}')
    for f, (lo, hi) in XP_LEN.items():
        v = x.get(f)
        if one and v is None:
            continue
        if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
            out.append(f'xp.{f} is {lo} to {hi} characters ({ {"how": "the mechanism and causes underneath", "past": "what came before: history and precedent", "unk": "what is uncertain, disputed or argued the other way"}[f] })')
    dta = x.get('data')
    if one and dta is None:
        pass
    elif not isinstance(dta, dict):
        out.append('xp.data is the numbers as a table: {"cap": caption, "rows": [[label, value], ...], "s": ["Source", "https://..."]}')
    else:
        cap, rows, src = dta.get('cap'), dta.get('rows'), dta.get('s')
        if not isinstance(cap, str) or not 10 <= len(cap.strip()) <= 70:
            out.append('xp.data.cap is 10 to 70 characters: what the table shows')
        if not isinstance(rows, list) or not XP_ROWS[0] <= len(rows) <= XP_ROWS[1]:
            out.append(f'xp.data.rows has {XP_ROWS[0]} to {XP_ROWS[1]} rows')
        else:
            cols = dta.get('cols')
            nc = 1
            if cols is not None:
                if not (isinstance(cols, list) and 2 <= len(cols) <= 3 and all(isinstance(v, str) and 1 <= len(v.strip()) <= 16 for v in cols)):
                    out.append('xp.data.cols is 2 or 3 column names up to 16 characters, such as ["Median", "Mean"]')
                    cols = None
                else:
                    nc = len(cols)
            for r in rows:
                if not (isinstance(r, list) and len(r) == 1 + nc and all(isinstance(v, str) and v.strip() for v in r)
                        and len(r[0]) <= 44 and all(len(v) <= (28 if nc == 1 else 16) for v in r[1:])):
                    out.append(f'xp.data row {r!r}: [label up to 44 characters, then ' + ('a value up to 28]' if nc == 1 else f'{nc} values up to 16, one for each of cols]'))
                    break
            if sum(1 for r in rows if isinstance(r, list) and any(re.search(r'\d', str(v)) for v in r[1:])) < 2:
                out.append('xp.data shows numbers: at least 2 rows have a figure')
            facts = {tuple(f) for f in (c.get('facts') or []) if isinstance(f, list)}
            if any(isinstance(r, list) and len(r) == 2 and tuple(r) in facts for r in rows):
                out.append('xp.data repeats a pair from facts; the table goes past the card (each fact in one place)')
        if not (isinstance(src, list) and len(src) == 2 and isinstance(src[1], str) and src[1].startswith('https://')):
            out.append('xp.data.s is ["Source", "https://the page with these figures"]')
        elif CACHE_HOST.match(src[1]):
            out.append('xp.data.s is a cache or archive copy; use the page itself')
    t = x.get('terms')
    if one and t is None:
        pass
    elif not isinstance(t, list) or not XP_TERMS[0] <= len(t) <= XP_TERMS[1] or not all(
            isinstance(e, list) and len(e) == 2 and isinstance(e[0], str) and 2 <= len(e[0]) <= 40
            and isinstance(e[1], str) and 30 <= len(e[1]) <= 180 for e in t):
        out.append(f'xp.terms is {XP_TERMS[0]} to {XP_TERMS[1]} [term up to 40 characters, plain meaning 30 to 180]')
    s_ = x.get('src')
    if not isinstance(s_, list) or not 1 <= len(s_) <= 3 or not all(
            isinstance(e, list) and len(e) == 2 and isinstance(e[1], str) and e[1].startswith('https://') and not CACHE_HOST.match(e[1]) for e in s_):
        out.append('xp.src is 1 to 3 primary sources ["Name", "https://..."]: the agency, court, company, paper or text itself')
    for f in ('how', 'past', 'unk'):
        v = str(x.get(f) or '')
        if PLACEHOLDER.search(v):
            out.append(f'xp.{f} has a placeholder')
    return out


HOME_PATH = re.compile(r'^https://[^/]+/?(?:(?:[a-z-]{1,20}/){0,2})?(?:index\.html?)?$', re.I)


def full_problems(c):
    f = c.get('full')
    if not (isinstance(f, list) and len(f) == 2 and all(isinstance(v, str) and v.strip() for v in f) and f[1].startswith('https://')):
        return ['full is ["Publisher", "https://the exact article"]: what "Read the full story" opens (DATA-SPEC 3.12)']
    out = []
    srcs = {x[1] for x in (c.get('s') or []) + ((c.get('dt') or {}).get('s') or []) if isinstance(x, list) and len(x) > 1}
    if f[1] not in srcs:
        out.append('full is one of the pages in s that you read, so "Read the full story" opens the article the card rests on')
    if HOME_PATH.match(f[1]) or len(f[1].split('?')[0].rstrip('/').split('/', 3)[-1]) < 12:
        out.append(f'full {f[1]!r} looks like a home or section page; give the article itself')
    if CACHE_HOST.match(f[1]):
        out.append('full is a cache or archive copy; give the article itself')
    return out


def check_levels_deep(D):
    d = D.d
    ds = str(d.get('date', ''))
    for kind, i, c in cards(d):
        w = where(kind, i, c)
        if kind in XP_KINDS and (c.get('xp') is not None or ds >= LEVELS_FROM):
            for p in xp_problems(c, ds):
                D.bad(w, p)
        if kind in FULL_KINDS and (c.get('full') is not None or ds >= LEVELS_FROM):
            for p in full_problems(c):
                D.bad(w, p)
        if ds >= LEVELS_FROM and kind in XP_KINDS:
            rl, b = c.get('rl'), c.get('b')
            if isinstance(rl, dict) and isinstance(rl.get('s'), str) and isinstance(b, str) and len(rl['s']) > SIMPLE_SHARE * len(b):
                D.bad(w, f'rl.s is {len(rl["s"])} characters against b\'s {len(b)}; Simple is the gist, at most {int(SIMPLE_SHARE * 100)}% of Standard')


def check_looks(D):
    d = D.d
    if str(d.get('date', '')) < LOOKS_FROM:
        return
    L = [c for c in d.get('lessons') or [] if isinstance(c, dict)]
    if not any(isinstance(c.get('arc'), dict) for c in L):
        D.bad('day', 'no series part: at least one lessons card carries arc, part 1 of a new series or the next part of '
                     'one already running (DATA-SPEC 3.6 and 3.10)')
    n = sum(1 for kind, i, c in cards(d) if kind in ('news', 'world', 'markets') and isinstance(c.get('mine'), dict) and c['mine'])
    if n < LOOKS_MINE:
        D.bad('day', f'{n} news, world or markets cards carry mine; at least {LOOKS_MINE} say what the story means for a reader '
                     f'whose life touches an area (DATA-SPEC 3.8 and 3.10)')
    for c in L:
        if c.get('tp') == 'wis' and not isinstance(c.get('qt'), dict):
            D.bad(where('lessons', L.index(c), c), 'the Wisdom card has no qt: one short line from the work, read today on a page '
                                                  'in s, so For you can show it as a quote (DATA-SPEC 4 and 3.10)')
    T = [c for c in d.get('timeless') or [] if isinstance(c, dict)]
    for i, c in enumerate(T):
        if not isinstance(c.get('v'), dict) or not c['v'].get('k'):
            D.bad(f'timeless[{i}] {c.get("key", "?")}', 'no chart v: every timeless card has a picture that shows its idea '
                                                       '(steps or quad when it has no numbers), never only see beside an icon (DATA-SPEC 3.2 and 3.10)')
    if T and sum(1 for c in T if isinstance(c.get('ask'), dict)) < LOOKS_ASK:
        D.bad('day', f'fewer than {LOOKS_ASK} timeless cards have ask; at least {LOOKS_ASK} open with a question and Show me (DATA-SPEC 3.10)')


# ---------- Memes (`memes`, DATA-SPEC 3.11): the day's best trending and viral memes, never repeated ----------
# Shubham, 19 Dec: "Best, trending and viral memes around the world in either pics, gif or clip format. And of course
# non-repetitive." A meme belongs to whoever made it, so the day never copies the file: `m` is the media address on
# the original host (shown from there, credited to `by`, linked to the post in `s`), never a file in this repository.
# From MEMES_FROM every day has MEMES_N of them; a day before it may have them, checked the same way.
MEMES_FROM = '2026-12-20'
MEMES_N = (3, 6)
MEME_KINDS = ('pic', 'gif', 'clip')
MEME_FIELDS = {'key', 't', 'k', 'm', 'w', 'h', 'by', 's', 'why', 'alt', 'xp'}
MEME_LEN = {'t': (12, 90), 'by': (2, 60), 'why': (40, 200), 'alt': (20, 160)}
# where a meme's media may be shown from: the original host's own file address (no copies, no repost farms)
MEME_MEDIA = {
    'pic': re.compile(r'^https://(i\.redd\.it|i\.imgur\.com|media[0-9]?\.giphy\.com|i\.giphy\.com|upload\.wikimedia\.org)/\S+\.(jpe?g|png|webp)$', re.I),
    'gif': re.compile(r'^https://(i\.redd\.it|i\.imgur\.com|media[0-9]?\.giphy\.com|i\.giphy\.com)/\S+\.(gif|webp|mp4)$', re.I),
    'clip': re.compile(r'^https://(v\.redd\.it/\S+\.mp4|i\.imgur\.com/\S+\.mp4|media[0-9]?\.giphy\.com/\S+\.mp4|www\.youtube\.com/embed/[A-Za-z0-9_-]{11})(\?\S*)?$', re.I),
}
# where the post that `s` links to may live: the meme's original page, where its maker and date show
MEME_POST = re.compile(r'^https://(www\.|old\.)?(reddit\.com/r/[A-Za-z0-9_]+/comments/|giphy\.com/gifs/|imgur\.com/(gallery/|a/)?|'
                       r'(www\.)?youtube\.com/(watch\?v=|shorts/)|youtu\.be/|knowyourmeme\.com/memes/|tenor\.com/view/)\S+$', re.I)


def meme_site(u):
    m = re.match(r'^https://(?:www\.|old\.)?([a-z0-9.-]+)', str(u or ''), re.I)
    return (m.group(1).lower().replace('youtu.be', 'youtube.com') if m else '')


def meme_problems(x):
    """the rules every meme meets (DATA-SPEC 3.11); a list of problems"""
    if not isinstance(x, dict):
        return ['each meme is {"key", "t", "k", "m", "w", "h", "by", "s", "why", "alt"}']
    out = []
    extra = sorted(set(x) - MEME_FIELDS)
    if extra:
        out.append(f'fields a meme does not have: {", ".join(extra)}')
    k = x.get('key')
    if not isinstance(k, str) or not KEY_RX.match(k) or not 3 <= len(k) <= 60:
        out.append(f'key {k!r}: lower-case words joined by hyphens, 3 to 60 characters')
    for f, (lo, hi) in MEME_LEN.items():
        v = x.get(f)
        if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
            out.append(f'{f} is {lo} to {hi} characters')
        elif '\n' in v:
            out.append(f'{f} is one line')
    kind = x.get('k')
    if kind not in MEME_KINDS:
        out.append(f'k is one of {", ".join(MEME_KINDS)} (a picture, a GIF or a short clip)')
    m = x.get('m')
    if kind in MEME_KINDS and not (isinstance(m, str) and MEME_MEDIA[kind].match(m)):
        out.append(f'm {m!r} is not a {kind} address on the original host the app may show it from (DATA-SPEC 3.11): '
                   'never a copy in this repository, a repost site or a shortened link')
    for f in ('w', 'h'):
        v = x.get(f)
        if not isinstance(v, int) or isinstance(v, bool) or not 120 <= v <= 4000:
            out.append(f'{f} is the media\'s width or height in pixels, a whole number from 120 to 4000 (so the card keeps its place while it loads)')
    if isinstance(x.get('w'), int) and isinstance(x.get('h'), int) and x['w'] and not 0.4 <= x['h'] / x['w'] <= 2.2:
        out.append('the media is too tall or too wide to fit a phone screen (height over width must be 0.4 to 2.2)')
    src = x.get('s')
    if not (isinstance(src, list) and len(src) == 2 and all(isinstance(v, str) and v.strip() for v in src)):
        out.append('s is ["Site or account name", "https://the original post"]')
    elif not MEME_POST.match(src[1]):
        out.append(f's links {src[1]!r}; link the original post on Reddit, Giphy, Imgur, YouTube, Know Your Meme or Tenor, where its maker shows')
    elif CACHE_HOST.match(src[1]):
        out.append('s is a cache or archive copy; link the post itself')
    for f in ('t', 'why', 'alt'):
        v = str(x.get(f) or '')
        if PLACEHOLDER.search(v):
            out.append(f'{f} has a placeholder')
    return out


def check_memes(D):
    d = D.d
    ds = str(d.get('date', ''))
    M = d.get('memes')
    if M is None:
        if ds >= MEMES_FROM:
            D.bad('memes', f'a day from {MEMES_FROM} has {MEMES_N[0]} to {MEMES_N[1]} memes in `memes` (DATA-SPEC 3.11)')
        return
    if not isinstance(M, list) or not MEMES_N[0] <= len(M) <= MEMES_N[1]:
        D.bad('memes', f'memes is a list of {MEMES_N[0]} to {MEMES_N[1]} memes (DATA-SPEC 3.11)')
        return
    # never repeated: no key, post, media or caption that any earlier day used (every day file, not a window)
    seen_k, seen_u, seen_fp = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json'))):
        pd = os.path.basename(f)[4:14]
        if pd >= ds:
            continue
        try:
            for y in json.load(open(f, encoding='utf-8')).get('memes') or []:
                if isinstance(y, dict):
                    seen_k.setdefault(y.get('key'), pd)
                    for u in (y.get('m'), (y.get('s') or [None, None])[1]):
                        if u:
                            seen_u.setdefault(str(u).split('?')[0].rstrip('/').lower(), pd)
                    seen_fp.setdefault(tuple(fingerprint(str(y.get('t', '')))), pd)
        except Exception:
            pass
    other_k = {e.get('k') for e in history_entries(before=ds)} | {c.get('key') for _, _, c in all_cards(d)}
    sites, today = [], set()
    for i, x in enumerate(M):
        at = f'memes[{i}] {x.get("key", "?") if isinstance(x, dict) else "?"}'
        ps = meme_problems(x)
        for p in ps:
            D.bad(at, p)
        if not isinstance(x, dict):
            continue
        k = x.get('key')
        if k in seen_k:
            D.bad(at, f'key {k!r} was a meme on {seen_k[k]}; a meme never repeats')
        elif k in other_k:
            D.bad(at, f'key {k!r} is already a card key; each meme has its own')
        for u in (x.get('m'), (x.get('s') or [None, None])[1] if isinstance(x.get('s'), list) else None):
            if not u:
                continue
            n = str(u).split('?')[0].rstrip('/').lower()
            if n in seen_u:
                D.bad(at, f'{u} was already shown on {seen_u[n]}; a meme never repeats')
            if n in today:
                D.bad(at, f'{u} is used twice today')
            today.add(n)
        fp = tuple(fingerprint(str(x.get('t', ''))))
        if fp and fp in seen_fp:
            D.bad(at, f'the same caption ran on {seen_fp[fp]}; a meme never repeats')
        if isinstance(x.get('s'), list) and len(x['s']) == 2:
            sites.append(meme_site(x['s'][1]))
    if ds >= MEMES_FROM and len(set(sites)) < 2 and len(M) >= MEMES_N[0]:
        D.bad('memes', 'every meme comes from one site; take them from at least 2 (the best of the day around the world, not one feed)')
    kinds = {x.get('k') for x in M if isinstance(x, dict)}
    if ds >= MEMES_FROM and len(kinds) < 2:
        D.bad('memes', 'every meme is the same kind; mix pictures, GIFs and clips (at least 2 kinds)')


def meme_urls(d, numbered=False):
    out = []
    for i, x in enumerate(d.get('memes') or [] if isinstance(d.get('memes'), list) else []):
        if not isinstance(x, dict):
            continue
        s = x.get('s')
        for u in ([s[1]] if isinstance(s, list) and len(s) == 2 and isinstance(s[1], str) else []) + [x.get('m')]:
            if isinstance(u, str) and u.startswith('https://') and 'youtube.com/embed/' not in u:
                out.append((i, u) if numbered else u)
    return out


def list_keys():
    """every key a card's go may point at: python3 scripts/check_day.py --keys"""
    for e in sorted(history_entries(), key=lambda e: (str(e.get('d')), str(e.get('k')))):
        print(f'{str(e.get("d")):10}  {str(e.get("tp")):7} {str(e.get("k")):44} {e.get("t")}')
    for c in library_cards():
        print(f'{"library":10}  {str(c.get("tp")):7} {str(c.get("key")):44} {c.get("t")}')


def report(D):
    name = os.path.relpath(D.path, ROOT) if D.path.startswith(ROOT) else D.path
    note = getattr(D, 'note', '')
    if not D.problems:
        print(f'PASS {name}' + (f' ({note})' if note else ''))
        return True
    print(f'FAIL {name}: {len(D.problems)} problem(s)' + (f' ({note})' if note else ''))
    for n, p in enumerate(D.problems[:80], 1):
        print(f'  {n}. {p}')
    if len(D.problems) > 80:
        print(f'  ... and {len(D.problems) - 80} more')
    return False


DATED = ('DEEP', 'SOFT_FROM', 'LISTEN_FROM', 'BRIEF_LESSONS_FROM', 'SNAP_FROM', 'XCHECK_FROM', 'INSIGHT_FROM', 'GATE_FROM', 'PICTURE_FROM', 'GO_FROM', 'TIMELESS_FROM', 'RL_FROM', 'SIDES_FROM', 'ARC_FROM', 'MINE_FROM', 'WOW_FROM', 'LOOKS_FROM', 'BIG_FROM', 'BIGFIG_FROM', 'LEVELS_FROM', 'MEMES_FROM', 'SCI_FROM', 'PHOTO_FROM', 'XP_ALL_FROM', 'SIGNAL_FROM', 'QUALITY_FROM', 'ONCE_FROM', 'TODAY_FROM', 'WISTODAY_FROM', 'HOOK_FROM', 'PIC_ALL_FROM', 'GUESS_FROM', 'MKT_FROM', 'ONE_FROM', 'STORIES_FROM', 'STORYPIC_FROM', 'FU_FROM', 'FUSAME_FROM', 'GLOSS_FROM', 'CALL_FROM', 'YOU_FROM', 'FRAMES_FROM', 'ONE_STORY_FROM', 'EN_FROM', 'BRIEF_EN_FROM', 'BRIEF_MIX_FROM', 'WRITERS_FROM', 'PLAIN_FROM', 'XPONE_FROM', 'YOU_REAL_FROM', 'SIGNAL_REAL_FROM', 'SAYONCE_FROM', 'PICSAY_FROM', 'RUPEE_FROM', 'SHAPE_FROM')


def apply_rules_as_of(day):
    """--as-of DAY: every dated rule that starts on or before DAY applies to the days checked in this run."""
    g = globals()
    on = [n for n in DATED if g[n] <= day]
    for n in on:
        g[n] = '0000-00-00'
    return on



# ---------- the six topics of 19 Dec (DATA-SPEC 4.1): never repeated, and Manhood kept respectful ----------
# A lesson in phys, chem, envs, mnat, anim or grit is checked on any day that has one; from SCI_FROM every day has one
# of each (the missing-topic check above). Beyond the idea check every lesson has, these never repeat across all
# earlier day files: the source page, the headline idea (t) and the real example (dt.e). A grit card teaches
# discipline, responsibility, courage and handling pressure from evidence and real lives; it never uses manosphere
# talk or speaks down to women or anyone else.
GRIT_BANNED = re.compile(r"\b(alpha|beta|sigma)[ -]?(male|males|men|mindset)\b|\bhigh[ -]value (man|men|male)\b|\bred[ -]?pill|"
                         r"\bmanosphere\b|\bhypergam|\bfemales\b|\breal men\b|\bwomen (are|always|never)\b|\bsimp\b|\bsoy\b|"
                         r"\bmasculine energy\b|\bdominate (her|women|others)\b", re.I)


def _norm_url(u):
    return re.sub(r'^https?://(www\.)?', '', str(u or '').split('#')[0].split('?')[0]).rstrip('/').lower()


def sci_problems(c, seen_u, seen_t, seen_e):
    """problems of one lesson in the six topics against what ran before (sources, headline, example)"""
    out = []
    dt = c.get('dt') if isinstance(c.get('dt'), dict) else {}
    for x in (c.get('s') or []) + (dt.get('s') or []):
        if isinstance(x, list) and len(x) > 1 and str(x[1]).startswith('https://'):
            n = _norm_url(x[1])
            if n in seen_u:
                out.append(f'source {x[1]} was already used by {seen_u[n]}; find a new page for a new idea (DATA-SPEC 4.1)')
    ts = idea_stems(re.sub(r'\*', '', str(c.get('t', ''))))
    for o, w in seen_t.items():
        if len(ts) >= 3 and len(ts & o) >= max(3, int(.7 * min(len(ts), len(o)))):
            out.append(f'headline says the same as {w}; never repeat a story or concept (DATA-SPEC 4.1)')
            break
    ex = (dt.get('e') or {}).get('p') if isinstance(dt.get('e'), dict) else None
    if isinstance(ex, str):
        fp = idea_stems(ex)
        for o, w in seen_e.items():
            if fp and o and len(fp & o) / len(fp | o) >= .45:
                out.append(f'dt.e retells the example of {w}; pick a new real case (DATA-SPEC 4.1)')
                break
    if c.get('tp') == 'grit':
        txt = json.dumps({k: c.get(k) for k in ('t', 'hook', 'b', 'dt', 'take', 'try', 'rl', 'xp', 'see', 'q')}, ensure_ascii=False)
        m = GRIT_BANNED.search(txt)
        if m:
            out.append(f'"{m.group(0)}" is not how Sutras talks about manhood: teach discipline, responsibility, courage and calm under pressure from evidence and real lives, respectful to everyone (DATA-SPEC 4.1)')
    return out


def check_sci(D):
    d = D.d
    ds = str(d.get('date', ''))
    mine = [(i, c) for k, i, c in cards(d) if k == 'lessons' and c.get('tp') in SCI_TOPICS]
    if not mine:
        return
    seen_u, seen_t, seen_e = {}, {}, {}
    for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json'))):
        pd = os.path.basename(f)[4:14]
        if pd >= ds:
            continue
        try:
            for c in json.load(open(f, encoding='utf-8')).get('lessons') or []:
                if not isinstance(c, dict) or c.get('tp') not in SCI_TOPICS:
                    continue
                w = f'{c.get("key")} on {pd}'
                dt = c.get('dt') if isinstance(c.get('dt'), dict) else {}
                for x in (c.get('s') or []) + (dt.get('s') or []):
                    if isinstance(x, list) and len(x) > 1:
                        seen_u.setdefault(_norm_url(x[1]), w)
                seen_t.setdefault(idea_stems(re.sub(r'\*', '', str(c.get('t', '')))), w)
                ex = (dt.get('e') or {}).get('p') if isinstance(dt.get('e'), dict) else None
                if isinstance(ex, str):
                    seen_e.setdefault(idea_stems(ex), w)
        except Exception:
            pass
    for i, c in mine:
        w = where('lessons', i, c)
        for p in sci_problems(c, seen_u, seen_t, seen_e):
            D.bad(w, p)
        dt = c.get('dt') if isinstance(c.get('dt'), dict) else {}
        k = f'{c.get("key")} today'
        for x in (c.get('s') or []) + (dt.get('s') or []):
            if isinstance(x, list) and len(x) > 1:
                seen_u.setdefault(_norm_url(x[1]), k)
        seen_t.setdefault(idea_stems(re.sub(r'\*', '', str(c.get('t', '')))), k)
        ex = (dt.get('e') or {}).get('p') if isinstance(dt.get('e'), dict) else None
        if isinstance(ex, str):
            seen_e.setdefault(idea_stems(ex), k)



# ---------- Photos (`ph`, DATA-SPEC 3.13): a real, freely licensed photo where it adds something, never repeated ----------
# His ask of 19 Dec: a proper photo on news every day, and on other topics only where a real picture helps (science and
# nature, animals, mindset, timeless cards, world and markets). Only free licences, credited; never a news site's photo,
# never one used on an earlier day. People may be shown; nothing graphic or distressing.
PHOTO_FROM = '2026-12-20'
PH_U = re.compile(r'^https://((upload|thumb)\.wikimedia\.org/wikipedia/commons/thumb/[0-9a-f]/[0-9a-f]{2}/[^/?#]+/(lossy-page1-)?(\d+)px-[^/?#]+|'
                  r'images\.unsplash\.com/photo-[\w-]+\?[^#]*\bw=(\d+)[^#]*|images\.pexels\.com/photos/\d+/[^?#]+\?[^#]*\bw=(\d+)[^#]*|'
                  r'images-assets\.nasa\.gov/image/[\w.-]+/[\w.-]+~(medium|small)\.jpg)$')
PH_WHOLE = re.compile(r'^https://upload\.wikimedia\.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/[^/?#]+\.(?:jpe?g|png|webp)$', re.I)   # a file that is itself small has no bigger thumb
PH_PG = re.compile(r'^https://(commons\.wikimedia\.org/wiki/File:[^?#]+|unsplash\.com/photos/[\w-]+|www\.pexels\.com/photo/[\w-]+/?|'
                   r'images\.nasa\.gov/details/[\w.-]+)$')
PH_LIC = {'CC0', 'Public domain', 'CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 2.5',
          'CC BY-SA 3.0', 'CC BY-SA 4.0', 'OGL 3', 'Unsplash License', 'Pexels License', 'NASA (public domain)'}
PH_COMMONS_PX = {330, 500, 960, 1280}  # Wikimedia serves thumbnails only at its standard sizes (others answer 400)
PH_TP = {'phys', 'chem', 'envs', 'mnat', 'anim', 'grit'}


def _ph_id(u):
    """one id per photo, whatever size or query a later day asks for"""
    u = str(u or '')
    m = re.search(r'/commons/thumb/[0-9a-f]/[0-9a-f]{2}/([^/?#]+)/', u) or re.search(r'commons\.wikimedia\.org/wiki/File:([^?#]+)', u) \
        or re.search(r'wikimedia\.org/wikipedia/commons/[0-9a-f]/[0-9a-f]{2}/([^/?#]+)$', u)
    if m:
        return 'commons:' + urllib.parse.unquote(m.group(1)).replace(' ', '_').lower()
    m = re.search(r'images\.unsplash\.com/(photo-[\w-]+)', u) or re.search(r'unsplash\.com/photos/(?:[\w-]*-)?([\w]+)$', u)
    if m:
        return 'unsplash:' + m.group(1).lower()
    m = re.search(r'pexels\.com/photos?/(?:[\w-]*-)?(\d+)', u)
    if m:
        return 'pexels:' + m.group(1)
    m = re.search(r'nasa\.gov/(?:image|details)/([\w.-]+)', u)
    return 'nasa:' + m.group(1).lower() if m else u.split('?')[0].lower()


def photo_problems(ph):
    if not isinstance(ph, dict):
        return ['ph is {u, w, h, by, lic, pg, alt} (DATA-SPEC 3.13)']
    out = []
    u, pg = str(ph.get('u', '')), str(ph.get('pg', ''))
    m = PH_U.match(u)
    if not m and PH_WHOLE.match(u):
        if not (isinstance(ph.get('w'), int) and ph['w'] <= 1280):
            out.append('ph.u is a whole file on Commons; take its 960px thumb, or say its real width in w when the file itself is 1280 or less')
        m = True
    elif not m:
        out.append('ph.u is the photo file itself on Wikimedia Commons (a /thumb/ size), Unsplash, Pexels or NASA images; never a news site\'s photo')
    else:
        px = next((g for g in (m.group(4), m.group(5), m.group(6)) if g), None)
        if m.group(4) and int(m.group(4)) not in PH_COMMONS_PX:
            out.append(f'ph.u asks Commons for {px} pixels; Commons serves only its standard sizes, so use 960px- (or 500px- or 1280px-)')
        elif px and not 320 <= int(px) <= 1280:
            out.append(f'ph.u is {px} pixels wide; ask for 320 to 1280 so the page stays fast')
    if not PH_PG.match(pg):
        out.append('ph.pg is the photo\'s own page, where its licence is stated (commons.wikimedia.org/wiki/File:..., unsplash.com/photos/..., www.pexels.com/photo/..., images.nasa.gov/details/...)')
    elif m and _ph_id(u) != _ph_id(pg):
        out.append('ph.u and ph.pg are not the same photo')
    if not (isinstance(ph.get('w'), int) and isinstance(ph.get('h'), int) and ph['w'] > 0 and ph['h'] > 0 and .5 <= ph['w'] / ph['h'] <= 2.4):
        out.append('ph.w and ph.h are the photo\'s width and height in pixels (landscape or square, 0.5 to 2.4 wide per high)')
    by = ph.get('by')
    if not (isinstance(by, str) and 2 <= len(by) <= 80 and '<' not in by):
        out.append('ph.by credits who took or owns it, as the photo page names them (2 to 80 characters, plain text)')
    if ph.get('lic') not in PH_LIC:
        out.append(f'ph.lic is the licence the photo page states, one of: {", ".join(sorted(PH_LIC))} (no NC or ND licence)')
    alt = ph.get('alt')
    if not (isinstance(alt, str) and 20 <= len(alt) <= 160):
        out.append('ph.alt says what the photo shows, 20 to 160 characters')
    extra = set(ph) - {'u', 'w', 'h', 'by', 'lic', 'pg', 'alt'}
    if extra:
        out.append(f'ph has fields it does not use: {", ".join(sorted(extra))}')
    return out


# ---------- no garbage (Shubham, 19 Dec: "I don't want garbage in my Sutras app ... make sure it never happens again").
# From QUALITY_FROM: tables say each thing once and compare in columns, sections never repeat each other, a picture of an
# idea with figures shows the figures, a quiz's right answer moves around, and a story links only to ideas it shows.
# DATA-SPEC 3.20, QUALITY-RULES 4n, DAILY-EDITION "No garbage".
QUALITY_FROM = '2026-12-20'
QUIZ_SPREAD = (5, 0.6)       # with at least 5 quizzes in a day, no one answer position holds more than 60%
REPEAT_N = 6                 # a run of this many words shared by two sections is a repeat
STOPW = set('the a an of to and or in on for with by is are was were be it its this that as at from into than then their there '
            'they them what why how when where which who more most less not no one two all any can may will would should about after '
            'before over under out up down so if but also just very much many some such only own same other our your his her we you'.split())


def _qwords(t):
    return re.sub(r'[^a-z0-9 ]', ' ', re.sub(r'\*', '', str(t or '').lower())).split()


def _runs(t, n=REPEAT_N):
    w = _qwords(t)
    return {' '.join(w[i:i + n]) for i in range(len(w) - n + 1)}


def table_problems(dta):
    """a table says each thing once: no row twice, no pairs that belong in columns, no long shared start; a list of problems"""
    out = []
    rows = [r for r in (dta.get('rows') or []) if isinstance(r, list) and r and isinstance(r[0], str)]
    labs = [' '.join(_qwords(r[0])) for r in rows]
    if len(set(labs)) < len(labs):
        dup = sorted({l for l in labs if labs.count(l) > 1})
        out.append(f'xp.data has the same row label twice ({dup[0]!r}); each row says what differs from the others')
    if dta.get('cols') is None:
        # the same rows told twice for two things (median ... / mean ...): one word swaps for another in two or more rows
        swaps, seen = collections.Counter(), {}
        for l in labs:
            w = l.split()
            if len(w) < 2:
                continue
            for i in range(len(w)):
                if re.match(r'^\d', w[i]):
                    continue
                k = ' '.join(w[:i] + ['_'] + w[i + 1:])
                if k in seen and seen[k] != w[i]:
                    swaps[tuple(sorted((seen[k], w[i])))] += 1
                seen.setdefault(k, w[i])
        sw = [p for p, n in swaps.items() if n >= 2]
        if sw:
            a, b = sw[0]
            out.append(f'xp.data tells the same rows twice, once for "{a}" and once for "{b}"; put them side by side: "cols": ["{a.capitalize()}", "{b.capitalize()}"] and one row for each measure')
    starts = collections.Counter(' '.join(l.split()[:2]) for l in labs if len(l.split()) >= 3)
    for st, n in starts.items():
        if n >= 3 and not all(w in STOPW for w in st.split()):
            out.append(f'xp.data starts {n} rows with the same words ("{st} ..."); say them once in the caption or a column name, and let each row say only what differs')
            break
    return out


def repeat_problems(c):
    """the telling and the expert layer never say the same thing twice; a list of problems"""
    x = c.get('xp') if isinstance(c.get('xp'), dict) else {}
    secs = [('b', c.get('b')), ('rl.x', (c.get('rl') or {}).get('x') if isinstance(c.get('rl'), dict) else None)]
    secs += [(f'xp.{f}', x.get(f)) for f in ('how', 'past', 'unk')]
    secs = [(n, t) for n, t in secs if isinstance(t, str) and t.strip()]
    out = []
    for i in range(len(secs)):
        for j in range(i + 1, len(secs)):
            (a, ta), (b, tb) = secs[i], secs[j]
            if {a, b} == {'b', 'rl.x'}:
                continue   # level_problems keeps the expert telling apart from b
            g = sorted(_runs(ta) & _runs(tb))
            if g:
                out.append(f'{a} and {b} say the same thing ("{g[0]} ..."); say it once, in the part it belongs to')
    return out


def picture_problems(kind, c):
    """an idea's picture carries what it teaches; a list of problems"""
    v = c.get('v')
    if not isinstance(v, dict) or v.get('k') != 'quad':
        return []
    out = []
    items = [i for i in (v.get('items') or []) if isinstance(i, dict)]
    if v.get('k') == 'quad':
        big = [str(i.get('v', '')).strip().lower() for i in items]
        labels = {str(i.get('l', '')).strip().lower() for i in items}
        if len(set(big)) < len(big):
            out.append('v: two quad boxes show the same big word; each box says something of its own')
        if any(b in labels for b in big):
            out.append('v: a quad box shows another box\'s label as its big word; that says nothing new')
    text = ' '.join(str(i.get(f, '')) for i in items for f in ('l', 'v', 's'))
    if kind in ('lessons', 'timeless') and len(re.findall(r'\b\d[\d,.]*\b', str(c.get('b') or ''))) >= 3 and not re.search(r'\d', text):
        out.append('v: the idea is told with figures but its quad shows only words; draw real figures from a source that show the idea at work (bars, hbars, line, split or stat), never b\'s own numbers again (each fact in one place)')
    return out


def check_quality(D):
    d = D.d
    if str(d.get('date', '')) < QUALITY_FROM:
        return
    pos = collections.Counter()
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        q = c.get('q')
        if isinstance(q, dict) and isinstance(q.get('a'), int):
            pos[q['a']] += 1
        x = c.get('xp')
        if isinstance(x, dict) and isinstance(x.get('data'), dict):
            for p in table_problems(x['data']):
                D.bad(w, p)
        for p in repeat_problems(c):
            D.bad(w, p)
        for p in picture_problems(kind, c):
            D.bad(w, p)
    n = sum(pos.values())
    if n >= QUIZ_SPREAD[0] and max(pos.values()) / n > QUIZ_SPREAD[1]:
        a, k = pos.most_common(1)[0]
        D.bad('day', f'{k} of {n} quizzes have the right answer in place {a + 1}; vary where the right answer sits (no one place more than {int(QUIZ_SPREAD[1] * 100)}%)')


# ---------- once only, and links with proof (Shubham, 19 Dec: "it should never repeat ever again"; 20 Dec review of
# the first edition written alone: two lessons were already cards in lib/timeless.json, one timeless card retold a
# library idea under a new key, and two news stories linked to ideas they do not show). From ONCE_FROM:
# - no card of the day takes a key, or the idea behind a key, that a library card or an earlier day already has;
# - a link from a story (news, markets, world) to an idea (a lesson or timeless card) carries ev: the story's own words,
#   copied exactly from its b, rl or xp, where the idea happens. No such sentence means no link.
# DATA-SPEC 3.21, QUALITY-RULES 4o, DAILY-EDITION "Once only, links with proof".
ONCE_FROM = '2026-12-21'
EV_LEN = (30, 220)


def _keywords(k):
    return {x for x in str(k or '').lower().split('-') if x and not x.isdigit() and x not in STOPW}


def _evtext(t):
    t = unicodedata.normalize('NFKC', str(t or '')).replace('*', '')
    t = re.sub(r"[\u2018\u2019\u02bc]", "'", t)
    t = re.sub(r'[\u201c\u201d]', '"', t)
    return re.sub(r'\s+', ' ', t).strip().lower()


def _tnums(t):
    """the figures of a text that a reader would notice twice: 3 or more digits (years, amounts), decimals and
    percentages; not part of a name (B-59, SPT-3G) and not a clock time"""
    out = set()
    for m in re.finditer(r'(?<![A-Za-z0-9:\-])\d[\d,]*(?:\.\d+)?(%?)(?![\d:])', str(t or '')):
        x = m.group(0)
        n = x.rstrip('%').replace(',', '')
        if len(n.replace('.', '')) >= 3 or '.' in n or x.endswith('%'):
            out.add(n)
    return out


def table_echo(c, year=''):
    """figures of the Expert table that the Expert screen already says in words: each fact in one place"""
    xp = c.get('xp') if isinstance(c.get('xp'), dict) else {}
    dt = xp.get('data') if isinstance(xp.get('data'), dict) else {}
    cells = set()
    for r in dt.get('rows') or []:
        if isinstance(r, list):
            cells |= _tnums(' '.join(str(x) for x in r))
    if not cells:
        return []
    rl = c.get('rl') if isinstance(c.get('rl'), dict) else {}
    out = []
    for name, text in (('b', c.get('b')), ('rl.x', rl.get('x')), ('xp.how', xp.get('how')), ('xp.past', xp.get('past')), ('xp.unk', xp.get('unk'))):
        same = sorted((cells & _tnums(text)) - {year})
        if same:
            out.append(f'xp.data repeats {", ".join(same[:4])} from {name}; each fact in one place: the table gives figures the words do not (or say it only in the words)')
    return out


def once_problems(d, ds):
    """(where, problem) pairs for ONCE_FROM"""
    out = []
    lib = library_cards()
    old = [(c['key'], 'lib/timeless.json', str(c.get('t', ''))) for c in lib]
    old += [(e.get('k'), e.get('d'), str(e.get('t', ''))) for e in history_entries(before=ds) if e.get('k')]
    libk = {c['key'] for c in lib}
    libfp = [(set(fingerprint(str(c.get('t', '')))), c['key']) for c in lib]
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        k = c.get('key')
        if k in libk:
            out.append((w, f'key {k!r} is already a card in lib/timeless.json; a card never repeats, so teach a new idea'))
            continue
        fp = set(fingerprint(str(c.get('t', ''))))
        hit = next((lk for f, lk in libfp if len(fp & f) > 4), None)
        if hit:
            out.append((w, f'headline is a near-duplicate of the library card {hit!r}; teach a new idea'))
            continue
        if kind in ('lessons', 'timeless'):
            kw = _keywords(k)
            for ok, od, ot in old:
                okw = _keywords(ok)
                if ok != k and len(okw) >= 2 and okw <= kw:
                    out.append((w, f'key {k!r} retells {ok!r} ({od}: "{ot[:60]}"); the same idea under a new key is a repeat'))
                    break
    for kind, i, c in all_cards(d):
        for p in table_echo(c, ds[:4]):
            out.append((where(kind, i, c), p))
    ideas = {c.get('key'): c for kind, i, c in all_cards(d) if kind in ('lessons', 'timeless')}
    for kind, i, c in cards(d):
        if kind not in ('news', 'markets', 'world'):
            continue
        w = where(kind, i, c)
        rl = c.get('rl') if isinstance(c.get('rl'), dict) else {}
        xp = c.get('xp') if isinstance(c.get('xp'), dict) else {}
        story = _evtext(' '.join([str(c.get('b', ''))] + [str(v) for v in rl.values()] + [str(xp.get('how', '')), str(xp.get('past', ''))]))
        for L in c.get('links') or []:
            if not isinstance(L, dict) or L.get('to') not in ideas:
                continue
            ev = L.get('ev')
            to = L.get('to')
            if not isinstance(ev, str) or not ev.strip():
                out.append((w, f'link to the idea {to!r} needs ev: the story\'s own words, copied exactly, where {to} happens; if no sentence of the story shows it, drop the link'))
            elif not EV_LEN[0] <= len(ev) <= EV_LEN[1] or len(ev.split()) < 6:
                out.append((w, f'link to {to!r}: ev is {len(ev)} characters and {len(ev.split())} words; {EV_LEN[0]} to {EV_LEN[1]} characters, 6 words or more'))
            elif _evtext(ev) not in story:
                out.append((w, f'link to {to!r}: ev is not the story\'s own words; copy the sentence from its b, rl or xp exactly: {ev[:70]!r}'))
    return out


def check_once(D):
    ds = str(D.d.get('date', ''))
    if ds < ONCE_FROM:
        return
    for w, p in once_problems(D.d, ds):
        D.bad(w, p)


# ---------- R1 Finite Today (20 Dec owner decision, from 2026-12-21) ----------
# Every edition chooses the 12 items of Today: 3 news/world, 1 markets, 4 lessons (money, science, mind, wis|veda),
# 1 poem (or the other of wis|veda), 1 timeless, 1 wow:0|1, 1 meme key.
TODAY_FROM = '2026-12-21'
WISTODAY_FROM = '2026-12-22'
MONEY_SLOT = {'micro', 'macro', 'money', 'fin'}
SCI_SLOT = {'phys', 'chem', 'envs', 'mnat', 'anim', 'how', 'math', 'stat', 'cs', 'ml', 'ai', 'bio'}
MIND_SLOT = {'psych', 'pers', 'game', 'ethics', 'philo', 'grit', 'hist', 'big', 'story', 'nature', 'words', 'power'}


def check_today(D):
    d = D.d
    ds = str(d.get('date', ''))
    td = d.get('today')
    if td is None:
        if ds >= TODAY_FROM:
            D.bad('today', 'required from ' + TODAY_FROM + ': list 12 picks (3 news, 1 markets, 4 lessons, 1 poem/verse, 1 timeless, 1 wow:0|1, 1 meme key)')
        return
    if not isinstance(td, list) or len(td) != 12 or not all(isinstance(x, str) and x.strip() for x in td):
        D.bad('today', f'today must be a list of exactly 12 strings (got {len(td) if isinstance(td, list) else type(td).__name__})')
        return
    if len(set(td)) != 12:
        D.bad('today', 'today contains duplicate entries')
        return
    by_k = {}
    for k in ('news', 'world', 'markets', 'lessons', 'poems', 'timeless'):
        for c in d.get(k) or []:
            if isinstance(c, dict) and isinstance(c.get('key'), str):
                by_k[c['key']] = (k, c)
    wows = {f'wow:{i}' for i in range(len(d.get('wow') or []))}
    memes = {m.get('key') for m in (d.get('memes') or []) if isinstance(m, dict) and isinstance(m.get('key'), str)}
    n_news = n_mkt = n_tl = n_wow = n_meme = n_money = n_sci = n_mind = n_wv = n_poem = 0
    wv_tps = set()
    for ref in td:
        if ref in wows:
            n_wow += 1
        elif ref in memes:
            n_meme += 1
        elif ref in by_k:
            k, c = by_k[ref]
            tp = c.get('tp', '')
            if k in ('news', 'world'):
                n_news += 1
            elif k == 'markets':
                n_mkt += 1
            elif k == 'timeless':
                n_tl += 1
            elif k == 'poems':
                n_poem += 1
            elif k == 'lessons':
                if tp in ('wis', 'veda'):
                    n_wv += 1
                    wv_tps.add(tp)
                elif tp in MONEY_SLOT:
                    n_money += 1
                elif tp in SCI_SLOT:
                    n_sci += 1
                elif tp in MIND_SLOT:
                    n_mind += 1
                else:
                    D.bad('today', f'lesson {ref!r} ({tp!r}) does not fit a Today lesson slot')
        else:
            D.bad('today', f'unknown pick {ref!r} (must match a key in this edition, wow:0|1, or a meme key)')
    if n_news != 3:
        D.bad('today', f'needs 3 news/world picks (got {n_news})')
    if n_mkt != 1:
        D.bad('today', f'needs 1 markets pick (got {n_mkt})')
    if n_tl != 1:
        D.bad('today', f'needs 1 timeless pick (got {n_tl})')
    if n_wow != 1:
        D.bad('today', f'needs 1 wow pick (wow:0 or wow:1; got {n_wow})')
    if n_meme != 1:
        D.bad('today', f'needs 1 meme key pick (got {n_meme})')
    if n_money < 1 or n_sci < 1 or n_mind < 1 or n_wv < 1 or (n_poem == 0 and len(wv_tps) < 2) or (n_poem + n_wv < 2):
        D.bad('today', f'lessons+poem slots need 1 money ({n_money}), 1 science ({n_sci}), 1 mind ({n_mind}), 1 wis|veda and 1 poem or the other of wis|veda (poem={n_poem}, wv={sorted(wv_tps)})')
    # the Wisdom quote card is one of For you's looks (DATA-SPEC 3.10) and For you shows only Today's picks, so the Wisdom
    # card is always one of them (21 Dec: Today took the verse and the poem, and the quote card was missing)
    if ds >= WISTODAY_FROM and 'wis' not in wv_tps:
        D.bad('today', f'from {WISTODAY_FROM}: Today must include the Wisdom card (tp wis), so its quote card shows on For you; take the verse or the poem as the other pick')


# ---------- R3 Hook first (20 Dec owner decision, from 2026-12-21) ----------
HOOK_FROM = '2026-12-21'
WIRE_OPEN = re.compile(r'^(An international|The Union|According to|Officials said|In a statement|Authorities)', re.I)


def check_hooks(D):
    ds = str(D.d.get('date', ''))
    if ds < HOOK_FROM:
        return
    for kind in ('news', 'markets', 'world', 'lessons', 'timeless'):
        for i, c in enumerate(D.d.get(kind) or []):
            if not isinstance(c, dict):
                continue
            w = where(kind, i, c)
            hk = str(c.get('hook') or '').strip()
            if not hk:
                D.bad(w, 'hook is required from ' + HOOK_FROM + ' (8-18 words, concrete opener)')
                continue
            nw = len(hk.split())
            if not 8 <= nw <= 18:
                D.bad(w, f'hook has {nw} words; must be 8 to 18 words (R3)')
            if WIRE_OPEN.search(hk):
                D.bad(w, f'hook uses a wire-style opener: {hk[:48]!r} (R3)')


# ---------- R8 A picture on every lesson and timeless card (from 2026-12-21) ----------
PIC_ALL_FROM = '2026-12-21'


def check_pic_all(D):
    ds = str(D.d.get('date', ''))
    if ds < PIC_ALL_FROM:
        return
    for kind in ('lessons', 'timeless'):
        for i, c in enumerate(D.d.get(kind) or []):
            if not isinstance(c, dict):
                continue
            w = where(kind, i, c)
            has_ph = isinstance(c.get('ph'), dict) and bool(c['ph'].get('u'))
            has_v = isinstance(c.get('v'), dict) and bool(c['v'].get('k'))
            if not (has_ph or has_v):
                D.bad(w, 'every lesson and timeless card needs a photo (ph) or drawn diagram (v) from ' + PIC_ALL_FROM + ' (R8)')
            see = str(c.get('see') or '').strip()
            if len(see.split()) < 6:
                D.bad(w, f'see caption has {len(see.split())} words; needs a teaching line of 6+ words (R8)')
            elif see.lower() in {str(c.get('t') or '').strip().lower(), str(c.get('sh') or '').strip().lower()}:
                D.bad(w, 'see caption repeats the title or short tag instead of teaching something (R8)')


# ---------- R9 Guess first (from 2026-12-21) ----------
GUESS_FROM = '2026-12-21'


def check_guess(D):
    ds = str(D.d.get('date', ''))
    if ds < GUESS_FROM:
        return
    for i, c in enumerate(D.d.get('timeless') or []):
        if not isinstance(c, dict) or not c.get('ask'):
            continue
        w = where('timeless', i, c)
        ask = c['ask']
        if not (isinstance(ask, dict) and isinstance(ask.get('o'), list) and 2 <= len(ask['o']) <= 3
                and isinstance(ask.get('i'), int) and 0 <= ask['i'] < len(ask['o'])):
            D.bad(w, 'timeless ask needs o (2-3 choices) and valid index i for Guess first from ' + GUESS_FROM + ' (R9)')
    # a Guess first card shows its question alone above the choices, so it is a whole question that ends in "?", never a
    # sentence stem to finish ("Occam's razor favours...", 20 Dec night: it read as cut off on For you)
    for kind, key in (('lessons', 'q'), ('timeless', 'ask')):
        for i, c in enumerate(D.d.get(kind) or []):
            if not isinstance(c, dict) or not isinstance(c.get(key), dict):
                continue
            q = str(c[key].get('q', '')).strip()
            if q and (not q.endswith('?') or q.endswith(('...', '\u2026')) or len(q) < 12):
                D.bad(where(kind, i, c), f'{key}.q must be a whole question ending in "?", not a stem to finish ({q[:60]!r}), from {GUESS_FROM} (R9)')


# ---------- R13 Markets now 5 indices (from 2026-12-21) ----------
MKT_FROM = '2026-12-21'
MKT_NEED = ('sensex', 'nifty', 'gold', 'brent', 'usd')


def check_mkt(D):
    d = D.d
    ds = str(d.get('date', ''))
    m = d.get('mkt')
    if m is None:
        if ds >= MKT_FROM:
            D.bad('mkt', 'required from ' + MKT_FROM + ': 5 index rows (Sensex, Nifty 50, Gold, Brent, USD/INR) with {l, v, ch}')
        return
    if not isinstance(m, list) or len(m) != 5:
        D.bad('mkt', f'mkt must list exactly 5 index rows (got {len(m) if isinstance(m, list) else type(m).__name__})')
        return
    labels = []
    for i, x in enumerate(m):
        if not (isinstance(x, dict) and isinstance(x.get('l'), str) and x['l'].strip() and x.get('v') not in (None, '') and isinstance(x.get('ch'), str) and x['ch'].strip()):
            D.bad(f'mkt[{i}]', 'each mkt row needs {l, v, ch} (label, level, move)')
        else:
            labels.append(x['l'].lower())
    joined = ' | '.join(labels)
    for need in MKT_NEED:
        if need not in joined:
            D.bad('mkt', f'mkt missing index matching {need!r} (needs Sensex, Nifty 50, Gold, Brent, USD/INR)')


# ---------- N2 One thing to understand today (from 2026-12-21) ----------
ONE_FROM = '2026-12-21'


def check_one(D):
    d = D.d
    ds = str(d.get('date', ''))
    o = d.get('one')
    if o is None:
        if ds >= ONE_FROM:
            D.bad('one', 'required from ' + ONE_FROM + ': {"t", "b" (<=60 words), "see", "from" (today card key), optional "v"}')
        return
    if not isinstance(o, dict):
        D.bad('one', 'one must be an object {t, b, see, from, optional v}')
        return
    t, b, see, frm = o.get('t'), o.get('b'), o.get('see'), o.get('from')
    if not isinstance(t, str) or not (5 <= len(t.strip()) <= 100):
        D.bad('one.t', 'must be 5-100 characters')
    if not isinstance(b, str) or not (10 <= len(b.split()) <= 60):
        D.bad('one.b', f'must be 10-60 words (got {len(b.split()) if isinstance(b, str) else 0})')
    if not isinstance(see, str) or not (20 <= len(see.strip()) <= 120):
        D.bad('one.see', 'must be 20-120 characters teaching what the diagram shows')
    keys = {c.get('key') for _, _, c in all_cards(d) if isinstance(c, dict) and c.get('key')}
    if not isinstance(frm, str) or frm not in keys:
        D.bad('one.from', f'from {frm!r} must match a card key in today\'s edition')
    if o.get('v') is not None:
        check_chart(D, 'one.v', o['v'], 'one')


# ---------- One idea, once, and a poem's meaning (the 21 Dec newcomer review, DATA-SPEC 3.22, from 2026-12-22) ----------
ONE_STORY_FROM = '2026-12-22'
EN_FROM = '2026-12-22'


def check_one_story(D):
    """One thing explains a story: from 22 Dec its `from` is a news, world or markets card, never a lesson that
    already teaches the same idea in Today (21 Dec: the trilemma lesson came under One thing about the trilemma)."""
    d = D.d
    o = d.get('one')
    if str(d.get('date', '')) < ONE_STORY_FROM or not isinstance(o, dict) or not isinstance(o.get('from'), str):
        return
    kind_of = {c.get('key'): k for k, _, c in all_cards(d) if isinstance(c, dict) and c.get('key')}
    k = kind_of.get(o['from'])
    if k is not None and k not in ('news', 'world', 'markets'):
        D.bad('one.from', f'from {ONE_STORY_FROM}: One thing explains a news, world or markets story, so "from" names one of '
              f'those; {o["from"]!r} is a {k} card, and a lesson would teach the same idea twice on the first screen')


def check_poem_en(D, w, c):
    """Every poem's meaning in one plain English line, shown under its Roman-script lines on For you."""
    en = c.get('en')
    if en is None:
        if str(D.d.get('date', '')) >= EN_FROM:
            D.bad(w, f'from {EN_FROM} a poem needs en: its meaning in one plain English sentence of 8 to 30 words')
        return
    if not isinstance(en, str):
        D.bad(w, 'en must be a string')
        return
    n = len(en.split())
    if not 8 <= n <= 30:
        D.bad(w, f'en must be 8 to 30 words (got {n})')
    if '*' in en or '\n' in en:
        D.bad(w, 'en is one plain sentence: no *stars* and no line breaks')
    if not en.rstrip().endswith(('.', '!', '?')):
        D.bad(w, 'en ends like a sentence (. ! or ?)')
    if re.search(r'[\u0900-\u0DFF\u0600-\u06FF]', en):
        D.bad(w, 'en is English, in Roman letters')
    lines = ' '.join(map(str, c.get('lines') or [])).lower()
    if en.strip().lower() and en.strip().lower() in lines:
        D.bad(w, 'en gives the meaning in English, not the poem again')


# ---------- the writers (Shubham, 23 Dec: the poets, shayars and philosophers he admires "needed to be there in our daily
# edition", and more under-recognised ones) ----------
# DATA-SPEC 5.5, QUALITY-RULES 8, DAILY-EDITION "Writers". The roster is lib/writers.json; who ran when is read from the day
# files, so nothing has to be kept by hand. From WRITERS_FROM the 3 poem cards are 2 writers from his list and 1 under-recognised
# one, taken from the front of each queue, and the Wisdom card goes to a prose thinker of his list whenever one is due.
WRITERS_FROM = '2026-12-23'
WRITERS_FILE = os.path.join(ROOT, 'lib', 'writers.json')
PD_YEAR = 1929        # real lines only from work first published before this year, and the same for a translation
HIS_WINDOW = 6        # the two from his list come from the first 6 waiting, the very first always one of them
LESS_WINDOW = 8       # the under-recognised one comes from the first 8 waiting
WIS_DUE_DAYS = 30     # his prose thinkers come back to the Wisdom card after this many days


def roster():
    return json.load(open(WRITERS_FILE, encoding='utf-8'))


def _wn(t):
    t = unicodedata.normalize('NFKD', str(t or ''))
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', '', re.sub(r'[-–—]', ' ', ''.join(x for x in t if not unicodedata.combining(x)).lower()))).strip()


def writer_of(name, W):
    """the roster writer a card's `by` (or wk.a) names, or None; "On NAME (...)" names one too"""
    head = _wn(re.sub(r'^On ', '', re.split(r'[,(:]', str(name or ''))[0]))
    for x in W:
        if head in {_wn(n) for n in [x['n'], *x.get('al', [])]}:
            return x
    return None


def writer_runs(before, W):
    """{writer id: the last day it had a poem or Wisdom card} and the lines printed so far, from the day files before a day"""
    last, lines = {}, {}
    for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json'))):
        ds = os.path.basename(f)[4:14]
        if ds >= before:
            continue
        try:
            d = json.load(open(f, encoding='utf-8'))
        except Exception:
            continue
        for p in d.get('posts') or []:   # format 3
            v = p.get('verse') or {}
            x = writer_of(v.get('by') or p.get('who'), W)
            if x:
                last[x['id']] = ds
            for ln in v.get('roman') or v.get('lines') or []:
                lines.setdefault(_wn(ln), f'{p.get("key")} on {ds}')
        for c in d.get('poems') or []:
            x = writer_of(c.get('by'), W)
            if x:
                last[x['id']] = ds
            for ln in c.get('lines') or []:
                lines.setdefault(_wn(ln), f'{c.get("key")} on {ds}')
        for c in d.get('lessons') or []:
            if c.get('tp') == 'wis':
                x = writer_of((c.get('wk') or {}).get('a'), W)
                if x:
                    last[x['id']] = ds
    f = os.path.join(DATA, 'history-told.json')   # posts that were live and then changed for others the same day
    for e in json.load(open(f, encoding='utf-8'))['entries'] if os.path.exists(f) else []:
        x = writer_of(e.get('by'), W) if e.get('by') and e['d'] < before else None
        if x:
            last[x['id']] = max(last.get(x['id'], ''), e['d'])
            for ln in e.get('vl') or []:
                lines.setdefault(_wn(ln), f'{e["k"]} on {e["d"]}')
    return last, lines


def writer_queues(before, W=None):
    """who comes next, longest waiting first: (his poets, under-recognised poets, his prose thinkers due on the Wisdom card)"""
    W = W or roster()['writers']
    last, _ = writer_runs(before, W)
    key = lambda x: (last.get(x['id'], ''), W.index(x))
    his = sorted([x for x in W if x['his'] and x['slot'][0] == 'poem'], key=key)
    less = sorted([x for x in W if not x['his'] and 'poem' in x['slot']], key=key)
    lim = str(date.fromisoformat(before) - timedelta(days=WIS_DUE_DAYS))
    wis = sorted([x for x in W if x['his'] and x['slot'][0] == 'wis' and last.get(x['id'], '') <= lim], key=key)
    return his, less, wis, last


def list_writers(day=None):
    """who the day's poems and Wisdom card go to: python3 scripts/check_day.py --writers [YYYY-MM-DD]"""
    from datetime import datetime, timezone
    day = day or str(datetime.now(timezone(timedelta(hours=5, minutes=30))).date())
    his, less, wis, last = writer_queues(day)

    def show(x, mark=' '):
        print(f' {mark} {x["n"]} ({x["years"]}), {x["tr"]}, last ran {last.get(x["id"], "never")}\n     {x["idea"]}\n     '
              + ('IDEA ONLY, no line of theirs. ' if x['lines'] == 'own' else 'Lines allowed: ') + x['may'])
        for s_ in x.get('start') or []:
            print(f'     start: “{s_["first"]}” ({s_["from"]}); read {" and ".join(s_["read"])}')
    print(f'WRITERS FOR {day} (DATA-SPEC 5.5)\n\n2 poems from his list: the first one (*) and any other of these\n')
    for i, x in enumerate(his[:HIS_WINDOW]):
        show(x, '*' if i == 0 else ' ')
    print('\n1 poem by an under-recognised writer, any of these\n')
    for x in less[:LESS_WINDOW]:
        show(x)
    print('\nThe Wisdom card' + (', one of these (his prose thinkers who are due)\n' if wis else ': any great work; none of his prose thinkers is due. '
          'Under-recognised prose writers on the roster: ' + ', '.join(x['n'] for x in roster()['writers'] if not x['his'] and 'wis' in x['slot'])))
    for x in wis:
        show(x)
    return 0


def _old_year(y):
    m = re.search(r'\d{3,4}', str(y if y is not None else ''))
    return bool(m) and (int(m.group(0)) < PD_YEAR or str(y).startswith('-'))


def _tr_ok(txt):
    """a translation is named, and it is ours or from before PD_YEAR: 'tr. Sutras' or 'tr. NAME, 1909'"""
    if re.search(r'\btr\. (by )?Sutras\b', txt):
        return True
    m = re.search(r'\btr\. [^,;]{3,60},? (\d{4})', txt)
    return bool(m) and int(m.group(1)) < PD_YEAR


def check_writers(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < WRITERS_FROM:
        return
    R = roster()
    W = R['writers']
    his, less, due, last = writer_queues(ds, W)
    _, printed = writer_runs(ds, W)
    P = [(i, c) for i, c in enumerate(d.get('poems') or []) if isinstance(c, dict)]
    if len(P) != 3:
        D.bad('poems', f'{len(P)} poems; from {WRITERS_FROM} a day has 3: two writers from his list and one under-recognised writer '
                       f'(python3 scripts/check_day.py --writers)')
    got = []
    for i, c in P:
        w, by = where('poems', i, c), str(c.get('by') or '')
        x = writer_of(by, W)
        if not x or 'poem' not in x['slot']:
            D.bad(w, f'by {by!r} names no poet on the roster lib/writers.json; every poem card belongs to one of them (--writers says whose turn it is)')
            continue
        got.append(x)
        lines = [str(y) for y in c.get('lines') or []]
        body = json.dumps(c, ensure_ascii=False)
        if len(by) > 60:
            D.bad(w, f'by is {len(by)} characters; the app shows 60')
        if x['lines'] == 'own':
            want = f'On {x["n"]} ({x["years"]}): lines by Sutras'
            if by != want:
                D.bad(w, f'nothing {x["n"]} wrote may be printed ({x["may"]}) so the lines are our own, and by says so: {want!r}')
            if c.get('wk') is not None:
                D.bad(w, f'no wk on this card: the lines are ours, not from a work of {x["n"]}')
            if not re.search(r'\b(our|Sutras)\b', ' '.join(str((c.get('xp') or {}).get(f) or '') for f in ('how', 'past', 'unk')) + str((c.get('dt') or {}).get('d') or '')):
                D.bad(w, f'say plainly in xp.how or dt.d that the lines are Sutras’ own, written on {x["n"]}’s idea')
        else:
            if not by.startswith((x['n'], *x.get('al', []))) or x['years'] not in by:
                D.bad(w, f'by gives the poet and the years first, then the work: "{x["n"]} ({x["years"]}), ..."')
            k = c.get('wk')
            if not (isinstance(k, dict) and writer_of(k.get('a'), W) is x and isinstance(k.get('w'), str) and k['w'].strip() and k.get('k') in WORK_KINDS):
                D.bad(w, f'wk names the work the lines come from: {{"a": "{x["n"]}", "w": title, "k": "poem", "y": year it was first published}}')
            elif x['died'] > 1800 and not _old_year(k.get('y')):
                D.bad(w, f'wk.y is the year the work was first published, before {PD_YEAR} (it says {k.get("y")!r}); later work is told in our own words, never quoted')
            if _is_english_lines(lines) and x['lang'] != 'en' and not _tr_ok(by):
                D.bad(w, f'{x["n"]} did not write in English, so by names the translation: "..., tr. NAME, YEAR" from before {PD_YEAR}, or "..., tr. Sutras" for our own')
            sites = {site_of(y[1]) for y in c.get('s') or [] if isinstance(y, list) and len(y) > 1} - {''}
            if len(sites) < 2:
                D.bad(w, f's lists 2 pages from different sites that print these lines under this name, both read today ({len(sites)} given): many '
                         f'couplets online are credited to the wrong poet')
        if x['lines'] == 'own' and not any(isinstance(y, list) and len(y) > 1 and str(y[1]).startswith('https://') for y in c.get('s') or []):
            D.bad(w, f's lists a page about {x["n"]} read today')
        for ln in lines:
            if len(ln) > 90:
                D.bad(w, 'a line is over 90 characters; the app cuts it. Break it where the reader breathes')
            if _wn(ln) in printed and not (c.get('lv') in (2, 3) and c.get('ref')):
                D.bad(w, f'the line {ln[:40]!r} already ran ({printed[_wn(ln)]}); choose another piece')
            if len(_wn(ln)) > 12 and any(_wn(ln)[:18] in _wn(o) or _wn(o)[:18] in _wn(ln) for o in R['used']):
                D.bad(w, f'the line {ln[:40]!r} is in one of the app’s built-in poems; choose another piece')
    # the quoted things that must never appear, wherever a writer is quoted
    for kind, i, c in cards(d):
        if kind == 'poems' or c.get('tp') in ('wis', 'philo', 'grit', 'veda'):
            t = _wn(json.dumps(c, ensure_ascii=False))
            for n in R['no']:
                if any(_wn(h) in t for h in n['has']):
                    D.bad(where(kind, i, c), f'holds “{n["has"][0]}...”, which is never printed: {n["why"]} (lib/writers.json)')
    ids = [x['id'] for x in got]
    if len(set(ids)) != len(ids):
        D.bad('poems', 'two poems by the same writer; each of the 3 belongs to a different one')
    mine, other = [x for x in got if x['his']], [x for x in got if not x['his']]
    if len(P) == 3 and len(got) == 3:
        if len(mine) != 2 or len(other) != 1:
            D.bad('poems', f'{len(mine)} from his list and {len(other)} under-recognised; a day has 2 and 1')
        if len({x['tr'] for x in got}) < 2:
            D.bad('poems', f'all three are {got[0]["tr"]}; mix the traditions')
    if mine:
        if his[0]['id'] not in ids:
            D.bad('poems', f'{his[0]["n"]} has waited longest and must be one of the two from his list, so that nobody on it is ever left out')
        front = [x['id'] for x in his[:HIS_WINDOW]]
        for x in mine:
            if x['id'] not in front:
                D.bad('poems', f'{x["n"]} last ran {last.get(x["id"], "never")}; choose from the first {HIS_WINDOW} waiting: ' + ', '.join(y['n'] for y in his[:HIS_WINDOW]))
    for x in other:
        if x['id'] not in [y['id'] for y in less[:LESS_WINDOW]]:
            D.bad('poems', f'{x["n"]} last ran {last.get(x["id"], "never")}; choose from the first {LESS_WINDOW} waiting: ' + ', '.join(y['n'] for y in less[:LESS_WINDOW]))
    # the Wisdom card
    for kind, i, c in cards(d):
        if kind != 'lessons' or c.get('tp') != 'wis':
            continue
        w, k = where(kind, i, c), c.get('wk') or {}
        x = writer_of(k.get('a'), W)
        if due and (not x or x['id'] not in [y['id'] for y in due]):
            D.bad(w, 'his prose thinkers are due on the Wisdom card: choose ' + ' or '.join(y['n'] for y in due) + ' (--writers)')
        if x and x['lines'] == 'pd' and c.get('qt'):
            if x['died'] > 1800 and not _old_year(k.get('y')):
                D.bad(w, f'wk.y is the year the work was first published, before {PD_YEAR}, because the card quotes it')
            if x['lang'] != 'en' and not _tr_ok(' ; '.join(str(y[0]) for y in c.get('s') or [] if isinstance(y, list) and y)):
                D.bad(w, f'name the translation the quote comes from in a source’s name in s: "Thus Spake Zarathustra, tr. Thomas Common, 1909" (before '
                         f'{PD_YEAR}), or "..., tr. Sutras" when it is our own')
        if x and x['lines'] == 'own' and c.get('qt'):
            D.bad(w, f'nothing {x["n"]} wrote may be quoted; choose another writer for the Wisdom card')


def writers_file_problems():
    """the roster itself: every one of his 25 is there, each entry whole"""
    out, R = [], roster()
    W = R['writers']
    if sum(1 for x in W if x['his']) < 25:
        out.append('his list has 25 writers and none may be dropped')
    seen = set()
    for x in W:
        for n in [x['n'], *x.get('al', [])]:
            if _wn(n) in seen:
                out.append(f'{n}: named twice')
            seen.add(_wn(n))
        if x['lines'] not in ('pd', 'own') or not x['idea'] or not x['may'] or not set(x['slot']) <= {'poem', 'wis'} or not isinstance(x['died'], int):
            out.append(f'{x["id"]}: needs lines pd or own, slot, died, idea and may')
        if x['lines'] == 'own' and len(f'On {x["n"]} ({x["years"]}): lines by Sutras') > 60:
            out.append(f'{x["id"]}: its credit line is over 60 characters')
    return out


# ---------- N1 Morning stories (from 2026-12-21) ----------
STORIES_FROM = '2026-12-21'
STORYPIC_FROM = '2026-12-22'


def check_stories(D):
    d = D.d
    ds = str(d.get('date', ''))
    n_stl = 0
    for kind, i, c in all_cards(d):
        s = c.get('stl')
        if s is None:
            continue
        w = where(kind, i, c)
        if not isinstance(s, str):
            D.bad(w, 'stl must be a plain string of 4-12 words')
            continue
        wc = len(s.split())
        if not (4 <= wc <= 12):
            D.bad(w, f'stl must be 4-12 words for morning story frames (got {wc})')
        else:
            n_stl += 1
    if ds >= STORIES_FROM and n_stl < 8:
        D.bad('stl', f'required from {STORIES_FROM}: at least 8 cards must carry stl (4-12 word story frame line); got {n_stl}')
    # every circle in Morning stories shows a picture (his ask, 21 Dec): a news story's photo, or the icon the app
    # keeps for a lesson or timeless card's topic (vocab.json storyIcons). A topic with no icon would draw an empty circle.
    if ds >= STORYPIC_FROM:
        icons = set(VOCAB.get('storyIcons') or [])
        for kind, i, c in all_cards(d):
            if kind in ('lessons', 'timeless') and c.get('tp') not in icons:
                D.bad(where(kind, i, c), f'from {STORYPIC_FROM}: topic tp {c.get("tp")!r} has no Morning stories icon; use a topic the app knows ({", ".join(sorted(icons))}) (DATA-SPEC 8, Morning stories)')
            if kind == 'news' and not isinstance(c.get('ph'), dict):
                D.bad(where(kind, i, c), f'from {STORYPIC_FROM}: a news story needs its photo in ph, which is also its Morning stories circle (DATA-SPEC 3.13)')


# ---------- N4 Story so far (from 2026-12-21) ----------
FU_FROM = '2026-12-21'
# From FUSAME_FROM fu must point at a card that exists and is the same story (shares a name or two content words)
FUSAME_FROM = '2026-12-24'


def check_story_so_far(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < FU_FROM:
        return
    for kind, i, c in all_cards(d):
        fu = c.get('fu')
        if fu is None:
            continue
        w = where(kind, i, c)
        if not (isinstance(fu, dict) and isinstance(fu.get('d'), str) and isinstance(fu.get('k'), str)):
            D.bad(w, 'fu must be {"d": "YYYY-MM-DD", "k": "earlier card key"}')
        elif fu['d'] >= ds:
            D.bad(w, f'fu.d {fu["d"]} must be earlier than {ds}')
        elif ds >= FUSAME_FROM:
            # the earlier card must be the same story: Story so far shows the chain, and an unrelated card there reads as a
            # wrong history (23 Dec: Superconductor and Dark matter map ahead of the Starship launch)
            fp = os.path.join(DATA, f'day-{fu["d"]}.json')
            try:
                prev = json.load(open(fp, encoding='utf-8')) if os.path.exists(fp) else None
            except Exception:
                prev = None
            q = None
            for _k, _i, pc in (all_cards(prev) if prev else []):
                if pc.get('key') == fu['k']:
                    q = pc
                    break
            if prev is not None and q is None:
                D.bad(w, f'fu points to {fu["k"]!r} on {fu["d"]}, but that day has no card with that key')
            elif q is not None and not fu_same_story(c, q):
                D.bad(w, f'fu points to {fu["k"]!r} on {fu["d"]}, which shares no name and almost no words with this story; fu is only '
                         'for a later part of the same story (DATA-SPEC 3.4, Story so far)')


FU_STOP = set('this that with from have been will into over after their they them than when what were also more most such only '
              'some about which while where there these those would could should under above week days year news says said today '
              'first last more less made make makes just like very much many'.split())
FU_CAPS_STOP = {'the', 'this', 'that', 'after', 'with', 'from', 'when', 'what', 'india', 'indian', 'india’s', 'its', 'a', 'an',
                'in', 'on', 'at', 'for', 'but', 'and', 'it', 'he', 'she', 'they', 'we', 'you', 'monday', 'tuesday', 'wednesday',
                'thursday', 'friday', 'saturday', 'sunday', 'one', 'two', 'three', 'new'}


def fu_same_story(c, q):
    """True when two cards share a proper name or at least two content words (4+ letters) in key, title, short name, hook and text."""
    def txt(x):
        return ' '.join(str(x.get(f, '')) for f in ('t', 'sh', 'hook', 'b'))
    def words(x):
        return {m for m in re.findall(r'[a-z]{4,}', (str(x.get('key', '')).replace('-', ' ') + ' ' + txt(x)).lower()) if m not in FU_STOP}
    def names(x):
        return {m.lower() for m in re.findall(r"\b[A-Z][A-Za-z’']{2,}", txt(x))} - FU_CAPS_STOP
    return bool(names(c) & names(q)) or len(words(c) & words(q)) >= 2


# ---------- N5 Words I learned / gloss (from 2026-12-21) ----------
GLOSS_FROM = '2026-12-21'
GLOSS_STAR_RX = re.compile(r'\*([^*\n]{2,40})\*')


def check_gloss(D):
    d = D.d
    ds = str(d.get('date', ''))
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        gl = c.get('gloss')
        gmap = {}
        if gl is not None:
            if not isinstance(gl, list) or len(gl) > 6:
                D.bad(w, 'gloss must be a list of up to 6 [term, meaning, example] triples')
            else:
                for gi, item in enumerate(gl):
                    if not (isinstance(item, list) and len(item) == 3 and all(isinstance(x, str) and x.strip() for x in item)):
                        D.bad(w, f'gloss[{gi}] must be [term, meaning, example] non-empty strings')
                    elif len(item[0]) > 40 or len(item[1]) > 120 or len(item[2]) > 140:
                        D.bad(w, f'gloss[{gi}] exceeds lengths (40/120/140 chars)')
                    else:
                        gmap[item[0].strip().lower()] = True
        if ds >= GLOSS_FROM and kind in ('news', 'markets', 'world', 'lessons', 'timeless'):
            marks = []
            for txt in (c.get('b'), (c.get('rl') or {}).get('s') if isinstance(c.get('rl'), dict) else '', (c.get('rl') or {}).get('x') if isinstance(c.get('rl'), dict) else ''):
                if isinstance(txt, str):
                    for m in GLOSS_STAR_RX.findall(txt):
                        t = m.strip()
                        if t and not re.fullmatch(r'[\d.,+%₹$€£−–-]+', t) and t.lower() not in [x.lower() for x in marks]:
                            marks.append(t)
            for mk in marks:
                if mk.lower() not in gmap:
                    D.bad(w, f'missing gloss entry [term, meaning, example] for marked term *{mk}* (N5, from {GLOSS_FROM})')


# ---------- N6 Make a call (from 2026-12-21) ----------
CALL_FROM = '2026-12-21'
CALL_LOADED = re.compile(r'\b(obviously|clearly|disaster|inevitable|guaranteed|definitely|doom|miracle)\b', re.I)


def check_call(D):
    d = D.d
    ds = str(d.get('date', ''))
    c = d.get('call')
    if c is None:
        if ds >= CALL_FROM:
            D.bad('call', 'required from ' + CALL_FROM + ': {"q": "...?", "by": "YYYY-MM-DD", "key": "today news/markets key"}')
        return
    if not isinstance(c, dict):
        D.bad('call', 'call must be an object {q, by, key, optional res}')
        return
    q, by, key = c.get('q'), c.get('by'), c.get('key')
    if not isinstance(q, str) or not (15 <= len(q.strip()) <= 140) or not q.strip().endswith('?'):
        D.bad('call.q', 'must be a 15-140 char question ending with ?')
    elif CALL_LOADED.search(q):
        D.bad('call.q', 'must use neutral wording (avoid loaded terms like obviously/disaster/guaranteed)')
    try:
        gap = (date.fromisoformat(str(by)) - date.fromisoformat(ds)).days
        if not (1 <= gap <= 90):
            D.bad('call.by', f'check date {by!r} must be 1-90 days after {ds}')
    except ValueError:
        D.bad('call.by', f'must be a valid YYYY-MM-DD date after {ds}')
    valid_keys = {x.get('key') for k, _, x in all_cards(d) if k in ('news', 'markets', 'world') and isinstance(x, dict) and x.get('key')}
    if not isinstance(key, str) or key not in valid_keys:
        D.bad('call.key', f'key {key!r} must match a news/markets card in today\'s edition')
    res = c.get('res')
    if res is not None:
        if not isinstance(res, list):
            D.bad('call.res', 'res must be a list of {d, key, outcome, note}')
        else:
            for ri, r in enumerate(res):
                if not (isinstance(r, dict) and isinstance(r.get('d'), str) and isinstance(r.get('key'), str) and (r.get('outcome') or r.get('res')) in ('yes', 'no') and isinstance(r.get('note'), str) and r['note'].strip()):
                    D.bad(f'call.res[{ri}]', 'each resolution needs {d, key, outcome: yes|no, note}')


# ---------- N8 Why this matters to you (from 2026-12-21) ----------
YOU_FROM = '2026-12-21'
YOU_REAL_FROM = '2026-12-22'   # you only where it is real (his yes, 21 Dec: "Loosen all three"); G10
YOU_STOP = set('a an the and or of in on to for by with as at from that this it its is are be can could may might will would than then so if into over about more less your you'.split())


def you_runs(y):
    """the three-word runs of a "Why this matters to you" line that carry at least two content words"""
    ws = re.findall(r"[a-z0-9']+", str(y).lower())
    out = set()
    for i in range(len(ws) - 2):
        g = ws[i:i + 3]
        if sum(1 for x in g if x not in YOU_STOP) >= 2:
            out.add(' '.join(g))
    return out
YOU_VAGUE = re.compile(r'\b(could impact markets|may affect investors|could affect the economy|remains to be seen|time will tell|global uncertainty|markets could react)\b', re.I)
YOU_ANCHOR = re.compile(r'\b(india|indian|rupee|petrol|diesel|fuel|lpg|gas|emi|loan|rent|gold|silver|tax|taxes|salary|salaries|job|jobs|price|prices|grocer|food|fare|fares|ticket|tickets|bill|bills|power|electricity|bank|banks|nifty|sensex|saving|savings|import|imports|export|exports|phone|phones|medicine|medicines|farmer|farmers|student|students|flight|flights|train|trains|pension|deposit|deposits|mortgage|inflation|wage|wages|factory|factories|retail|buyer|buyers|driver|drivers|commuter|commuters|household|households|investor|investors|fund|funds|duty|tariff|rate|rates|interest|cost|costs|upi|rbi|sebi|gst)\b', re.I)


def check_you(D):
    d = D.d
    ds = str(d.get('date', ''))
    for kind, i, c in all_cards(d):
        if kind not in ('news', 'markets'):
            continue
        w = where(kind, i, c)
        y = c.get('you')
        if y is None:
            if YOU_FROM <= ds < YOU_REAL_FROM:
                D.bad(w, f'missing you ("Why this matters to you", <=25 concrete India words) required from {YOU_FROM}')
            continue
        if ds >= YOU_REAL_FROM and isinstance(c.get('tone'), str) and c['tone'] == 'grim':
            D.bad(w, f'a grim story carries no you: a loss of life is not a price or a bill (from {YOU_REAL_FROM}, G10)')
        if not isinstance(y, str):
            D.bad(w, 'you must be a plain string (<=25 words)')
            continue
        wc = len(y.split())
        if not (5 <= wc <= 25):
            D.bad(w, f'you must be 5-25 words (got {wc})')
        if YOU_VAGUE.search(y):
            D.bad(w, f'you uses a vague banned phrase ({YOU_VAGUE.search(y).group()!r}); name a concrete India impact')
        if not YOU_ANCHOR.search(y):
            D.bad(w, 'you must name a concrete India daily-life anchor (prices, fuel, rupee, EMI, jobs, taxes, bills, Nifty, etc.)')
    if ds >= YOU_REAL_FROM:
        lines = [(where(k, i, c), c['you']) for k, i, c in all_cards(d) if k in ('news', 'markets') and isinstance(c.get('you'), str)]
        seen = {}
        for w, y in lines:
            for g in you_runs(y):
                if g in seen and seen[g] != w:
                    D.bad(w, f'you repeats "{g}" from {seen[g]}: each "Why this matters to you" names its own impact, or is left out (G10)')
                    break
                seen.setdefault(g, w)



# ---------- say it once (22 Dec, G9; his item 5 and the 21 Dec review: the trilemma card said "two of three" seven times) ----------
# From SAYONCE_FROM a card's short lines each do their own job: the hook is the surprise or the question, stl the story
# frame's line, see what the picture shows, take what it changes for you, why why it matters, and b's first sentence the
# point. No two of them may share half or more of their content words (with at least 4 in the shorter one).
SAYONCE_FROM = '2026-12-22'
SAY_STOP = set('''a an the and or of in on to for by with as at from that this it its is are be can could may might will would than
then so if into over about more less your you their they them his her he she we our not no but was were has have had do does did
one two three all any each every most some such only also just very much many what when where which who why how there here up
out after before while'''.split())
SAY_FIELDS = ('hook', 'stl', 'see', 'take', 'why')


def _say_words(t):
    ws = re.findall(r"[a-z0-9']+", str(t).lower().replace('*', ''))
    return {w[:-1] if w.endswith('s') and len(w) > 4 else w for w in ws if w not in SAY_STOP and len(w) > 2}


def check_say_once(D):
    d = D.d
    ds = str(d.get('date', ''))
    if ds < SAYONCE_FROM:
        return
    for kind, i, c in cards(d):
        if kind not in ('news', 'markets', 'world', 'lessons', 'timeless'):
            continue
        b = c.get('b') if isinstance(c.get('b'), str) else ''
        parts = [(f, c.get(f)) for f in SAY_FIELDS if isinstance(c.get(f), str) and c.get(f).strip()]
        if b:
            parts.append(("b's first sentence", re.split(r'(?<=[.!?])\s', b.strip())[0]))
        W = [(f, _say_words(t)) for f, t in parts]
        for x in range(len(W)):
            for y in range(x + 1, len(W)):
                (fa, A), (fb, B) = W[x], W[y]
                n = min(len(A), len(B))
                if n >= 4 and len(A & B) / n >= 0.5:
                    D.bad(where(kind, i, c), f'{fa} and {fb} say the same thing ({", ".join(sorted(A & B)[:6])}): each line does its own job, so say it once (from {SAYONCE_FROM}, G9)')

# ---------- pictures that add to the text (22 Dec round, G20b) ----------
# From PICSAY_FROM a lesson or timeless card's steps or quad picture shows the shape of the idea (an order, a contrast,
# a cycle) in its own short labels, and does not copy the text out again. It fails when three quarters or more of its
# items (and at least 3) each repeat a sentence of b: 60% or more of the item's content words (at least 3 of them) are in
# one sentence of b. Before (19 Dec), the snowflake card's four boxes were four of b's sentences cut short.
PICSAY_FROM = '2026-12-23'


def _pic_txt(x):
    if isinstance(x, str):
        return x
    if isinstance(x, dict):
        return ' '.join(str(x.get(k)) for k in ('l', 's', 't', 'n') if isinstance(x.get(k), str))
    return ''


def check_pic_says(D):
    d = D.d
    if str(d.get('date', '')) < PICSAY_FROM:
        return
    for kind, i, c in all_cards(d):
        if kind not in ('lessons', 'timeless'):
            continue
        v = c.get('v')
        if not isinstance(v, dict) or v.get('k') not in ('steps', 'quad') or not isinstance(v.get('items'), list):
            continue
        items = [_pic_txt(x) for x in v['items']]
        b = c.get('b') if isinstance(c.get('b'), str) else ''
        S = [_say_words(t) for t in re.split(r'(?<=[.!?])\s', b) if t.strip()]
        rep = []
        for it in items:
            A = _say_words(it)
            if len(A) >= 3 and any(len(A & B) / len(A) >= 0.6 for B in S):
                rep.append(it)
        if len(items) >= 2 and len(rep) >= 3 and len(rep) * 4 >= len(items) * 3:
            D.bad(where(kind, i, c), f'the picture repeats the text: {len(rep)} of its {len(items)} items are sentences of b cut '
                                     f'short ({"; ".join(rep[:2])}); show the shape of the idea (an order, a contrast, a cycle) '
                                     f'in labels of its own (from {PICSAY_FROM}, G20b)')

# ---------- a rupee-level example in every money lesson (22 Dec round, G28; his "Add all to tomorrow", 21 Dec) ----------
# From RUPEE_FROM a lesson on micro, macro or fin carries one everyday Indian example with a rupee figure, written as the
# rupee sign and digits (such as "₹40 a litre" or "₹1.2 lakh"), in b, rl.s, rl.x, take or try, so the idea lands on a
# price he pays, a salary, an EMI or a bill.
RUPEE_FROM = '2026-12-23'
RUPEE_TOPICS = {'micro', 'macro', 'fin'}
RUPEE_RX = re.compile(r'₹\s?\d')


def check_rupee(D):
    d = D.d
    if str(d.get('date', '')) < RUPEE_FROM:
        return
    for i, c in enumerate(d.get('lessons') or []):
        if not isinstance(c, dict) or c.get('tp') not in RUPEE_TOPICS:
            continue
        rl = c.get('rl') if isinstance(c.get('rl'), dict) else {}
        parts = [c.get('b'), rl.get('s'), rl.get('x'), c.get('take'), c.get('try')]
        if not any(isinstance(t, str) and RUPEE_RX.search(t) for t in parts):
            D.bad(where('lessons', i, c), f'a {c.get("tp")} lesson gives no everyday Indian example with a rupee figure ("₹" and digits, such as '
                                          f'"₹40 a litre" or "an EMI of ₹12,000") in b, rl.s, rl.x, take or try (from {RUPEE_FROM}, G28)')

# ---------- a drawing shaped like the idea (22 Dec round, G25; plan section 4) ----------
# From SHAPE_FROM at least one of the day's lessons draws its idea as a shape, not a numbered strip: tri (three corners
# of a trade-off, any two possible), cycle (3 to 5 steps that come back to the start) or balance (two sides that weigh
# against each other). Pick the lesson whose idea has that shape; the other lessons keep steps, quad or a chart.
SHAPE_FROM = '2026-12-23'


def check_shape_day(D):
    d = D.d
    if str(d.get('date', '')) < SHAPE_FROM:
        return
    L = [c for c in (d.get('lessons') or []) if isinstance(c, dict)]
    if L and not any(isinstance(c.get('v'), dict) and c['v'].get('k') in SHAPE_ITEMS for c in L):
        D.bad('lessons', f'no lesson draws its idea as a shape: give at least one lesson whose idea is a three-way trade-off, '
                         f'a loop or two sides weighing against each other a v of k "tri", "cycle" or "balance" (from {SHAPE_FROM}, G25)')

# ---------- N9 How it works in 4 frames (from 2026-12-21) ----------
FRAMES_FROM = '2026-12-21'


def check_frames(D):
    d = D.d
    ds = str(d.get('date', ''))
    for kind, i, c in all_cards(d):
        if kind not in ('lessons', 'timeless'):
            continue
        w = where(kind, i, c)
        fr = c.get('frames')
        if fr is None:
            if ds >= FRAMES_FROM and c.get('tp') == 'how':
                D.bad(w, f'how-it-works card requires frames (4 captions, 14-100 chars each) from {FRAMES_FROM}')
            continue
        if not isinstance(fr, list) or len(fr) != 4:
            D.bad(w, 'frames must be a list of exactly 4 captions')
            continue
        norms = set()
        for fi, cap in enumerate(fr):
            if not isinstance(cap, str) or not (14 <= len(cap.strip()) <= 100):
                D.bad(w, f'frames[{fi}] must be 14-100 characters')
            else:
                k = cap.strip().lower()
                if k in norms:
                    D.bad(w, f'frames[{fi}] repeats an earlier frame caption')
                norms.add(k)


# ---------- the Expert layer on every kind of post (Shubham, 19 Dec: "apart from the news, for other topics or lessons
# or anything, it's not really working that effectively ... it works for each and every post topic") ----------
# DATA-SPEC 3.12, QUALITY-RULES 4k, DAILY-EDITION "Expert on every post". From XP_ALL_FROM every timeless card carries
# the full expert layer (as lessons do), every poem a simple and an expert telling (rl) and an expert layer of a poem's
# shape, every meme where it comes from and why it spread, and every Wait, what? fact why it is true underneath.
XP_ALL_FROM = '2026-12-20'
XP_SHAPES = {
    # field: (low, high) characters, or a list rule; '?' marks a part that may be left out
    'poems': {'how': (200, 600), 'past': (120, 450), 'unk?': (100, 400), 'terms': (2, 5), 'src?': (1, 3), 'data?': None},
    'memes': {'how': (120, 450), 'past': (120, 450), 'src': (1, 2)},
    'wow': {'how': (150, 500), 'src': (1, 2)},
}
XP_SHAPE_SAYS = {
    'poems': {'how': 'how the poem works: its form, metre or rhyme, its images and turns', 'past': 'the tradition it writes in, or the poet and the time',
              'unk': 'readings that differ', 'terms': '', 'src': ''},
    'memes': {'how': 'why it spread: what it plays on, why people reach for it', 'past': 'where it comes from: who made it, when and where it took off'},
    'wow': {'how': 'why it is true underneath: the mechanism, the measurement or the history'},
}


def xp_shape_problems(x, kind):
    """the expert layer of a poem, a meme or a Wait, what? fact (DATA-SPEC 3.12); a list of problems"""
    shp = XP_SHAPES[kind]
    names = {f.rstrip('?') for f in shp}
    if not isinstance(x, dict):
        return [f'xp is the expert layer: {{{", ".join(sorted(names))}}} (DATA-SPEC 3.12)']
    out = []
    extra = sorted(set(x) - names)
    if extra:
        out.append(f'xp has fields a {kind[:-1] if kind != "wow" else "Wait, what? fact"} layer does not take: {", ".join(extra)}')
    for f, rule in shp.items():
        opt, f = f.endswith('?'), f.rstrip('?')
        v = x.get(f)
        if v is None and opt:
            continue
        says = XP_SHAPE_SAYS.get(kind, {}).get(f, '')
        if f in ('how', 'past', 'unk'):
            lo, hi = rule
            if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
                out.append(f'xp.{f} is {lo} to {hi} characters' + (f' ({says})' if says else ''))
            elif PLACEHOLDER.search(v):
                out.append(f'xp.{f} has a placeholder')
        elif f == 'terms':
            lo, hi = rule
            if not isinstance(v, list) or not lo <= len(v) <= hi or not all(
                    isinstance(e, list) and len(e) == 2 and isinstance(e[0], str) and 2 <= len(e[0]) <= 40
                    and isinstance(e[1], str) and 30 <= len(e[1]) <= 180 for e in v):
                out.append(f'xp.terms is {lo} to {hi} [term up to 40 characters, plain meaning 30 to 180]')
        elif f == 'src':
            lo, hi = rule
            if not isinstance(v, list) or not lo <= len(v) <= hi or not all(
                    isinstance(e, list) and len(e) == 2 and isinstance(e[0], str) and e[0].strip() and isinstance(e[1], str)
                    and e[1].startswith('https://') and not CACHE_HOST.match(e[1]) for e in v):
                out.append(f'xp.src is {lo} to {hi} sources ["Name", "https://..."], the original page itself, never a cache or archive')
        elif f == 'data':
            full = xp_problems({'xp': {'how': 'x' * 300, 'past': 'x' * 200, 'unk': 'x' * 200, 'terms': [['ab', 'x' * 40]] * 2,
                                       'src': [['a', 'https://a.b']], 'data': v}})
            out += [p for p in full if p.startswith('xp.data')]
    return out


def check_xp_all(D):
    d = D.d
    if str(d.get('date', '')) < XP_ALL_FROM:
        return
    for i, c in enumerate(d.get('timeless') or []):
        if isinstance(c, dict):
            for p in xp_problems(c, str(d.get('date', ''))):
                D.bad(f'timeless[{i}] {c.get("key", "?")}', f'{p} (a timeless card carries the expert layer, as a lesson does)')
    for i, c in enumerate(d.get('poems') or []):
        if not isinstance(c, dict):
            continue
        w = where('poems', i, c)
        if c.get('rl') is None:
            D.bad(w, 'rl is missing: a poem has a simple telling (what it says, plainly) and an expert one (a close reading), {"s", "x"} (DATA-SPEC 3.3)')
        else:
            for f, p in level_problems('poems', c):
                D.bad(w, f'{f}: {p}')
        for p in xp_shape_problems(c.get('xp'), 'poems'):
            D.bad(w, p)
    for kind in ('memes', 'wow'):
        for i, x in enumerate(d.get(kind) or []):
            if isinstance(x, dict):
                at = f'{kind}[{i}]' + (f' {x.get("key")}' if x.get('key') else '')
                for p in xp_shape_problems(x.get('xp'), kind):
                    D.bad(at, p)


# ---------- signal over spin (Shubham, 19 Dec, his second list): where the facts stand, the document's own words, what
# happened after, the long view of a number, and guess first. DATA-SPEC 3.14 to 3.18, QUALITY-RULES 4l, DAILY-EDITION
# "Signal over spin". Each is checked whenever a card carries it; from SIGNAL_FROM a day has at least SIGNAL_TV news or
# world stories with tv (the others stay optional: they belong only where a document, a history or a follow-up exists).
SIGNAL_FROM = '2026-12-21'
SIGNAL_REAL_FROM = '2026-12-22'   # tv only where a fact is in dispute, no daily count (his yes, 21 Dec: "Loosen all three"); G10
SIGNAL_TV = 2
TV_LEN = {'v': (40, 240), 'c': (40, 240), 'q': (30, 170)}
PQ_LEN = {'q': (30, 320), 'm': (30, 220)}
OUT_LEN = {'w': (30, 170), 'r': (40, 280)}
NEWS_HOSTS = re.compile(r'^https://(?:[^/]*\.)?(reuters|apnews|bbc|cnn|nytimes|theguardian|washingtonpost|bloomberg|ft|wsj|aljazeera|'
                        r'cnbc|foxnews|nbcnews|cbsnews|abcnews|npr|politico|axios|thehindu|hindustantimes|indianexpress|ndtv|'
                        r'timesofindia\.indiatimes|livemint|economictimes\.indiatimes|moneycontrol|yahoo|msn|news\.google)\.', re.I)


def _num(v):
    m = re.search(r'[-−]?\d[\d,]*(?:\.\d+)?', str(v or ''))
    return float(m.group(0).replace(',', '').replace('−', '-')) if m else None


def _pair_src(s):
    return isinstance(s, list) and len(s) == 2 and all(isinstance(v, str) and v.strip() for v in s) and s[1].startswith('https://') \
        and not CACHE_HOST.match(s[1])


def signal_problems(kind, c, d):
    out = []
    tv = c.get('tv')
    if tv is not None:
        if kind not in ('news', 'world'):
            out.append('tv (where the facts stand) is for news and world stories')
        if not isinstance(tv, dict) or set(tv) - {'v', 'c', 'q', 's'}:
            out.append('tv is {"v": what the record confirms, "c": what is contested and by whom, "q": the open question, "s": ["Source", "https://..."]}')
        else:
            for f, (lo, hi) in TV_LEN.items():
                v = tv.get(f)
                if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
                    out.append(f'tv.{f} is {lo} to {hi} characters')
            if not _pair_src(tv.get('s')):
                out.append('tv.s is ["Source", "https://the record that confirms tv.v"]: a document, filing or official page, not a cache')
            if isinstance(tv.get('q'), str) and not tv['q'].strip().endswith('?'):
                out.append('tv.q is the open question, ending with "?"')
            unk = (c.get('xp') or {}).get('unk') if isinstance(c.get('xp'), dict) else None
            if isinstance(unk, str):
                for f in ('c', 'q'):
                    g = sorted(_grams(str(tv.get(f) or '')) & _grams(unk))
                    if g:
                        out.append(f'tv.{f} shares "{g[0]}" with xp.unk; the open question lives in one place (tv), the Expert layer goes past it')
    pq = c.get('pq')
    if pq is not None:
        if not isinstance(pq, dict) or set(pq) - {'q', 'm', 's'}:
            out.append('pq is {"q": one exact sentence from the document, "m": what it means in plain words, "s": ["Document", "https://the document itself"]}')
        else:
            for f, (lo, hi) in PQ_LEN.items():
                v = pq.get(f)
                if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
                    out.append(f'pq.{f} is {lo} to {hi} characters')
            if not _pair_src(pq.get('s')):
                out.append('pq.s is ["Document", "https://the ruling, statement, law, treaty or paper itself"]')
            elif NEWS_HOSTS.match(pq['s'][1]):
                out.append('pq.s links a news report; quote the document itself (the court, bank, agency, treaty or journal page), or leave pq out')
            if isinstance(pq.get('q'), str) and isinstance(pq.get('m'), str) and pq['q'].strip().lower() == pq['m'].strip().lower():
                out.append('pq.m repeats pq.q; say in plain words what the sentence means')
    o = c.get('out')
    if o is not None:
        if not isinstance(o, dict) or set(o) - {'since', 'w', 'r', 's'}:
            out.append('out is {"since": "YYYY-MM-DD", "w": what was being watched, "r": what actually happened, "s": ["Source", "https://..."]}')
        else:
            sn = str(o.get('since') or '')
            if not re.fullmatch(r'\d{4}-\d\d-\d\d', sn) or sn >= str(d.get('date', '')):
                out.append('out.since is the date (YYYY-MM-DD) of the earlier story, before this day')
            if not c.get('fu'):
                out.append('out goes on a follow-up card (one with fu), which names the story it follows')
            for f, (lo, hi) in OUT_LEN.items():
                v = o.get(f)
                if not isinstance(v, str) or not lo <= len(v.strip()) <= hi:
                    out.append(f'out.{f} is {lo} to {hi} characters')
            if not _pair_src(o.get('s')):
                out.append('out.s is ["Source", "https://the page that shows what happened"]')
    zo = c.get('zo')
    if zo is not None:
        if kind not in ('news', 'markets', 'world'):
            out.append('zo (the long view) is for news, world and markets cards')
        if not isinstance(zo, dict) or set(zo) - {'l', 'lo', 'md', 'now', 'hi', 's'}:
            out.append('zo is {"l": what is measured, "lo", "md", "now", "hi": ["label", "value"], "s": ["Source", "https://..."]}')
        else:
            if not isinstance(zo.get('l'), str) or not 8 <= len(zo['l'].strip()) <= 60:
                out.append('zo.l is 8 to 60 characters: what is measured, over which years')
            vals = {}
            for f in ('lo', 'md', 'now', 'hi'):
                e = zo.get(f)
                if f == 'md' and e is None:
                    continue
                if not (isinstance(e, list) and len(e) == 2 and all(isinstance(v, str) and v.strip() for v in e) and len(e[0]) <= 28 and len(e[1]) <= 16):
                    out.append(f'zo.{f} is ["label up to 28 characters", "value up to 16"]')
                elif _num(e[1]) is None:
                    out.append(f'zo.{f} value {e[1]!r} has no figure')
                else:
                    vals[f] = _num(e[1])
            if all(k in vals for k in ('lo', 'now', 'hi')):
                if not vals['lo'] <= vals['now'] <= vals['hi'] or vals['lo'] >= vals['hi']:
                    out.append('zo: low must be below high, with today between them (or equal to one, when today is the record)')
                if 'md' in vals and not vals['lo'] <= vals['md'] <= vals['hi']:
                    out.append('zo.md lies between low and high')
            if not _pair_src(zo.get('s')):
                out.append('zo.s is ["Source", "https://the page with these historical figures"]; never estimate them')
    g = c.get('gs')
    if g is not None:
        fv = ((c.get('facts') or [[None, None]])[0] or [None, None])[1] if c.get('facts') else None
        if not isinstance(g, dict) or set(g) - {'o', 'a'} or not isinstance(g.get('o'), list) or len(g['o']) != 3 \
                or not all(isinstance(v, str) and 1 <= len(v.strip()) <= 16 for v in g['o']) or g.get('a') not in (0, 1, 2) \
                or len({v.strip() for v in g['o']}) != 3:
            out.append('gs is {"o": three different short options, "a": 0, 1 or 2, the right one}')
        elif kind != 'wow' and str(g['o'][g['a']]).strip() != str(fv or '').strip():
            out.append(f'gs: the right option must be the card\'s first figure exactly ({fv!r}), the number Guess first hides')
        elif kind == 'wow' and str(g['o'][g['a']]).strip() not in str(c.get('t') or ''):
            out.append('gs: the right option must appear in the fact t exactly')
    return out


def check_signal(D):
    d = D.d
    ds = str(d.get('date', ''))
    for kind, i, c in cards(d):
        for p in signal_problems(kind, c, d):
            D.bad(where(kind, i, c), p)
    for i, w in enumerate(d.get('wow') or []):
        if isinstance(w, dict) and w.get('gs') is not None:
            for p in signal_problems('wow', w, d):
                D.bad(f'wow[{i}]', p)
    if SIGNAL_FROM <= ds < SIGNAL_REAL_FROM:
        n = sum(1 for kind, _, c in cards(d) if kind in ('news', 'world') and isinstance(c.get('tv'), dict))
        if n < SIGNAL_TV:
            D.bad('day', f'{n} news or world stories carry tv; at least {SIGNAL_TV} show where the facts stand (DATA-SPEC 3.14)')


def signal_urls(d):
    out = []
    for kind, i, c in cards(d):
        for f in ('tv', 'pq', 'out', 'zo'):
            x = c.get(f)
            s = x.get('s') if isinstance(x, dict) else None
            if _pair_src(s):
                out.append((kind, i, c, f, s[1]))
    return out


def _flat(t):
    t = re.sub(r'<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>', ' ', t or '')
    t = t.replace('&nbsp;', ' ').replace('&#8217;', "'").replace('&rsquo;', "'").replace('&#8220;', '"').replace('&#8221;', '"') \
        .replace('&ldquo;', '"').replace('&rdquo;', '"').replace('&amp;', '&').replace('&quot;', '"').replace('&#39;', "'")
    t = t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"').replace('–', '-').replace('—', '-')
    return re.sub(r'\s+', ' ', t).strip().lower()


def check_photos(D):
    d = D.d
    ds = str(d.get('date', ''))
    seen = {}
    for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json'))):
        pd = os.path.basename(f)[4:14]
        if pd >= ds:
            continue
        try:
            for _, _, c in all_cards(json.load(open(f, encoding='utf-8'))):
                if isinstance(c.get('ph'), dict):
                    seen.setdefault(_ph_id(c['ph'].get('pg') or c['ph'].get('u')), f'{c.get("key")} on {pd}')
        except Exception:
            pass
    for kind, i, c in all_cards(d):
        w = where(kind, i, c)
        ph = c.get('ph')
        if ph is None:
            if kind == 'news' and ds >= PHOTO_FROM:
                D.bad(w, 'every news story carries a real photo in ph from 20 Dec: a freely licensed one of the place, thing or people in the story (DATA-SPEC 3.13)')
            continue
        if not (kind in ('news', 'world', 'markets', 'timeless') or (kind == 'lessons' and c.get('tp') in PH_TP)):
            D.bad(w, 'a photo adds nothing here: ph is for news, world, markets, timeless cards and the science, nature, animal and mindset lessons (DATA-SPEC 3.13)')
            continue
        for p in photo_problems(ph):
            D.bad(w, p)
        if isinstance(ph, dict):
            pid = _ph_id(ph.get('pg') or ph.get('u'))
            if pid in seen:
                D.bad(w, f'this photo was already used by {seen[pid]}; a photo never repeats (DATA-SPEC 3.13)')
            seen.setdefault(pid, f'{c.get("key")} today')


def photo_urls(d, numbered=False):
    out = []
    for kind, i, c in all_cards(d):
        ph = c.get('ph')
        if isinstance(ph, dict):
            for u in (ph.get('u'), ph.get('pg')):
                if isinstance(u, str) and u.startswith('https://'):
                    out.append(((kind, i, c), u) if numbered else u)
    return out


def main(argv):
    argv = list(argv)
    if argv[:1] == ['--live-only']:
        # the publishing workflows: the day already passed the checker (import_day.py); only open its source pages
        if len(argv) < 2:
            print('--live-only FILE')
            return 2
        try:
            D = Day(argv[1], json.load(open(argv[1], encoding='utf-8')))
        except Exception as ex:
            D = Day(argv[1], {})
            D.bad('file', f'not valid JSON: {ex}')
        if isinstance(D.d, dict) and D.d.get('fmt') == 3:
            import day3
            day3.check_live(D)
        elif isinstance(D.d, dict) and D.d:
            check_live(D)
        return 0 if report(D) else 1
    live = '--live' in argv
    if live:
        argv.remove('--live')
        if argv[:1] != ['--incoming']:
            print('--live checks one new day: use it with --incoming FILE')
            return 2
    if '--all-rules' in argv or '--as-of' in argv:
        if '--all-rules' in argv:
            argv.remove('--all-rules')
            day = '9999-12-31'
        else:
            i = argv.index('--as-of')
            day = argv[i + 1] if i + 1 < len(argv) else ''
            del argv[i:i + 2]
            try:
                date.fromisoformat(day)
            except ValueError:
                print('--as-of needs a date, YYYY-MM-DD')
                return 2
        if argv[:1] == ['--all']:
            print('--as-of and --all-rules are for one new day, never --all: published days keep the rules of their own date')
            return 2
        print('Also applying dated rules: ' + (', '.join(apply_rules_as_of(day)) or 'none'))
    if not argv or argv[0] in ('-h', '--help'):
        print(__doc__)
        return 2
    if argv[0] == '--all':
        paths = sorted(glob.glob(os.path.join(DATA, 'day-*.json')))
        ok = all([report(check(p)) for p in paths])
        lat = os.path.join(DATA, 'latest.json')
        if paths and os.path.exists(lat) and open(lat, 'rb').read() != open(paths[-1], 'rb').read():
            print('FAIL data/latest.json is not byte-identical to the newest day')
            ok = False
        for x in writers_file_problems():
            print('FAIL lib/writers.json: ' + x)
            ok = False
        return 0 if ok else 1
    if argv[0] == '--brief':
        import day3
        return day3.brief(argv[1] if len(argv) > 1 else None)
    if argv[0] == '--taken':
        import day3
        return day3.taken(argv[1:])
    if argv[0] == '--shelf':
        import day3
        return day3.print_shelf(argv[1] if len(argv) > 1 else None)
    if argv[0] == '--writers':
        return list_writers(argv[1] if len(argv) > 1 else None)
    if argv[0] == '--ideas':
        list_ideas()
        return 0
    if argv[0] == '--keys':
        list_keys()
        return 0
    if argv[0] == '--memes':
        for f in sorted(glob.glob(os.path.join(DATA, 'day-*.json'))):
            for y in json.load(open(f, encoding='utf-8')).get('memes') or []:
                if isinstance(y, dict):
                    print(f'{os.path.basename(f)[4:14]}  {str(y.get("key")):40} {(y.get("s") or ["", ""])[1]}  {y.get("m")}  {y.get("t")}')
        return 0
    if argv[0] == '--incoming':
        D = check(argv[1])
        if live and D.d.get('fmt') == 3:
            import day3
            day3.check_live(D)
        elif live and D.d:
            check_live(D)
        ok = report(D)
        if ok and D.d.get('fmt') == 3:
            import day3
            o = day3.OPENED if live else {}
            if o.get('ok', 0) < .5 * o.get('of', 1):
                print('SOURCES NOT CHECKED: ' + (f'this machine opened {o["ok"]} of {o["of"]} pages' if o else 'add --live to open them')
                      + '. The PASS is for the writing only. Compare every proof with its page yourself; the publishing run on GitHub opens them all and leaves out a post that fails.')
        return 0 if ok else 1
    return 0 if all([report(check(p)) for p in argv]) else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
