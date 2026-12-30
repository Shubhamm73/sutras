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
    M.RAW='/tmp/raw'; todo=[]; subs=[]
    M.unflac=lambda f,sr=24000:subprocess.run(['ffmpeg','-v','error','-i',f[:-5]+'.mp3','-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout
    for w,(f,Q) in P.items():
        subprocess.run(['cp',f,f'/tmp/raw/raw-{w}.mp3'])
        for k,p in Q.items():
            if k in ('hello','bye') : continue
            t=p['t0']; n=0
            while t<p['t1']-3: z=min(t+20,p['t1']); todo.append((w,t,z,f'/tmp/out/{w}~{k}~{n}.json')); t=z; n+=1
    import threading; M.listen(todo)
    R={}
    for w,a,z,f in todo:
        j=json.load(open(f)); _,k,_=os.path.basename(f).split('~'); r=R.setdefault(k,{}).setdefault(w,[Counter(),[]]); r[0].update(x for _,x in j['ph']); r[1]+=[x[2] for x in j['win']]
    for k,v in R.items(): print(k[:32].ljust(33),*('%s us-sounds %.2f other-accent looks %.2f |'%(w,sum(c[x] for x in U)/max(1,sum(c[x] for x in U+I)),sum(a!='indian' for a in L)/len(L)) for w,(c,L) in v.items()))
else:
    for k,w in (('openai-eim1-agents-wedding','new'),('openai-eim1-agents-wedding','old'),('seiichi-miyake-tenji-blocks','old'),('seiichi-miyake-tenji-blocks','new'),('spaghetti-twist-break-two','new'),('bootstraps-1834-joke','new'),('bootstraps-1834-joke','old'),('adam-smith-china-earthquake-finger','new')):
        f,Q=P[w]; b=subprocess.run(['ffmpeg','-v','error','-ss',str(Q[k]['t0']),'-t','30','-i',f,'-ac','1','-b:a','64k','-f','mp3','-'],capture_output=True).stdout
        for m in ('gemini-3.8-flash','gemini-3.6-flash')*4:
            try:
                j,_=M.ask(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',{'contents':[{'role':'user','parts':[{'text':'Listen to this clip, which mixes English and Hindi. Judge by sound alone, not by the words. Is the speaker\'s accent (a) Indian, as someone who grew up in India, or (b) a foreigner\'s, such as American or British? Answer in one line: a or b, how sure 0 to 10, and the one sound that decided it.'},{'inlineData':{'mimeType':'audio/mp3','data':base64.b64encode(b).decode()}}]}],'generationConfig':{'temperature':0}},os.environ['GEMINI_API_KEY'].strip(),120)
                print(k[:26],w,m,'|',' '.join(p.get('text','') for p in j['candidates'][0]['content']['parts'])[:240].replace('\n',' '),flush=True); break
            except Exception as e: print(m,M.verdict(e)[0],file=sys.stderr); time.sleep(12)
