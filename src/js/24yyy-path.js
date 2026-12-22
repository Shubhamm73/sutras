/* ---------- Your path (G14, the 22 Dec round, his default 3: Money first; DATA-SPEC 3.27) ----------
   One subject he follows from the start, one step a day, with a bar that shows how far he has come, so the app is a road
   he is on and not only a pile of posts. The steps are every lesson in the path's topics, oldest first (the built-in
   lessons, then each day's in turn); a step is done when it is read. Each day, For you carries the next step: if today's
   posts already hold an unread lesson from the path, that post is the step and gets the bar on top; if not, the oldest
   unread step comes in as one of the up to 3 older cards (never a 13th new post). Paths: Money (the default), AI and
   The mind, or Off, chosen under You, Settings; the choice stays on the device (dr_path). This runs before the day's plan
   (24yyz), which then places the step like any other post. */
const PATHS={money:['Money',['micro','macro','money','fin']],ai:['AI',['ai','ml','cs']],mind:['The mind',['psych','pers','philo','grit']]};
const pathOf=()=>{const v=ls.get('dr_path','money');return v==='off'||PATHS[v]?v:'money'};
const PTH={id:null,n:0,m:0,k:''};
/* the posts the base list already read in (KN, 18), so no second pass over every day */
function pathSteps(k){const set=new Set(PATHS[k][1]);if(typeof KN=='undefined'||!KN)return [];
 return [...KN.values()].filter(p=>p&&set.has(p.tp)&&p.q&&!p._tl).sort((a,b)=>String(a.d||'').localeCompare(String(b.d||''))||String(a.id).localeCompare(String(b.id)))}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);PTH.id=null;
 if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!Array.isArray(r.list))return r;
 const k=pathOf();if(k==='off')return r;
 const steps=pathSteps(k);if(!steps.length)return r;const done=steps.filter(p=>rd[p.id]).length;
 const isHid=p=>typeof hid!='undefined'&&!!hid[p.id];
 const end=r.list.findIndex(p=>CY.has(p.id)),n=end<0?r.list.length:end,set=new Set(PATHS[k][1]);
 let step=r.list.slice(0,n).find(p=>set.has(p.tp)&&unread(p)&&!p._rev);
 if(!step){const inL=new Set(r.list.map(p=>p.id));const nx=steps.find(p=>unread(p)&&!isHid(p)&&!inL.has(p.id));
  if(nx){const q=prep({...nx});const older=r.list.length-n;if(older>=3){const [old]=r.list.splice(r.list.length-1,1);CY.delete(old.id)}
   r.list.splice(n,0,q);CY.add(q.id);step=q}}
 if(step){PTH.id=step.id;PTH.k=k;PTH.m=steps.length;PTH.n=Math.min(steps.length,done+1)}
 return r}}
{const _p=post;post=function(p,i){const h=_p(p,i);if(!p||!PTH.id||p.id!==PTH.id||state.f!=='all')return h;
 const pc=Math.round(100*(PTH.n-1)/Math.max(1,PTH.m));
 return `<div class="pth" role="note" aria-label="Your path, ${esc(PATHS[PTH.k][0])}: step ${PTH.n} of ${PTH.m}"><span class="pthl"><b>Your path · ${esc(PATHS[PTH.k][0])}</b><span>Step ${PTH.n} of ${PTH.m}</span></span><i class="pthb"><b style="width:${pc}%"></b></i></div>`+h}}
{const _s=setRows;setRows=function(){const v=pathOf();const opts=[...Object.entries(PATHS).map(([k,[l]])=>[k,l]),['off','Off']];
 return _s()+`<div class="sets lvset pthset"><div class="setr lvrow"><span><b>Your path</b><small>One subject from the start, one step a day in For you.</small></span></div><div class="lvb lvdef" role="radiogroup" aria-label="Your path">${opts.map(([k,l])=>`<button type="button" role="radio" data-pth="${k}" aria-checked="${v==k}" class="${v==k?'on':''}">${l}</button>`).join('')}</div></div>`}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-pth]');if(!b)return;e.stopPropagation();const v=b.dataset.pth,was=pathOf();if(v==was)return;ls.set('dr_path',v);buzz(6);
 b.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.pth==v;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
 if(typeof PLAN!='undefined')PLAN.ids=null;toast(v==='off'?'No path in For you':`Your path: ${PATHS[v][0]}`)},true);
globalThis.DR_PATH={of:pathOf,now:()=>({...PTH})};
