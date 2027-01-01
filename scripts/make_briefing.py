#!/usr/bin/env python3
"""What the recording needs that isn't the telling itself: may this day be recorded, the list of what was paid for, one long sound cut
at its pauses, and the MP3. scripts/make_talk.py makes every morning's briefing; scripts/make_cues.py the bell and its few words.

  python3 scripts/make_briefing.py DATE --may [--again DATE]     # may this day be recorded? No key, no cost

Voice: Gemini text-to-speech, Kore, Shubham's choice of 15 Dec. One person every day (he heard it change inside one briefing on 22 Dec). A key
comes only from the environment variable GEMINI_API_KEY; it is sent in a request header, never printed, never written to a file.
The free key (the repository secret GEMINI_API_KEY_FREE) reads every day. The paid one (GEMINI_API_KEY) reads only what the free one could not, at
Google's half-price tier, for at most ₹28 a day (Shubham, 26 Dec). Whatever is paid for is written into data/audio/paid.json on main before the
key is in reach, and no story is ever paid for twice (25 Dec: "I don't want to spend once by Gemini and then one to you to fix it").
Google's price, 26 Dec 2026: 25 audio tokens a second; gemini-3.8-flash-tts is $9 per million until 31 Dec 2026 and $18 from 1 Jan 2027, half that
at the Flex tier. Only the last KEEP days of MP3 stay in data/audio (the lists of parts stay).
Until 26 December 2026 the whole briefing was one paid reading of each post's `say`; script() still says what those recordings hold.
"""
import base64, glob, http.client, io, json, os, re, socket, subprocess, sys, tempfile, time, urllib.error, urllib.request, wave
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
OUT = os.path.join(DATA, 'audio')
VOICE = os.environ.get('SUTRAS_VOICE', 'Kore')   # Shubham's pick on 15 Dec (firm), from the three samples
MODEL = os.environ.get('SUTRAS_TTS_MODEL', 'gemini-3.8-flash-tts')
MAX_CHARS = 8000   # the most text one run of Voice may send (the bell's words, scripts/make_cues.py)
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent'
RAW = os.environ.get('SUTRAS_RAW', '')   # a folder that keeps each paid reading, and uses it again instead of paying twice
FREE = os.environ.get('SUTRAS_FREE') == 'yes'   # cut a kept reading again: the key is never used
KEEP = 7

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


STYLE = 'warm, calm and clear, like a friend telling you the morning news; natural and unhurried'   # one, for every word, every day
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


def to_mp3(pcm, sr, out, title, tempo=1.0):
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'b.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm)
        af = ['-af', f'atempo={tempo}'] if tempo != 1.0 else []
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, *af, '-ac', '1', '-ar', '24000', '-codec:a', 'libmp3lame',
                        '-b:a', '40k', '-metadata', f'title={title}', '-metadata', 'artist=Sutras', out], check=True)


def prune():
    mp3 = sorted(glob.glob(os.path.join(OUT, 'brief-*.mp3')))
    for f in mp3[:-KEEP]:
        os.remove(f)


# ---------- a day is paid for once ----------
LEDGER = os.environ.get('SUTRAS_LEDGER') or os.path.join(OUT, 'paid.json')   # {date: [one line for every time the paid key was let in: when, which run, which stories, ₹ at most]}


def ledger():
    return json.load(open(LEDGER, encoding='utf-8')) if os.path.exists(LEDGER) else {}


def recorded(ds):
    return os.path.exists(os.path.join(OUT, f'brief-{ds}.json'))


def held(ds, again=''):
    """why this day may not be recorded now; [] when it may. Nothing here needs a key or costs anything"""
    import day3
    import make_talk
    f = os.path.join(DATA, f'day-{ds}.json')
    if not os.path.exists(f):
        return [f'no day file for {ds}']
    d, out = json.load(open(f, encoding='utf-8')), []
    if recorded(ds) and again != ds:
        return [f'{ds} was recorded already. Another is made only on the owner\'s own word, by hand with again = {ds}']
    if os.environ.get('GITHUB_EVENT_NAME') == 'workflow_run' and ds != str(day3.datetime.now(day3.IST).date()):
        return [f'{ds} is not today: an older day is recorded only by hand, so it never takes from this morning\'s free allowance']
    m, t = d.get('made') or {}, make_talk.talk(ds)
    if d.get('fmt') != 3 or not m.get('text') or not t:
        return ['this day has no telling of its stories (rules 4.0)']
    if m.get('bar') != 'passed':
        out += [f'the day did not pass whole: {x}' for x in m.get('bar') or ['not recorded in made']]
    if m['text'] != day3.script_hash(d):
        out.append('the posts are not the ones that passed the checker: bring the day in through scripts/import_day.py')
    by, _ = day3.faults(d, live=True, published=True)
    out += [f'{k}: {x}' for k, v in by.items() for x in v]
    mark = {p['key']: day3.face_mark(p) for p in day3.posts_of(d)}
    n = sum(mark.get(p['key']) == p.get('of') for p in t['posts'])
    if n < day3.tell_min(d):
        out.append(f'only {n} stories can be told aloud; {day3.tell_min(d)} at least')
    return out


def main(argv):
    ds, again = argv[0], (argv[argv.index('--again') + 1:] or [''])[0] if '--again' in argv else ''
    why = held(ds, again)
    for x in why:
        print(f'::warning title=No recording for {ds}::{x}')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(f'go={"no" if why else "yes"}\n')
    print(f'{ds}: ' + ('not recorded' if why else 'may be recorded'))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
