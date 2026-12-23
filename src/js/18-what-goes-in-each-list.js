
/* ---------- what goes in each list ---------- */
const fresh=p=>!seen[p.id];
/* For you shows only unread posts, in an order shuffled once per app session (24r-read.js) */
const unread=p=>!rd[p.id];
let SHUF=0;function daySeed(){return hsh('day|'+((typeof state!='undefined'&&state.data&&state.data.date)||today()))}
function newShuffle(){SHUF=daySeed();try{sessionStorage.setItem('dr_shuf',String(SHUF))}catch(e){}}
const shuf=a=>{const sd=daySeed();return a.map(p=>[hsh(sd+'|'+(p.key||p.id)),p]).sort((x,y)=>x[0]-y[0]||String(x[1].id||'').localeCompare(String(y[1].id||''))).map(x=>x[1])};
/* a built-in lesson steps aside when a daily lesson teaches the same idea, so the Lessons list never shows it twice:
   the same named idea ("Anchoring: ..." or a whole title), or two or more of the same content words ("Loss aversion: why
   a fall hurts ..." and "Losses hurt about twice ..."). A built-in lesson that steps aside stays in the archive and search. */
const lhead=t=>{t=String(t||'').trim().toLowerCase();const i=t.indexOf(':');return (i>0?t.slice(0,i):t).trim()};
const LSTOP=new Set('a an and are as at be by can do does for from how in into is it its more most of on one or so than that the their them they this to two what when where who why will with you your yet not no up out over about just own own'.split(' '));
const lwords=t=>new Set(String(t||'').toLowerCase().replace(/[’']s\b/g,'').split(/[^a-z]+/).filter(w=>w.length>2&&!LSTOP.has(w)).map(w=>w.replace(/ing$/,'').replace(/(ss|x|ch|sh)es$/,'$1').replace(/([^s])s$/,'$1')).filter(w=>w.length>2));
const lsame=(a,b)=>{let n=0;for(const w of a)if(b.has(w)&&++n>1)return true;return false};
function lists(){const m=known();KN=m;const all=[...m.values()].map(prep);byKey={};
 const dl=all.filter(p=>p.q&&!/^l\d+$/.test(p.id)),dh=new Set(dl.map(p=>lhead(p.t)).filter(Boolean)),dw=dl.map(p=>lwords(p.t));
 const aside=p=>{if(!/^l\d+$/.test(p.id))return false;if(dh.has(lhead(p.t)))return true;const w=lwords(p.t);return dw.some(x=>lsame(w,x))};
 for(const p of [...all].reverse())if(p.key)byKey[p.key]=p;
 const td=dayPosts(state.data).map(p=>prep(m.get(p.id)||p));td.forEach(p=>{if(p.key)byKey[p.key]=p});
 try{assignLooks(td,(state.data.date||'')+'|'+(state.data.updated||''))}catch(e){}
 return {m,all,td,news:td.filter(p=>p.tp=='news'||p.tp=='world'),mk:td.filter(p=>p.tp=='markets'),wd:[],learn:all.filter(p=>(p.q||p.tp=='poem'||p._tl)&&!aside(p))}}
/* saved posts, the one saved most recently first (each save keeps its own time) */
const savedList=all=>marked(saved,all);
/* R1: Finite Today slots + R2: review/carry set */
const MONEY_TP=new Set(['micro','macro','money','fin']);
const SCI_TP=new Set(['phys','chem','envs','mnat','anim','how','math','stat','cs','ml','ai','bio']);
const MIND_TP=new Set(['psych','pers','game','ethics','philo','grit','hist','big','story','nature','words','power']);
const TODAY_META={newCards:0,wow:0,meme:0,newTotal:0,rev:0};
let TODAY_WOW=null,TODAY_MEME=null;
function pickToday12(Lx){
 const td=state.data.date||today(),tdi=new Set(Lx.td.map(p=>p.id)),isHid=p=>typeof hid!='undefined'&&!!hid[p.id];
 const isOff=p=>typeof mixOf=='function'&&p.tp&&mixOf(p.tp)=='off';
 const okC=p=>p&&unread(p)&&!isHid(p)&&!isOff(p);
 const wOrder=a=>{if(typeof mixW!='function')return shuf(a);return shuf(a).map((p,i)=>[p,mixW(p.tp),i]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]).map(x=>x[0])};
 const wowPool=(state.data.wow||[]).map((w,i)=>({...w,d:td,id:'wow:'+td+':'+i})).filter(w=>typeof HBX=='undefined'||!HBX.has(w.id));
 const mmPool=(typeof memesOf=='function'?memesOf(state.data):[]).filter(m=>typeof HBX=='undefined'||!HBX.has(m.id));
 TODAY_WOW=null;TODAY_MEME=null;
 const out=[],used=new Set(),take=p=>{if(!p||used.has(p.id)||!okC(p))return false;used.add(p.id);out.push(p);return true};
 const edToday=Array.isArray(state.data.today)&&state.data.today.length?state.data.today:null;
 if(edToday){
  for(const ref of edToday){
   if(/^wow:\d+$/.test(ref)){const idx=+ref.split(':')[1];const w=wowPool.find(x=>x.id==='wow:'+td+':'+idx)||wowPool[0];if(w&&!TODAY_WOW)TODAY_WOW=w;continue}
   const mm=mmPool.find(x=>x.key===ref||x.id==='meme:'+td+':'+ref);if(mm){if(!TODAY_MEME)TODAY_MEME=mm;continue}
   const p=Lx.td.find(x=>x.key===ref)||byKey[ref];if(p&&okC(p))take(p)
  }
  const slotMax=12-(TODAY_WOW?1:0)-(TODAY_MEME?1:0);
  if(out.length>slotMax)out.length=slotMax;
  return out
 }
 /* Fallback deterministic slot rule: 3 news/world, 1 markets, 4 lessons (money, science, mind, wis|veda), 1 poem|other, 1 timeless, 1 wow, 1 meme */
 const nPool=(typeof mineFirst=='function'?mineFirst(shuf(Lx.news.filter(okC))):shuf(Lx.news.filter(okC)));
 for(const p of nPool){if(out.length>=3)break;take(p)}
 const mU=Lx.mk.filter(okC),snap=mU.filter(p=>p.v&&p.v.k=='snapshot');
 const mPick=snap[0]||shuf(mU)[0];if(mPick)take(mPick);
 const tdL=Lx.learn.filter(p=>tdi.has(p.id)&&!p._tl&&okC(p));
 const dayNum=+((/\d\d$/.exec(td)||['0'])[0])||0;
 const firstW=dayNum%2===0?'wis':'veda',secondW=firstW==='wis'?'veda':'wis';
 const pickFrom=pred=>{const c=wOrder(tdL.filter(p=>!used.has(p.id)&&pred(p)));return c[0]||null};
 take(pickFrom(p=>MONEY_TP.has(p.tp)));
 take(pickFrom(p=>SCI_TP.has(p.tp)));
 take(pickFrom(p=>MIND_TP.has(p.tp)));
 take(pickFrom(p=>p.tp===firstW)||pickFrom(p=>p.tp===secondW));
 take(pickFrom(p=>p.tp==='poem')||pickFrom(p=>p.tp===secondW)||pickFrom(p=>p.tp===firstW));
 const tdTL=shuf(Lx.learn.filter(p=>tdi.has(p.id)&&p._tl&&okC(p)));
 const libTL=shuf(Lx.learn.filter(p=>!tdi.has(p.id)&&p._tl&&okC(p)));
 if(tdTL[0])take(tdTL[0]);else if(libTL[0])take(libTL[0]);
 if(wowPool[0])TODAY_WOW=wowPool[0];
 if(mmPool[0])TODAY_MEME=mmPool[0];
 const maxCards=12-(TODAY_WOW?1:0)-(TODAY_MEME?1:0);
 if(out.length<maxCards){
  for(const pool of [nPool,shuf(tdL),mU,tdTL,libTL]){
   for(const p of pool){if(out.length>=maxCards)break;take(p)}
   if(out.length>=maxCards)break
  }
 }
 /* Interleave gently: news, markets, lessons, timeless */
 const gN=out.filter(p=>p._k=='news'||p._k=='world'),gM=out.filter(p=>p._k=='markets'),gR=out.filter(p=>!gN.includes(p)&&!gM.includes(p));
 const seq=[];const pat='NMLRLNRLRL';let pi=0;
 const q={N:[...gN],M:[...gM],L:[...gR],R:[...gR]};
 const seenSeq=new Set();const push=p=>{if(p&&!seenSeq.has(p.id)){seenSeq.add(p.id);seq.push(p)}};
 while(gN.length||gM.length||gR.length){const k=pat[pi++%pat.length];
  if(k=='N'&&gN.length)push(gN.shift());else if(k=='M'&&gM.length)push(gM.shift());else if((k=='L'||k=='R')&&gR.length)push(gR.shift());
  else if(gN.length)push(gN.shift());else if(gR.length)push(gR.shift());else if(gM.length)push(gM.shift())}
 return seq
}
function pickTodayOutline(Lx){
 const td=state.data.date||today(),tdi=new Set(Lx.td.map(p=>p.id)),isHid=p=>typeof hid!='undefined'&&!!hid[p.id];
 const isOff=p=>typeof mixOf=='function'&&p.tp&&mixOf(p.tp)=='off';
 const okO=p=>p&&!isHid(p)&&!isOff(p);
 const wOrder=a=>{if(typeof mixW!='function')return shuf(a);return shuf(a).map((p,i)=>[p,mixW(p.tp),i]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]).map(x=>x[0])};
 const wowPool=(state.data.wow||[]).map((w,i)=>({...w,d:td,id:'wow:'+td+':'+i})).filter(w=>typeof HBX=='undefined'||!HBX.has(w.id));
 const mmPool=(typeof memesOf=='function'?memesOf(state.data):[]).filter(m=>typeof HBX=='undefined'||!HBX.has(m.id));
 const out=[],used=new Set();
 const take=p=>{if(!p||used.has(p.id)||!okO(p))return false;used.add(p.id);out.push({id:p.id,title:String(p.sh||p.idea||p.t||'').replace(/\*/g,''),done:!!rd[p.id],kind:'card'});return true};
 const edToday=Array.isArray(state.data.today)&&state.data.today.length?state.data.today:null;
 if(edToday){
  for(const ref of edToday){
   if(out.length>=12)break;
   if(/^wow:\d+$/.test(ref)){const idx=+ref.split(':')[1];const w=wowPool.find(x=>x.id==='wow:'+td+':'+idx)||wowPool[0];if(w&&!used.has(w.id)){used.add(w.id);out.push({id:w.id,title:'Wait, what?',done:false,kind:'wow'})}continue}
   const mm=mmPool.find(x=>x.key===ref||x.id==='meme:'+td+':'+ref);if(mm&&!used.has(mm.id)){used.add(mm.id);const mt=String(mm.t||'Today’s meme').trim();out.push({id:mm.id,title:mt.length>26?mt.slice(0,26).replace(/\s+\S*$/,'')+'…':mt,done:false,kind:'meme'});continue}
   const p=Lx.td.find(x=>x.key===ref)||byKey[ref];if(p)take(p)
  }
  return out
 }
 const nPool=(typeof mineFirst=='function'?mineFirst(shuf(Lx.news.filter(okO))):shuf(Lx.news.filter(okO)));
 for(const p of nPool){if(out.length>=3)break;take(p)}
 const mU=Lx.mk.filter(okO),snap=mU.filter(p=>p.v&&p.v.k=='snapshot');
 const mPick=snap[0]||shuf(mU)[0];if(mPick)take(mPick);
 const tdL=Lx.learn.filter(p=>tdi.has(p.id)&&!p._tl&&okO(p));
 const dayNum=+((/\d\d$/.exec(td)||['0'])[0])||0;
 const firstW=dayNum%2===0?'wis':'veda',secondW=firstW==='wis'?'veda':'wis';
 const pickFrom=pred=>{const c=wOrder(tdL.filter(p=>!used.has(p.id)&&pred(p)));return c[0]||null};
 take(pickFrom(p=>MONEY_TP.has(p.tp)));
 take(pickFrom(p=>SCI_TP.has(p.tp)));
 take(pickFrom(p=>MIND_TP.has(p.tp)));
 take(pickFrom(p=>p.tp===firstW)||pickFrom(p=>p.tp===secondW));
 take(pickFrom(p=>p.tp==='poem')||pickFrom(p=>p.tp===secondW)||pickFrom(p=>p.tp===firstW));
 const tdTL=shuf(Lx.learn.filter(p=>tdi.has(p.id)&&p._tl&&okO(p)));
 const libTL=shuf(Lx.learn.filter(p=>!tdi.has(p.id)&&p._tl&&okO(p)));
 if(tdTL[0])take(tdTL[0]);else if(libTL[0])take(libTL[0]);
 if(wowPool[0]&&out.length<12)out.push({id:wowPool[0].id,title:'Wait, what?',done:false,kind:'wow'});
 if(mmPool[0]&&out.length<12){const mt=String(mmPool[0].t||'Today’s meme').trim();out.push({id:mmPool[0].id,title:mt.length>26?mt.slice(0,26).replace(/\s+\S*$/,'')+'…':mt,done:false,kind:'meme'})}
 if(out.length<12)for(const pool of [nPool,shuf(tdL),mU,tdTL,libTL])for(const p of pool){if(out.length>=12)break;take(p)}
 return out.slice(0,12)
}
/* posts carried over from an earlier edition into today's For you (compose fills it); a day whose lessons and poems are
   all read is remembered on this device (dr_cdone) so the app stops fetching it at every open */
const CY=new Set(),CDONE=ls.get('dr_cdone',{});
const cyDay=d=>{const m=/^\d{4}-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[2])+' '+MON[+m[1]-1]:''};
function cdoneUpdate(){const t0=state.data.date||today();let ch=0;for(const [d,day] of Object.entries(state.days)){if(!day||d>=t0||CDONE[d])continue;
  const P=dayPosts(day).filter(p=>!p._tl&&!['news','markets','world'].includes(p.tp));if(P.length&&P.every(p=>rd[p.id])){CDONE[d]=1;ch=1}}if(ch)ls.set('dr_cdone',CDONE)}
/* the You page (top-bar person icon): one tab per list kept on this device. To add a section later, add a row here. */
const YOU_TABS=[['understand','Overview','bulb',['What you understand','Read or answer a few cards to build your topic map.']],['saved','Saved','mark',null],['liked','Liked','heartf',null]];
/* Settings sits in its own tab, drawn as a cog (24yg-fit.js adds it last), so the lists start right under the tabs */
YOU_TABS.push(['notes','Notes','pen',null]);
/* highlights: lines picked out of stories (24h-highlights.js paints and saves them) */
let hls=ls.get('dr_hl',{});const hlOf=id=>{const h=hls[id];return h&&Array.isArray(h._hl)?h._hl:[]};
YOU_TABS.push(['hl','Highlights','pen',['No highlights yet','Select a few words in any story, then tap Highlight.']]);
YOU_TABS[1][3]=['Nothing saved yet','Open a story and tap Save under it to keep it here.'];YOU_TABS[2][3]=['Nothing liked yet','Tap the heart on any post you enjoyed.'];YOU_TABS[3][3]=['No notes yet','At the end of any story, write your take in one line, or tap \u22ef then Note.'];
function youUnderstandHTML(all){
 const m=known(),td=today(),seenIds=Object.keys(seen).filter(id=>seen[id]);
 const met=seenIds.length,knew=Object.keys(prof.mast||{}).length;
 const due=Object.entries(rev).filter(([,r])=>r&&r.due<=td).length;
 const lDays=typeof learnDaysMap=='function'?Object.keys(learnDaysMap()).length:Object.keys(ls.get('dr_learn_days',{})||{}).length;
 const byTp=new Map();
 for(const id of seenIds){const p=m.get(id);if(!p)continue;const nm=SUBJ[p.tp]||(TOP[grpOf(p)]||{}).n;if(!nm)continue;const o=byTp.get(nm)||{met:0,knew:0,due:0};o.met++;if(prof.mast&&prof.mast[id])o.knew++;if(rev[id]&&rev[id].due<=td)o.due++;byTp.set(nm,o)}
 const rows=[...byTp.entries()].sort((a,b)=>b[1].met-a[1].met||a[0].localeCompare(b[0]));
 const wordsRaw=ls.get('dr_words',{}),wList=wordsRaw&&typeof wordsRaw=='object'?Object.entries(wordsRaw).filter(([,v])=>v&&v.m):[];
 return `<section class="yund" aria-label="What you understand">
 <div class="ygrid">
  <div class="ycard"><b>${met}</b><span>Ideas met</span></div>
  <div class="ycard"><b>${knew}</b><span>Ideas you knew</span></div>
  <div class="ycard"><b>${due}</b><span>Due for review</span></div>
  <div class="ycard"><b>${lDays}</b><span>${lDays==1?'Day':'Days'} you learned</span></div>
 </div>
 <div class="ysec"><h4>By topic</h4>${rows.length?`<div class="ytops">${rows.map(([nm,o])=>`<div class="ytr"><b>${esc(nm)}</b><span>${o.met} met · ${o.knew} known${o.due?` · ${o.due} due`:''}</span></div>`).join('')}</div>`:`<p class="yemp">Open a card or try Guess first to see your topics grow here.</p>`}</div>
 <div class="ysec"><h4>Words you learned</h4>${wList.length?`<div class="ywds">${wList.map(([w,v])=>`<div class="ywd"><b>${esc(v.t||w)}</b><p>${esc(v.m)}</p>${v.e?`<small>${esc(v.e)}</small>`:''}</div>`).join('')}</div>`:`<p class="yemp">Tap any underlined term in a story and choose Keep to save it here.</p>`}</div>
 </section>`}
const marked=(S,all)=>all.filter(p=>S[p.id]).map((p,i)=>[p,+(S[p.id]._at||S[p.id]._sv||0),i]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).map(x=>x[0]);
function youHead(all){if(!YOU_TABS.some(t=>t[0]==state.yt))state.yt='understand';const n={saved:marked(saved,all).length,liked:marked(liked,all).length,notes:marked(notes,all).length,hl:marked(hls,all).length};
 return `<section class="you"><div class="yh"><span class="yav">${ic('user')}</span><div><h3>You</h3><p>Kept on this device only. Nothing here is shared or synced.</p></div></div><div class="ytabs" role="tablist">${YOU_TABS.map(([k,l,i])=>k=='set'?`<button role="tab" data-yt="set" aria-label="${l}" title="${l}" aria-selected="${state.yt===k}" class="ygear${state.yt===k?' on':''}">${ic(i)}</button>`:`<button role="tab" data-yt="${k}" aria-selected="${state.yt===k}" class="${state.yt===k?'on':''}">${l}${n[k]!=null?` <em>${n[k]}</em>`:''}</button>`).join('')}</div>${state.yt=='set'?`<div class="yset">${setRows()}${appRows()}</div>`:state.yt=='understand'?youUnderstandHTML(all):''}</section>`}
const order=a=>[...a.filter(fresh),...a.filter(p=>!fresh(p))];
function compose(){const Lx=lists(),{m,all,news,mk,learn}=Lx;const f=state.f=='world'?'news':state.f;let head='',list=[],tail='',seenL=[];
 if(f=='news'){list=order(news);head=mapBlock(Lx.td)}else if(f=='markets')list=order(mk);
 else if(f=='poems'){const P=learn.filter(p=>p.tp=='poem');list=[...rankLearn(P.filter(fresh)),...P.filter(p=>!fresh(p))]}
 else if(f=='lessons'){/* tabs: Lessons, Economics, Finance, Wisdom, Shastras and Vedas (LTABS in 14) */const lt=state.lt|0,P=learn.filter(p=>p.tp!='poem'&&ltOf(p.tp)===lt);list=[...rankLearn(P.filter(fresh)),...P.filter(p=>!fresh(p))]}
 else if(f=='explore'){head=exploreHead(Lx);list=wanderStarts(Lx)}
 else if(f=='saved'){list=savedList(all)}
 else if(f=='you'){head=youHead(all);list=state.yt=='set'||state.yt=='understand'?[]:state.yt=='liked'?marked(liked,all):state.yt=='notes'?marked(notes,all):state.yt=='hl'?marked(hls,all):savedList(all)}
 else if(f=='archive'){head=archHead(all);const k=state.lib;
  if(k=='saved')list=savedList(all);else if(k=='read')list=all.filter(p=>rd[p.id]).sort((a,b)=>rd[b.id]-rd[a.id]);else if(k=='watched')list=all.filter(p=>seen[p.id]).sort((a,b)=>String(seen[b.id]).localeCompare(String(seen[a.id])));
  else if(k=='starter')list=BASE.map(prep);else if(k=='week'){head+=digestCard(true);list=digestList()}else if(k){const d=k===state.data.date?state.data:state.days[k];list=d?dayPosts(d).map(p=>prep(m.get(p.id)||p)):[]}}
 else{
  CY.clear();
  const td=state.data.date||today(),tdi=new Set(Lx.td.map(p=>p.id)),isHid=p=>typeof hid!='undefined'&&!!hid[p.id];
  if(typeof FF!='undefined'&&FF!='all'){
   /* R1: filter chips expose every unread card of today (and timeless/wow/memes via 24yi/24yn), never truncated to Today 12 */
   list=shuf(Lx.td.filter(p=>unread(p)&&!isHid(p)));
   TODAY_META.newCards=list.length;TODAY_META.wow=0;TODAY_META.meme=0;TODAY_META.newTotal=list.length;TODAY_META.rev=0;
  }else{
   const todayList=pickToday12(Lx),used=new Set(todayList.map(p=>p.id));
   list=[...todayList];
   /* R2: at most 3 older cards — due reviews first (rev[id].due <= td or seen 1/3/7/21d ago), then oldest unread lessons/poems */
   const revDue=Object.entries(rev).filter(([id,r])=>r&&r.due<=td&&m.has(id)&&!used.has(id)).map(([id,r])=>({p:prep({...m.get(id),_rev:1}),due:r.due}))
    .filter(x=>!isHid(x.p)).sort((a,b)=>String(a.due).localeCompare(String(b.due))||String(a.p.id).localeCompare(String(b.p.id))).map(x=>x.p);
   const seenDates=new Set([1,3,7,21].map(n=>addDays(td,-n)));
   const seenDue=learn.filter(p=>!tdi.has(p.id)&&!p._tl&&p.d&&p.d<td&&!rev[p.id]&&!used.has(p.id)&&!isHid(p)&&typeof seen[p.id]=='string'&&seenDates.has(seen[p.id]))
    .sort((a,b)=>String(seen[a.id]).localeCompare(String(seen[b.id]))||String(a.id).localeCompare(String(b.id)))
    .map(p=>prep({...p,_rev:1}));
   const older=[],due=[...revDue,...seenDue];
   for(const p of due){if(older.length>=3)break;if(used.has(p.id))continue;older.push(p);used.add(p.id);CY.add(p.id)}
   if(older.length<3){
    const oldPool=learn.filter(p=>!tdi.has(p.id)&&!p._tl&&p.d&&p.d<td&&unread(p)&&!rev[p.id]&&!used.has(p.id)&&!isHid(p));
    const byD={};for(const p of oldPool)(byD[p.d]=byD[p.d]||[]).push(p);
    for(const d of Object.keys(byD).sort()){for(const p of shuf(byD[d])){if(older.length>=3)break;older.push(p);used.add(p.id);CY.add(p.id)}if(older.length>=3)break}
   }
   list.push(...older);
   TODAY_META.newCards=todayList.length;TODAY_META.wow=TODAY_WOW?1:0;TODAY_META.meme=TODAY_MEME?1:0;TODAY_META.newTotal=todayList.length+TODAY_META.wow+TODAY_META.meme;TODAY_META.rev=older.length;
  }
  head=listenCard()+(isSun(today())&&state.data.date>=addDays(today(),-1)?digestCard():'')+briefCard(news.filter(unread))+verseCard()}
 return {head,list,seenL,Lx}}
function archHead(all){const days=[...new Set([state.data.date,...state.index.map(x=>x.date)].filter(Boolean))].sort().reverse();
 const nS=all.filter(p=>saved[p.id]).length,nW=all.filter(p=>seen[p.id]).length,nR=all.filter(p=>rd[p.id]).length;
 if(!state.lib)state.lib=days.find(d=>d!==state.data.date)||'saved';
 const b=(k,l)=>`<button data-lib="${esc(k)}" class="${state.lib===k?'on':''}">${l}</button>`;
 return `<section class="arch"><h3>Every day stays here</h3><p>Past days, the posts you saved, read and watched.</p><div class="achips">${b('saved',`${ic('mark')}Saved <em>${nS}</em>`)}${b('read',`${ic('chk')}Read <em>${nR}</em>`)}${b('watched',`${ic('chk')}Watched <em>${nW}</em>`)}${b('week','This week')}${days.map(d=>b(d,d===today()?'Today':esc(dayName(d)))).join('')}${b('starter','Starter lessons')}</div></section>`}

/* ---------- News only: a map of how today's stories connect ----------
   a ring of stories grouped by section, curved links through the middle; tap a dot to light up its links
   and read what connects them underneath. Built once per render, drawn as plain SVG, no running animation. */
const MG={news:{n:'News',c:'#ff8a7a'},world:{n:'World now',c:'#5fe0c4'},markets:{n:'Markets',c:'#8ec5ff'}};
let SMAP=null;
function mapData(posts){const P=posts.filter(p=>['news','markets','world'].includes(p.tp)&&p.key),by={},E=[],seenE=new Set();P.forEach(p=>by[p.key]=p);
 P.forEach(p=>(p.links||[]).forEach(l=>{if(!l||!by[l.to]||l.to===p.key)return;const id=[p.key,l.to].sort().join('|');if(seenE.has(id))return;seenE.add(id);E.push({a:p.key,b:l.to,an:!!l.an,r:String(l.r||'')})}));
 const deg={};E.forEach(e=>{deg[e.a]=(deg[e.a]||0)+1;deg[e.b]=(deg[e.b]||0)+1});
 const N=['news','world','markets'].flatMap(g=>P.filter(p=>p.tp===g&&deg[p.key]).slice(0,8));const keep=new Set(N.map(p=>p.key));
 const E2=E.filter(e=>keep.has(e.a)&&keep.has(e.b));
 const hub=N.reduce((m,p)=>!m||deg[p.key]>deg[m.key]?p:m,null);return {by,E:E2,N,deg,hub:hub&&hub.key}}
function mapLines(s){s=String(s||'').trim();if(s.length<=12)return [s];const w=s.split(/\s+/);if(w.length<2)return [s.slice(0,13)+(s.length>13?'…':'')];let best=[s,''],bd=1e9;
 for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.max(a.length,b.length);if(d<bd){bd=d;best=[a,b]}}return best.map(x=>x.length>14?x.slice(0,13)+'…':x)}
function mapBlock(posts){const M=mapData(posts);if(M.E.length<2||M.N.length<3){SMAP=null;return ''}SMAP=M;
 const n=M.N.length,W=420,H=n>14?420:380,cx=W/2,cy=H/2,rx=n>14?128:112,ry=n>14?150:128,pos={},LB=[];let nodes='',edges='';
 M.N.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a),x=cx+rx*c,y=cy+ry*s;pos[p.key]=[x,y];
  const r=5+Math.min(M.deg[p.key],5)*1.1,L=mapLines(p.sh||p.t),tw=Math.max(...L.map(t=>t.length))*6.6;
  LB.push({p,i,x,y,r,L,tw,c,s})});
 /* each label takes the spot around its dot that covers the fewest other labels and dots and stays inside the map */
 const box=(sd,sx,sy,b)=>{const x0=sd=='start'?sx:sd=='end'?sx-b.tw:sx-b.tw/2;return [x0-2,sy-12,x0+b.tw+2,sy-10+13*b.L.length+1]},
  ar=(A,B)=>Math.max(0,Math.min(A[2],B[2])-Math.max(A[0],B[0]))*Math.max(0,Math.min(A[3],B[3])-Math.max(A[1],B[1])),
  DT=LB.map(o=>[o.x-o.r-2,o.y-o.r-2,o.x+o.r+2,o.y+o.r+2]),placed=[];
 const HB=new Set([M.hub]);M.E.forEach(e=>{if(e.a===M.hub||e.b===M.hub){HB.add(e.a);HB.add(e.b)}});
 [...LB].sort((u,v)=>(v.p.key===M.hub)-(u.p.key===M.hub)||HB.has(v.p.key)-HB.has(u.p.key)||u.i-v.i).forEach(b=>{
  const {x,y,r,L,c,s}=b,h=13*(L.length-1),C=[];const out=c>0?'start':'end',ox=c>0?x+r+6:x-r-6;
  [0,-7,7,-14,14].forEach((d,k)=>{C.push([out,ox,y+4-h/2+d,k*.3],[out=='start'?'end':'start',out=='start'?x-r-6:x+r+6,y+4-h/2+d,1.4+k*.3])});
  [0,-14,14,-28,28].forEach((d,k)=>{C.push(['middle',x+d,y-r-5-h,(s<-.6?0:1)+k*.3],['middle',x+d,y+r+14,(s>.6?0:1)+k*.3])});
  let best=null,bc=1e9;C.forEach(([sd,sx,sy,pen])=>{const A=box(sd,sx,sy,b);let q=pen*40;
   placed.forEach(P=>q+=ar(A,P)*3);DT.forEach((D,j)=>{if(LB[j]!==b)q+=ar(A,D)*2});
   q+=(Math.max(0,-A[0])+Math.max(0,A[2]-W)+Math.max(0,-A[1])+Math.max(0,A[3]-H))*80;if(q<bc){bc=q;best=[sd,sx,sy]}});
  [b.sd,b.sx,b.sy]=best;placed.push(box(b.sd,b.sx,b.sy,b))});
 M.E.forEach((e,i)=>{const A=pos[e.a],B=pos[e.b];if(!A||!B)return;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,qx=cx+(mx-cx)*.18,qy=cy+(my-cy)*.18;
  edges+=`<path class="me2${e.an?' an':''}${e.a===M.hub||e.b===M.hub?' hi':''}" data-a="${esc(e.a)}" data-b="${esc(e.b)}" style="--d:${(.15+i*.025).toFixed(2)}s" d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="${MG[M.by[e.a].tp].c}"/>`});
 LB.forEach(({p,x,y,r,L,sx,sy,sd})=>{
  nodes+=`<g class="mn${HB.has(p.key)?' hi':''}${p.key===M.hub?' me':''}" data-msel="${esc(p.key)}" role="button" tabindex="0" aria-label="${esc(MG[p.tp].n+': '+p.t)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20" fill="transparent"/><circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${MG[p.tp].c}"/><text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="${sd}">${L.map((t,j)=>`<tspan x="${sx.toFixed(1)}" dy="${j?13:0}">${esc(t)}</tspan>`).join('')}</text></g>`});
 return `<section class="smap" aria-label="How today’s stories connect"><div class="smh"><div><small>Story map</small><h3>How today’s stories connect</h3></div><span>${M.E.length} links</span></div>
 <div class="smv"><svg class="msvg sel" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map of how today’s stories connect">${edges}${nodes}</svg></div>
 <div class="mleg">${['news','world','markets'].map(g=>`<span><i style="background:${MG[g].c}"></i>${MG[g].n}</span>`).join('')}<span><b class="ls"></b>Reported</span><span><b class="ls la"></b>Our analysis</span></div>
 <div class="mdet" aria-live="polite">${mapDetail(M.hub)}</div></section>`}
function mapRow(e,from){const o=e.a===from?e.b:e.a,q=SMAP.by[o],out=e.a===from;if(!q)return '';
 return `<li><button data-mgo="${esc(o)}"><i style="background:${MG[q.tp].c}"></i><span><b>${out?'Affects':'Shaped by'} ${esc(q.sh||q.t)}</b>${e.r?' '+esc(e.r):''}</span>${e.an?'<em>Analysis</em>':''}</button></li>`}
function mapDetail(k){const M=SMAP;if(!M)return '';
 if(!k){return `<div class="mhd"><b>All ${M.E.length} links</b><span>Tap a dot to focus on one story</span></div><ul class="mlst">${M.E.map(e=>{const a=M.by[e.a],b=M.by[e.b];return `<li><button data-mgo="${esc(e.a)}"><i style="background:${MG[a.tp].c}"></i><span><b>${esc(a.sh||a.t)} → ${esc(b.sh||b.t)}</b>${e.r?' '+esc(e.r):''}</span>${e.an?'<em>Analysis</em>':''}</button></li>`}).join('')}</ul>`}
 const p=M.by[k],L=M.E.filter(e=>e.a===k||e.b===k);
 return `<div class="mhd"><i style="background:${MG[p.tp].c}"></i><b>${esc(p.t)}</b></div><div class="mact"><button class="mopen" data-mgo="${esc(k)}">Open story</button><button class="mall" data-mall="1">Show all links</button></div><ul class="mlst">${L.map(e=>mapRow(e,k)).join('')}</ul>`}
function mapSelect(k){const sec=fin.querySelector('.smap');if(!sec||!SMAP)return;const svg=sec.querySelector('.msvg'),det=sec.querySelector('.mdet');
 const nb=new Set(k?[k]:[]);svg.querySelectorAll('.me2').forEach(e=>{const on=!!k&&(e.dataset.a===k||e.dataset.b===k);e.classList.toggle('hi',on);if(on){nb.add(e.dataset.a);nb.add(e.dataset.b)}});
 svg.querySelectorAll('.mn').forEach(g=>{g.classList.toggle('hi',nb.has(g.dataset.msel));g.classList.toggle('me',g.dataset.msel===k)});svg.classList.toggle('sel',!!k);det.innerHTML=mapDetail(k)}
