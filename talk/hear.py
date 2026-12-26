"""every word of a recording with its second, by an open model on this machine: python3 talk/hear.py FILE[@from-to]"""
import subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
f, _, r = sys.argv[1].partition('@')
a, z = (map(float, r.split('-')) if r else (0, 1e6))
P = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(a), '-i', f, '-t', str(z - a), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
X = np.frombuffer(P, '<i2').astype('float32') / 32768
S, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=4).transcribe(X, language='hi', word_timestamps=True, beam_size=3, condition_on_previous_text=False)
for s in S:
    print('W|' + ' '.join(f'{w.start + a:.2f}:{w.word.strip()}' for w in s.words), flush=True)
