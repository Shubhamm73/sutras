/* ---------- wander: rabbit holes from any card to the ideas around it (DATA-SPEC 3.1, QUALITY-RULES 4b) ----------
   Every card offers up to three onward ideas. A day's card names them itself in `go` (required from 19 Dec); older
   cards are joined by their links, the earlier lesson they build on (ref), the story they follow (fu) and, last, by
   shared words with any card in the archive (data/history-*.json, which also lists the built-in lessons).
   Under a card in a list: two chips. At the end of a full story: "Next", one next question and the rest under More related.
   Opening one from inside a story keeps a trail: the ideas you came through show at the top of the story, a tap on
   one steps back to it, and the phone's back button steps back along the trail before it closes the story. */
const WX={h:null,hp:null,cw:null,c:new Map()};
let WT=[];
const wTop=n=>TOP[grpOf({tp:n.tp,_k:n._k})]||TOP.news;
function wLoadHist(){if(WX.hp)return WX.hp;
 const ms=[...new Set([state.data&&state.data.date,...(state.index||[]).map(x=>x.date)].filter(d=>/^\d{4}-\d\d/.test(d||'')).map(d=>d.slice(0,7)))];
 WX.hp=Promise.all(ms.map(m=>fetch('data/history-'+m+'.json').then(r=>r.ok?r.json():null).catch(()=>null))).then(a=>{const m=new Map();
  a.forEach(j=>(j&&j.entries||[]).forEach(e=>{if(e&&typeof e.k=='string'&&!m.has(e.k))m.set(e.k,e)}));WX.h=m;WX.cw=null;WX.c.clear();wRefresh();idle(wCands)});
 return WX.hp}
/* a card or an archive entry, by its key: what a chip needs (title, topic, day) even before its day is on the device */
function wNode(k){if(!k)return null;const q=byKey[k];if(q)return {k,t:q.t||(q.lines||[])[0]||'',tp:q.tp,_k:q._k,d:q.d||(q._tl?'library':q.d),id:q.id,sh:q.sh,idea:q.idea};
 const b=BASE.find(x=>x.key===k);if(b)return {k,t:b.t,tp:b.tp,d:'starter',id:b.id,sh:b.sh};
 const e=WX.h&&WX.h.get(k);if(e)return {k,t:e.t,tp:e.tp,d:e.d,c:e.c};
 /* a starter-library timeless card: it joins the known cards quietly when the library arrives, before the next redraw rebuilds byKey */
 const l=TL.c.find(x=>x.key===k);if(l)return {k,t:l.t,tp:l.tp,d:'library',id:l.id,sh:l.sh,idea:l.idea};return null}
/* shared words with every other card on hand or in the archive; one shared word counts only within the same topic */
/* words are worked out once per text and kept: the list of cards is rebuilt often, the words of a card never change */
const WWC=new Map(),wW=t=>{t=t||'';let w=WWC.get(t);if(!w){w=lwords(t);WWC.set(t,w)}return w};
function wCands(){if(WX.cw)return WX.cw;const m=new Map();
 for(const q of Object.values(byKey))if(q&&q.key)m.set(q.key,{k:q.key,tp:q.tp,d:q.d,w:wW([q.t,q.idea,q.sh].filter(Boolean).join(' '))});
 for(const b of BASE)if(b.key&&!m.has(b.key))m.set(b.key,{k:b.key,tp:b.tp,d:'starter',w:wW(b.t)});
 if(WX.h)for(const e of WX.h.values())if(!m.has(e.k))m.set(e.k,{k:e.k,tp:e.tp,d:e.d,w:wW(e.t)});
 return WX.cw=[...m.values()]}
function wAuto(p,skip){const w=wW([p.t,p.idea,p.sh].filter(Boolean).join(' '));if(!w.size)return [];const R=[];
 for(const c of wCands()){if(skip.has(c.k))continue;let n=0;for(const x of w)if(c.w.has(x))n++;if(!n)continue;const s=n*2+(c.tp==p.tp?1:0)+(c.d!==p.d?.5:0);if(s>=3)R.push([c.k,s])}
 return R.sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]))).slice(0,6).map(x=>x[0])}
function wItems(p){if(!p)return [];if(WX.bk!==byKey){const n=Object.keys(byKey).length;WX.bk=byKey;WX.cw=null;if(n!==WX.bn){WX.bn=n;WX.c.clear()}}const id=daySeed()+'|'+p.id+'|'+(WX.h?1:0);if(WX.c.has(id))return WX.c.get(id);
 const out=[],skip=new Set([p.key,p.id].filter(Boolean)),add=(k,w)=>{if(!k||skip.has(k)||out.length>=3)return;const n=wNode(k);if(!n||n.id===p.id)return;skip.add(k);
  /* two ideas can share a short name ("Attention" the lesson and "Attention" the timeless card): one chip per name */
  const lb=String(wLabel(n)).trim().toLowerCase();if(out.some(o=>o.id===n.id||String(wLabel(o)).trim().toLowerCase()===lb))return;out.push({...n,w:w||''})};
 (p.go||[]).forEach(g=>add(g.to,g.w));LINKS(p).forEach(l=>add(l.to,l.r));
 if(p.ref)add(p.ref,'The idea this one builds on');if(p.fu&&p.fu.k)add(p.fu.k,'How this story began');
 if(out.length<3)wAuto(p,skip).forEach(k=>add(k,''));
 WX.c.set(id,out);return out}
/* a chip names the idea in a few words: the card's short name, its idea, or its headline up to a colon */
const wLabel=n=>{const t=String(n.t||'').replace(/\*/g,''),c=t.indexOf(':');return String(n.sh&&n.sh.length>3?n.sh:n.idea||(c>3&&c<40?t.slice(0,c):t)).replace(/\*/g,'')};
/* day names are formatted once each (a date format is slow to build, and a story opens on a tap) */
const WDN=new Map(),wDay=d=>{if(!WDN.has(d))WDN.set(d,dayName(d));return WDN.get(d)};
const wWhen=n=>n.d=='starter'?'From the library':n.d=='library'?'Timeless':n.d&&state.data&&n.d!==state.data.date?wDay(n.d):'Today';
/* under a card in a list */
function wanRow(p){const I=wItems(p).slice(0,2);if(!I.length)return '';
 return `<div class="wan" role="group" aria-label="Related"><span class="wlb">${ic('wander')}<span>Related</span></span>${I.map(n=>`<button class="wch" data-wk="${esc(n.k)}" style="${vars(wTop(n))}"><span>${esc(wLabel(n))}</span></button>`).join('')}</div>`}
/* the end of a full story */
/* G26 (22 Dec; deep review idea 10): a story ends on one curious question that opens the next card, not a list. The
   question is the next card's own: its hook when the hook asks, else its Guess first or quiz question, else its ask;
   with none, the reason to go and its title. The rest of the ideas stay one tap away under "More related". */
function wanQ(n){const q=byKey[n.k]||(typeof KN!='undefined'&&KN&&n.id&&KN.get(n.id))||null;const c=s=>String(s||'').replace(/\*/g,'').trim();
 if(q){if(/\?\s*$/.test(c(q.hook)))return c(q.hook);if(q.gs&&q.gs.q)return c(q.gs.q);if(q.q&&q.q.q)return c(q.q.q);if(q.ask&&q.ask.q)return c(q.ask.q)}return ''}
function wanOn(p){const I=wItems(p);if(!I.length)return '';
 const one=n=>{const t=wTop(n);return `<button class="lk wlk" data-wk="${esc(n.k)}" style="${vars(t)}"><div class="av">${ic(t.ic)}</div><span><small>${esc(n.w||t.n)} · ${esc(wWhen(n))}</small><b>${esc(String(n.t).replace(/\*/g,''))}</b></span></button>`};
 const n0=I[0],q=wanQ(n0),why=String(n0.w||'').replace(/\*/g,'').trim(),tt=String(n0.t).replace(/\*/g,'');
 const nq=`<button class="lk wlk wnq" data-wk="${esc(n0.k)}"><small>${q?'Next question':'Read next'}</small><b>${esc(q||why||tt)}</b>${q||why?`<span>${esc(q?tt:'')}</span>`:''}<i>${q?'Find out':'Open'} \u203a</i></button>`;
 const rest=I.slice(1);return nq+(rest.length?`<details class="wmore"><summary>More related (${rest.length})</summary>${rest.map(one).join('')}</details>`:'')}
/* in a story: ready ideas go straight in; ideas still to be worked out fill in just after the page has opened,
   so the tap only draws the page (the section is at the end of the story, out of sight while it opens) */
const wHas=p=>WX.bk===byKey&&WX.c.has(daySeed()+'|'+p.id+'|'+(WX.h?1:0));
function wanSec(p){if(wHas(p))return wanOn(p);setTimeout(()=>idle(()=>{if(state.det!==p)return;const el=dp.querySelector('.wono');if(!el)return;let h=wanOn(p);if(!h&&!WX.h){wLoadHist().then(()=>{if(state.det!==p)return;const e2=dp.querySelector('.wono');if(!e2)return;WX.c.delete(daySeed()+'|'+p.id+'|0');WX.c.delete(daySeed()+'|'+p.id+'|1');const h2=wanOn(p);if(h2)e2.outerHTML=h2;else{const s=e2.closest('.dsec');if(s){const c=dp.querySelector(`.prog button[data-s="${s.dataset.s}"]`);c&&c.remove();s.remove()}else e2.remove()}}).catch(()=>{});return}if(h)el.outerHTML=h;else{const s=el.closest('.dsec');if(s){const c=dp.querySelector(`.prog button[data-s="${s.dataset.s}"]`);c&&c.remove();s.remove()}else el.remove()}}),360);return '<div class="wono"></div>'}
/* the ideas you came through, at the top of the story */
function wTrail(){if(!WT.length)return '';const L=WT.map((id,i)=>{const q=byId(id);return q?`<button data-wt="${i}">${esc(wLabel(q))}</button>`:''}).join(`<i aria-hidden="true">›</i>`);
 return `<nav class="wtr" aria-label="Your trail">${ic('wander')}<span class="wtl">Your trail</span>${L}</nav>`}
/* R5: never mutate For you cards after first paint; only fill off-screen cards on other views */
function wRefresh(){if(state.f==='all')return;const H=innerHeight;fin.querySelectorAll('.post').forEach(el=>{if(el.getBoundingClientRect().top<H)return;const p=byId(el.dataset.id);if(!p||el.querySelector('.wan'))return;const h=wanRow(p);if(!h)return;const at=el.querySelector('.acts');if(at)at.insertAdjacentHTML('beforebegin',h)})}
/* find the card for a key, loading its day first when it is not on the device yet */
async function wFind(k){let n=wNode(k);if(!n&&!WX.h){await wLoadHist();n=wNode(k)}if(!n)return null;
 if(n.id){const q=byId(n.id)||KN.get(n.id)||BASE.find(x=>x.id===n.id)||TL.c.find(x=>x.id===n.id);if(q)return prep(q)}
 if(/^\d{4}-\d\d-\d\d$/.test(n.d||'')){if(!state.days[n.d]&&n.d!==state.data.date)await loadDay(n.d);KN=known();const d=n.d===state.data.date?state.data:state.days[n.d];
  const x=d&&dayPosts(d).find(y=>y.key===k);if(x)return prep(KN.get(x.id)||x)}
 return null}
async function wGo(k,from){const inStory=!!(from&&from.closest('.dp'))&&state.det;if(from)from.classList.add('wb');
 const q=await wFind(k);if(from)from.classList.remove('wb');
 if(!q){toast(navigator.onLine===false?'That idea needs a connection the first time':'That idea isn’t on this device yet');return}
 if(inStory&&state.det&&state.det.id!==q.id){WT.push(state.det.id);if(WT.length>12)WT.shift();try{history.pushState({dr:1,wt:1},'','#p='+encodeURIComponent(q.id))}catch(e){}
  dp.classList.add('swap');setTimeout(()=>{dp.classList.remove('swap');open(q,'wander')},200)}
 else{WT=[];open(q)}}
/* back steps along the trail first; an emptied trail entry left behind by a closed story is skipped */
function wBack(){if(WX.ign){WX.ign=0;return true}if(state.det&&WT.length){const q=byId(WT.pop());if(q){open(q,'trail');return true}}
 if(!state.det&&history.state&&history.state.wt){try{history.back()}catch(e){}return true}return false}
function wTap(T){const lt=T.closest('[data-xl]');if(lt){state.lt=+lt.dataset.xl|0;state.f='';setF('lessons');return true}
 if(T.closest('[data-f="listen"]')){if(typeof LX!='undefined'&&LX.j)openListen(true);else toast('Today’s briefing isn’t ready yet');return true}
 const w=T.closest('[data-wk]');if(w){wGo(w.dataset.wk,w);return true}
 const tr=T.closest('[data-wt]');if(tr&&state.det){const i=+tr.dataset.wt,n=WT.length-i;const q=byId(WT[i]);if(!q)return true;WT=WT.slice(0,i);try{WX.ign=1;history.go(-n)}catch(e){WX.ign=0}open(q,'trail');return true}
 return false}
/* Explore: every section, the Lessons shelves and past days, then older ideas to wander into */
const XF=new Set(['explore','news','markets','world','lessons','poems','archive']);
/* grouped (audit, 19 Dec): Today's desks, the shelves (each with its own sign), then looking back; 24yj adds Start a
   rabbit hole between the shelves and looking back, and Ideas map beside Past days */
const XIC=['bulb','coin','chart','book','spark','leaf','target','hourglass'];
function exploreHead(Lx){const td=state.data&&state.data.date,tile=(f,lbl,i,sub,ex)=>`<button class="xt" ${ex||`data-f="${f}"`} style="${vars(TOP[f]||TOP.news)}"><span class="xi">${i=='spark'?aic(i):ic(i)}</span><b>${esc(lbl)}</b>${sub?`<small>${esc(sub)}</small>`:''}</button>`;
 const L=Lx.learn.filter(p=>p.tp!='poem'),hasTd=i=>L.some(p=>ltOf(p.tp)===i&&p.d===td&&unread(p)),nt=has=>'New today'.slice(0,has?9:0);
 return `<section class="xp"><h3>Explore</h3><p>Pick a shelf, or wander into something older below.</p>
 <h4 class="xgh">Today</h4><div class="xg">${tile('news','News','globe',nt(Lx.news.some(unread)))}${tile('markets','Markets','up',nt(Lx.mk.some(unread)))}</div>
 <h4 class="xgh">Shelves</h4><div class="xg">${LTABS.map((t,i)=>tile('lessons',t[0],XIC[i]||'bulb',nt(hasTd(i)),`data-f="lessons" data-xl="${i}"`)).join('')}
 ${tile('poems','Poems','heart',nt(Lx.learn.some(p=>p.tp=='poem'&&p.d===td&&unread(p))))}</div>
 <!--xrh--><h4 class="xgh">Look back</h4><div class="xg xgb">${tile('archive','Past days','arch','Every edition so far')}</div></section>${divider('Wander into something older','Ideas from earlier days you haven’t opened')}`}
function wanderStarts(Lx){const tdi=new Set(Lx.td.map(p=>p.id));return shuf(Lx.all.filter(p=>!tdi.has(p.id)&&unread(p)&&fresh(p)&&(p.q||p.tp=='poem'||p.tp=='wis'||p.tp=='veda'))).slice(0,10)}
