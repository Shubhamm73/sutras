/* ---------- the day files: format 3 is read as it is; the older days (format 2) are put into the same shape ---------- */
/* the thirteen kinds. The first days of format 3 and everything saved from them used three other names: kindOf reads both */
const SUBS={shloka:'Shloka',shastra:'Shastra',man:'Being a man',shayari:'Shayari',poem:'Poem',book:'From a book',saying:'Famous saying',people:'People',ai:'AI',sport:'Sport',power:'Power and money',news:'News',world:'How the world works'};
const WASSUB={thinkers:'book',science:'world',cricket:'sport'},kindOf=(k,t)=>k=='lesson'?(TP[t]||TP.wis)[1]:SUBS[k]?k:WASSUB[k]||'people',NEWK=/^(shloka|shastra|man|poem|book|saying|sport|world)$/;
const cap1=t=>t?t[0].toUpperCase()+t.slice(1):'',kindName=p=>p.L?TP[p.L.tp][0]:p.old&&TP[p.tp]?TP[p.tp][0]:p.sub=='world'&&p.corner?cap1(p.corner):SUBS[p.sub]||'';
const COUNT={shloka:1,shastra:1,man:1,shayari:1,poem:1,book:1,saying:1,people:1,ai:1,sport:1,power:1,news:1,world:3},COUNT12={people:2,power:2,ai:1,world:2,sport:1,book:1,shayari:1,news:2};
/* the older topics, by the subject they sit under now */
const TP={micro:['Economics','power'],game:['Game theory','people'],psych:['Psychology','people'],pers:['Persuasion','people'],ethics:['Ethics','book'],math:['Math','world'],ml:['Machine learning','ai'],philo:['Philosophy','book'],veda:['Shastras and Vedas','shastra'],macro:['The economy','power'],fin:['Finance','power'],wis:['Wisdom','book'],cs:['Computing','ai'],ai:['AI','ai'],power:['Power','power'],hist:['History','book'],how:['How things work','world'],big:['Big ideas','book'],story:['True stories','people'],nature:['Nature','world'],words:['Words','shayari'],money:['Money','power'],stat:['Statistics','world'],bio:['Biology','world'],phys:['Physics','world'],chem:['Everyday chemistry','world'],envs:['Environmental science','world'],mnat:['Mother nature','world'],anim:['Animal kingdom','world'],grit:['Manhood and mental toughness','man'],news:['World news','news'],world:['World news','news'],markets:['Markets','power'],poem:['Poetry and shayari','shayari'],meme:['Memes','people'],sport:['Sport','sport'],wow:['Wait, what?','world']};
const src=a=>(Array.isArray(a)?a:[]).filter(s=>Array.isArray(s)&&okU(s[1])).slice(0,6).map(s=>[str(String(s[0]),80)||host(s[1]),s[1]]);
const phOf=h=>isObj(h)&&okU(h.u)&&+h.w>0&&+h.h>0?{u:h.u,w:+h.w,h:+h.h,by:str(String(h.by||''),80),lic:str(String(h.lic||''),40),pg:okU(h.pg)?h.pg:'',alt:str(String(h.alt||''),200)}:null;
const list=(a,n,m)=>(Array.isArray(a)?a:typeof a=='string'?[a]:[]).filter(x=>typeof x=='string'&&x.trim()).slice(0,n).map(x=>x.trim().slice(0,m));
/* what a post gives beyond the briefing (docs/FORMAT.md, "More than the briefing"): every piece may be missing, and a broken one is as good as missing */
const wordsOf=a=>(Array.isArray(a)?a:[]).filter(w=>Array.isArray(w)&&str(w[0],60)&&str(w[1],160)).slice(0,14).map(w=>[str(w[0],60),str(w[1],160),str(w[2],220)]);
const secOf=s=>isObj(s)&&str(s.top,300)&&list(s.turn,2,900).length?{kind:str(s.kind,12),top:str(s.top,300),turn:list(s.turn,2,900),line:str(s.line,220),scene:isObj(s.scene)?s.scene:null,ask:str(s.ask,120)}:null;
const thrOf=t=>isObj(t)&&str(t.name,60)?{name:str(t.name,60),to:str(t.to,90),join:str(t.join,200)}:null;
const realOf=r=>{const h=phOf(r);return h&&str(r.what,220)?{...h,what:str(r.what,220)}:null};
const tryOf=t=>{if(!isObj(t)||!str(t.ask,240))return null;const o={kind:t.kind,ask:str(t.ask,240),say:str(t.say,300)};
 if(t.kind=='guess'){const[a,z,v]=[+t.min,+t.max,+t.a];return a<z&&v>=a&&v<=z&&o.say?{...o,min:a,max:z,a:v,pre:str(t.pre,6),suf:str(t.suf,16)}:null}
 if(t.kind=='pick'){const O=(Array.isArray(t.o)?t.o:[]).filter(x=>Array.isArray(x)&&str(x[0],90)&&str(x[1],240)).slice(0,4).map(x=>[str(x[0],90),str(x[1],240)]);return O.length>1?{...o,o:O}:null}
 if(t.kind=='taps'){const O=list(t.o,4,60);return TUNES[t.tune]&&O.length>1&&+t.a>=0&&+t.a<O.length&&o.say?{...o,tune:t.tune,o:O,a:+t.a}:null}return null};
const whenOf=w=>isObj(w)&&Number.isInteger(w.y)&&str(w.what,120)?{y:w.y,at:str(w.at,40),what:str(w.what,120)}:null;
/* a lesson of the day's thread (docs/FORMAT.md). L holds what only a lesson has; `more` its words, for search and for Ask */
const LVOICE=/^(story|friend|overheard|quiet)$/;
const pieceOf=b=>{if(typeof b=='string')return str(b,1800)||null;if(!isObj(b))return null;if(str(b.h,120))return{h:str(b.h,120)};
 if(Array.isArray(b.lines)&&str(b.en,700))return{v:1,who:str(b.who,50),at:str(b.at,50),u:okU(b.u)?b.u:'',lines:list(b.lines,8,160),roman:list(b.roman,8,240),en:str(b.en,700),lit:str(b.lit,900),big:!!b.big,shaken:!!b.shaken};
 if(str(b.q,800))return{q:str(b.q,800),who:str(b.who,70),by:str(String(b.by||''),90)};if(str(b.say,50)&&str(b.t,400))return{say:str(b.say,50),t:str(b.t,400)};
 if(str(b.pick,300)){const O=(Array.isArray(b.o)?b.o:[]).filter(x=>Array.isArray(x)&&str(x[0],90)&&str(x[1],500)).slice(0,4).map(x=>[str(x[0],90),str(x[1],500)]);return O.length>1?{pick:str(b.pick,300),o:O}:null}
 if(str(b.fig,10))return b;if(isObj(b.photo)){const h=phOf(b.photo);return h?{ph:h,cap:str(b.cap,300)}:null}return null};
const lesOf=p=>{const o=obj(p.origin),B=(Array.isArray(p.body)?p.body:[]).slice(0,90).map(pieceOf).filter(Boolean);return{tp:TP[p.topic]?p.topic:'wis',voice:LVOICE.test(p.voice)?p.voice:'story',ask:str(p.ask,320),answer:str(p.answer,400),body:B,read:Array.isArray(p.read)?p.read:[],
  from:{who:str(o.who,120),y:Number.isInteger(o.y)?o.y:null,what:str(o.what,160),p:+o.p||0}}};
const lesText=B=>B.map(b=>typeof b=='string'?b:b.h||b.en&&b.who+' '+b.en||b.q&&b.who+' '+b.q||b.t||b.cap||'').filter(Boolean);
function norm3(p,d){if(!isObj(p)||!str(p.top,400)||!p.key)return null;const key=String(p.key).slice(0,90),L=p.sub=='lesson'?lesOf(p):null;
 const v=isObj(p.verse)&&Array.isArray(p.verse.lines)&&p.verse.lines.length?{by:[str(p.verse.by,80),str(String(p.verse.at||''),40)].filter(Boolean).join(' '),years:str(String(p.verse.years||''),30),lines:list(p.verse.lines,8,200),roman:list(p.verse.roman,8,200),en:str(p.verse.en,500),tr:str(p.verse.tr,80),own:!!p.verse.own,words:wordsOf(p.verse.words)}:null;
 return{id:'p:'+key,key,d,L,sub:kindOf(p.sub,p.topic),k15:NEWK.test(p.sub),corner:str(p.corner,30),do:str(p.do,240),side:p.side,idea:str(p.idea,200),mood:['light','warm','calm','tense','grim'].includes(p.mood)?p.mood:'light',top:str(p.top,300),turn:list(p.turn,4,900),line:str(p.line,220),
  more:L?lesText(L.body):(Array.isArray(p.more)?p.more:[]).slice(0,8).map(m=>typeof m=='string'?m.trim().slice(0,1400):isObj(m)&&str(m.q,300)&&str(m.a,900)?{q:str(m.q,300),a:str(m.a,900)}:null).filter(Boolean),
  s:src([...(Array.isArray(p.s)?p.s:[]),...[p.second,...(Array.isArray(p.floors)?p.floors:[])].flatMap(x=>isObj(x)&&Array.isArray(x.s)?x.s:[])]),ph:phOf(p.ph),scene:p.scene,after:str(p.after,90),news:str(p.new,240),kept:!!p.kept,verse:v,second:p.mood=='grim'?null:secOf(p.second),floors:p.mood=='grim'?[]:(Array.isArray(p.floors)?p.floors:[]).map(secOf).filter(Boolean).slice(0,3),thr:thrOf(p.thread),tr:p.mood=='grim'?null:tryOf(p.try),real:realOf(p.real),when:whenOf(p.when),who:L?L.from.who:str(p.who,90),work:[str(p.work,120),str(String(p.at||''),40)].filter(Boolean).join(' ')}}
/* one older card -> the new shape. Everything it said is kept: the longer parts go into the fuller story */
const un=s=>String(s||'').replace(/\*/g,'').trim();
const tbl=(cap,rows,cols)=>rows&&rows.length?{t:un(cap),cols,rows}:null;
function chart2(v){if(!isObj(v))return null;const f=(x,o=v)=>x==null||x===''?'':typeof x=='number'?(o.pre||'')+x.toLocaleString('en-US',{maximumFractionDigits:o.dec??2})+(o.suf||o.unit||''):String(x);
 const I=Array.isArray(v.items)?v.items:[],k=v.k;
 if(k=='steps')return I.length?{steps:I.map(x=>un(typeof x=='string'?x:x.l||x.t||'')).filter(Boolean),t:un(v.cap)}:null;
 if(['bars','hbars','dbars','donut'].includes(k)&&I.length)return{t:un(v.cap),bars:I.filter(x=>typeof x.v=='number').map(x=>[un(x.l),x.v,f(x.v),!!x.hi])};
 if(k=='line'&&Array.isArray(v.pts))return tbl(v.cap||v.l,v.pts.filter(x=>x.l).map(x=>[un(x.l),f(x.v)]));
 if(k=='snapshot'&&Array.isArray(v.tiles))return tbl(v.cap,v.tiles.map(x=>[un(x.l),f(x.v,x),x.c!=null?(x.c>0?'+':'')+x.c+'%':'']));
 if(k=='split'&&Array.isArray(v.rows))return tbl(v.cap,v.rows.map(r=>[un(r.l),`${r.la||''} ${f(r.a)}`,`${r.lb||''} ${f(r.b)}`]));
 if(k=='spans'&&I.length)return tbl(v.cap,I.map(x=>[un(x.l),f(x.a,{dec:0}).replace(/,/g,'')+(x.b!=null?' to '+f(x.b,{dec:0}).replace(/,/g,''):'')]));
 if(k=='hemi')return tbl(v.cap,[[un(v.la),f(v.a)],[un(v.lb),f(v.b)]]);
 if((k=='stat'||k=='gauge'||k=='chip'||k=='oil')&&v.v!=null)return tbl(v.cap,[[un(v.l),f(v.v)]]);
 if(k=='link'){const L=x=>un(isObj(x)?x.l:x);return tbl(v.cap,[[L(v.a),L(v.b)],...(v.mid||v.v!=null||v.l?[[un(v.mid||v.l||''),v.v!=null?f(v.v):'']]:[])])}
 if(I.length)return tbl(v.cap,I.map(x=>[un(x.l),[un(x.v!=null?f(x.v):''),un(x.s)].filter(Boolean).join(' · ')]));return null}
function norm2(p,d,kind){if(!isObj(p))return null;const tp=p.tp&&TP[p.tp]?p.tp:kind,sub=(TP[tp]||TP.news)[1],x=obj(p.xp),dt=obj(p.dt),M=[];
 const say=(h,t)=>{t=Array.isArray(t)?t.map(un).filter(Boolean):un(t);if(t&&t.length)M.push({h,t})};
 const top=un(p.big&&kind!='poem'?p.t:p.t||p.hook),turn=list([un(p.b||p.why||'')],1,900);if(!top)return null;
 if(p.hook&&un(p.hook)!=top)M.push({h:'',t:un(p.hook),lead:1});
 if(kind!='wow')say(kind=='news'||kind=='markets'||kind=='world'?'Why it matters':'',p.b?p.why:'');if(p.you)say('What it means for you',p.you);
 for(const[k,h]of[['d','The longer story'],['m','Where it goes wrong'],['e','An example'],['w','Using it']]){const o=obj(dt[k]);if(o.p)say(o.h||h,o.p);if(o.pts)M.push({h:o.p?'':(o.h||h),li:list(o.pts,8,400).map(un)})}
 if(typeof p.dt=='string')say('The longer story',p.dt);
 if(p.rl&&p.rl.x)say('Going deeper',p.rl.x);say('How it works',x.how);say('How it began',x.past);say('What nobody knows yet',x.unk);
 const c=chart2(p.v);if(c)M.push({chart:c});if(isObj(x.data)&&Array.isArray(x.data.rows))M.push({chart:tbl(x.data.cap,x.data.rows.map(r=>r.map(un)),x.data.cols)});
 if(Array.isArray(p.facts)&&p.facts.length)M.push({chart:tbl('In figures',p.facts.filter(Array.isArray).map(r=>r.map(un)))});
 if(isObj(p.sides)&&p.sides.q)M.push({h:un(p.sides.q),li:[...['yes','no'].map(k=>p.sides[k]&&un(p.sides[k].l)+': '+list(p.sides[k].pts,3,300).map(un).join(' ')).filter(Boolean)]});
 if(isObj(p.qt)&&p.qt.q)M.push({h:'',t:'“'+un(p.qt.q)+'” '+un(p.qt.by)});if(isObj(p.pq)&&p.pq.q){M.push({h:'In their own words',t:'“'+un(p.pq.q)+'”'});if(p.pq.m)M.push({h:'',t:un(p.pq.m)})}
 if(isObj(p.tv))say('What is known',[p.tv.v,p.tv.c].filter(Boolean).map(un).join(' '));if(isObj(p.out))say('What happened after',p.out.r);
 if(Array.isArray(p.said))M.push({h:'Who said what',li:p.said.filter(isObj).map(s=>un(s.by)+': “'+un(s.w)+'”')});
 if(isObj(p.vr)&&Array.isArray(p.vr.dv)){M.push({h:'The verse',t:p.vr.dv.join('\n'),v:1});if(p.vr.en)M.push({h:'',t:un(p.vr.en)})}
 if(Array.isArray(p.sk))M.push({h:'Word by word',li:p.sk.filter(Array.isArray).map(r=>r.slice(0,3).map(un).join(' · '))});
 if(Array.isArray(p.frames))M.push({chart:{steps:p.frames.map(un)}});if(p.amp)say('',p.amp);if(p.try)say('Try it',p.try);
 if(isObj(p.mine))M.push({h:'For you',li:Object.values(p.mine).map(un)});
 const T=[...(Array.isArray(p.gloss)?p.gloss:[]),...(Array.isArray(x.terms)?x.terms:[]),...(Array.isArray(p.gl)?p.gl:[]),...(isObj(p.term)?[[p.term.w,p.term.m]]:[])].filter(g=>Array.isArray(g)&&g[0]&&g[1]).map(g=>[un(g[0]),un(g[1])]);
 if(T.length)M.push({h:'Words in this one',li:T.filter((g,i)=>T.findIndex(z=>z[0].toLowerCase()==g[0].toLowerCase())==i).map(g=>g[0]+': '+g[1])});
 const q=isObj(p.q)&&Array.isArray(p.q.o)&&p.q.o.length>1?{q:un(p.q.q),o:p.q.o.map(un).slice(0,4),a:+p.q.a|0,w:un(p.q.w)}:isObj(p.ask)&&p.ask.q?(Array.isArray(p.ask.o)&&p.ask.o.length>1?{q:un(p.ask.q),o:p.ask.o.map(un),a:+(p.ask.i??p.ask.a)|0,w:un(typeof p.ask.a=='string'?p.ask.a:'')}:{q:un(p.ask.q),o:null,w:un(p.ask.a)}):null;
 const lines=Array.isArray(p.lines)?p.lines.map(un):null,verse=lines&&lines.length?{by:un(p.by),lines,roman:[],en:un(p.en),years:'',tr:''}:null;
 return{key:p.key||'',d,sub,tp,kind,old:1,idea:un(p.idea||p.sh),mood:/grim|sad|somb/.test(p.mood||'')||/grim|sombre/.test(p.tone||'')?'grim':/tense/.test(p.mood||p.tone||'')?'tense':'calm',top,turn,line:un(p.take||p.see||p.big||''),more:M,q,s:src([...(p.s||[]),...(Array.isArray(p.full)?[p.full]:[])].filter((s,i,a)=>Array.isArray(s)&&a.findIndex(z=>z&&z[1]==s[1])==i)),ph:phOf(p.ph),verse,who:isObj(p.wk)?un(p.wk.a):'',work:isObj(p.wk)?un(p.wk.w):'',when:un(p.when)}}
/* the same ids the app has always used, so everything saved, noted or read on a phone still finds its card */
function posts2(d){const dt=d.date,o=[],A=(a,k,id)=>(Array.isArray(a)?a:[]).forEach((p,i)=>{const n=norm2(p,dt,k);if(n){n.id=id(p,i);o.push(n)}});
 A(d.news,'news',(p,i)=>'n:'+dt+':'+(p.key||i));A(d.markets,'markets',(p,i)=>'m:'+dt+':'+(p.key||i));A(d.world,'world',(p,i)=>'w:'+(p.key||dt+i)+':'+(p.rev||1));
 A(d.lessons,'lesson',(p,i)=>'x:'+(p.key||dt+':'+i));A(d.poems,'poem',(p,i)=>'x:'+(p.key||dt+':'+i));A(d.timeless,'timeless',(p,i)=>'t:'+(p.key||dt+':'+i));
 (Array.isArray(d.wow)?d.wow:[]).forEach((w,i)=>{if(!isObj(w)||!w.t)return;const n=norm2({...w,s:[w.s],tp:'wow'},dt,'wow');if(n){n.id='wow:'+dt+':'+i;o.push(n)}});
 (Array.isArray(d.memes)?d.memes:[]).forEach((m,i)=>{if(!isObj(m)||!m.t)return;const n=norm2({t:m.t,b:m.why,s:[m.s],xp:m.xp,tp:'meme'},dt,'meme');if(n){n.id='meme:'+dt+':'+i;n.key=m.key;if(m.k!='clip'&&okU(m.m))n.ph={u:m.m,w:+m.w||1,h:+m.h||1,by:str(m.by,80),lic:'',pg:'',alt:str(m.alt,200)};o.push(n)}});
 return o}
const pathOf=(j,P)=>{const L=P.filter(p=>p.L);if(!isObj(j.path)||L.length<2)return null;L.forEach((p,i)=>{p.L.i=i});P.sort((a,b)=>(a.L?0:1)-(b.L?0:1));return{name:str(j.path.name,60)||'Today’s thread',open:str(j.path.open,240),n:L.length}};
const DAYF={};/* date -> {date, fmt, posts, tomorrow, mkt, updated} */
function norm(j){if(!isObj(j)||!/^\d{4}-\d\d-\d\d$/.test(j.date||''))return null;
 if(+j.fmt>=3||Array.isArray(j.posts)){const seen=new Set(),P=(j.posts||[]).map(p=>norm3(p,j.date)).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id));if(!P.length)return null;
  /* posts whose thread could not be laid round the thing in their picture (scripts/app_check.mjs, part scenes): theirs is the plain one */const pl=isObj(j.made)&&Array.isArray(j.made.plain)?j.made.plain.map(x=>String(Array.isArray(x)?x[0]:x)):[];for(const p of P)if(pl.includes(p.key))p.plain=1;
  /* the day's thread: its lessons come first, each knows its place */const T=pathOf(j,P);
  return{date:j.date,fmt:3,updated:str(j.updated,40),path:T,posts:P,tomorrow:isObj(j.tomorrow)?str(j.tomorrow.t,240):'',week:isObj(j.week)?j.week:null,mkt:isObj(j.mkt)&&Array.isArray(j.mkt.rows)?{rows:j.mkt.rows.filter(isObj).slice(0,10)}:null}}
 const P=posts2(j);if(!P.length)return null;return{date:j.date,fmt:2,updated:str(j.updated,40),posts:P,tomorrow:'',mkt:Array.isArray(j.mkt)?{when:'From the edition of '+dshort(j.date),rows:j.mkt.filter(isObj).slice(0,10),s:[]}:null}}
const getJ=(u,o)=>fetch(u,o||{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const LK='dailyreels-latest';
/* today's file: the saved copy opens at once, the network copy takes its place when it is newer */
const NET=FAKE?getJ('data/day-'+FAKE+'.json').catch(()=>null).then(j=>j||getJ('data/latest.json')):getJ('data/latest.json?t='+Date.now(),{cache:'no-store'}).then(async j=>{if(j&&norm(j))return j;
  const ix=await getJ('data/index.json?t='+Date.now(),{cache:'no-store'}),ds=((ix&&ix.days)||[]).map(x=>x&&x.date).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x||'')).sort().reverse();
  for(const d of ds.slice(0,4)){const x=await getJ('data/day-'+d+'.json');if(x&&norm(x))return x}return null}).then(j=>{if(j)try{localStorage.setItem(LK,JSON.stringify(j))}catch(e){}return j});
const LOCAL=FAKE?null:(l=>{/* the Android app may have brought the day before it was opened */const k=APP.on&&APP.day?norm(APP.day):null;if(!k||l&&(l.date>k.date||l.date==k.date&&(l.updated||'')>=(k.updated||'')))return l;ls.set(LK,APP.day);return k})(norm(ls.get(LK,null)));
let INDEX=null;const index=()=>INDEX||(INDEX=getJ('data/index.json').then(j=>((j&&j.days)||[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.date)).map(x=>x.date).filter(d=>d<=(FAKE||'9999')).sort().reverse()).then(a=>{if(!a.length)INDEX=null;return a}));
const DAYP={};const loadDay=d=>DAYF[d]?Promise.resolve(DAYF[d]):DAYP[d]||(DAYP[d]=getJ('data/day-'+d+'.json').then(j=>{const n=norm(j);delete DAYP[d];if(n)DAYF[d]=n;return n}));
let RESV=null;const reserve=()=>RESV||(RESV=getJ('lib/reserve.json').then(j=>{const P=((j&&j.posts)||[]).map(p=>norm3(p,'reserve')).filter(Boolean);if(!P.length)RESV=null;return P}));
/* finished threads that stand in when a morning brought no new one (lib/threads.json) */let THRS=null;const spares=()=>THRS||(THRS=getJ('lib/threads.json').then(j=>{const o=((j&&j.threads)||[]).map(t=>{const P=(t.posts||[]).map(p=>norm3(p,'spare')).filter(Boolean);return{path:pathOf(t,P),posts:P}}).filter(t=>t.path);if(!o.length)THRS=null;return o}));
let LIBR=null;/* the timeless library and the first lessons */
const library=()=>LIBR||(LIBR=Promise.all([getJ('lib/timeless.json'),getJ('lib/starter.json')]).then(([t,s])=>{const o=[];((t&&t.cards)||[]).forEach(c=>{const n=norm2(c,'library','timeless');if(n){n.id='t:'+c.key;o.push(n)}});((s&&s.cards)||[]).forEach(c=>{const n=norm2(c,'library',c.lines?'poem':'lesson');if(n){n.id=c.id;o.push(n)}});if(!o.length)LIBR=null;return o}));
/* any post by its id, from what is loaded, the day it was made on, the library, or the copy kept with a save */
const KNOW=new Map();const learnPosts=P=>{for(const p of P)if(!KNOW.has(p.id))KNOW.set(p.id,p);return P};
async function byId(id,d){if(KNOW.has(id))return KNOW.get(id);const m=/^(?:n|m|wow|meme):(\d{4}-\d\d-\d\d):/.exec(id);d=/^\d{4}-/.test(d||'')?d:m&&m[1];
 if(d){const x=await loadDay(d);if(x)learnPosts(x.posts);if(KNOW.has(id))return KNOW.get(id)}
 if(/^(t:|l\d|p\d)/.test(id)){learnPosts(await library());if(KNOW.has(id))return KNOW.get(id)}
 if(id.startsWith('p:')){learnPosts(await reserve());for(const t of await spares())learnPosts(t.posts);if(KNOW.has(id))return KNOW.get(id)}
 const S=ST.saved[id]||ST.notes[id]||ST.liked[id]||ST.hl[id];if(isObj(S)){const n=S.v3?norm3({...S,turn:S.turn||[]},S.d):norm2(S,S.d||'',S.lines?'poem':'lesson');if(n){n.id=id;return n}}
 /* an old link names no day: look back through the days for it */
 if(/^[pxt]:/.test(id))for(const q of (await index()).slice(0,120)){const x=await loadDay(q);if(x){learnPosts(x.posts);if(KNOW.has(id))return KNOW.get(id)}}
 return null}
