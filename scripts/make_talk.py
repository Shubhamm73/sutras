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
EAR = os.environ.get('SUTRAS_EAR', 'gemini-3.8-flash')   # listens back, on the same free key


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
    for n in range(3):
        try:
            j, _ = ask(B.ENDPOINT.format(EAR), body, key, 600)
            return ''.join(p.get('text', '') for p in j['candidates'][0]['content']['parts'])
        except urllib.error.HTTPError as e:
            m = why(e)
            if e.code not in (500, 503) or n == 2:
                return f'(not heard: {e.code} {m})'
            time.sleep(20)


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
            if A.get('listen', True):
                r['heard'] = listen_back(mp3, key)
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


if __name__ == '__main__':
    if sys.argv[1] == 'read':
        sys.exit(read(sys.argv[2]))
