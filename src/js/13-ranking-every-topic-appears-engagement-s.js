
/* ---------- ranking: every topic appears; engagement shifts how many and in what order ---------- */
function rankLearn(items){const by={};items.forEach(p=>(by[p.tp]=by[p.tp]||[]).push(p));
 for(const k in by)by[k].sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||(+(a.lv||1)-+(b.lv||1)));
 const tps=Object.keys(by).sort((a,b)=>weight(b)-weight(a)),out=[],n={};tps.forEach(t=>{out.push(by[t].shift());n[t]=1});
 for(;;){let best=null,bs=-1;for(const t of tps){if(!by[t].length)continue;const s=weight(t)/(n[t]+1);if(s>bs){bs=s;best=t}}if(!best)break;out.push(by[best].shift());n[best]++}
 for(let i=1;i<out.length;i++)if(out[i].tp===out[i-1].tp){const j=out.findIndex((q,k)=>k>i&&q.tp!==out[i].tp);if(j>0){const [x]=out.splice(j,1);out.splice(i,0,x)}}
 return out}
const str=(s,n)=>typeof s=='string'?s.slice(0,n):'';
const sk=s=>slug(typeof s=='string'?s:'');
const sv=(o,dp=0)=>dp>4?null:typeof o=='number'?(Number.isFinite(o)?o:0):typeof o=='string'?o.replace(/[<>"'`\\]/g,'').slice(0,80):Array.isArray(o)?o.slice(0,24).map(x=>sv(x,dp+1)):o&&typeof o=='object'?Object.fromEntries(Object.entries(o).slice(0,20).map(([k,x])=>[k.replace(/\W/g,''),sv(x,dp+1)])):null;
/* a quiz's right answer moves to a place set by the card's own key, so where it sits never gives it away (19 Dec: it sat
   first on 18 of 20 quizzes); the same card always shows the same order */
const qMix=(q,k)=>{const n=q.o.length;if(n<2||q.a>=n)return q;let h=7;for(const ch of String(k||''))h=(h*31+ch.charCodeAt(0))>>>0;const t=h%n;if(t===q.a)return q;const o=q.o.slice(),[r]=o.splice(q.a,1);o.splice(t,0,r);return {...q,o,a:t}};
/* the expert layer of a meme or a Wait, what? fact (DATA-SPEC 3.12): how, past and sources only */
const sxp=x=>x&&typeof x=='object'&&!Array.isArray(x)&&typeof x.how=='string'&&x.how.trim()?{how:str(x.how,520),past:str(x.past,470),src:(Array.isArray(x.src)?x.src:[]).filter(t=>Array.isArray(t)&&ok(t[1])).slice(0,2).map(t=>[str(String(t[0]),80),t[1]])}:undefined;
const san=p=>{p=p&&typeof p=='object'?p:{};const lg=typeof p.key=='string'&&/\s/.test(p.key);return {t:str(p.t,140),when:str(p.when,40),b:str(p.b,460),why:str(p.why,300),key:sk(lg?p.t:p.key),take:str(p.take||(lg?p.key:''),240),see:str(p.see,120),sh:str(p.sh,16),hook:str(p.hook,140),try:str(p.try,220),by:str(p.by,60),en:str(p.en,200),
 lv:Math.max(1,Math.min(9,+p.lv|0||1)),ref:sk(p.ref),fx:str(p.fx,40).replace(/[^a-z/]/g,''),rev:Math.max(1,+p.rev|0||1),fu:p.fu&&typeof p.fu=='object'&&/^\d{4}-\d\d-\d\d$/.test(p.fu.d)&&typeof p.fu.k=='string'?{d:p.fu.d,k:sk(p.fu.k)}:undefined,
 idea:str(p.idea,60)||undefined,fs:['world','country','business','personal'].includes(p.fs)?p.fs:undefined,amp:str(p.amp,220)||undefined,
 wk:p.wk&&typeof p.wk=='object'&&typeof p.wk.w=='string'&&typeof p.wk.a=='string'?{a:str(p.wk.a,60),w:str(p.wk.w,90),k:str(p.wk.k,16),y:typeof p.wk.y=='number'||typeof p.wk.y=='string'?String(p.wk.y).slice(0,6):undefined}:undefined,
 qt:p.qt&&typeof p.qt=='object'&&typeof p.qt.q=='string'&&p.qt.q.trim()?{q:str(p.qt.q,240),by:str(p.qt.by,80)}:undefined,
 lines:Array.isArray(p.lines)?p.lines.slice(0,6).map(l=>str(l,90)):undefined,
 go:Array.isArray(p.go)?p.go.filter(g=>g&&typeof g.to=='string').slice(0,3).map(g=>({to:sk(g.to),w:str(g.w,100)})):undefined,
 links:Array.isArray(p.links)?p.links.filter(l=>l&&typeof l.to=='string').slice(0,4).map(l=>({to:sk(l.to),r:str(l.r,140),an:!!l.an})):[],
 st:str(p.st,24)||undefined,term:p.term&&typeof p.term=='object'&&typeof p.term.w=='string'?{w:str(p.term.w,30),m:str(p.term.m,120)}:undefined,
 said:Array.isArray(p.said)?p.said.filter(x=>x&&typeof x.by=='string'&&typeof x.w=='string').slice(0,3).map(x=>({by:str(x.by,40),w:str(x.w,140),r:str(x.r,40)})):undefined,
 sb:Array.isArray(p.sb)?p.sb.filter(x=>x&&typeof x.l=='string').slice(0,3).map(x=>({l:str(x.l,18),v:str(String(x.v??''),10),ex:str(String(x.ex??''),12),r:['beat','miss','met'].includes(x.r)?x.r:'met',n:str(x.n,20)})):undefined,
 gl:Array.isArray(p.gl)?p.gl.filter(x=>Array.isArray(x)&&x.length>1).slice(0,5).map(x=>[str(String(x[0]),16),str(String(x[1]),24)]):undefined,
 vr:p.vr&&typeof p.vr=='object'&&Array.isArray(p.vr.dv)&&p.vr.dv.length?{dv:p.vr.dv.slice(0,4).map(l=>str(l,140)),tr:Array.isArray(p.vr.tr)?p.vr.tr.slice(0,4).map(l=>str(l,160)):[],en:str(p.vr.en,420),by:str(p.vr.by,80),src:str(p.vr.src,80)}:undefined,
 sk:Array.isArray(p.sk)?p.sk.filter(x=>Array.isArray(x)&&x.length>2).slice(0,5).map(x=>[str(String(x[0]),30),str(String(x[1]),40),str(String(x[2]),80)]):undefined,
 facts:Array.isArray(p.facts)?p.facts.filter(f=>Array.isArray(f)&&f.length>1).slice(0,3).map(f=>[str(f[0],20),str(String(f[1]??''),24)]):[],
 v:p.v&&typeof p.v=='object'?sv(p.v):null,s:Array.isArray(p.s)?p.s.filter(s=>Array.isArray(s)&&ok(s[1])).slice(0,3).map(s=>[str(s[0],40),s[1]]):[],tp:T[p.tp]?p.tp:undefined,
 dt:typeof SDT!=='undefined'?SDT(p.dt):undefined,mood:str(p.mood,12).toLowerCase().replace(/[^a-z]/g,''),tone:TONES.includes(p.tone)?p.tone:undefined,ty:typeof TY!='undefined'&&TY[p.ty]?p.ty:undefined,hero:p.hero?1:undefined,ic:typeof p.ic=='string'&&/^[a-z]{2,12}$/.test(p.ic)?p.ic:undefined,prop:typeof p.prop=='string'?p.prop.toLowerCase().replace(/[^a-z:,]/g,'').slice(0,24):undefined,art:p.art&&typeof p.art=='object'&&!Array.isArray(p.art)?sv(p.art):undefined,ill:typeof SILL!=='undefined'?SILL(p.ill):undefined,
 rl:p.rl&&typeof p.rl=='object'&&typeof p.rl.s=='string'&&typeof p.rl.x=='string'&&p.rl.s.trim()&&p.rl.x.trim()?{s:str(p.rl.s,400),x:str(p.rl.x,640)}:undefined,
 big:str(p.big,130)||undefined,
 xp:p.xp&&typeof p.xp=='object'&&!Array.isArray(p.xp)?(x=>({how:str(x.how,760),past:str(x.past,500),unk:str(x.unk,440),data:x.data&&typeof x.data=='object'?{cap:str(x.data.cap,80),cols:Array.isArray(x.data.cols)&&x.data.cols.length>=2&&x.data.cols.length<=3?x.data.cols.map(c=>str(String(c),20)):undefined,rows:(Array.isArray(x.data.rows)?x.data.rows:[]).filter(r=>Array.isArray(r)&&r.length>=2&&r.length<=4).slice(0,8).map(r=>r.map((v,i)=>str(String(v),i?32:48))),s:Array.isArray(x.data.s)&&ok(x.data.s[1])?[str(String(x.data.s[0]),80),x.data.s[1]]:undefined}:undefined,terms:(Array.isArray(x.terms)?x.terms:[]).filter(t=>Array.isArray(t)&&t.length==2).slice(0,5).map(t=>[str(t[0],44),str(t[1],200)]),src:(Array.isArray(x.src)?x.src:[]).filter(t=>Array.isArray(t)&&ok(t[1])).slice(0,3).map(t=>[str(String(t[0]),80),t[1]])}))(p.xp):undefined,
 full:Array.isArray(p.full)&&p.full.length==2&&ok(p.full[1])?[str(String(p.full[0]),60),p.full[1]]:undefined,
 /* signal over spin (19 Dec, DATA-SPEC 3.14 to 3.18): where the facts stand, the document's own words, what happened after, the long view, guess first */
 tv:p.tv&&typeof p.tv=='object'&&typeof p.tv.v=='string'&&p.tv.v.trim()?{v:str(p.tv.v,260),c:str(p.tv.c,260),q:str(p.tv.q,190),s:Array.isArray(p.tv.s)&&ok(p.tv.s[1])?[str(String(p.tv.s[0]),80),p.tv.s[1]]:undefined}:undefined,
 pq:p.pq&&typeof p.pq=='object'&&typeof p.pq.q=='string'&&p.pq.q.trim()&&Array.isArray(p.pq.s)&&ok(p.pq.s[1])?{q:str(p.pq.q,340),m:str(p.pq.m,240),s:[str(String(p.pq.s[0]),80),p.pq.s[1]]}:undefined,
 out:p.out&&typeof p.out=='object'&&typeof p.out.r=='string'&&p.out.r.trim()&&/^\d{4}-\d\d-\d\d$/.test(String(p.out.since||''))?{since:p.out.since,w:str(p.out.w,190),r:str(p.out.r,300),s:Array.isArray(p.out.s)&&ok(p.out.s[1])?[str(String(p.out.s[0]),80),p.out.s[1]]:undefined}:undefined,
 zo:p.zo&&typeof p.zo=='object'&&['lo','now','hi'].every(k=>Array.isArray(p.zo[k])&&p.zo[k].length==2)&&Array.isArray(p.zo.s)&&ok(p.zo.s[1])?{l:str(p.zo.l,64),lo:p.zo.lo.map(x=>str(String(x),30)),md:Array.isArray(p.zo.md)&&p.zo.md.length==2?p.zo.md.map(x=>str(String(x),30)):undefined,now:p.zo.now.map(x=>str(String(x),30)),hi:p.zo.hi.map(x=>str(String(x),30)),s:[str(String(p.zo.s[0]),80),p.zo.s[1]]}:undefined,
 gs:p.gs&&typeof p.gs=='object'&&Array.isArray(p.gs.o)&&p.gs.o.length==3&&[0,1,2].includes(p.gs.a)?{o:p.gs.o.map(x=>str(String(x),18)),a:p.gs.a}:undefined,
 ph:p.ph&&typeof p.ph=='object'&&ok(p.ph.u)&&p.ph.w>0&&p.ph.h>0?{u:p.ph.u,w:+p.ph.w|0,h:+p.ph.h|0,by:str(String(p.ph.by||''),80),lic:str(String(p.ph.lic||''),40),pg:ok(p.ph.pg)?p.ph.pg:'',alt:str(String(p.ph.alt||''),160)}:undefined,
 mine:p.mine&&typeof p.mine=='object'&&!Array.isArray(p.mine)?(o=>Object.keys(o).length?o:undefined)(Object.fromEntries(Object.entries(p.mine).filter(([k,v])=>['money','tech','biz','health','exams','home','travel'].includes(k)&&typeof v=='string'&&v.trim()).slice(0,4).map(([k,v])=>[k,str(v,160)]))):undefined,
 sides:p.sides&&typeof p.sides=='object'&&typeof p.sides.q=='string'&&p.sides.q.trim()&&['yes','no'].every(k=>p.sides[k]&&typeof p.sides[k].l=='string'&&Array.isArray(p.sides[k].pts)&&p.sides[k].pts.length)?{q:str(p.sides.q,160),yes:{l:str(p.sides.yes.l,32),pts:p.sides.yes.pts.slice(0,2).map(x=>str(x,200))},no:{l:str(p.sides.no.l,32),pts:p.sides.no.pts.slice(0,2).map(x=>str(x,200))}}:undefined,
 arc:p.arc&&typeof p.arc=='object'&&typeof p.arc.k=='string'&&typeof p.arc.n=='string'&&+p.arc.i>=1&&+p.arc.of>=+p.arc.i?{k:sk(p.arc.k),n:str(p.arc.n,44),i:+p.arc.i|0,of:Math.min(9,+p.arc.of|0),next:str(p.arc.next,90)||undefined}:undefined,
 ask:p.ask&&typeof p.ask=='object'&&typeof p.ask.q=='string'&&typeof p.ask.a=='string'&&p.ask.q.trim()?(Array.isArray(p.ask.o)&&p.ask.o.length>=2&&p.ask.o.length<=3?(x=>({q:str(p.ask.q,160),a:str(p.ask.a,240),o:x.o,i:x.a}))(qMix({o:p.ask.o.slice(0,3).map(v=>str(String(v),80)),a:Math.min(p.ask.o.length-1,Math.max(0,+p.ask.i|0))},p.key||p.t)):{q:str(p.ask.q,160),a:str(p.ask.a,240)}):undefined,
 look:['pic','num','q','quote','steps','ba'].includes(p.look)?p.look:undefined,
 stl:str(p.stl,96)||undefined,
 /* the voice (24 Dec, DATA-SPEC 3.29) is shown; the light (`li`, 6.8) is only read by the morning's drawing step, never by the app */
 vo:SVO(p),li:undefined,
 you:str(p.you,180)||undefined,
 gloss:Array.isArray(p.gloss)?p.gloss.slice(0,6).filter(g=>Array.isArray(g)&&g.length>=3&&typeof g[0]=='string'&&typeof g[1]=='string').map(g=>[str(g[0],40),str(g[1],120),str(String(g[2]||''),140)]):undefined,
 frames:Array.isArray(p.frames)&&p.frames.length===4&&p.frames.every(x=>typeof x=='string'&&x.trim())?p.frames.map(x=>str(x,100)):undefined,
 ba:p.ba&&typeof p.ba=='object'&&Array.isArray(p.ba.b)&&Array.isArray(p.ba.a)&&p.ba.b.length>=2&&p.ba.a.length>=2?{b:[str(String(p.ba.b[0]),28),str(String(p.ba.b[1]),140)],a:[str(String(p.ba.a[0]),28),str(String(p.ba.a[1]),140)]}:undefined,
 q:p.q&&Array.isArray(p.q.o)?qMix({q:str(p.q.q,160),o:p.q.o.slice(0,4).map(o=>str(o,80)),a:Math.min(3,Math.max(0,+p.q.a|0)),w:str(p.q.w,200)},p.key||p.t):undefined}};
const clean=d=>{if(!d||typeof d.date!='string'||!/^\d{4}-\d\d-\d\d$/.test(d.date)||!Array.isArray(d.news)||!Array.isArray(d.markets))return null;
 const arr=(a,n)=>Array.isArray(a)?a.slice(0,n).map(san):[];
 return {date:d.date,updated:str(d.updated,40),note:str(d.note,200),news:arr(d.news,14),markets:arr(d.markets,10),
  world:arr(d.world,8).map(p=>({...p,tp:'world'})),
  lessons:lessonIcons(arr(d.lessons,24).filter(p=>p.q&&p.tp&&LT.includes(p.tp))),
  timeless:lessonIcons(arr(d.timeless,12).filter(p=>p.tp&&TLT.includes(p.tp)&&p.b).map(p=>({...p,q:undefined}))),
  poems:arr(d.poems,6).filter(p=>p.lines&&p.lines.length).map(p=>({...p,tp:'poem',q:undefined})),
  wow:Array.isArray(d.wow)?d.wow.slice(0,2).filter(w=>w&&typeof w.t=='string'&&w.t.trim()&&Array.isArray(w.s)&&ok(w.s[1])).map(w=>({t:str(w.t,240),why:str(w.why,260),s:[str(String(w.s[0]),60),w.s[1]],k:typeof w.k=='string'?w.k.slice(0,80):undefined,vo:SVO(w),xp:sxp(w.xp),gs:w.gs&&typeof w.gs=='object'&&Array.isArray(w.gs.o)&&w.gs.o.length==3&&[0,1,2].includes(w.gs.a)?{o:w.gs.o.map(x=>str(String(x),18)),a:w.gs.a}:undefined})):[],
  memes:Array.isArray(d.memes)?d.memes.slice(0,8).filter(m=>m&&typeof m.m=='string'&&typeof m.t=='string'&&Array.isArray(m.s)&&ok(m.s[1])).map(m=>({key:str(m.key,60),t:str(m.t,100),k:['pic','gif','clip'].includes(m.k)?m.k:'pic',m:m.m,w:Math.max(1,+m.w|0),h:Math.max(1,+m.h|0),by:str(m.by,60),s:[str(String(m.s[0]),60),m.s[1]],why:str(m.why,220),alt:str(m.alt,170),vo:SVO(m),xp:sxp(m.xp)})):[],
  today:Array.isArray(d.today)?d.today.slice(0,12).map(x=>str(String(x),80)).filter(Boolean):undefined,
  mkt:Array.isArray(d.mkt)?d.mkt.slice(0,8).filter(x=>x&&typeof x.l=='string'&&x.v!=null).map(x=>({l:str(x.l,24),v:str(String(x.v),20),ch:str(String(x.ch||''),20)})):undefined,
  one:d.one&&typeof d.one=='object'&&typeof d.one.t=='string'&&typeof d.one.b=='string'&&typeof d.one.from=='string'?{t:str(d.one.t,100),b:str(d.one.b,380),see:str(d.one.see||'',120),v:d.one.v&&typeof d.one.v=='object'?sv(d.one.v):undefined,from:sk(d.one.from)}:undefined,
  call:d.call&&typeof d.call=='object'&&typeof d.call.q=='string'&&typeof d.call.by=='string'&&typeof d.call.key=='string'?{q:str(d.call.q,140),by:str(d.call.by,10),key:sk(d.call.key),res:Array.isArray(d.call.res)?d.call.res.slice(0,8).filter(r=>r&&r.key&&['yes','no'].includes(r.outcome||r.res)).map(r=>({d:str(String(r.d||''),10),key:sk(r.key),outcome:r.outcome||r.res,note:str(String(r.note||''),140)})):(['yes','no'].includes(d.call.res)?d.call.res:undefined)}:undefined}};
let db=null,pending=null,profReady=false,inflight=false,dirty=false,syncT;
function compact(){const tps={};for(const tp of AT){const s=prof.t[tp];tps[tp]=s?{w:+weight(tp).toFixed(2),views:s.v,sec:Math.round(s.dw/1000),saves:s.s,deeper:s.dp,right:s.r,wrong:s.w,skips:s.sk}:{w:1,views:0,sec:0,saves:0,deeper:0,right:0,wrong:0,skips:0}}
 const L=(o,n)=>Object.values(o).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||''))).slice(0,n).map(x=>({k:x.k||'',t:x.t||'',tp:x.tp||''}));
 const C=Object.values(prof.c),fx={};for(const [k,s] of Object.entries(prof.fx))fx[k]={views:s.n,avgSec:s.n?+(s.dw/s.n/1000).toFixed(1):0};
 return {updated:new Date().toISOString(),streak:streak(),goal:GOAL,doneToday:doneToday(),watched:Object.keys(seen).length,topics:tps,
  missed:L(prof.miss,25),mastered:L(prof.mast,40),deeper:L(prof.deep,25),saved:Object.values(saved).filter(x=>x&&typeof x=='object').slice(-25).map(x=>({k:x.key||'',t:String(x.t||'').slice(0,80),tp:x.tp||''})),
  longest:C.filter(c=>c.d>8000).sort((a,b)=>b.d-a.d).slice(0,15).map(c=>({k:c.k||'',t:c.t,tp:c.tp,sec:Math.round(c.d/1000)})),
  skipped:C.filter(c=>c.v&&c.d/c.v<1500).slice(-15).map(c=>({k:c.k||'',t:c.t,tp:c.tp})),motion:fx,
  review:Object.entries(rev).slice(0,20).map(([id,r])=>({id,due:r.due,n:r.n}))}}
async function flush(){if(!db||!profReady||inflight||!dirty)return;inflight=true;dirty=false;try{await db.doc('feed/profile').set(compact())}catch(e){dirty=true}inflight=false}
function sync(){dirty=true;clearTimeout(syncT);syncT=setTimeout(flush,20000)}
const timed=(pr,ms=10000)=>Promise.race([pr,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function loadDay(dt){if(!db)return;try{const s=await timed(db.doc('feed/day-'+dt).get());if(s&&s.exists){const d=clean(s.data());if(d)state.days[dt]=d}}catch(e){}}