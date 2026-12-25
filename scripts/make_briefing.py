#!/usr/bin/env python3
"""Make the day's spoken briefing for listen mode.

Usage:
  python3 scripts/make_briefing.py 2026-12-15            # data/day-2026-12-15.json -> data/audio/brief-2026-12-15.{mp3,json}
  python3 scripts/make_briefing.py 2026-12-15 --script   # print the script and its estimated length, make no audio

The script comes from the day's "listen" field (DATA-SPEC section 12), written by the morning routine. From 23 Dec
(Shubham) it talks in Hinglish, 60% English and 40% Hindi, and reads poems, shayari and the shloka 90% in Hindi.
A day without it gets a plainer script built from its cards. The shloka itself is always read from the verse card,
slowly, so its words are never retyped.

Format 3 (from 25 Dec, docs/FORMAT.md): the script is every post's `say`, in two halves with a beat between them. All 20 are
recorded once; the app plays each reader their own 12. Each part carries t0, tt (where the turn starts) and t1.

Voice: Gemini text-to-speech (Google's Gemini API), Shubham's choice on 15 Dec. The key comes only from the
environment variable GEMINI_API_KEY (a GitHub repository secret); it is sent in a request header, never printed,
never written to a file. Without the key the script says so and exits 0, so the day still publishes.
One person from start to end, every day (Shubham, 23 Dec: he heard the voice and accent change inside one briefing). Until
22 Dec every part was a call of its own, with a different style line per chapter, some of them naming an accent. Google's guide
says that long or changing style text and accents in it are what make a voice drift, so now the whole briefing is read in ONE
call, with one short style (STYLE) that never changes and never names an accent, and the parts are found again afterwards by
the long pauses between them (split_parts). If its pauses can't be placed, nothing is read again: the raw reading is kept and
can be cut again for nothing (recut in the workflow). check_voice measures the pitch of every part and writes the
spread into the chapter file (check). Never give a chapter its own style or voice again.
Cost (Google's price page, 15 Dec 2026): 25 audio tokens a second; gemini-3.8-flash-tts output is $9 per million
audio tokens until 31 Dec 2026 and $18 from 1 Jan 2027. A 6-minute briefing is about 9,000 tokens, so about
8 US cents a day now and 16 cents a day from January. MAX_CHARS caps what one day can ever send.
Output: a small mono MP3 and a JSON list of chapters with start and end times, which the app uses to light up the
card being read. The briefing is kept to 6 minutes: it drops the last news items before speaking if the script
looks too long, and plays a little faster (up to 1.1x) if the voice still runs over.

A day is paid for once (Shubham, 25 Dec: "I don't want to spend once by Gemini and then one to you to fix it"):
  python3 scripts/make_briefing.py DATE --may            # may this day be recorded? No key, no cost: the list data/audio/paid.json,
                                                         # the checker on the published posts, the second read (made.bar), the script
  python3 scripts/make_briefing.py DATE --claim          # the same, and writes the run into the list. Without it nothing is read
  ... --again DATE                                       # a second reading of a day, only on the owner's own word; three in all at most
  python3 scripts/make_briefing.py --samples             # three short voice samples into data/audio/samples/
Only the last KEEP days of MP3 stay in data/audio (the chapter files stay); a day's own card file is never touched.
"""
import base64, glob, http.client, io, json, os, re, socket, subprocess, sys, tempfile, time, urllib.error, urllib.request, wave
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
OUT = os.path.join(DATA, 'audio')
VOICE = os.environ.get('SUTRAS_VOICE', 'Kore')   # Shubham's pick on 15 Dec (firm), from the three samples
MODEL = os.environ.get('SUTRAS_TTS_MODEL', 'gemini-3.8-flash-tts')
SAMPLE_VOICES = ['Sulafat', 'Charon', 'Kore']   # warm, informative, firm (Google's own words for them)
MAX_CHARS = 8000   # hard cap on text sent in one run (a briefing is about 5,000), so a run is one reading and never two
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent'
MAX_SEC = 360
RAW = os.environ.get('SUTRAS_RAW', '')   # a folder that keeps each paid reading, and uses it again instead of paying twice
FREE = os.environ.get('SUTRAS_FREE') == 'yes'   # cut a kept reading again: the key is never used
KEEP = 7
ORDER = ['open', 'news', 'markets', 'world', 'lessons', 'poems', 'verse', 'close']
GAP_PART, GAP_CH = 0.55, 1.1
WPS = 2.3  # words a second, the measured pace of the voice (15 and 16 Dec)

HI_DAY = ['सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार', 'रविवार']
HI_MON = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']


def plain(t):
    return re.sub(r'\s+', ' ', str(t or '').replace('*', '')).strip()


def first_sent(t):
    t = plain(t)
    m = re.match(r'(.+?[.!?])(\s|$)', t)
    return m.group(1) if m else t


def is_english(lines):
    w = re.findall(r"[A-Za-z']+", ' '.join(lines).lower())
    common = {'the', 'a', 'is', 'it', 'and', 'of', 'to', 'in', 'were', 'was', 'i', 'you', 'my', 'we', 'wishes', 'be', 'that'}
    return bool(w) and sum(x in common for x in w) / len(w) > 0.2


def cards(d):
    for kind in ['news', 'markets', 'world', 'lessons', 'poems']:
        for c in d.get(kind) or []:
            yield kind, c


def auto_script(d):
    """A plainer briefing for a day without a listen field."""
    dt = date.fromisoformat(d['date'])
    P = [{'ch': 'open', 'say': f'नमस्ते, यह है Sutras की briefing, {HI_DAY[dt.weekday()]}, {dt.day} {HI_MON[dt.month - 1]}।'}]
    news = d.get('news') or []
    for i, c in enumerate(news[:6]):
        P.append({'ch': 'news', 'to': c['key'], 'say': ('पहले आज की खबरें। ' if i == 0 else '') + plain(c['t']) + '. ' + first_sent(c['b'])})
    for i, c in enumerate((d.get('markets') or [])[:2]):
        P.append({'ch': 'markets', 'to': c['key'], 'say': ('अब markets। ' if i == 0 else '') + first_sent(c['b'])})
    les = [c for c in d.get('lessons') or [] if c.get('tp') != 'veda' and c.get('take')]
    for i, c in enumerate(les[:2]):
        P.append({'ch': 'lessons', 'to': c['key'], 'say': ('आज का lesson: ' if i == 0 else 'और: ') + plain(c['t']) + '. ' + plain(c['take'])})
    for c in d.get('poems') or []:
        if c.get('lines') and is_english(c['lines']):
            P.append({'ch': 'poems', 'to': c['key'], 'say': f"{plain(c.get('by') or '').split(',')[0]} की कविता: " + ' '.join(plain(x) for x in c['lines'])})
            break
    v = next((c for c in d.get('lessons') or [] if c.get('tp') == 'veda' and c.get('vr')), None)
    if v:
        P.append({'ch': 'verse', 'to': v['key'], 'say': 'इसका मतलब: ' + plain(v['vr'].get('en')) + ' ' + plain(v.get('try') or '')})
    P.append({'ch': 'close', 'say': 'आज के लिए इतना ही। दिन अच्छा बीते।'})
    return P


def script(d):
    if d.get('fmt') == 3:
        # every post of the day, in file order: each reader hears their own 12 of them, so no part leans on another.
        # say[0] is the ordinary side, say[1] the turn: the beat of silence between them is found again as tt
        P = [{'ch': 'hello', 'say': plain(d.get('hello'))}]
        for p in d.get('posts') or []:
            a, b = (p.get('say') or ['', ''])[:2]
            P.append({'ch': 'post', 'to': p['key'], 'half': 0, 'verse': bool(p.get('verse')), 'sans': p.get('sub') in ('shloka', 'shastra'), 'say': plain(a)})
            P.append({'ch': 'post', 'to': p['key'], 'half': 1, 'verse': bool(p.get('verse')), 'sans': p.get('sub') in ('shloka', 'shastra'), 'say': plain(b)})
        return [p for p in P + [{'ch': 'bye', 'say': plain(d.get('bye'))}] if p['say']]
    L = d.get('listen')
    parts = (L or {}).get('parts') if isinstance(L, dict) else None
    return [dict(p) for p in parts] if parts else auto_script(d)


def verse_lines(d, key):
    for kind, c in cards(d):
        if c.get('key') == key and c.get('vr'):
            return [plain(x) for x in c['vr'].get('dv') or []]
    return []


def words(t):
    return len(re.findall(r'[\wऀ-ॿ]+', t))


def estimate(P, d, speed=1.0):  # seconds
    s = 0.0
    for p in P:
        n = words(p['say']) + (words(' '.join(verse_lines(d, p.get('to')))) * 1.4 if p['ch'] == 'verse' else 0)
        s += n / WPS / speed + GAP_PART
    return s


STYLE = 'warm, calm and clear, like a friend telling you the morning news; natural and unhurried'   # one, for every word, every day
GAP_TURN = 0.85   # format 3: the breath before the turn (gaps between posts are GAP_CH)
MAX_SEC3 = 480    # format 3 holds all 20 posts; a reader hears 15, about 5 minutes
BLOCKS = (('open', 'news'), ('markets', 'world', 'lessons'), ('poems', 'verse', 'close'))   # only if the one call fails
PAUSE = ' <long pause> '


class NoKey(Exception):
    pass


class Voice:
    """Gemini text-to-speech. Audio: 24 kHz mono 16-bit PCM."""
    sr = 24000

    def __init__(self, voice=VOICE):
        self.key = os.environ.get('GEMINI_API_KEY', '').strip()
        if not self.key and not (RAW and glob.glob(os.path.join(RAW, 'raw-*.flac'))):
            raise NoKey()
        self.voice, self.sent, self.style_ok = voice, 0, True

    def _call(self, text, style):
        part = {'text': text}
        if style and self.style_ok:
            part['speech_metadata'] = {'style': style}
        body = {'contents': [{'role': 'user', 'parts': [part]}],
                'generationConfig': {'responseModalities': ['AUDIO'],
                                     'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': self.voice}}}}}
        req = urllib.request.Request(ENDPOINT.format(MODEL), data=json.dumps(body).encode(), method='POST',
                                     headers={'Content-Type': 'application/json', 'x-goog-api-key': self.key})
        with urllib.request.urlopen(req, timeout=900) as r:
            j = json.load(r)
        try:
            data = base64.b64decode(j['candidates'][0]['content']['parts'][0]['inlineData']['data'])
        except (KeyError, IndexError, TypeError):
            why = (j.get('candidates') or [{}])[0].get('finishReason') or j.get('promptFeedback') or 'no audio in the answer'
            raise RuntimeError(f'Gemini returned no audio ({why})')
        if data[:4] == b'RIFF':
            with wave.open(io.BytesIO(data)) as w:
                self.sr = w.getframerate()
                return w.readframes(w.getnframes())
        return data  # raw 16-bit PCM

    def say(self, text, style=None):
        text = plain(text)
        if not text:
            return b''
        self.sent += len(text)
        if self.sent > MAX_CHARS:
            raise RuntimeError(f'more than {MAX_CHARS} characters in one run; stopping to protect the budget')
        self.n = getattr(self, 'n', 0) + 1
        keep = os.path.join(RAW, f'raw-{self.n}.flac') if RAW else ''
        if keep and os.path.exists(keep):
            r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', keep, '-ac', '1', '-ar', str(self.sr), '-f', 's16le', '-'], capture_output=True, check=True)
            return r.stdout
        if FREE:
            raise RuntimeError('the kept reading is missing, and this run may not pay for another')
        data = self._ask(text, style)
        if keep:
            os.makedirs(RAW, exist_ok=True)
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(self.sr), '-ac', '1', '-i', '-', keep], input=data, check=True)
        return data

    def _ask(self, text, style):
        wait = 5
        for attempt in range(6):
            try:
                return self._call(text, style)
            except urllib.error.HTTPError as e:
                msg = ''
                try:
                    msg = json.load(e).get('error', {}).get('message', '')[:200]
                except Exception:
                    pass
                if e.code == 400 and self.style_ok and 'speech_metadata' in msg.lower().replace(' ', '_'):
                    self.style_ok = False  # this model takes no style field: read the text plainly
                    continue
                if e.code in (429, 500, 502, 503, 504) and attempt < 5:
                    print(f'Gemini busy ({e.code}); trying again in {wait} s', file=sys.stderr)
                    time.sleep(wait)
                    wait = min(wait * 2, 60)
                    continue
                raise RuntimeError(f'Gemini TTS error {e.code}: {msg}') from None
            except (urllib.error.URLError, TimeoutError, ConnectionError, http.client.HTTPException) as e:
                # only when the call never arrived: a call that went out and brought nothing back may have been paid for
                if attempt < 5 and isinstance(getattr(e, 'reason', None), (socket.gaierror, ConnectionRefusedError)):
                    time.sleep(wait)
                    wait = min(wait * 2, 60)
                    continue
                raise RuntimeError(f'could not reach Gemini: {e}') from None


def silence(sr, sec):
    return b'\x00\x00' * int(sr * sec)


def spoken(d, p):
    """what the voice reads for one part: the shloka from its card first, then say; the marks around a poem's lines are not read"""
    say = re.sub('[“”]', '', plain(p['say']))
    lines = verse_lines(d, p.get('to')) if p['ch'] == 'verse' else []
    return ' <short pause> '.join([*lines, say])


# ---------- finding each part again in one long reading ----------
def likely_sec(t):
    """about how long the voice speaks for a text, its silences left out: fitted on 140 parts of the 17 to 22 Dec briefings (error 10%)"""
    t = re.sub(r'<[^>]+>', '', t)
    deva = len(re.findall('[\u0904-\u0914\u0915-\u0939\u0958-\u0961]', t)) - t.count('\u094d')
    lat = sum(max(1, len(re.findall('[aeiouy]+', w.lower().rstrip('e')))) for w in re.findall("[A-Za-z']+", t))
    return .06 * deva + .144 * lat + .266 * len(re.findall(r'\d', t)) + .175 * len(re.findall(r'\S+', t))


def sentences(t):
    """a part cut where the voice stops for breath: sentence ends and the pauses asked for"""
    t = re.sub(r'\s*<short pause>\s*', '\n', t)
    out = [x.strip() for x in re.sub(r'(?<=[?!।॥])\s+|(?<=[^\W\d_]\.)\s+|(?<=\d\.)\s+(?=\D)', '\n', t).split('\n')]
    return [x for x in out if re.search(r'\w', x)]


def pauses(pcm, sr, least=.22):
    """[(start, end)] of every silence in seconds, and the seconds where the voice starts and ends"""
    import numpy as np
    x = np.frombuffer(pcm[:len(pcm) // 2 * 2], '<i2').astype('float32')
    hop = sr // 100
    n = len(x) // hop
    rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-6)
    loud = rms > max(60.0, np.percentile(rms, 90) * .035)
    on = np.flatnonzero(loud)
    if not len(on):
        return [], 0.0, 0.0
    out, i = [], on[0]
    while i <= on[-1]:
        if not loud[i]:
            j = i
            while not loud[j]:
                j += 1
            if (j - i) / 100 >= least:
                out.append((i / 100, j / 100))
            i = j
        i += 1
    # a breath between two pauses is part of the pause: short and far quieter than speech
    talk, k = float(np.sqrt((rms[loud] ** 2).mean())), 0
    while k < len(out) - 1:
        x, y = out[k][1], out[k + 1][0]
        if y - x <= .55 and np.sqrt((rms[round(x * 100):round(y * 100)] ** 2).mean()) < .3 * talk:
            out[k:k + 2] = [(out[k][0], out[k + 1][1])]
        else:
            k += 1
    return out, on[0] / 100, (on[-1] + 1) / 100


LOOSE = {'poems': .22, 'verse': .3}   # how freely a reading's pace may vary: poems and the shloka more than talk


def split_parts(pcm, sr, texts, chs=None):
    """[(start, end)] of each text inside one reading of all of them, or None when it can't be told. Every sentence is laid
    against the stretches of sound between silences: the split whose sentences each take about the time their words need, with
    the parts ending at the longer pauses, wins. The pace of the talk, the poems and the verse is learned from the reading itself
    and the split made again with it. Two sentences read without a breath between them may share a stretch."""
    sil, a, z = pauses(pcm, sr)
    kind = [c if c in LOOSE else 'talk' for c in (chs or ['talk'] * len(texts))]
    U = []  # [seconds of sound expected, last sentence of its part?, its part]
    for q, t in enumerate(texts):
        S = sentences(t)
        U += [(likely_sec(x), i == len(S) - 1, q) for i, x in enumerate(S)]
    sound, tot, t = [], 0.0, a  # sound[j]: seconds of sound before silence j (a silence inside a sentence costs nothing)
    for x, y in sil:
        tot += x - t
        sound.append(tot)
        t = y
    sound.append(tot + z - t)
    full = sum(u[0] for u in U)
    if not U or not .7 * full <= sound[-1] <= 1.6 * full or len(texts) - 1 > len(sil):
        return None  # cut short, or something was added
    n, m, INF = len(U), len(sil), 1e9
    long = lambda j: min(sil[j][1] - sil[j][0], 1.4)
    at = lambda j: 0.0 if j == m + 1 else sound[j]

    def lay(pace):
        # best[i][j]: sentences 0..i-1 are done at silence j (j = m is the end, m + 1 the very start)
        best = [[INF] * (m + 2) for _ in range(n + 1)]
        back = [[None] * (m + 2) for _ in range(n + 1)]
        best[0][m + 1] = 0.0
        for i in range(1, n + 1):
            k_ = kind[U[i - 1][2]]
            tol = LOOSE.get(k_, .13)
            for j in ([m] if i == n else range(m)):
                bonus = 0 if i == n else (5.0 * long(j) if U[i - 1][1] else 1.5 * min(long(j), .7))
                for k in (1, 2, 3):
                    if i - k < 0 or any(U[q][1] for q in range(i - k, i - 1)):
                        break
                    want = sum(U[q][0] for q in range(i - k, i)) * pace[k_]
                    for h in ([m + 1] if i == k else range(m)):
                        got = at(j) - at(h)
                        if best[i - k][h] >= INF or not 0 < got <= 2.2 * want + 1:
                            continue
                        c = best[i - k][h] + ((got - want) / (tol * want + .22)) ** 2 + 1.2 * (k - 1) - bonus
                        if c < best[i][j]:
                            best[i][j], back[i][j] = c, (i - k, h)
        if best[n][m] >= INF / 2:
            return None
        cut, i, j = [], n, m
        while back[i][j]:
            if i < n and U[i - 1][1]:
                cut.append(j)
            i, j = back[i][j]
        return cut[::-1]

    need = [sum(u[0] for u in U if u[2] == q) for q in range(len(texts))]
    pace = {'talk': 1.0, 'poems': 1.15, 'verse': 1.6}   # the first guess, from the 17 to 22 Dec briefings: Sanskrit is read slowest
    cut = None
    for _ in range(5):
        new = lay(pace)
        if new is None:
            return None
        edge = [0.0] + [sound[j] for j in new] + [sound[-1]]
        got = [y - x for x, y in zip(edge, edge[1:])]
        if new == cut:
            break
        cut = new
        for k in pace:
            w = sum(x for x, c in zip(need, kind) if c == k)
            if w:
                pace[k] = min(2.4 if k == 'verse' else 1.6, max(.75, sum(g for g, c in zip(got, kind) if c == k) / w))
    out, t = [], a
    for j in cut:
        out.append((t, sil[j][0]))
        t = sil[j][1]
    out.append((t, z))
    # every part about as long as its words need, or the split is not to be trusted
    off = [abs(g - w * pace[c]) / (w * pace[c] + .5) for g, w, c in zip(got, need, kind)]
    return None if len(out) != len(texts) or max(off) > .5 or sum(o > .3 for o in off) > max(1, len(off) // 9) else out


def read_block(V, texts, chs):
    """one reading of several parts, cut into them: [(pcm)] per part, or None"""
    pcm = V.say(PAUSE.join(texts), STYLE)
    cut = split_parts(pcm, V.sr, texts, chs)
    if cut is None:
        return None
    pad = .06  # keep the soft edges of the first and last sound
    n = len(pcm) // 2 / V.sr
    return [pcm[2 * int(max(0, s0 - pad) * V.sr):2 * int(min(n, e + pad) * V.sr)] for s0, e in cut]


def pitch(pcm, sr):
    """the middle pitch of a stretch of speech in Hz (autocorrelation), or 0"""
    import numpy as np
    x = np.frombuffer(pcm[:len(pcm) // 2 * 2], '<i2').astype('float32')
    w, hop = int(.05 * sr), int(.02 * sr)
    if len(x) < w * 4:
        return 0.0
    F = np.stack([x[i:i + w] for i in range(0, len(x) - w, hop)])
    F = F - F.mean(1, keepdims=True)
    e = np.sqrt((F ** 2).mean(1))
    F = F[e > np.percentile(e, 90) * .15] * np.hanning(w)
    ac = np.fft.irfft(np.abs(np.fft.rfft(F, 2 * w)) ** 2)[:, :w]
    win = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(w), 2 * w)) ** 2)[:w]
    lo, hi = int(sr / 420), int(sr / 95)
    r = ac[:, lo:hi] / (ac[:, :1] + 1e-6) / (win[lo:hi] / win[0])
    best = r.max(1)
    r, best = r[best > 0], best[best > 0]
    first = np.array([np.flatnonzero(row >= .92 * m)[0] for row, m in zip(r, best)]) if len(r) else np.array([])
    ok = best > .55
    return float(np.median(sr / (first[ok] + lo))) if ok.sum() > 10 else 0.0


def check_voice(parts, sr):
    """how alike the parts sound: the middle pitch, and how far the parts stray from it in semitones (standard deviation, worst)"""
    import math
    hz = [h for h in (pitch(p, sr) for p in parts) if h]
    if not hz:
        return {}
    mid = sorted(hz)[len(hz) // 2]
    st = [12 * math.log2(h / mid) for h in hz]
    return {'hz': round(mid), 'sd': round((sum(x * x for x in st) / len(st)) ** .5, 2), 'worst': round(max(map(abs, st)), 1)}


def halves(pcm, sr, a, b):
    """(end of the ordinary side, start of the turn) in seconds inside one post's reading: the pause that fits the words best"""
    sil, x, z = pauses(pcm, sr, .18)
    if not sil:
        return None
    want = likely_sec(a) / (likely_sec(a) + likely_sec(b))
    def score(p):
        before = (p[0] - x) / max(.1, z - x)
        return abs(before - want) - .35 * min(p[1] - p[0], 1.2)
    p = min(sil, key=score)
    return p


def render3(d, P, voice=VOICE):
    """A format 3 day: one reading of everything, cut into hello, the posts (each with its turn) and bye. The cut is tried on
    the same reading twice, by half posts and by whole posts, before anything is paid for again."""
    V = Voice(voice)
    texts = [p['say'] for p in P]
    chs = [('verse' if p.get('sans') else 'poems') if p.get('verse') and p.get('half') else 'talk' for p in P]
    pcm = V.say(PAUSE.join(texts), STYLE)
    calls, how, pad = 1, 'halves', .06
    n = len(pcm) // 2 / V.sr
    grab = lambda x, y, src=None: (src or pcm)[2 * int(max(0, x - pad) * V.sr):2 * int(min(len(src or pcm) // 2 / V.sr, y + pad) * V.sr)]
    cut = split_parts(pcm, V.sr, texts, chs)
    if cut:
        parts = [grab(x, y) for x, y in cut]
    else:
        units = [[i] for i, p in enumerate(P) if p['ch'] != 'post']
        for i, p in enumerate(P):
            if p['ch'] == 'post' and p['half'] == 0:
                units.append([i, i + 1] if i + 1 < len(P) and P[i + 1].get('to') == p['to'] else [i])
        units.sort()
        T = [PAUSE.join(texts[i] for i in u) for u in units]
        K = [('verse' if P[u[0]].get('sans') else 'poems') if any(P[i].get('verse') for i in u) else 'talk' for u in units]
        whole = split_parts(pcm, V.sr, [t.replace(PAUSE, ' ') for t in T], K)
        how = 'whole posts'
        if whole:
            whole = [grab(x, y) for x, y in whole]
        else:
            raise RuntimeError('the reading could not be cut into its posts, and it is not paid for twice. The raw reading is kept with this '
                               'run: better the cutting, then run the workflow by hand with recut = this run\'s number')
        parts = [b''] * len(P)
        for u, w in zip(units, whole):
            if len(u) == 1:
                parts[u[0]] = w
                continue
            h = halves(w, V.sr, texts[u[0]], texts[u[1]])
            e = len(w) // 2 / V.sr
            a, b = (h if h else (e * likely_sec(texts[u[0]]) / (likely_sec(texts[u[0]]) + likely_sec(texts[u[1]])),) * 2)
            parts[u[0]], parts[u[1]] = grab(0, a, w), grab(b, e, w)
    out, meta, t = [], [], 0.0
    for p, a in zip(P, parts):
        gap = .3 if not meta else GAP_TURN if p.get('half') else GAP_CH
        out += [silence(V.sr, gap), a]
        t0 = t + gap
        t = t0 + len(a) // 2 / V.sr
        if p.get('half') and meta and meta[-1].get('to') == p['to']:
            meta[-1].update(tt=round(t0, 2), t1=round(t, 2), say=meta[-1]['say'] + ' ' + p['say'])
        else:
            meta.append({**{k: p[k] for k in ('ch', 'to') if p.get(k)}, 't0': round(t0, 2), 't1': round(t, 2), 'say': p['say']})
    out.append(silence(V.sr, 0.6))
    info = {'calls': calls, 'cut': how, **check_voice(parts, V.sr)}
    return b''.join(out), V.sr, meta, round(t + 0.6, 2), V.sent, info


def render(d, P, voice=VOICE):
    if d.get('fmt') == 3:
        return render3(d, P, voice)
    V = Voice(voice)
    texts = [spoken(d, p) for p in P]
    parts, calls = read_block(V, texts, [p['ch'] for p in P]), 1
    if parts is None:
        print('The one long reading could not be cut into its parts; reading it in three long calls with the same voice.', file=sys.stderr)
        parts = []
        for block in BLOCKS:
            T = [t for t, p in zip(texts, P) if p['ch'] in block]
            if not T:
                continue
            got = read_block(V, T, [p['ch'] for p in P if p['ch'] in block])
            calls += 1
            if got is None:  # still no clear cut: this block part by part, the same voice and style
                got = [V.say(t, STYLE) for t in T]
                calls += len(T)
            parts += got
    pcm, meta, t, prev = [], [], 0.0, None
    for p, a in zip(P, parts):
        gap = (GAP_CH if prev != p['ch'] else GAP_PART) if prev else 0.3
        pcm += [silence(V.sr, gap), a]
        t0 = t + gap
        t = t0 + len(a) // 2 / V.sr
        meta.append({**{k: p[k] for k in ('ch', 'to') if p.get(k)}, 't0': round(t0, 2), 't1': round(t, 2), 'say': p['say']})
        prev = p['ch']
    pcm.append(silence(V.sr, 0.6))
    info = {'calls': calls, **check_voice(parts, V.sr)}
    return b''.join(pcm), V.sr, meta, round(t + 0.6, 2), V.sent, info


def fit(d, P):
    """Drop the last news items until the planned length fits in MAX_SEC (before any audio is paid for)."""
    while d.get('fmt') != 3 and estimate(P, d) > MAX_SEC * 1.1:  # to_mp3 plays up to 1.1x
        news = [i for i, p in enumerate(P) if p['ch'] == 'news']
        if len(news) <= 3:
            break
        P.pop(news[-1])
    return P


def to_mp3(pcm, sr, out, title, tempo=1.0):
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'b.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)
        af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, *af, '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame',
                        '-b:a', '40k', '-metadata', f'title={title}', '-metadata', 'artist=Sutras', out], check=True)


def samples():
    """About 40 seconds in each of three voices, from 15 Dec's script, for Shubham to pick one."""
    d = json.load(open(os.path.join(DATA, 'day-2026-12-15.json'), encoding='utf-8'))
    P = [p for p in d['listen']['parts'] if p['ch'] in ('open', 'verse') or p.get('to') in ('gansu-quake', 'kabir-dhai-akhar')]
    od = os.path.join(OUT, 'samples')
    os.makedirs(od, exist_ok=True)
    for v in SAMPLE_VOICES:
        f = os.path.join(od, f'voice-{v}.mp3')
        if os.path.exists(f):
            continue
        pcm, sr, meta, dur, n, _ = render(d, [dict(p) for p in P], v)
        to_mp3(pcm, sr, f, f'Sutras voice sample: {v}')
        print(f'Sample {v}: {dur:.0f} s, {n} characters sent')
    return 0


def prune():
    mp3 = sorted(glob.glob(os.path.join(OUT, 'brief-*.mp3')))
    for f in mp3[:-KEEP]:
        os.remove(f)


# ---------- a day is paid for once ----------
LEDGER = os.environ.get('SUTRAS_LEDGER') or os.path.join(OUT, 'paid.json')   # {date: [one line for every paid run]}; written on main before the key is used
MAX_RUNS = 3   # the first and two more in all, each of those with --again DATE


def ledger():
    return json.load(open(LEDGER, encoding='utf-8')) if os.path.exists(LEDGER) else {}


def paid_runs(ds):
    """how many times a day was paid for: the list, or one when only the recording itself is there"""
    return max(len(ledger().get(ds) or []), int(os.path.exists(os.path.join(OUT, f'brief-{ds}.json'))))


def script_faults(d):
    """does the script say what the published posts say? [] when it does. Read from the day file as it stands, before any money"""
    import day3
    out, P = [], day3.posts_of(d)
    for p in P:
        out += [f'{p.get("key")}: {x}' for x in day3.say_faults(p) + day3.voice_names(p)]
    said = [p.get('to') for p in script(d) if p['ch'] == 'post' and p.get('half')]
    if said != [p.get('key') for p in P]:
        out.append('the script does not hold every post once, in order')
    return out


def held(ds, again=''):
    """why this day may not be recorded now; [] when it may. Nothing here needs the key or costs anything"""
    import day3
    f = os.path.join(DATA, f'day-{ds}.json')
    if not os.path.exists(f):
        return [f'no day file for {ds}']
    d, out, n = json.load(open(f, encoding='utf-8')), [], paid_runs(ds)
    if n >= MAX_RUNS:
        return [f'{ds} was paid for {n} times; there is no further one']
    if n and again != ds:
        return [f'{ds} was recorded already, and a day is paid for once. Another is made only on the owner\'s own word, by hand with again = {ds}']
    if n and any(x.get('run') == os.environ.get('GITHUB_RUN_ID', '') for x in ledger().get(ds) or []):
        return ['this very run was paid for already; starting it again pays for nothing']
    m = d.get('made') or {}
    if d.get('fmt') != 3 or not m.get('text'):
        return ['this day was published before a recording needed its checks (rules 3.4)']
    if m.get('bar') != 'passed':
        out += [f'second read not whole: {x}' for x in m.get('bar') or ['not recorded in made']]
    if m['text'] != day3.script_hash(d):
        out.append('the posts are not the ones that passed the checker: bring the day in through scripts/import_day.py')
    by, day = day3.faults(d, live=True, published=True)
    out += [f'{k}: {x}' for k, v in by.items() for x in v]
    return out + script_faults(d)


def claim(ds, again=''):
    """write the paid run down first. The workflow puts this on main before it goes on, so whatever happens next, it counts"""
    why = held(ds, again)
    if why:
        return why
    L = ledger()
    import day3
    d = json.load(open(os.path.join(DATA, f'day-{ds}.json'), encoding='utf-8'))
    L.setdefault(ds, []).append({'at': day3.datetime.now(day3.IST).isoformat(timespec='seconds'), 'run': os.environ.get('GITHUB_RUN_ID', 'by hand'),
                                 'text': day3.script_hash(d)})
    with open(LEDGER, 'w', encoding='utf-8') as f:
        f.write(json.dumps(dict(sorted(L.items())), indent=1) + '\n')
    return []


def claimed(ds, d):
    """is the newest line of the list this very run, for these very words?"""
    import day3
    x = (ledger().get(ds) or [{}])[-1]
    return x.get('run') == os.environ.get('GITHUB_RUN_ID', 'by hand') and x.get('text') == day3.script_hash(d)


def main(argv):
    if '--samples' in argv:
        try:
            return samples()
        except NoKey:
            print('No GEMINI_API_KEY: no samples made.')
            return 0
    ds = argv[0]
    d = json.load(open(os.path.join(DATA, f'day-{ds}.json'), encoding='utf-8'))
    P = fit(d, script(d))
    again = (argv[argv.index('--again') + 1:] or [''])[0] if '--again' in argv else ''
    if '--may' in argv or '--claim' in argv:
        why = (claim if '--claim' in argv else held)(ds, again)
        for x in why:
            print(f'::warning title=No recording for {ds}::{x}')
        if '--may' in argv and os.environ.get('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
                f.write(f'go={"no" if why else "yes"}\n')
        print(f'{ds}: ' + ('not recorded' if why else 'may be recorded' if '--may' in argv else 'written down as paid'))
        return 1 if why and '--claim' in argv else 0
    if '--script' in argv:
        for p in P:
            print(f"[{p['ch']}{' ' + p['to'] if p.get('to') else ''}] {p['say']}")
        print(f'estimated {estimate(P, d):.0f} s')
        return 0
    if not FREE and not claimed(ds, d):
        print('Nothing was written down for this run, so nothing is paid for: --claim comes first (.github/workflows/briefing.yml).')
        return 1
    try:
        pcm, sr, meta, dur, sent, same = render(d, P)
    except NoKey:
        print('No GEMINI_API_KEY set: skipping the spoken briefing. The day is published without one.')
        return 0
    tempo = 1.0
    top = MAX_SEC3 if d.get('fmt') == 3 else MAX_SEC
    if dur > top:  # the voice ran long: play a little faster, never more than 1.1x
        tempo = round(min(1.1, dur / top), 3)
        for m in meta:
            for k in ('t0', 'tt', 't1'):
                if k in m:
                    m[k] = round(m[k] / tempo, 2)
        dur = round(dur / tempo, 2)
    os.makedirs(OUT, exist_ok=True)
    mp3 = os.path.join(OUT, f'brief-{ds}.mp3')
    to_mp3(pcm, sr, mp3, f'Sutras briefing, {ds}', tempo)
    info = {'date': ds, 'dur': dur, 'voice': VOICE, 'model': MODEL, 'speed': tempo, 'src': 'posts' if d.get('fmt') == 3 else 'listen' if d.get('listen') else 'auto',
            'size': os.path.getsize(mp3), 'check': same, 'parts': meta}
    with open(os.path.join(OUT, f'brief-{ds}.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps(info, ensure_ascii=False, separators=(',', ':')))
    prune()
    print(f'Briefing for {ds}: {dur:.0f} s, {len(meta)} parts, {info["size"] // 1024} KB, {sent} characters sent, voice {VOICE}, '
          f'one style; same voice check {same}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
