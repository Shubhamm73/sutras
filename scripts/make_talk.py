#!/usr/bin/env python3
"""The briefing as a wise friend tells it: every story in its own words, time and tone (Shubham, 26 Dec 2026). Not the daily
recorder yet: scripts/make_briefing.py still makes every morning's, until he has heard this one.

  python3 scripts/make_talk.py read talk/ask.json      one call for each reading in the ask, with the FREE key only
  python3 scripts/make_talk.py join DATE RAWDIR        the kept readings, cut into stories: data/audio/brief-DATE.mp3 and .json

data/audio/talk-DATE.json: {date, hello, bye, posts: [{key, tone, turn, say: [paragraphs], s: [[name, url]]}]}. `turn` is the
paragraph where the page opens. TONES holds the ways of speaking: a few words each, one voice, never an accent.
GEMINI_API_KEY here is the repository secret GEMINI_API_KEY_FREE, from a Google project with no billing. A refusal is a stop: nothing
falls back to a paid key. A reading that was made is kept (raw-NAME.flac) and never asked for again.
"""
import base64, json, os, re, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor

import make_briefing as B

TONES = {
    'verse': 'slow, warm and thoughtful',
    'poem': 'soft, low and unhurried, like late at night',
    'sad': 'quiet, plain and respectful',
    'news': 'clear, alert and conversational',
    'friend': 'warm and smiling, close to the listener',
    'play': 'light and playful, with a grin',
    'story': 'a storyteller, drawing you in',
}
EARS = ('gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash')   # they listen back, on the same free key; the next one when one is busy


def talk(ds):
    return json.load(open(os.path.join(B.OUT, f'talk-{ds}.json'), encoding='utf-8'))


def units(d, keys):
    """[(key, tone, [paragraphs], turn)] in the order asked for; hello and bye are units too"""
    by = {p['key']: (p['key'], p['tone'], p['say'], p.get('turn', 1)) for p in d['posts']}
    by.update(hello=('hello', 'friend', [d['hello']], 0), bye=('bye', 'friend', [d['bye']], 0))
    return [by[k] for k in keys]


def ask(url, body, key, timeout=900):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method='POST', headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r), {k.lower(): v for k, v in r.headers.items() if k.lower().startswith('x-')}


def why(e):
    try:
        return json.load(e).get('error', {}).get('message', '')[:600]
    except Exception:
        return str(e)


def read_one(U, key):
    """one reading: every story is a part of its own with its own tone, in the one voice"""
    parts = [{'text': ' <short pause> '.join(B.plain(x) for x in say) + (' <long pause>' if i < len(U) - 1 else ''),
              'speech_metadata': {'style': TONES[tone]}} for i, (_, tone, say, _) in enumerate(U)]
    body = {'contents': [{'role': 'user', 'parts': parts}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': B.VOICE}}}}}
    j, head = ask(B.ENDPOINT.format(B.MODEL), body, key)
    c = (j.get('candidates') or [{}])[0]
    data = b''.join(base64.b64decode(p['inlineData']['data']) for p in (c.get('content') or {}).get('parts') or [] if p.get('inlineData'))
    if data[:4] == b'RIFF':
        import io, wave
        with wave.open(io.BytesIO(data)) as w:
            data = w.readframes(w.getnframes())
    return data, {'finish': c.get('finishReason'), 'usage': j.get('usageMetadata'), 'head': head}


def listen_back(mp3, key):
    """what an ear that has not seen the script hears"""
    q = ('Listen to this recording of one person speaking Hinglish. Write down exactly what is said, word for word: Hindi words in Devanagari, English words in '
         'English letters, numbers as spoken. Do not correct, skip or tidy anything. Start a new line at each longer pause, with its time as [m:ss]. After the '
         'words, write a line ===== and then, briefly: (1) for each separate story, its start time and the mood and pace you hear; (2) any word said wrongly, '
         'swallowed, doubled or cut, with its time and what you heard; (3) any moment where it sounds like a different person, a different accent, a glitch, a click or noise, with its time.')
    body = {'contents': [{'role': 'user', 'parts': [{'inlineData': {'mimeType': 'audio/mp3', 'data': base64.b64encode(open(mp3, 'rb').read()).decode()}}, {'text': q}]}]}
    no = []

    def one(ear):
        try:
            j, _ = ask(B.ENDPOINT.format(ear), body, key, 170)
            t = ''.join(p.get('text', '') for p in j['candidates'][0]['content']['parts'])
            if re.search(r'\[\d+:\d\d', t):
                return t + f'\n(heard by {ear})'
            no.append(f'{ear}: no times')
        except urllib.error.HTTPError as e:
            no.append(f'{ear}: {e.code} {why(e)[:120]}')
        except Exception as e:
            no.append(f'{ear}: {str(e)[:120]}')
        return ''
    for n in range(4):   # all are asked at once, since any of them can be busy; the first that heard it whole is believed, in this order
        with ThreadPoolExecutor() as X:
            got = [t for t in X.map(one, EARS) if t]
        print('ears:', len(got), no[-3:], flush=True)
        if got:
            return got[0]
        time.sleep(20)
    return ''


def hear(mp3, key, chunk=170):
    """a long recording is heard in pieces of up to three minutes, cut in its longest pauses: a short ask is answered when a long one is not"""
    pcm = unflac(mp3)
    dur, (sil, _, _), cut = len(pcm) / 48000, B.pauses(pcm, 24000), [0]
    for i in range(1, max(1, round(dur / chunk))):
        want = dur * i / round(dur / chunk)
        a, z = max((q for q in sil if abs(q[0] - want) < 25), key=lambda q: q[1] - q[0])
        cut.append((a + z) / 2)
    cut.append(dur)
    piece = [f'{mp3[:-4]}-{i}.mp3' for i in range(len(cut) - 1)]
    for f, a, z in zip(piece, cut, cut[1:]):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '64k', f], input=pcm[int(a * 24000) * 2:int(z * 24000) * 2], check=True)
    said, notes = [], []
    for f, a in zip(piece, cut):
        t = listen_back(f, key)
        os.remove(f)
        if not t:
            return ''
        w, _, c = t.partition('=====')
        for m, x, y in re.findall(r'\[(\d+):(\d\d(?:\.\d+)?)\]\s*([^\n]*)', w):
            q = int(m) * 60 + float(x) + a
            said.append(f'[{int(q // 60)}:{q % 60:05.2f}] {y}')
        notes.append(f'(from {int(a // 60)}:{int(a % 60):02d}) {c.strip()}')
    return '\n'.join(said) + '\n=====\n' + '\n\n'.join(notes)


def flac(pcm, sr, out):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', out], input=pcm, check=True)


def unflac(f, sr=24000):
    return subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout


def read(askf):
    key, A = os.environ.get('GEMINI_API_KEY', '').strip(), json.load(open(askf))
    if not key:
        print('::error::GEMINI_API_KEY_FREE is not there: nothing was asked of Google.')
        return 1
    d, raw, out, rep = talk(A['date']), os.environ.get('SUTRAS_RAW', '/tmp/raw'), os.path.join('talk', 'out'), {}
    os.makedirs(raw, exist_ok=True); os.makedirs(out, exist_ok=True)
    bad = 0
    for name, keys in A['readings'].items():
        f, r = os.path.join(raw, f'raw-{name}.flac'), {}
        U = units(d, keys)
        if not os.path.exists(f):
            for n in range(2):
                try:
                    pcm, r = read_one(U, key)
                    if not pcm:
                        raise RuntimeError(f'no sound came back ({r})')
                    flac(pcm, 24000, f)
                    break
                except urllib.error.HTTPError as e:
                    r = {'refused': e.code, 'says': why(e)}
                    print(f'{name}: {r}')
                    if e.code not in (500, 503) or n:
                        break
                    time.sleep(40)
                except Exception as e:   # it may have counted: it is not asked for again by itself
                    r = {'failed': str(e)[:300]}
                    break
        if os.path.exists(f):
            mp3 = os.path.join(out, f'{name}.mp3')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-b:a', '64k', mp3], check=True)
            r['sec'] = round(len(unflac(f)) / 48000, 1)
            old = os.path.join(out, f'{name}.json')
            was = json.load(open(old, encoding='utf-8')).get('heard') if os.path.exists(old) else ''
            if was and not A.get('again'):
                r['heard'] = was
            else:
                r['heard'] = hear(mp3, key)
        else:
            bad = 1
        rep[name] = {'keys': keys, **r}
        with open(os.path.join(out, f'{name}.json'), 'w', encoding='utf-8') as g:
            json.dump(rep[name], g, ensure_ascii=False, indent=1)
        print(name, {k: v for k, v in rep[name].items() if k != 'heard'})
        if r.get('refused') == 429:
            print('::warning::The free allowance said no. What was made is kept; the rest was not asked for.')
            break
        time.sleep(A.get('wait', 25))
    return bad


# ---------- where each story and each turn starts, from what the ear wrote down ----------
SAME = {'ये': 'यह', 'वो': 'वह', 'नहि': 'नहीं'}


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()


def number(n):
    """a figure the ear wrote, as it is spoken; a year before 2000 goes in two halves"""
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + (' ' + ONES[n % 10] if n % 10 else '')
    if 1100 < n < 2000 and n % 100:
        return number(n // 100) + ' ' + number(n % 100)
    for k, w in ((10 ** 7, 'crore'), (10 ** 5, 'lakh'), (1000, 'thousand'), (100, 'hundred')):
        if n >= k:
            return number(n // k) + ' ' + w + (' ' + number(n % k) if n % k else '')


def words(t):
    """the words of a text in a form two spellings share: no nukta or marks, small letters, a number word by word"""
    t = re.sub(r'(?<=\d),(?=\d)', '', t)
    t = re.sub(r'(\d+)(?:st|nd|rd|th|%)?', lambda m: f' {number(int(m.group(1)))} ' if m.start() == 0 or t[m.start() - 1] not in 'hH-' else m.group(0), t)
    t = re.sub(r'<[^>]+>', ' ', t).lower().replace('’', "'").replace('\u093c', '').replace('ँ', 'ं').replace('-', ' ')
    t = re.sub('[\u0958-\u095f]', lambda m: 'कखगजडढफय'[ord(m.group(0)) - 0x958], t)
    return [SAME.get(w, w) for w in re.findall(r"[a-z0-9']+|[\u0900-\u0963\u0970-\u097f]+", t)]


def heard_words(h):
    """[(word, about when)] from lines like [m:ss] words; the time inside a line is shared out by letters"""
    L = [(int(m) * 60 + float(s), x) for m, s, x in re.findall(r'\[(\d+):(\d\d(?:\.\d+)?)\]\s*([^\n]*)', h.split('=====')[0])]
    out = []
    for i, (t, x) in enumerate(L):
        W, end = words(x), L[i + 1][0] if i + 1 < len(L) else t + 3
        n, k = sum(map(len, W)) or 1, 0
        for w in W:
            out.append((w, t + (end - t) * .85 * k / n))
            k += len(w)
    return out


def compare(U, h):
    """what the script says and the ear did not write down in the same words: [(kind, script words, heard words, when)]"""
    import difflib
    S, H = [w for _, _, say, _ in U for x in say for w in words(x)], heard_words(h)
    M = difflib.SequenceMatcher(None, S, [w for w, _ in H], autojunk=False)
    return S, H, M, [(k, ' '.join(S[a:b]), ' '.join(w for w, _ in H[c:d]), round(H[min(c, len(H) - 1)][1], 1)) for k, a, b, c, d in M.get_opcodes() if k != 'equal']


def align(pcm, sr, U, h):
    """[(key, start, turn, end)] in seconds. Each boundary is the longest pause near where the ear heard the next words begin"""
    S, H, M, _ = compare(U, h)
    at, prev = {}, 0
    for a, b, n in M.get_matching_blocks():
        for i in range(n):
            at[a + i] = H[b + i][1]
    def when(i):
        for d in range(6):   # the word itself, or one just after it, a little earlier
            if i + d in at:
                return at[i + d] - .25 * d
        raise RuntimeError(f'the start of “{" ".join(S[i:i + 5])}” was not heard')
    sil, a, z = B.pauses(pcm, sr, .2)
    def snap(t):
        c = [p for p in sil if -2.2 <= p[1] - t <= 2.2]
        if not c:
            raise RuntimeError(f'no pause near {t:.1f} s')
        return max(c, key=lambda p: min(p[1] - p[0], 1.6) - .28 * abs(p[1] - t))
    out, i = [], 0
    for n, (key, _, say, turn) in enumerate(U):
        k0 = i
        kt = i + sum(len(words(x)) for x in say[:turn])
        i += sum(len(words(x)) for x in say)
        p = (0, a) if n == 0 else snap(when(k0))
        q = snap(when(kt)) if turn else p
        if out:   # something said between two stories that nobody wrote (a stage direction read aloud) belongs to neither
            extra = [c for k, a0, b0, c, e in M.get_opcodes() if k in ('insert', 'replace') and a0 == k0 and e - c > b0 - a0 + 1]
            out[-1][3] = snap(H[extra[0]][1])[0] if extra else p[0]
        out.append([key, p[1], q[1] if turn else None, z, q[0] if turn else None])
    return out


# ---------- one recording out of the readings ----------
LEVEL = {'sad': -18.0, 'poem': -17.3, 'verse': -17.0}   # dB of the talk itself; everything else -16.5. A quiet story stays a little quieter
GAP = .9


def level(x):
    import numpy as np
    loud = x[np.abs(x) > 200]
    return 20 * np.log10(np.sqrt((loud ** 2).mean()) / 32768)


def join(ds, raw, outdir=None):
    """data/audio/brief-DATE.mp3 and .json from talk/out/*.json (what was heard) and the raw readings"""
    import glob, numpy as np
    d, sr, got, outdir = talk(ds), 24000, {}, outdir or B.OUT
    tone, day = {p['key']: p['tone'] for p in d['posts']}, json.load(open(os.path.join(B.DATA, f'day-{ds}.json'), encoding='utf-8'))
    say = {k: ' '.join(x) for k, _, x, _ in units(d, ['hello', *tone, 'bye'])}
    for f in sorted(glob.glob(os.path.join('talk', 'out', '*.json'))):
        r, name = json.load(open(f, encoding='utf-8')), os.path.basename(f)[:-5]
        src = os.path.join(raw, f'raw-{name}.flac')
        if not r.get('heard') or not os.path.exists(src):
            continue
        pcm = unflac(src)
        for key, a, t, z, te in align(pcm, sr, units(d, r['keys']), r['heard']):
            if key in (r.get('not') or []):
                continue
            x = np.frombuffer(pcm[2 * int(max(0, a - .05) * sr):2 * int((z + .09) * sr)], '<i2').astype('float64')
            n = int(.012 * sr)   # soft edges: no click where a story was cut out
            x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
            g = min(4, max(-4, LEVEL.get(tone.get(key), -16.5) - level(x)))
            x = x * 10 ** (g / 20)
            top = 32768 * 10 ** (-1 / 20)
            over = np.abs(x) > top * .8   # the few peaks above bend instead of breaking
            x[over] = np.sign(x[over]) * (top * .8 + top * .2 * np.tanh((np.abs(x[over]) - top * .8) / (top * .2)))
            got[key] = (x, t - a + .05 if t else None, round(float(g), 1), name)
    order = ['hello', *tone, 'bye']
    miss = [k for k in order if k not in got]
    if miss:
        raise RuntimeError(f'not read yet: {", ".join(miss)}')
    import day3
    mark = {p['key']: day3.face_mark(p) for p in day3.posts_of(day)}
    out, meta, at = [], [], 0.0
    for k in order:
        x, t, g, name = got[k]
        gap = .3 if not meta else GAP
        out += [np.zeros(int(gap * sr)), x]
        at += int(gap * sr) / sr
        m = {'ch': k if k in ('hello', 'bye') else 'post', **({'to': k} if k in mark else {}), 't0': round(at + .03, 2)}
        if t:
            m['tt'] = round(at + t, 2)
        at += len(x) / sr
        meta.append({**m, 't1': round(at - .02, 2), 'say': say[k], **({'of': mark[k]} if k in mark else {})})
    pcm = np.clip(np.concatenate(out + [np.zeros(int(.6 * sr))]), -32767, 32767).astype('<i2').tobytes()
    mp3 = os.path.join(outdir, f'brief-{ds}.mp3')
    B.to_mp3(pcm, sr, mp3, f'Sutras briefing, {ds}')
    info = {'date': ds, 'dur': round(len(pcm) / 2 / sr, 2), 'voice': B.VOICE, 'model': B.MODEL, 'speed': 1.0, 'src': 'talk', 'size': os.path.getsize(mp3), 'parts': meta}
    json.dump(info, open(os.path.join(outdir, f'brief-{ds}.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{ds}: {info["dur"]:.0f} s, {len(meta)} parts, {info["size"] // 1024} KB; gains {({k: v[2] for k, v in got.items()})}')
    return 0


def proof(ds):
    """the finished recording heard once more, as a listener gets it: talk/out/proof-N.json, about eight minutes each"""
    key, J, mp3 = os.environ.get('GEMINI_API_KEY', '').strip(), json.load(open(os.path.join(B.OUT, f'brief-{ds}.json'), encoding='utf-8')), os.path.join(B.OUT, f'brief-{ds}.mp3')
    d, cut, at = talk(ds), [[]], 0
    for p in J['parts']:
        if cut[-1] and p['t1'] - cut[-1][0]['t0'] > 480:
            cut.append([])
        cut[-1].append(p)
    for n, C in enumerate(cut):
        f, a, z = os.path.join('talk', 'out', f'proof-{n}.mp3'), max(0, C[0]['t0'] - .3), C[-1]['t1'] + .3
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-i', mp3, '-t', str(z - a), '-c', 'copy', f], check=True)
        h, U = hear(f, key), units(d, [p.get('to') or p['ch'] for p in C])
        os.remove(f)
        r = {'from': a, 'keys': [u[0] for u in U], 'heard': h}
        if h:
            _, _, M, D = compare(U, h)
            r.update(same=round(M.ratio(), 4), differs=D)
        json.dump(r, open(os.path.join('talk', 'out', f'proof-{n}.txt'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(n, r.get('same'), r.get('differs'))
    return 0


if __name__ == '__main__':
    if sys.argv[1] == 'read':
        sys.exit(read(sys.argv[2]))
    if sys.argv[1] == 'proof':
        sys.exit(proof(sys.argv[2]))
    if sys.argv[1] == 'join':
        sys.exit(join(*sys.argv[2:5]))
