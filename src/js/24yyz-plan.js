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
   The order is worked out once and kept while the app is open, so a post he reads leaves and the rest stay where they
   were. Pacing and the quote rule (24yhp) then run again and find nothing to move. */
const PLAN={ids:null,date:''};
const plHard=p=>typeof paceHard=='function'?paceHard(p):(p&&(p._k=='news'||p._k=='world'));
const plGrim=p=>!!p&&toneOf(p)=='grim';
const plWords=p=>String(p&&(p.b||'')).split(/\s+/).length;
/* how much a post asks of him: 3 a grim story, 2 other hard news, markets and long lessons, 1 the rest */
const plEffort=p=>!p?1:plGrim(p)?3:(plHard(p)||p._k=='markets'||(p._k=='lessons'&&plWords(p)>170))?2:1;
const plW=p=>typeof mixW=='function'&&p&&p.tp?mixW(p.tp):1;
const plPic=p=>typeof phOk=='function'&&phOk(p);
const plQ=p=>/\?\s*$/.test(String(p&&p.hook||''));
/* a good first post */
function plFirstScore(p){if(!p||p._k=='markets'||plGrim(p)||p._rev)return -9;let s=0;
 if(!plHard(p))s+=2;if(/^(upbeat|hopeful)$/.test(toneOf(p)))s+=2;if(plPic(p))s+=2;if(plQ(p))s+=1.5;if(p._k=='poems')s-=1;
 if(p.tp=='wis'||p.tp=='veda')s-=.5;return s+.4*plW(p)}
/* the day's best "aha", kept for the end of the run */
function plAhaScore(p){if(!p||p._rev||!/^(lessons|timeless)$/.test(p._k||'')&&!p._tl)return -9;let s=0;
 if(p.q||p.gs)s+=2;if(plQ(p))s+=1.5;if(p.take)s+=.5;if(p.tp=='wis'||p.tp=='veda')s-=1;return s+.6*plW(p)}
const plTie=p=>(hsh(daySeed()+'|plan|'+(p.key||p.id))%1000)/1000;
function planRun(run){if(run.length<4)return run;const L=[...run];
 const fi=L.map((p,i)=>[plFirstScore(p)+.01*plTie(p),i]).sort((a,b)=>b[0]-a[0])[0];
 const first=fi[0]>-9?L.splice(fi[1],1)[0]:L.shift();
 let last=null;{const a=L.map((p,i)=>[plAhaScore(p)+.01*plTie(p),i]).sort((x,y)=>y[0]-x[0])[0];if(a&&a[0]>=2&&L.length>2)last=L.splice(a[1],1)[0]}
 const out=[first];
 while(L.length){const pv=out[out.length-1],pv2=out[out.length-2];let best=-1,bs=-1e9;
  for(let i=0;i<L.length;i++){const c=L[i];let s=1.2*plW(c)+.3*plTie(c);
   if(c._k!==pv._k)s+=1.5;if(c.tp!==pv.tp)s+=.8;if(pv2&&c._k===pv2._k)s-=.4;
   if(plHard(c)&&plHard(pv)&&pv2&&plHard(pv2))s-=8;
   if(plHard(c)&&plGrim(pv))s-=8;
   const run2=plEffort(pv)+(pv2?plEffort(pv2):0);if(run2>=4)s-=1.2*(plEffort(c)-1);
   if(typeof qLook=='function'&&qLook(c)&&qLook(pv))s-=4;
   if(s>bs){bs=s;best=i}}
  out.push(L.splice(best,1)[0])}
 /* the last post is a lesson or timeless idea, so it never makes three hard posts in a row or follows a grim story badly */
 if(last)out.push(last);
 return out}
function planList(list){const end=list.findIndex(p=>CY.has(p.id)),n=end<0?list.length:end;
 const run=list.slice(0,n),tail=list.slice(n);const date=(state.data&&state.data.date)||'';
 if(PLAN.date!==date){PLAN.ids=null;PLAN.date=date}
 let ordered;
 if(PLAN.ids){const at=new Map(PLAN.ids.map((id,i)=>[id,i]));const known=run.filter(p=>at.has(p.id)).sort((a,b)=>at.get(a.id)-at.get(b.id));
  const fresh=run.filter(p=>!at.has(p.id));ordered=[...known,...fresh];if(fresh.length)PLAN.ids=[...PLAN.ids,...fresh.map(p=>p.id)]}
 else{ordered=planRun(run);PLAN.ids=ordered.map(p=>p.id)}
 list.length=0;list.push(...ordered,...tail);return list}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);
 if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!Array.isArray(r.list))return r;
 planList(r.list);if(typeof paceList=='function')paceList(r.list);if(typeof quoteApart=='function')quoteApart(r.list);
 if(typeof assignFeedLooks=='function')assignFeedLooks(r.list);planAnchors(r.list);return r}}
/* the boxes between posts were placed by position before the plan moved the posts: put each back at its place in the new
   order (the meme after post 2, Wait, what? after post 4, Back again after post 7), so none lands above the first post */
function planAnchors(L){const re=(M,at)=>{if(!M)return;const v=Object.values(M)[0];for(const k of Object.keys(M))delete M[k];const p=L[at]||L[L.length-1];if(v&&p)M[p.id]=v};
 if(typeof MMH!='undefined')re(MMH.at,2);
 if(typeof HM!='undefined'){re(HM.wowAt,4);if(HM.backAt){if(L[7])HM.backAt=L[7].id;else{HM.back=null;HM.backAt=null}}}}
globalThis.DR_PLAN={run:planRun,effort:plEffort,first:plFirstScore,aha:plAhaScore};
