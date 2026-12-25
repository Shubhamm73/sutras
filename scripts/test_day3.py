#!/usr/bin/env python3
"""Proves the format 3 checker on real writing: every gold post passes, the stiff cards of 20 to 24 December are caught, and
broken posts are refused for the right reason. Run it after any change to scripts/day3.py, scripts/voice.py or docs/gold.json:
  python3 scripts/test_day3.py
"""
import copy, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_day as C
import day3 as D
import voice as V

bad = 0


def ok(cond, what):
    global bad
    if not cond:
        bad += 1
        print('  WRONG ' + what)


G = json.load(open(os.path.join(C.ROOT, 'docs', 'gold.json'), encoding='utf-8'))['posts']
W = C.roster()
# a world where nothing ran before, so only the writing is judged
CTX = {'past': [], 'keys': {'chinakuri-mine-toll'}, 'W': W['writers'], 'no': W['no'], 'printed': {}, 'works': {}, 'authors': {}, 'photos': {}, 'promise': None, 'month': ''}

# 1. the gold posts pass, one by one and as a day's writing
for p in G:
    f = D.post_faults(p, CTX)
    ok(not f, f'gold post {p["key"]} is refused: {f[:2]}')
fl = [p['key'] for p in G if V.flips(' '.join(p['turn'] + [p['line']]))]
ok(len(fl) <= D.FLIPS, f'gold posts turn the same way too often: {fl}')
print(f'gold: {len(G)} posts judged, {len(fl)} use the “it isn’t, it’s” turn')

# 2. the old voice is caught
n = caught = 0
missed = []
for f in sorted(glob.glob(os.path.join(C.DATA, 'day-2026-12-2[0-4].json'))):
    d = json.load(open(f, encoding='utf-8'))
    if d.get('fmt') != 2:
        continue
    for s in ('news', 'markets', 'lessons', 'timeless'):
        for c in d.get(s) or []:
            p = {'top': c.get('hook') or c.get('t'), 'turn': [c.get('b', '').replace('*', '')], 'line': c.get('take') or c.get('see') or '', 'sub': 'x',
                 'mood': 'grim' if c.get('tone') == 'grim' else 'light'}
            n += 1
            if V.face_faults(p):
                caught += 1
            else:
                missed.append(c['key'])
if n:
    ok(caught >= .93 * n, f'only {caught} of {n} old cards are caught; slipped through: {missed}')
    print(f'old cards of 20 to 24 December: {caught} of {n} caught')

# 3. the lines that made him stop
for t in ('Clashing thoughts itch so sharply that minds bend excuses instead of habits.', 'Mixed shipping claims rattle oil prices until ship tracks settle facts.',
          'Machines map meaning as directions, turning word analogies into simple space jumps.', 'Fixed monthly investing scoops double units on dips, lowering average unit cost.',
          'One lying machine splits small groups in half, stopping agreement cold.', 'Self-deceit blunts your inner truth gauge long before outsiders notice anything wrong.',
          'Crushing pressure unlocks air nitrogen, turning sky gas into modern crop harvests.', 'Steep taxes erase mutual trades that neither buyer, seller, nor state ever keeps.',
          'Switching off random neurons during practice stops giant AI nets from memorizing.', 'Warm Pacific currents off Peru shift clouds and weaken distant monsoon rains.'):
    p = copy.deepcopy(G[0])
    p['line'] = t
    ok(V.face_faults(p), f'the old line passes as a sutra: {t}')

# 4. broken posts are refused for the right reason
def broken(why, change, src=0):
    p = copy.deepcopy(G[src])
    change(p)
    f = ' | '.join(D.post_faults(p, CTX))
    ok(why in f, f'expected “{why}”, got: {f[:160] or "PASS"}')


gh = next(i for i, p in enumerate(G) if p['key'] == 'ghalib-neend-kyun')
nw = next(i for i, p in enumerate(G) if p['key'] == 'un-woman-two-months')
gr = next(i for i, p in enumerate(G) if p['mood'] == 'grim')
broken('proof is missing', lambda p: p.pop('proof'))
broken('is in no proof', lambda p: p['turn'].append('It cost them ₹48,300, and they paid.'))
broken('two different sites', lambda p: p.update(s=p['s'][:1], proof=[[1, x[1]] for x in p['proof']]), nw)
broken('straight quotes', lambda p: p.update(top='You said "tired" to him.'))
broken('from the textbook', lambda p: p.update(turn=['It’s called the sunk cost fallacy, and you do it because you hate to lose what you paid.', 'So you stay in the film, and you eat the popcorn, and you’re angry at it.']))
broken('hides who found it', lambda p: p['more'].append('And studies show that this is how most of us do it, all the time, with everything we own.'))
broken('machine says', lambda p: p.update(line='Here’s the thing about an excuse: it is for you.'))
broken('nobody is in it', lambda p: p.update(top='The gym was empty on Monday.', turn=['It was the rain, and then it was the traffic, and then the lift broke, so the evening went by with the lights on and the fan running.'], line='The machines had a quiet night.'))
broken('before 1929', lambda p: p['verse'].update(year=1975), gh)
broken('not on the roster', lambda p: p['verse'].update(by='Anonymous Uncle'), gh)
broken('at most one question', lambda p: p['more'].append({'q': 'Who did it?', 'a': 'Nobody has said who did it, and the police are still asking.'}), gr)
broken('its mood is calm', lambda p: p.update(mood='light'), gr)
broken('a dash', lambda p: p.update(line='The excuse is for you — not for them.'))
broken('digits', lambda p: p.update(say=[p['say'][0], p['say'][1] + ' That was 6 o’clock.']))
broken('the app has no', lambda p: p['scene'].update(a='unicorn'))
at = lambda k: next(i for i, p in enumerate(G) if p['key'] == k)
sl, sa, wo, bk, sy, pm = at('gita-go-to-bed'), at('yaksha-strangest-thing'), at('crows-remember'), at('ivan-ilyich-gerasim'), at('be-the-change-poster'), at('rahim-the-knot')
broken('has do: one small thing', lambda p: p.pop('do'), sl)
broken('not a resolution', lambda p: p.update(do='Always be more disciplined with your sleep.'), sl)
broken('do belongs to', lambda p: p.update(do='Drink one glass of water now.'))
broken('letter by letter', lambda p: p['verse'].update(lines=['natyashnatas tu yogo'], roman=[]), sl)
broken('and at (the place', lambda p: p['verse'].pop('at'), sl)
broken('names work', lambda p: p.pop('at'), sa)
broken('names its corner', lambda p: p.pop('corner'), wo)
broken('and shelf', lambda p: p.update(shelf='wisdom'), bk)
broken('in curly quotes', lambda p: p.update(top='There’s a line on the school wall, beside a drawing of Gandhi, and you know it by heart.'), sy)
broken('goes under poem', lambda p: p.update(sub='shayari'), pm)
broken('the verse is spoken', lambda p: p.update(say=['रात के एक बज गए हैं, और आप अभी तक जाग रहे हैं।', 'न बहुत खाना, न भूखे रहना, न बहुत सोना, न रात भर जागना, गीता बस इतना कहती है, और कुछ नहीं।']), sl)

# 5. a day of 15 shown and 20 made, put in order from the gold posts
pick, n = [], {s: 0 for s in D.SUBS}
for p in G:
    if n[p['sub']] < D.SHOWN[p['sub']]:
        pick.append(p)
        n[p['sub']] += 1
pick = D.arrange(pick)
ok(len(pick) == D.HEAD, f'the gold posts make {len(pick)} of {D.HEAD}')
ok(not D.order_faults(pick), 'a day put in order still has faults: ' + '; '.join(D.order_faults(pick))[:300])
import random
for k in range(200):   # whatever order a writer hands in, and whichever posts fall out, the import can put it right
    q = pick + [p for p in G if p not in pick][:5]
    random.Random(k).shuffle(q)
    f = [x for x in D.order_faults(D.arrange(q)) if 'side by side' in x or 'old words' in x or 'missing' in x]
    ok(not f, f'shuffle {k}: {f[:2]}')
ok(any('missing: ' in x for x in D.order_faults([p for p in pick if p['sub'] != 'shloka'])), 'a day without a shloka passes')
i = [k for k, p in enumerate(pick) if p['sub'] in D.OLD_WORDS]
jam = [pick[k] for k in i] + [p for k, p in enumerate(pick) if k not in i]
ok(any('old words' in x for x in D.order_faults(jam)), 'four old words in a row pass')
# 6. what Gemini's first morning taught (25 Dec 2026)
copied = json.loads(json.dumps(G[0]))
own = 'your flight landed early because the airline planned for it to be late'
copied['proof'].append([1, own])
copied['line'] = own.capitalize() + '.'
ok(any('own sentence' in x for x in D.borrowed_faults(copied)), 'a line lifted from its source passes')
copied['line'] = f'“{own.capitalize()},” she said.'
ok(not D.borrowed_faults(copied), 'a quoted sentence is refused')
two = json.loads(json.dumps(pick))
two[0]['top'] = 'The teacher puts the chalk down and asks, “Any doubts?” Sixty people suddenly find their notebooks very interesting.'
two[0]['scene'], two[1]['scene'] = {'how': 'under', 'a': 'cup', 'b': 'flame'}, {'how': 'opens', 'a': 'flame', 'b': 'birds'}
whole = lambda P: D.day_faults({'date': '2026-12-26', 'posts': P})
ok(any('small phone' in x for x in D.day_faults({'date': '2026-12-26', 'posts': two})), 'a first opening too long for a small phone passes')
ok(any('both show a flame' in x for x in whole(two)), 'the same picture twice in a day passes')
poets = json.loads(json.dumps(pick))
for p, who in zip([p for p in poets if p['sub'] in ('shayari', 'poem')], ('Rumi', 'William Shakespeare')):
    p['verse']['by'] = who
ok(any('both poets are famous' in x for x in whole(poets)), 'a day with two famous poets and nobody else passes')
print('broken posts: 26 tried')
for s, want in (('It isn’t a price. It’s a bet.', 1), ('The price didn’t go up. The biscuit went down.', 1), ('Men don’t run out of love. They run out of reasons.', 1), ('It was not a loan but a gift.', 1),
                ('He wasn’t late, he was scared.', 1), ('You didn’t fight. The cricket stopped.', 0), ('They could all say yes to her, because it was only for a while.', 0), ('She doesn’t call. She waits for you to.', 1)):
    ok(bool(V.flips(s)) == bool(want), f'flip or not: {s}')
# 6. the market table: one figure that can't be confirmed never holds back the others
import tempfile
import import_day as I
from datetime import datetime
row = lambda l, v, d, **k: {'l': l, 'v': v, 'ch': '−0.95%', 'd': d, 's': ['https://a.example.com/x', 'https://b.example.org/y'], **k}
FIVE = [row('Sensex', '82,179.20', '2026-12-24'), row('Nifty 50', '25,280.40', '2026-12-24'), row('USD/INR', '₹93.00', '2026-12-24'), row('Gold', '$3,602.60', '2026-12-24'), row('Brent', '$90.65', '2026-12-24')]
AT = datetime(2026, 12, 25, 6, 0, tzinfo=D.IST)
mf = lambda rows, at=AT, day='2026-12-25': D.mkt_faults({'rows': rows}, day, at)
ok(mf(FIVE) == {}, f'a good table fails: {mf(FIVE)}')
ok(mf([]) == {} and mf([FIVE[0], FIVE[4]]) == {}, 'a table with rows missing fails')
ok('' in mf(FIVE[::-1]) and '' in D.mkt_faults({'when': 'Close'}, '2026-12-25', AT), 'a table out of order passes')
ok(set(mf(FIVE, datetime(2026, 12, 24, 17, 0, tzinfo=D.IST), '2026-12-24')) == {'Gold', 'Brent'}, 'a price from a market still open passes')
ok(set(mf(FIVE, datetime(2026, 12, 24, 11, 0, tzinfo=D.IST), '2026-12-24')) == set(D.MKT), 'a morning price in Mumbai passes as a close')
ok(set(mf([{**FIVE[0], 's': FIVE[0]['s'][:1]}, {**FIVE[1], 'v': 'about 25,000'}, {**FIVE[2], 'd': '2026-12-12'}, {**FIVE[3], 'ch': 'up'}, FIVE[4]])) == set(D.MKT[:4]), 'a bad row passes, or takes a good one with it')
old, I.DATA = I.DATA, tempfile.mkdtemp()
json.dump({'date': '2026-12-24', 'mkt': {'rows': [{**r, 'd': '2026-12-23', 'v': r['v'][:-1] + '7'} for r in FIVE]}}, open(I.DATA + '/day-2026-12-24.json', 'w'))
def filled(m):
    d = {'date': '2026-12-25', **({} if m is None else {'mkt': {'rows': m}})}
    I.fill_mkt(d, AT)
    ok([r['l'] for r in d['mkt']['rows']] == list(D.MKT) and D.mkt_faults(d['mkt'], '2026-12-25', AT) == {}, 'the filled table is not whole')
    return [r['l'] for r in d['mkt']['rows'] if r.get('kept')]
ok(filled(FIVE) == [], 'a good table keeps an old row')
ok(filled(FIVE[:3] + FIVE[4:]) == ['Gold'], 'one row missing')
ok(filled([FIVE[0], {**FIVE[1], 's': []}, FIVE[4]]) == ['Nifty 50', 'USD/INR', 'Gold'], 'several missing')
ok(filled([]) == filled(None) == list(D.MKT), 'all missing')
ok(filled([{**FIVE[0], 'd': '2026-12-22'}] + FIVE[1:]) == ['Sensex'], 'an older close takes the place of a newer one')
os.remove(I.DATA + '/day-2026-12-24.json')
I.DATA = old
# 7. whichever posts fall out in the morning, a day whose own faults were none is published as long as 14 are left
import contextlib, io
was, whole, lost = D.faults, pick + [p for p in G if p not in pick], []
day = {'fmt': 3, 'date': '2026-12-25', 'updated': '2026-12-25T07:00:00+05:30', 'hello': 'सुप्रभात, आज की बातें शुरू करते हैं।', 'bye': 'बस, आज के लिए इतना ही, कल मिलते हैं।', 'mkt': {'rows': []}}
clean = D.day_faults
D.day_faults = lambda d, live=False: [x for x in clean(d, live) if d.get('posts') is not whole]   # the file as handed in had none
for k in range(80):
    out = set(random.Random(k).sample([p['key'] for p in whole], len(whole) - 14 if k % 2 else 3))
    D.faults = lambda d, *a, **b: ({x: ['a source is gone'] for x in out}, [])
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            got = I.clean3({**day, 'posts': whole}, False)
        ok(len(got['posts']) == len(whole) - len(out), f'morning {k}: posts went missing')
    except SystemExit:
        lost.append(k)
D.faults, D.day_faults = was, clean
ok(not lost, f'{len(lost)} of 80 mornings refused because of what was left out')
# 8. fine is not enough: the weakest posts of the day are written again, and the writer's own record of it is checked
fresh = [{**p, 'key': 'new-' + p['key']} for p in pick]
rows = lambda x: [[p['key'], f'a thing about {p["key"]} that nobody had told me', f'one more thing in {p["key"]} after the turn'] for p in x]
base = {'date': '2026-12-26', 'posts': fresh, 'cut': [['a dull post', 'nobody was in it']] * 3, 'read': rows(fresh),
        'raised': [[p['key'], f'The old last line of number {i} said the turn over again.', f'number {i} only said it twice'] for i, p in enumerate(fresh[:5])]}
ok(D.bar_faults(base) == [], f'an honest second read fails: {D.bar_faults(base)[:2]}')
for why, ch in (('0 of 5 count', {'raised': []}), ('4 of 5 count', {'raised': base['raised'][:4]}), ('nearly the same', {'raised': [[p['key'], p['line'].replace('.', ','), f'number {i} was too plain'] for i, p in enumerate(fresh[:5])]}),
                ('says nothing', {'raised': [[k, a, 'weak'] for k, a, _ in base['raised']]}), ('read is', {'read': rows(fresh)[1:]}), ('read is', {'read': [[k, a, next(p['line'] for p in fresh if p['key'] == k)] for k, a, _ in rows(fresh)]}),
                ('cut is missing', {'cut': []}), ('from the reserve', {'posts': pick})):
    ok(any(why in x for x in D.bar_faults({**base, **ch})), f'step 7 skipped and nobody said so: {why}')
ok(not any('raised' in x or 'read is' in x for x in D.day_faults({'date': '2026-12-26', 'posts': pick}, live=True)), 'a hard second read holds back a morning')
# 9. a day is paid for once. No key, no network: only the gate in front of them
import make_briefing as M
said = copy.deepcopy(next(p for p in G if p['key'] == 'sachin-no-cover-drive'))
ok(D.voice_names(said) == [], f'a true name is refused: {D.voice_names(said)}')
said['say'] = ['सब लोग Sachin को देखने आए थे।', 'उस दिन Kapil Dev ने कमाल किया।']
ok(any('Kapil' in x for x in D.voice_names(said)), 'the voice says a name the post does not have')
tmp = tempfile.mkdtemp()
keep = (M.DATA, M.OUT, M.LEDGER, I.DATA, D.faults, M.script_faults)
M.DATA, M.OUT, M.LEDGER, I.DATA = tmp, tmp + '/audio', tmp + '/audio/paid.json', tmp
os.makedirs(M.OUT)
D.faults = lambda *a, **b: ({}, [])
M.script_faults = lambda d: []
ds, one = '2026-12-26', {'fmt': 3, 'date': '2026-12-26', 'hello': 'सुप्रभात।', 'bye': 'बस इतना ही।', 'posts': pick}
def put(**m):
    json.dump({**one, 'made': {'bar': 'passed', 'text': D.script_hash(one), **m}}, open(f'{tmp}/day-{ds}.json', 'w'))
def run(n):
    os.environ['GITHUB_RUN_ID'] = str(n)
def held(why, again=''):
    x = M.held(ds, again)
    ok(any(why in y for y in x) if why else x == [], f'the gate says {x or "yes"}, expected {why or "yes"}')
was_run = os.environ.get('GITHUB_RUN_ID')
run(1)
held('no day file')
put(bar=['raised is missing']); held('second read not whole')
put(text='another'); held('not the ones that passed')
json.dump({**one, 'made': {'rules': '3.3'}}, open(f'{tmp}/day-{ds}.json', 'w')); held('before a recording needed its checks')
put()
D.faults = lambda *a, **b: ({'x': ['a proof is missing']}, []); held('a proof is missing'); D.faults = lambda *a, **b: ({}, [])
M.script_faults = lambda d: ['the voice says “Kapil”']; held('Kapil'); M.script_faults = lambda d: []
held('')
quiet = contextlib.redirect_stdout(io.StringIO())
real, paid = M.render, []
M.render = lambda *a, **b: paid.append(1) or (_ for _ in ()).throw(RuntimeError('no money in a test'))
def record():
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            return M.main([ds])
        except RuntimeError:
            return 0
record(); ok(not paid, 'a run that nobody wrote down reaches the voice')
ok(M.claim(ds) == [] and M.paid_runs(ds) == 1, 'the first run is not written down')
record(); ok(len(paid) == 1, 'a run that is written down does not record')
ok(M.claim(ds) != [], 'the same run pays twice')
held('recorded already')                      # the same run, started again
run(2); held('recorded already'); held('recorded already', '2026-12-25'); record()
ok(len(paid) == 1, 'a second run reaches the voice without the word')
held('', ds); ok(M.claim(ds, ds) == [], 'the word does not open it'); held('this very run', ds)
run(3); ok(M.claim(ds, ds) == [], 'a third is refused'); run(4); held('no further one', ds)
os.remove(M.LEDGER); json.dump({}, open(f'{M.OUT}/brief-{ds}.json', 'w')); held('recorded already')   # the list is lost, the recording is there
# a correction keeps the recording, without the parts whose words changed
P = M.script(one)
parts = [{'ch': 'hello', 'say': P[0]['say']}] + [{'ch': 'post', 'to': p['key'], 'say': ' '.join(M.plain(x) for x in p['say'])} for p in pick] + [{'ch': 'bye', 'say': 'बस इतना ही।'}]
json.dump({'parts': parts}, open(f'{M.OUT}/brief-{ds}.json', 'w'))
new = copy.deepcopy(one)
new['posts'][2]['say'][1] += ' और एक बात।'
with contextlib.redirect_stdout(io.StringIO()):
    I.keep_recording(one, ds); a = len(json.load(open(f'{M.OUT}/brief-{ds}.json'))['parts'])
    I.keep_recording(new, ds); b = [p.get('to') for p in json.load(open(f'{M.OUT}/brief-{ds}.json'))['parts']]
ok(a == len(parts) and len(b) == a - 1 and pick[2]['key'] not in b, 'a correction loses the recording, or keeps a part that no longer fits')
M.render = real
M.DATA, M.OUT, M.LEDGER, I.DATA, D.faults, M.script_faults = keep
os.environ.pop('GITHUB_RUN_ID') if was_run is None else os.environ.update(GITHUB_RUN_ID=was_run)
y = open(os.path.join(C.ROOT, '.github', 'workflows', 'briefing.yml'), encoding='utf-8').read()
ok('push:' not in y.split('permissions:')[0], 'a push can start the recording')
ok(y.index('--claim') < y.index('GEMINI_API_KEY: ${{ secrets') and y.count('GEMINI_API_KEY: ${{ secrets') == 2, 'the key is in reach before the run is written down')
print('second read and recording: the gate holds')
print('ALL GOOD' if not bad else f'{bad} WRONG')
sys.exit(1 if bad else 0)
