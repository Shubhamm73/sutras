"""One free call: the same Sanskrit in five ways, to hear which is said most truly. talk/out/sans.mp3 and sans.json (what two ears made of each)"""
import json, os, sys, urllib.error, base64, re, subprocess
sys.path.insert(0, 'scripts')
import make_talk as T, make_briefing as B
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
