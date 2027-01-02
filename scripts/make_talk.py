#!/usr/bin/env python3
"""The day's briefing, told by a wise friend: every story in its own words, length and tone (Shubham, 26 Dec 2026: "Everything looks
fine. So we should switch this to free key every morning, and the backup would be the paid one").

The writer hands the telling in with the day (`tell`, docs/FORMAT.md). scripts/import_day.py keeps the stories whose telling passed the
checker in data/audio/talk-DATE.json. .github/workflows/briefing.yml then runs, in this order:
  python3 scripts/make_talk.py DATE --read            the stories that no reading holds yet, with the FREE key. Four or five calls a morning
  python3 scripts/make_talk.py DATE --left            what is still not read, and whether the paid key may be asked (pay=yes)
  python3 scripts/make_talk.py DATE --claim           writes down in data/audio/paid.json what will be paid for, before the key is in reach
  python3 scripts/make_talk.py DATE --read --paid     only what this run wrote down, at Google's half-price tier (Flex), never at full price
  python3 scripts/make_talk.py DATE --have            are there enough stories for a briefing (hear=yes)
  python3 scripts/make_talk.py DATE --hear --share 2/8   every reading is heard by three open listeners: no key, no cost. Eight machines take a share each
  python3 scripts/make_talk.py DATE --hear            puts the shares together, and hears what no machine brought
  python3 scripts/make_talk.py DATE --second          FREE key: a second listener for the few stories the measure is least sure of. No answer in 100 seconds: the measure decides
  python3 scripts/make_talk.py DATE --mend            FREE key: a story that wasn't read whole, or not in the agreed voice, is asked for again. Twice at most
  python3 scripts/make_talk.py DATE --join            data/audio/brief-DATE.mp3 and .json, and a line in data/audio/recorded.json: which key read it

When the free key refuses. "Too fast", "busy", an error or no answer is waited out: the free key is asked again for FREE_WAIT minutes. "Today's
allowance is used up" and "this key is not valid" can't be waited out. After either, the paid key may read what is still missing ("first with the
free key, and then if anything goes bad, then the paid key", 26 December 2026).
Google counts its free day from midnight in California: 12:30 PM in India in summer, 1:30 PM in winter. A test in the afternoon takes from the next morning.
A story that was read is kept (reading-*.json, raw-*.flac, for every later run of that day) and never asked for again. The paid key is asked once for
a story, for at most MAX_RUPEES a day, and a story it lost is not paid for twice: the day goes out without it. A whole day of twenty stories would come
to about ₹32 (from January 2027), so when it must read everything, it reads the first fifteen and as many spares as the limit holds.
data/audio/KEYS.md counts for every month how often the paid key was used: he asked to see that.
One voice, Kore, always, with the accent of people here, in English as in Hindi ("there should be just one voice ... that we agreed", 30
December 2026). Google's voice has no setting for it, and says itself that an accent named in the few words of tone makes it drift. It takes the accent
from the first sentence of a story: so a story that opens in English is handed over with that opening in Hindi letters (spoken, lib/indian-english.tsv).
What still comes out in another accent or another voice is heard here (manner), read again, and else left out: it is never on air.
A Sanskrit verse is a part of its own, taken from the post's verse letter by letter and recited (RECITE), so Hindi habits don't clip it: read in
the friend's tone it lost its last short a (kadachan for kadachana). Five ways were tried on 26 December and two listeners put this one first.
"""
import base64, glob, hashlib, io, json, os, re, subprocess, sys, time, urllib.error, urllib.request, wave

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
RECITE = 'a Sanskrit scholar reciting a verse slowly, every syllable sounded in full with its short final a, long vowels held, consonants crisp'
RAW = os.environ.get('SUTRAS_RAW', '/tmp/raw')
READ_SEC = 380        # seconds of talk in one reading, about: seven minutes with its pauses, so three readings a morning. Google's limit is near eleven
FREE_WAIT = 40        # minutes a busy free key is asked again and again before the paid one may come in. The day doesn't wait that long (scripts/together.py)
AT_ONCE = 4           # readings asked for side by side: one takes 3 to 4 minutes, and Google's free key answers a few a minute
MAX_RUPEES, RUPEES = 28, 95 * 9 / 1e6 * 25 * 1.17   # his limit for a day; what a second of talk costs at half price: ₹ a dollar, $ a million, tokens a second, silences
SAME = {'ये': 'यह', 'वो': 'वह', 'नहि': 'नहीं'}


# ---------- what is to be told ----------
def path(ds):
    return os.path.join(B.OUT, f'talk-{ds}.json')


def talk(ds):
    return json.load(open(path(ds), encoding='utf-8')) if os.path.exists(path(ds)) else {}


def write_talk(d):
    """from the day as it was handed in: the stories that may be told, in the day's order. The app never opens this file"""
    import day3
    V = lambda p: day3.L.for_voice(p) if day3.L.is_lesson(p) else p   # a lesson that overhears a scripture is recited like a shloka
    P = [{'key': p['key'], 'of': day3.face_mark(p), **{k: p['tell'][k] for k in ('tone', 'turn', 'say')},
          **({'verse': day3.verse_para(p), 'lines': p['verse']['lines']} if p['sub'] in ('shloka', 'shastra') and day3.verse_para(p) else {})}
         for p in map(V, day3.posts_of(d)) if isinstance(p.get('tell'), dict)]
    os.makedirs(B.OUT, exist_ok=True)
    with open(path(d['date']), 'w', encoding='utf-8') as f:
        f.write(json.dumps({'date': d['date'], 'hello': d.get('hello'), 'bye': d.get('bye'), 'posts': P}, ensure_ascii=False, indent=1))


def units(d):
    """every story with the parts the voice gets: {key, tone, turn, parts: [(style, text)], says: [paragraphs], id}. hello and bye are two more"""
    out = []
    for p in [{'key': 'hello', 'tone': 'friend', 'say': [d.get('hello')]}, *(d.get('posts') or []), {'key': 'bye', 'tone': 'friend', 'say': [d.get('bye')]}]:
        say, v = [B.plain(re.sub('[“”]', '', x or '')) for x in p['say']], p.get('verse') or 0
        if not any(say):
            continue
        cut = [say[:v - 1], say[v - 1:v], say[v:]] if v else [say]
        parts = [(RECITE if v and i == 1 else TONES[p['tone']], recited(p['lines']) if v and i == 1 else ' <short pause> '.join(x)) for i, x in enumerate(cut) if x]
        out.append({'key': p['key'], 'tone': p['tone'], 'turn': p.get('turn') or 0, 'says': say, 'verse': v, 'parts': parts,
                    'id': hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()[:12]})
    return out


INDIAN, OPENING = {}, 5   # English words in Hindi letters; so many English words in a row at its start turn a story American


def indian(text):
    """English in Hindi letters: “think about it” as थिंक अबाउट इट. The voice then says it as people here do"""
    if not INDIAN:
        f = os.path.join(B.ROOT, 'lib', 'indian-english.tsv')
        INDIAN.update(x.rstrip('\n').split('\t') for x in open(f, encoding='utf-8') if x[0] != '#' and '\t' in x)

    def word(w):
        x = w.lower().replace('’', "'")
        if x in INDIAN:
            return INDIAN[x]
        if x.endswith("'s") and word(x[:-2]) != x[:-2]:
            y = word(x[:-2])
            return y + ('ज़' if y[-1] in 'ािीुूेैोौॉ' else '्स')
        if len(x) > 6:   # weeknight: week and night
            for k in sorted(range(3, len(x) - 2), key=lambda k: abs(2 * k - len(x))):
                if x[:k] in INDIAN and x[k:] in INDIAN:
                    return INDIAN[x[:k]] + INDIAN[x[k:]]
        return w
    return re.sub(r"[A-Za-z][A-Za-z'’]*", lambda m: word(m.group(0)), re.sub(r'(?<=[A-Za-z])-(?=[A-Za-z])', ' ', text))


def spoken(parts, whole=False):
    """the parts of a story as they go to the voice. A part takes its accent from its first sentence and keeps it to its end, in Hindi too: on 29 and 30 December
    2026 nineteen of the twenty-one that opened with a long line of English turned American, and none of the others. So an opening in English is written in Hindi letters"""
    out = []
    for style, t in parts:
        head = re.match(r"[^\u0900-\u097f]*", t).group(0)
        if whole:
            t = '<short pause>'.join(indian(x) for x in t.split('<short pause>'))
        elif len(re.findall(r"[A-Za-z][A-Za-z'’]*", head.replace('<short pause>', ' '))) >= OPENING:
            a, sep, b = t.partition('<short pause>')
            t = indian(a) + sep + b
        out.append((style, t))
    return out


def recited(lines):
    return ' '.join(B.plain(x) for x in lines)


def sec(us):
    return sum(B.likely_sec(' '.join(u['says'])) for u in us)


# ---------- the readings that exist: raw-NAME.flac, the sound; reading-NAME.json, what is in it, which key read it, what was heard ----------
def kept():
    out = {}
    for f in sorted(glob.glob(os.path.join(RAW, 'reading-*.json'))):
        r = json.load(open(f, encoding='utf-8'))
        if os.path.exists(os.path.join(RAW, f'raw-{r["name"]}.flac')):
            out[r['name']] = r
    return out


def keep(r):
    with open(os.path.join(RAW, f'reading-{r["name"]}.json'), 'w', encoding='utf-8') as f:
        json.dump(r, f, ensure_ascii=False)


def missing(ds):
    have = {i for r in kept().values() for _, i in r['has']}
    return [u for u in units(talk(ds)) if u['id'] not in have]


def grouped(us):
    """stories side by side in readings of about READ_SEC each"""
    n = max(1, round(sec(us) / READ_SEC))
    out, tot, run = [[] for _ in range(n)], sec(us) or 1, 0
    for u in us:
        out[min(n - 1, int(n * (run + sec([u]) / 2) / tot))].append(u)
        run += sec([u])
    return [x for x in out if x]


# ---------- asking ----------
def ask(url, body, key, timeout=900):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method='POST', headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.load(r), {k.lower(): v for k, v in r.headers.items()}


def verdict(e):
    """(what a refusal means, Google's words): 'spent' today's free allowance is gone or the key is no good; 'busy' waiting may help; 'wrong' the request itself is refused"""
    if not isinstance(e, urllib.error.HTTPError):
        return ('lost' if isinstance(e, (TimeoutError, OSError)) and 'timed out' in str(e) else 'busy'), str(e)[:200]
    try:
        x = json.loads(e.read().decode())['error']
    except Exception:
        x = {}
    say, more = str(x.get('message', e))[:300], json.dumps(x.get('details', ''))
    if e.code in (401, 403) or 'API_KEY_INVALID' in more or 'API key not valid' in say:
        return 'spent', say
    if e.code == 429:
        return ('spent' if re.search(r'per ?day', more + say, re.I) else 'busy'), say
    return ('busy' if e.code >= 500 else 'wrong'), say


def request(us, flex=False, whole=False):
    body = {'contents': [{'role': 'user', 'parts': [{'text': t + '\n', 'speech_metadata': {'style': s}} for u in us for s, t in spoken(u['parts'], whole)]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': B.VOICE}}}}}
    return {**body, 'service_tier': 'flex'} if flex else body


def sound(j):
    """the sound in an answer: 24,000 samples a second, or nothing when the voice stopped before its end"""
    c = (j.get('candidates') or [{}])[0]
    data = b''.join(base64.b64decode(p['inlineData']['data']) for p in (c.get('content') or {}).get('parts') or [] if p.get('inlineData'))
    if data[:4] == b'RIFF':
        with wave.open(io.BytesIO(data)) as w:
            data = w.readframes(w.getnframes())
    return data if c.get('finishReason') in ('STOP', None) else b''


def read(ds, paid=False, only=None, tag=''):
    """ask for what no reading holds yet. Returns why it stopped: '' when nothing is missing"""
    key = os.environ.get('GEMINI_API_KEY', '').strip()
    us = only if only is not None else missing(ds)
    if paid:
        mine = {i for x in B.ledger().get(ds) or [] if x.get('run') == run_id() for i in x.get('ids') or []}
        us = [u for u in us if u['id'] in mine]
    if not us:
        return ''
    if not key:
        return 'spent'
    os.makedirs(RAW, exist_ok=True)
    end, off = time.time() + 60 * float(os.environ.get('SUTRAS_WAIT', FREE_WAIT if not paid else 45)), []   # off: an answer that ends the asking for everybody

    def one(g):
        what = ''
        for n in range(4 if paid else 60):
            if off:
                return off[0]
            try:
                j, h = ask(B.ENDPOINT.format(B.MODEL), request(g, paid, only is not None), key, 1200 if paid else 420)
                pcm, tier = sound(j), str((j.get('usageMetadata') or {}).get('serviceTier') or h.get('x-gemini-service-tier') or '')
                if len(pcm) > 48000 * .6 * sec(g):
                    name = f'{"p" if paid else "f"}{tag}{int(time.time()) % 10 ** 7}{g[0]["id"][:3]}'
                    flac(pcm, os.path.join(RAW, f'raw-{name}.flac'))
                    keep({'name': name, 'by': 'paid' if paid else 'free', 'tier': tier, 'has': [[u['key'], u['id']] for u in g], 'sec': round(len(pcm) / 48000, 1), 'at': now(), 'run': run_id()})
                    print(f'read with the {"paid key, " + (tier or "tier not told") if paid else "free key"}: {", ".join(u["key"] for u in g)} ({len(pcm) / 48000:.0f} s)', flush=True)
                    if paid and tier and tier.lower() != 'flex':
                        print('::error::The paid key was answered at another tier than Flex. Nothing more is asked of it.')
                        off.append('wrong')
                        return 'wrong'
                    return ''
                what, say = 'lost' if paid else 'busy', f'only {len(pcm) / 48000:.0f} s of sound came back'
            except Exception as e:
                what, say = verdict(e)
            print(f'{"paid" if paid else "free"} key: {what}: {say}', flush=True)
            if what in ('spent', 'wrong'):
                off.append(what)
                return what
            if what == 'lost' and paid:
                return what
            nap = 60 * (n + 1) if paid else min(180, 30 * 2 ** n)
            if time.time() + nap > end:
                return what
            time.sleep(nap)
        return what
    from concurrent.futures import ThreadPoolExecutor
    todo, ends = grouped(us), []
    if paid:   # the first answer shows whether it really is half price; only then the rest
        ends.append(one(todo.pop(0)))
    with ThreadPoolExecutor(AT_ONCE) as pool:
        ends += pool.map(one, todo)
    return next((x for x in ('wrong', 'spent', 'busy', 'lost') if x in ends), '')


def run_id():
    return os.environ.get('GITHUB_RUN_ID', 'by hand')


def now():
    import day3
    return day3.datetime.now(day3.IST).isoformat(timespec='seconds')


# ---------- the paid key: only for what the free one could not read, written down first ----------
def payable(ds):
    """the stories the paid key may be asked for now: not read, not paid for before, together within his limit for a day"""
    L = B.ledger().get(ds) or []
    was, left = {i for x in L for i in x.get('ids') or []}, MAX_RUPEES - sum(x.get('rupees', 0) for x in L)
    out, spend = [], 0
    for u in sorted(missing(ds), key=lambda u: u['key'] not in ('hello', 'bye')):   # then in the day's order: the first fifteen, and what falls out is a spare
        c = sec([u]) * RUPEES
        if u['id'] not in was and spend + c <= left:
            out.append(u)
            spend += c
    return out, round(spend, 1)


def claim(ds):
    us, rs = payable(ds)
    if not us:
        return 1
    L = B.ledger()
    L.setdefault(ds, []).append({'at': now(), 'run': run_id(), 'tier': 'flex', 'rupees': rs, 'ids': [u['id'] for u in us], 'stories': [u['key'] for u in us]})
    with open(B.LEDGER, 'w', encoding='utf-8') as f:
        f.write(json.dumps(dict(sorted(L.items())), indent=1, ensure_ascii=False) + '\n')
    print(f'{ds}: {len(us)} stories written down for the paid key, about ₹{rs} at the most')
    return 0


# ---------- hearing ----------
def flac(pcm, out, sr=24000):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', out], input=pcm, check=True)


def unflac(f, sr=24000):
    return subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout


def pieces(pcm, most=24):
    """a reading cut in its pauses into bits of up to `most` seconds: a listener that gets more at once leaves sentences out"""
    sil, a, z = B.pauses(pcm, 24000, .25)
    cut = [max(0, a - .1)]
    while z - cut[-1] > most:
        c = [(x + y) / 2 for x, y in sil if cut[-1] + 6 < (x + y) / 2 <= cut[-1] + most] or [cut[-1] + most]
        cut.append(c[-1])
    return list(zip(cut, cut[1:] + [min(len(pcm) / 48000, z + .2)]))


PHONES = 'facebook/wav2vec2-lv-60-espeak-cv-ft'      # an open listener that writes down every sound, and never skips or guesses a word
ACCENT = 'Jzuluaga/accent-id-commonaccent_ecapa'     # an open listener that tells sixteen accents of English apart, Indian among them; it needs no words
SPEAKER = 'speechbrain/spkrec-ecapa-voxceleb'        # an open listener that tells voices apart
_IPA = {'k': 'kɡgqxɣc', 'n': 'nŋɲɳ', 's': 'szʃʒɕʑʂʐçɟ', 't': 'tdʈɖθðɾ', 'p': 'pbfvwβʋɸ', 'm': 'mɱ', 'r': 'rɹɽʁɻɚɝ', 'l': 'lɭʎɫ'}
_IPA = {c: b for b, cs in _IPA.items() for c in cs}


def hear(ds, share=None):
    """how every reading sounds, whatever its words: ph [[second, sound]], win [[second, how Indian, first guess, who, pitch]], a window every two seconds.
    share (k, n): this machine hears every n-th piece from the k-th on, and writes sound-NAME-PIECE.json; without it the shares are put together, and a
    piece that no machine brought is heard here"""
    import numpy as np
    todo, count, whole = [], 0, []
    for r in kept().values():
        if r.get('ph'):
            continue
        bits = pieces(unflac(os.path.join(RAW, f'raw-{r["name"]}.flac')))
        whole.append((r, len(bits)))
        for i, (a, z) in enumerate(bits):
            count += 1
            f = os.path.join(RAW, f'sound-{r["name"]}-{i}.json')
            if not os.path.exists(f) and (not share or count % share[1] == share[0] % share[1]):
                todo.append((r['name'], a, z, f))
    if todo:
        listen(todo)
    for r, n in [] if share else whole:
        J = [json.load(open(os.path.join(RAW, f'sound-{r["name"]}-{i}.json'), encoding='utf-8')) for i in range(n)]
        r['ph'], r['win'] = [x for j in J for x in j['ph']], [x for j in J for x in j['win']]
        keep(r)
        print(f'{r["name"]}: {len(r["ph"])} sounds, {len(r["win"])} looks at the voice', flush=True)
    return 0


def ears():
    """the three listeners, open models that need no key"""
    from huggingface_hub import hf_hub_download
    from speechbrain.inference.classifiers import EncoderClassifier
    from transformers import Wav2Vec2FeatureExtractor, Wav2Vec2ForCTC
    t0 = time.time()
    fe, ph = Wav2Vec2FeatureExtractor.from_pretrained(PHONES), Wav2Vec2ForCTC.from_pretrained(PHONES).eval()
    V = {v: k for k, v in json.load(open(hf_hub_download(PHONES, 'vocab.json'), encoding='utf-8')).items()}
    acc = EncoderClassifier.from_hparams(ACCENT, savedir='/tmp/ear-accent')
    spk = EncoderClassifier.from_hparams(SPEAKER, savedir='/tmp/ear-speaker')
    names = [acc.hparams.label_encoder.ind2lab[i] for i in range(len(acc.hparams.label_encoder.ind2lab))]
    print(f'listeners ready in {time.time() - t0:.0f} s', flush=True)
    return fe, ph, V, acc, spk, names


def listen(todo):
    import librosa
    import numpy as np
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    fe, ph, V, acc, spk, names = ears()
    sounds, used = {}, [0, 0]
    for name, a, z, f in todo:
        if name not in sounds:
            sounds[name] = np.frombuffer(unflac(os.path.join(RAW, f'raw-{name}.flac'), 16000), '<i2').astype('float32') / 32768
        lo, t1 = sounds[name][int(a * 16000):int(z * 16000)], time.time()
        with torch.no_grad():
            ids = ph(**fe(lo, sampling_rate=16000, return_tensors='pt')).logits[0].argmax(-1).tolist()
        out = {'ph': [[round(float(a + n * .02), 2), V[k]] for n, k in enumerate(ids) if k > 3 and (n == 0 or ids[n - 1] != k)], 'win': []}
        used[0], t1 = used[0] + time.time() - t1, time.time()
        at = np.arange(0, max(.1, len(lo) / 16000 - 2), 2)
        full = [t for t in at if t + 4 <= len(lo) / 16000]
        looks = {}
        for G in [full] + [[t] for t in at if t not in full]:   # those of one length together: four times as quick
            if len(G):
                y = torch.tensor(np.stack([lo[int(t * 16000):int(t * 16000) + min(64000, len(lo) - int(t * 16000))] for t in G]))
                with torch.no_grad():
                    looks.update(zip(G, zip(acc.classify_batch(y)[0], spk.encode_batch(y)[:, 0])))
        for t in at:
            x, (A, S) = lo[int(t * 16000):int((t + 4) * 16000)], looks[t]
            f0, loud = librosa.yin(x, fmin=80, fmax=400, sr=16000), librosa.feature.rms(y=x)[0]
            n = min(len(f0), len(loud))
            f0 = f0[:n][loud[:n] > loud.max() * .2]
            out['win'].append([round(float(a + t), 2), round(float(A[names.index('indian')]), 3), names[int(A.argmax())], [round(float(v), 3) for v in S / S.norm()], round(float(np.median(f0)), 1)])
        used[1] += time.time() - t1
        with open(f, 'w', encoding='utf-8') as g:
            json.dump(out, g, ensure_ascii=False)
    print(f'{len(todo)} pieces: sounds {used[0]:.0f} s, voice {used[1]:.0f} s', flush=True)


def own(ds, r):
    """the stories a reading holds, or none when the day's words have changed since"""
    all_ = {u['id']: u for u in units(talk(ds))}
    return [all_[i] for _, i in r['has']] if all(i in all_ for _, i in r['has']) else []


_CLASS = {'k': 'क', 'n': 'न', 's': 'स', 't': 'त', 'p': 'प', 'm': 'म', 'r': 'र', 'l': 'ल'}


def hard(ph):
    """the hard sounds out of what voice() wrote down: [(second, one of k n s t p m r l)]"""
    out = [(t, 's' if re.search('[ʃʒʂʐɕʑ]', x) else next((_IPA[y] for y in x if y in _IPA), '')) for t, x in ph]
    return [x for x in out if x[1]]


def follow(U, ph):
    """what was really said, as words with their times: the script laid along the sounds, one whole reading at once. A word of the script that was sounded comes
    out as it is written, whatever else was sounded comes out as bare sounds, and what is missing is missing. A listener of words loses its way: on 29 December
    2026 it passed over the first lines of a story, its edge was guessed, and those lines went out at the end of the story before it"""
    import numpy as np
    script, S = [], ''   # every word as written, and its sounds
    for u, x in enumerate(U):
        for para in x['says']:
            for w in words(para):
                b = bones(w) if re.search('[\u0900-\u097f]', w) else ''.join(bones(y) for y in words(indian(w))) or bones(w)
                script.append((w, len(S), len(S) + len(b)))
                S += b
    H = hard(ph)
    n, m = len(S), len(H)
    if not n or not m:
        return []
    A, B_ = np.frombuffer(S.encode(), 'uint8'), np.frombuffer(''.join(x for _, x in H).encode(), 'uint8')
    OPEN, ON, far = 1.6, .3, -1e9            # a gap costs to begin and little to go on: a sentence left out or put in is one gap, not a hundred slips
    col = np.arange(m + 1) * ON
    both, miss, more = np.full(m + 1, far), np.full(m + 1, far), -OPEN - col
    both[0], more[0] = 0, far
    way = np.zeros((3, n + 1, m + 1), 'int8')   # for each of the three, which of them came before: 0 both, 1 the script's sound is missing, 2 a sound too many
    way[2, 0, 2:] = 2
    for i in range(1, n + 1):
        three = np.stack([both, miss, more])
        b0, k0 = three.max(0), three.argmax(0)
        nb = np.full(m + 1, far)
        nb[1:] = b0[:-1] + np.where(B_ == A[i - 1], 1.0, -1.0)
        way[0, i, 1:] = k0[:-1]
        nm, on = np.maximum(both - OPEN - ON, miss - ON), miss > both - OPEN
        way[1, i] = np.where(on, 1, 0)
        top = np.maximum(nb, nm)
        run = np.maximum.accumulate(top - OPEN + col)
        ny = np.full(m + 1, far)
        ny[1:] = run[:-1] - col[1:]
        way[2, i, 1:] = np.where(top[:-1] - OPEN - ON >= ny[1:] - 1e-9, np.where(nb[:-1] >= nm[:-1], 0, 1), 2)
        both, miss, more = nb, nm, ny
    at, i, j, k = [-1] * n, n, m, int(np.argmax([both[m], miss[m], more[m]]))
    while i > 0 or j > 0:
        k = 2 if i == 0 else 1 if j == 0 else k
        was = way[k, i, j]
        if k == 0:
            i, j = i - 1, j - 1
            at[i] = j
        elif k == 1:
            i -= 1
        else:
            j -= 1
        k = int(was)
    good = np.array([at[k] >= 0 and S[k] == H[at[k]][1] for k in range(n)], 'float64')
    c = np.concatenate([[0], np.cumsum(good)])
    near = [(c[min(n, k + 7)] - c[max(0, k - 6)]) / (min(n, k + 7) - max(0, k - 6)) for k in range(n)]   # how well the script is heard around a sound
    out, used, last = [], set(), None
    for w, p, q in script:
        mine = [at[k] for k in range(p, q) if at[k] >= 0 and near[k] >= .5]
        if p == q:   # a word with no hard sound (I, a, या) goes with the one before it
            if last:
                out.append([last[1], last[1] + .02, w])
            continue
        last = None
        if len(mine) * 2 >= q - p:
            last = [H[mine[0]][0], H[mine[-1]][0] + .08, w]
            out.append(last)
            used |= set(mine)
    k = 0
    while k < m:   # what was sounded and not written: six sounds or more in a row, one or two of them alike by chance
        if k in used:
            k += 1
            continue
        z, seen = k, 0
        for y in range(k, m):
            seen = seen + 1 if y in used else 0
            if seen > 2:
                break
            z = z if seen else y
        if sum(y not in used for y in range(k, z + 1)) >= 6:
            for x in range(k, z + 1, 3):
                g = [y for y in range(x, min(x + 3, z + 1)) if y not in used]
                if g:
                    out.append([H[g[0]][0], H[g[-1]][0] + .08, ''.join(_CLASS[H[y][1]] for y in g)])
        k = z + 1
    return sorted(out, key=lambda w: w[0])


_ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()


def number(n):
    """a figure the ear wrote, as it is spoken; a year before 2000 goes in two halves"""
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + (' ' + _ONES[n % 10] if n % 10 else '')
    if 1100 < n < 2000 and n % 100:
        return number(n // 100) + ' ' + number(n % 100)
    for k, w in ((10 ** 7, 'crore'), (10 ** 5, 'lakh'), (1000, 'thousand'), (100, 'hundred')):
        if n >= k:
            return number(n // k) + ' ' + w + (' ' + number(n % k) if n % k else '')


def words(t):
    """the words of a text in a form two spellings share: no nukta or marks, small letters, a number word by word"""
    t = re.sub(r'(?<=\d),(?=\d)', '', t)
    t = re.sub(r'(\d+)(?:st|nd|rd|th|%)?', lambda m: f' {number(int(m.group(1)[:9]))} ', t)
    t = re.sub(r'<[^>]+>', ' ', t).lower().replace('’', "'").replace('\u093c', '').replace('ँ', 'ं').replace('-', ' ')
    t = re.sub('[\u0958-\u095f]', lambda m: 'कखगजडढफय'[ord(m.group(0)) - 0x958], t)
    return [SAME.get(w, w) for w in re.findall(r"[a-z0-9']+|[\u0900-\u0963\u0970-\u097f]+", t)]


_DEVA = {c: b for b, cs in {'k': 'कखगघ', 'n': 'ङञणन', 's': 'चछजझशषस', 't': 'टठडढतथदध', 'p': 'पफबभव', 'm': 'म', 'r': 'र', 'l': 'लळ'}.items() for c in cs}
_LAT = (('tion', 'sn'), ('sion', 'sn'), ('ture', 'sr'), ('ch', 's'), ('sh', 's'), ('ph', 'p'), ('th', 't'), ('gh', ''), ('ck', 'k'), ('wh', 'p'), ('qu', 'kp'), ('x', 'ks'), ('ce', 's'), ('ci', 's'), ('cy', 's'),
        ('ge', 's'), ('kn', 'n'), ('wr', 'r'))


def bones(w):
    """the hard sounds of a word, the same for a word written in either script: “doctor” and “डॉक्टर” are both tktr"""
    if re.search('[\u0900-\u097f]', w):
        o = ''.join(_DEVA.get(c, 'n' if c == 'ं' else '') for c in w)
    else:
        w = re.sub('[^a-z]', '', w)
        for a, b in _LAT:
            w = w.replace(a, b)
        o = re.sub('[aeiouyh]', '', w).translate(str.maketrans('cqgwvfzjdb', 'kkkpppsstp'))
    return re.sub(r'(.)\1+', r'\1', o)


def match(U, W):
    """the script and what was heard, sound against sound: (sounds of the script with (unit, paragraph, word no.), sounds heard with their word, the blocks that differ)"""
    import difflib
    a, ia, b, ib, n = '', [], '', [], 0
    for u, x in enumerate(U):
        for q, para in enumerate(x['says']):
            for w in words(para):
                s = bones(w)
                a, ia = a + s, ia + [(u, q, n)] * len(s)
                n += 1
    for i, (_, _, w) in enumerate(W):
        for y in words(w):
            s = bones(y)
            b, ib = b + s, ib + [i] * len(s)
    return a, ia, b, ib, difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()


def regions(ops, bridge=3):
    """the places where the two differ, joined when only a sound or three between them agree by chance: (from, to) in the script, (from, to) in what was heard"""
    out = []
    for n, (k, i, j, c, d) in enumerate(ops):
        if k == 'equal':
            continue
        if out and i - out[-1][1] <= bridge:
            out[-1] = [out[-1][0], j, out[-1][2], d]
        else:
            out.append([i, j, c, d])
    return out


EXTRA, GONE = 6, 10   # sounds in a row: that many heard (three between two stories) and not written is something the voice added; that many written and not heard is something it left out. In four whole mornings the most by chance was 6


def around(ops, ia, ib, u, v, end):
    """a verse (paragraph v of story u) stands between two places that were surely heard: ((sound, word) before it, (sound, word) after it)"""
    here = [x for x, (y, q, _) in enumerate(ia) if (y, q) == (u, v)]
    if not here:
        return None
    sure = [(i + x, ib[c + x]) for k, i, j, c, d in ops if k == 'equal' and j - i >= 3 for x in range(j - i)]
    return max((y for y in sure if y[0] < here[0]), default=(-1, -1)), min((y for y in sure if y[0] > here[-1]), default=(len(ia), end))


def slips(a, b):
    """how many sounds must be put in, taken out or changed to make one row of sounds into the other"""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return row[-1]


CLEAR = .25   # of the sounds of a verse may be spelt otherwise; when more is, the listener was lost and nothing is cut on its word


def strangers(script, W, sil):
    """what the voice added around or inside a verse: [(from, to, words)]. A listener spells Sanskrit as best it can, so no word is judged alone. The
    voice speaks between two pauses. Such a stretch goes only when nearly all its sounds are too many: a line of the verse that was badly spelt, or
    not written down, leaves as big a hole when it is taken away"""
    cuts, W = [], [(a, b, w, ''.join(bones(x) for x in words(w))) for a, b, w in W]
    far = lambda ws: slips(script, ''.join(w[3] for w in ws))
    for _ in range(3):
        lots = {}
        for w in W:   # the stretch a word stands in: the last pause that was over before its middle
            lots.setdefault(max((k for k, p in enumerate(sil) if (p[0] + p[1]) / 2 <= (w[0] + w[1]) / 2), default=-1), []).append(w)
        keys, now, best = sorted(lots), far(W), None
        for i in range(len(keys)):
            for j in range(i, min(len(keys), i + 4)):
                run = [w for k in keys[i:j + 1] for w in lots[k]]
                n = sum(len(w[3]) for w in run)
                if n < 3 or len(run) == len(W) or keys[i] < 0 or keys[j] + 1 >= len(sil):
                    continue
                gain = now - far([w for w in W if w not in run])
                if gain >= max(4, .8 * n) and now - gain <= CLEAR * len(script) and (best is None or gain - .4 * n > best[0]):
                    best = (gain - .4 * n, sil[keys[i]], sil[keys[j] + 1], run)
        if not best:
            break
        _, p, r, run = best
        cuts.append((round(float((p[0] + p[1]) / 2), 3), round(float((r[0] + r[1]) / 2), 3), ' '.join(w[2] for w in run)))
        W = [w for w in W if w not in run]
    return cuts


def judge(pcm, U, W, sr=24000):
    """{key: {a, t, z: seconds where it starts, turns and ends, cut: [(from, to)] what the voice added, same: how much was heard, why: what is wrong with it}}"""
    a, ia, b, ib, ops = match(U, W)
    sil, first, last = B.pauses(pcm, sr, .2)
    at = {}
    for k, i, j, c, d in ops:
        if k == 'equal' and j - i >= 3:
            for x in range(j - i):
                at.setdefault(ia[i + x][2], W[ib[c + x]][0])
    starts, n = [], 0   # word number where each paragraph of each unit begins
    for u, x in enumerate(U):
        for q, para in enumerate(x['says']):
            starts.append((u, q, n))
            n += len(words(para))
    def when(i):
        for d in range(9):
            if i + d in at:
                return at[i + d] - .28 * d
        return None
    said = {}   # when the last words of a story were surely heard: the next one can't begin before that
    for k, i, j, c, d in ops:
        if k == 'equal' and j - i >= 3:
            w = W[ib[d - 1]]
            said[ia[j - 1][0]] = (ia[j - 1][2], min(w[1], w[0] + 1.2))
    ends_at = {u: n - 1 for (u, q, n) in [(starts[y + 1][0] - 1, 0, starts[y + 1][2]) for y in range(len(starts) - 1) if starts[y + 1][1] == 0]}   # each story's last word number
    def snap(t, reach=2.6, after=-9):
        c = [p for p in sil if -reach <= p[1] - t <= reach and p[1] > after] or [p for p in sil if p[1] > after][:1] * (after > 0)
        return max(c, key=lambda p: min(p[1] - p[0], 1.6) - .28 * abs(p[1] - t)) if c else None
    out = {x['key']: {'same': 0, 'cut': [], 'why': ''} for x in U}
    edge = {}
    for u, q, i in starts:
        if q in (0, U[u]['turn']):
            t = when(i)
            before = said.get(u - 1, (0, 0)) if q == 0 else (0, 0)
            floor = before[1] - .15 if q == 0 and u and before[0] >= ends_at.get(u - 1, 1e9) - 2 else -9
            if (u, q) == (0, 0):
                edge[u, q] = (0.0, float(first))
            elif floor > 0 and U[u]['verse'] == 1:   # a story that begins with its verse begins where the one before ended, whatever the listener made of the first words
                edge[u, q] = next((p for p in sil if p[1] > floor and p[1] - p[0] > .3), None)
            else:
                edge[u, q] = snap(max(t, floor), after=floor) if t is not None else None
    for u, x in enumerate(U):
        if x['verse']:
            v, n = [when(i) for y, q, i in starts if (y, q) in ((u, x['verse'] - 1), (u, x['verse']))][:2] if x['verse'] < len(x['says']) else (None, None)
            out[x['key']]['verse'] = (v, n) if v and n else None
        o, p, t, z = out[x['key']], edge.get((u, 0)), edge.get((u, x['turn'])), edge.get((u + 1, 0)) if u + 1 < len(U) else (float(last), 0)
        if not p or not z or x['turn'] and not t:
            o['why'] = 'its edges were not found'
            continue
        o.update(a=float(p[1]), z=float(z[0]), t=float(t[1]) if x['turn'] else None)
    tot, got = {}, {}
    for u, _, _ in ia:
        tot[u] = tot.get(u, 0) + 1
    for k, i, j, c, d in ops:
        if k == 'equal':
            for x in range(i, j):
                got[ia[x][0]] = got.get(ia[x][0], 0) + 1
    held = []   # the places of the verses, judged by themselves
    for u, x in enumerate(U):
        if x['verse']:
            (i, p), (j, n) = around(ops, ia, ib, u, x['verse'] - 1, len(W)) or ((0, 0), (0, 0))
            held.append((i, j))
            for t0, t1, w in strangers(a[i + 1:j], W[p + 1:n], sil):
                out[x['key']].setdefault('added', []).append(w)
                for y in out.values():
                    if 'a' in y and y['a'] - 1.5 <= t0 <= y['z'] + 1.5:
                        y['cut'].append((t0, t1))
    for i, j, c, d in regions(ops):
        here, x = ia[min(i, len(ia) - 1)], None
        u = U[here[0]]
        if any(p < (i + j) / 2 < q for p, q in held):
            continue
        x = out[u['key']]
        if j - i - (d - c) >= GONE:
            x['why'] = x['why'] or f'about {(j - i) // 3} words were not heard near “{" ".join(words(u["says"][here[1]])[:4])}”'
        if d - c <= j - i:
            continue
        # what was heard and not written: the run of words without which the rest fits the script best
        between = any(ia[max(0, y - 1)][0] != ia[min(len(ia) - 1, y)][0] for y in range(max(1, i), min(len(ia), j + 1)))
        heard = sorted(set(ib[c:d]))
        ws = list(range(max(0, heard[0] - 4), min(len(W), heard[-1] + 5)))   # a few words around it too: a sentence that begins like the real one is matched one word late
        say = {y: ''.join(bones(z) for z in words(W[y][2])) for y in ws}
        import bisect, difflib
        script = a[max(0, i - (c - bisect.bisect_left(ib, ws[0]))):j + bisect.bisect_right(ib, ws[-1]) - d]
        fit = lambda run: difflib.SequenceMatcher(None, script, ''.join(say[y] for y in ws if y not in run), autojunk=False).ratio()
        def ends(run):   # what the voice said by itself stands between two pauses: it goes, and one pause stays
            t0, t1 = W[run[0]][0], W[run[-1]][1]
            p = min((p for p in sil if abs(p[1] - t0) < .9), key=lambda p: abs(p[1] - t0), default=None)
            r = min((r for r in sil if abs(r[0] - t1) < .9 and r[0] > t0), key=lambda r: abs(r[0] - t1), default=None)
            return (t0, t1, p, r) if p and r and r[0] > p[1] and r[0] - p[1] < t1 - t0 + 1.2 else (t0, t1, None, None)
        runs = [range(p, q + 1) for p in ws for q in ws if q >= p and sum(len(say[y]) for y in range(p, q + 1)) >= (3 if between else EXTRA)] if len(ws) < 70 else []
        runs = sorted(((round(fit(r), 3), -len(r), r) for r in runs), key=lambda x: x[:2], reverse=True)
        whole = fit(())
        runs = [r for r in runs if r[0] >= max(.8 if between else .9, whole + .03)]   # what is left must be the script again: a listener that turned a Hindi line into English is no added sentence
        run = next((r[2] for r in runs if r[0] >= runs[0][0] - .06 and ends(r[2])[2]), runs[0][2] if runs else None)
        if not run:
            if d - c - (j - i) >= 2 * EXTRA:
                x['why'] = x['why'] or f'something else was heard: “{" ".join(W[y][2] for y in heard[:12])}”'
            continue
        t0, t1, p, r = ends(run)
        if p:
            for y in out.values():
                if 'a' in y and y['a'] - 1.5 <= t0 <= y['z'] + 1.5:
                    y.setdefault('added', []).append(' '.join(W[k][2] for k in run))
                    y['cut'].append((round(float((p[0] + p[1]) / 2), 3), round(float((r[0] + r[1]) / 2), 3)))
        elif sum(len(say[y]) for y in run) >= 2 * EXTRA:
            x['why'] = x['why'] or f'the voice added “{" ".join(W[y][2] for y in run)}” and it can’t be cut out'
    for u, x in enumerate(U):
        o = out[x['key']]
        o['same'] = round(got.get(u, 0) / max(1, tot.get(u, 1)), 3)
        if not o['why'] and o['same'] < .72:
            o['why'] = f'only {o["same"]:.0%} of it was heard as written'
        if 'a' in o:   # an added bit at the very edge moves the edge, one in the middle is cut out
            for p, r in list(o['cut']):
                if r > o['z'] - .05 and p < o['z']:
                    o['z'] = float(max(s[0] for s in sil if s[0] <= p + .01)); o['cut'].remove((p, r))
                elif p < o['a'] + .05 and r > o['a']:
                    o['a'] = float(min(s[1] for s in sil if s[1] >= r - .01)); o['cut'].remove((p, r))
                elif r <= o['a'] or p >= o['z']:
                    o['cut'].remove((p, r))
    return out


FOREIGN, FIRST, SMALL, RUN, OTHER, LOW, HIGH = .25, .38, .41, 5, .78, 150, 250   # SMALL: the greeting and the goodbye, two or three looks in all
_WHO = []


def manner(o, tone, win):
    """is this the agreed voice, speaking as people here do? '' when it is. Measured on 27 to 30 December 2026: every good story has at most a seventh of its looks
    taken for another accent and a likeness of .81 or more; every story that turned American has half or more, and .75 or less. A good story's
    first three looks are .41 Indian or more, a bad one's .35 or less"""
    import numpy as np
    if not _WHO:
        _WHO.append(np.array(json.load(open(os.path.join(B.ROOT, 'lib', 'voice.json'), encoding='utf-8'))['who']))
    v = o.get('verse') or (0, 0)   # Sanskrit has an accent of its own
    w = [x for x in win if o['a'] - .7 <= x[0] and x[0] + 3.3 <= o['z'] + .7 and not v[0] - 2 < x[0] < v[1] - 1]
    if not w:
        return ''
    odd, run, most = [x[2] != 'indian' for x in w], 0, 0
    for x in odd:
        run = run + 1 if x else 0
        most = max(most, run)
    who = np.mean([x[3] for x in w], 0)
    who, hz, short = float(who @ _WHO[0] / np.linalg.norm(who)), float(np.median([x[4] for x in w])), len(w) < 8
    o.update(foreign=round(sum(odd) / len(w), 2), who=round(who, 2), hz=round(hz))
    if o['foreign'] >= .5 or not short and o['foreign'] > FOREIGN or most >= RUN:
        return f'the accent turned foreign ({next(x[2] for x in w if x[2] != "indian")}) in {sum(odd)} of {len(w)} looks'
    first = float(np.mean([x[1] for x in w[:3]]))
    o['first'] = round(first, 2)
    if first < (FIRST if not short else SMALL) and tone not in ('poem', 'verse') or sum(odd[:3]) > 1:   # it settles in the first sentence, and a listener hears that one first
        return f'the first sentence has another accent: only {first:.2f} Indian'
    if who < (.5 if short else OTHER):
        return f'another voice: only {who:.2f} like the agreed one'
    if not short and tone not in ('sad', 'poem', 'verse') and not LOW <= hz <= HIGH:   # the same voice in an odd mood: worth one more reading, not worth losing the story
        o['wish'] = f'the voice is much {"lower" if hz < LOW else "higher"} than everywhere else ({hz:.0f} Hz)'
    return ''


def judged(ds):
    """({id: (reading, unit, what was judged)}, the best reading of each story; [units no reading holds whole and in the agreed voice])"""
    U, best = {u['id']: u for u in units(talk(ds))}, {}
    for r in kept().values():
        us = [U[i] for _, i in r['has'] if i in U]
        if len(us) < len(r['has']):   # the day's words changed after this was read: the old text is kept with the reading for that
            us = r.get('units') and [dict(x) for x in r['units']] or us
        if not us or not r.get('ph'):
            continue
        J = judge(unflac(os.path.join(RAW, f'raw-{r["name"]}.flac')), us, follow(us, r['ph']))
        for u in us:
            o = J[u['key']]
            if not o['why']:
                o['why'] = manner(o, u['tone'], r['win'])
            ear = (r.get('ear') or {}).get(u['id'])   # what the second listener said of it (second)
            if ear == 'foreign' and not o['why']:
                o['why'] = 'a second listener hears a foreigner'
            elif ear == 'perhaps':
                o['wish'] = 'a second listener is not sure of the accent'
            say = lambda o: (bool(o['why']), bool(o.get('wish')), o.get('foreign', 1), -o['same'])
            if u['id'] in U and (u['id'] not in best or say(o) < say(best[u['id']][2])):
                best[u['id']] = (r, u, o)
    return best, [u for i, u in U.items() if i not in best or best[i][2]['why']]


EARS = ('gemini-3.8-flash', 'gemini-3.6-flash')   # Google's free listening models, on the free key; they have an allowance of their own
ASK = ("Listen to this clip, which mixes English and Hindi. Judge by sound alone, not by the words. Is the speaker's accent (a) Indian, as someone who grew up in India, "
       "or (b) a foreigner's, such as American or British? Answer in one line: a or b, how sure 0 to 10, and the one sound that decided it.")


def foreigner(mp3, end):
    """'ok', 'foreign' when two answers say so, 'perhaps' when one does, '' when nobody answers in time. One clip to a question: given ten at once, it guesses"""
    body = {'contents': [{'role': 'user', 'parts': [{'text': ASK}, {'inlineData': {'mimeType': 'audio/mp3', 'data': base64.b64encode(mp3).decode()}}]}], 'generationConfig': {'temperature': 0}}
    bad, off, n = 0, set(), 0
    while len(off) < len(EARS) and time.time() < end - 5:
        m, n = EARS[n % len(EARS)], n + 1
        if m in off:
            continue
        try:
            j, _ = ask(B.ENDPOINT.format(m), body, os.environ['GEMINI_API_KEY'].strip(), min(60, end - time.time()))
            x = re.match(r'\W*([ab])\b', ''.join(p.get('text', '') for p in j['candidates'][0]['content']['parts']).lower())
        except Exception as e:
            if verdict(e)[0] == 'wrong':
                off.add(m)
            time.sleep(4)   # 'spent' too: this one has been seen to answer a moment later
            continue
        if x and x[1] == 'a':
            return 'perhaps' if bad else 'ok'
        bad += bool(x)
        if bad == 2:
            return 'foreign'
    return 'perhaps' if bad else ''


def wrong(ds, keys):
    """stories that sound wrong to a person who heard them: their readings no longer count"""
    for r, u, o in judged(ds)[0].values():
        if u['key'] in keys and not o['why']:
            r.setdefault('ear', {})[u['id']] = 'foreign'
            keep(r)
            print(f'{u["key"]}: to be read again')
    return 0


def second(ds, most=8, wait=100):
    """a second listener for the few stories the measure is least sure of, and for the greeting, which is heard first. On 30 December 2026 it alone heard that one
    story and the greeting were still foreign. It costs nothing and holds nothing up: with no answer in a hundred seconds, or no key, the measure alone decides, and it is not asked again that morning"""
    mute = os.path.join(RAW, f'mute-{run_id()}')
    if not os.environ.get('GEMINI_API_KEY', '').strip() or os.path.exists(mute):
        return 0
    best, _ = judged(ds)
    todo = [(u['key'] != 'hello', o.get('first', 0), r, u, o) for r, u, o in best.values()
            if not o['why'] and u['id'] not in (r.get('ear') or {}) and (u['key'] == 'hello' or o.get('first', 1) < .5 or o.get('foreign', 0) >= .1)]
    todo, end = sorted(todo, key=lambda x: x[:2])[:most], time.time() + wait

    def one(x):
        _, _, r, u, o = x
        try:
            pcm = unflac(os.path.join(RAW, f'raw-{r["name"]}.flac'))
            pcm = pcm[2 * int(o['a'] * 24000):2 * int(min(o['z'], o['a'] + 30) * 24000)]
            return foreigner(subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout, end)
        except Exception as e:
            return print(f'{u["key"]}: {str(e)[:120]}') or ''
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as pool:
        all_ = list(pool.map(one, todo))
        if todo and not any(all_):
            open(mute, 'w').close()
        for (_, _, r, u, o), said in zip(todo, all_):
            print(f'{u["key"]}: the second listener says {said or "nothing"}')
            if said:
                r.setdefault('ear', {})[u['id']] = said
                keep(r)
    return 0


MENDS = 2   # how many more requests of the free key a morning may have for stories that came out wrong


def mend(ds):
    """a story that was not read whole, or not in the agreed voice, is read once more, with the free key only, all its English in Hindi letters now"""
    best, bad = judged(ds)
    bad = [u for u in bad if u['id'] in best]
    did = len({r['name'][:7] for r in kept().values() if r['name'].startswith('fagain') and r.get('run') == run_id()})
    if not did:
        bad += [u for _, u, o in best.values() if o.get('wish') and not o['why']]
    named = os.environ.get('MEND', '')
    if named not in ('', 'yes'):   # only the stories he named: the others keep the free allowance for the next morning
        bad = [u for u in bad if u['key'] in re.split(r'[\s,]+', named)]
    if all(u['key'] in ('hello', 'bye') for u in bad):   # an earlier greeting stands ready (join): not worth a request
        bad = []
    for u in bad:
        print(f'{u["key"]}: {best[u["id"]][2]["why"] or best[u["id"]][2]["wish"]}')
    if bad and did < MENDS:
        os.environ.setdefault('SUTRAS_WAIT', '4')
        read(ds, only=bad, tag=f'again{did}')
    tell_github(bad=len(bad))
    return 0


# ---------- one recording out of the readings ----------
LEVEL = {'sad': -18.0, 'poem': -17.3, 'verse': -17.0}   # dB of the talk itself; everything else -16.5. A quiet story stays a little quieter
GAP = .9
ENOUGH = 11                                             # stories, or it is no briefing yet


def level(x):
    import numpy as np
    loud = x[np.abs(x) > 200]
    return 20 * np.log10(np.sqrt((loud ** 2).mean()) / 32768)


def join(ds, outdir=None):
    import numpy as np
    import day3
    outdir, sr = outdir or B.OUT, 24000
    best, bad = judged(ds)
    day = json.load(open(os.path.join(B.DATA, f'day-{ds}.json'), encoding='utf-8'))
    mark, told = {p['key']: day3.face_mark(p) for p in day3.posts_of(day)}, {p['key']: p.get('of') for p in talk(ds)['posts']}
    got, pcms, left = {}, {}, {u['key']: best[u['id']][2]['why'] if u['id'] in best else 'not read' for u in bad}
    for r, u, o in best.values():
        if o['why'] or u['key'] in told and told[u['key']] not in (None, mark.get(u['key'])):
            continue
        pcm = pcms.setdefault(r['name'], unflac(os.path.join(RAW, f'raw-{r["name"]}.flac')))
        a0 = max(0, o['a'] - .05)
        x, t = np.frombuffer(pcm[2 * int(a0 * sr):2 * int((o['z'] + .09) * sr)], '<i2').astype('float64'), o.get('t')
        for p, q in sorted(o['cut'], reverse=True):
            i, j = int((p - a0) * sr), int((q - a0) * sr)
            x, t = np.concatenate([x[:i], x[j:]]), t - (q - p) if t and t > p else t
        n = int(.012 * sr)   # soft edges: no click where a story was cut out
        x[:n] *= np.linspace(0, 1, n)
        n *= 5 if (o['z'] + .09) * sr * 2 > len(pcm) else 1   # the last word of a reading has no silence after it
        x[-n:] *= np.linspace(1, 0, n)
        g = min(4, max(-4, LEVEL.get(u['tone'], -16.5) - level(x)))
        x, top = x * 10 ** (g / 20), 32768 * 10 ** (-1 / 20)
        over = np.abs(x) > top * .8   # the few peaks above bend instead of breaking
        x[over] = np.sign(x[over]) * (top * .8 + top * .2 * np.tanh((np.abs(x[over]) - top * .8) / (top * .2)))
        got[u['key']] = (x, t - a0 if t else None, r, u)
    kept_ = json.load(open(os.path.join(B.ROOT, 'lib', 'voice.json'), encoding='utf-8'))
    for k in ('hello', 'bye'):   # a greeting in another accent is the first thing heard: an earlier one of the agreed voice, that names no day, takes its place
        if k in left:
            x = np.frombuffer(unflac(os.path.join(B.ROOT, 'lib', k + '.mp3')), '<i2').astype('float64')
            x[:288] *= np.linspace(0, 1, 288)
            x[-288:] *= np.linspace(1, 0, 288)
            got[k] = (x, None, {'by': 'free'}, {'key': k, 'id': k, 'says': [kept_[k]]})
            best[k] = (None, None, {'same': 1, 'spare': 1})
            left[k] += ', so an earlier one takes its place'
    order = [u['key'] for u in units(talk(ds)) if u['key'] in got]
    for k, why in left.items():
        print(f'::warning title=Not in the briefing: {k}::{why}')
    if sum(k in mark for k in order) < ENOUGH:
        print(f'::error::Only {sum(k in mark for k in order)} stories are whole. No briefing is made of them; what was read is kept, and the next run goes on from there.')
        return 1
    out, meta, at = [], [], 0.0
    for k in order:
        x, t, r, u = got[k]
        gap = .3 if not meta else GAP
        out += [np.zeros(int(gap * sr)), x]
        at += int(gap * sr) / sr
        meta.append({'ch': 'post' if k in mark else k, **({'to': k} if k in mark else {}), 't0': round(at + .03, 2), **({'tt': round(at + t, 2)} if t else {}),
                     't1': round(at + len(x) / sr - .02, 2), 'say': ' '.join(u['says']), **({'of': mark[k]} if k in mark else {})})
        at += len(x) / sr
    pcm = np.clip(np.concatenate(out + [np.zeros(int(.6 * sr))]), -32767, 32767).astype('<i2').tobytes()
    mp3 = os.path.join(outdir, f'brief-{ds}.mp3')
    B.to_mp3(pcm, sr, mp3, f'Sutras briefing, {ds}')
    by = {w: sum(got[k][2]['by'] == w for k in order) for w in ('free', 'paid')}
    info = {'date': ds, 'dur': round(len(pcm) / 2 / sr, 2), 'voice': B.VOICE, 'model': B.MODEL, 'speed': 1.0, 'src': 'talk', 'by': by, 'size': os.path.getsize(mp3), 'parts': meta}
    with open(os.path.join(outdir, f'brief-{ds}.json'), 'w', encoding='utf-8') as f:
        json.dump(info, f, ensure_ascii=False, separators=(',', ':'))
    f = os.path.join(outdir, 'recorded.json')
    log = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    paid = sum(x.get('rupees', 0) for x in B.ledger().get(ds) or [] if x.get('ids'))
    log[ds] = {'key': 'free' if not by['paid'] else 'paid' if not by['free'] else 'free and paid', 'stories': by, 'rupees_at_most': paid, 'minutes': round(info['dur'] / 60, 1),
               'heard': min(best[got[k][3]['id']][2]['same'] for k in order), 'cut_out': {k: best[got[k][3]['id']][2]['added'] for k in order if best[got[k][3]['id']][2].get('added')}, 'left_out': left,
               'voice': {k: ' '.join(str(best[got[k][3]['id']][2].get(x, '-')) for x in ('foreign', 'who', 'hz', 'first')) for k in order}, 'at': now()}
    with open(f, 'w', encoding='utf-8') as g:
        g.write(json.dumps(dict(sorted(log.items())[-400:]), ensure_ascii=False, indent=1) + '\n')
    tally(outdir, log)
    B.prune()
    line = f'{ds}: {info["dur"] / 60:.1f} minutes, {len(order)} parts, read with the {log[ds]["key"]} key, ₹{paid} at most' + (f', without {", ".join(left)}' if left else '')
    print(line)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        open(os.environ['GITHUB_STEP_SUMMARY'], 'a').write(line + '\n')
    return 0


def tally(outdir, log):
    """data/audio/KEYS.md: how often the paid key was used, month by month"""
    L, rows = {d: [x for x in v if x.get('ids')] for d, v in B.ledger().items()}, []
    for m in sorted({d[:7] for d in log} | {d[:7] for d, v in L.items() if v}, reverse=True):
        days, paid = [d for d in log if d[:7] == m], sorted(d for d, v in L.items() if v and d[:7] == m)
        rows.append(f'| {m} | {len(days)} | {len([d for d in days if d not in paid])} | {len(paid)}{" (" + ", ".join(str(int(d[8:])) for d in paid) + ")" if paid else ""} | '
                    f'{sum(len(x["ids"]) for d in paid for x in L[d])} | ₹{round(sum(x.get("rupees", 0) for d in paid for x in L[d]), 1):g} |')
    with open(os.path.join(outdir, 'KEYS.md'), 'w', encoding='utf-8') as f:
        f.write('# How often the paid key was used\n\nCounted from 26 December 2026, when the free key took over. Written by scripts/make_talk.py with every recording; never by hand.\n\n'
                '| month | mornings recorded | free key alone | days with the paid key | stories it was asked for | rupees, at most |\n|---|---|---|---|---|---|\n' + '\n'.join(rows)
                + '\n\nBefore that the paid key read every morning, at full price (23 to 26 December 2026, five runs).\n')


def tell_github(**k):
    print(k)
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(''.join(f'{a}={b}\n' for a, b in k.items()))


def main(argv):
    if argv == ['--ears']:   # fetches the listeners, for the mornings
        return ears() and None
    ds, do = argv[0], argv[1:]
    if not talk(ds):
        print(f'no telling for {ds}: {path(ds)} is not there')
        return 1
    if '--claim' in do:
        return claim(ds)
    if '--read' in do:
        why = read(ds, '--paid' in do)
        tell_github(stop=why or 'none')
        return 0
    if '--left' in do:   # after the free key: is anything missing, and is there really no other way?
        us, (can, rs) = missing(ds), payable(ds)
        stop = os.environ.get('STOP', 'none')
        tell_github(left=len(us), pay='yes' if can and stop in ('spent', 'busy', 'lost') else 'no')
        if us:
            print(f'::warning title=The free key did not read everything ({stop})::{len(us)} stories are left. The paid key may be asked for {len(can)}, about ₹{rs}')
        return 0
    if '--have' in do:   # is there enough to make a briefing of?
        n = len(units(talk(ds))) - len(missing(ds))
        tell_github(have=n, hear='yes' if n >= ENOUGH else 'no')
        if n < ENOUGH:
            print(f'::error::Only {n} stories are read so far, too few for a briefing. What was read is kept with this run, and the next run of the day goes on from there.')
        return 0
    if '--hear' in do:
        k = (do[do.index('--share') + 1:] or [''])[0] if '--share' in do else ''
        return hear(ds, tuple(int(x) for x in k.split('/')) if k else None)
    if '--wrong' in do:
        return wrong(ds, re.split(r'[\s,]+', do[do.index('--wrong') + 1]))
    if '--second' in do:
        return second(ds)
    if '--mend' in do:
        return mend(ds)
    if '--join' in do:
        return join(ds)
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
