import json,subprocess,torch,numpy as np,urllib.request
from transformers import AutoProcessor,Wav2Vec2ForCTC
N='facebook/mms-1b-all'
P=AutoProcessor.from_pretrained(N);m=Wav2Vec2ForCTC.from_pretrained(N,ignore_mismatched_sizes=True).eval();P.tokenizer.set_target_lang('hin');m.load_adapter('hin')
def say(f,a,d):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    with torch.no_grad(): i=m(**P(x,sampling_rate=16000,return_tensors='pt')).logits.argmax(-1)[0]
    return P.decode(i)
for l in open('talk/listen/spots.csv'):
    f,a,d=l.strip().split(',')
    if f.startswith('https://'):
        r=urllib.request.Request(f,headers={'User-Agent':'Mozilla/5.0'});open('/tmp/live.mp3','wb').write(urllib.request.urlopen(r).read());n='/tmp/live.mp3'
    else: n=f
    print(f,a,d,'|',say(n,float(a),float(d)),flush=True)
r=urllib.request.Request('https://sutras.singh-shubhamm73.workers.dev/data/audio/brief-2026-12-27.json',headers={'User-Agent':'Mozilla/5.0'});j=json.loads(urllib.request.urlopen(r).read());import os;print(j['dur'],j['size'],os.path.getsize('/tmp/live.mp3'),j['parts'][4])
