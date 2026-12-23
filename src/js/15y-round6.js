/* ===== Round 6 (15 Dec evening, Shubham's voice call): seven additions =====
   1 Listen mode: today's spoken briefing (Hinglish, Kokoro voice, made in the GitHub Action after the morning
     import), a quiet full-screen player, a mini player, the card being read lit up, plays with the screen off.
   2 Go deeper: "Why it matters" opens under a card without leaving the feed.
   3 Weekly digest on Sundays (and in Archive as "This week"): the week's biggest story, a Sensex line, the verse.
   4 Days read, not a streak: a count that never resets and this week's dots. No nagging, nothing lost.
   5 A verse to keep: one shloka pinned for the week (the week's first, or the one you keep).
   6 Story follow-ups: a card that moves an earlier story on says so, and a story you liked or saved
     shows its update. A follow-up never retells the first card (the checker refuses repeats).
   7 Notes: one line on any post, kept on this device only, listed under You.
   Everything a reader does here stays in this browser (localStorage), nothing syncs. */
let notes=ls.get('dr_notes',{}),keepV=ls.get('dr_verse',null);
if(!notes||typeof notes!='object')notes={};

/* ---------- small helpers ---------- */
const AIC={play:'<path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
 pause:'<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
 prev:'<path d="M18 6.5v11l-8-5.5z" fill="currentColor" stroke="none"/><path d="M7 6v12"/>',
 next:'<path d="M6 6.5v11l8-5.5z" fill="currentColor" stroke="none"/><path d="M17 6v12"/>',
 back:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v3.5H8"/><text x="12" y="15.3" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">15</text>',
 fwd:'<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v3.5H16"/><text x="12" y="15.3" text-anchor="middle" font-size="7.5" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">15</text>',
 down:'<path d="M6 9.5l6 6 6-6"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>',
 head:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>',
 note:'<path d="M5 19h4L19.5 8.5a2.1 2.1 0 0 0-3-3L6 16z"/><path d="M14.5 7.5l3 3"/>',
 pin:'<path d="M9 4h6l-1 5 3 3H7l3-3z"/><path d="M12 12v8"/>',
 up:'<path d="M5 15.5l7-7 7 7"/>',spark:'<path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6.2 6.2l2.6 2.6M15.2 15.2l2.6 2.6M6.2 17.8l2.6-2.6M15.2 8.8l2.6-2.6"/>'};
const aic=(k,c)=>`<svg class="i${c?' '+c:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${AIC[k]||''}</svg>`;
const mmss=s=>{s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const wkStart=s=>{const d=new Date(s+'T12:00:00');return addDays(s,-((d.getDay()+6)%7))};
const isSun=s=>new Date(s+'T12:00:00').getDay()===0;

/* ---------- 4. days read (never resets, no streak) ---------- */
function readDays(){const S=new Set();for(const [d,n] of Object.entries(act))if(n>0)S.add(d);for(const [d,n] of Object.entries(ls.get('dr_done',{})))if(n>0)S.add(d);
 for(const v of Object.values(seen))if(typeof v=='string'&&/^\d{4}-\d\d-\d\d$/.test(v))S.add(v);return S}
function weekDots(){const S=readDays(),t=today(),m=wkStart(t);return [...Array(7)].map((_,i)=>{const d=addDays(m,i);return {d,on:S.has(d),now:d===t,fut:d>t}})}
/* the streak: days in a row with any reading, counted back from today (or from yesterday until today's first story is opened),
   so it never shows a broken streak in the morning before you've had the chance to read. The longest run is kept beside it. */
function runs(){const S=readDays(),t=today();let cur=0,d=S.has(t)?t:addDays(t,-1);while(S.has(d)&&cur<3650){cur++;d=addDays(d,-1)}
 let best=0,run=0,prev='';for(const x of [...S].sort()){run=prev&&addDays(prev,1)===x?run+1:1;prev=x;if(run>best)best=run}return {cur,best:Math.max(best,cur),today:S.has(t)}}
/* your own week, worked out on this device from what you opened, answered, kept and marked */
function myWeek(){const t=today(),m=wkStart(t),inW=d=>d&&d>=m&&d<=t,atW=v=>v&&inW(new Date(+(v._at||v._sv||0)+19800e3).toISOString().slice(0,10));
 const ids=Object.entries(seen).filter(([,d])=>inW(d)).map(([id])=>id),P=ids.map(id=>KN&&KN.get(id)).filter(Boolean);
 const learn=P.filter(p=>p._k=='lessons'||p._k=='poems'||SUBJ[p.tp]).length,dn=ls.get('dr_done',{});let qz=0;for(const [d,n] of Object.entries(dn))if(inW(d))qz+=+n||0;
 const T=new Map();for(const p of P){const l=SUBJ[p.tp]||(TOP[grpOf(p)]||{}).n;if(l)T.set(l,(T.get(l)||0)+1)}
 const top=[...T].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3).map(x=>x[0]);
 return {n:ids.length,learn,qz,sv:Object.values(saved).filter(atW).length,hl:Object.values(hls).filter(atW).length,nt:Object.values(notes).filter(atW).length,top,...runs()}}
function readLine(){const n=readDays().size,W=weekDots(),k=W.filter(x=>x.on).length,R=runs();
 return `${R.cur>=2?`<span class="dst" title="Longest: ${R.best} days"><b>${R.cur}</b>-day streak</span>`:''}<span class="drd"><b>${n}</b> ${n==1?'day':'days'} read<i class="wkd" role="img" aria-label="${k} of 7 days this week">${W.map(x=>`<i class="${x.on?'on':''}${x.now?' now':''}${x.fut?' fut':''}" title="${esc(dayName(x.d))}"></i>`).join('')}</i></span>`}

/* ---------- 7. notes ---------- */
const noteOf=id=>{const n=notes[id];return n&&typeof n=='object'&&typeof n._note=='string'?n._note:''};
function setNote(p,txt){try{SX.idx=null}catch(e){}txt=String(txt||'').replace(/\s+/g,' ').trim().slice(0,140);
 if(txt){const {_rev,_k,_id,_tn,...keep}=p;notes[p.id]={...keep,_note:txt,_at:Date.now()}}else delete notes[p.id];ls.set('dr_notes',notes);return txt}
const noteLine=p=>{const n=noteOf(p.id);return n?`<p class="unote">${aic('note')}<span>${esc(n)}</span></p>`:''};
function noteBox(p){const n=noteOf(p.id);return `<div class="dnote">${noteLine(p)}<form class="nform" hidden><input name="n" maxlength="140" autocomplete="off" placeholder="A line for yourself, kept on this device" value="${esc(n)}" aria-label="Your note"><button type="submit">Save</button></form></div>`}
function saveNoteForm(f){const p=state.det;if(!p)return;const t=setNote(p,f.querySelector('input').value);
 const box=f.closest('.dnote');if(box)box.outerHTML=noteBox(p);
 const nb=dp.querySelector('.act.nt');if(nb){nb.classList.toggle('on',!!t);nb.querySelector('span').textContent=t?'Edit note':'Note'}
 const el=fin.querySelector(`.post[data-id="${CSS.escape(p.id)}"]`);if(el){const u=el.querySelector('.unote');if(u)u.remove();if(t){const a=el.querySelector('.pb>.acts');a&&a.insertAdjacentHTML('beforebegin',noteLine(p))}}
 toast(t?'Note kept on this device':'Note removed')}

/* ---------- 6. story follow-ups ---------- */
const FUP={news:'n',markets:'m'};
let FU_KN=null,FU_MAP=new Map(),FWD_MAP=new Map();
function fuIdx(){if(FU_KN===KN)return;FU_KN=KN;FU_MAP=new Map();FWD_MAP=new Map();
 for(const p of KN.values()){if(p.d&&p.key)FU_MAP.set(p.d+'|'+p.key,p);
  if(p.fu&&p.fu.d&&p.fu.k){const k=p.fu.d+'|'+p.fu.k,prev=FWD_MAP.get(k);if(!prev||p.d>prev.d)FWD_MAP.set(k,p)}}}
function fuFind(d,k){if(!d||!k)return null;fuIdx();return FU_MAP.get(d+'|'+k)||null}
function fuIds(q){const f=q&&q.fu;if(!f)return [];const pre=FUP[q.tp];if(pre)return [pre+':'+f.d+':'+f.k];
 return [...new Set([...Object.keys(saved),...Object.keys(liked),...Object.keys(notes)])].filter(id=>id.startsWith('w:'+f.k+':'))}
/* did you like or save any earlier card this one follows? */
function fuMine(p){let q=p,i=0;while(q&&q.fu&&i++<6){for(const id of fuIds(q)){if(saved[id])return 'saved';if(liked[id])return 'liked'}q=fuFind(q.fu.d,q.fu.k)}return null}
function fwdOf(p){if(!p||!p.key||!p.d)return null;fuIdx();const q=FWD_MAP.get(p.d+'|'+p.key);return q&&q.id!==p.id?q:null}
/* N4: the whole story so far: walk back up to 7 earlier parts by their fu links only, oldest first. A related-story link (go) is
   never a part of the story (23 Dec, seen live: the Starship chain ran Superconductor, Dark matter map, Starship scrub,
   Starship launch, because the scrub had no fu and its go links led to other science stories); the checker refuses an fu
   that is not the same story (check_story_so_far, FUSAME_FROM) */
function fuChain(b){const c=[];let x=b,seenIds=new Set();
 while(x&&c.length<7&&!seenIds.has(x.id)){seenIds.add(x.id);c.unshift(x);x=x.fu?fuFind(x.fu.d,x.fu.k):null}
 return {c,more:!!x}}
function storySoFarStrip(p,compact){if(!p||!p.fu)return '';const b=fuFind(p.fu.d,p.fu.k);if(!b)return compact?`<button class="fu" data-fu="${esc(p.fu.d+'|'+p.fu.k)}">${aic('up')}<span>Follows ${esc(dayName(p.fu.d))}’s story</span></button>`:`<button class="fuban" data-fu="${esc(p.fu.d+'|'+p.fu.k)}">${aic('up')}<span><small>The story so far</small><b>Open ${esc(dayName(p.fu.d))}’s card</b></span></button>`;
 const ch=fuChain(b),steps=ch.c;
 return `<div class="ssfar${compact?' ssfar-c':''}" role="group" aria-label="Story so far"><small>${aic('up')}Story so far${ch.more?' · earlier parts':''}</small><div class="ssfr">${steps.map((x,i)=>`<button type="button" class="ssfi" data-go="${esc(x.id)}"><i>${esc(dayName(x.d))}</i><span>${esc(String(x.sh||x.t||'').replace(/\*/g,''))}</span></button>`).join('')}${compact?'':`<span class="ssfi cur"><i>Today</i><span>${esc(String(p.sh||p.t||'').replace(/\*/g,''))}</span></span>`}</div></div>`}
function fuTag(p){if(!p.fu)return '';const m=fuMine(p);if(m)return `<button class="fu" data-fu="${esc(p.fu.d+'|'+p.fu.k)}">${aic('up')}<span>Update on a story you ${m}</span></button>`;return storySoFarStrip(p,true)}
function fwdTag(p){const q=fwdOf(p);if(!q)return '';return `<button class="fu fwd${seen[q.id]?'':' new'}" data-go="${esc(q.id)}">${aic('spark')}<span>${seen[q.id]?'Update':'New update'} · ${esc(dayName(q.d))}</span></button>`}
function fuBanners(p){const q=fwdOf(p);let h=p.fu?storySoFarStrip(p,false):'';
 if(q)h+=`<button class="fuban fw" data-go="${esc(q.id)}">${aic('spark')}<span><small>What happened next · ${esc(dayName(q.d))}</small><b>${esc(q.t)}</b></span></button>`;
 return h?`<div class="fubans">${h}</div>`:''}
function openFu(v){const [d,k]=v.split('|'),q=fuFind(d,k);if(q){open(q);return}
 toast('Opening '+dayName(d)+'…');loadDay(d).then(()=>{KN=known();const r=fuFind(d,k);if(r)open(prep(r));else toast('That day isn’t on this device yet')})}
function hasNewUpdate(){for(const S of [saved,liked])for(const id of Object.keys(S)){const p=KN.get(id);const q=p&&fwdOf(p);if(q&&!seen[q.id])return true}return false}
const mineFirst=a=>a.map((p,i)=>[p,i,fuMine(p)?0:1]).sort((x,y)=>x[2]-y[2]||x[1]-y[1]).map(x=>x[0]);

/* ---------- 2. go deeper ---------- */
const deepOK=p=>p.why&&['news','markets','world'].includes(p.tp);
const deepBtn=p=>deepOK(p)?`<button class="gd" aria-expanded="false">${aic('spark')}<span>Why it matters</span></button><div class="gdx" hidden><p>${hl(p.why)}</p></div>`:'';
function toggleDeep(b,p){const x=b.nextElementSibling;if(!x)return;const o=x.hidden;x.hidden=!o;b.setAttribute('aria-expanded',String(o));b.classList.toggle('on',o);
 if(o&&p){prof.deep[p.id]=brief(p);tstat(p.tp).dp++;persist()}}

/* ---------- 5. a verse to keep ---------- */
function weekVerse(){const w=wkStart(state.data&&state.data.date||today());
 if(keepV&&keepV.w===w){const p=KN.get(keepV.id)||keepV.p;if(p&&p.vr)return [p,true]}
 const wv=ls.get('dr_wv',null);if(wv&&wv.w===w&&wv.p)return [KN.get(wv.id)||wv.p,false];
 const V=[...KN.values()].filter(p=>p.tp=='veda'&&p.vr&&p.d);
 const inW=V.filter(p=>wkStart(p.d)===w).sort((a,b)=>a.d.localeCompare(b.d)||a.id.localeCompare(b.id));
 const pick=inW.length?inW[0]:V.filter(p=>p.d>=addDays(state.data&&state.data.date||today(),-7)).sort((a,b)=>b.d.localeCompare(a.d)||a.id.localeCompare(b.id))[0];
 if(pick){const {_rev,_k,_id,_tn,...keep}=pick;ls.set('dr_wv',{w,id:pick.id,p:keep});return [pick,false]}
 return [null,false]}
function verseCard(){const [p,kept]=weekVerse();if(!p)return '';const dv=(p.vr.dv||[]).slice(0,4);
 return `<section class="vkeep post0" data-id="${esc(p.id)}" style="${vars(TOP[p.tp]||TOP.news)}"><small>${aic('pin')}${kept?'Your verse this week':'Verse of the week'}</small><div class="vdv" lang="sa">${dv.map(l=>`<span>${esc(l)}</span>`).join('')}</div><cite>${esc(p.vr.src||'')}</cite></section>`}
function toggleKeep(p,b){const w=wkStart(today()),on=keepV&&keepV.w===w&&keepV.id===p.id;
 if(on){keepV=null;toast('Back to the week’s own verse')}else{const {_rev,_k,_id,_tn,...keep}=p;keepV={w,id:p.id,p:keep};toast('Kept as your verse for this week')}
 ls.set('dr_verse',keepV);b.classList.toggle('on',!on);b.querySelector('span').textContent=!on?'Kept':'Keep'}
const keepBtn=p=>{if(p.tp!='veda'||!p.vr)return '';const on=keepV&&keepV.w===wkStart(today())&&keepV.id===p.id;return `<button class="act kv${on?' on':''}" aria-label="Keep this verse for the week">${aic('pin')}<span>${on?'Kept':'Keep'}</span></button>`};

/* ---------- 3. weekly digest ---------- */
function weekDays(){const end=state.data.date,start=addDays(end,-6);const S=[state.data,...Object.values(state.days)].filter(d=>d&&d.date>=start&&d.date<=end);
 const m=new Map();S.forEach(d=>m.set(d.date,d));return [...m.values()].sort((a,b)=>a.date.localeCompare(b.date))}
function weekStory(D){const cs=[];D.forEach(d=>(d.news||[]).forEach((c,i)=>cs.push({c,d:d.date,i,id:'n:'+d.date+':'+c.key})));
 const byDK=new Map(cs.map(x=>[x.d+'|'+x.c.key,x]));
 const root=x=>{let r=x,n=0;while(r.c.fu&&byDK.has(r.c.fu.d+'|'+r.c.fu.k)&&n++<10)r=byDK.get(r.c.fu.d+'|'+r.c.fu.k);return r};
 const G=new Map();for(const x of cs){const r=root(x),k=r.d+'|'+r.c.key;if(!G.has(k))G.set(k,[]);G.get(k).push(x)}
 let best=null,bestK='',bs=-1;for(const [k,g] of G.entries()){const s=g.reduce((a,x)=>a+(x.c.links||[]).length+(x.i===0?3:x.i<3?1:0),0)+4*(g.length-1);if(s>bs||(s===bs&&k.localeCompare(bestK)<0)){bs=s;bestK=k;best=g}}
 if(!best)return null;best.sort((a,b)=>a.d.localeCompare(b.d)||a.id.localeCompare(b.id));return {last:best[best.length-1],n:best.length,first:best[0]}}
function weekIndex(D,name){const pts=[];for(const d of D){const v=d.markets&&d.markets[0]&&d.markets[0].v;const t=v&&v.k=='snapshot'&&(v.tiles||[]).find(x=>x.l===name);
 if(t&&isFinite(+t.v)){if(pts.length&&pts[pts.length-1].v===+t.v)continue;pts.push({d:d.date,v:+t.v,dec:t.dec??2})}}return pts}
function lineSVG(pts){const W=460,H=96,px=10,py=14;if(pts.length<2)return '';const vs=pts.map(p=>p.v),mid=(Math.min(...vs)+Math.max(...vs))/2,
 /* at least 1% of the level from top to bottom, so a tiny move draws as the near-flat line it is */
 r=Math.max(Math.max(...vs)-Math.min(...vs),Math.abs(mid)*.01)||1,lo=mid-r/2;
 const X=i=>px+i*(W-2*px)/(pts.length-1),Y=v=>py+(H-2*py)*(1-(v-lo)/r);const a0=pts[0].v,a1=pts[pts.length-1].v,fl=Math.abs((a1-a0)/a0*100)<0.005;
 return `<svg class="wkl ${fl?'fl':a1>=a0?'up':'dn'}" viewBox="0 0 ${W} ${H+18}" role="img" aria-label="Sensex closes this week"><path class="ln" d="M${pts.map((p,i)=>X(i).toFixed(1)+' '+Y(p.v).toFixed(1)).join(' L')}"/>${pts.map((p,i)=>`<circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="2.6"/><text x="${X(i).toFixed(1)}" y="${H+14}" text-anchor="${i==0?'start':i==pts.length-1?'end':'middle'}">${esc(new Date(p.d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short'}))}</text>`).join('')}</svg>`}
const fmtN=(v,dec)=>(+v).toLocaleString('en-IN',{minimumFractionDigits:dec,maximumFractionDigits:dec});
function weekPack(D){
 const w=wkStart((state.data&&state.data.date)||today()),c=ls.get('dr_wkcard',null);
 if(c&&c.w===w&&Array.isArray(c.ideas)&&Array.isArray(c.qs)){
  const ideas=c.ideas.map(id=>KN.get(id)).filter(Boolean),qs=c.qs.map(id=>KN.get(id)).filter(Boolean);
  if(ideas.length||qs.length)return {ideas,qs};
 }
 const pool=[];
 for(const d of D)for(const p of dayPosts(d)){if(p&&p.id)pool.push(prep(KN.get(p.id)||p))}
 const sorted=[...pool].sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))||String(a.id).localeCompare(String(b.id)));
 const ideas=sorted.filter(p=>(p._k=='lessons'||p._tl||p._k=='news')&&(p.take||p.hook)).slice(0,3);
 const qs=sorted.filter(p=>(p._k=='lessons'||p._tl)&&typeof qDataOf=='function'&&qDataOf(p)).slice(0,3);
 if(ideas.length||qs.length)ls.set('dr_wkcard',{w,ideas:ideas.map(p=>p.id),qs:qs.map(p=>p.id)});
 return {ideas,qs}}
function digestCard(inArch){const D=weekDays();if(!D.length)return '';const st=weekStory(D),sx=weekIndex(D,'Sensex'),[vp]=weekVerse();
 const W=weekDots(),k=W.filter(x=>x.on).length,pack=weekPack(D);let mk='';
 /* on For you the Sunday card is short (his ask, 20 Dec: "a whole pile of things, then the post started"): the biggest story,
    3 ideas to keep and one line; the whole week (chart, verse, recall questions, your numbers, the map) opens from it */
 if(!inArch){const sid0=st?st.last.id:'';
  const ideas0=pack.ideas.length?`<ul class="wkis">${pack.ideas.map(p=>`<li><button type="button" data-go="${esc(p.id)}"><b>${esc(String(p.sh||p.idea||p.t||'').replace(/\*/g,''))}</b><span>${esc(unmk(p.take||p.hook||''))}</span></button></li>`).join('')}</ul>`:'';
  return `<section class="wkd-card wkd-s" data-id="cover"><small>Sunday · your week</small><h3>The week in Sutras</h3>
 ${st?`<button class="wks" data-go="${esc(sid0)}"><small>Biggest story${st.n>1?` · followed on ${st.n} days`:''}</small><b>${esc(st.last.c.t)}</b></button>`:''}
 ${ideas0?`<div class="wkp"><small>3 ideas to keep</small>${ideas0}</div>`:''}<div class="wkft"><p class="wkr">You read on ${k} of 7 days this week.</p><button type="button" class="wkfull" data-wkfull="1">The whole week ›</button></div></section>`}
 if(sx.length>=2){const a=sx[0],b=sx[sx.length-1],ch=(b.v-a.v)/a.v*100;mk=`<div class="wkm"><div class="wkh"><b>Sensex</b><span class="${Math.abs(ch)<0.005?'':ch>=0?'up':'dn'}">${Math.abs(ch)<0.005?'Flat':(ch>=0?'+':'−')+Math.abs(ch).toFixed(2)+'%'} this week</span></div>${lineSVG(sx)}<p>Last close in each day’s feed: ${esc(fmtN(a.v,a.dec))} (${esc(dayName(a.d))}) to ${esc(fmtN(b.v,b.dec))} (${esc(dayName(b.d))})</p></div>`}
 const sid=st?st.last.id:'';
 const ideasH=pack.ideas.length?`<div class="wkp"><small>3 ideas to keep</small><ul class="wkis">${pack.ideas.map(p=>`<li><button type="button" data-go="${esc(p.id)}"><b>${esc(String(p.sh||p.idea||p.t||'').replace(/\*/g,''))}</b><span>${esc(unmk(p.take||p.hook||''))}</span></button></li>`).join('')}</ul></div>`:'';
 const qsH=pack.qs.length&&typeof guessHTML=='function'?`<div class="wkp"><small>3 quick recall questions</small><div class="wkqs">${pack.qs.map(p=>guessHTML(p,{cls:'qcard mkq wkrq',nm:p.idea?p.idea[0].toUpperCase()+p.idea.slice(1):(p.sh||'')})).join('')}</div></div>`:'';
 return `<section class="wkd-card" data-id="cover"><small>${inArch?'This week':'Sunday · your week'}</small><h3>The week in Sutras</h3>
 ${st?`<button class="wks" data-go="${esc(sid)}"><small>Biggest story${st.n>1?` · followed on ${st.n} days`:''}</small><b>${esc(st.last.c.t)}</b></button>`:''}
 ${mk}${vp?`<button class="wkv" data-go="${esc(vp.id)}"><small>Verse of the week</small><span lang="sa">${esc((vp.vr.dv||[])[0]||'')}</span><cite>${esc(vp.vr.src||'')}</cite></button>`:''}
 ${ideasH}${qsH}${weekMine()}<p class="wkr">You read on ${k} of 7 days this week.</p></section>`}
function weekMine(){const w=myWeek();if(!w.n&&!w.qz)return '';const pl=(n,a,b)=>`<b>${n}</b> ${n==1?a:b}`;
 const cells=[[w.n,'story read','stories read'],[w.learn,'lesson or poem','lessons and poems'],[w.qz,'idea you knew','ideas you knew'],[w.cur,'day in a row','days in a row']].filter(x=>x[0]>0);
 const kept=[w.sv&&`saved ${w.sv} ${w.sv==1?'story':'stories'}`,w.hl&&`highlighted ${w.hl} ${w.hl==1?'story':'stories'}`,w.nt&&`wrote ${w.nt} ${w.nt==1?'note':'notes'}`].filter(Boolean),and=kept.length>1?kept.slice(0,-1).join(', ')+' and '+kept[kept.length-1]:kept[0];
 return `<div class="wkme"><small>Your week</small><div class="wkg">${cells.map(c=>`<span>${pl(...c)}</span>`).join('')}</div>${w.top.length?`<p>Most of your reading: ${w.top.map(esc).join(', ')}.</p>`:''}${kept.length?`<p>You ${esc(and)}.</p>`:''}${w.best>w.cur&&w.best>=3?`<p>Your longest run is ${w.best} days.</p>`:''}</div>`}
function digestList(){const D=weekDays(),st=weekStory(D);if(!st)return [];const out=[];
 for(const d of D)(d.news||[]).forEach(c=>{const id='n:'+d.date+':'+c.key;const p=KN.get(id);if(!p)return;let r=p,n=0;while(r&&r.fu&&n++<10){if(r.fu.d===st.first.d&&r.fu.k===st.first.c.key){out.push(prep(p));return}r=fuFind(r.fu.d,r.fu.k)}if(id===st.first.id)out.push(prep(p))});return out.reverse()}

/* ---------- 1. listen mode ---------- */
const CHN={open:'Opening',news:'News',markets:'Markets',world:'World',lessons:'Lessons',poems:'Shayari & poetry',verse:'Shloka',close:'Close'};
const LX={j:null,a:null,url:null,i:-1,sp:+ls.get('dr_lsp',1)||1,shown:false,cur:null,busy:false,lastPos:0};
const lpos=()=>{const s=ls.get('dr_lpos',null);return s&&LX.j&&s.d===LX.j.date?+s.t||0:0};
function chapters(){const P=LX.j?LX.j.parts:[],C=[];P.forEach((p,i)=>{if(!C.length||C[C.length-1].ch!==p.ch)C.push({ch:p.ch,i,t0:p.t0,t1:p.t1});else C[C.length-1].t1=p.t1});return C}
const partCard=p=>p&&p.to?(byKey[p.to]||null):null;
function partTitle(p){if(!p)return '';const c=partCard(p);if(p.ch=='verse'&&c&&c.vr)return c.vr.src||c.t;if(c)return c.t;return p.ch=='open'?'Today’s briefing':'See you tomorrow'}
async function listenLoad(again){const dt=state.data&&state.data.date;if(!dt||(LX.j&&LX.j.date===dt)||(LX.tried===dt&&!again))return;LX.tried=dt;const u='data/audio/brief-'+dt+'.json';let j=null;
 try{const r=await fetch(u,{cache:'no-cache'});if(r.ok){j=await r.json();try{const c=await caches.open('sutras-audio');c.put(u,new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}}))}catch(e){}}}catch(e){}
 if(!j)try{const m=await (await caches.open('sutras-audio')).match(u);if(m)j=await m.json()}catch(e){}
 if(!j||j.date!==dt||!Array.isArray(j.parts)||!j.parts.length||!(j.dur>0))return;
 if(LX.a&&LX.j&&LX.j.date!==dt)stopListen();
 LX.j=j;if(state.f=='all'&&!fin.querySelector('.lcard')&&!(typeof __drFirstDone!='undefined'&&__drFirstDone)){const b=fin.querySelector('.brief');if(b)b.insertAdjacentHTML('beforebegin',listenCard())}
 if(!(navigator.connection&&navigator.connection.saveData))setTimeout(()=>idle(()=>audioURL(dt,true)),6000)}
/* the saved recording is kept under its size, so a briefing remade the same day is fetched again, never this morning's copy
   played under the new words (23 Dec) */
async function audioURL(dt,warm){const u='data/audio/brief-'+dt+'.mp3?v='+(LX.j&&LX.j.date===dt&&+LX.j.size||0);let res=null;
 try{const c=await caches.open('sutras-audio');res=await c.match(u);if(!res){const r=await fetch(u);if(!r.ok)return null;await c.put(u,r.clone());res=r;
   const ks=await c.keys();const old=ks.map(k=>k.url).filter(x=>/brief-\d{4}-\d\d-\d\d\./.test(x)&&x.match(/brief-(\d{4}-\d\d-\d\d)/)[1]<addDays(dt,-3));old.forEach(x=>c.delete(x));
   ks.forEach(k=>{if(k.url.includes('brief-'+dt+'.mp3')&&!k.url.endsWith(u))c.delete(k)})}}
 catch(e){if(warm)return null;try{const r=await fetch(u);if(r.ok)res=r}catch(_){}}
 if(!res||warm)return null;return URL.createObjectURL(await res.blob())}
function stripHTML(){const C=chapters(),d=LX.j.dur;return `<div class="lstrip" aria-hidden="true">${C.map(c=>`<i style="flex:${Math.max(.6,(c.t1-c.t0)/d*100).toFixed(2)}"><b></b></i>`).join('')}</div>`}
function listenCard(){if(!LX.j)return '';const C=chapters(),p=lpos(),left=LX.j.dur-p,on=LX.a&&!LX.a.paused;
 return `<section class="lcard${on?' on':''}" data-id="cover" role="button" tabindex="0" aria-label="Open today’s briefing"><button class="lplay" aria-label="${on?'Pause':'Play'} today’s briefing">${aic(on?'pause':'play')}</button><div class="lmeta"><small>${aic('head')}Today’s briefing</small><b>${p>5&&left>10?`${mmss(left)} left`:`${Math.max(1,Math.round(LX.j.dur/60))} min listen`}</b><span>${C.filter(c=>c.ch!='open'&&c.ch!='close').map(c=>esc(CHN[c.ch])).join(' · ')}</span>${stripHTML()}</div></section>`}
function ensureAudio(){if(LX.a)return LX.a;const a=new Audio();a.preload='auto';a.playbackRate=LX.sp;LX.a=a;
 a.addEventListener('timeupdate',onTime);a.addEventListener('play',()=>{onState();msState()});a.addEventListener('pause',()=>{onState();savePos();msState()});
 a.addEventListener('ended',()=>{ls.set('dr_lpos',null);act[today()]=(act[today()]||0)+1;persist();onState();toast('That’s today’s briefing');hdrStats()});
 a.addEventListener('ratechange',()=>msPos());a.addEventListener('error',()=>{if(LX.url){toast('The briefing didn’t load. Try again when you’re online.');LX.busy=false;onState()}});
 if('mediaSession' in navigator){const ms=navigator.mediaSession,h=(k,f)=>{try{ms.setActionHandler(k,f)}catch(e){}};
  h('play',()=>playListen());h('pause',()=>a.pause());h('previoustrack',()=>jumpCh(-1));h('nexttrack',()=>jumpCh(1));
  h('seekbackward',d=>seekBy(-(d&&d.seekOffset||15)));h('seekforward',d=>seekBy(d&&d.seekOffset||15));h('seekto',d=>{if(d&&isFinite(d.seekTime))a.currentTime=d.seekTime;onTime()})}
 return a}
async function playListen(){const a=ensureAudio();if(!LX.j)return;if(!LX.url){if(LX.busy)return;LX.busy=true;onState();const u=await audioURL(LX.j.date);LX.busy=false;if(!u){onState();toast('The briefing needs a connection the first time');return}LX.url=u;a.src=u;const p=lpos();if(p>3&&p<LX.j.dur-8)a.currentTime=p}
 a.playbackRate=LX.sp;try{await a.play()}catch(e){onState()}}
function toggleListen(){if(LX.a&&!LX.a.paused)LX.a.pause();else playListen()}
function stopListen(){if(LX.a){LX.a.pause();savePos()}$('.lmini')&&($('.lmini').hidden=true);LX.shown=false;markReading(null)}
function savePos(){if(LX.a&&LX.j&&LX.a.currentTime>0&&!LX.a.ended)ls.set('dr_lpos',{d:LX.j.date,t:Math.round(LX.a.currentTime)})}
function seekBy(s){const a=LX.a;if(!a||!LX.url){playListen();return}a.currentTime=Math.max(0,Math.min(a.duration||LX.j.dur,a.currentTime+s));onTime()}
function seekPart(i){const p=LX.j.parts[i];if(!p)return;if(!LX.url){ls.set('dr_lpos',{d:LX.j.date,t:p.t0});playListen();return}LX.a.currentTime=p.t0+.01;if(LX.a.paused)playListen();onTime()}
function jumpCh(dir){const C=chapters(),t=LX.a?LX.a.currentTime:lpos();let k=C.findIndex(c=>t>=c.t0-.05&&t<c.t1+.6);if(k<0)k=0;
 if(dir<0&&t-C[k].t0>3)k=k;else k=Math.max(0,Math.min(C.length-1,k+dir));seekPart(C[k].i)}
function setSpeed(){const S=[1,1.25,1.5,.85],i=S.indexOf(LX.sp);LX.sp=S[(i+1)%S.length];ls.set('dr_lsp',LX.sp);if(LX.a)LX.a.playbackRate=LX.sp;dev.querySelectorAll('.lsp').forEach(b=>b.textContent=spTxt())}
const spTxt=()=>(LX.sp==1?'1':String(LX.sp))+'×';
let msT=0;function msPos(){if(!('mediaSession' in navigator)||!LX.a||!LX.a.duration)return;try{navigator.mediaSession.setPositionState({duration:LX.a.duration,playbackRate:LX.a.playbackRate,position:Math.min(LX.a.currentTime,LX.a.duration)})}catch(e){}}
function msState(){if('mediaSession' in navigator)try{navigator.mediaSession.playbackState=LX.a&&!LX.a.paused?'playing':'paused'}catch(e){}}
function msMeta(p){if(!('mediaSession' in navigator)||!window.MediaMetadata)return;try{navigator.mediaSession.metadata=new MediaMetadata({title:partTitle(p)||'Today’s briefing',artist:'Sutras · '+(CHN[p&&p.ch]||'Briefing'),album:'Today’s briefing · '+dayName(LX.j.date),artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'},{src:'icon-192.png',sizes:'192x192',type:'image/png'}]})}catch(e){}}
function partAt(t){const P=LX.j.parts;let k=0;for(let i=0;i<P.length;i++){if(t>=P[i].t0-.15)k=i;else break}return k}
function markReading(id){fin.querySelectorAll('.post.reading').forEach(e=>{if(e.dataset.id!==id)e.classList.remove('reading')});if(!id)return;const el=fin.querySelector(`.post[data-id="${CSS.escape(id)}"]`);if(el)el.classList.add('reading')}
function onTime(){if(!LX.j)return;const a=LX.a,t=a?a.currentTime:lpos(),d=(a&&a.duration)||LX.j.dur,i=partAt(t);
 const sh=$('.lsh');if(sh&&!sh.hidden){const r=sh.querySelector('.lrg .bar');if(r)r.style.strokeDashoffset=String(RING*(1-t/d));const tm=sh.querySelector('.ltime b');if(tm)tm.textContent=mmss(t)}
 const mb=$('.lmini i.lmb');if(mb)mb.style.transform=`scaleX(${(t/d).toFixed(4)})`;
 const C=chapters();dev.querySelectorAll('.lstrip').forEach(s=>s.querySelectorAll('b').forEach((b,k)=>{const c=C[k];b.style.transform=`scaleX(${c?Math.max(0,Math.min(1,(t-c.t0)/((c.t1-c.t0)||1))).toFixed(3):0})`}));
 if(i!==LX.i){LX.i=i;const p=LX.j.parts[i],c=partCard(p);LX.cur=p;msMeta(p);markReading(c?c.id:null);paintNow()}
 const now=performance.now();if(now-msT>1000){msT=now;msPos();if(a&&!a.paused&&Math.abs(a.currentTime-LX.lastPos)>5){LX.lastPos=a.currentTime;savePos()}}}
function onState(){const on=LX.a&&!LX.a.paused;dev.querySelectorAll('.lplay,.lbig,.lmp').forEach(b=>{b.innerHTML=LX.busy?'<i class="lspin"></i>':aic(on?'pause':'play');b.setAttribute('aria-label',(on?'Pause':'Play')+' the briefing')});
 dev.querySelectorAll('.lcard').forEach(c=>c.classList.toggle('on',!!on));const sh=$('.lsh');if(sh)sh.classList.toggle('on',!!on);
 const m=$('.lmini');if(m){m.hidden=!(LX.shown&&(on||LX.a&&LX.a.currentTime>0)&&(!sh||sh.hidden));m.classList.toggle('on',!!on)}
 if(!on&&LX.a&&LX.a.ended)markReading(null)}
const RING=2*Math.PI*108;
function paintNow(){const p=LX.cur||LX.j.parts[0],C=chapters(),k=C.findIndex(c=>c.ch===p.ch),c=partCard(p);
 const sh=$('.lsh');if(sh&&!sh.hidden){const n=sh.querySelector('.lnow');if(n){n.innerHTML=`<small>${esc(CHN[p.ch]||'')}<i>${k+1} of ${C.length}</i></small><b>${esc(partTitle(p))}</b>`;n.style.setProperty('--ac',c?(TOP[c.tp]||TOP.news).c||'':'')}
  sh.querySelectorAll('.lchs button').forEach((b,j)=>b.classList.toggle('on',j===k));
  const tx=sh.querySelector('.ltx');if(tx){tx.querySelectorAll('.lp').forEach(e=>e.classList.toggle('on',+e.dataset.i===LX.i));const on=tx.querySelector('.lp.on');if(on){const top=tx.scrollTop+on.getBoundingClientRect().top-tx.getBoundingClientRect().top-tx.clientHeight*.28;tx.scrollTo({top,behavior:RM.matches?'auto':'smooth'})}}
  const chb=sh.querySelector('.lchs button.on');if(chb){const nav=chb.parentElement;nav.scrollTo({left:chb.offsetLeft-nav.clientWidth/2+chb.offsetWidth/2,behavior:RM.matches?'auto':'smooth'})}}
 const m=$('.lmini .lmt');if(m)m.innerHTML=`<small>${esc(CHN[p.ch]||'')}</small><b>${esc(partTitle(p))}</b>`}
function sheetHTML(){const C=chapters(),j=LX.j,ticks=C.slice(1).map(c=>{const a=c.t0/j.dur*2*Math.PI-Math.PI/2;return `<line x1="${(120+100*Math.cos(a)).toFixed(1)}" y1="${(120+100*Math.sin(a)).toFixed(1)}" x2="${(120+116*Math.cos(a)).toFixed(1)}" y2="${(120+116*Math.sin(a)).toFixed(1)}"/>`}).join('');
 const P=j.parts.map((p,i)=>{const c=partCard(p);const sk=p.ch=='verse'&&c&&c.vr?`<span class="lsk" lang="sa">${(c.vr.dv||[]).map(esc).join('<br>')}</span>`:'';
  return `${i===0||j.parts[i-1].ch!==p.ch?`<h5>${esc(CHN[p.ch]||'')}</h5>`:''}<p class="lp" data-i="${i}" lang="hi">${sk}${esc(p.say||'')}</p>`}).join('');
 return `<div class="lsc"><header class="lsh-h"><button class="lsx" aria-label="Close the player">${aic('down')}</button><div class="lst"><b>Today’s briefing</b><small>${esc(dayName(j.date))} · ${mmss(j.dur)}</small></div><button class="lsp" aria-label="Playback speed">${spTxt()}</button></header>
 <div class="lmid"><div class="lrg"><svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="lgr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d9bf0"/><stop offset="1" stop-color="#7ee0c3"/></linearGradient></defs><circle class="trk" cx="120" cy="120" r="108"/><circle class="bar" cx="120" cy="120" r="108" stroke-dasharray="${RING.toFixed(1)}" stroke-dashoffset="${RING.toFixed(1)}" transform="rotate(-90 120 120)"/><g class="tk">${ticks}</g></svg><button class="lbig" aria-label="Play the briefing">${aic('play')}</button><div class="ltime"><b>0:00</b> / ${mmss(j.dur)}</div></div>
 <div class="lnow"></div>
 <div class="lctl"><button class="lprv" aria-label="Previous chapter">${aic('prev')}</button><button class="lbk" aria-label="Back 15 seconds">${aic('back')}</button><button class="lfw" aria-label="Forward 15 seconds">${aic('fwd')}</button><button class="lnx" aria-label="Next chapter">${aic('next')}</button></div></div>
 <nav class="lchs" aria-label="Chapters">${C.map((c,k)=>`<button data-li="${c.i}">${esc(CHN[c.ch])}</button>`).join('')}</nav>
 <div class="ltx">${P}<p class="lend">Read aloud from today’s cards. Tap any line to jump there.</p></div></div>`}
function openListen(play){if(!LX.j)return;const sh=$('.lsh');sh.innerHTML=sheetHTML();sh.hidden=false;LX.shown=true;document.documentElement.classList.add('lock');
 requestAnimationFrame(()=>sh.classList.add('open'));LX.i=-1;onTime();onState();if(play&&!(LX.a&&!LX.a.paused))playListen();setTimeout(()=>{const b=sh.querySelector('.lbig');b&&b.focus({preventScroll:true})},60)}
function closeListen(){const sh=$('.lsh');if(!sh||sh.hidden)return;sh.classList.remove('open');setTimeout(()=>{sh.hidden=true;if(!state.det)document.documentElement.classList.remove('lock');onState();LX.i=-1;onTime()},RM.matches?0:220)}

/* taps for everything above; called first by the app's tap handler. true = handled */
function r6tap(T,e){
 const lc=T.closest('.lcard');if(lc){if(T.closest('.lplay')){LX.shown=true;toggleListen()}else openListen(true);return true}
 if(T.closest('.lsh')){if(T.closest('.lsx')){closeListen();return true}if(T.closest('.lbig')){toggleListen();return true}if(T.closest('.lsp')){setSpeed();return true}
  if(T.closest('.lprv')){jumpCh(-1);return true}if(T.closest('.lnx')){jumpCh(1);return true}if(T.closest('.lbk')){seekBy(-15);return true}if(T.closest('.lfw')){seekBy(15);return true}
  const li=T.closest('[data-li]');if(li){seekPart(+li.dataset.li);return true}const lp=T.closest('.lp');if(lp){seekPart(+lp.dataset.i);return true}return true}
 if(T.closest('.lmini')){if(T.closest('.lmp')){toggleListen();return true}if(T.closest('.lmx')){stopListen();return true}openListen(false);return true}
 const gd=T.closest('.gd');if(gd){const h=gd.closest('[data-id]');toggleDeep(gd,h?byId(h.dataset.id):null);return true}
 if(T.closest('.gdx'))return true;
 const fu=T.closest('[data-fu]');if(fu){openFu(fu.dataset.fu);return true}
 const nt=T.closest('.dp .act.nt');if(nt){const f=dp.querySelector('.nform');if(f){f.hidden=!f.hidden;if(!f.hidden){const i=f.querySelector('input');i.focus();i.setSelectionRange(i.value.length,i.value.length)}}return true}
 if(T.closest('.dp .unote')){const f=dp.querySelector('.nform');if(f){f.hidden=false;f.querySelector('input').focus()}return true}
 if(T.closest('.nform'))return true;
 const kv=T.closest('.dp .act.kv');if(kv){if(state.det)toggleKeep(state.det,kv);return true}
 return false}

/* the player's own screen and the mini player are added once the app is on the page */
function r6init(){if($('.lsh'))return;
 dev.insertAdjacentHTML('beforeend',`<div class="lsh" role="dialog" aria-modal="true" aria-label="Today’s briefing" hidden></div>`);
 colEl.insertAdjacentHTML('beforeend',`<div class="lmini" hidden><i class="lmb"></i><button class="lmp" aria-label="Play the briefing">${aic('play')}</button><div class="lmt"></div><button class="lmx" aria-label="Stop the briefing">${aic('x')}</button></div>`);
 dev.addEventListener('submit',e=>{const f=e.target.closest('.nform');if(f){e.preventDefault();saveNoteForm(f)}});
 dev.addEventListener('keydown',e=>{if(e.key=='Escape'&&$('.lsh')&&!$('.lsh').hidden){e.stopPropagation();closeListen()}
  if((e.key=='Enter'||e.key==' ')&&e.target.classList&&e.target.classList.contains('lcard')){e.preventDefault();openListen(true)}},true);
 addEventListener('pagehide',savePos);document.addEventListener('visibilitychange',()=>{if(document.hidden)savePos();else listenLoad(true)})}
function r6after(){listenLoad();if(LX.cur&&LX.a&&(!LX.a.paused||LX.a.currentTime>0)){const c=partCard(LX.cur);if(c)markReading(c.id)}if(LX.a)onTime()}

/* R5: feed holds still — do not replace .vkeep after first paint */
function r6days(){KN=known()}
