"""One free call: the same Sanskrit in five ways, to hear which is said most truly. talk/out/sans.mp3 and sans.json (what two ears made of each)"""
import json, os, sys, urllib.error, base64, re, subprocess
sys.path.insert(0, 'scripts')
sys.path.insert(0, 'talk')
import make_talk_26dec as T, make_briefing as B
KN = str.maketrans({chr(c): chr(c + 0x380) for c in range(0x0900, 0x0970) if c not in (0x0964, 0x0965)})
V = ['कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', 'दाम्यत, दत्त, दयध्वम्।']
CH = 'a Sanskrit scholar reciting a Vedic verse slowly, every syllable sounded in full with its short final a, long vowels held, consonants crisp'
W = {'deva-warm': (V, 'slow, warm and thoughtful'), 'deva-scholar': (V, CH), 'kannada-scholar': ([x.translate(KN) for x in V], CH),
     'iast-scholar': (['karmaṇy evādhikāras te mā phaleṣu kadācana. mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi.', 'dāmyata, datta, dayadhvam.'], CH),
     'deva-split': (['कर्मण्ये वाधिकारस्ते, मा फलेषु कदाचनऽ। मा कर्म फल हेतुर् भूर्, मा ते सङ्गोऽस्त्व कर्मणि॥', 'दाम्यतऽ, दत्तऽ, दयध्वम्।'], CH)}
key, out = os.environ.get('GEMINI_API_KEY', '').strip(), 'talk/out'
if not os.path.exists(out + '/sans.mp3'):
    parts = [{'text': ' '.join(t) + '\n', 'speech_metadata': {'style': s}} for t, s in W.values()]
    body = {'contents': [{'role': 'user', 'parts': parts}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': B.VOICE}}}}}
    try:
        j, h = T.ask(B.ENDPOINT.format(B.MODEL), body, key)
    except urllib.error.HTTPError as e:
        print('refused', e.code, T.why(e)); sys.exit(1)
    pcm = b''.join(base64.b64decode(p['inlineData']['data']) for p in j['candidates'][0]['content']['parts'] if p.get('inlineData'))
    print(j.get('usageMetadata'), h, len(pcm))
    if pcm[:4] == b'RIFF':
        pcm = pcm[44:]
    T.flac(pcm, 24000, '/tmp/s.flac'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/s.flac', '-b:a', '96k', out + '/sans.mp3'], check=True)
# what two ears make of each, not told which is which
CUTS = [(0, 20.1), (20.1, 40.1), (40.1, 59.7), (59.7, 79.3), (79.3, 98.2)]
q = ('You are a strict teacher of Sanskrit recitation. Five clips follow, A to E, each the same two pieces: Bhagavad Gita 2.47 second and first halves as printed '
     '(karmaṇy evādhikāras te mā phaleṣu kadācana, mā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi) and "dāmyata, datta, dayadhvam". For each clip write in IAST exactly the sounds you hear, '
     'not what they should be. Then mark for each: is the short final a sounded in kadācana, dāmyata, datta (or dropped as in Hindi)? are long vowels long? is ṇ retroflex, ph aspirated (not f), '
     'the cluster stv and dhv clear? does it sound like a foreign or a South or North Indian accent? Score 0 to 10 as Sanskrit recitation. End with the order from best to worst and why, in two lines.')
parts = []
for n, (a, z) in zip('ABCDE', CUTS):
    f = f'/tmp/{n}.mp3'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-i', out + '/sans.mp3', '-t', str(z - a), f], check=True)
    parts += [{'text': f'Clip {n}'}, {'inlineData': {'mimeType': 'audio/mp3', 'data': base64.b64encode(open(f, 'rb').read()).decode()}}]
def one(ear):
    try:
        j, _ = T.ask(B.ENDPOINT.format(ear), {'contents': [{'role': 'user', 'parts': parts + [{'text': q}]}]}, key, 170)
        return f'EAR {ear}\n' + ''.join(p.get('text', '') for p in j['candidates'][0]['content']['parts'])
    except Exception as e:
        return f'EAR {ear} {str(e)[:200]}'
from concurrent.futures import ThreadPoolExecutor
X = ThreadPoolExecutor(); F = [X.submit(one, e) for e in ('gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash')]
from faster_whisper import WhisperModel
import numpy as np
M = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4)
for n in 'ABCDE':
    P = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'/tmp/{n}.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    for l in ('sa', 'hi'):
        S, _ = M.transcribe(np.frombuffer(P, '<i2').astype('float32') / 32768, language=l, beam_size=5, condition_on_previous_text=False)
        print('WH', n, l, ' '.join(s.text for s in S))
for f in F:
    print(f.result(), flush=True)
