/* ---------- what this phone remembers. The older lists keep their names and shapes (dr_*), so nothing saved is lost ---------- */
const ST={};const STK={saved:'dr_saved',liked:'dr_liked',notes:'dr_notes',hl:'dr_hl',hid:'dr_hid',read:'dr_read',seen:'dr_seen',guess:'dr_guess',words:'dr_words',calls:'dr_calls',ret:'dr_ret3',heard:'dr_heard'};
const loadST=()=>{for(const k in STK)ST[k]=obj(ls.get(STK[k],{}));ST.taste=obj(ls.get('dr_taste3',{}));if(!isObj(ST.taste.w))ST.taste={w:{},s:{},n:0};if(!isObj(ST.taste.s))ST.taste.s={};ST.days=obj(ls.get('dr_day3',{}));ST.place=obj(ls.get('dr_place',{}))};loadST();
const saveST=k=>{ls.set(STK[k],ST[k]);if(/^(saved|notes|hl|liked|words)$/.test(k))bookFresh()};
/* the copy kept with a save is small and enough to show the line, and the post itself when the network is away */
const slim=p=>p.old?{key:p.key,t:p.top,b:(p.turn||[])[0]||'',take:p.line,tp:p.tp,d:p.d,lines:p.verse?p.verse.lines:undefined,by:p.verse?p.verse.by:undefined,s:p.s}:p.L?{v3:1,key:p.key,d:p.d,sub:'lesson',topic:p.L.tp,voice:p.L.voice,mood:p.mood,idea:p.idea,top:p.top,turn:p.turn,line:p.line,ask:p.L.ask,origin:p.L.from,s:p.s,ph:p.ph||undefined,scene:p.scene}:{v3:1,key:p.key,d:p.d,sub:p.sub,mood:p.mood,idea:p.idea,top:p.top,turn:p.turn,line:p.line,more:p.more,s:p.s,ph:p.ph||undefined,scene:p.scene,verse:p.verse||undefined,who:p.who||undefined,work:p.work||undefined,do:p.do||undefined,corner:p.corner||undefined,second:p.second||undefined,thread:p.thr||undefined};
const kept=id=>!!ST.saved[id];
function keepSet(p,on){const f=on&&faceOf(p);if(on)ST.saved[p.id]={...slim(p),...(f&&f.line?{as:{top:f.top,line:f.line}}:{}),id:p.id,_at:Date.now(),_sv:Date.now()};else delete ST.saved[p.id];saveST('saved');if(on)learn(p,3);else learn(p,-3)}
/* taste: small weights on the subject, the mood and the words of a post. Only the phone (and the reader's own account) ever holds it */
const STOP=new Set('the a an and or but of to in on at for from with by is are was were be been it its it’s this that these those you your we our they their he she his her him them i me my not no so if as than then there here how why what who when which about into over under after before more most less just only one two very can could would will do does did has have had out up down all any some'.split(' '));
const toks=p=>[...new Set(((p.idea||'')+' '+(p.top||'')).toLowerCase().replace(/[^a-z\u0900-\u097f ]+/g,' ').split(/\s+/).filter(w=>w.length>3&&!STOP.has(w)))].slice(0,14);
function learn(p,n){if(!p||!n)return;const T=ST.taste,add=(k,v)=>{T.w[k]=Math.max(-8,Math.min(12,(T.w[k]||0)+v))};T.s[p.sub]=Math.max(-10,Math.min(30,(T.s[p.sub]||0)+n));add('m:'+p.mood,n*.3);if(p.side)add('d:'+p.side,n*.5);for(const t of toks(p))add(t,n*.45);
 T.n=(T.n||0)+1;const ks=Object.keys(T.w);if(ks.length>600)ks.sort((a,b)=>Math.abs(T.w[a])-Math.abs(T.w[b])).slice(0,120).forEach(k=>delete T.w[k]);ls.set('dr_taste3',T)}
/* taste kept under the older names still counts */
const fond=k=>(ST.taste.s[k]||0)+Object.keys(WASSUB).reduce((n,o)=>n+(WASSUB[o]==k?ST.taste.s[o]||0:0),0);
const likes=p=>{const W=ST.taste.w;let s=(W['m:'+p.mood]||0)+(p.side?W['d:'+p.side]||0:0);for(const t of toks(p))s+=W[t]||0;return s};
/* what happened to a post on Home: how long it was on screen decides seen, read, or passed over */
const act3={open:p=>{learn(p,2)},send:p=>learn(p,4),nope:p=>learn(p,-5),skip:p=>learn(p,-.6),read:p=>learn(p,.5)};
const markSeen=id=>{if(!ST.seen[id]){ST.seen[id]=today();lazySave('seen')}};
const markRead=p=>{if(!ST.read[p.id]){ST.read[p.id]=Date.now();lazySave('read');act3.read(p);const a=obj(ls.get('dr_act',{}));a[today()]=(a[today()]||0)+1;ls.set('dr_act',a);tallyRead()}};
const lazyT={};const lazySave=k=>{clearTimeout(lazyT[k]);lazyT[k]=setTimeout(()=>idle(()=>saveST(k)),700)};
const flushST=()=>{for(const k in lazyT){clearTimeout(lazyT[k]);if(STK[k])saveST(k)}};
addEventListener('pagehide',flushST);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushST()});
