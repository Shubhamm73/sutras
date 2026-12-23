/* ---------- The day's plan for For you (G11, the 22 Dec round; DATA-SPEC 3.27) ----------
   His words, 21 Dec: the home page "opens with heavy news and lessons, it kills the enthusiasm", and he wants every post
   to surprise and teach, "not redundant back-to-back". Today's posts come from the edition (its `today` list); this
   decides their order, once per app open, the way a good editor lays out a page:
     1. the first post is light and has a picture: a hopeful or calm story, a fact, a lesson whose hook is a question;
        never markets, never a grim story;
     2. the effort goes up and down: after two hard posts comes a light one, after a grim story a light one, and the
        same kind or topic never sits twice in a row when another fits;
     3. what he reads most (weight, his mix) comes earlier, but a topic outside his usual still gets its place;
     4. the post that teaches the most (a lesson or timeless idea with a question to answer) is kept for the end of the
        day's run, so the day ends on its best "aha" (peak-end);
     5. reviews and older cards stay after the run, in their own order.
   The order is worked out once a day and kept (dr_plan, also between opens), so a post he reads leaves and the rest stay where they
   were. Pacing and the quote rule (24yhp) then run again and find nothing to move. */
const PLAN={ids:null,date:'',why:{}};
/* G29 (23 Dec), the plan is kept between opens: the order of a day is worked out once and saved (dr_plan), so coming back
   later the same day finds the posts where they were, less the ones he has read; a new edition starts a new plan */
{const v=ls.get('dr_plan',null);if(v&&typeof v=='object'&&typeof v.date=='string'&&Array.isArray(v.ids)){PLAN.date=v.date;PLAN.ids=v.ids.filter(x=>typeof x=='string').slice(0,200);PLAN.why=v.why&&typeof v.why=='object'?v.why:{}}}
const planKeep=()=>{try{ls.set('dr_plan',{date:PLAN.date,ids:PLAN.ids,why:PLAN.why})}catch(e){}};
const plHard=p=>typeof paceHard=='function'?paceHard(p):(p&&(p._k=='news'||p._k=='world'));
const plGrim=p=>!!p&&toneOf(p)=='grim';
const plWords=p=>String(p&&(p.b||'')).split(/\s+/).length;
/* how much a post asks of him: 3 a grim story, 2 other hard news, markets and long lessons, 1 the rest */
const plEffort=p=>!p?1:plGrim(p)?3:(plHard(p)||p._k=='markets'||(p._k=='lessons'&&plWords(p)>170))?2:1;
const plW=p=>typeof mixW=='function'&&p&&p.tp?mixW(p.tp):1;
const plPic=p=>typeof phOk=='function'&&phOk(p);
const plQ=p=>/\?\s*$/.test(String(p&&p.hook||''));
/* a good first post */
/* the card One thing explains is never first: One thing sits after post 3 and that card is kept below post 6 (24zn-newcomer
   item 3), so as the first post it was moved down and a weaker post took its place (23 Dec: Starship's photo story went 7th) */
const plOneSrc=p=>{const o=state.data&&state.data.one;return !!(o&&o.from&&p&&(p.key===o.from||(typeof byKey!='undefined'&&byKey[o.from]===p)))};
function plFirstScore(p){if(!p||p._k=='markets'||plGrim(p)||p._rev||plOneSrc(p))return -9;let s=0;
 /* G22: the day's Wait, what? fact is the first card, so the first post is a news story with a real photo when one is not
    grim (the newcomer start, now for everyone); else a light post with a picture or a question */
 if((p._k=='news'||p._k=='world')&&plPic(p)&&!/^(tense|sombre)$/.test(toneOf(p)))s+=4;
 if(!plHard(p))s+=2;if(/^(upbeat|hopeful)$/.test(toneOf(p)))s+=2;if(plPic(p))s+=2;if(plQ(p))s+=1.5;if(p._k=='poems')s-=1;
 if(p.tp=='wis'||p.tp=='veda')s-=.5;return s+.4*plW(p)}
/* G23: how well a post fits his level on its topic. Mastery m runs 0 to 1 from his quiz answers on the topic (r right,
   w wrong, with one of each assumed, so a new topic starts at the middle); the lesson level that fits is 1 below 0.55,
   2 up to 0.8 and 3 above, so most answers land right but not all (about 80 to 85%). 0 to 1, 1 the best fit. */
const plM=tp=>{const t=tp&&typeof prof!='undefined'&&prof.t&&prof.t[tp];const r=t?+t.r||0:0,w=t?+t.w||0:0;return (r+1)/(r+w+2)};
/* right twice in a row on the topic: one level harder (G33, 23 Dec) */
const plStk=tp=>{try{return globalThis.DR_RECALL&&DR_RECALL.streak?DR_RECALL.streak(tp):0}catch(e){return 0}};
const plFit=p=>{if(!p||!p.lv||!/^(lessons|timeless)$/.test(p._k||'')&&!p._tl)return .5;const m=plM(p.tp),want=Math.min(3,(m<.55?1:m<.8?2:3)+(plStk(p.tp)>=2?1:0));return 1-Math.min(2,Math.abs((+p.lv||2)-want))/2};
/* calmer after 10 pm and before 5 am: heavy posts weigh more against their place (24y-more's calm note says the same) */
/* the reasons that speak of his habits are given only once there are habits to speak of */
const plAns=tp=>{const t=tp&&typeof prof!='undefined'&&prof.t&&prof.t[tp];return t?(+t.r||0)+(+t.w||0):0};
const plKnows=()=>typeof prof!='undefined'&&prof.t&&Object.keys(prof.t).length>=3;
const plNight=()=>{const h=new Date().getHours();return h>=22||h<5};
/* his usual topics: the three he reads most; one post in the first eight comes from outside them, for range */
/* G30 (23 Dec), the plan's freshness and surprise (section 3): today's news counts most in the morning and fades over the
   day, lessons and timeless cards stay steady; a post that asks a question, has a number to guess or a twist counts as a
   surprise */
const plHour=()=>{const d=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4);return d.getHours()+d.getMinutes()/60};
const plFresh=p=>{if(!p)return 0;const nw=p._k=='news'||p._k=='world'||p._k=='markets';if(!nw)return .5;
 const td=state.data&&state.data.date;return p.d&&td&&p.d!==td?.2:Math.max(.3,1-plHour()/36)};
const plSurp=p=>{if(!p)return 0;let s=0;if(plQ(p))s+=.5;if(p.q||p.ask||p.gs)s+=.4;if(p.wow||p.twist)s+=.4;
 const f=Array.isArray(p.facts)&&Array.isArray(p.facts[0])?p.facts[0]:null;if(f&&typeof figLike=='function'&&figLike(String(f[1]),f[0]))s+=.3;return Math.min(1,s)};
const plShare=()=>typeof NW!='undefined'&&NW.on&&NW.day<=3?.25:.1;
const plTop=run=>new Set([...new Set(run.map(p=>p.tp).filter(Boolean))].sort((a,b)=>plW(b)-plW(a)).slice(0,3));
/* the day's best "aha", kept for the end of the run */
function plAhaScore(p){if(!p||p._rev||!/^(lessons|timeless)$/.test(p._k||'')&&!p._tl)return -9;let s=0;
 if(p.q||p.gs)s+=2;if(plQ(p))s+=1.5;if(p.take)s+=.5;if(p.tp=='wis'||p.tp=='veda')s-=1;return s+.6*plW(p)}
const plTie=p=>(hsh(daySeed()+'|plan|'+(p.key||p.id))%1000)/1000;
function planRun(run){const why=PLAN.why;if(run.length<4){run.forEach(p=>why[p.id]=why[p.id]||'today');return run}const L=[...run];
 const fi=L.map((p,i)=>[plFirstScore(p)+.01*plTie(p),i]).sort((a,b)=>b[0]-a[0])[0];
 const first=fi[0]>-9?L.splice(fi[1],1)[0]:L.shift();why[first.id]=(first._k=='news'||first._k=='world')&&plPic(first)?'first':'light';
 let last=null;{const a=L.map((p,i)=>[plAhaScore(p)+.01*plTie(p),i]).sort((x,y)=>y[0]-x[0])[0];if(a&&a[0]>=2&&L.length>2){last=L.splice(a[1],1)[0];why[last.id]='aha'}}
 const out=[first],night=plNight(),top=plTop(run);let outside=top.has(first.tp)?0:1;
 while(L.length){const pv=out[out.length-1],pv2=out[out.length-2];let best=-1,bs=-1e9;
  for(let i=0;i<L.length;i++){const c=L[i];let s=1.2*plW(c)+.3*plTie(c)+1.0*plFit(c)+.6*plFresh(c)+.5*plSurp(c);
   if(c._k!==pv._k)s+=1.5;if(c.tp!==pv.tp)s+=.8;if(pv2&&c._k===pv2._k)s-=.4;
   if(plHard(c)&&plHard(pv)&&pv2&&plHard(pv2))s-=8;
   if(plHard(c)&&plGrim(pv))s-=8;
   const run2=plEffort(pv)+(pv2?plEffort(pv2):0);if(run2>=(night?3:4))s-=1.2*(plEffort(c)-1);
   if(night)s-=.8*(plEffort(c)-1);
   /* some range every day (G34): at least a tenth of the run from outside his top topics, a quarter in a new reader's first 3 days */
   if(out.length>=3&&c.tp&&!top.has(c.tp)&&outside<plShare()*(out.length+1))s+=2.5;
   if(typeof qLook=='function'&&qLook(c)&&qLook(pv))s-=4;
   if(s>bs){bs=s;best=i}}
  const c=L.splice(best,1)[0];out.push(c);
  if(c.tp&&!top.has(c.tp)){if(!outside&&out.length<=8&&plKnows())why[c.id]='outside';outside++}
  if(!why[c.id])why[c.id]=plFit(c)>=.99&&c.lv&&plAns(c.tp)>=3?'fit':night&&plEffort(c)==1?'night':(top.has(c.tp)&&plKnows()?'yours':'mix')}
 /* the last post is a lesson or timeless idea, so it never makes three hard posts in a row or follows a grim story badly */
 if(last)out.push(last);
 return out}
/* the places the plan keeps (plan section 3's slots): due reviews after post 7, his path's step as post 9 */
function planSlots(run,tail){const why=PLAN.why;
 const revs=tail.filter(p=>p._rev).slice(0,2);if(run.length>=7&&revs.length){for(const r of revs){tail.splice(tail.indexOf(r),1);why[r.id]='review'}run.splice(7,0,...revs)}
 const pid=typeof PTH!='undefined'&&PTH.id;if(pid&&run.length>=9){let i=run.findIndex(p=>p.id===pid),q=null;
  if(i>=0)q=run.splice(i,1)[0];else{const j=tail.findIndex(p=>p.id===pid);if(j>=0)q=tail.splice(j,1)[0]}
  if(q){run.splice(Math.min(8,run.length),0,q);why[q.id]='path'}}}
function planList(list){const end=list.findIndex(p=>CY.has(p.id)),n=end<0?list.length:end;
 const run=list.slice(0,n),tail=list.slice(n);const date=(state.data&&state.data.date)||'';
 if(PLAN.date!==date){PLAN.ids=null;PLAN.date=date}
 let ordered;
 if(PLAN.ids){const all=[...run,...tail],at=new Map(PLAN.ids.map((id,i)=>[id,i]));const known=all.filter(p=>at.has(p.id)).sort((a,b)=>at.get(a.id)-at.get(b.id));
  const fresh=run.filter(p=>!at.has(p.id)),rest=tail.filter(p=>!at.has(p.id));ordered=[...known,...fresh];if(fresh.length){PLAN.ids=[...PLAN.ids,...fresh.map(p=>p.id)];planKeep()}
  list.length=0;list.push(...ordered,...rest);return list}
 PLAN.why={};ordered=planRun(run);planSlots(ordered,tail);PLAN.ids=ordered.map(p=>p.id);planKeep();
 list.length=0;list.push(...ordered,...tail);return list}
/* Why this card? (the ⋯ sheet, 24yk-upgrades.js) gives the plan's own reason for a post's place */
const PLWHY={first:'First today: a news story with a real photo, after the day\u2019s Wait, what? fact.',light:'A light start, so the day opens easy.',
 aha:'Kept for the end of today\u2019s posts: the one that teaches the most.',outside:'Outside your usual topics, so the day keeps some range.',
 review:'Due for review: you met it before, and it comes back in a new form.',path:'The next step on your path.',
 fit:'At your level: your answers on this topic say this one should stretch you a little.',night:'It\u2019s late, so lighter posts come first.',
 yours:'A topic you read often, placed between lighter and heavier posts.',mix:'Placed to mix light and heavy posts.',today:'From today\u2019s edition.'};
const planWhy=id=>{const k=PLAN.why[id];return k?PLWHY[k]:''};
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);
 if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!Array.isArray(r.list))return r;
 /* G31 (23 Dec), a plan sized to his time: with "How long have you got?" set, the plan orders the whole day first and
    then keeps what fits, the first post first and the day's best "aha" last, so 2 minutes are the best 2 minutes */
 if(typeof TLIM!='undefined'&&TLIM.cut&&Array.isArray(r._full)){const full=r._full;planList(full);
  const lim=TLIM.cut*60,cs=p=>typeof cardSecs=='function'?cardSecs(p):20,aha=full.find(p=>PLAN.why[p.id]==='aha');
  let s=aha?cs(aha):0;const out=[];for(const p of full){if(p===aha)continue;const c=cs(p);if(out.length&&s+c>lim)break;out.push(p);s+=c}
  if(aha)out.push(aha);r.list=out;TLIM.n=out.length}
 else planList(r.list);if(typeof paceList=='function')paceList(r.list);if(typeof quoteApart=='function')quoteApart(r.list);
 /* the first post is the news story with a photo (G22), so it is drawn with its photo, never as a big number (23 Dec, seen
    live: the Europe air study came second as "2015–2025" with no picture) */
 const f1=r.list.find(p=>PLAN.why[p.id]==='first');if(f1&&typeof HM!='undefined'&&HM.big)HM.big.delete(f1.id);
 /* asked for as the card's own look, so the looks around it still alternate (no two "pic" cards side by side) */
 const lk0=f1?f1.look:undefined;if(f1)f1.look='pic';
 try{if(typeof assignFeedLooks=='function')assignFeedLooks(r.list)}finally{if(f1){if(lk0===undefined)delete f1.look;else f1.look=lk0}}
 planAnchors(r.list);return r}}
/* the boxes between posts were placed by position before the plan moved the posts: put each back at its place in the new
   order. The day's Wait, what? fact is the first card, above the first post (G22, the newcomer start for everyone: a
   surprise, then a news story with a photo, then One thing after post 3); the meme sits before post 6 and Back again
   before post 8 */
function planAnchors(L){const re=(M,at)=>{if(!M)return;const v=Object.values(M)[0];for(const k of Object.keys(M))delete M[k];const p=L[at]||L[L.length-1];if(v&&p)M[p.id]=v};
 if(typeof MMH!='undefined')re(MMH.at,5);
 if(typeof HM!='undefined'){re(HM.wowAt,0);if(HM.backAt){if(L[7])HM.backAt=L[7].id;else{HM.back=null;HM.backAt=null}}}}
globalThis.DR_PLAN={run:planRun,effort:plEffort,first:plFirstScore,aha:plAhaScore,fit:plFit,why:planWhy,whyKey:id=>PLAN.why[id]||''};
/* ?plan=1: a page for checking the plan by eye (plan section 3): each post on For you in its order, with its kind, topic,
   effort (1 light to 3 heavy), level fit (0 to 1), his mastery of the topic and the plan's reason. Nothing is saved. */
const PLAN_DBG=/[?&]plan=1\b/.test(location.search);
if(PLAN_DBG){const _r=render;render=function(){const x=_r.apply(this,arguments);try{planPanel()}catch(e){}return x}}
function planPanel(){if(state.f!=='all')return;let el=document.getElementById('plandbg');
 if(!el){el=document.createElement('div');el.id='plandbg';el.setAttribute('role','region');el.setAttribute('aria-label','The day\u2019s plan');
  el.style.cssText='position:fixed;right:8px;bottom:64px;z-index:50;max-width:min(560px,calc(100vw - 16px));max-height:60vh;overflow:auto;padding:10px 12px;border-radius:12px;background:#111;border:1px solid #333;color:#ddd;font:12px/1.4 system-ui,sans-serif';
  document.body.appendChild(el)}
 const rows=LIST.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.sh||p.t||p.id)}</td><td>${esc(p._k||'')}${p._rev?' (review)':''}</td><td>${esc(p.tp||'')}</td><td>${plEffort(p)}</td><td>${plFit(p).toFixed(2)}</td><td>${p.tp?plM(p.tp).toFixed(2):''}</td><td>${esc(PLAN.why[p.id]||'')}</td></tr>`).join('');
 el.innerHTML=`<b>The day\u2019s plan</b>${plNight()?' · night':''}<table style="border-collapse:collapse;margin-top:6px"><tr><th>#</th><th>Post</th><th>Kind</th><th>Topic</th><th>Effort</th><th>Fit</th><th>Mastery</th><th>Reason</th></tr>${rows}</table>`;
 el.querySelectorAll('td,th').forEach(c=>c.style.cssText='padding:2px 6px;text-align:left;border-top:1px solid #2a2a2a')}
