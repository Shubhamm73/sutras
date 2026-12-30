#!/usr/bin/env python3
"""Kaya's voice lines, recorded once with Gemini text-to-speech, on this work branch only (never merged into Sutras).

Reads kaya-voice/job.json, records every take not recorded yet, checks each take (recogniser, pace, pitch, clicks),
keeps a running cost from the usage Gemini reports and stops hard before the cap. The audio is packed and encrypted
with kaya-voice/pub.pem, because this repository is public; only the Kaya work session can open it.
Nothing outside kaya-voice/ is touched. The key comes only from the secret GEMINI_API_KEY and is never printed.
"""
import base64, difflib, io, json, os, re, subprocess, sys, tarfile, tempfile, time, urllib.error, urllib.request, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
JOB = json.load(open(os.path.join(HERE, 'job.json')))
LEDGER = os.path.join(HERE, 'ledger.json')
OUT = os.path.join(HERE, 'out')
BRANCH = os.environ.get('BRANCH', '')
MODEL = JOB.get('model', 'gemini-3.8-flash-tts')
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent'
PRICE_IN, PRICE_OUT = 0.50 / 1e6, 9.00 / 1e6     # dollars per token, Google's price page, until 31 Dec 2026
CAP = float(JOB.get('cap_usd', 1.90))
TIME_LIMIT = float(JOB.get('minutes', 45)) * 60
if JOB.get('not_before'):   # wait here for Google's daily limit to reset, so nobody has to start the run by hand
    import calendar
    t_ = calendar.timegm(time.strptime(JOB['not_before'], '%Y-%m-%dT%H:%M:%SZ'))
    if t_ > time.time():
        print(f"waiting until {JOB['not_before']} ({(t_ - time.time()) / 60:.0f} min)", flush=True); time.sleep(t_ - time.time())
T0 = time.time()

led = json.load(open(LEDGER)) if os.path.exists(LEDGER) else {'spent_usd': 0.0, 'calls': 0, 'audio_tokens': 0, 'done': {}}
# Dec 30: the free key first. It counts its day from 08:00 UTC and Sutras' briefing needs the next day's share, so it is not asked after free_until.
FREE, PAID = os.environ.get('FREE_KEY', '').strip(), os.environ.get('PAID_KEY', '').strip()
if FREE and FREE == PAID: sys.exit('FREE_KEY holds the paid key.')
if not FREE and not PAID and not JOB.get('test'): sys.exit('No key.')
PAID_GROUPS = set(JOB.get('paid_groups', []))      # what may be read with the paid key when the free one is used up
free_off = ['']                                    # why the free key is no longer asked
key = FREE
def free_ok():
    import calendar
    if not FREE: free_off[0] = free_off[0] or 'no free key'
    if not free_off[0] and time.time() > calendar.timegm(time.strptime(JOB['free_until'], '%Y-%m-%dT%H:%M:%SZ')): free_off[0] = 'its new day has begun'
    return not free_off[0]


def save_ledger():
    json.dump(led, open(LEDGER, 'w'), indent=1, default=float)


def call(text, voice, style):
    part = {'text': text}
    if style:
        part['speech_metadata'] = {'style': style}
    body = {'contents': [{'role': 'user', 'parts': [part]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
    req = urllib.request.Request(ENDPOINT.format(MODEL), data=json.dumps(body).encode(), method='POST',
                                 headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=300) as r:
        j = json.load(r)
    u = j.get('usageMetadata') or {}
    data = base64.b64decode(j['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    sr = 24000
    if data[:4] == b'RIFF':
        with wave.open(io.BytesIO(data)) as w:
            sr = w.getframerate(); data = w.readframes(w.getnframes())
    x = np.frombuffer(data, '<i2').astype('float32') / 32768
    tin = int(u.get('promptTokenCount', 0) or 0)
    tout = int(u.get('candidatesTokenCount', 0) or 0) or int(len(x) / sr * 25)   # 25 audio tokens a second if not reported
    return x, sr, tin, tout


def quota_of(body):
    """The limit Google names in a 429: which quota (per minute or per day), its value, and how long to wait. No key is in it."""
    q = {}
    for d in (body.get('error', {}).get('details') or []):
        t = d.get('@type', '')
        if t.endswith('QuotaFailure'):
            for v in d.get('violations') or []:
                q.setdefault('quotas', []).append({k: v.get(k) for k in ('quotaMetric', 'quotaId', 'quotaValue', 'quotaDimensions')})
        elif t.endswith('RetryInfo'):
            q['retry'] = d.get('retryDelay')
    return q


def day_key():   # Google's daily quotas reset at midnight Pacific time
    return time.strftime('%Y-%m-%d', time.gmtime(time.time() - 8 * 3600))


DAY_MAX = int(JOB.get('day_calls_max', 30))   # our own requests per quota day, so Sutras' briefing keeps its share
GAP = float(JOB.get('gap_s', 8))               # at least this long between requests, so no per-minute 429s
_last = [0.0]


def ask(text, voice, style):
    wait = 5
    for attempt in range(7):
        dk = day_key(); n = led.setdefault('day_calls', {}).get(dk, 0)
        if n >= DAY_MAX:
            raise RuntimeError(f'quota: our share for {dk} ({DAY_MAX} requests) is used; leaving the rest for the briefing')
        time.sleep(max(0, GAP - (time.time() - _last[0])))
        _last[0] = time.time(); led['day_calls'][dk] = n + 1; save_ledger()
        try:
            return call(text, voice, style)
        except urllib.error.HTTPError as e:
            msg, q = '', {}
            try:
                b = json.load(e); msg = b.get('error', {}).get('message', '')[:400]; q = quota_of(b)
            except Exception: pass
            if q:
                print('limit:', json.dumps(q), flush=True); led.setdefault('limits_seen', []).append(dict(q, at=time.strftime('%H:%M:%SZ', time.gmtime())))
            daily = any('day' in (v.get('quotaId') or '').lower() for v in q.get('quotas', []))
            if e.code == 429 and daily:
                raise RuntimeError(f'quota: daily limit reached {json.dumps(q)}') from None
            if e.code in (429, 500, 502, 503, 504) and attempt < 6:
                r = q.get('retry') or ''
                w = float(r[:-1]) + 1 if r.endswith('s') and r[:-1].replace('.', '').isdigit() else wait
                print(f'busy ({e.code}), waiting {w:.0f} s', flush=True); time.sleep(min(w, 120)); wait = min(wait * 2, 90); continue
            raise RuntimeError(f'Gemini TTS error {e.code}: {msg} {json.dumps(q)}') from None
        except (urllib.error.URLError, TimeoutError, KeyError, IndexError) as e:
            if attempt < 6:
                time.sleep(wait); wait = min(wait * 2, 90); continue
            raise RuntimeError(f'no audio: {e}') from None


# ---------- checks ----------
_rec = None
def recogniser():
    global _rec
    if _rec is None:
        from faster_whisper import WhisperModel
        _rec = WhisperModel(JOB.get('recogniser', 'small.en'), device='cpu', compute_type='int8')
    return _rec


NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight',
       '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen', '15': 'fifteen', '16': 'sixteen',
       '17': 'seventeen', '18': 'eighteen', '19': 'nineteen'}
for _t, _w in zip(range(20, 100, 10), ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']):
    for _u in range(10): NUM[str(_t + _u)] = _w + ('' if _u == 0 else ' ' + NUM[str(_u)])
NUM['100'] = 'one hundred'
CONTR = {'practise': 'practice', "you'll": 'you will', "i'll": 'i will', "it's": 'it is', "let's": 'let us', "you're": 'you are', "don't": 'do not',
         "that's": 'that is', "i'm": 'i am', "we'll": 'we will', "there's": 'there is', "you've": 'you have', "can't": 'cannot',
         "won't": 'will not', "isn't": 'is not', "here's": 'here is', "what's": 'what is', "we're": 'we are', "they're": 'they are'}


def words(s):
    """Words to compare what was meant with what the recogniser heard: digits and contractions written out the same way."""
    s = s.lower().replace('\u2019', "'").replace('-', ' ')
    out = []
    for w in re.sub(r"[^a-z0-9' ]", ' ', s).split():
        w = w.strip("'")
        w = CONTR.get(w, NUM.get(w, w))
        out += w.split()
    return out


def word_misses(text, heard):
    """How many words of the line the recogniser did not hear, plus how many it heard that aren't in the line."""
    a, b = words(text), words(heard)
    same = sum(n for _, _, n in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks())
    return (len(a) - same) + (len(b) - same)


def check(x, sr, text, heard=None):
    a = np.abs(x); fr = int(sr * .02)
    e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, max(1, len(x) - fr), fr)]) if len(x) > fr else np.array([0.0])
    thr = e.max() * 10 ** (-40 / 20) if e.max() > 0 else 0
    on = np.where(e > thr)[0]
    s0, s1 = (on[0], on[-1] + 1) if len(on) else (0, len(e))
    speech = (s1 - s0) * .02
    gaps, run = [], 0
    for v in e[s0:s1] <= thr:
        if v: run += 1
        else:
            if run * .02 >= .3: gaps.append(round(run * .02, 2))
            run = 0
    # pitch: median of voiced frames
    f0, w = [], int(sr * .04)
    for i in range(0, len(x) - w, w):
        seg = x[i:i + w]
        if np.sqrt((seg ** 2).mean()) < e.max() * .25: continue
        seg = seg - seg.mean(); ac = np.correlate(seg, seg, 'full')[w - 1:]
        lo, hi = int(sr / 400), int(sr / 70); k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > .3 * ac[0]: f0.append(sr / k)
    d = np.abs(np.diff(x))
    clicks = int((d > max(0.35, 8 * np.percentile(d, 99.9))).sum())
    tail = float(np.sqrt((x[-int(sr * .05):] ** 2).mean()) / (e.max() + 1e-9)) if len(x) > sr * .05 else 0
    if heard is None:
        segs, _ = recogniser().transcribe(x.astype('float32') if sr == 16000 else resample16(x, sr), language='en', beam_size=5)
        heard = ' '.join(s.text for s in segs).strip()
    match = difflib.SequenceMatcher(None, words(text), words(heard), autojunk=False).ratio()
    n = len(words(text))
    talk = max(.1, speech - sum(gaps))
    return {'heard': heard, 'match': round(match, 3), 'misses': word_misses(text, heard), 'sec': round(len(x) / sr, 2), 'speech_sec': round(speech, 2),
            'wpm': round(n / speech * 60), 'wpm_no_pauses': round(n / talk * 60), 'pauses': gaps,
            'pitch': round(float(np.median(f0))) if f0 else None, 'peak_db': round(20 * np.log10(a.max() + 1e-9), 1),
            'clicks': clicks, 'cut_off': tail > .3}


def resample16(x, sr):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'],
                       input=x.astype('float32').tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, 'float32')


# ---------- one request, many sentences ----------
JOIN = JOB.get('join', ' <short pause> ')


def cut(x, sr, parts):
    """Finds each sentence again in one long reading by the recogniser's word times. Between two sentences found next to
    each other it cuts at the quietest spot; a sentence it can't find comes back as None (retaken later) and its neighbours
    are cut tight around their own words. Also returns what the recogniser heard inside each piece."""
    y = x if sr == 16000 else resample16(x, sr)
    segs, _ = recogniser().transcribe(y, language='en', beam_size=5, word_timestamps=True)
    raw = [(w.word, w.start, w.end) for s_ in segs for w in (s_.words or [])]
    got = [(nw, w[1], w[2]) for w in raw for nw in (words(w[0]) or [''])]   # one entry per normalised word, same times
    gw = [g[0] for g in got]
    exp, owner = [], []
    for i, p in enumerate(parts):
        for w in words(p['text']): exp.append(w); owner.append(i)
    sm = difflib.SequenceMatcher(None, exp, gw, autojunk=False)
    first, last, hits, first_end = {}, {}, {}, {}
    for a_, b_, n in sm.get_matching_blocks():
        for k in range(n):
            i = owner[a_ + k]; t0, t1 = got[b_ + k][1], got[b_ + k][2]
            first.setdefault(i, (t0, b_ + k)); first_end.setdefault(i, t1); last[i] = (t1, b_ + k); hits[i] = hits.get(i, 0) + 1
    need = {i: len(words(p['text'])) for i, p in enumerate(parts)}
    found = [i for i in range(len(parts)) if hits.get(i, 0) >= max(1, need[i] // 2)]
    fr = int(sr * .01); e = np.array([np.sqrt((x[j:j + fr] ** 2).mean()) for j in range(0, max(1, len(x) - fr), fr)])
    T = len(x) / sr
    es = np.convolve(e, np.ones(10) / 10, 'same')   # 100 ms windows, so one quiet frame inside a word doesn't count
    def quiet(t0, t1, t2=None):
        # the recogniser's word times are often a little early, so look a bit past both edges for the real silence,
        # but never past the middle of the next sentence's first word
        lo = max(0, t0 - .15); hi = min(t1 + .35, t2 if t2 else t1 + .35)
        a_, b_ = int(lo * 100), int(hi * 100)
        return (a_ + int(np.argmin(es[a_:b_]))) / 100 if b_ > a_ + 1 else (t0 + t1) / 2
    out = [None] * len(parts); heard = [''] * len(parts)
    for n_, i in enumerate(found):
        p_ = found[n_ - 1] if n_ else None; q_ = found[n_ + 1] if n_ + 1 < len(found) else None
        s0 = first[i][0]; s1 = last[i][0]
        if p_ is None: st = max(0, s0 - .4) if i else 0
        elif p_ == i - 1: st = quiet(last[p_][0], s0, (s0 + first_end[i]) / 2)
        else: st = max(last[p_][0], s0 - .25)
        if q_ is None: en = min(T, s1 + .6) if i < len(parts) - 1 else T
        elif q_ == i + 1: en = quiet(s1, first[q_][0], (first[q_][0] + first_end[q_]) / 2)
        else: en = min(first[q_][0], s1 + .35)
        out[i] = x[int(st * sr):int(en * sr)]
        heard[i] = ' '.join(g[0].strip() for g in raw if st <= (g[1] + g[2]) / 2 <= en)
    return out, heard


# ---------- run: one plan for every line ----------
# Every unit in units.json is read once in batches with ONE voice and ONE style (Sutras learned that changing styles makes a
# voice drift). Each request is cut apart, every piece checked, and saved, encrypted and pushed straight away, so a break
# never loses audio and nothing is recorded twice. Pieces that fail a check are read again in small batches, up to 3 takes.
UNITS = json.load(open(os.path.join(HERE, JOB.get('units', 'units.json'))))
VOICE, STYLE = JOB['voice'], JOB.get('style', '')
JOIN = JOB.get('join', ' <long pause> ')
REF = JOB.get('ref', {})                 # the clip Shubham picked: pitch and pace to match
BAND = JOB.get('wpm_band', {})           # group -> [lo, hi] words a minute
MAXT = int(JOB.get('max_takes', 3))
st_ = led.setdefault('units', {})        # uid -> {'takes': n, 'ok': bool, 'best': take id, 'm': metrics}
os.makedirs(os.path.join(OUT, 'chunks'), exist_ok=True)
REP = os.path.join(OUT, 'units-report.json')
urep = json.load(open(REP)) if os.path.exists(REP) else {}
pitches = []


def verdict(u, m):
    why = []
    n_ = len(words(u['text']))
    same_letters = m.get('heard') is not None and ''.join(words(u['text'])) == ''.join(words(m['heard']))   # light-headed / lightheaded, twenty seven / 27
    if m.get('match', 0) < float(JOB.get('min_match', 0.92)) and not (n_ >= 6 and m.get('misses', 99) <= 2) and not same_letters:
        why.append('words')   # one wrong word in a long line is usually the recogniser (Kegel, nudge), not the voice
    if m.get('clicks', 0): why.append('clicks')
    if m.get('cut_off'): why.append('cut off')
    n = len(words(u['text']))
    lo, hi = BAND.get(u['group'], [0, 999])
    # pace and pitch swing a lot on a few words (the clip's "Come and sit with me." was 195 words a minute), so they
    # only count on longer lines
    if n >= int(JOB.get('pace_min_words', 4)) and not (lo <= m.get('wpm', 0) <= hi): why.append('pace')
    ref = REF.get('pitch')
    if ref and m.get('pitch') and n >= int(JOB.get('pitch_min_words', 3)) and abs(m['pitch'] - ref) / ref > float(JOB.get('pitch_tol', 0.15)): why.append('pitch')
    return why


def save_chunk(name, files):
    tarp = os.path.join(work, name + '.tar')
    with tarfile.open(tarp, 'w') as tf:
        for f in files: tf.add(f, arcname=os.path.basename(f))
    k = os.urandom(32).hex(); base = os.path.join(OUT, 'chunks', name)
    subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-salt', '-in', tarp, '-out', base + '.enc', '-pass', 'stdin'], input=k.encode(), check=True)
    subprocess.run(['openssl', 'pkeyutl', '-encrypt', '-pubin', '-inkey', os.path.join(HERE, 'pub.pem'), '-pkeyopt', 'rsa_padding_mode:oaep',
                    '-out', base + '.key'], input=k.encode(), check=True)


def push(msg):
    if JOB.get('test'): return
    subprocess.run(['git', 'add', '-A', HERE], check=False)
    if subprocess.run(['git', 'diff', '--cached', '--quiet']).returncode == 0: return
    subprocess.run(['git', '-c', 'user.name=kaya-voice-bot', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
                    'commit', '-qm', msg + ' [skip ci]'], check=False)
    for _ in range(3):
        if subprocess.run(['git', 'push', '-q', 'origin', 'HEAD:' + BRANCH]).returncode == 0: return
        subprocess.run(['git', 'pull', '-q', '--rebase', 'origin', BRANCH])


def batches(todo, size):
    out, cur, n, g = [], [], 0, None
    for u in todo:
        if cur and (n + len(u['text']) > size or u['group'] != g):
            out.append(cur); cur, n = [], 0
        cur.append(u); n += len(u['text']) + len(JOIN); g = u['group']
    if cur: out.append(cur)
    return out


def synth_test(text_list):   # test mode: a free robot voice instead of Gemini, to try the cutting with no key
    f = os.path.join(work, 'probe.wav')
    gap = JOB.get('test_gap_ms', 250)
    ssml = '<speak>' + f'<break time="{gap}ms"/>'.join(t.replace('&', 'and') for t in text_list) + '</speak>'
    subprocess.run(['espeak-ng', '-m', '-s', '150', '-w', f, ssml], check=True)
    with wave.open(f) as w: sr = w.getframerate(); d = w.readframes(w.getnframes())
    return np.frombuffer(d, '<i2').astype('float32') / 32768, sr, 0, 0


queue = []
def read_batch(b, label):
    global stopped
    take = {u['id']: st_.get(u['id'], {}).get('takes', 0) + 1 for u in b}
    if JOB.get('test'):
        x, sr, tin, tout = synth_test([u['text'] for u in b]); by = 'test'
    else:
        text = JOIN.join(u['text'] for u in b)
        est = len(text) / 14 * 25 * 1.4 * PRICE_OUT
        global key
        by = ''
        while not by:
            if free_ok(): by, key = 'free', FREE
            elif PAID and b[0]['group'] in PAID_GROUPS and led['spent_usd'] + est <= CAP: by, key = 'paid', PAID
            else:
                print(f'{label}: left for later (free key: {free_off[0]})', flush=True); led.setdefault('left', []).append(label); return
            try:
                x, sr, tin, tout = ask(text, VOICE, STYLE)
            except Exception as e:
                print(f'{label} ({by}): {e}', flush=True); led.setdefault('errors', []).append(by + ': ' + str(e)[:300])
                if by == 'free': free_off[0] = str(e)[:200]; by = ''; continue
                return
    cost = tin * PRICE_IN + tout * PRICE_OUT if by == 'paid' else 0
    led.setdefault('by', {})[by] = led.setdefault('by', {}).get(by, 0) + 1; led.setdefault('would_cost_usd', 0); led['would_cost_usd'] = round(led['would_cost_usd'] + tin * PRICE_IN + tout * PRICE_OUT, 5)
    led['spent_usd'] = round(led['spent_usd'] + cost, 5); led['calls'] += 1; led['audio_tokens'] += tout
    seq = led['seq'] = led.get('seq', 0) + 1
    name = f'{seq:03d}-{label}'
    files = []
    raw = os.path.join(work, f'raw-{name}.flac')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', raw], input=x.astype('float32').tobytes(), check=True)
    files.append(raw)   # the whole reading is kept, so a cut can be redone without paying again
    queue.append((label, b, take, name, x, sr, files, cost)); save_ledger()


def judge(label, b, take, name, x, sr, files, cost):
    pieces, heard = cut(x, sr, b)
    okn = 0
    for u, y, h in zip(b, pieces, heard):
        tid = f"{u['id']}.{take[u['id']]}"
        s = st_.setdefault(u['id'], {'takes': 0, 'ok': False})
        s['takes'] = take[u['id']]
        if y is None or len(y) < sr * .2:
            m = {'error': 'not found in the reading'}; why = ['not found']
        else:
            f = os.path.join(work, tid + '.flac')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', f], input=y.astype('float32').tobytes(), check=True)
            files.append(f)
            try: m = check(y, sr, u['text'], h)
            except Exception as e: m = {'check_error': str(e)[:200]}
            why = verdict(u, m)
            if m.get('pitch') and len(words(u['text'])) >= 3: pitches.append(m['pitch'])
        m.update({'chunk': name, 'fail': why})
        urep.setdefault(u['id'], {})[tid] = m
        if not why and not s['ok']: s['ok'] = True; s['best'] = tid; okn += 1
    led['done'][name] = round(cost, 5)
    save_chunk(name, files)
    json.dump(urep, open(REP, 'w'), indent=0, default=float)
    save_ledger()
    print(f"{name}: {len(b)} lines, {okn} pass, ${led['spent_usd']:.4f}, {len(x) / sr:.0f} s", flush=True)
    push(f'Kaya voice {name}')
    return okn


work = tempfile.mkdtemp(); stopped = ''
order = {g: i for i, g in enumerate(JOB.get('order', ['calm', 'move', 'count', 'reminder', 'extra', 'name']))}
units = sorted(UNITS, key=lambda u: order.get(u['group'], 99))
size = int(led.get('batch_chars') or JOB.get('batch_chars', 1200))
# probe first: the clip's own sentences inside one batch, compared with the clip before anything else is read
probe_ids = JOB.get('probe', [])
if probe_ids and not led.get('probe_done'):
    pu = [u for u in UNITS if u['id'] in probe_ids] + [u for u in units if u['group'] == 'calm' and u['id'] not in probe_ids][:JOB.get('probe_extra', 6)]
    read_batch(pu, 'probe')
    if not stopped:
        ps = [urep[u['id']][max(urep[u['id']])] for u in pu if u['id'] in urep]
        pm = float(np.median([m['pitch'] for m in ps if m.get('pitch')] or [0]))
        wm = float(np.median([m['wpm'] for m in ps if m.get('wpm') and len(m.get('heard', '').split()) >= 4] or [0]))
        led['probe'] = {'pitch': pm, 'wpm': wm, 'ref': REF}
        far = (REF.get('pitch') and abs(pm - REF['pitch']) / REF['pitch'] > .1) or (REF.get('wpm') and abs(wm - REF['wpm']) / REF['wpm'] > .15)
        if far:
            led['batch_chars'] = size = int(JOB.get('fallback_chars', 350))
            print(f'probe differs from the clip (pitch {pm:.0f}, wpm {wm:.0f}); using shorter batches of {size} characters', flush=True)
        led['probe_done'] = True; save_ledger(); push('Kaya voice probe')
# judge the takes already made again with today's rules, so nothing that passes now is read twice
for uid, tk in urep.items():
    s_ = st_.get(uid)
    if not s_ or s_.get('ok'): continue
    u_ = next((u for u in UNITS if u['id'] == uid), None)
    if not u_: continue
    for tid, m in tk.items():
        if m.get('error'): continue
        w_ = verdict(u_, m); m['fail'] = w_
        if not w_ and not s_['ok']: s_['ok'] = True; s_['best'] = tid
json.dump(urep, open(REP, 'w'), indent=0, default=float); save_ledger()
# groups whose failed lines are read again before anything else (the Android build waits for the reminders)
for g in JOB.get('first_retake', []):
    if stopped: break
    todo = [u for u in units if u['group'] == g and st_.get(u['id']) and not st_[u['id']].get('ok') and st_[u['id']].get('takes', 0) < MAXT]
    for b in batches(todo, int(JOB.get('retake_chars', 300))):
        read_batch(b, f'rx-{g}')
        if stopped: break
LATE = set(JOB.get('late_groups', []))   # read only after every other line, retakes included, is done
for phase in ([u for u in units if u['group'] not in LATE], [u for u in units if u['group'] in LATE]):
    for rnd in range(1, MAXT + 1):
        if stopped: break
        todo = [u for u in phase if not st_.get(u['id'], {}).get('ok') and st_.get(u['id'], {}).get('takes', 0) < rnd]
        if not todo: continue
        sz = size if rnd == 1 else int(JOB.get('retake_chars', 300))
        for i, b in enumerate(batches(todo, sz)):
            if time.time() - T0 > TIME_LIMIT: stopped = 'time'; break
            read_batch(b, f'r{rnd}-{b[0]["group"]}')
            if stopped: break
            if JOB.get('test') and i + 1 >= JOB.get('test_batches', 4): break
        for q in queue: save_chunk(q[3] + '-raw', q[6])   # what was read is safe before anything is checked
        if queue: push('Kaya voice: readings, not checked yet')
        for q in queue: judge(*q)
        queue.clear()
        if JOB.get('test'): break

ok = sum(1 for u in UNITS if st_.get(u['id'], {}).get('ok'))
led['last_stop'] = stopped or 'finished'
led['summary'] = {'units': len(UNITS), 'passed': ok, 'pitch_median': float(np.median(pitches)) if pitches else None}
save_ledger(); push('Kaya voice: end of run')
print(f"done: {ok} of {len(UNITS)} lines pass, spent ${led['spent_usd']:.4f} of ${CAP}, stop: {led['last_stop']}")
