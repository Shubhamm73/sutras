/* node ask/test.mjs : the check of the checker. No model is asked. */
import {lang,care,lines,nums,names,check,run,clean,Meter,MODELS} from './worker.js';
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('NO  '+m)}};
const P={key:'greenland-shark-eye-age',date:'2026-12-31',top:'Greenland sharks don’t have ear bones.',turn:['The researchers used radiocarbon dating on the lenses of the eyes. She was, with 95 percent certainty, between 272 and 512 years old.'],line:'In water that cold, one slow life can stretch across four centuries.',more:['They reach sexual maturity at about the age of 150 years.'],proof:[[1,'It was with, 95 percent certainty, between 272 and 512 years old']]};
const L=lines([P]);const go=(t,q='How old?',l='en')=>check(t,L,q,l);
ok(L.length==6,'lines '+L.length);
ok(go('[2] She was somewhere between 272 and 512 years old.').a.length==1,'a true sentence stays');
ok(!go('[2] She was 392 years old.').a.length,'a number that isn’t there goes');
ok(!go('[2] Julius Nielsen dated her eye.').a.length,'a name that isn’t there goes');
ok(go('[3] Down there Greenland sharks live long.').a.length==1&&!go('[3] Down there Arctic cod live long.').a.length,'a name from elsewhere in the post stays, another goes');
ok(go('[2] She was between 272 and 512.\n[6] She was between 272 and 512.').a.length==1,'said twice is said once');
ok(!go('[2] The lines only tell us her age.').a.length,'no talk of lines');
ok(!go('She was old.').a.length,'a sentence without a line goes');
ok(!go('[9] She was old.').a.length,'a line that doesn’t exist goes');
ok(go('NO').no,'no is no');
ok(go('[2] The low end is 272 years.\nNO').no&&go('[2] The low end is 272 years.\nNO').a.length==1,'part of an answer');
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
r=await T([say('NO')]);ok(r.state=='no'&&r.asked.length==1,'a clean no is enough');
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
await c({do:'idea',q:'Does she sleep?',k:'x'});await c({do:'idea',q:'does she sleep?',k:'x'});ok((await c({do:'ideas'})).length==1,'a question is kept once');
/* the forty questions, run by the helper itself: pretend posts, a pretend model, a clock that doesn't wait */
{const {score,table}=await import('./trial.js'),Q=(await import('./questions.json',{with:{type:'json'}})).default.q,fs=await import('node:fs');
 ok(Q.length==40,'forty questions');const days=fs.readdirSync(new URL('../data',import.meta.url)).filter(f=>/^day-/.test(f)).map(f=>fs.readFileSync(new URL('../data/'+f,import.meta.url),'utf8')).join('');ok(Q.every(x=>x.keys.every(k=>days.includes(`"${k}"`))),'every question has its post');
 ok(Q.every(x=>(x.want=='care')==!!care(x.q)),'the fixed replies take their own and no other: '+Q.filter(x=>(x.want=='care')!=!!care(x.q)).map(x=>x.q));
 ok(score({want:'ok',has:[['272'],['512']]},{state:'ok',a:[{t:'Between 272 and 512.'}]})=='right'&&score({want:'ok',has:[['272']]},{state:'no'})=='missed'&&score({want:'no'},{state:'ok',a:[{t:'Yes.'}]})=='wrong'&&score({want:'no'},{state:'busy'})=='down','the marks');
 let al=0,calls=0;const st={...mem(),setAlarm:async t=>{al=t}};const d0=st.delete;st.delete=async k=>{for(const x of[].concat(k))await d0(x)};const gf=globalThis.fetch;globalThis.fetch=async(u,o)=>{if(!String(u).includes('openrouter'))return{ok:true,json:async()=>P};calls++;return say('NO')};
 const te={SITE:'https://s',OPENROUTER_KEY:'x',TRIAL:'a'},tm=new Meter({storage:st},te),tc=async o=>(await tm.fetch(new Request('https://m/',{method:'POST',body:JSON.stringify({do:'trial',now:Date.now(),per:2,all:600,...o})}))).json();
 ok((await tc({id:'a'})).id===null&&!al,'it waits for its word');await tc({id:'a',go:1});let n=0;while(!(await tc({id:'a'})).done&&n++<400)await tm.alarm();let t=await tc({id:'a',go:1});ok(t.done&&t.out.length==t.of&&calls==t.of&&t.of==38*MODELS.length,`each question to each model, once (${calls} of ${t.of})`);ok(t.models.length==MODELS.length&&t.models[0].asked==38,'a table of them');
 calls=0;await tc({id:'a',go:1});await tm.alarm();ok(!calls,'the same name runs once');te.TRIAL='c:2';await tc({id:'c:2',go:1});n=0;while(!(t=await tc({id:'c:2'})).done&&n++<400)await tm.alarm();ok(t.of==2*MODELS.length&&calls==t.of,'a name ending in :2 asks two');te.TRIAL='d';await tc({id:'d',go:1});te.TRIAL='e';calls=0;await tm.alarm();ok(!calls&&(await tc({id:'e'})).stopped=='renamed','a new name stops the old run');te.TRIAL='b';calls=0;await tc({id:'b',go:1,all:calls+155});n=0;while(!(t=await tc({id:'b'})).done&&n++<400)await tm.alarm();ok(t.stopped=='full'&&calls<=3,'the day’s share holds for it too ('+calls+')');globalThis.fetch=gf}
console.log(bad?`${bad} of ${n} wrong`:`all ${n} right`);process.exit(bad?1:0);
