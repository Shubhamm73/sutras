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
MODEL = JOB.get('model', 'gemini-3.8-flash-tts')
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent'
PRICE_IN, PRICE_OUT = 0.50 / 1e6, 9.00 / 1e6     # dollars per token, Google's price page, until 31 Dec 2026
CAP = float(JOB.get('cap_usd', 1.90))
TIME_LIMIT = float(JOB.get('minutes', 45)) * 60
T0 = time.time()

led = json.load(open(LEDGER)) if os.path.exists(LEDGER) else {'spent_usd': 0.0, 'calls': 0, 'audio_tokens': 0, 'done': {}}
key = os.environ.get('GEMINI_API_KEY', '').strip()
if not key:
    sys.exit('No GEMINI_API_KEY secret.')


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


def ask(text, voice, style):
    wait = 5
    for attempt in range(7):
        try:
            return call(text, voice, style)
        except urllib.error.HTTPError as e:
            msg = ''
            try: msg = json.load(e).get('error', {}).get('message', '')[:200]
            except Exception: pass
            if e.code in (429, 500, 502, 503, 504) and attempt < 6:
                print(f'busy ({e.code}), waiting {wait} s', flush=True); time.sleep(wait); wait = min(wait * 2, 90); continue
            raise RuntimeError(f'Gemini TTS error {e.code}: {msg}') from None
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


def words(s):
    return re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('-', ' ')).split()


def check(x, sr, text):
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
    segs, _ = recogniser().transcribe(x.astype('float32') if sr == 16000 else resample16(x, sr), language='en', beam_size=5)
    heard = ' '.join(s.text for s in segs).strip()
    match = difflib.SequenceMatcher(None, words(text), words(heard)).ratio()
    n = len(words(text))
    talk = max(.1, speech - sum(gaps))
    return {'heard': heard, 'match': round(match, 3), 'sec': round(len(x) / sr, 2), 'speech_sec': round(speech, 2),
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
    """Finds each sentence again in one long reading by the recogniser's word times, and cuts in the quietest spot between."""
    y = x if sr == 16000 else resample16(x, sr)
    segs, _ = recogniser().transcribe(y, language='en', beam_size=5, word_timestamps=True)
    got = [(w.word, w.start, w.end) for s_ in segs for w in (s_.words or [])]
    gw = [words(g[0])[0] if words(g[0]) else '' for g in got]
    exp, owner = [], []
    for i, p in enumerate(parts):
        for w in words(p['text']): exp.append(w); owner.append(i)
    sm = difflib.SequenceMatcher(None, exp, gw, autojunk=False)
    first, last = {}, {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            i = owner[a + k]; t0, t1 = got[b + k][1], got[b + k][2]
            first.setdefault(i, t0); last[i] = t1
    if len(first) < len(parts): return None
    fr = int(sr * .01); e = np.array([np.sqrt((x[j:j + fr] ** 2).mean()) for j in range(0, len(x) - fr, fr)])
    bounds = [0]
    for i in range(len(parts) - 1):
        a, b = int(last[i] * 100), int(first[i + 1] * 100)
        if b <= a: return None
        j = a + int(np.argmin(e[a:b])) if b > a else a
        bounds.append(j * fr)
    bounds.append(len(x))
    return [x[bounds[i]:bounds[i + 1]] for i in range(len(parts))]


# ---------- run ----------
work = tempfile.mkdtemp(); made = []; report = {}
style_all = JOB.get('style', '')
stopped = ''
def keep(tid, x, sr, text, voice, cost):
    f = os.path.join(work, tid + '.flac')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', f], input=x.astype('float32').tobytes(), check=True)
    made.append(f)
    try: m = check(x, sr, text)
    except Exception as e: m = {'check_error': str(e)[:200]}
    m.update({'voice': voice, 'text': text, 'usd': round(cost, 5)})
    report[tid] = m; led['done'][tid] = round(cost, 5)
    print(f"{tid} ${led['spent_usd']:.4f} match {m.get('match')} wpm {m.get('wpm')} pitch {m.get('pitch')}", flush=True)


for it in JOB['items']:
    takes = int(it.get('takes', JOB.get('takes', 1)))
    if 'parts' in it:   # many sentences in one request
        for t in range(1, takes + 1):
            todo = [p for p in it['parts'] if f"{p['id']}.{t}" not in led['done']]
            if not todo: continue
            if time.time() - T0 > TIME_LIMIT: stopped = 'time'; break
            text = JOIN.join(p['text'] for p in todo)
            est = len(text) / 14 * 25 * 1.3 * PRICE_OUT
            if led['spent_usd'] + est > CAP: stopped = 'budget'; break
            voice = it.get('voice') or JOB['voice']
            try:
                x, sr, tin, tout = ask(text, voice, it.get('style', style_all))
            except Exception as e:
                print(f"{it['id']}: {e}", flush=True); report[it['id'] + f'.{t}'] = {'error': str(e)[:200]}
                if 'quota' in str(e).lower() or ' 40' in str(e): stopped = 'error'; break
                continue
            cost = tin * PRICE_IN + tout * PRICE_OUT
            led['spent_usd'] = round(led['spent_usd'] + cost, 5); led['calls'] += 1; led['audio_tokens'] += tout
            raw = os.path.join(work, f"raw-{it['id']}.{t}.flac")
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', raw], input=x.astype('float32').tobytes(), check=True)
            made.append(raw)   # the whole reading is kept too, so a cut can be redone without paying again
            pieces = cut(x, sr, todo)
            if pieces is None:
                print(f"{it['id']}.{t}: could not find every sentence again; kept the whole reading", flush=True)
                report[f"raw-{it['id']}.{t}"] = {'error': 'cut failed', 'usd': round(cost, 5)}; save_ledger(); continue
            share = cost / len(todo)
            for p, y in zip(todo, pieces): keep(f"{p['id']}.{t}", y, sr, p['text'], voice, share)
            save_ledger()
        if stopped: break
        continue
    for t in range(1, takes + 1):
        tid = f"{it['id']}.{t}"
        if tid in led['done']: continue
        if time.time() - T0 > TIME_LIMIT: stopped = 'time'; break
        est = (len(it['text']) / 14 * 25 * 1.3) * PRICE_OUT + 200 * PRICE_IN   # a little over what one take usually costs
        if led['spent_usd'] + est > CAP: stopped = 'budget'; break
        try:
            x, sr, tin, tout = ask(it['text'], it.get('voice') or JOB['voice'], it.get('style', style_all))
        except Exception as e:
            print(f'{tid}: {e}', flush=True); report[tid] = {'error': str(e)[:200]}
            if 'quota' in str(e).lower() or ' 403' in str(e) or ' 401' in str(e) or ' 400' in str(e): stopped = 'error'; break
            continue
        cost = tin * PRICE_IN + tout * PRICE_OUT
        led['spent_usd'] = round(led['spent_usd'] + cost, 5); led['calls'] += 1; led['audio_tokens'] += tout
        f = os.path.join(work, tid + '.flac')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', f], input=x.astype('float32').tobytes(), check=True)
        made.append(f)
        try: m = check(x, sr, it['text'])
        except Exception as e: m = {'check_error': str(e)[:200]}
        m.update({'voice': it.get('voice') or JOB['voice'], 'text': it['text'], 'usd': round(cost, 5)})
        report[tid] = m; led['done'][tid] = round(cost, 5)
        print(f"{tid} ${led['spent_usd']:.4f} match {m.get('match')} wpm {m.get('wpm')} pitch {m.get('pitch')}", flush=True)
        save_ledger()
    if stopped: break

led['last_stop'] = stopped or 'finished'
save_ledger()
os.makedirs(OUT, exist_ok=True)
stamp = time.strftime('%Y%m%d-%H%M%S')
if made:
    tarp = os.path.join(work, 'a.tar')
    with tarfile.open(tarp, 'w') as tf:
        for f in made: tf.add(f, arcname=os.path.basename(f))
    k = os.urandom(32).hex()
    subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-salt', '-in', tarp, '-out', os.path.join(OUT, f'audio-{stamp}.enc'), '-pass', 'stdin'], input=k.encode(), check=True)
    subprocess.run(['openssl', 'pkeyutl', '-encrypt', '-pubin', '-inkey', os.path.join(HERE, 'pub.pem'), '-pkeyopt', 'rsa_padding_mode:oaep',
                    '-out', os.path.join(OUT, f'audio-{stamp}.key')], input=k.encode(), check=True)
json.dump(report, open(os.path.join(OUT, f'report-{stamp}.json'), 'w'), indent=1, default=float)
print(f"done: {len(made)} takes, spent ${led['spent_usd']:.4f} of ${CAP}, stop: {led['last_stop']}")
