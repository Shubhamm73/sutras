"""what is said at the start of a verse, by three open listeners. No key, nothing changed"""
import json, subprocess, sys, os
import numpy as np
def load(f, a, z):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(z - a), '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(p, '<i2').astype('float32') / 32768
clips = []
for ds in ('2026-12-26', '2026-12-27'):
    b = json.load(open(f'main/data/audio/brief-{ds}.json')); t = {p['key']: p for p in json.load(open(f'main/data/audio/talk-{ds}.json'))['posts']}
    f = f'main/data/audio/brief-{ds}.mp3'
    for p in b['parts']:
        q = t.get(p.get('to'))
        if q and q['tone'] in ('verse', 'poem'):
            clips.append((f'{ds} {p["to"]} first 22 s', f, p['t0'] - .4, p['t0'] + 22))
            clips.append((f'{ds} {p["to"]} first 4 s', f, p['t0'] - .4, p['t0'] + 4))
f = 'main/data/audio/brief-2026-12-27.mp3'
clips[:0] = [('ODD 185.9-187.7', f, 185.9, 187.7), ('ODD 185.4-188.1', f, 185.4, 188.1), ('ODD 186.0-190', f, 186.0, 190), ('VERSE 187.9-206', f, 187.9, 206), ('ALL 185.4-215', f, 185.4, 215), ('Q1', f, 187.9, 193), ('Q2', f, 192, 198), ('Q3', f, 197, 202), ('Q4', f, 200, 206)]
who = sys.argv[1]
if who.startswith('large'):
    from faster_whisper import WhisperModel
    m = WhisperModel(who, device='cpu', compute_type='int8', cpu_threads=4)
    for n, f, a, z in clips:
        x = load(f, a, z)
        for lang in ('hi', 'sa', 'en', None) if n.startswith(('ODD', 'VERSE', 'ALL', 'Q')) else ('hi',):
            S, i = m.transcribe(x, language=lang, beam_size=5, condition_on_previous_text=False, word_timestamps=True)
            S = list(S)
            print(f'{who} | {n} | {lang or "auto " + i.language} | ' + ' / '.join(f'[{a + s.start:.1f}-{a + s.end:.1f} p{np.exp(s.avg_logprob):.2f} ns{s.no_speech_prob:.2f}] ' + ' '.join(f'{w.word.strip()}({w.probability:.2f})' for w in s.words or []) for s in S), flush=True)
else:
    import torch
    from transformers import Wav2Vec2ForCTC, AutoProcessor
    M = 'facebook/mms-1b-all'
    P = AutoProcessor.from_pretrained(M); m = Wav2Vec2ForCTC.from_pretrained(M)
    for lang in ('hin', 'mar'):
        P.tokenizer.set_target_lang(lang); m.load_adapter(lang)
        for n, f, a, z in clips:
            x = P(load(f, a, z), sampling_rate=16000, return_tensors='pt')
            with torch.no_grad():
                ids = torch.argmax(m(**x).logits, -1)[0]
            print(f'mms {lang} | {n} | {P.decode(ids)}', flush=True)
# Sun Dec 27 03:47:55 UTC 2026
# Sun Dec 27 03:53:03 UTC 2026
