"""old against new, two ways that know nothing of the accent listener: which r, o and e the voice says, sound by sound; and one short question a clip to Google's free listening model"""
import base64,json,os,re,subprocess,sys,time
sys.path.insert(0,'scripts')
import make_talk as M
from collections import Counter
OLD,NEW='/tmp/old.mp3','data/audio/brief-2026-12-30.mp3'
subprocess.run('git show 514e19f9:data/audio/brief-2026-12-30.mp3 > /tmp/old.mp3; git show 514e19f9:data/audio/brief-2026-12-30.json > /tmp/old.json; mkdir -p /tmp/raw /tmp/out',shell=True,check=True)
P={'old':(OLD,{p.get('to',p['ch']):p for p in json.load(open('/tmp/old.json'))['parts']}),'new':(NEW,{p.get('to',p['ch']):p for p in json.load(open('data/audio/brief-2026-12-30.json'))['parts']})}
U=['ɹ','ɚ','oʊ','eɪ','ɔːɹ','æ']; I=['r','o','e','oː','eː']
if sys.argv[1]=='sounds':
    import numpy as np, torch
    fe,ph,V,acc,spk,names=M.ears(); ii=names.index('indian')
    for k,w in (('openai-eim1-agents-wedding','new'),('openai-eim1-agents-wedding','old'),('spaghetti-twist-break-two','new'),('seiichi-miyake-tenji-blocks','new'),('pranav-venkatesh-world-rapid-2026','new'),('yoga-sutra-2-33-opposite-thought','new'),('gita-17-15-speech','new')):
        f,Q=P[w]; p=Q[k]; x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(p['t0']),'-t',str(p['t1']-p['t0']),'-i',f,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,'<i2').astype('float32')/32768
        for L in (4,8):
            o=[]
            for t in range(0,int(len(x)/16000)-L+1,2 if L==4 else 4):
                with torch.no_grad(): A=acc.classify_batch(torch.tensor(x[t*16000:(t+L)*16000])[None])[0][0]
                o.append('%d:%s%.2f'%(t,'' if int(A.argmax())==ii else names[int(A.argmax())],float(A[ii])))
            print(k[:14],w,L,'s:',' '.join(o),flush=True)
else:
    T='/tmp/v27.mp3'; subprocess.run('cp data/audio/brief-2026-12-27.mp3 /tmp/v27.mp3',shell=True); P['27 Dec']=(T,{p.get('to',p['ch']):p for p in json.load(open('data/audio/brief-2026-12-27.json'))['parts']})
    k27=[k for k in P['27 Dec'][1] if k not in ('hello','bye')]
    sh=[k for k in P['27 Dec'][1] if k.startswith('gita')][0]
    for k,w,at in [('gita-17-15-speech','new',14),(sh,'27 Dec',14),('hello','new',0),('brihadaranyaka-maitreyi-wealth','new',0),('widowhood-effect-first-three-months','new',0),('onion-cells-tear-gas','new',0),(k27[6],'27 Dec',0),(k27[10],'27 Dec',0)]:
        f,Q=P[w]; b=subprocess.run(['ffmpeg','-v','error','-ss',str(Q[k]['t0']+at),'-t','8' if k=='hello' else '16' if k.startswith('gita') else '30','-i',f,'-ac','1','-b:a','64k','-f','mp3','-'],capture_output=True).stdout
        for m in ('gemini-3.8-flash','gemini-3.6-flash')*2:
            try:
                j,_=M.ask(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',{'contents':[{'role':'user','parts':[{'text':'Listen to this clip, which mixes English and Hindi. Judge by sound alone, not by the words. Is the speaker\'s accent (a) Indian, as someone who grew up in India, or (b) a foreigner\'s, such as American or British? Answer in one line: a or b, how sure 0 to 10, and the one sound that decided it.'},{'inlineData':{'mimeType':'audio/mp3','data':base64.b64encode(b).decode()}}]}],'generationConfig':{'temperature':0}},os.environ['GEMINI_API_KEY'].strip(),60)
                print(k[:26],w,m,'|',' '.join(p.get('text','') for p in j['candidates'][0]['content']['parts'])[:240].replace('\n',' '),flush=True); break
            except Exception as e: print(m,M.verdict(e)[0],file=sys.stderr); time.sleep(12)
# now only the live copy is looked at
