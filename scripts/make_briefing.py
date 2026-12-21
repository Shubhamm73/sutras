#!/usr/bin/env python3
"""Make the day's spoken briefing for listen mode.

Usage:
  python3 scripts/make_briefing.py 2026-12-15            # data/day-2026-12-15.json -> data/audio/brief-2026-12-15.{mp3,json}
  python3 scripts/make_briefing.py 2026-12-15 --script   # print the script and its estimated length, make no audio

The script comes from the day's "listen" field (DATA-SPEC section 12), written by the morning routine. Until 21 Dec it
was Hinglish led by Hindi; from 22 Dec it is mostly English (about 80%) with a few short Hindi words in Devanagari, and
a poem's original lines come before its English meaning. One Gemini voice reads it, switching language mid-sentence.
A day without it gets a plainer script built from its cards. The shloka itself is always read from the verse card,
slowly, so its words are never retyped.

Voice: Gemini text-to-speech (Google's Gemini API), Shubham's choice on 15 Dec. The key comes only from the
environment variable GEMINI_API_KEY (a GitHub repository secret); it is sent in a request header, never printed,
never written to a file. Without the key the script says so and exits 0, so the day still publishes.
Cost (Google's price page, 15 Dec 2026): 25 audio tokens a second; gemini-3.8-flash-tts output is $9 per million
audio tokens until 31 Dec 2026 and $18 from 1 Jan 2027. A 6-minute briefing is about 9,000 tokens, so about
8 US cents a day now and 16 cents a day from January. MAX_CHARS caps what one day can ever send.
Output: a small mono MP3 and a JSON list of chapters with start and end times, which the app uses to light up the
card being read. The briefing is kept to 6 minutes: it drops the last news items before speaking if the script
looks too long, and plays a little faster (up to 1.1x) if the voice still runs over.

  python3 scripts/make_briefing.py --samples             # three short voice samples into data/audio/samples/
Only the last KEEP days of MP3 stay in data/audio (the chapter files stay); a day's own card file is never touched.
"""
import base64, glob, io, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.request, wave
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data')
OUT = os.path.join(DATA, 'audio')
VOICE = os.environ.get('SUTRAS_VOICE', 'Kore')   # Shubham's pick on 15 Dec (firm), from the three samples
MODEL = os.environ.get('SUTRAS_TTS_MODEL', 'gemini-3.8-flash-tts')
SAMPLE_VOICES = ['Sulafat', 'Charon', 'Kore']   # warm, informative, firm (Google's own words for them)
MAX_CHARS = 9000   # hard cap on text sent in one day
ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent'
MAX_SEC = 360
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


STYLE = {'open': 'warm, calm Indian presenter opening a morning briefing; natural Hinglish; unhurried',
         'news': 'calm, clear Indian news presenter; natural Hinglish, Hindi and English mixed as people speak in India; steady pace',
         'markets': 'clear, confident Indian business news presenter; natural Hinglish; steady pace',
         'world': 'calm, clear Indian news presenter; natural Hinglish',
         'lessons': 'friendly, thoughtful teacher; natural Hinglish; relaxed pace',
         'poems': 'gentle, expressive reading of poetry and shayari, with feeling; unhurried',
         'shloka': 'slow, reverent Sanskrit recitation with clear pronunciation, pausing between lines',
         'verse': 'warm, thoughtful explanation in natural Hinglish; unhurried',
         'close': 'warm and friendly sign-off'}


# From 22 Dec (Shubham, 21 Dec): mostly English, about 80%, with a few short Hindi words anyone across India knows, so a
# listener from the South or anyone who knows little Hindi follows every sentence. A poem is read in its original
# lines, then its meaning in plain English; the shloka in Sanskrit, then its meaning in English (DATA-SPEC 12).
EN_FROM = '2026-12-22'
STYLE_EN = {'open': 'warm, calm Indian presenter opening a morning briefing; clear Indian English with the odd Hindi word; unhurried',
            'news': 'calm, clear Indian news presenter speaking simple Indian English, a few Hindi words said naturally; steady pace',
            'markets': 'clear, confident Indian business news presenter; simple Indian English; steady pace',
            'world': 'calm, clear Indian news presenter; simple Indian English',
            'lessons': 'friendly, thoughtful teacher; simple Indian English, a few Hindi words said naturally; relaxed pace',
            'poems': 'gentle, expressive reading: the poem\'s own lines with feeling, in Hindi or Urdu as written, then its meaning in '
                     'clear Indian English; unhurried',
            'shloka': STYLE['shloka'],
            'verse': 'warm, thoughtful explanation in clear Indian English; unhurried',
            'close': 'warm and friendly sign-off; simple Indian English'}


def styles(d):
    return STYLE_EN if str(d.get('date', '')) >= EN_FROM else STYLE


class NoKey(Exception):
    pass


class Voice:
    """One Gemini TTS call per part, so each card's start and end time is exact. Audio: 24 kHz mono 16-bit PCM."""
    sr = 24000

    def __init__(self, voice=VOICE):
        self.key = os.environ.get('GEMINI_API_KEY', '').strip()
        if not self.key:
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
        with urllib.request.urlopen(req, timeout=180) as r:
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
            raise RuntimeError(f'more than {MAX_CHARS} characters in one day; stopping to protect the budget')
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
            except (urllib.error.URLError, TimeoutError) as e:
                if attempt < 5:
                    time.sleep(wait)
                    wait = min(wait * 2, 60)
                    continue
                raise RuntimeError(f'could not reach Gemini: {e}') from None


def silence(sr, sec):
    return b'\x00\x00' * int(sr * sec)


def render(d, P, voice=VOICE):
    V = Voice(voice)
    ST = styles(d)
    pcm, meta, t, prev = [], [], 0.0, None
    sec = lambda b: len(b) / 2 / V.sr
    for p in P:
        gap = (GAP_CH if prev != p['ch'] else GAP_PART) if prev else 0.3
        pcm.append(silence(V.sr, gap))
        t += gap
        t0 = t
        if p['ch'] == 'verse':
            lines = verse_lines(d, p.get('to'))
            if lines:  # the shloka itself, read slowly from the card, then a breath
                a = V.say(' <long pause> '.join(lines), ST['shloka'])
                pcm += [a, silence(V.sr, 0.8)]
                t += sec(a) + 0.8
        a = V.say(p['say'], ST.get(p['ch']))
        pcm.append(a)
        t += sec(a)
        meta.append({**{k: p[k] for k in ('ch', 'to') if p.get(k)}, 't0': round(t0, 2), 't1': round(t, 2), 'say': p['say']})
        prev = p['ch']
    pcm.append(silence(V.sr, 0.6))
    t += 0.6
    return b''.join(pcm), V.sr, meta, round(t, 2), V.sent


def fit(d, P):
    """Drop the last news items until the planned length fits in MAX_SEC (before any audio is paid for)."""
    while estimate(P, d) > MAX_SEC:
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
        pcm, sr, meta, dur, n = render(d, [dict(p) for p in P], v)
        to_mp3(pcm, sr, f, f'Sutras voice sample: {v}')
        print(f'Sample {v}: {dur:.0f} s, {n} characters sent')
    return 0


def prune():
    mp3 = sorted(glob.glob(os.path.join(OUT, 'brief-*.mp3')))
    for f in mp3[:-KEEP]:
        os.remove(f)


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
    if '--script' in argv:
        for p in P:
            print(f"[{p['ch']}{' ' + p['to'] if p.get('to') else ''}] {p['say']}")
        print(f'estimated {estimate(P, d):.0f} s')
        return 0
    try:
        pcm, sr, meta, dur, sent = render(d, P)
    except NoKey:
        print('No GEMINI_API_KEY set: skipping the spoken briefing. The day is published without one.')
        return 0
    tempo = 1.0
    if dur > MAX_SEC:  # the voice ran long: play a little faster, never more than 1.1x
        tempo = round(min(1.1, dur / MAX_SEC), 3)
        for m in meta:
            m['t0'], m['t1'] = round(m['t0'] / tempo, 2), round(m['t1'] / tempo, 2)
        dur = round(dur / tempo, 2)
    os.makedirs(OUT, exist_ok=True)
    mp3 = os.path.join(OUT, f'brief-{ds}.mp3')
    to_mp3(pcm, sr, mp3, f'Sutras briefing, {ds}', tempo)
    info = {'date': ds, 'dur': dur, 'voice': VOICE, 'model': MODEL, 'speed': tempo, 'src': 'listen' if d.get('listen') else 'auto',
            'size': os.path.getsize(mp3), 'parts': meta}
    with open(os.path.join(OUT, f'brief-{ds}.json'), 'w', encoding='utf-8') as f:
        f.write(json.dumps(info, ensure_ascii=False, separators=(',', ':')))
    prune()
    print(f'Briefing for {ds}: {dur:.0f} s, {len(meta)} parts, {info["size"] // 1024} KB, {sent} characters sent, voice {VOICE}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
