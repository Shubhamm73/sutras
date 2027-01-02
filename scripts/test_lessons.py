#!/usr/bin/env python3
"""The test of scripts/lessons.py: the gold thread passes whole, and each fault planted in it is found and named. Nothing here opens the network.

Usage: python3 scripts/test_lessons.py     (a few seconds; exit 1 when something slips through)"""
import copy, json, os, re, sys

import check_day as C
import day3 as D
import lessons as L

GOLD = json.load(open(os.path.join(C.ROOT, 'docs', 'gold-thread.json'), encoding='utf-8'))
W = C.roster()
CTX = {'past': [], 'keys': set(), 'W': W['writers'], 'no': W['no'], 'printed': {}, 'works': {}, 'authors': {}, 'photos': {}, 'promise': None, 'month': '', 'date': '2027-01-03', 'links': {}}
K = {p['key']: p for p in GOLD['posts']}
bad = n = 0


def ok(x, why):
    global bad, n
    n += 1
    if not x:
        bad += 1
        print('WRONG', why)


def faults(p):
    return D.kind_faults(p) + D.post_faults(p, CTX) + (D.tell_faults(p) if p.get('tell') else [])


def planted(key, change, words, why):
    """change a gold lesson; the checker must say `words`, and say nothing when nothing is changed"""
    p = copy.deepcopy(K[key])
    change(p)
    f = ' | '.join(faults(p))
    ok(re.search(words, f), f'{why} passes ({f[:200] or "no fault"})')


def body(p, kind):
    return next(x for x in p['body'] if isinstance(x, dict) and kind in x)


# ---------- the gold, whole ----------
for p in GOLD['posts']:
    ok(not faults(p), f'{p["key"]}: {faults(p)}')
day = {'fmt': 3, 'date': '2027-01-03', 'path': GOLD['path'], 'posts': GOLD['posts']}
miss = [x for x in D.day_faults(day) if not re.search(r'short posts|no news|one poem|path\.next|mkt|hello|bye|updated|seconds', x)]
ok(not miss, f'the gold thread as a day: {miss}')

A, T, S, M, Q = 'auction-nobody-can-win', 'ticket-already-paid', 'stags-who-shout', 'arjuna-would-like-to-leave', 'what-the-tree-takes-back'

# ---------- a god says only what the verse says ----------
planted(M, lambda p: body(p, 'lines').update(en='Do not fear the exam, my friend. Work hard at your office, believe in yourself and success will surely follow you everywhere.'), 'say more than the verse', 'a god who says what the verse does not')
planted(M, lambda p: body(p, 'lines').pop('lit'), 'lit is that page', 'a speech without the page’s own translation')
planted(M, lambda p: body(p, 'lines').pop('at'), 'no place|speaks with no', 'a speech that names no verse')
planted(M, lambda p: p['body'].insert(3, 'Krishna says that you should start your own company and never look back at all.'), 'Krishna', 'Sutra putting words in a god’s mouth')
planted(M, lambda p: p.update(voice='story'), 'overheard', 'a scripture told as a story')
# ---------- the question ----------
planted(T, lambda p: p.update(ask='What can game theory teach us about the art of letting go? Let’s find out tomorrow.'), 'announces|ask', 'a question that announces a topic')
planted(T, lambda p: p.update(ask='And that is the end of it.'), 'ask is the question', 'a lesson without a question')
planted(A, lambda p: p.update(answer='Auctions are found in every culture on earth, and always have been.'), 'answer is the sentence', 'an answer that is not in the lesson')
# ---------- the proof ----------
planted(T, lambda p: p.pop('origin'), 'origin is', 'a lesson that does not say where it comes from')
planted(T, lambda p: p['origin'].update(who='Researchers'), 'nobody', 'proof from “researchers”')
planted(T, lambda p: p['s'].__setitem__(0, ['A blog', 'https://www.simplypsychology.org/sunk-cost.html']), 'no proof', 'a school blog as proof')
planted(T, lambda p: p.update(read=[]), 'read says how much', 'a page nobody says they read')
planted(T, lambda p: p['body'].insert(4, 'In the end 87% of them came every single night.'), '87', 'a number that is on no page')
planted(A, lambda p: body(p, 'q').update(q='I invented this game to ruin parties for everybody.'), 'in no proof', 'a quote that is on no page')
# ---------- pictures and headings ----------
planted(T, lambda p: body(p, 'fig').update(rows=[['Full price', 9.1, 2.2], ['$7 off', 6.5, 4.4]]), 'stands in no proof', 'a picture with numbers of its own')
planted(T, lambda p: body(p, 'fig').update(cap='A chart showing the results of the study.'), 'only says that it is a picture', 'a caption that says what it is')
planted(M, lambda p: body(p, 'fig').update(rows=[['One', 1, 'cut'], ['Two', 1, 'cut']]), 'shows nothing', 'a picture that shows nothing')
planted(T, lambda p: body(p, 'h').update(h='Why it matters'), 'belongs to an article', 'a heading from an article')
# ---------- the voice ----------
planted(T, lambda p: p.update(top='The psychology of sunk costs: why we stay'), 'title of an article', 'a name like an article')
planted(S, lambda p: p['body'].__setitem__(0, 'Furthermore, acoustic signalling facilitates assessment of comparative resource-holding potential, thereby substantially minimising expenditure associated with physical escalation, consequently optimising reproductive fitness outcomes across repeated seasonal competitive interactions throughout mating aggregations.'), 'breath|report|word|machine', 'a paragraph from a paper')
# what the writer puts right, and the import lets through
def told(key, change, want, why):
    p = K[key]
    q = copy.deepcopy(p)
    change(q)
    f = ' | '.join(L.writer_faults(q))
    ok(want in f, f'the writer is not told of {why}: {f[:200]}')
    ok(not L.writer_faults(p), f'the writer is told of something in a gold lesson: {L.writer_faults(p)}')


told(M, lambda p: p['body'].insert(4, {'say': 'London shopkeeper, 1661', 't': 'This one is light.'}), 'you made up', 'a made-up voice beside real history')
told(M, lambda p: p['body'].insert(4, 'Some fans worried that the whole thing would be a flop from the start.'), 'what people thought', 'a crowd’s feelings that no page has')
told(M, lambda p: p['body'].insert(4, 'It was settled in 1016, long before anybody kept a proper book of such things.'), '1016', 'a year that is near one in proof')
told(M, lambda p: p['body'].insert(4, 'Then came Amron Elijah from Sicily, and with him Samhun of Tunis, and behind them Joseph of Fustat.'), 'none of the page’s words', 'people whom no page’s words carry')
told('arjuna-would-like-to-leave', lambda p: next(b for b in L.speeches(p))['lines'].append('तद्वा एतदक्शरं गार्ग्यदृष्टं'), 'mistyped', 'a mistyped verse')
ok('figure in it' in ' '.join(L.writer_faults({'key': 'x', 'sub': 'news', 'top': 'The duty fell to 71.1% this week.', 'turn': ['So.']})), 'a headline with a figure goes through')
ok(not L.writer_faults({'key': 'x', 'sub': 'news', 'top': 'The duty fell to 71.1% this week.', 'turn': ['So.']}, {'x'}), 'a kept post is asked for a new headline')
planted(Q, lambda p: p['scene'].update(a='person-sit'), 'draws a person', 'a drawn person')
planted(Q, lambda p: p['body'].insert(2, {'say': 'Somebody', 't': 'Wah!'}), 'friend’s voice only', 'a shout in a quiet lesson')
planted(A, lambda p: p.update(line='Whoever comes second also pays what they bid, and gets nothing.'), 'line repeats', 'a line that was said already')


# ---------- the day ----------
def daily(change, words, why):
    d = copy.deepcopy(day)
    change(d['posts'])
    f = ' | '.join(D.day_faults(d))
    ok(re.search(words, f), f'{why} passes')


daily(lambda P: [p.update(topic='psych') for p in P], 'share a topic', 'six lessons on one topic')
daily(lambda P: [p.update(voice='story') for p in P], 'at least three different', 'six lessons in one voice')
daily(lambda P: P[3].pop('answer'), 'has no answer', 'a question that the next lesson leaves alone')
daily(lambda P: [p.update(turn=['You walk into a shop.']) for p in P[:3]], 'begin with “you”', 'the same opening again and again')
daily(lambda P: [p.update(body=[x for x in p['body'] if not isinstance(x, dict) or not {'fig', 'pick'} & set(x)]) for p in P], 'to look at or to choose', 'a day with nothing to look at')
daily(lambda P: P.append({'key': 'x', 'sub': 'people', 'mood': 'light', 'top': 'x', 'turn': ['x'], 'line': 'x', 'idea': 'x'}), 'is a lesson now', 'an old kind of post after the thread')

# ---------- no topic is left alone ----------
TP = [t['id'] for t in L.topics()['topics']]
before = L.lessons_before
ran = []
L.lessons_before = lambda ds: [(d, t, {}) for d, t in ran if d < ds]
for i in range(3, 10):
    ds = f'2027-01-{i:02d}'
    wait_, need, _ = L.turns(ds)
    ok(need <= 6, f'{ds}: {need} due topics do not fit in six lessons')
    ran += [(ds, t) for t in wait_[:need]]          # a lazy writer, who never takes more than must be
ok({t for _, t in ran} == set(TP), 'a whole week leaves a topic alone: ' + ', '.join(sorted(set(TP) - {t for _, t in ran})))
ok(L.turns('2027-01-10')[1] == 5 and len(L.turns('2027-01-10')[0]) == len(TP), 'the next Sunday does not begin a new week')
ran = [('2027-01-09', 'psych')]
ok(L.turns('2027-01-10')[0][-1] == 'psych', 'the topic of yesterday is not the last in turn')
L.lessons_before = before
js = open(os.path.join(C.ROOT, 'src', 'js', '40-explore.js'), encoding='utf-8').read()
ok(set(TP) <= set(re.findall(r"'(\w+)'", js[js.index('const TOPICS='):js.index('const CORNER=')])), 'a topic of lib/topics.json is not in Explore')

# ---------- a lesson left out in the morning ----------
d = copy.deepcopy(day)
d['path']['_next'] = L.links_of(d)
d['posts'].pop(2)
L.mend(d)
P = d['posts']
ok('ask' not in P[1] and 'answer' not in P[2] and P[0].get('ask') and P[3].get('answer') and P[-1].get('ask') and '_next' not in d['path'], 'a question hangs in the air where a lesson was left out')
SP = os.path.join(C.ROOT, 'lib', 'threads.json')
if os.path.exists(SP):
    TH = json.load(open(SP, encoding='utf-8'))['threads']
    for t in TH:
        ok(len(t['posts']) == L.LESSONS, f'the spare thread “{t["path"]["name"]}” has {len(t["posts"])} lessons')
        for p in t['posts']:
            f = [x for x in D.kind_faults(p) + D.post_faults(p, CTX) + D.tell_faults(p)]
            ok(not f, f'spare {p["key"]}: {f}')
    ok(L.spare(set()) and not L.spare({p['key'] for t in TH for p in t['posts']}), 'a spare thread is told twice')

# ---------- the second reader: a kind one is found out, a real one is heard ----------
import tempfile, reader
reader.OUT = tempfile.mkdtemp()
TWO = copy.deepcopy(T['threads'][0]) if (T := json.load(open(os.path.join(C.ROOT, 'lib', 'threads.json'), encoding='utf-8'))) else {}
TWO.update(date='2099-01-01', posts=TWO['posts'][:3])
weak_, strong_, last_ = (p['key'] for p in TWO['posts'])


def read_by(d, kind=False, sleepy=(), **kw):
    """an answer as a reader gives it: our dull ones last, and `sleepy` before them; a kind reader likes everything"""
    reader.ask(d, False, 1)
    k = json.load(open(os.path.join(reader.OUT, 'key.json')))
    G = {x: t for _, mine, _ in reader.groups(d, False) for x, t in mine.items()}
    Z = {y['k']: y['t'] for v in reader.known().values() if isinstance(v, dict) for g in v.values() for y in g}
    low = lambda v: v[1] == 'dull' or v[2] in sleepy
    first = lambda t: next(s for s in re.split(r'(?<=[.?!])\s+|\n+', reader.plain(t)) if len(s) > 12)
    P = {a: {'stop': first(G.get(v[2]) or Z[v[2]]), 'new': 'nothing' if low(v) and not kind else 'Somebody did a thing in 1958', 'lunch': 'nothing' if low(v) and not kind else 'Listen to this',
             'anywhere': kw.get('say', {}).get(v[2], []), 'blur': [], 'finish': 'no' if low(v) and not kind else 'yes'} for a, v in k['key'].items()}
    order = sorted(P, key=lambda a: (low(k['key'][a]), k['key'][a][1] != 'good', a))
    return k, {'pieces': P, 'order': order if not kind else order[::-1], 'out': []}


d2 = copy.deepcopy(TWO)
ok(any('nobody but the writer' in x for x in reader.reader_faults(d2)), 'a day that nobody has read goes through')
k, a = read_by(d2, kind=True)
ok(reader.hear(d2, a, k, 0)[0] is None and 'reader' not in d2, 'a reader who likes our dull pieces is believed')
k, a = read_by(d2)
a['pieces'].pop(next(iter(a['pieces'])))
ok(reader.hear(d2, a, k, 0)[0] is None, 'an answer with a piece left out is believed')
wise = reader.plain(TWO['posts'][1]['line'])
k, a = read_by(d2, sleepy=[weak_], say={strong_: [wise]})
said = reader.hear(d2, a, k, 0)[0]
ok(said and any(x.startswith(weak_ + ': DULL') for x in said) and not any(x.startswith(strong_ + ': DULL') for x in said), f'the dull piece of a day is not named, or a good one is: {said}')
f = ' | '.join(reader.reader_faults(d2))
ok(f'{weak_}: the second reader found it dull' in f and f'{strong_}: the second reader stopped at' in f, f'what the reader said can stay as it was: {f[:300]}')
d2['posts'][1]['line'] = 'Something else stands here now, and it has a name.'
ok(f'{strong_}: the second reader stopped at' not in ' | '.join(reader.reader_faults(d2)), 'a mended line is still held against it')
ok(reader.unread(d2) == [weak_], f'a piece with one new line has to be read again, or the dull one need not be: {reader.unread(d2)}')
ok(reader.let_go(d2) == (0, 0), 'a lesson may go missing after one reading')
k, a = read_by(d2, sleepy=[weak_])
reader.hear(d2, a, k, 0)
d2['posts'] = [p for p in d2['posts'] if p['key'] != weak_]
ok(reader.let_go(d2) == (1, 0), f'what two readings found dull cannot go out: {reader.let_go(d2)}')
ok(all(len(v['dull']) >= 2 and v['good'] for v in reader.known().values() if isinstance(v, dict)), 'there are too few known pieces to test a reader with')
ok(reader.parse('Here it is:\n```json\n{"pieces": {"A": {}}, "order": []}\n```') and not reader.parse('All good!'), 'an answer with words around it is not found')

# ---------- the rules can be read in one sitting ----------
words = sum(len(open(os.path.join(C.ROOT, f), encoding='utf-8').read().split()) for f in ('DAILY-EDITION.md', 'docs/GOLD.md', 'docs/FORMAT.md', 'docs/SCENES.md'))
ok(words < 8000, f'the writer has to read {words} words; 8,000 is the most')
print(f'{n} things tried. ' + ('ALL GOOD' if not bad else f'{bad} WRONG'))
sys.exit(1 if bad else 0)
