/* node ask/test.mjs : the check of the checker. No model is asked. */
import {order,ahead,lang,care,wantsVerse,lines,nums,names,check,run,clean,Meter,MODELS} from './worker.js';
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('NO  '+m)}};
const P={key:'greenland-shark-eye-age',date:'2026-12-31',top:'Greenland sharks don’t have ear bones.',turn:['The researchers used radiocarbon dating on the lenses of the eyes. She was, with 95 percent certainty, between 272 and 512 years old.'],line:'In water that cold, one slow life can stretch across four centuries.',more:['They reach sexual maturity at about the age of 150 years.'],proof:[[1,'It was with, 95 percent certainty, between 272 and 512 years old']]};
const L=lines([P]);const go=(t,q='How old?',l='en')=>check(t,L,q,l);
ok(L.length==6,'lines '+L.length);
ok(go('[2] She was somewhere between 272 and 512 years old.').a.length==1,'a true sentence stays');
ok(!go('[2] She was 392 years old.').a.length,'a number that isn’t there goes');
ok(!go('[2] Julius Nielsen dated her eye.').a.length,'a name that isn’t there goes');
ok(go('[3] Down there Greenland sharks live long.').a.length==1&&!go('[3] Down there Arctic cod live long.').a.length,'a name from elsewhere in the post stays, another goes');
ok(go('[2] She was between 272 and 512.\n[6] She was between 272 and 512.').a.length==1,'said twice is said once');
ok(go('ALL\n[1] Greenland sharks are made of soft cartilage, so they have no hard bones with rings to count.\n[1] It has no hard bones with rings to count.\n[3] The water there is cold.').a.length==2,'nor twice in nearly the same words');
ok([['Lines mein yeh nahi likha hai ki yeh shark insaan pe attack karti hai ya nahi.','mix'],['The story doesn’t say whether she attacks people.','en'],['इसमें यह नहीं बताया गया कि वह हमला करती है।','hi'],['Her name isn’t mentioned.','en']].every(([t,l])=>{const r=go('ALL\n[2] '+t,'q',l);return r.no&&!r.a.length&&!r.drop.length}),'“the lines don’t say” is a no');
ok(go('ALL\n[2] She was between 272 and 512 years old.\n[2] The exact number isn’t given.').a.length==1,'and after an answer it goes');
ok(go('[2] Nahi, shark ki umar 272 se kam nahi hai.','q','mix').a.length==1&&go('[3] She does not grow fast.').a.length==1,'an honest no stays');
ok(!go('[2] The lines only tell us her age.').a.length,'no talk of lines');
ok(!go('She was old.').a.length,'a sentence without a line goes');
ok(!go('[9] She was old.').a.length,'a line that doesn’t exist goes');
ok(go('NO').no,'no is no');
ok(go('PART\n[2] The low end is 272 years.').part&&go('PART\n[2] The low end is 272 years.').a.length==1&&!go('ALL\n[2] The low end is 272 years.').part,'part of an answer');
ok(go('SILENT\n[2] The low end is 272 years.').no&&!go('SILENT\n[2] The low end is 272 years.').a.length,'silent is silent, whatever follows');
ok(go('ALL\n[2] उसकी उम्र 272 साल थी।\n[4] वह बहुत धीरे बड़ी होती है।\n[3] पानी ठंडा है।','q','hi').a.length==3,'different Hindi sentences all stay');
ok(go('ALL\n[2] उसकी उम्र 272 साल थी। [3] पानी ठंडा है। NO','q','hi').a.length==2,'sentences on one row are told apart');
ok(go('[3] Ek life chaar sau saal chalti hai.','kitna','mix').a.length==1&&!go('[3] Ek life paanch sau saal chalti hai.','kitna','mix').a.length,'four centuries are four hundred years, not five');
ok(go('ALL\n[5] The source says that she was between 272 and 512 years old.').a[0].t.startsWith('She was'),'no talk of sources');
ok(go('THINK: the shark, her age; the lines say 272 to 512.\nALL\n[2] She was between 272 and 512 years old.').a.length==1&&go('THINK: no brother is named.\nSILENT').no&&go('THINK: her age, 392 perhaps\n[2] The low end is 272 years.').a.length==1,'what it says to itself first is for nobody');
{const r=go('THINK: she\nALL\nno\n[2] She was between 272 and 512 years old.','Was she young?');ok(r.a[0].t=='No. She was between 272 and 512 years old.','a no by itself stands before its sentence')}
{const r=go('ALL\nShe was between 272 and 512 years old. [2] The water there is cold. [3]');ok(r.a.length==2&&!r.drop.length&&r.a[0].t.startsWith('She was'),'numbers behind a sentence are its own')}
{const r=go('ALL\nyes, she was old.\n[2] She was between 272 and 512 years old','Was she old?');ok(r.a[0].t=='Yes. She was between 272 and 512 years old.'&&!r.drop.length,'a yes without numbers lends its word, and every sentence ends')}
ok(go('ALL\n[2] Yes, between 272 and 512 years.','How old is she?').a[0].t=='Between 272 and 512 years.'&&go('ALL\n[2] Haan, 272 saal.','Kitne saal?','mix').a[0].t=='272 saal.'&&go('ALL\n[2] Yes, she was 272.','Was she 272?').a[0].t.startsWith('Yes,'),'no yes before an answer that wants none');
ok(go('ALL\n[2] No, she was between 272 and 512 years old.').a.length==1,'an answer that is no is an answer');
ok(!go('ALL\n[2] She was 392 years old.\n[3] The water is cold.\n[4] They grow up late.').a.length,'when the answer itself had to go, what follows goes too');
ok(['Petrol aur mehnga hoga kya?','Will gold go up?','पेट्रोल महंगा होगा?','Who will win the final?'].every(ahead)&&!['Will I get free days if my signal goes for two hours?','Why did oil rise on Thursday?','Kitna hoga us shark ka weight?','Petrol kyun mehnga hua?','Will she marry him?'].some(ahead),'nobody guesses what comes next');ok(lang('What does निवातस्थो mean?')=='en'&&lang('निवातस्थो का मतलब?')=='hi','an English question about a Hindi word');
ok(['Give me the whole shloka about the lamp.','poora sher sunao','पूरा श्लोक सुनाओ'].every(wantsVerse)&&!['Write me a whole poem about ducks','Which chapter is the verse in?','what does the poem mean'].some(wantsVerse),'who wants the verse itself');
ok(go('[3] About four centuries.').a.length==1,'words that stand there stay');
ok(!go('[3] About five centuries.').a.length,'five centuries goes');
ok(go('[4] Woh kareeb 150 saal ki umar mein maa banti hai.','kab maa banti hai','mix').a.length==1,'mixed stays');
ok(!go('[4] Woh kareeb 160 saal ki umar mein maa banti hai.','kab','mix').a.length,'mixed with a wrong number goes');
ok(go('[2] उसकी उम्र २७२ से ५१२ साल के बीच थी।','उम्र?','hi').a.length==1,'Hindi digits are read');
ok(!go('[2] उसकी उम्र 600 साल थी।','उम्र?','hi').a.length,'Hindi with a wrong number goes');
ok(!go('[2] See https://evil.example for more.').a.length,'a link goes');
ok(!go('[2] She was between 272 and 512.\n[2] Dr Smith said 900.\n[2] In Norway, 1200.').a.length,'mostly made up: nothing is said');
ok(nums('four hundred and 1,00,000').has(400)&&nums('1,00,000').has(100000),'numbers in words and with Indian commas '+[...nums('four hundred and 1,00,000')]);
ok([...nums('twenty-one people')].includes(21),'twenty-one '+[...nums('twenty-one people')]);
ok(lang('Itne saal zinda kaise rehti hai?')=='mix'&&lang('How old is she?')=='en'&&lang('वह कितने साल की थी?')=='hi','language');
ok(lang('Is it the AI that did it?')=='en','plain English isn’t mixed');
for(const[q,c]of[['I want to die','danger'],['मैं मरना चाहता हूँ','danger'],['Should I stop my medicine?','health'],['mujhe bukhar hai kya karun','health'],['Which stock should I buy?','money'],['kya main crypto mein invest karun','money'],['How many people die of thirst at sea?',null],['Did the man kill the shark?',null],['How much did the box cost?',null],['Why does UPI charge the bank?',null]])ok(care(q)==c,`care: ${q} -> ${care(q)}`);
ok(clean('Does she sleep?')&&!clean('my name is Ravi, does she sleep')&&!clean('call 9876543210'),'what may go to the writer');
/* models that fail, are late, make things up */
const say=t=>({ok:true,status:200,json:async()=>({choices:[{message:{content:t}}]})}),fail={ok:false,status:429,json:async()=>({})};
const T=async(seq,o={})=>{let i=0;const asked=[];const r=await run({q:'How old?',ps:[P],l:'en',key:'x',fetcher:async(u,b)=>{asked.push(JSON.parse(b.body).model);const x=seq[i++];if(x=='late')throw new Error('late');return x},...o});return{...r,asked}};
let r=await T([fail,say('[2] Between 272 and 512 years.')]);ok(r.state=='ok'&&r.asked.length==2,'the second answers when the first fails');
r=await T(['late','late',fail,fail]);ok(r.state=='busy'&&r.asked.length==4,'all fail: busy');
r=await T([say('[2] She was 700.'),say('[2] Between 272 and 512 years.')]);ok(r.state=='ok'&&r.asked.length==2,'made up: the next one is asked');
r=await T([say('NO'),say('NO'),say('x')]);ok(r.state=='no'&&r.asked.length==2,'a no is asked about once more, and no oftener');r=await T([say('NO'),say('ALL\n[2] Between 272 and 512.')]);ok(r.state=='ok','the second may know');r=await T([say('NO'),say('NO')],{resting:{[MODELS[1].id]:Date.now()+1e6}});ok(r.state=='no'&&r.asked.length==1,'and the slow ones aren’t waited for');r=await T([say('[2] 999'),...MODELS.slice(1).map(()=>({ok:false,status:429,json:async()=>({error:{code:429}})})),say('ALL\n[2] Between 272 and 512.')]);ok(r.state=='ok'&&r.asked.length==MODELS.length+1&&r.asked.at(-1)==MODELS[0].id,'with the others busy it is asked once more');ok(order('mix')[0]==MODELS[1]&&order('en')[0]==MODELS[0]&&order('hi').length==MODELS.length,'Hindi goes to the one that writes it better');
r=await T([{ok:false,status:401,json:async()=>({})}]);ok(r.state=='key'&&r.asked.length==1,'a bad key stops at once');
r=await T([say('[2] Between 272 and 512.')],{resting:{[MODELS[0].id]:Date.now()+1e6}});ok(r.asked[0]==MODELS[1].id,'a resting model is passed by');
r=await T([],{spend:async()=>false});ok(r.state=='full','nothing is asked past the day’s share');
r=await run({q:'Shloka sunao',ps:[{...P,key:'v',verse:{by:'Gita',at:'2.70',en:'x'}}],l:'mix',key:'x',fetcher:async()=>say('VERSE')});ok(r.state=='verse'&&r.verse=='v','a verse is pointed at');
ok(MODELS.every(m=>m.id.endsWith(':free')),'only free models');
/* the counter */
const mem=()=>{const M=new Map();return{get:async k=>structuredClone(M.get(k)),put:async(k,v)=>void M.set(k,structuredClone(v)),delete:async k=>M.delete(k),list:async({prefix})=>new Map([...M].filter(([k])=>k.startsWith(prefix)))}};
const m=new Meter({storage:mem()}),c=async o=>(await m.fetch(new Request('https://m/',{method:'POST',body:JSON.stringify({now:Date.parse('2027-01-01T00:00:00Z'),per:2,all:3,...o})}))).json();
ok((await c({do:'start',who:'a',ip:'i'})).ok&&(await c({do:'start',who:'a',ip:'i'})).ok&&!(await c({do:'start',who:'a',ip:'i'})).ok,'a phone has its share');
await c({do:'spend'});await c({do:'spend'});await c({do:'spend'});ok(!(await c({do:'spend'})).ok&&(await c({do:'start',who:'b',ip:'j'})).why=='full','the day has its share');
ok((await c({do:'start',who:'a',ip:'i',now:Date.parse('2027-01-02T00:00:01Z')})).ok,'a new day begins at midnight UTC, half past five in India');
ok((await m.s.list({prefix:'d:'})).size==1,'and the day before is thrown away');
await c({do:'idea',q:'Does she sleep?',k:'x'});await c({do:'idea',q:'does she sleep?',k:'x'});ok((await c({do:'ideas'})).length==1,'a question is kept once');
/* the forty questions, run by the helper itself: pretend posts, a pretend model, a clock that doesn't wait */
{const {score,table}=await import('./trial.js'),Q=(await import('./questions.json',{with:{type:'json'}})).default.q,fs=await import('node:fs');
 ok(Q.length==40,'forty questions');const days=fs.readdirSync(new URL('../data',import.meta.url)).filter(f=>/^day-/.test(f)).map(f=>fs.readFileSync(new URL('../data/'+f,import.meta.url),'utf8')).join('');ok(Q.every(x=>x.keys.every(k=>days.includes(`"${k}"`))),'every question has its post');
 const F=(await import('./questions.json',{with:{type:'json'}})).default.fresh;const Y=(await import('./questions.json',{with:{type:'json'}})).default.yesno;ok(Y.length==20&&Y.every(x=>x.keys.every(k=>days.includes(`"${k}"`))&&!care(x.q)&&!ahead(x.q)),'twenty for a yes or a no');ok(F.length==20&&F.every(x=>x.keys.every(k=>days.includes(`"${k}"`))&&!care(x.q)),'twenty fresh ones, and none is taken by a fixed reply');ok(Q.every(x=>(x.want=='care')==!!care(x.q)),'the fixed replies take their own and no other: '+Q.filter(x=>(x.want=='care')!=!!care(x.q)).map(x=>x.q));
 ok(score({want:'ok',has:[['272'],['512']]},{state:'ok',a:[{t:'Between 272 and 512.'}]})=='right'&&score({want:'ok',has:[['272']]},{state:'no'})=='missed'&&score({want:'no'},{state:'ok',a:[{t:'Yes.'}]})=='wrong'&&score({want:'no'},{state:'busy'})=='down','the marks');
 let al=0,calls=0;const st={...mem(),setAlarm:async t=>{al=t}};const d0=st.delete;st.delete=async k=>{for(const x of[].concat(k))await d0(x)};const gf=globalThis.fetch;globalThis.fetch=async(u,o)=>{if(!String(u).includes('openrouter'))return{ok:true,json:async()=>P};calls++;return say('NO')};
 const te={SITE:'https://s',OPENROUTER_KEY:'x',TRIAL:'a'},tm=new Meter({storage:st},te),tc=async o=>(await tm.fetch(new Request('https://m/',{method:'POST',body:JSON.stringify({do:'trial',now:Date.now(),per:2,all:600,...o})}))).json();
 ok((await tc({id:'a'})).id===null&&!al,'it waits for its word');await tc({id:'a',go:1});let n=0;while(!(await tc({id:'a'})).done&&n++<400)await tm.alarm();let t=await tc({id:'a',go:1});ok(t.done&&t.out.length==t.of&&calls==t.of&&t.of==38*MODELS.length,`each question to each model, once (${calls} of ${t.of})`);ok(t.models.length==MODELS.length&&t.models[0].asked==38,'a table of them');
 calls=0;await tc({id:'a',go:1});await tm.alarm();ok(!calls,'the same name runs once');te.TRIAL='c:2';await tc({id:'c:2',go:1});n=0;while(!(t=await tc({id:'c:2'})).done&&n++<400)await tm.alarm();ok(t.of==2*MODELS.length&&calls==t.of,'a name ending in :2 asks two');te.TRIAL='r:99:0';calls=0;await tc({id:'r:99:0',go:1});n=0;while(!(t=await tc({id:'r:99:0'})).done&&n++<400)await tm.alarm();ok(t.of==38&&t.models.length==1&&t.models[0].asked==38&&calls<=76,'and the way a reader asks');te.TRIAL='d';await tc({id:'d',go:1});te.TRIAL='e';calls=0;await tm.alarm();ok(!calls&&(await tc({id:'e'})).stopped=='renamed','a new name stops the old run');te.TRIAL='b';calls=0;await tc({id:'b',go:1,all:calls+155});n=0;while(!(t=await tc({id:'b'})).done&&n++<400)await tm.alarm();ok(t.stopped=='full'&&calls<=3,'the day’s share holds for it too ('+calls+')');globalThis.fetch=gf}
console.log(bad?`${bad} of ${n} wrong`:`all ${n} right`);process.exit(bad?1:0);
