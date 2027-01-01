#!/usr/bin/env python3
"""Proves the format 3 checker on real writing: every gold post passes, the stiff cards of 20 to 24 December are caught, and
broken posts are refused for the right reason. Run it after any change to scripts/day3.py, scripts/voice.py or docs/gold.json:
  python3 scripts/test_day3.py
"""
import re, copy, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_day as C
import day3 as D
import voice as V

bad = 0


def ok(cond, what):
    global bad
    if not cond:
        bad += 1
        print('  WRONG ' + what[:420])


ALL_G = json.load(open(os.path.join(C.ROOT, 'docs', 'gold.json'), encoding='utf-8'))['posts']
G = [p for p in ALL_G if p.get('say')]   # the posts of 24 December 2026; the later ones, made with second turns, are judged at the end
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
print('broken posts: 24 tried')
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
for x in ('2026-12-25', '2026-12-26', '2026-12-27'):   # Christmas, and a weekend
    ok(set(mf([{**r, 'd': x} for r in FIVE], datetime(2026, 12, 28, 6, 0, tzinfo=D.IST), '2026-12-28')) == set(D.MKT), f'a close from {x}, when all were shut, passes')
ok(set(mf([{**r, 'd': '2027-01-01'} for r in FIVE], datetime(2027, 1, 2, 6, 0, tzinfo=D.IST), '2027-01-02')) == {'Gold', 'Brent'}, 'New Year: Mumbai is open, New York and London are shut')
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
D.day_faults = lambda d, live=False: [x for x in clean(d, live) if len(d.get('posts')) != len(whole)]   # the file as handed in had none
for k in range(80):
    out = set(random.Random(k).sample([p['key'] for p in whole], len(whole) - 14 if k % 2 else 3))
    D.faults = lambda d, *a, **b: ({x: ['a source is gone'] for x in out}, [])
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            got = I.clean3({**day, 'posts': whole}, False)
        ok(len(got['posts']) == min(20, len(whole) - len(out)), f'morning {k}: posts went missing')
    except SystemExit:
        lost.append(k)
D.faults, D.day_faults = was, clean
ok(not lost, f'{len(lost)} of 80 mornings refused because of what was left out')
# 8. the writer chooses before it writes; the file carries no claims about itself
fresh = [{**p, 'key': 'new-' + p['key']} for p in pick]
ok(D.bar_faults({'posts': fresh}) == [], 'a day without the old claims is held back')
ok(any('from the reserve' in x for x in D.bar_faults({'posts': pick})), 'the reserve can be emptied in a morning')
# 9. the telling: what is said aloud is true, sayable and in the right tone, and its faults cost the story its sound, never the post its place
import make_briefing as M
import make_talk as T
def told(p):
    """a plain telling for a gold post, out of the forty words it once had"""
    import re
    v, a = p.get('verse') or {}, [re.sub(r'(?<=[a-z]) साल', ' years', x.replace('a blank gets', 'और blank gets').replace('paid extra', 'already extra').replace('give that to', 'hand it to')) for x in p['say']]
    sans = p['sub'] in ('shloka', 'shastra') and v
    tone = 'sad' if p['mood'] == 'grim' else 'verse' if sans else 'poem' if p['sub'] in ('shayari', 'poem') else 'news'
    if sans:
        for x in v['lines']:
            a = [y.replace(x, ' ').replace(x.rstrip('।॥ '), ' ') for y in a]
        a = [y for y in a if len(y.split()) > 2]
        a = [a[0], ' '.join(v['lines']), *a[1:], 'और बस, यही बात आज अपने साथ रख लीजिए, और शाम को एक बार फिर से याद कर लीजिए।']
    elif D.talk_sec(' '.join(a)) < 14:
        a.append('और बस, यही बात आज अपने साथ रख लीजिए, और शाम को एक बार फिर से याद कर लीजिए।')
    return {'tone': tone, 'turn': 1, 'say': a}
for p in G:
    f = D.tell_faults({**p, 'tell': told(p)})
    ok(not f, f'a telling of {p["key"]} is refused: {f[:2]}')
def bad_tell(why, change, key='sachin-no-cover-drive'):
    p = copy.deepcopy(next(q for q in G if q['key'] == key))
    p['tell'] = told(p)
    change(p['tell'], p)
    f = ' | '.join(D.tell_faults(p))
    ok(why in f, f'a telling: expected “{why}”, got: {f[:200] or "PASS"}')
    ok(not D.post_faults(p, CTX), f'a fault of the telling ({why}) costs the post its place')
more = lambda x: (lambda t, p: t['say'].append(x))
bad_tell('as they are spoken', more('That was in 2004.'))
bad_tell('is not how anyone says it', more('और ऐसा fifteen साल तक चलता रहा।'))
bad_tell('stage direction', more('और फिर, long pause, वो रुक गया।'))
bad_tell('the voice says “Kapil”', more('उस दिन Kapil Dev भी वहीं थे।'))
bad_tell('the number 785', more('और यह seven hundred eighty-five दिन तक चला।'))
bad_tell('does not fit a post whose mood', lambda t, p: (p.update(mood='calm'), t.update(tone='play')))
bad_tell('tell.tone is sad here', lambda t, p: t.update(tone='news'), next(p['key'] for p in G if p['mood'] == 'grim'))
bad_tell('paragraph of its own', lambda t, p: t.update(say=[t['say'][0] + ' ' + t['say'][1], *t['say'][2:]], turn=1), 'gita-go-to-bed')
bad_tell('reads the page aloud', lambda t, p: t['say'].append(p['turn'][0]))
bad_tell('tell.proof is empty', lambda t, p: t['say'].extend(['और उस दिन वो बहुत देर तक खेलते रहे, और किसी को समझ नहीं आया कि आज उनका सबसे सुंदर shot कहां गया, और वो बस मुस्कुराते रहे।'] * 4))
bad_tell('tell is missing', lambda t, p: p.pop('tell'))
for t, want in (('eighteen forty-one', [1841]), ('eighty thousand two hundred and forty-four', [80244]), ('two thousand and four', [2004]), ('one lakh twenty thousand', [120000]), ('one or two', [1, 2]), ('fifteen hundred rupees', [1500])):
    ok(D.said_numbers(t) == want, f'{t} is read as {D.said_numbers(t)}')
# after a sad story nobody meets a joke: the file's order, whatever order the import makes, and the order the app makes for each reader
sadly = [{**p, 'mood': 'grim' if i == 6 else 'light' if i in (7, 8, 12) else 'calm'} for i, p in enumerate(pick)]
ok(any('from a funeral to a joke' in x for x in D.order_faults(sadly)) and any('only one post before it' in x for x in D.order_faults([*sadly[:7], sadly[9], *sadly[8:9], *sadly[10:]])), 'a joke right after a sad post passes')
for k in range(100):
    q = sadly[:]
    random.Random(k).shuffle(q)
    ok(not [x for x in D.order_faults(D.arrange(q)) if 'sad story' in x], f'shuffle {k}: the import puts a light post after a sad one')
import shutil, subprocess
if shutil.which('node'):
    r = subprocess.run(['node', 'scripts/test_order.mjs'], cwd=C.ROOT, capture_output=True, text=True)
    ok(r.returncode == 0, 'the app’s own order: ' + r.stdout[-300:] + r.stderr[-300:])
    print('the order listeners get: ' + r.stdout.strip().split('\n')[-1])

# 9b. the keys. A made-up Google: no network, no key, no money. Which key is asked, for what, and how often
import base64, contextlib, io, urllib.error, time as clock
import numpy
tmp = tempfile.mkdtemp()
keep = (M.DATA, M.OUT, M.LEDGER, I.DATA, D.faults, T.RAW, T.ask, clock.sleep, T.flac)
M.DATA, M.OUT, M.LEDGER, I.DATA, T.RAW = tmp, tmp + '/audio', tmp + '/audio/paid.json', tmp, tmp + '/raw'
os.makedirs(M.OUT)
D.faults = lambda *a, **b: ({}, [])
ds, one = '2026-12-26', {'fmt': 3, 'date': '2026-12-26', 'hello': 'सुप्रभात।', 'bye': 'बस इतना ही।', 'posts': [{**copy.deepcopy(p), 'tell': told(p)} for p in pick]}
def put(**m):
    json.dump({**one, 'made': {'bar': 'passed', 'text': D.script_hash(one), **m}}, open(f'{tmp}/day-{ds}.json', 'w'))
def held(why, again=''):
    x = M.held(ds, again)
    ok(any(why in y for y in x) if why else x == [], f'the gate says {x or "yes"}, expected {why or "yes"}')
was_run = os.environ.get('GITHUB_RUN_ID')
held('no day file'); put(); held('no telling')
T.write_talk(one); held('')
put(bar=['hello is missing']); held('hello is missing')
put(text='another'); held('not the ones that passed'); put()
T.write_talk({**one, 'posts': one['posts'][:9]}); held('only 9 stories'); T.write_talk(one)
os.environ['GITHUB_EVENT_NAME'] = 'workflow_run'; held('is not today' if ds != str(datetime.now(D.IST).date()) else ''); os.environ.pop('GITHUB_EVENT_NAME')
json.dump({}, open(f'{M.OUT}/brief-{ds}.json', 'w')); held('recorded already'); held('recorded already', '2026-12-25'); held('', ds); os.remove(f'{M.OUT}/brief-{ds}.json')
T.flac = lambda pcm, out, sr=24000: open(out, 'wb').write(pcm)
asked, naps = [], []
clock.sleep = naps.append
def refuse(code, msg, details=()):
    return urllib.error.HTTPError('https://x', code, msg, {}, io.BytesIO(json.dumps({'error': {'message': msg, 'details': list(details)}}).encode()))
DAILY = refuse(429, 'You exceeded your current quota', [{'violations': [{'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}])
def google(answers, tier='flex'):
    """answers: what Google says to one call after another; the last one is repeated"""
    asked.clear(); naps.clear()
    left = list(answers)
    def ask(url, body, key, timeout=0):
        a = left.pop(0) if len(left) > 1 else left[0]
        asked.append((key, body.get('service_tier', ''), [p['text'] for p in body['contents'][0]['parts']]))
        if callable(a):
            a = a()
        if isinstance(a, Exception):
            raise a
        sec = 1.1 * sum(M.likely_sec(p['text']) for p in body['contents'][0]['parts'])
        return {'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'inlineData': {'data': base64.b64encode(b'\1\0' * int(24000 * sec)).decode()}}]}}], 'usageMetadata': {'serviceTier': tier if body.get('service_tier') else 'standard'}}, {}
    T.ask = ask
daily = lambda: refuse(429, 'You exceeded your current quota', [{'violations': [{'quotaId': 'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}])
minute = lambda: refuse(429, 'Resource has been exhausted', [{'violations': [{'quotaId': 'GenerateContentInputTokensPerModelPerMinute-FreeTier'}]}])
busy, badkey, wrong = (lambda: refuse(503, 'high demand')), (lambda: refuse(400, 'API key not valid. Please pass a valid API key.')), (lambda: refuse(400, 'Flex is not supported for this model'))
def morning_of(answers, paid_answers=(True,), run='1', fresh=True, tier='flex'):
    """one run of the workflow, up to the readings: (why the free key stopped, was the paid key let in, stories still missing)"""
    if fresh:
        shutil.rmtree(T.RAW, ignore_errors=True)
        if os.path.exists(M.LEDGER):
            os.remove(M.LEDGER)
    os.environ.update(GITHUB_RUN_ID=run, GEMINI_API_KEY='free')
    calls, paid_in = [], False
    with contextlib.redirect_stdout(io.StringIO()):
        google(answers); stop = T.read(ds) or 'none'; calls += asked
        with contextlib.redirect_stdout(io.StringIO()) as said:   # the workflow's own question, not a copy of it
            os.environ['STOP'] = stop; T.main([ds, '--left'])
        if "'pay': 'yes'" in said.getvalue():
            os.environ['GEMINI_API_KEY'] = 'paid'
            google(paid_answers, tier)
            T.read(ds, True); ok(not asked, 'the paid key is asked before anything is written down')
            paid_in = T.claim(ds) == 0
            T.read(ds, True); calls += asked
    os.environ.pop('GEMINI_API_KEY')
    return stop, paid_in, len(T.missing(ds)), calls
n_us = len(T.units(T.talk(ds)))
real_groups, T.READ_SEC = T.READ_SEC, 70   # several readings, as on a real morning
side_by_side, T.AT_ONCE = T.AT_ONCE, 1        # one after the other, so that the order of the answers means something
stop, paid_in, left, calls = morning_of([True])
ok((stop, paid_in, left) == ('none', False, 0) and {c[0] for c in calls} == {'free'} and len(calls) > 2, f'a good morning: {stop, paid_in, left, len(calls)}')
n_calls = len(calls)
ok(morning_of([True], fresh=False)[3] == [], 'a later run reads again what is there')
stop, paid_in, left, calls = morning_of([minute, busy, minute, True])
ok((stop, paid_in, left) == ('none', False, 0) and {c[0] for c in calls} == {'free'}, 'a busy free key is not waited for')
os.environ['SUTRAS_WAIT'] = '0'   # still failing at the end of the waiting: the paid key reads what is missing, and only that
stop, paid_in, left, calls = morning_of([True, busy]); ok((stop, paid_in, left) == ('busy', True, 0) and sum(len(c[2]) for c in calls if c[0] == 'paid') < sum(len(u['parts']) for u in T.units(T.talk(ds))), f'a morning busy to the end: {stop, paid_in, left}')
stop, paid_in, left, calls = morning_of([lambda: TimeoutError('The read operation timed out')]); ok(paid_in and left == 0, 'a free key that never answers')
T.tally(M.OUT, {ds: {}, '2027-01-02': {}}); ok(f'| 2026-12 | 1 | 0 | 1 (26) | {n_us} |' in open(M.OUT + '/KEYS.md').read() and '| 2027-01 | 1 | 1 | 0 | 0 | ₹0 |' in open(M.OUT + '/KEYS.md').read(), 'the month is counted wrong: ' + open(M.OUT + '/KEYS.md').read())
os.environ.pop('SUTRAS_WAIT')
stop, paid_in, left, calls = morning_of([True, daily])
paid_calls = [c for c in calls if c[0] == 'paid']
ok((stop, paid_in, left) == ('spent', True, 0) and all(c[1] == 'flex' for c in paid_calls) and paid_calls, 'when the free day is used up, the rest is not read at half price')
free_text, paid_text = ({t for c in calls if c[0] == k for t in c[2]} for k in ('free', 'paid'))
ok(len(M.ledger()[ds]) == 1 and M.ledger()[ds][0]['tier'] == 'flex' and 0 < M.ledger()[ds][0]['rupees'] <= T.MAX_RUPEES, f'the list says {M.ledger()}')
ok(sum(len(c[2]) for c in calls[:1] + paid_calls) == sum(len(u['parts']) for u in T.units(T.talk(ds))), 'a story is read by both keys, or by neither')
stop, paid_in, left, calls = morning_of([badkey]); ok(paid_in and left == 0 and sum(c[0] == 'free' for c in calls) == 1, 'a dead free key is asked again and again')
stop, paid_in, left, calls = morning_of([wrong]); ok(not paid_in and stop == 'wrong', 'a request Google calls wrong goes to the paid key')
for what in ((wrong,), (lambda: TimeoutError('The read operation timed out'),)):   # the paid key fails: it is never asked for the same story again, in this run or a later one
    stop, paid_in, left, calls = morning_of([daily], what)
    ok(paid_in and left == n_us and not morning_of([daily], (True,), run='2', fresh=False)[1], 'a story is paid for twice')
    ok(morning_of([True], run='3', fresh=False)[2] == 0, 'the free key may not finish what the paid key could not')
stop, paid_in, left, calls = morning_of([daily], (True,), tier='standard')
ok(sum(c[0] == 'paid' for c in calls) == 1, 'the paid key goes on after an answer that was not half price')
rich, T.MAX_RUPEES = T.MAX_RUPEES, 2
stop, paid_in, left, calls = morning_of([daily]); ok(paid_in and left > 0 and M.ledger()[ds][0]['rupees'] <= 2, 'the limit for a day is passed')
T.MAX_RUPEES = rich
ok(D.TELL_DAY[1] * .8 * T.RUPEES <= T.MAX_RUPEES, 'the first fifteen of a long day cost more than his limit')
us_ = [{'key': k, 'id': k, 'says': ['एक दो ' * 100]} for k in ['hello', *map(str, range(20)), 'bye']]
real_missing, T.missing = T.missing, lambda ds: us_
real_sec, T.sec = T.sec, lambda us: sum(5 if u['key'] in ('hello', 'bye') else 65 for u in us)
# a whole day of twenty long stories: hello, bye and the first fifteen, then spares, never more than the limit
os.path.exists(M.LEDGER) and os.remove(M.LEDGER)
can_, rs_ = T.payable(ds); T.missing, T.sec = real_missing, real_sec
ok([u['key'] for u in can_[:17]] == ['hello', 'bye', *map(str, range(15))] and rs_ <= T.MAX_RUPEES and len(can_) < 22, f'the paid key reads {[u["key"] for u in can_]} for ₹{rs_}')
T.AT_ONCE = side_by_side
stop, paid_in, left, calls = morning_of([True]); ok((stop, left, len(calls)) == ('none', 0, n_calls), 'side by side a reading is asked for twice, or not at all')
stop, paid_in, left, calls = morning_of([daily]); ok(left == 0 and sum(c[0] == 'free' for c in calls) <= T.AT_ONCE, 'side by side a used-up key is asked again and again')
T.READ_SEC = real_groups
ok(all(T.request([u], True)['service_tier'] == 'flex' and 'service_tier' not in T.request([u]) for u in T.units(T.talk(ds))[:2]), 'the paid key can be asked at full price')
ok(any(s == T.RECITE and D._deva(t) == D._deva(' '.join(next(p for p in pick if p['sub'] == 'shloka')['verse']['lines'])) for u in T.units(T.talk(ds)) for s, t in u['parts']), 'the shloka is not recited from the post’s own letters')
print('the keys: thirteen kinds of morning tried')
# 9c. what the voice did with it: an added sentence goes, a stage direction between two stories goes, a story with a hole in it is found
us = [{'key': 'a', 'tone': 'news', 'turn': 1, 'verse': 0, 'says': ['बस में बहुत भीड़ थी, और conductor चिल्ला रहा था।', 'Then the driver stopped the bus and bought everyone tea.'], 'id': 'a', 'parts': []},
      {'key': 'b', 'tone': 'news', 'turn': 1, 'verse': 0, 'says': ['सुबह से बारिश हो रही थी, और छत टपक रही थी।', 'So my grandmother put a steel plate under it and called it music.'], 'id': 'b', 'parts': []}]
def voice(*bits):
    """a made-up reading: each bit is a list of words the listener hears, with silence between the bits"""
    t, W, pcm = .0, [], b''
    for b in bits:
        for w in b.split():
            W.append([round(t, 2), round(t + .3, 2), w]); t += .3
            pcm += (numpy.sin(numpy.arange(7200) * .06) * 8000).astype('<i2').tobytes()
        t += .6
        pcm += bytes(2 * 14400)
    return pcm[:-2 * 14400], W
A, B1, C1, D1 = us[0]['says'] + us[1]['says']
J = T.judge(*[voice(A, B1, C1, D1)[0], us, voice(A, B1, C1, D1)[1]])
ok(not J['a']['why'] and not J['b']['why'] and not J['a']['cut'] and J['a']['t'] and abs(J['b']['a'] - J['a']['z'] - .6) < .1, f'a whole reading is doubted: {J}')
p_, W_ = voice(A, B1, 'लॉन्ग पॉज', C1, D1); J2 = T.judge(p_, us, W_)
ok(abs(J2['a']['z'] - J['a']['z']) < .1 and abs(J2['b']['a'] - J['b']['a'] - 1.2) < .15 and not J2['b']['why'], f'a stage direction read aloud stays: {J2}')
p_, W_ = voice(A, B1, C1, 'उन्होंने कई कविताएं अपनी डायरी में लिखीं और सुनाईं', D1); J3 = T.judge(p_, us, W_)
ok(len(J3['b']['cut']) == 1 and not J3['b']['why'] and 3.1 < J3['b']['cut'][0][1] - J3['b']['cut'][0][0] < 4, f'an added sentence stays: {J3["b"]}')
p_, W_ = voice(A, 'Then', C1, D1); ok(T.judge(p_, us, W_)['a']['why'], 'a story with a hole in it passes')
M.DATA, M.OUT, M.LEDGER, I.DATA, D.faults, T.RAW, T.ask, clock.sleep, T.flac = keep
print('the ear: added words go, holes are found')
M.DATA, M.OUT, M.LEDGER, I.DATA = tmp, tmp + '/audio', tmp + '/audio/paid.json', tmp
shutil.rmtree(tmp + '/audio'); os.makedirs(tmp + '/audio')
# a correction keeps the recording, without the stories whose posts changed
json.dump({'src': 'talk', 'parts': [{'ch': 'hello', 'say': 'x'}] + [{'ch': 'post', 'to': p['key'], 'say': 'told another way', 'of': D.face_mark(p)} for p in pick]}, open(f'{M.OUT}/brief-{ds}.json', 'w'))
face = copy.deepcopy(one)
face['posts'][1]['line'] += ' And so on.'
with contextlib.redirect_stdout(io.StringIO()):
    I.keep_recording(one, ds); a = len(json.load(open(f'{M.OUT}/brief-{ds}.json'))['parts'])
    I.keep_recording(face, ds); b = [p.get('to') for p in json.load(open(f'{M.OUT}/brief-{ds}.json'))['parts']]
ok(a == len(pick) + 1 and len(b) == a - 1 and pick[1]['key'] not in b, 'a told recording loses a story whose post stands, or keeps one whose post changed')
# 9c2. two real readings, followed sound by sound. On 27 December 2026 a story began with the last words of the one before it; on the 29th the first lines of two
# stories went out at the end of the stories before them, and the stories that opened in English were told by an American
fx = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'voice-2026-12.json')))['readings']
real_pauses = M.pauses
def told_day(d, put=None, at=0, lost=(), U=None):
    """a reading as it was, with `put` = (from, to), a bit of the same reading, said once more at second `at`; `lost`: seconds in which the listener wrote nonsense"""
    x, d_ = fx[d], 0
    ph = [[float(a), b] for a, b in (y.split(':', 1) for y in x['ph'].split(' '))]
    P = [tuple(p) for p in x['pauses']]
    if lost:
        ph = [[t, 'k' if lost[0] < t < lost[1] and re.search('[a-zðθʃʒɹɾʈɖŋɲɳ]', y) and not re.match('[aeiou]', y) else y] for t, y in ph]
    if put:
        clip, d_ = [[t - put[0] + at + .35, y] for t, y in ph if put[0] <= t < put[1]], put[1] - put[0] + .7
        ph = [y for y in ph if y[0] < at] + clip + [[t + d_, y] for t, y in ph if t >= at]
        P = [p for p in P if p[1] <= at] + [(p[0], at + .35) for p in P if p[0] < at < p[1]] + [(at + d_ - .35, p[1] + d_) for p in P if p[0] < at < p[1]] + [(a + d_, b + d_) for a, b in P if a >= at]
    M.pauses = lambda *a: (P, x['first'], x['last'] + d_)
    with contextlib.redirect_stdout(io.StringIO()):
        U = U or x['units']
        return T.judge(b'', U, T.follow(U, ph)), d_
edges = {'2026-12-27': {'can-opener-chisel-hammer': (124.24, 188.08), 'gita-2-14-titikshasva': (188.92, 280.92)},
         '2026-12-29': {'motor-vehicles-bill-2026': (0, 69.11), 'lonar-lake-mars-microbe': (69.65, 123.27), 'nine-banks-cyber-incidents': (217.99, 280.73), 'tagore-cabuliwallah-handprint': (281.35, 349.91)}}
for d_ in edges:
    J_, _ = told_day(d_)
    ok(all(abs(J_[k]['a'] - a) < .06 and abs(J_[k]['z'] - z) < .06 for k, (a, z) in edges[d_].items()), f'{d_}: a story is cut in the wrong place: {[(k, J_[k].get("a"), J_[k].get("z")) for k in edges[d_]]}')
    ok(not any(o['cut'] or o['why'] for o in J_.values()) and min(o['same'] for o in J_.values()) > .95, f'{d_}: a whole reading is doubted: {[(k, o["cut"], o["why"], o["same"]) for k, o in J_.items() if o["cut"] or o["why"]]}')
    who_ = {k: numpy.array(v) for k, v in fx[d_]['who'].items()}
    win_ = [[a, b, c, who_[k], hz] for a, b, c, k, hz in fx[d_]['win']]
    odd_ = {u['key'] for u in fx[d_]['units'] if T.manner(J_[u['key']], u['tone'], win_)}
    ok(odd_ == ({'motor-vehicles-bill-2026', 'nine-banks-cyber-incidents'} if d_.endswith('29') else set()), f'{d_}: another voice or accent is heard in {odd_ or "none"}')
o_ = told_day('2026-12-27')[0]['can-opener-chisel-hammer']
ok('another voice' in T.manner(dict(o_), 'story', [[a, b, c, -who_['tagore-cabuliwallah-handprint'], hz] for a, b, c, k, hz in fx['2026-12-27']['win']]), 'another speaker passes')
ow_ = fx['2026-12-27']['win']; at_ = [i for i, x in enumerate(ow_) if o_['a'] - .7 <= x[0] and x[0] + 3.3 <= o_['z'] + .7]
ok('first sentence' in T.manner(dict(o_), 'story', [[a, .3 if i in at_[:3] else b, c, numpy.array(fx['2026-12-27']['who'][k]), hz] for i, (a, b, c, k, hz) in enumerate(ow_)]), 'an opening in another accent passes')
# the second listener: two answers leave a story out, one asks for it again, none changes nothing
said_ = []
T.ask, ask_ = lambda *a, **k: ({'candidates': [{'content': {'parts': [{'text': said_.pop(0)}]}}]}, {}), T.ask
os.environ['GEMINI_API_KEY'], key_ = 'x', os.environ.get('GEMINI_API_KEY')
for say_, want_ in ((['a, 10, x'], 'ok'), (['**b**, 9, x', '(b), 10'], 'foreign'), (['b, 7', '(a), 9'], 'perhaps')):
    said_[:] = say_
    ok(T.foreigner(b'', T.time.time() + 60) == want_, f'the second listener said {say_}, which is not {want_}')
ok(T.foreigner(b'', T.time.time()) == '', 'no answer must change nothing')
T.ask = ask_
if key_ is None: del os.environ['GEMINI_API_KEY']
deep_ = dict(o_); ok(T.manner(deep_, 'story', [[a, b, c, who_['tagore-cabuliwallah-handprint'], 120] for a, b, c, k, hz in fx['2026-12-27']['win']]) == '' and 'lower' in deep_['wish'], 'a much deeper voice is not asked for again')
g_ = 'gita-2-14-titikshasva'
for clip in ((185.9, 187.4), (75.3, 78)):   # the end of the story before; a few words of another
    for at, where in ((188.5, 'before'), (193.27, 'inside'), (205.96, 'after')):
        J_, more = told_day('2026-12-27', clip, at)
        o_ = J_[g_]
        ok(not o_['why'] and (o_['a'] > at + more - .4 if where == 'before' else any(p < at + .36 and r > at + more - .36 and r - p < more + 1.2 for p, r in o_['cut'])), f'words added {where} the verse stay: {o_.get("a")}, {o_["cut"]} {o_["why"]}')
for lost_ in ((189, 193), (193.5, 196), (202.4, 206)):   # a line of the verse the listener made nonsense of is never cut away
    o_ = told_day('2026-12-27', lost=lost_)[0][g_]
    ok(not o_['cut'], f'a line of the verse is cut: {o_["cut"]}')
import random, types
rnd, found = random.Random(3), [0, 0, 0, 0]
for n_ in range(40):   # a sentence the script hasn't got is cut out or the story is doubted; a sentence that was never said is missed
    d_ = rnd.choice(list(fx)); U_ = copy.deepcopy(fx[d_]['units']); u_ = rnd.choice([u for u in U_ if len(u['says']) > 1])
    q_ = rnd.choice([q for q in range(len(u_['says'])) if q != u_['verse'] - 1]); S_ = re.split(r'(?<=[।.?!॥])\s+', u_['says'][q_])
    if n_ % 2 and len(S_) > 1:
        x_ = S_.pop(rnd.randrange(len(S_))); u_['says'][q_] = ' '.join(S_); J_, _ = told_day(d_, U=U_)
        if len(x_.split()) > 5:
            found[1] += 1; g0 = any(o.get('added') or o['why'] for o in J_.values()); found[0] += g0; g0 or found.append((u_['key'], x_))
    elif not n_ % 2:
        x_ = rnd.choice([y for u in fx['2026-12-29' if d_.endswith('27') else '2026-12-27']['units'] for p in u['says'] for y in re.split(r'(?<=[।.?!॥])\s+', p) if len(y.split()) > 7])
        S_.insert(rnd.randrange(len(S_) + 1), x_); u_['says'][q_] = ' '.join(S_); J_, _ = told_day(d_, U=U_)
        found[3] += 1; found[2] += bool(J_[u_['key']]['why'])
ok(found[0] >= found[1] - 1 and found[2] >= found[3] - 1 and found[1] > 9, f'added sentences found: {found[0]} of {found[1]}; missing ones: {found[2]} of {found[3]}; not found: {found[4:]}')
M.pauses = real_pauses
# an English opening goes to the voice in Hindi letters; the rest goes as it is written
eng = [('x', 'Think about what happens on a weeknight in Zyxwov. Two cuts in, and you cry. <short pause> पर प्याज़ को क्या पता। Really, it is chemistry.')]
hin = [('x', 'सुबह की चाय, and then the phone rings. <short pause> Nobody picks it up at all today.'), ('y', 'Monday को छुट्टी थी।')]
out_ = T.spoken(eng)[0][1]
ok(out_.startswith('थिंक अबाउट व्हाट हैपन्स ऑन अ वीकनाइट इन Zyxwov. टू कट्स') and out_.endswith('<short pause> पर प्याज़ को क्या पता। Really, it is chemistry.') and T.spoken(hin) == hin, f'the opening goes to the voice as “{out_}”')
ok(not re.search('[A-Za-z]{2}', T.spoken(hin, True)[0][1].replace('<short pause>', '')), 'a story that is read again keeps its English letters')
print('the voice: an American, another speaker, added and missing sentences are found, a good reading passes whole')
# 9c3. a story that fails is asked for again with the free key, twice in a run at the most, and one that still fails is left out
real_j, real_r, calls_ = T.judged, T.read, []
T.judged = lambda ds: ({'k': (None, None, {'why': 'the accent turned foreign'})}, [{'key': 'k', 'id': 'k'}])
T.read = lambda ds, only=None, tag='': (calls_.append(tag), T.keep({'name': f'f{tag}1', 'has': [], 'run': T.run_id()}), open(f'{T.RAW}/raw-f{tag}1.flac', 'wb').close())
T.RAW = tmp + '/mend'; os.makedirs(T.RAW)
with contextlib.redirect_stdout(io.StringIO()):
    for _ in range(4):
        T.mend(ds)
ok(calls_ == ['again0', 'again1'], f'a bad story is asked for {len(calls_)} times')
T.judged, T.read = real_j, real_r
# 9d. eight machines hear a share each, and together they heard what one would have
real_p, real_u, real_l, T.pieces, T.unflac = T.pieces, T.unflac, T.listen, lambda pcm: [(i, i + 1) for i in range(23)], lambda f, sr=24000: b'\0\0' * sr * 24
heard = []
def stub(todo):
    for name, a, z, f in todo:
        heard.append(f); json.dump({'ph': [[a, name]], 'win': [[a, .5, 'indian', [1], 180]]}, open(f, 'w'))
def fresh_raw():
    shutil.rmtree(T.RAW, ignore_errors=True); os.makedirs(T.RAW)
    for n in ('fa', 'fb'):
        open(f'{T.RAW}/raw-{n}.flac', 'wb').close(); T.keep({'name': n, 'has': []})
T.RAW, T.listen = tmp + '/raw', stub
with contextlib.redirect_stdout(io.StringIO()):
    fresh_raw(); T.hear(ds); alone = {n: (r['ph'], r['win']) for n, r in T.kept().items()}
    fresh_raw(); heard.clear()
    for k in range(8):
        T.hear(ds, (k, 8))
    n_shared = len(heard); T.hear(ds); shared = {n: (r['ph'], r['win']) for n, r in T.kept().items()}
    fresh_raw()
    for k in (0, 1, 2, 4, 5, 6, 7):   # one machine never came back
        T.hear(ds, (k, 8))
    heard.clear(); T.hear(ds); hole = {n: (r['ph'], r['win']) for n, r in T.kept().items()}
ok(alone == shared == hole and n_shared == 46 and len(alone['fa'][0]) == 23 and 0 < len(heard) < 9, f'the shares do not add up: {n_shared, len(heard)}')
T.pieces, T.unflac, T.listen = real_p, real_u, real_l
# 9e. the day waits for its voice, never for long, and nothing in the waiting can keep it from the reader
import together as W2
clk = [0.0]
W2.time = types.SimpleNamespace(time=lambda: clk[0], sleep=lambda x: clk.__setitem__(0, clk[0] + x))
def boom(*a): raise OSError('no answer')
def waits(ready=None, ends=None, begins=1, starts=lambda ds: None, held=()):
    """ready, ends, begins: the minute the recording is on main, the run ends, the run shows itself"""
    clk[0] = 0.0
    now = lambda: clk[0] / 60
    W2.start = starts
    W2.there = lambda ds: ready is not None and now() >= ready
    W2.run_of = lambda since: None if begins is None or now() < begins else ('completed', 'failure') if ends is not None and now() >= ends else ('in_progress', None)
    return W2.wait(ds, list(held)), now()
x, m = waits(ready=11, ends=12); ok('with its recording' in x and 11 <= m < 11.5, f'an ordinary morning: {x, m}')
x, m = waits(); ok('joins the day' in x and W2.LIMIT <= m < W2.LIMIT + .5, f'Google is busy: {x, m}')
x, m = waits(ends=3); ok('brought none' in x and m < 3.5, f'the limit is used up and the paid key brought nothing, or the recording failed: {x, m}')
x, m = waits(begins=None); ok('never started' in x and m < W2.START + .5, f'the briefing never starts: {x, m}')
x, m = waits(held=['the day did not pass whole']); ok('without waiting' in x and m == 0, f'a day that gets no recording waits: {x, m}')
W2.there = boom
def later_gone(ds): W2.there = boom
x, m = waits(starts=later_gone); ok('does not answer' in x and m < 3, f'GitHub is away: {x, m}')
was_held, M.held = M.held, boom
with contextlib.redirect_stdout(io.StringIO()):
    ok(W2.main([ds]) == 0, 'a slip in the waiting stops the day')
M.held = was_held
print('the day and its voice: seven kinds of waiting tried')
# 10. what tomorrow's path was tried with on 25 December: a whole morning in a folder of its own. Only the voice and the terms are left out
real_run, subprocess.run = subprocess.run, lambda *a, **b: None
home, C_DATA = tempfile.mkdtemp(), C.DATA
TOLD = [p for p in G if p['key'] in {q['key'] for q in pick}]
was_shelf, was_wait, was_ctx = D.shelf, D.waiting_corners, D.context
D.shelf = lambda: []
morning = {'fmt': 3, 'date': ds, 'updated': '2026-12-26T06:40:00+05:30', 'hello': 'सुप्रभात, आज की बातें शुरू करते हैं।', 'bye': 'बस, आज के लिए इतना ही, कल मिलते हैं।', 'mkt': {'rows': []},
           'posts': [{**copy.deepcopy(p), 'tell': told(p)} for p in pick]}
def fresh_home():
    shutil.rmtree(home)
    os.makedirs(home + '/audio')
    for f, x in (('index.json', {'days': []}), ('history-2026-12.json', {'month': '2026-12', 'entries': []})):
        json.dump(x, open(f'{home}/{f}', 'w'))
    C.DATA = I.DATA = M.DATA = home
    M.OUT, M.LEDGER = home + '/audio', home + '/audio/paid.json'
def send(d, *how):
    json.dump(d, open(tmp + '/in.json', 'w'))
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            I.main([tmp + '/in.json', '--today', ds, *how])
            return json.load(open(f'{home}/day-{ds}.json'))
        except SystemExit:
            return None
def try_one(why, change, posts=len(pick), waits=False):
    fresh_home()
    d = copy.deepcopy(morning)
    change(d)
    x = send(d)
    if not x:
        return ok(False, f'{why}: the whole morning is refused')
    ok(len(x['posts']) == posts, f'{why}: {len(x["posts"])} posts live, expected {posts}')
    ok(bool(M.held(ds)) == waits, f'{why}: the recording {"goes ahead" if waits else "is held back"}: {M.held(ds)[:2]}')
    by, day = D.faults(x, live=True, published=True)
    ok(not by and not day, f'{why}: what went live turns the daily checks red: {by or day}')
P0 = lambda d, i=4: d['posts'][i]
ph = {'u': 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/X.jpg/960px-X.jpg', 'w': 960, 'h': 640, 'by': 'A. Person', 'lic': 'GODL-India', 'pg': 'https://commons.wikimedia.org/wiki/File:X.jpg', 'alt': 'a ground in the evening, seen from the road'}
n = len(pick)
fresh_home()
# a correction of a published day changes the post it corrects and nothing else: not the order, not what the day was made with, not an older recording's words
_o = {'date': ds, 'made': {'rules': '3.4', 'bar': 'passed', 'checks': ['x']}, 'mkt': {'rows': []}}
_d = {'fmt': 3, 'date': ds, 'updated': '2026-12-26T06:40:00+05:30', 'posts': [{**copy.deepcopy(p), 'say': ['old words']} for p in reversed(pick)]}
with contextlib.redirect_stdout(io.StringIO()):
    _n = I.clean3(copy.deepcopy(_d), False, _o)
ok([p['key'] for p in _n['posts']] == [p['key'] for p in _d['posts']] and all(p.get('say') for p in _n['posts']) and _n['made']['rules'] == '3.4' and 'untold' not in _n['made'], 'a correction moves the posts, or takes the older recording apart')
try_one('a whole day', lambda d: None)
try_one('a photo that may not be used', lambda d: P0(d).update(ph=ph))
try_one('a scene the app has not got', lambda d: P0(d)['scene'].update(a='unicorn'))
try_one('no scene', lambda d: P0(d).pop('scene'))
for f, x in (('notes', 'mine'), ('updated', '2026-12-26T01:10:00Z'), ('updated', None), ('tomorrow', {'t': 'x' * 140, 'idea': 'y'}), ('tomorrow', 'later')):
    try_one(f'the day field {f} is wrong', lambda d: d.update({f: x}))
for f, x in (('turn', 'one text'), ('more', [[1]]), ('after', {'a': 1}), ('verse', 5), ('line', None)):
    try_one(f'a post whose {f} is {x!r}', lambda d: P0(d).update({f: x}), n - 1)
try_one('a key that is a list', lambda d: P0(d, 6).update(key=['x']), n - 1)
try_one('the same post twice', lambda d: d['posts'].append({**copy.deepcopy(P0(d)), 'key': 'told-again'}))
try_one('the old claims are still in the file', lambda d: d.update(cut=[['a', 'b']], read=[], raised='x', dropped='nothing in it for anybody'))
try_one('hello with a digit', lambda d: d.update(hello='सुप्रभात, आज 26 तारीख की बातें शुरू करते हैं।'), waits=True)
def wordy(d):
    for p in d['posts'][:6]:
        p['more'][0] = 'Actually, ' + p['more'][0] if isinstance(p['more'][0], str) else p['more'][0]
try_one('“actually” six times', wordy, waits=True)
# the day that waits gets its recording from a second push, once, and never a second one
os.environ['GITHUB_RUN_ID'] = '100'
ok(I.way(ds, True, False) == 'finish' and I.way(ds, False, False) == 'done', 'a day that was never recorded can’t be put right')
ok(send({**copy.deepcopy(morning), 'hello': 'सुप्रभात, आज 26 तारीख है और हम शुरू करते हैं।'}, '--finish') is None, 'a second push that is no better replaces the live day')
swapped = copy.deepcopy(morning)
swapped['posts'][4]['key'] = 'another-post'
ok(send(swapped, '--finish') is not None and M.held(ds) == [], f'the second push is whole, and still no recording: {M.held(ds)[:2]}')
ok([e['k'] for e in json.load(open(home + '/history-told.json'))['entries']] == [pick[4]['key']], 'a post that was live this morning is forgotten')
ok(any(e['k'] == pick[4]['key'] for e in D.past('2026-12-27')), 'a post that was live and then changed can be told again')
# a telling that fails costs only its own sound; without enough of them the day waits, live, until a second push
try_one('one telling with a digit', lambda d: P0(d)['tell']['say'].append('यह 26 तारीख थी।'))
ok(pick[4]['key'] not in {p['key'] for p in T.talk(ds)['posts']} and len(T.talk(ds)['posts']) == n - 1, 'a telling with a fault is read aloud')
ok(not any('tell' in p or 'say' in p for p in json.load(open(f'{home}/day-{ds}.json'))['posts']), 'every phone fetches the telling')
try_one('no telling at all, as before 27 December', lambda d: [p.pop('tell') for p in d['posts']], waits=True)
ok(send(morning, '--finish') is not None and M.held(ds) == [], f'the second push has its telling, and still no recording: {M.held(ds)[:2]}')
json.dump({}, open(f'{M.OUT}/brief-{ds}.json', 'w'))
for how in ('', '--finish', '--redo'):   # whatever is pushed after the recording, and however often its runs start
    send(morning, *([how] if how else []))
    ok(M.held(ds) != [] and I.way(ds, True, False) == 'done', f'a second recording after a push ({how or "plain"})')
# what is made over and above the day waits in the bank, and only what never ages
fresh_home()
more_ = [{**copy.deepcopy(p), 'key': 'extra-' + p['key']} for p in G if p['key'] not in {q['key'] for q in pick} and p['sub'] not in ('news', 'sport', 'ai') and not p.get('after')][:20 - n + 2]
x = send({**copy.deepcopy(morning), 'posts': copy.deepcopy(pick) + more_})
b = json.load(open(home + '/bank.json'))['posts'] if os.path.exists(home + '/bank.json') else []
ok(x and len(x['posts']) == 20 and [p['key'] for p in x['posts']][:n] == [p['key'] for p in pick], 'an extra post pushes out one of the day’s')
ok(0 < len(b) <= 2 and not {p['key'] for p in b} & {p['key'] for p in x['posts']}, f'{len(b)} extra posts wait in the bank')
ok({p['key'] for p in b} <= {p['key'] for p in D.waiting('2026-12-27')}, 'a post in the bank is not offered')
C.DATA, D.shelf, subprocess.run = C_DATA, was_shelf, real_run
# 11. a proof about something else, a sentence of the page's own, a promise
p = copy.deepcopy(next(p for p in G if p['key'] == 'sachin-no-cover-drive'))
p['proof'] = [[1, 'Assam tea leaves are rolled and dried before noon in most gardens']]
ok(any('something else' in x for x in D.proof_faults(p)), 'a proof about tea carries a post about cricket')
ok(all(not any('something else' in x for x in D.proof_faults(q)) for q in G), 'a gold post’s own proof counts as something else')
bit = ' '.join(p['turn'][0].split()[:14])
ok(D.borrowed_faults(p, ['He said this. ' + bit + ' and so on.']) and not D.borrowed_faults(p, ['Nothing alike on this page at all.']), 'a sentence of the page’s own passes')
t = {'t': 'Tomorrow: why nobody takes the last samosa.', 'idea': 'the last piece'}
ok(any('has s' in x for x in D.day_faults({'date': ds, 'posts': pick, 'tomorrow': t})) and not any('tomorrow' in x for x in D.day_faults({'date': ds, 'posts': pick, 'tomorrow': {**t, 's': [['X', 'https://x.example.com/a']]}})), 'a promise nobody has checked passes')
near = D.nearest({'idea': 'a dog in the lane is content and owns nothing'}, [{'k': 'a', 'i': 'Whitman: the content dog in the lane owns nothing', 't': '', 'l': ''}, {'k': 'b', 'i': 'rain has a smell of soil', 't': '', 'l': ''}])
ok(near and near[1]['k'] == 'a' and not D.nearest({'idea': 'why the bus queue bends'}, [near[1]]), 'a retold idea is not shown to the writer')
M.DATA, M.OUT, M.LEDGER, I.DATA = keep[:4]
os.environ.pop('GITHUB_RUN_ID') if was_run is None else os.environ.update(GITHUB_RUN_ID=was_run)
y = open(os.path.join(C.ROOT, '.github', 'workflows', 'briefing.yml'), encoding='utf-8').read()
ok('push:' not in y.split('permissions:')[0], 'a push can start the recording')
key = 'GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}'
ok(y.count(key) == 1 and y.index('--read\n') < y.index('--left') < y.index('--claim') < y.index(key) < y.index('--read --paid'), 'the paid key is in reach before the free one was tried and the list was written')

# 9. what a post gives beyond its telling: a whole one passes, and each planted fault is named and costs only its own piece
import extra as E
GV = next(p for p in ALL_G if p['key'] == 'rig-veda-eats-alone')
for p in [p for p in ALL_G if p not in G]:
    ok(not D.post_faults(p, CTX) and not E.faults(p, CTX), f'gold post {p["key"]} is refused: {D.post_faults(p, CTX)} {E.faults(p, CTX)}')
LK = {'names': {'t': 'Feeding someone', 'u': 'Another'}, 'posts': {'older': {'d': '2026-12-30', 't': 't', 'top': 'x'}, 'other': {'d': '2026-12-30', 't': 'u', 'top': 'x'}, 'today': {'d': '2027-01-01', 't': 't', 'top': 'x'}}}
XC = {**CTX, 'links': LK, 'date': '2027-01-01'}
def whole():
    p = copy.deepcopy(GV)
    p['thread'] = {'name': 'Feeding someone', 'to': 'older', 'join': 'She gave the last roti away. This one hides it.'}
    p['when'] = {'y': -1000, 'at': 'the Punjab', 'what': 'A poet sings about somebody who eats alone'}
    FL = copy.deepcopy(json.load(open(os.path.join(C.ROOT, 'docs', 'gold.json'), encoding='utf-8'))['floors']['floors'])
    for f in FL:
        f['proof'] = [[x[0] + len(p['s']), x[1]] for x in f['proof']]   # counted on from the post's own pages
    p['floors'] = FL
    p['scene'] = {'how': 'opens', 'a': 'roti', 'b': 'lock', 'light': 'lamp'}
    p['world'] = {'in': 'money', 'sh': 'And at the end of the street', 'say': 'He eats alone, and nobody at the table has to say a word about it.', 'after': 'small-upi-buzz-stops'}
    p['try'] = {'kind': 'pick', 'ask': 'Who gets the last piece?', 'o': [['You', 'Nobody saw. You did.'], ['Whoever came last', 'They will remember it.']]}
    p['real'] = {'u': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Moth-799-yercaud-salem-India.jpg/960px-Moth-799-yercaud-salem-India.jpg', 'w': 960, 'h': 720, 'by': 'Yercaud-elango', 'lic': 'CC BY-SA 4.0',
                 'pg': 'https://commons.wikimedia.org/wiki/File:Moth-799-yercaud-salem-India.jpg', 'alt': 'An oleander hawk moth on a stone', 'what': 'The moth itself, on a stone in Yercaud.'}
    return p
ok(E.faults(whole(), XC) == {}, f'a whole post with every piece is refused: {E.faults(whole(), XC)}')
ok(not D.shape_faults(whole()), 'the new pieces are taken for a fault of the post')
def piece(part, why, change):
    p = whole(); change(p); f = E.faults(p, XC)
    ok(set(f) == {part} and why in ' | '.join(f[part]), f'{part}: expected “{why}”, got {f}')
    ok(not D.shape_faults(p), f'a faulty {part} costs the post its place')
    E.drop(p, part)
    ok(E.faults(p, XC) == {} and not E.has(p, part), f'{part} is not taken out cleanly')
T5 = {'tone': 'verse', 'turn': 1, 'say': ['एक आदमी था।', 'Griffith ने eighteen ninety-six में लिखा कि money is like a wheel in Punjab.']}
piece('second', 'second.kind', lambda p: p['second'].update(kind='more'))
piece('second', 'second.proof is', lambda p: p['second'].update(proof=[[9, 'words from nowhere at all']]))
piece('second', 'is in no proof', lambda p: p['second'].update(turn=['He says that money doesn’t stay. It took 48 men and 700 carts to bring it here, and then it went on to the next man in the row, as it does.']))
piece('second', 'only in the second turn', lambda p: p['second'].update(line='If you feel faint, ring a doctor first.'))
piece('second', 'says the post again', lambda p: p['second']['turn'].append(p['turn'][0]))
piece('second', 'already gives the second turn away', lambda p: (p['second'].update(turn=['He says that money doesn’t stay. Up in the Punjab it comes to one person now and to Griffith later, and it keeps turning like the wheels of a cart.']), p.update(tell=T5)))
piece('second', 'like a headline', lambda p: p['second'].update(line='Fixed monthly investing scoops double units on dips, lowering average unit cost.'))
piece('floors', 'the question the reader has', lambda p: p['floors'][0].pop('ask'))
piece('floors', 'floors 2.proof is', lambda p: p['floors'][1].update(proof=[[9, 'words from nowhere at all']]))
piece('floors', 'is in no proof', lambda p: p['floors'][0]['turn'].__setitem__(1, 'It took 48 men and 700 carts to bring all of it back to the harbour again.'))
piece('floors', 'floors 2 says the post again', lambda p: p['floors'][1]['turn'].__setitem__(1, p['floors'][0]['turn'][1]))
piece('floors', 'same question', lambda p: p['floors'][1].update(ask=p['floors'][0]['ask']))
piece('world', 'no world', lambda p: p['world'].update({'in': 'moon'}))
piece('world', 'no stop of', lambda p: p['world'].update(after='greenland-shark-eye-age'))
piece('world', '4711 is not in the post', lambda p: p['world'].update(say='He eats alone, and 4711 people watch him through the window.'))
piece('thread', 'no post of an earlier day', lambda p: p['thread'].update(to='today'))
piece('thread', 'go together', lambda p: p['thread'].pop('join'))
piece('thread', 'only announces', lambda p: p['thread'].update(join='This is another story about sharing your food.'))
piece('words', 'letter by letter', lambda p: p['verse']['words'].append(['कर्म', 'work']))
piece('when', 'stands neither', lambda p: p['when'].update(y=1911))
piece('when', 'when is', lambda p: p.update(when='1911'))
piece('try', 'stands neither', lambda p: p.update({'try': {'kind': 'guess', 'ask': 'How many came?', 'min': 0, 'max': 100, 'a': 37, 'say': 'That many came.'}}))
piece('try', 'very end', lambda p: p.update({'try': {'kind': 'guess', 'ask': 'Which verse is it?', 'min': 0, 'max': 1000, 'a': 6, 'say': 'It is the 6th.'}}))
piece('try', 'taps has', lambda p: p.update({'try': {'kind': 'taps', 'ask': 'Which song?', 'tune': 'jai-ho', 'o': ['a', 'b'], 'a': 0, 'say': 'That one.'}}))
piece('try', 'a pick has', lambda p: p['try'].update(o=[['only one', 'way']]))
piece('try', 'on the face already', lambda p: (p['turn'].append('It took them 66 days.'), p.update({'try': {'kind': 'guess', 'ask': 'How long?', 'min': 0, 'max': 365, 'a': 66, 'say': 'Sixty-six days.'}})))
piece('real', 'real.lic', lambda p: p['real'].update(lic='CC BY-NC 4.0'))
piece('real', 'real.what', lambda p: p['real'].pop('what'))
tunes = set(re.findall(r"(?:'([a-z-]+)'|(\b[a-z]+)):\[\d+,\[", open(os.path.join(C.ROOT, 'src', 'js', '19-tunes.js'), encoding='utf-8').read()))
ok({a or b for a, b in tunes} == set(E.TUNES), f'the tunes of the app and of the checker differ: {tunes}')
sad = whole(); sad['mood'] = 'grim'
ok({'second', 'floors', 'world', 'try'} <= set(E.faults(sad, XC)), 'a sad story may have a second turn or something to play with')
WK = {'date': '2027-01-03', 'week': {'top': 'You were sure about three people this week.', 'line': 'You were right about one of them.', 'keys': ['older', 'other', 'today'], 'text': ['You thought that he had forgotten you, and he had only changed his number, so the message went to somebody else and you never knew.'] * 5}}
ok(E.week_faults(WK, XC) == [], f'a good Sunday piece is refused: {E.week_faults(WK, XC)}')
ok('belongs to a Sunday' in E.week_faults({**WK, 'date': '2027-01-04'}, XC)[0] and 'last seven days' in ' '.join(E.week_faults({**WK, 'week': {**WK['week'], 'keys': ['older', 'other', 'nobody']}}, XC)), 'a wrong Sunday piece passes')
# a post that says where it hangs is hung there, never beside one of its own kind; a full world lets its oldest joined post go, and the world still lies under it
import worlds as WO
wj = lambda n: WO.make({'date': '2027-01-09', 'posts': [{**whole(), 'key': f'joined-{i}', 'sub': s_, 'corner': None} for i, s_ in enumerate((['book', 'sport', 'poem', 'ai', 'man', 'book', 'sport', 'poem'])[:n])]})['worlds']
w1, w8 = [next(w for w in wj(n) if w['id'] == 'money') for n in (1, 8)]
ok([s_['k'] for s_ in w1['stops']][1] == 'joined-0' and w1['stops'][1]['art'] == 'scene' and len(w8['stops']) == WO.MOST and 'joined-0' in w8['also'] and 'joined-7' in [s_['k'] for s_ in w8['stops']], f'a post does not hang at its place in its world: {[s_["k"] for s_ in w1["stops"]]} {w8.get("also")}')
ok(WO.faults() == [], f'the worlds are not whole: {WO.faults()}')
# what the practice day of 1 January 2027 ran into: a post joined to an older one takes that one's thread, whatever name it gives; a name in
# the papers is no headline verb; two verses of one book are two ideas; money and ages as people say them
import make_links as ML
lk = ML.make({'date': '2027-01-01', 'posts': [{**whole(), 'key': 'a-new-post', 'thread': {'name': 'A name of my own', 'to': k, 'join': 'One line that joins the two of them.'}} for k in ['moths-porch-light-up']]})
ok(lk['posts']['a-new-post']['t'] == lk['posts']['moths-porch-light-up']['t'] and lk['posts']['a-new-post'].get('to') == 'moths-porch-light-up', 'a post joined across threads does not hang on the older one')
lk = ML.make({'date': '2027-01-01', 'posts': [{**whole(), 'key': 'a-new-post', 'thread': {'name': 'A name of my own', 'to': 'dutch-ban-meta-glasses', 'join': 'One line that joins the two of them.'}}]})
ok(lk['names'].get(lk['posts']['dutch-ban-meta-glasses'].get('t')) == 'A name of my own' and lk['posts']['a-new-post']['t'] == lk['posts']['dutch-ban-meta-glasses']['t'], 'an older post with no thread does not join the new one')
ok(not V.SHOUT.search('That’s more than Kolkata gave for Ben Stokes.') and V.SHOUT.search('It stokes fear.'), 'Stokes is a cricketer')
ok(not D.same_idea(D.stems('the Rig Veda 10.71 on speech as a sieve'), D.stems('the Rig Veda 10.191 on walking together')), 'two verses of one book pass for one idea')
for t, n in (('fifteen point two five crore rupees', 152500000), ('fifteen crore twenty-five lakh', 152500000), ('eighteen forty-one', 1841), ('two point five', 2.5)):
    ok(D.said_numbers(t) == [n], f'{t} is heard as {D.said_numbers(t)}')
hp = {'key': 'x', 'top': 'In 153 BC the Senate moved it.', 'turn': ['Hyderabad paid ₹15.25 crore.'], 'line': 'x', 'proof': [[1, 'in 153 BC']], 's': [['A', 'https://a.org/b']], 'tell': {'say': ['Two thousand years बाद भी हम यही करते हैं। fifteen crore twenty-five lakh देकर।']}}
ok(not D.heard_faults(hp), f'an age or a sum said aloud is refused: {D.heard_faults(hp)}')
hp['tell']['say'] = ['Three thousand years बाद, seventeen crore देकर।']
ok(len(D.heard_faults(hp)) == 2, 'a wrong age or sum said aloud passes')
# a day the writer hands in without any of it is told so; the import never asks
ok(any('second turn' in x for x in E.day_faults({'date': '2027-01-01', 'posts': [{'key': f'k{i}', 'sub': 'people', 'mood': 'calm'} for i in range(20)]})), 'a day without second turns is not told')
# the same story in other words (25 and 28 December, 28 and 31 December 2026)
two = [('chillies-burn-us-not-birds', '2026-12-28', 'chili-burns-mammals-not-birds'), ('touch-me-not-remembers', '2026-12-31', 'mimosa-pudica-leaf-memory')]
for old, ds, new_ in two:
    q = next(p for p in json.load(open(os.path.join(C.DATA, f'day-{ds}.json'), encoding='utf-8'))['posts'] if p['key'] == new_)
    ok((D.same_story(q, D.past(ds))[0] or {}).get('k') == old, f'{new_} tells {old} again and nobody noticed')
# the books take turns, and the Vedas are among them
wb, yb = D.waiting_books('2027-01-01')
ok({'rig', 'yajur', 'sama', 'atharva'} <= {b['id'] for b, _ in wb['shloka']} and 'gita' in yb['shloka'] and D.book_of({'sub': 'shloka', 'verse': {'by': 'Rig Veda'}}) == 'rig' and D.book_of({'sub': 'shastra', 'work': 'Atharva Veda'}) == 'veda', 'the books do not take turns')
acc = copy.deepcopy(GV); acc['verse']['lines'][0] = 'मोघ॒मन्नं॑ विन्दते॒ अप्र॑चेताः स॒त्यं ब्र॑वीमि व॒ध इत्स तस्य॑।'
ok('accent marks' in ' '.join(D.post_faults(acc, CTX)), 'a Vedic verse with its accent marks passes')
ok(ML.text(ML.make()) == open(ML.OUT, encoding='utf-8').read(), 'data/links.json is out of date: python3 scripts/make_links.py')
print('beyond the telling: every piece passes whole, and each planted fault costs only itself')
print('ALL GOOD' if not bad else f'{bad} WRONG')
sys.exit(1 if bad else 0)
