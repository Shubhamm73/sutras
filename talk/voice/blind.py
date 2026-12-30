"""a second opinion, once, from Google's free listening model: twelve clips in a mixed order, old and new, it isn't told which"""
import base64,json,os,random,re,subprocess,sys,urllib.request
sys.path.insert(0,'scripts')
import make_talk as M
subprocess.run('git fetch -q origin main; git show 514e19f9:data/audio/brief-2026-12-30.mp3 > /tmp/old.mp3; git show 514e19f9:data/audio/brief-2026-12-30.json > /tmp/old.json',shell=True,check=True)
O={p.get('to',p['ch']):p for p in json.load(open('/tmp/old.json'))['parts']}; N={p.get('to',p['ch']):p for p in json.load(open('data/audio/brief-2026-12-30.json'))['parts']}
C=[(k,w,(('/tmp/old.mp3',O) if w=='old' else ('data/audio/brief-2026-12-30.mp3',N))) for k,w in (('openai-eim1-agents-wedding','new'),('seiichi-miyake-tenji-blocks','old'),('openai-eim1-agents-wedding','old'),('pranav-venkatesh-world-rapid-2026','new'),('prompt-explain-why-rule','old'),('onion-cells-tear-gas','new'),('spaghetti-twist-break-two','new'),('bootstraps-1834-joke','old'),('bootstraps-1834-joke','new'),('adam-smith-china-earthquake-finger','new'))]
parts=[{'text':'Here are %d clips, each from a spoken Hinglish briefing made for listeners in India. For EACH clip say: (1) the accent of its ENGLISH words: Indian, American, British or other; (2) whether its HINDI words sound like a native Indian speaker or like a foreigner (or there is no Hindi); (3) how natural and clear it is, 0 to 10, and any word said wrongly; (4) male or female, and whether it seems the same person as clip 1. Answer only with a JSON list of {"clip","english","hindi","natural","wrong","same"}.'%len(C)}]
for n,(k,w,(f,P)) in enumerate(C,1):
    a=P[k]['t0']; b=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t','35','-i',f,'-ac','1','-b:a','64k','-f','mp3','-'],capture_output=True).stdout
    parts+=[{'text':f'Clip {n}:'},{'inlineData':{'mimeType':'audio/mp3','data':base64.b64encode(b).decode()}}]
print(json.dumps([[n,k,w] for n,(k,w,_) in enumerate(C,1)]))
import time
for m in('gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash')*8:
    try:
        j,_=M.ask(f'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',{'contents':[{'role':'user','parts':parts}],'generationConfig':{'temperature':0}},os.environ['GEMINI_API_KEY'].strip(),400)
        t=''.join(p.get('text','') for p in j['candidates'][0]['content']['parts']); print(m); print(t); break
    except Exception as e: print(m,M.verdict(e)[0],file=sys.stderr); time.sleep(15)
