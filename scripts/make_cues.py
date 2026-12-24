#!/usr/bin/env python3
"""The sound between two posts in the briefing: a soft bell, then a few words that name what comes next.

  python3 scripts/make_cues.py            the bell (made here from sine waves) and every clip that isn't there yet
  python3 scripts/make_cues.py --words    what would be read, and nothing else

The words are read once, in the briefing's own voice and style (scripts/make_briefing.py), and kept in data/audio/cues/ for every
day after. A clip that exists is never paid for again: to change one, change its words here and delete its file. A new kind of
post needs its words in CUES. Started by hand: the workflow "Make the spoken briefing" with cues = yes.
data/audio/cues/cues.json: {voice, bell, cues: {KIND or "world/CORNER": [{f, say, dur, tv}]}}. Each file holds the bell and then
the words; tv is the second at which the words start.
"""
import json, os, sys

import make_briefing as B

OUT = os.path.join(B.OUT, 'cues')
VOICE_AT = 1.05      # the words begin while the bell is still fading
CUES = {
    'shloka': ['अब एक श्लोक।', 'एक श्लोक सुनिए।', 'और अब, एक श्लोक।', 'ज़रा एक श्लोक।'],
    'shastra': ['अब शास्त्र की एक बात।', 'शास्त्रों से एक किस्सा।', 'ज़रा शास्त्रों की तरफ़ चलते हैं।', 'एक बात, जो शास्त्र में लिखी है।'],
    'man': ['अब मर्द होने की एक बात।', 'एक बात, जो मर्द कम कहते हैं।', 'अब being a man की बात।', 'यह बात ज़रा मर्दों के लिए।'],
    'shayari': ['अब एक शेर।', 'ज़रा शायरी हो जाए।', 'एक शेर सुनिए।', 'अब थोड़ी शायरी।'],
    'poem': ['अब एक कविता।', 'एक कविता सुनिए।', 'ज़रा एक कविता।', 'और अब, एक कविता।'],
    'book': ['अब एक किताब से।', 'एक किताब का एक पन्ना।', 'चलिए, एक किताब खोलते हैं।', 'किताब से एक छोटी सी बात।'],
    'saying': ['अब एक मशहूर कहावत।', 'यह line तो सुनी होगी।', 'एक बात, जो सब कहते हैं।', 'अब एक famous saying।'],
    'people': ['अब हम लोगों की बात।', 'अब ज़रा अपनी ही बात।', 'एक बात, जो हम सब करते हैं।', 'अब लोगों की बात।'],
    'ai': ['अब AI की बात।', 'ज़रा AI की तरफ़।', 'AI की दुनिया से एक बात।', 'और अब, AI।'],
    'sport': ['अब खेल की बात।', 'चलिए, मैदान में चलते हैं।', 'ज़रा खेल की तरफ़।', 'और अब, sports।'],
    'power': ['अब पैसे और power की बात।', 'ज़रा पैसे की बात।', 'किसका फ़ायदा, किसकी जेब।', 'और अब, power और पैसा।'],
    'news': ['अब एक ख़बर।', 'दुनिया से एक ख़बर।', 'आज की एक ख़बर।', 'और अब, ख़बरों से।'],
    'world': ['अब ज़रा देखते हैं, दुनिया कैसे चलती है।', 'एक चीज़, जो रोज़ सामने होती है।', 'अब थोड़ी सी science।', 'दुनिया के बारे में एक बात।'],
    'world/physics': ['अब physics की एक बात।', 'ज़रा physics की तरफ़।'],
    'world/chemistry': ['अब chemistry की एक बात।', 'ज़रा chemistry की तरफ़।'],
    'world/biology': ['अब biology की एक बात।', 'ज़रा biology की तरफ़।'],
    'world/body': ['अब अपने शरीर की एक बात।', 'ज़रा अपने शरीर की तरफ़।'],
    'world/animals': ['अब एक जानवर की बात।', 'जानवरों की दुनिया से एक बात।'],
    'world/plants': ['अब पेड़ पौधों की बात।', 'ज़रा पेड़ों की तरफ़।'],
    'world/oceans': ['अब समंदर की बात।', 'ज़रा समंदर की तरफ़।'],
    'world/space': ['अब आसमान की बात।', 'ज़रा अंतरिक्ष की तरफ़।'],
    'world/environment': ['अब हवा और पानी की बात।', 'ज़रा environment की बात।'],
    'world/maths': ['अब थोड़ा सा maths, डरिए मत।', 'ज़रा maths की तरफ़।'],
    'world/made things': ['अब एक चीज़, जो इंसान ने बनाई।', 'ज़रा देखते हैं, यह चीज़ कैसे बनी।'],
    'world/cities': ['अब शहर की बात।', 'ज़रा शहर की तरफ़।'],
}


def name(kind, i):
    return f'{kind.replace("/", "-").replace(" ", "-")}-{i + 1}.mp3'


def bell(sr=24000, sec=2.2):
    """a small temple bell heard from the next room: a few partials that fade at their own pace"""
    import numpy as np
    t = np.arange(int(sr * sec)) / sr
    x = sum(a * np.sin(2 * np.pi * f * t + ph) * np.exp(-t / d) for f, a, d, ph in
            ((523.25, 1.0, .75, 0), (524.6, .55, .8, .4), (1046.5, .34, .45, .2), (1571, .16, .28, 0), (2093.6, .07, .2, .3), (2830, .035, .1, 0)))
    x *= np.minimum(1, t / .006) * np.minimum(1, (sec - t) / .25)
    return x / abs(x).max()


def loud(x):
    import numpy as np
    a = np.abs(x)
    return float(np.sqrt((x[a > a.max() * .05] ** 2).mean())) if len(x) else 0.0


def cut(pcm, sr, texts):
    """[(start, end)] of each line in one reading: by the longest silences, each line about as long as its words need"""
    got = B.split_parts(pcm, sr, texts)
    sil, a, z = B.pauses(pcm, sr, .3)
    if len(sil) < len(texts) - 1:
        return got
    top = sorted(sorted(sil, key=lambda s: s[0] - s[1])[:len(texts) - 1])
    edge = [a] + [v for s in top for v in s] + [z]
    alt = list(zip(edge[::2], edge[1::2]))

    def off(c):
        k = sum(y - x for x, y in c) / sum(map(B.likely_sec, texts))
        return max(abs((y - x) - k * B.likely_sec(t)) / (k * B.likely_sec(t) + .5) for (x, y), t in zip(c, texts))
    best = min((c for c in (got, alt) if c), key=off)
    return best if off(best) <= .6 else None


def main(argv):
    import numpy as np
    todo = [(k, i, s) for k, L in CUES.items() for i, s in enumerate(L) if not os.path.exists(os.path.join(OUT, name(k, i)))]
    if '--words' in argv:
        print('\n'.join(f'{name(k, i)}  {s}' for k, i, s in todo), f'\n{len(todo)} lines, {sum(len(s) for _, _, s in todo)} characters')
        return 0
    os.makedirs(OUT, exist_ok=True)
    f = os.path.join(OUT, 'cues.json')
    old = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'cues': {}}
    info = {(k, i): e for k, L in old['cues'].items() for i, e in enumerate(L)}
    bad = 0
    if todo:
        try:
            V = B.Voice()
        except B.NoKey:
            print('No GEMINI_API_KEY: no clips made.')
            return 1
        n = 13   # lines in one reading: long enough to settle into the voice, short enough to be cut safely
        for j in range(0, len(todo), n):
            part = todo[j:j + n]
            texts = [s for _, _, s in part]
            pcm = V.say(B.PAUSE.join(texts), B.STYLE)
            at = cut(pcm, V.sr, texts)
            if at is None:
                print(f'could not cut the reading of {part[0][0]} to {part[-1][0]}; the raw reading is kept, nothing is paid for again')
                bad += 1
                continue
            x = np.frombuffer(pcm[:len(pcm) // 2 * 2], '<i2').astype('float32') / 32768
            for (k, i, s), (a, z) in zip(part, at):
                v = x[int(max(0, a - .05) * V.sr):int((z + .08) * V.sr)].copy()
                e = int(.02 * V.sr)
                v[:e] *= np.linspace(0, 1, e)
                v[-e:] *= np.linspace(1, 0, e)
                v *= .195 / max(loud(v), 1e-4)      # as loud as the briefing itself
                b = bell(V.sr) * .28
                y = np.zeros(max(len(b), int(VOICE_AT * V.sr) + len(v)) + int(.05 * V.sr), 'float32')
                y[:len(b)] += b
                y[int(VOICE_AT * V.sr):int(VOICE_AT * V.sr) + len(v)] += v
                y = np.clip(y, -.97, .97)
                B.to_mp3((y * 32767).astype('<i2').tobytes(), V.sr, os.path.join(OUT, name(k, i)), s)
                info[k, i] = {'f': name(k, i), 'say': s, 'dur': round(len(y) / V.sr, 2), 'tv': VOICE_AT, 'hz': round(B.pitch((v * 32767).clip(-32767, 32767).astype('<i2').tobytes(), V.sr))}
        print(f'{len(todo)} lines, {V.sent} characters sent, voice {B.VOICE}')
    b = bell() * .28      # soft, but heard on a phone in a room
    B.to_mp3((b * 32767).astype('<i2').tobytes(), 24000, os.path.join(OUT, 'bell.mp3'), 'bell')
    cues = {k: [info[k, i] for i in range(len(L)) if (k, i) in info] for k, L in CUES.items()}
    with open(f, 'w', encoding='utf-8') as h:
        json.dump({'voice': B.VOICE, 'bell': {'f': 'bell.mp3', 'dur': round(len(b) / 24000, 2)}, 'cues': {k: v for k, v in cues.items() if v}}, h, ensure_ascii=False, separators=(',', ':'))
    print(f'{sum(map(len, cues.values()))} of {sum(map(len, CUES.values()))} clips are there')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
