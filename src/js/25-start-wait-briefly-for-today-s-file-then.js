
/* ---------- start: wait briefly for today's file, then show it; earlier days load behind it ---------- */
function newer(d){return d&&(d.updated||d.date)>(state.data.updated||state.data.date)}
function adopt(d){if(state.data.date!==d.date)state.days[state.data.date]=state.data;state.data=d}
function takePending(){if(!pending)return;adopt(pending);pending=null;newp.hidden=true;newp.classList.remove('top');setF('all');render();rail()}
let __drFirstDone=false;
function first(){__drFirstDone=true;lay();render();rail();lay();setTimeout(layLater,400);setTimeout(layLater,1500);const m=location.hash.match(/^#p=(.+)$/);if(m){const p=byId(decodeURIComponent(m[1]));if(p){history.replaceState(null,'',location.pathname+location.search);open(p)}}else if(!ctxRestore())restorePlace();
 if(document.fullscreenEnabled)$('.fs').hidden=false;document.fonts&&document.fonts.ready.then(lay)}
async function preloadBeforeFirst(){try{
 const tasks=[tlLoad().catch(()=>null),listenLoad().catch(()=>null)];
 const _db=await window.claude?.use?.('db');
 if(_db){db=_db;const ix=await timed(db.doc('feed/index').get()).catch(()=>null);
  if(ix&&ix.exists){const days=(ix.data()||{}).days;if(Array.isArray(days))state.index=days.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.date)).slice(-400).map(x=>({date:x.date}))}
  const past=state.index.map(x=>x.date).filter(x=>x!==state.data.date).sort().reverse().slice(0,6);
  tasks.push(...past.map(loadDay),wLoadHist().catch(()=>null))}
 await Promise.race([Promise.all(tasks),new Promise(r=>setTimeout(r,900))])}catch(e){}}
/* back on the app after a while: if the day changed or a newer file is out, catch up */
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;hdrStats();
 if(stale())fetch('data/latest.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{const d=j&&clean(j);if(!newer(d))return;
  if(PG.scrollTop<10&&!state.det){adopt(d);render();rail()}else{pending=d;newp.hidden=false}}).catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(curP){logView(curP,performance.now()-t0);t0=performance.now()}ls.set('dr_prof',prof);ls.set('dr_seen',seen);ls.set('dr_read',rd);flush()}});
r6init();lay();
if(window.__drBoot){window.__drBoot.then(j=>{const d=j&&clean(j);if(newer(d))adopt(d)}).catch(()=>{}).then(preloadBeforeFirst).finally(first)}else preloadBeforeFirst().finally(first);
/* the phone opened its saved copy of today first: when the network brings a newer copy of the same day (a correction or a
   redo, which always carries a later `updated`), it takes its place: at once near the top, or behind the "new posts" pill */
if(window.__drNet)window.__drNet.then(j=>{const d=j&&clean(j);if(!newer(d))return;const go=()=>{if(!newer(d))return;if(PG.scrollTop<10&&!state.det){adopt(d);render();rail()}else{pending=d;newp.hidden=false}};
 if(__drFirstDone)go();else setTimeout(function w(){__drFirstDone?go():setTimeout(w,200)},200)}).catch(()=>{});
/* a weak signal may have opened an older saved day: once the network answers in full, today's edition takes its place */
setTimeout(()=>{if(!stale()||!navigator.onLine)return;fetch('data/latest.json?t='+Date.now()+'&full=1',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{const d=j&&clean(j);if(!newer(d))return;
 try{localStorage.setItem('dailyreels-latest',JSON.stringify(j))}catch(e){}if(PG.scrollTop<10&&!state.det){adopt(d);render();rail()}else{pending=d;newp.hidden=false}}).catch(()=>{})},3000);
(async()=>{try{if(window.__drBoot)await window.__drBoot.catch(()=>{});db=db||await window.claude?.use?.('db');if(!db)return;
 const [snap,ix,pf]=await Promise.all([timed(db.doc('feed/latest').get()).catch(()=>null),state.index.length?Promise.resolve(null):timed(db.doc('feed/index').get()).catch(()=>null),timed(db.doc('feed/profile').get()).catch(()=>null)]);
 if(pf){profReady=true;if(pf.exists&&!Object.keys(prof.t).length){const t=(pf.data()||{}).topics||{};for(const [k,s] of Object.entries(t))if(AT.includes(k)&&s)prof.t[k]={v:+s.views||0,dw:(+s.sec||0)*1000,s:+s.saves||0,dp:+s.deeper||0,r:+s.right||0,w:+s.wrong||0,sk:+s.skips||0}}}
 if(ix&&ix.exists){const days=(ix.data()||{}).days;if(Array.isArray(days))state.index=days.filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.date)).slice(-400).map(x=>({date:x.date}))}
 const d=snap&&snap.exists?clean(snap.data()):null;
 /* the last week always; older days only while one of their lessons or poems is unread (For you carries those) */
 const past=state.index.map(x=>x.date).filter(x=>x!==(d||state.data).date&&x!==state.data.date&&!state.days[x]).sort().reverse().filter((x,i)=>i<7||!CDONE[x]);
 for(let i=0;i<past.length;i+=6)await Promise.all(past.slice(i,i+6).map(loadDay));try{cdoneUpdate()}catch(e){}try{r6days()}catch(e){}
 if(newer(d)){if(PG.scrollTop<10&&!state.det){adopt(d);render();rail()}else{pending=d;newp.hidden=false}}
 else if(!state.det&&state.f=='archive')render(true);
 if(profReady)sync()}catch(e){}})();

/* scroll check, only with ?perf=1 in the address: scrolls the feed and shows frame times */
if(/[?&]perf=1/.test(location.search))setTimeout(()=>{
 const out=document.createElement('pre');out.style.cssText='position:fixed;z-index:99;left:8px;top:8px;margin:0;padding:8px 10px;background:#000e;color:#7CFC00;font:12px/1.4 monospace;border:1px solid #333;border-radius:8px;white-space:pre-wrap;max-width:94vw';document.body.appendChild(out);
 const lt=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())lt.push(e.duration)}).observe({type:'longtask',buffered:false})}catch(e){}
 const runs=[];let pass=0;
 function run(dir){return new Promise(res=>{const fr=[];let last=performance.now(),y0=PG.scrollTop,t0=last;lt.length=0;
  const v=2200*dir,dur=3200;
  function step(t){fr.push(t-last);last=t;const el=t-t0;PG.scrollTop=Math.max(0,y0+v*el/1000);if(el<dur)requestAnimationFrame(step);else res({fr:fr.slice(2),lt:lt.slice()})}
  requestAnimationFrame(t=>{last=t;t0=t;requestAnimationFrame(step)})})}
 const stat=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length,avg=s.reduce((x,y)=>x+y,0)/n;return {n,avg:avg.toFixed(1),p95:s[Math.floor(n*.95)].toFixed(1),max:s[n-1].toFixed(0),slow:(100*s.filter(x=>x>25).length/n).toFixed(1)}};
 (async()=>{out.textContent='scroll check running…';
  for(const d of [1,-1,1,-1]){runs.push(await run(d));await new Promise(r=>setTimeout(r,400))}
  const fr=runs.flatMap(r=>r.fr),l=runs.flatMap(r=>r.lt),s=stat(fr);
  const txt=`SCROLL ${innerWidth}px  frames ${s.n}  avg ${s.avg}ms  p95 ${s.p95}ms  max ${s.max}ms  over25ms ${s.slow}%  longtasks ${l.length} (${l.reduce((x,y)=>x+y,0).toFixed(0)}ms)`;
  out.textContent=txt;document.title=txt})()},3500);
}
