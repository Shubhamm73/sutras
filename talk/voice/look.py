"""what a briefing sounds like, window by window: who speaks (ECAPA), which accent (common accent), which language (VoxLingua), which sounds (espeak phones)"""
import sys,os,json,subprocess,numpy as np,torch
sys.path.insert(0,'scripts')
ds,out=sys.argv[1],sys.argv[2]
import make_talk as M
os.makedirs('/tmp/j',exist_ok=True)
best,bad=M.judged(ds)
pcm={}
S=[]
for r,u,o in best.values():
    if 'a' not in o: print('no edges',u['key'],o['why']); continue
    if r['name'] not in pcm: pcm[r['name']]=np.frombuffer(M.unflac(os.path.join(M.RAW,f'raw-{r["name"]}.flac'),16000),'<i2').astype('float32')/32768
    S.append((r,u,o))
from speechbrain.inference.classifiers import EncoderClassifier
spk=EncoderClassifier.from_hparams('speechbrain/spkrec-ecapa-voxceleb',savedir='/tmp/m1')
lid=EncoderClassifier.from_hparams('speechbrain/lang-id-voxlingua107-ecapa',savedir='/tmp/m2')
acc=EncoderClassifier.from_hparams('Jzuluaga/accent-id-commonaccent_ecapa',savedir='/tmp/m3')
from transformers import Wav2Vec2ForCTC,Wav2Vec2FeatureExtractor
from huggingface_hub import hf_hub_download
N='facebook/wav2vec2-lv-60-espeak-cv-ft'
fe=Wav2Vec2FeatureExtractor.from_pretrained(N);ph=Wav2Vec2ForCTC.from_pretrained(N).eval()
V={v:k for k,v in json.load(open(hf_hub_download(N,'vocab.json'))).items()}
def lab(m): 
    e=m.hparams.label_encoder; return [e.ind2lab[i] for i in range(len(e.ind2lab))]
LL,AL=lab(lid),lab(acc); print(AL,len(LL))
import librosa
res=[]
for r,u,o in S:
    x=pcm[r['name']]; a,z=o['a'],o['z']; W=[w for w in r['words'] if a-.1<=w[0]<z]
    t=a; wins=[]
    while t<z-1.5:
        e=min(z,t+4); y=torch.tensor(x[int(t*16000):int(e*16000)])[None]
        with torch.no_grad():
            s=spk.encode_batch(y)[0,0]; s=s/s.norm()
            L=lid.classify_batch(y)[0].exp()[0]; A=acc.classify_batch(y)[0][0]
            q=ph(**fe(y[0].numpy(),sampling_rate=16000,return_tensors='pt')).logits[0].argmax(-1).tolist()
        p=[V[k] for n,k in enumerate(q) if (n==0 or q[n-1]!=k) and k>3]
        f0=librosa.yin(y[0].numpy(),fmin=90,fmax=400,sr=16000); rms=librosa.feature.rms(y=y[0].numpy())[0]; m=min(len(f0),len(rms)); f=f0[:m][rms[:m]>rms.max()*.2]
        wins.append({'t':round(t-a,2),'txt':' '.join(w[2] for w in W if t<=(w[0]+w[1])/2<e),'spk':[round(float(v),4) for v in s],
          'lid':{LL[i]:round(float(L[i]),3) for i in L.argsort(descending=True)[:4]},'acc':{AL[i]:round(float(A[i]),3) for i in A.argsort(descending=True)[:4]},'ind':round(float(A[AL.index('indian')]),3),
          'ph':' '.join(p),'hz':round(float(np.median(f)),1)})
        t+=2
    res.append({'key':u['key'],'tone':u['tone'],'read':r['name'],'at':[round(a,2),round(z,2)],'why':o['why'],'added':o.get('added'),'same':o['same'],'says':u['says'],'words':[[round(w[0]-a,2),round(w[1]-a,2),w[2]] for w in W],'wins':wins})
    print(ds,u['key'],r['name'],len(wins),flush=True)
json.dump(res,open(out,'w'),ensure_ascii=False)
