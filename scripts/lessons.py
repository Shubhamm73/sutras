"""The checker for the thread of a day: six linked lessons in six topics, and the few short posts after them (docs/FORMAT.md).
scripts/day3.py calls it for a day that has `path`, and for any post whose sub is "lesson". A day without `path` (to 2 January 2027) keeps the old shape.

What it can see: that a lesson is whole, that its figures and quotes are copied from its pages, that a god or a sage says no more than the cited verse,
that each question has its answer in the next lesson, that the topics take turns, that the voices and the openings differ, and that a picture shows
something. What it can't see: whether the answer satisfies. So it prints the thread, question and answer, for the writer to read (read_aloud).
Standard library only.
"""
import json, math, os, re, unicodedata
from datetime import date, timedelta

import check_day as C
import voice as V

LESSONS, LEAST = 6, 4                 # a day's lessons, and how many must stand for the day's own thread to go live
SHORTS, LEAST_SHORTS = (4, 5), 2      # the short posts after them
TODAY = ('news', 'ai', 'sport', 'power')
VOICES = ('story', 'friend', 'overheard', 'quiet')
READ = ('whole', 'part', 'summary')
WORDS, DAY_WORDS = (260, 950), (2000, 4800)   # of a lesson (its turn and its body), and of the six together
TELL_ONE, TELL_DAY, TELL_MIN = 165, (600, 960), 6   # seconds of one lesson told aloud; of the whole day; stories that must be told
FIGS = ('bars', 'pairs', 'line', 'turns', 'share', 'chain', 'years')
SITE_MOST = 3                         # pages of one publisher in a day; libraries of papers and old texts are not counted
LIBRARY = re.compile(r'(nih\.gov|doi\.org|jstor\.org|iitk\.ac\.in|wikisource\.org|sacred-texts\.com|wisdomlib\.org|sanskritdocuments\.org|archive\.org|gutenberg\.org|arxiv\.org)$')
# pages that prove nothing: a school's or a shop's blog, a quotes site, an encyclopedia for children, a forum
WEAK = re.compile(r'(^|\.)(quora|medium|reddit|brainyquote|goodreads|azquotes|quotefancy|pinterest|wikihow|facebook|instagram|tiktok|blogspot|wordpress|substack|linkedin|'
                  r'simplypsychology|verywellmind|verywellhealth|healthline|investopedia|thoughtco|studocu|coursehero|sparknotes|litcharts|gradesaver|byjus|vedantu|toppr|testbook|geeksforgeeks|'
                  r'thedecisionlab|structural-learning|helpfulprofessor|blinkist|shortform|jamesclear|boredpanda|ladbible|speakingtree|isha|toistudent|jagranjosh|scribd|slideshare|chegg|kids\.britannica)\.[a-z.]+$|\bblog\.', re.I)
GODS = ('krishna|arjuna|shiva|parvati|rama|sita|lakshmana|hanuman|vishnu|brahma|yama|nachiketa|indra|agni|varuna|soma|ganesha|durga|kali|lakshmi|saraswati|narada|vyasa|valmiki|'
        'yudhishthira|bhishma|draupadi|karna|duryodhana|vidura|bharata|ravana|vibhishana|yajnavalkya|maitreyi|gargi|uddalaka|shvetaketu|sanatkumara|prajapati|angiras|satyakama|sanjaya|dhritarashtra')
HOLY = re.compile(rf'\b({GODS})\b', re.I)
BODY = {'h': {'h'}, 'who': {'who', 'at', 'u', 'lines', 'roman', 'en', 'lit', 'big', 'shaken', 'q', 'by', 'p'}, 'say': {'say', 't'}, 'pick': {'pick', 'o'},
        'fig': {'fig', 'rows', 'cols', 'pts', 'from0', 'x', 'y', 'mark', 'names', 'v', 'pre', 'suf', 'of', 'n', 'yes', 'no', 'nodes', 'cap', 'invented'},
        'photo': {'photo', 'cap'}}
# drawn people, which Sutras doesn't show (older days still do)
FOLK = {'worker', 'couple', 'parent-child', 'family-table', 'two-talking', 'tug', 'puppet', 'rope-walker', 'queue', 'crowd', 'people-walking',
        'batter', 'bowler'}
FIELDS = {'key', 'sub', 'topic', 'voice', 'mood', 'idea', 'top', 'turn', 'body', 'line', 'ask', 'answer', 'origin', 's', 'read', 'proof', 'scene', 'tell', 'when', 'ph'}
txt = lambda x: isinstance(x, str) and bool(x.strip())
is_lesson = lambda p: isinstance(p, dict) and p.get('sub') == 'lesson'
has_path = lambda d: isinstance(d, dict) and isinstance(d.get('path'), dict)
_f = lambda n: os.path.join(C.ROOT, *n.split('/'))


def topics():
    return json.load(open(_f('lib/topics.json'), encoding='utf-8'))


def names():
    return {t['id']: t['n'] for t in topics()['topics']}


# ---------- whose turn it is ----------
def lessons_before(ds):
    """every lesson that ran before a day: [(day, topic, post)], the older ones of December too, with post None"""
    import day3 as D
    out = [(d['date'], p.get('topic'), p) for d in D.past_days3(ds) for p in D.posts_of(d) if is_lesson(p)]
    return [(e['d'], e.get('tp'), None) for e in C.history_entries(before=ds) if e.get('kind') == 'lesson'] + out


def week_of(ds):
    """the Sunday the week of a day began on, never before the first day of threads"""
    d = date.fromisoformat(ds)
    return max(str(d - timedelta(days=(d.weekday() + 1) % 7)), topics()['from'])


def turns(ds):
    """(the topics this week has not had yet, longest waiting first; how many of today's six must be theirs; when each last ran)"""
    last, had, start = {}, set(), week_of(ds)
    for d, t, p in lessons_before(ds):
        last[t] = max(d, last.get(t, ''))
        if p is not None and d >= start:
            had.add(t)
    T = [t['id'] for t in topics()['topics']]
    miss = sorted((t for t in T if t not in had), key=lambda t: (last.get(t, ''), T.index(t)))
    d = date.fromisoformat(ds)
    left = 7 - (d.weekday() + 1) % 7            # days of this week, today among them
    return miss, min(LESSONS, math.ceil(len(miss) / left)), last


def waiting(ds):
    """the question yesterday's thread left open: {q, key, top, d, s} or None"""
    import day3 as D
    for d in reversed(D.past_days3(ds)):
        L = [p for p in D.posts_of(d) if is_lesson(p)]
        if L and L[-1].get('ask'):
            return {'q': L[-1]['ask'], 'key': L[-1]['key'], 'top': L[-1]['top'], 'd': d['date'], 'next': (d.get('path') or {}).get('next') or {}}
        if d['date'] < str(date.fromisoformat(ds) - timedelta(days=3)):
            break
    return None


# ---------- one lesson ----------
def paras(p):
    return [x for x in p.get('body') or [] if isinstance(x, str)]


def blocks(p, kind):
    return [x for x in p.get('body') or [] if isinstance(x, dict) and kind in x]


def speeches(p):
    """what somebody in a scripture says: the blocks that stand on a verse"""
    return [x for x in blocks(p, 'who') if 'lines' in x]


def quotes(p):
    return [x for x in blocks(p, 'who') if 'q' in x]


def all_words(p):
    """every word of a lesson that is read, without the Sanskrit and the numbers in its pictures"""
    out = [*(p.get('turn') or []), *paras(p)]
    for x in p.get('body') or []:
        if isinstance(x, dict):
            out += [x.get(k) for k in ('h', 'en', 'q', 't', 'cap', 'pick') if txt(x.get(k))] + [str(y) for o in x.get('o') or [] if isinstance(o, list) for y in o]
    return ' '.join(V.norm(x) for x in out if txt(x))


def as_post(p):
    """a lesson in the shape of a short post, for the checks the two share"""
    return {**{k: v for k, v in p.items() if k not in ('body',)}, 'sub': 'people', 'more': paras(p), 'verse': None}


def for_voice(p):
    """a lesson in the shape the recording knows: the verse that is recited is the one whose lines stand in the telling"""
    import day3 as D
    say, best = (p.get('tell') or {}).get('say') or [], None
    if p.get('voice') == 'overheard':
        for b in speeches(p):
            q = {'tell': {'say': say}, 'verse': {'lines': b.get('lines')}}
            if D.verse_para(q):
                best = b
                break
        b = best or (speeches(p) or [None])[0]
        if b:
            return {**p, 'sub': 'shastra', 'verse': {'by': b.get('who'), 'lines': b.get('lines')}, 'more': paras(p)}
    return {**p, 'sub': 'people', 'more': paras(p), 'verse': None}


def kind_faults(p):
    out = [f'{f} is {"text" if t is str else "a list" if t is list else "an object {...}"} (docs/FORMAT.md)' for f, t in
           (('topic', str), ('voice', str), ('ask', str), ('answer', str), ('body', list), ('read', list), ('origin', dict)) if p.get(f) is not None and not isinstance(p[f], t)]
    for i, x in enumerate(p.get('body') if isinstance(p.get('body'), list) else [], 1):
        k = next((k for k in BODY if isinstance(x, dict) and k in x), None)
        if not (txt(x) or k):
            out.append(f'body, piece {i}: a paragraph, or one of ' + ', '.join('{"%s": ...}' % k for k in BODY))
        elif k and set(x) - BODY[k]:
            out.append(f'body, piece {i}: {{"{k}"}} has no {", ".join(sorted(set(x) - BODY[k]))}')
    return out


STEM = lambda t: {x[:5] for x in C.idea_stems(t) if len(x) > 2 and not x.isdigit()}
PLAIN = STEM('the one who whoever those they them this that these thing things nobody somebody called call said say tell told give up down about only also never ever')


def speech_faults(p, b):
    """a god, a sage or a king says what the verse says: the Sanskrit, its page's own translation beside it, and our plain words no bigger than that"""
    who, out = str(b.get('who')), []
    say = f'{who}, {b.get("at") or "no place"}'
    L, R = b.get('lines'), b.get('roman')
    if not (isinstance(L, list) and 1 <= len(L) <= 6 and all(txt(x) and len(x) <= 90 for x in L) and C.DEVA.search(' '.join(L))):
        return [f'{say}: lines is the verse in Devanagari, 1 to 6 lines']
    if not (isinstance(R, list) and R and all(map(txt, R))):
        out.append(f'{say}: roman gives the sound of the lines in English letters')
    if not (txt(b.get('at')) and re.search(r'\d', b['at'])):
        out.append(f'{who} speaks with no place: at is the book and the verse, like “Gita 18.11”')
    if not (txt(b.get('u')) and re.match(r'^https://[^\s/]+\.[^\s/]+/\S+$', b['u'])):
        out.append(f'{say}: u is the page of this very verse, which you opened')
    lit, en = b.get('lit'), b.get('en')
    if not (txt(lit) and len(lit.split()) >= 3):
        return out + [f'{say}: lit is that page’s own translation of the verse, copied word for word. Without it nobody can see that {who} says no more than the verse']
    if not txt(en):
        return out + [f'{say}: en is our own plain wording of lit']
    a, z = STEM(HOLY.sub(' ', en)) - PLAIN, STEM(lit)
    extra = {x for x in a if not any(x[:4] == y[:4] for y in z)}
    if len(en.split()) > 1.7 * len(lit.split()) + 6 or len(extra) > 2 and len(extra) > .62 * len(a):
        out.append(f'{say}: our words say more than the verse. The page has “{lit[:120]}”, and ours “{en[:120]}”. Put {who} back to what stands there, and let Sutra explain after')
    return out


def holy_faults(p):
    """no words in the mouth of a god: what stands in quote marks beside such a name must stand in a verse block or on a page"""
    said = V.norm(' '.join([str(b.get(k) or '') for b in blocks(p, 'who') for k in ('en', 'lit', 'q')] + [str(x[1]) for x in p.get('proof') or [] if isinstance(x, list) and len(x) == 2])).lower()
    flat = lambda t: re.sub(r'[^a-z0-9 ]', '', t.lower().replace('’', ''))
    out = []
    for t in [*(p.get('turn') or []), *paras(p)]:
        if HOLY.search(t):
            for q in re.findall(r'“([^”]+)”', V.norm(t)):
                if len(q.split()) >= 4 and flat(q) not in flat(said):
                    out.append(f'“{q[:80]}” is put in a mouth beside {HOLY.search(t).group(0)}, and no verse in this lesson says it. Give the verse as a {{"who"}} piece, or let Sutra say it as Sutra')
        # the same without quote marks: “Krishna says that ...” may only retell what the verses here say
        for x in V.sents(V.norm(t)):
            m = re.search(rf'\b({GODS})\b\W+(?:\w+\W+)?(?:says?|said|tells?|told|promises?|promised|warns?|warned|wants?|advises?|teaches|commands?|insists?)\b(.+)', x, re.I)
            a = STEM(HOLY.sub(' ', m.group(2))) - PLAIN if m else set()
            new = {w for w in a if not any(w[:4] == y[:4] for y in STEM(said))}
            if len(new) >= 3 and len(new) > .6 * len(a):
                out.append(f'“{x[:110]}”: no verse in this lesson says that. Let {m.group(1)} speak in a {{"who"}} piece, or say it as Sutra, as your own thought')
    for b in blocks(p, 'say'):
        if HOLY.search(str(b.get('say'))):
            out.append(f'{b["say"]} can’t be given a line with "say": that is for people we made up. A verse is a {{"who", "at", "u", "lines", "roman", "en", "lit"}} piece')
    return out


def _num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def fig_faults(p, f, n):
    """a picture shows something: its numbers are the page's own, or it says that it is invented"""
    import day3 as D
    k, out, nums = f.get('fig'), [], []
    say = f'picture {n} ({k})'
    cap = f.get('cap')
    if not (txt(cap) and 25 <= len(cap) <= 190):
        out.append(f'{say}: cap says what to see in it, in one or two sentences (25 to 190 characters)')
    elif re.match(r'(a|the|this)\s+(picture|chart|graph|diagram|figure|drawing)\b', cap, re.I):
        out.append(f'{say}: cap only says that it is a picture. Say what the reader should see in it')
    R, rows_ok = f.get('rows'), lambda c: isinstance(f.get('rows'), list) and all(isinstance(r, list) and len(r) == c and txt(r[0]) and len(r[0]) <= 26 for r in f['rows'])
    if k == 'bars':
        if not (rows_ok(2) and 2 <= len(R) <= 7 and all(_num(r[1]) and r[1] >= 0 for r in R)):
            return out + [f'{say}: rows is 2 to 7 of ["name", number]; suf or pre for the unit, of for the whole (100 for percent)']
        nums = [r[1] for r in R]
        if max(nums) <= 0:
            out.append(f'{say}: every bar is empty')
    elif k == 'pairs':
        if not (rows_ok(3) and 1 <= len(R) <= 4 and all(_num(x) for r in R for x in r[1:]) and isinstance(f.get('cols'), list) and len(f['cols']) == 2 and all(map(txt, f['cols']))):
            return out + [f'{say}: cols is ["before", "after"], rows is 1 to 4 of ["name", number before, number after]']
        nums = [x for r in R for x in r[1:]]
    elif k == 'line':
        pt = f.get('pts')
        if not (isinstance(pt, list) and 3 <= len(pt) <= 24 and all(isinstance(q, list) and len(q) == 2 and all(map(_num, q)) for q in pt) and all(a[0] < b[0] for a, b in zip(pt, pt[1:])) and txt(f.get('x')) and txt(f.get('y'))):
            return out + [f'{say}: pts is 3 to 24 of [x, y] from left to right, and x and y say what the two ways measure']
        m = f.get('mark')
        if m is not None and not (isinstance(m, list) and len(m) == 2 and _num(m[0]) and pt[0][0] <= m[0] <= pt[-1][0] and txt(m[1]) and len(m[1]) <= 28):
            out.append(f'{say}: mark is [an x on the line, "a few words"]')
        nums = [q[1] for q in pt]
    elif k == 'turns':
        v = f.get('v')
        if not (isinstance(v, list) and 4 <= len(v) <= 20 and all(map(_num, v)) and isinstance(f.get('names'), list) and len(f['names']) == 2 and all(map(txt, f['names']))):
            return out + [f'{say}: names is the two who take turns, v is 4 to 20 numbers, one turn after the other']
        nums = v
    elif k == 'share':
        if not (isinstance(f.get('n'), int) and isinstance(f.get('of'), int) and 0 < f['n'] < f['of'] <= 100 and all(txt(f.get(x)) and len(f[x]) <= 34 for x in ('yes', 'no'))):
            return out + [f'{say}: n out of `of` (100 at most), and yes and no name the two sides in a few words']
        nums = [f['n'], f['of']]
    elif k == 'chain':
        nd = f.get('nodes')
        if not (isinstance(nd, list) and 2 <= len(nd) <= 4 and all(txt(x) and len(x) <= 16 for x in nd) and isinstance(R, list) and 1 <= len(R) <= 4
                and all(isinstance(r, list) and len(r) == 3 and txt(r[0]) and len(r[0]) <= 34 and isinstance(r[1], int) and 0 <= r[1] < len(nd) and r[2] in ('cut', 'knot', 'whole') for r in R)):
            return out + [f'{say}: nodes is 2 to 4 names in a row; rows is 1 to 4 of ["what happens", which link breaks (1 is the first, 0 none), "cut", "knot" or "whole"]']
        if len({(r[1], r[2]) for r in R}) < len(R) or len(R) == 1 and R[0][2] == 'whole':
            out.append(f'{say}: two of its rows are the same, so it shows nothing')
    elif k == 'years':
        if not (isinstance(R, list) and 3 <= len(R) <= 7 and all(isinstance(r, list) and len(r) == 2 and isinstance(r[0], int) and txt(r[1]) and len(r[1]) <= 60 for r in R) and all(a[0] < b[0] for a, b in zip(R, R[1:]))):
            return out + [f'{say}: rows is 3 to 7 of [year, "what happened"], the oldest first (before Christ: -300)']
        nums = [abs(r[0]) for r in R]
    else:
        return [f'picture {n}: fig is one of {", ".join(FIGS)}']
    if nums and not f.get('invented'):
        have = {v for _, v, _ in D._nums(pool(p))} | {float(x) for x in re.findall(r'(?<![\d.,])\d+(?:\.\d+)?', pool(p).replace(',', ''))} | set(map(float, D.said_numbers(pool(p))))
        lost = [x for x in nums if not any(abs(x - h) < 1e-9 or round(h, 0) == x or round(h, 1) == x for h in have)]
        if len(lost) > (len(nums) // 3 if k == 'line' else 0):
            out.append(f'{say}: {", ".join(map(str, lost[:5]))} stands in no proof. Copy the page’s words or table that give these numbers into proof, or make it an example of your own with "invented": true')
    if nums and len(set(nums)) == 1:
        out.append(f'{say}: all its numbers are the same, so there is nothing to see')
    return out


def pool(p):
    """the page's own words this lesson has copied, and the verses"""
    return V.norm(' '.join([str(x[1]) for x in p.get('proof') or [] if isinstance(x, list) and len(x) == 2] + [str(x[1]) for x in (p.get('tell') or {}).get('proof') or [] if isinstance(x, list) and len(x) == 2]
                           + [str(b.get(k) or '') for b in blocks(p, 'who') for k in ('lit', 'q', 'at')] + re.findall(r'(?<!\d)(?:1[5-9]|20)\d\d(?!\d)', ' '.join(f'{a} {b}' for a, b in p.get('s') or [])) + [str((p.get('origin') or {}).get('y') or '')]))


# who may call out a line in a friend's lesson: the reader's own people, never somebody of a study or of history
OWN = re.compile(r'(you|me|somebody( else)?|nobody|everybody|your [a-z]+( [a-z]+)?|the (uncle|aunty|cousin|neighbour|shopkeeper|conductor|driver|waiter)( next to you)?|[A-Z][a-z]+ (uncle|aunty|bhai|didi|ji|mausi|chacha))', re.I)
TALK = re.compile(r'\b(?:some|many|most|several|plenty of|a lot of)\s+(?:[a-z-]+\s+)?(fans|critics|users|viewers|experts|scholars|parents|locals|readers|lawyers|analysts|officials|people online)\b(?=[^.?!]{0,70}\b(?:worr|fear|sa(?:y|id)|argu|complain|wonder|th(?:ink|ought)|felt|feel|accus|ask|believ|expect))', re.I)
COMMON = set('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december i indian india english hindi sanskrit british european american god gods chalo arre beta bhai didi ji mr mrs dr sir whatsapp tv ok okay lets ive holi diwali ramayana mahabharata gita'.split())


def _bare(s):
    return re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFKD', str(s)).lower().replace('-', ' '))


def unproved_names(p):
    """names of people, places and bodies in a lesson that stand in none of its page's words. Sentences that speak to the reader are their own scene"""
    have = set(_bare(' '.join([pool(p), str(p.get('origin')), str(p.get('s')), str(p.get('top'))] + [str(b.get(k) or '') for b in blocks(p, 'who') for k in ('who', 'by', 'at', 'en', 'lit')])).split())
    out = []
    for x in [*(p.get('turn') or []), *paras(p)]:
        for s in V.sents(re.sub(r'\{([^|}]*)\|[^}]*\}', r'\1', x)):
            if re.search(r'\b(you|your|you’ve|you’re|you’d|we|our|my)\b', s, re.I):
                continue
            for m in re.finditer(r'(?<=[a-z,;:’”] )([A-Z][\w’\'-]+(?: [A-Z][\w’\'-]+)*)', s):
                n = re.sub(r'[’\']s\b', '', m.group(1))
                if any(w not in COMMON and w not in have and w.rstrip('s') not in have for w in _bare(n).split()):
                    out.append(n)
    return list(dict.fromkeys(out))


def writer_faults(p, kept=()):
    """what the writer puts right before publishing. The import never leaves a story out for these: by then a good story with a small fault is
    better than none"""
    out, tx = [], ' '.join(str(x) for x in [*(p.get('turn') or []), *(paras(p) if is_lesson(p) else p.get('more') or [])] if isinstance(x, str))
    own = V.norm(' '.join(str(x[1]) for x in p.get('proof') or [] if isinstance(x, list) and len(x) == 2)).lower()
    for m in TALK.finditer(tx):
        if m.group(1).lower() not in own:
            out.append(f'“{tx[m.start():m.end() + 40].strip()}…” says what people thought, and no page’s words for it stand in proof. Copy them there, or take it out')
    if not is_lesson(p):
        if p.get('key') not in kept and re.search(r'\d', str(p.get('top'))):
            out.append('top has a figure in it. It is the ordinary side, something a person sees or does; the news and its figures come in turn')
        return out
    for b in blocks(p, 'say'):
        if not OWN.fullmatch(str(b.get('say')).strip()):
            out.append(f'“{b.get("say")}” calls out a line you made up, beside real history, so the reader takes it for a true quote. Only people of your own scene do that (You, Your cousin); what really was said is a {{"who", "q"}} piece')
    for b in speeches(p):
        if 'क्श' in ' '.join(map(str, b.get('lines') or [])):
            out.append(f'the verse {b.get("at")} is mistyped: क्श is never Sanskrit, it is क्ष (अक्षरं). Pages mistype too: read it on a second site, letter by letter')
    # a year is that year, not one near it
    for y in dict.fromkeys(re.findall(r'(?<![\d.,₹$])(1[0-4]\d\d)(?![\d,.]\d|\d)', tx)):
        if y not in re.findall(r'\d+', pool(p)):
            out.append(f'the year {y} is in no proof. Add the page’s words that give it')
    n = unproved_names(p)
    if len(n) > 3:
        out.append(f'these names stand in none of the page’s words: {", ".join(n[:9])}. For each, copy the page’s sentence about it into proof, or take it out. Three at most may go without')
    return out


def body_faults(p):
    import day3 as D
    out, B = [], p.get('body') or []
    friend = p.get('voice') == 'friend'
    for x in [*(p.get('turn') or []), *paras(p)]:
        n = len(V.words(x))
        if n > 95:
            out.append(f'a paragraph of {n} words is a wall on a phone; 80 at most, and one thought in each: “{x[:60]}…”')
        for s in V.sents(x):
            if len(V.words(s)) > 38:
                out.append(f'a sentence of {len(V.words(s))} words; nobody says that in one breath: “{s[:70]}…”')
                break
        if '\n' in x or re.match(r'\s*[-•*]\s', x):
            out.append(f'a list or a line break inside a paragraph: “{x[:50]}”. Say it in sentences')
    tx = ' '.join([*(p.get('turn') or []), *paras(p)])
    if V.words(tx) and V.small_share(tx) < .42:
        out.append(f'it reads like a report: only {round(100 * V.small_share(tx))}% of its words are the small ones people use when they talk. Say it to somebody, then write that')
    fl = V.flips(tx)
    if len(fl) > 2:
        out.append(f'{len(fl)} times “it isn’t this, it’s that” in one lesson (2 at most): “{fl[0][:70]}”')
    if not V.YOU.search(tx):
        out.append('nobody is spoken to: Sutra talks to the reader, so there is a “you” somewhere')
    for b in blocks(p, 'h'):
        if not (txt(b['h']) and len(b['h']) <= 48) or re.match(r'(introduction|conclusion|background|summary|key takeaways?|the (science|study|research|history|lesson|takeaway|verdict)|why (it|this) matters|what (it|this) means|how it works)\W*$', str(b['h']).strip(), re.I):
            out.append(f'the heading “{b["h"]}” belongs to an article. Head it with a thing of this story, in 48 characters, or have none')
    if len(blocks(p, 'h')) > 5:
        out.append('more than five headings; it is a talk, not a document')
    for b in speeches(p):
        out += speech_faults(p, b)
    for b in quotes(p):
        q, k = b.get('q'), len(p.get('s') or [])
        if not (txt(b.get('who')) and txt(q) and txt(b.get('by')) and isinstance(b.get('p'), int) and 1 <= b['p'] <= k):
            out.append(f'a person’s own words are {{"who", "q", "by", "p"}}: p is the page in s where they stand, and by says where they said it')
        elif len(q.split()) > 32:
            out.append(f'{b["who"]}’s words run to {len(q.split())}; 32 at most, the rest in yours')
        elif D._flat(q.strip('…. ')) not in ''.join(D._flat(y[1]) for y in p.get('proof') or [] if isinstance(y, list) and len(y) == 2 and y[0] == b['p']):
            out.append(f'{b["who"]}’s words “{q[:70]}” are in no proof of page {b["p"]}. Copy them there exactly as the page has them')
    for b in blocks(p, 'who'):
        if 'lines' not in b and 'q' not in b:
            out.append(f'{b.get("who")} speaks without a verse (lines, en, lit) and without a page’s own words (q, by, p)')
    if p.get('voice') == 'overheard' and len(speeches(p)) < 2:
        out.append('an overheard lesson lets them speak: at least two verses as {"who"} pieces')
    if speeches(p) and p.get('voice') != 'overheard':
        out.append('a verse that somebody speaks belongs to the voice “overheard”')
    sayers = blocks(p, 'say')
    if sayers and not friend:
        out.append('"say" (a line somebody calls out) is for the friend’s voice only')
    for b in sayers:
        if not (txt(b.get('say')) and txt(b.get('t')) and len(b['say']) <= 24 and len(b['t'].split()) <= 12):
            out.append('"say" is who calls it out (24 characters) and t what they call, 12 words at most')
        elif re.fullmatch(r'(?:[A-Z][a-z]+ )+[A-Z][a-z]+', b['say']) and b['say'] not in ('Your Cousin',):
            out.append(f'{b["say"]} sounds like a real person, and "say" is for people we made up. Their true words are a {{"who", "q"}} piece')
    for b in blocks(p, 'pick'):
        if not (txt(b.get('pick')) and len(b['pick']) <= 240 and isinstance(b.get('o'), list) and 2 <= len(b['o']) <= 3 and all(isinstance(o, list) and len(o) == 2 and all(map(txt, o)) and len(o[0]) <= 48 and len(o[1]) <= 260 for o in b['o'])):
            out.append('pick is the question (240 characters), and o is 2 or 3 of [what they choose (48), what you answer them (260)]')
    for i, b in enumerate(blocks(p, 'fig'), 1):
        out += fig_faults(p, b, i)
    if len(blocks(p, 'fig')) > 2 or len(blocks(p, 'pick')) > 1 or len(blocks(p, 'photo')) > 1:
        out.append('two pictures, one pick and one photo are the most a lesson carries')
    for b in blocks(p, 'photo'):
        h = b.get('photo')
        out += C.photo_problems(h) if isinstance(h, dict) else ['photo is an object (docs/FORMAT.md, A photo)']
        if not (txt(b.get('cap')) and 15 <= len(b['cap']) <= 160):
            out.append('a photo’s cap says what to look at, 15 to 160 characters')
    if B and isinstance(B[0], dict) and 'h' in B[0] or B and isinstance(B[-1], dict) and 'h' in B[-1]:
        out.append('the body begins and ends with somebody talking, never with a heading')
    if any(isinstance(a, dict) and isinstance(b, dict) and 'h' in a and 'h' in b for a, b in zip(B, B[1:])):
        out.append('two headings stand one on the other')
    out += holy_faults(p)
    # a figure in digits is a fact, and has its proof; an amount made up for a scene goes in words
    have = [v for _, v, _ in D._nums(pool(p))] + [float(x) for x in re.findall(r'(?<![\d.,])\d+(?:\.\d+)?', pool(p).replace(',', ''))] + list(map(float, D.said_numbers(pool(p))))
    if not any(isinstance(x, dict) for x in [p.get('origin')]):
        return out
    for m, v, dp in dict.fromkeys(D._nums(' '.join([*paras(p), *(str(y) for b in blocks(p, 'pick') for y in [b.get('pick'), *(str(z) for o in b.get('o') or [] if isinstance(o, list) for z in o)])]))):
        if not any(abs(v - h) < 1e-9 or abs(round(h, dp) - v) < 1e-9 or v > 10 and abs(h - v) / v < .03 and not 1500 < v < 2100 for h in have):
            out.append(f'the figure {m} is in no proof. Add the page’s words that give it, or, if it only belongs to your scene, write it in words')
    return out


def lesson_faults(p, ctx):
    import day3 as D
    out = []
    bad = out.append
    if set(p) - FIELDS:
        bad(f'has fields a lesson does not know: {", ".join(sorted(set(p) - FIELDS))} (docs/FORMAT.md)')
    if not (D.KEY.match(str(p.get('key'))) and len(p['key']) <= 48):
        bad('key is small letters, digits and hyphens, up to 48 characters')
    T = names()
    if p.get('topic') not in T:
        bad(f'topic is one of {", ".join(f"{k} ({v})" for k, v in T.items())}')
    if p.get('voice') not in VOICES:
        bad(f'voice is one of {", ".join(VOICES)}')
    elif p.get('topic') == 'veda' and p['voice'] != 'overheard':
        bad('Shastras and Vedas are overheard: they speak, and Sutra stands beside you')
    elif p['voice'] == 'friend' and p.get('mood') == 'grim':
        bad('a sad story is not told in the friend’s voice: quiet')
    if p.get('mood') not in D.MOODS:
        bad(f'mood is one of {", ".join(D.MOODS)}')
    top, turn, line, ask, body = p.get('top'), p.get('turn'), p.get('line'), p.get('ask'), p.get('body')
    if not (txt(top) and len(top) <= 60) or re.search(r'\d', str(top)):
        bad('top is the lesson’s name, 60 characters at most, with no number in it')
    elif re.match(r'(how|why|what)\b.*\b(affects?|shapes?|changes?|explains?|matters?|works?)\b|the (science|psychology|power|art|secret|truth|paradox|problem) (of|behind|with)\b|understanding\b|.*: ', top, re.I):
        bad(f'“{top}” is the title of an article. Name the lesson after the thing in it, the way you’d mention it to a friend')
    if not (isinstance(turn, list) and 1 <= len(turn) <= 2 and all(map(txt, turn))):
        bad('turn is how the lesson begins, one or two short paragraphs. Home shows them, and the lesson goes on from there')
        return out
    n = len(V.words(' '.join(turn)))
    if not 15 <= n <= 85:
        bad(f'turn is {n} words; 20 to 75, so that the first screen holds it')
    if not (isinstance(body, list) and len(body) >= 6):
        bad('body is the lesson after its turn: paragraphs, and the pieces docs/FORMAT.md names')
        return out
    n = len(V.words(all_words(p)))
    if not WORDS[0] <= n <= WORDS[1]:
        bad(f'the lesson is {n} words; about 400 to 800, three or four minutes' + (', and a quiet one may be shorter' if n < WORDS[0] else ''))
    if not (txt(line) and len(line) <= 115):
        bad('line is the one line they keep, 115 characters at most')
    if not (txt(p.get('idea')) and len(p['idea'].split()) <= 16):
        bad('idea is the point in a few plain words, 16 at most')
    if ask is None and ctx.get('published'):
        pass   # the lesson it led to was left out (mend)
    elif not (txt(ask) and ask.rstrip('”').endswith('?') and 30 <= len(ask) <= 230):
        bad('ask is the question this lesson leaves, 30 to 230 characters, and it ends with a question mark')
    elif re.search(r'\b(next (lesson|topic|part|time)|tomorrow|let’s (see|look|turn|find)|speaking of|what (does|do|can|has|have) (the |a )?(history|physics|biology|chemistry|economics|psychology|philosophy|statistics|math|nature|animals?|science|shastras?|game theory)\b)', ask, re.I):
        bad(f'ask announces the next topic: “{ask[:90]}”. Ask what the reader is wondering by now, and let the next lesson turn out to answer it')
    o = p.get('origin')
    s = p.get('s')
    if not (isinstance(s, list) and 1 <= len(s) <= 5 and all(isinstance(x, list) and len(x) == 2 and all(map(txt, x)) for x in s)):
        bad('s is 1 to 5 pages you opened: ["what it is", "https://the exact page"]')
        return out
    if not (isinstance(p.get('read'), list) and len(p['read']) == len(s) and all(x in READ for x in p['read'])):
        bad(f'read says how much of each page in s you read, in the same order: {", ".join(READ)}')
    if not (isinstance(o, dict) and not set(o) - {'who', 'y', 'what', 'p'} and txt(o.get('who')) and len(o['who']) <= 90 and txt(o.get('what')) and len(o['what']) <= 90
            and (o.get('y') is None or isinstance(o['y'], int)) and isinstance(o.get('p'), int) and 1 <= o['p'] <= len(s)):
        bad('origin is {"who": who found, wrote or did it, and where they worked, "y": the year, "what": the name of the paper, the book or the record, "p": which page in s is it or stands nearest to it}')
    else:
        if o.get('y') is None and p.get('topic') != 'veda':
            bad('origin.y is missing: when was it found, written or done?')
        if re.fullmatch(r'(the )?(a |some |several )?(researchers?|scientists?|experts?|studies|historians?|psychologists?|economists?|wikipedia|various|many|unknown)\W*', o['who'].strip(), re.I):
            bad(f'origin.who is “{o["who"]}”, which is nobody. Name them')
        if re.search(r'wikipedia|britannica|youtube', s[o['p'] - 1][1], re.I):
            bad('the origin is an encyclopedia or a video. Give the page of the thing itself: the paper, the book, the record, the museum, the verse')
    for n_, u in s:
        h = re.sub(r'^https?://(www\.)?', '', u).split('/')[0]
        if WEAK.search(h):
            bad(f'{h} is no proof: it is a blog, a quotes page or a schoolbook summary. Open what it talks about, or a page that does the digging')
    q = as_post(p)
    out += D.proof_faults(q) + D.borrowed_faults(q) + D.science_faults(q)
    out += [x for x in V.all_faults(q) if 'exclamation' not in x and 'says again what the face' not in x and not re.search(r'says “(find out|what happens next)', x)]
    if p.get('voice') != 'friend' and re.search(r'!(?!”)', all_words(p)):
        bad('an exclamation mark belongs to the friend alone')
    if sum(len(str(x[1]).split()) >= 3 for x in p.get('proof') or [] if isinstance(x, list) and len(x) == 2) + 2 * len(speeches(p)) < 4:
        bad('proof has fewer than four pieces of its pages: copy the sentences that the scene, the numbers and the doubt stand on')
    if V.STOCK.search(f'{top} {line} {ask}') or V.SHOUT.search(f'{top} {line}'):
        m = V.STOCK.search(f'{top} {line} {ask}') or V.SHOUT.search(f'{top} {line}')
        bad(f'“{m.group(0)}” is what everybody’s machine says')
    if V._run(line or '', ' '.join([*turn, *paras(p)]), 6):
        bad('line repeats a sentence of the lesson; it is the one thing not said yet')
    out += body_faults(p)
    if txt(p.get('answer')):
        flat = lambda t: re.sub(r'[^a-z0-9]+', '', V.norm(t).lower())
        if flat(p['answer']) not in flat(all_words(p)):
            bad(f'answer is the sentence of this lesson that answers the question before it, copied exactly; not found here: “{p["answer"][:80]}”')
        elif not 6 <= len(p['answer'].split()) <= 60:
            bad('answer is one or two sentences, 6 to 60 words')
    # told before?
    if p['key'] in ctx['keys']:
        bad(f'the key {p["key"]} was used before')
    idea = D.stems(p.get('idea'))
    for e in ctx['past']:
        if D.same_idea(idea, D.stems(e.get('i'))):
            bad(f'this was told before: “{e.get("t")}” ({e.get("d")}). Choose another')
            break
    else:
        e, w = D.same_story(p, ctx['past'])
        if e:
            bad(f'this is the story of {e.get("d")} again: “{e.get("t")}” (both have {", ".join(w[:6])})')
    for b in speeches(p):
        for ln in b.get('lines') or []:
            n = D._deva(ln)
            if n and n in ctx['printed'] and ctx['printed'][n].split(',')[-1].strip() > str(date.fromisoformat(ctx.get('date') or '2027-01-01') - timedelta(days=60)):
                bad(f'the verse {ln[:40]} was read not long ago ({ctx["printed"][n]})')
                break
    sc = p.get('scene') if isinstance(p.get('scene'), dict) else {}
    who = [sc[k] for k in 'ab' if str(sc.get(k)).startswith('person-') or sc.get(k) in FOLK]
    if who:
        bad(f'the scene draws a person ({", ".join(who)}). Draw the thing they left, held or sat on')
    return out + D.scene_faults(p)


# ---------- the day ----------
def lead(t):
    return (V.words(t) or [''])[0].lower().replace('’', "'").split("'")[0]


def order_faults(P):
    import day3 as D
    out, L = [], [p for p in P if is_lesson(p)]
    if P[:len(L)] != L:
        out.append('the lessons come first, in the order of the thread, and the short posts after them')
    for a, b in zip(P, P[1:]):
        if a.get('mood') == 'grim' and b.get('mood') not in D.GENTLE:
            out.append(f'{b.get("key")} is {b.get("mood")} right after a sad story; a calm or warm one comes next')
    if sum(p.get('mood') == 'grim' for p in P) > 2:
        out.append('more than two sad stories in a day')
    if P and P[0].get('mood') in ('grim', 'tense'):
        out.append('the thread opens heavy; begin it with the lesson a sleepy person would smile at')
    return out


def arrange(P):
    """the lessons as they are; of the short posts, the poem last and nothing light right after a sad one"""
    import day3 as D
    L, S = [p for p in P if is_lesson(p)], [p for p in P if not is_lesson(p)]
    poem = [p for p in S if p.get('sub') in ('shayari', 'poem')]
    S = [p for p in S if p not in poem]
    S.sort(key=lambda p: {'grim': 0, 'calm': 1, 'warm': 1, 'tense': 2, 'light': 3}.get(p.get('mood'), 1) if any(q.get('mood') == 'grim' for q in S) else 0)
    return L + S + poem


def day_faults(d, live=False):
    import day3 as D
    plain = ('date is ', 'updated is ', 'hello is ', 'bye is ', 'mkt', 'the day has fields')
    out = [x for x in D.day_faults({**{k: v for k, v in d.items() if k != 'path'}, 'posts': []}, live=True) if x.startswith(plain)]
    P, pa = D.posts_of(d), d['path']
    L, S = [p for p in P if is_lesson(p)], [p for p in P if not is_lesson(p)]
    if len({p.get('key') for p in P}) < len(P):
        out.append('two posts share a key')
    for i, a in enumerate(P):
        for b in P[i + 1:]:
            if D.same_idea(D.stems(a.get('idea')), D.stems(b.get('idea'))):
                out.append(f'{a.get("key")} and {b.get("key")} are the same idea')
    if set(pa) - {'name', 'open', 'next'} or not (txt(pa.get('name')) and len(pa['name']) <= 40 and txt(pa.get('open')) and 20 <= len(pa['open']) <= 170):
        out.append('path is {"name": what the thread is about, 40 characters at most, "open": the line that opens it, 20 to 170, "next": where its last question leads}')
    out += order_faults(P) + tell_day(d, live)
    if live:
        return out
    import reader
    fewer = reader.let_go(d)   # what a second reading still found dull may be missing
    if not LESSONS - fewer[0] <= len(L) <= LESSONS:
        out.append(f'{len(L)} lessons; a thread has {LESSONS}')
    if not SHORTS[0] - fewer[1] <= len(S) <= SHORTS[1]:
        out.append(f'{len(S)} short posts after the thread; {SHORTS[0]} or {SHORTS[1]}')
    nx = pa.get('next')
    if not (isinstance(nx, dict) and txt(nx.get('idea')) and isinstance(nx.get('s'), list) and nx['s'] and all(isinstance(x, list) and len(x) == 2 and re.match(r'^https://[^\s/]+\.[^\s/]+/\S+$', str(x[1])) for x in nx['s'])):
        out.append('path.next is missing or its page is not an https address: {"idea": what answers the last question, "s": [["what it is", "https://the page you opened"]]}. A question nobody has an answer to is not left waiting')
    # the topics take turns
    T = names()
    tp = [p.get('topic') for p in L]
    if len(set(tp)) < len(tp):
        out.append('two lessons of a day share a topic; six lessons, six topics')
    try:
        miss, need, last = turns(str(d.get('date')))
    except ValueError:
        miss, need, last = [], 0, {}
    got = [t for t in tp if t in miss]
    if len(got) < need - (LESSONS - len(L) if fewer[0] else 0):
        out.append(f'{len(got)} of the six topics are ones this week has not had; {need} must be, or a topic is left alone this week. Still waiting: {", ".join(f"{t} ({T[t]})" for t in miss)}')
    # each question is answered by the next lesson
    w = waiting(str(d.get('date'))) if re.fullmatch(r'\d{4}-\d\d-\d\d', str(d.get('date'))) else None
    for i, p in enumerate(L):
        if not txt(p.get('answer')) and (i or w):
            q = L[i - 1].get('ask') if i else w['q']
            out.append(f'{p.get("key")} has no answer: the sentence in it that answers “{str(q)[:110]}”')
    if len({str(p.get('ask')).lower() for p in L}) < len(L):
        out.append('two lessons leave the same question')
    # not one shape six times
    vs = [p.get('voice') for p in L]
    if len(set(vs)) < 3 or any(a == b == c for a, b, c in zip(vs, vs[1:], vs[2:])):
        out.append(f'the voices are {", ".join(map(str, vs))}; at least three different ones in a thread, and never the same three times in a row')
    first = [lead((p.get('turn') or [''])[0]) for p in L]
    for x in sorted(set(first)):
        if first.count(x) > (2 if x in ('the', 'a', 'it', 'in', 'you') else 1):
            out.append(f'{first.count(x)} lessons begin with “{x}”. Begin them in different ways: a place, a year, something said, a thing in the hand')
    wise = [p.get('key') for p in L if re.match(r'(you’d think|you would think|you think|most (people|of us)|everybody (thinks|knows|says)|we (all )?think|people (think|say)|have you ever|imagine|picture|what if)\b', V.norm((p.get('turn') or [''])[0]), re.I)]
    if len(wise) > 1:
        out.append(f'{", ".join(wise)} open on “you think, but” or “imagine”. One of those a day is plenty: open on somebody doing something')
    hs = [str(b['h']).strip().lower() for p in L for b in blocks(p, 'h')]
    old = {str(b['h']).strip().lower() for q in D.past_days3(str(d.get('date')))[-7:] for p in D.posts_of(q) if is_lesson(p) for b in blocks(p, 'h')}
    for h in sorted({h for h in hs if hs.count(h) > 1 or h in old}):
        out.append(f'the heading “{h}” stands twice, today or this week. Head each part with a thing of its own story')
    ends = [V.norm(paras(p)[-1]) for p in L if paras(p)]
    so = [x for x in ends if re.match(r'(so|and so|the next time|next time|maybe|perhaps|in the end)\b', x, re.I)]
    if len(so) > 2:
        out.append(f'{len(so)} lessons end on “{so[0][:30]}…”. End on the scene, a doubt, something they did')
    f6 = {}
    for p in L:
        t = [w.lower() for w in V.words(all_words(p))]
        for r in {' '.join(t[i:i + 7]) for i in range(len(t) - 6)}:
            if r in f6 and f6[r] != p['key']:
                out.append(f'{f6[r]} and {p["key"]} both say “{r}”')
                break
            f6[r] = p['key']
    n = sum(len(V.words(all_words(p))) for p in L)
    if L and not DAY_WORDS[0] <= n <= DAY_WORDS[1]:
        out.append(f'the six lessons are {n} words together; about 2,500 to 4,500')
    show = [p.get('key') for p in L if blocks(p, 'fig') or blocks(p, 'pick') or blocks(p, 'photo')]
    kinds = [b.get('fig') for p in L for b in blocks(p, 'fig')]
    if len(show) < 3 or len(kinds) < 2:
        out.append(f'{len(show)} lessons have something to look at or to choose, with {len(kinds)} pictures drawn; at least three, with two pictures, where seeing it says it better')
    for k in set(kinds):
        if kinds.count(k) > 2:
            out.append(f'{kinds.count(k)} pictures of the kind {k}; 2 at most')
    site = {}
    for p in P:
        for h in {C.site_of(u) for _, u in p.get('s') or [] if isinstance(u, str)}:
            site.setdefault(h, []).append(p.get('key'))
    for h, k in site.items():
        if len(k) > SITE_MOST and not LIBRARY.search(h):
            out.append(f'{len(k)} posts of the day rest on {h}; {SITE_MOST} at most')
    # the short posts
    sub = [p.get('sub') for p in S]
    for p in S:
        if p.get('sub') not in (*TODAY, 'shayari', 'poem'):
            out.append(f'{p.get("key")} is a {p.get("sub")} post; after the thread come news, ai, sport, power and one poem or shayari. What a {p.get("sub")} post held is a lesson now')
    if sub.count('news') > 3 or any(sub.count(k) > 2 for k in ('ai', 'sport', 'power')):
        out.append('more than three news posts, or more than two of another kind')
    if 'news' not in sub:
        out.append('no news today? One or two things a friend would tell you about this morning')
    if sub.count('shayari') + sub.count('poem') != 1 or S and S[-1].get('sub') not in ('shayari', 'poem'):
        out.append('the day ends on one poem or one shayari, after everything else')
    seen = {}
    for p in P:
        sc = p.get('scene') if isinstance(p.get('scene'), dict) else {}
        for t in {sc.get('a'), sc.get('b')} - {None}:
            if t in seen and not t.startswith('person'):
                out.append(f'{seen[t]} and {p.get("key")} both show a {t}; find one of them another picture')
            seen.setdefault(t, p.get('key'))
    ways = [str(p['scene'].get('how')) for p in P if isinstance(p.get('scene'), dict) and p['scene'].get('how')]
    for w_ in set(ways) - {'still'}:
        if ways.count(w_) > 3:
            out.append(f'{ways.count(w_)} scenes open the same way ({w_}); 3 at most')
    allt = ' '.join(all_words(p) if is_lesson(p) else D.text_of(p) for p in P)
    for w_, m in (('quietly', 2), ('actually', 4), ('simply', 3), ('turns out', 3), ('secretly', 1), ('hidden', 4), ('truly', 2), ('whisper', 2), ('dance', 2), ('remarkabl', 1), ('fascinat', 1)):
        k = len(re.findall(rf'\b{w_}\w*', allt, re.I))
        if k > m:
            out.append(f'“{w_}” appears {k} times in the day (at most {m})')
    return out + poet_faults(d, S)


def poet_faults(d, S):
    """one poem a day: his poets by turns, at least every second day, and the others to writers who should be better known"""
    import day3 as D
    W = C.roster()['writers']
    ds = str(d.get('date'))
    got = [C.writer_of((p.get('verse') or {}).get('by'), W) for p in S if p.get('sub') in ('shayari', 'poem')]
    if not got or not got[0]:
        return []
    his, less, _ = D.poets(ds, W)
    his_, less_ = [x for q in his.values() for x in q[:D.HIS_TURN]], [x for q in less.values() for x in q[:D.HIS_TURN]]
    yest = [C.writer_of((p.get('verse') or {}).get('by'), W) for q in D.past_days3(ds)[-1:] for p in D.posts_of(q) if p.get('sub') in ('shayari', 'poem')]
    must = not any(x and x.get('his') for x in yest)
    ok = {x['id'] for x in his_ + ([] if must else less_)}
    return [] if got[0]['id'] in ok else [('today’s poem goes to a poet of his list who has waited longest: ' if must else 'the poem goes to one who has waited longest: ')
                                           + ', '.join(x['n'] for x in his_ + ([] if must else less_))]


def tell_day(d, live=False):
    import day3 as D
    P = [p for p in D.posts_of(d) if isinstance(p.get('tell'), dict) and isinstance(p['tell'].get('say'), list)]
    if not P:
        return []
    out, hi, n = [], 0, 0
    sec = [(D.talk_sec(' '.join(map(str, p['tell']['say']))), p.get('key')) for p in P]
    tot = sum(s for s, _ in sec)
    if tot > TELL_DAY[1] or not live and tot < TELL_DAY[0]:
        out.append('Seconds of each: ' + ', '.join(f'{k} {s:.0f}' for s, k in sec) + f'. Together {tot:.0f} seconds of talk; {TELL_DAY[0]} to {TELL_DAY[1]} for a day. '
                   + ('Shorten the ones that lose least' if tot > TELL_DAY[1] else 'Most of them stop too early'))
    for p in P:
        if p.get('voice') != 'overheard' and not p.get('verse'):
            h, n1, _ = C._brief_mix(' '.join(map(str, p['tell']['say'])))
            hi, n = hi + h, n + n1
    if n > 400 and not .33 <= hi / n <= .6 and not live:
        out.append(f'the talk is {round(100 * hi / n)}% Hindi over the day, verses apart; 40 to 50% is how people here speak (Hindi words in Devanagari)')
    return out


def mend(d):
    """after lessons were left out: no question hangs in the air. A lesson whose next one is gone loses its question, unless it is the last of the thread"""
    import day3 as D
    L = [p for p in D.posts_of(d) if is_lesson(p)]
    want = d['path'].pop('_next', {})
    for a, b in zip(L, L[1:]):
        if want.get(a['key']) != b['key']:
            a.pop('ask', None)
            b.pop('answer', None)
    return d


def links_of(d):
    import day3 as D
    L = [p for p in D.posts_of(d) if is_lesson(p)]
    return {a.get('key'): b.get('key') for a, b in zip(L, L[1:])}


def spare(used):
    """a whole thread made beforehand, for a morning whose own did not pass (lib/threads.json): {"path", "posts"} or None"""
    f = _f('lib/threads.json')
    for t in (json.load(open(f, encoding='utf-8'))['threads'] if os.path.exists(f) else []):
        if not {p['key'] for p in t['posts']} & used:
            return json.loads(json.dumps(t))
    return None


def live_faults(p, fetch):
    """the verses and the people's words, looked for on their pages (the page's head counts too: some print the translation only there)"""
    import day3 as D
    import html as H
    out, flat = [], lambda t: re.sub(r'[^a-z0-9\u0900-\u097F]+', '', H.unescape(str(t)).lower())
    for b in speeches(p):
        st, h = fetch(b['u'])
        if st == 'gone':
            out.append(f'the page of {b.get("at")} does not open: {b["u"]}')
        elif st == 'ok' and len(h) > 1500:
            t = flat(h)
            if flat(b['lit']) not in t and D._flat(b['lit']) not in D._raw(h):
                out.append(f'{b.get("at")}: lit is not on its page word for word: “{b["lit"][:110]}”')
            if D._deva(''.join(b['lines']))[:24] not in D._deva(h):
                out.append(f'{b.get("at")}: the verse is not on {b["u"]} in these letters')
    return out


def read_aloud(d):
    """the thread as its reader meets it, question and answer, printed after every check"""
    import day3 as D
    L, T = [p for p in D.posts_of(d) if is_lesson(p)], names()
    if not L:
        return
    w = waiting(str(d.get('date'))) if re.fullmatch(r'\d{4}-\d\d-\d\d', str(d.get('date'))) else None
    print('\nTHE THREAD, QUESTION AND ANSWER. Read it as somebody who really asked. Would this answer satisfy them, or does it only share a word with the question? A link you have to defend is forced: change the question or the lesson.')
    q = w['q'] if w else ''
    for p in L:
        print((f'  Q  {q}\n' if q else '') + f'  A  [{T.get(p.get("topic"), p.get("topic"))}] {p.get("top")}: {p.get("answer") or "(it opens the thread)"}')
        q = p.get('ask') or ''
    print(f'  Q  {q}  (waits until tomorrow)\n')


def brief(ds, ctx):
    """what today's writer needs for the lessons"""
    import day3 as D
    T = {t['id']: t for t in topics()['topics']}
    w = waiting(ds)
    if w:
        print(f'WAITING since {w["d"]}: “{w["q"]}”\n  Today’s first lesson answers it, with `answer`.' + (f' Yesterday’s writer had this in mind: {w["next"].get("idea")}. Page: {w["next"]["s"][0][1]}' if w['next'].get('s') else '') + '\n')
    else:
        print('No question is waiting: open the thread wherever you like.\n')
    miss, need, last = turns(ds)
    print(f'TOPICS. {need} of today’s six must be ones this week (from Sunday {week_of(ds)}) has not had, or one is left alone. Longest waiting first:')
    ideas = {}
    for e in ctx['past']:
        if e.get('tp') in T and (e.get('kind') in ('lesson', 'post') or str(e.get('d'))[:2] != '20'):
            ideas.setdefault(e['tp'], []).append(str(e.get('i') or e.get('t')))
    for t in miss:
        print(f'  {t}: {T[t]["n"]}. {T[t]["what"]}. Last {last.get(t, "never")}.' + (' Told: ' + '; '.join(dict.fromkeys(ideas.get(t, [])[-9:])) if ideas.get(t) else ''))
    had = [t for t in T if t not in miss]
    if had:
        print('  Had their turn this week, welcome again: ' + ', '.join(f'{t} ({T[t]["n"]})' for t in had))
    Y = [p for d in D.past_days3(ds)[-3:] for p in D.posts_of(d) if is_lesson(p)]
    if Y:
        print('\nTHE LAST THREADS, so today’s sound different. Voice, name, first words:')
        for p in Y:
            print(f'  {p.get("voice")}: {p.get("top")}. “{V.norm((p.get("turn") or [""])[0])[:70]}…”')
        hs = [str(b['h']) for p in Y for b in blocks(p, 'h')]
        print('  Headings they used: ' + '; '.join(hs))
