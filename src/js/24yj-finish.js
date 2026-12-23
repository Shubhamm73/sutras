/* ---------- the last mockup promises (his ask, 18 Dec night: "create a checklist so you don't miss anything") ----------
   Calm motion (You, Settings), a thin reading line on long stories, Start a rabbit hole and Ideas map on Explore,
   and saved trails (Save trail on the trail bar; Trails at the top of You, Saved). Pacing is in 24yhp-pace.js and the
   laptop line length in 30j-finish.css. */

/* Calm motion: pictures still draw in once, but nothing loops or shimmers (the moving parts inside a picture stay
   still, headline words don't move, loading bars stay flat). On the device only, like Light mode. */
const cmOn=()=>!!SET.cm;
function calmApply(){document.documentElement.classList.toggle('cm',cmOn());if(cmOn())try{smil(document,0)}catch(e){}}
{const _s=smil;smil=function(root,on){return _s(root,on&&!cmOn())}}
{const _s=setRows;setRows=function(){const on=cmOn();return _s().replace(/<\/div>$/,`<button class="setr" data-set="cm" role="switch" aria-checked="${on}"><span><b>Calm motion</b><small>Pictures draw once and then stay still. Nothing loops.</small></span><i class="tg2${on?' on':''}"><i></i></i></button></div>`)}}
dev.addEventListener('click',e=>{if(e.target.closest('[data-set="cm"]'))calmApply()},true);
calmApply();

/* the reading line: a thin line under the story's top bar that fills as you read, on stories longer than about
   two and a half screens; it only moves one transform, once a frame at most */
const RDL={f:0};
function rdlTick(){RDL.f=0;const b=dp.querySelector('.dbody'),l=dp.querySelector('.rdl');if(!b||!l)return;
 const max=b.scrollHeight-b.clientHeight,long=b.scrollHeight>b.clientHeight*2.5;dp.classList.toggle('rlong',long);
 if(long)l.style.transform=`scaleX(${Math.max(0,Math.min(1,max>0?b.scrollTop/max:0)).toFixed(3)})`}
{const _o=open;open=function(p,how){_o(p,how);const h=dp.querySelector('.dhd');if(h&&!h.querySelector('.rdl'))h.insertAdjacentHTML('beforeend','<i class="rdl" aria-hidden="true"></i>');
 dp.classList.remove('rlong');setTimeout(()=>{if(!RDL.f){RDL.f=1;requestAnimationFrame(rdlTick)}},450)}}
dp.addEventListener('scroll',e=>{if(!e.target.classList||!e.target.classList.contains('dbody')||RDL.f)return;RDL.f=1;requestAnimationFrame(rdlTick)},{capture:true,passive:true});

/* Explore: Start a rabbit hole (up to four ideas you haven't opened, each with at least two ideas leading on from it,
   from different topics) and Ideas map (opens You, Map) */
function xStarts(Lx){const out=[],tps=new Set();
 for(const p of shuf(Lx.all.filter(p=>unread(p)&&fresh(p)&&!['news','markets','world'].includes(p._k)&&p.tp!='poem')).slice(0,40)){
  if(out.length>=4)break;const g=p._tl?'tl':p.tp;if(tps.has(g))continue;let n=0;try{n=wItems(p).length}catch(e){}if(n<2)continue;tps.add(g);out.push([p,n])}
 if(!out.length)return '';
 return `<div class="xrh"><h4>Start a rabbit hole</h4><p>Open one and follow where it leads.</p>${out.map(([p,n])=>`<button class="lk wlk" data-hopen="${esc(p.id)}" style="${vars(p._tl?TOP.lessons:TOP[p._k]||TOP.lessons)}"><div class="av">${ic('wander')}</div><span><small>${esc(p._tl?'Timeless':tpName(p.tp))} · ${n} ideas lead on from it</small><b>${esc(String(p.t).replace(/\*/g,''))}</b></span></button>`).join('')}</div>`}
function xMap(){const n=Object.keys(rd).length;
 return `<button class="xt xmap" data-xmap style="${vars(TOP.lessons)}"><span class="xi">${ic('nodes')}</span><b>Ideas map</b><small>${n?`${n} ${n==1?'idea':'ideas'} you’ve read, and how they link`:'Read a few stories and it starts to draw itself'}</small></button>`}
{const _e=exploreHead;exploreHead=function(Lx){const h=_e(Lx);if(!h.includes('<!--xrh-->')){const i=h.indexOf('</section>');return i<0?h:h.slice(0,i)+xStarts(Lx)+xMap()+h.slice(i)}
 return h.replace('<!--xrh-->',()=>xStarts(Lx)).replace('<div class="xg xgb">',()=>'<div class="xg xgb">'+xMap())}}
dev.addEventListener('click',e=>{if(!e.target.closest('[data-xmap]'))return;e.stopPropagation();e.preventDefault();state.yt='map';buzz(6);setF('you')},true);

/* saved trails: Save trail on the trail bar keeps the ideas you came through and the one you're on (dr_trails,
   newest first, up to 30; it follows you across devices when signed in). You, Saved lists them; a tap walks the trail
   again from its last idea, with Back stepping along it. */
const trlGet=()=>{const v=ls.get('dr_trails',[]);return Array.isArray(v)?v.filter(t=>t&&Array.isArray(t.ids)&&t.ids.length>1):[]};
const trlKey=ids=>ids.join('|');
if(typeof ACK=='object')ACK.dr_trails='whole';
{const _w=wTrail;wTrail=function(){const h=_w();if(!h||!state.det)return h;const k=trlKey([...WT,state.det.id]),on=trlGet().some(t=>trlKey(t.ids)===k);
 return h.replace(/<\/nav>$/,`<button class="wts${on?' on':''}" data-wts aria-pressed="${on}">${ic('mark')}<span>${on?'Saved':'Save trail'}</span></button></nav>`)}}
function trlSave(b){if(!state.det||!WT.length)return;const ids=[...WT,state.det.id],k=trlKey(ids);let T=trlGet();
 if(T.some(t=>trlKey(t.ids)===k)){T=T.filter(t=>trlKey(t.ids)!==k);ls.set('dr_trails',T);b.classList.remove('on');b.setAttribute('aria-pressed','false');b.querySelector('span').textContent='Save trail';toast('Trail removed');return}
 T.unshift({ids,at:Date.now()});ls.set('dr_trails',T.slice(0,30));b.classList.add('on');b.setAttribute('aria-pressed','true');b.querySelector('span').textContent='Saved';buzz(10);toast('Trail saved in You, Saved')}
function trlWalk(ids){const P=ids.map(id=>byId(id)||KN.get(id)).filter(Boolean);if(!P.length){toast('That trail isn’t on this device yet');return}
 const last=P[P.length-1];open(last);WT=P.slice(0,-1).map(q=>q.id);for(const q of WT)try{history.pushState({dr:1,wt:1},'','#p='+encodeURIComponent(last.id))}catch(e){}
 open(last,'trail')}
function trailsB(){const T=trlGet();if(!T.length)return '';
 return `<div class="trls"><h4>${ic('wander')}<span>Trails</span></h4><p>Rabbit holes you saved. Tap one to walk it again from its last idea.</p>${T.map((t,i)=>{const P=t.ids.map(id=>byId(id)||KN.get(id)).filter(Boolean);if(!P.length)return '';
  return `<div class="trl"><button class="trlw" data-trl="${i}"><small>${P.length} ideas · saved ${esc(dayName(ymd(new Date(t.at||Date.now()))))}</small><b>${P.map(q=>esc(wLabel(q))).join(' <i aria-hidden="true">›</i> ')}</b></button><button class="trlx" data-trlx="${i}" aria-label="Remove this trail">${ic('x')}</button></div>`}).join('')}</div>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(state.f=='you'&&state.yt=='saved'&&r){const t=trailsB();const sv=YOU_TABS.find(x=>x[0]=='saved');if(sv){if(t){r.head=(r.head||'')+t;sv[3]=['No saved posts yet','Open a story and tap Save under it to keep it here.']}else sv[3]=['Nothing saved yet','Open a story and tap Save under it to keep it here.']}else if(t)r.head=(r.head||'')+t}return r}}
dev.addEventListener('click',e=>{const T=e.target;
 const s=T.closest('[data-wts]');if(s){e.stopPropagation();e.preventDefault();trlSave(s);return}
 const w=T.closest('[data-trl]');if(w){e.stopPropagation();e.preventDefault();const t=trlGet()[+w.dataset.trl];if(t)trlWalk(t.ids);return}
 const x=T.closest('[data-trlx]');if(x){e.stopPropagation();e.preventDefault();const T0=trlGet(),i=+x.dataset.trlx,gone=T0[i];if(!gone)return;ls.set('dr_trails',T0.filter((_,j)=>j!==i));buzz(6);render(true);
  toast('Trail removed',()=>{const T1=trlGet();T1.splice(Math.min(i,T1.length),0,gone);ls.set('dr_trails',T1.slice(0,30));render(true)})}},true);
