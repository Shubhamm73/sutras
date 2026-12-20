/* ---------- item 105: a ⋯ sheet, a peek on ideas, Remember this?, a good place to stop, calmer after 10 pm ----------
   Everything here lives on the device (localStorage) and needs nothing new in a day file. */
/* four more shell icons (X, not IIC: day files can't name these) */
Object.assign(X,{x2:'<path d="M6 6l12 12M18 6 6 18"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
 moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',eyeoff:'<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 9 6 9 6a15.6 15.6 0 0 1-3 3.4M6.6 6.6C4.3 8.2 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'});

/* ---- the ⋯ sheet: reading level, Not for me, Share, Copy text. Opened by the ⋯ on a card, a right-click,
   or More in the long-press peek ---- */
let hid=ls.get('dr_hid',{});const hidSave=()=>{const ks=Object.keys(hid);if(ks.length>600)ks.sort((a,b)=>hid[a]-hid[b]).slice(0,ks.length-600).forEach(k=>delete hid[k]);ls.set('dr_hid',hid)};
const msh=document.createElement('div');msh.className='msh';msh.hidden=true;msh.setAttribute('role','dialog');msh.setAttribute('aria-modal','true');msh.setAttribute('aria-label','More options');document.body.appendChild(msh);
let mshP=null,mshFrom=null;
function mshRow(k,icn,l,s){return `<button class="mrow" data-mo="${k}">${ic(icn)}<span><b>${l}</b>${s?`<small>${s}</small>`:''}</span></button>`}
function mshOpen(p,from){if(!p)return;prep(p);mshP=p;mshFrom=from||null;const t=TOP[p._k]||TOP.news,l=lvOf(p);
 msh.style.cssText=vars(t);
 msh.innerHTML=`<div class="msc"><i class="mgr" aria-hidden="true"></i><div class="mhd"><span class="av">${ic(t.ic)}</span><b>${esc(String(p.t||(p.lines||[])[0]||'').replace(/\*/g,''))}</b></div>
 ${p.rl?`<div class="mlv"><small>Reading level</small><div class="lvb" role="radiogroup" aria-label="Reading level for this card">${Object.keys(LVN).map(k=>`<button type="button" role="radio" data-mlv="${k}" aria-checked="${l==k}" class="${l==k?'on':''}">${LVN[k]}</button>`).join('')}</div></div>`:''}
 ${mshRow('open','book','Open the full story')}${mshRow('hide','eyeoff','Not for me','Hide this card. It stays in History.')}${mshRow('share','share','Share')}${mshRow('copy','copy','Copy text')}
 <button class="mcl" data-mo="close">Cancel</button></div>`;
 msh.hidden=false;document.documentElement.classList.add('lock');buzz(8);requestAnimationFrame(()=>{msh.classList.add('on');const f=msh.querySelector('.mrow');f&&f.focus({preventScroll:true})})}
function mshClose(){if(msh.hidden)return;msh.classList.remove('on');const back=mshFrom;mshP=null;mshFrom=null;
 setTimeout(()=>{if(!msh.classList.contains('on')){msh.hidden=true;msh.innerHTML='';if(!state.det&&!SX.open)document.documentElement.classList.remove('lock')}},RM.matches?0:260);if(back&&back.isConnected)try{back.focus({preventScroll:true})}catch(e){}}
function cardEl(p){return fin.querySelector(`.post[data-id="${CSS.escape(p.id)}"]`)}
function hidePost(p){hid[p.id]=Date.now();hidSave();buzz(10);const el=cardEl(p),bs=fin.querySelector(`.mkbs[data-sid="${CSS.escape(p.id)}"]`);
 if(state.f==='all')dropCard(p);else if(el){LIST=LIST.filter(x=>x.id!==p.id);el.style.height=el.offsetHeight+'px';el.classList.add('rdgo');if(bs){bs.style.height=bs.offsetHeight+'px';bs.classList.add('rdgo')}requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('rdgo2');bs&&bs.classList.add('rdgo2');setTimeout(()=>{if(el.isConnected){visIO.unobserve(el);nearIO.unobserve(el);farIO.unobserve(el);vis.delete(el);el.remove()}bs&&bs.isConnected&&bs.remove()},460)}))}
 toast('Hidden. It stays in History.',()=>{delete hid[p.id];hidSave();render(true)})}
msh.addEventListener('click',e=>{const p=mshP;if(e.target===msh){mshClose();return}
 const lb=e.target.closest('[data-mlv]');if(lb&&p){const l=lb.dataset.mlv,was=lvOf(p);if(l==was)return;lvSet(p,l);buzz(6);
  lb.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.mlv==l;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
  const paint=()=>{if(p.hook)return;const el=cardEl(p),pl=el&&el.querySelector('.pl');if(pl)pl.innerHTML=hl(sents(bOf(p))[0]||'')};paint();
  toast(`This card reads ${LVN[l].toLowerCase()} now`,()=>{lvSet(p,was);paint()});return}
 const b=e.target.closest('[data-mo]');if(!b)return;const k=b.dataset.mo;if(k=='close'||!p){mshClose();return}
 mshClose();
 if(k=='open'){const el=cardEl(p);if(el)vtFrom=el;open(p);setTimeout(()=>{vtFrom=null})}
 else if(k=='hide')hidePost(p);
 else if(k=='share')share(p);
 else if(k=='copy'){const txt=String(p.t||'').replace(/\*/g,'')+'\n\n'+(p.lines?p.lines.join('\n'):unmk(bOf(p)));
  const ok=()=>toast('Copied'),no=()=>toast('Couldn’t copy on this device');try{navigator.clipboard.writeText(txt).then(ok,no)}catch(x){no()}}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!msh.hidden){e.stopImmediatePropagation();mshClose()}},true);
/* the ⋯ on a card: caught before the card's own tap, so it never opens the story */
dev.addEventListener('click',e=>{const b=e.target.closest('.pmo');if(!b)return;e.stopPropagation();e.preventDefault();const c=b.closest('[data-id]'),p=c&&byId(c.dataset.id);mshOpen(p,b)},true);
/* a right-click on a card (mouse only: a finger's long-press is the peek) */
fin.addEventListener('contextmenu',e=>{const c=e.target.closest('.post');if(!c||e.target.closest('a,input,textarea')||lastPT!='mouse')return;e.preventDefault();mshOpen(byId(c.dataset.id),c.querySelector('.pmo'))});
/* More in the long-press peek */
{const _h=hidePeek;hidePeek=function(act){const card=peek._card;_h(act=='more'?null:act);if(act=='more'&&card)setTimeout(()=>mshOpen(byId(card.dataset.id),card.querySelector('.pmo')),120)}
 const _s=showPeek;showPeek=function(card){_s(card);const a=peek.querySelector('.pka');if(a&&!a.querySelector('[data-pk="more"]'))a.insertAdjacentHTML('beforeend',`<button class="pkm2" data-pk="more" aria-label="More options">${ic('dots')}</button>`)}}

/* hidden cards leave every list except History (and Saved, Liked and Notes, where the reader put them on purpose) */
const HIDE_IN=new Set(['all','explore','news','markets','world','lessons','poems']);
{const _c=compose;compose=function(){const r=_c();if(HIDE_IN.has(state.f)){r.list=r.list.filter(p=>!hid[p.id]);r.seenL=r.seenL.filter(p=>!hid[p.id])}return r}}
{const _t=tlPool;tlPool=function(){return _t().filter(p=>!hid[p.id]&&!(TZ.d===today()&&p.id===TZ.id))}}

/* ---- a peek on ideas: in a story, the first mention of a connected idea is underlined; a tap shows it, Go deeper opens it ---- */
const ipk=document.createElement('div');ipk.className='ipk';ipk.hidden=true;ipk.setAttribute('role','dialog');ipk.setAttribute('aria-label','Connected idea');document.body.appendChild(ipk);
let ipkAt=null;
function ideaMark(p){if(!p||state.det!==p)return;const I=wItems(p).filter(n=>n.k&&wLabel(n).length>=4);if(!I.length)return;
 const roots=[...dp.querySelectorAll('.dbody .lvt,.dbody .dsec p')].filter(el=>!el.closest('.wan,.wtr,.lk,.ask,.vzb,button'));if(!roots.length)return;
 const done=new Set(dp.querySelectorAll('.dbody .go[data-ik]').length?[...dp.querySelectorAll('.dbody .go[data-ik]')].map(x=>x.dataset.ik):[]);
 for(const n of I){if(done.has(n.k))continue;const lab=wLabel(n).trim(),re=new RegExp('(^|[^\\p{L}\\p{N}])('+lab.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')(?![\\p{L}\\p{N}])','iu');
  let hit=false;for(const root of roots){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentNode.closest('.go,button,a')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let t;
   while((t=w.nextNode())){const m=re.exec(t.nodeValue);if(!m)continue;const at=m.index+m[1].length,mid=t.splitText(at);mid.splitText(m[2].length);
    const s=document.createElement('span');s.className='go';s.dataset.ik=n.k;s.tabIndex=0;s.setAttribute('role','button');s.setAttribute('aria-label',`About ${lab}`);mid.parentNode.replaceChild(s,mid);s.appendChild(mid);hit=true;break}
   if(hit)break}
  if(hit)done.add(n.k)}}
function ipkShow(s){const k=s.dataset.ik,n=wNode(k);if(!n){wGo(k,s);return}const q=n.id&&(byId(n.id)||(KN&&KN.get(n.id)));const t=wTop(n);
 const line=q?(q.hook||sents(bOf(q))[0]||''):'';
 ipk.style.cssText=vars(t);
 ipk.innerHTML=`<div class="ipm"><span class="av">${ic(t.ic)}</span><small>${esc(t.n)} · ${esc(wWhen(n))}</small></div><b>${esc(String(n.t||'').replace(/\*/g,''))}</b>${line?`<p>${hl(line)}</p>`:''}<button class="ipg" type="button">Go deeper<span aria-hidden="true">›</span></button>`;
 ipk.hidden=false;ipkAt=s;s.classList.add('on');buzz(6);
 const r=s.getBoundingClientRect(),W=Math.min(340,innerWidth-24),h=ipk.offsetHeight,x=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2)),below=r.bottom+10+h<innerHeight-12;
 ipk.style.width=W+'px';ipk.style.left=x+'px';ipk.style.top=(below?r.bottom+10:Math.max(12,r.top-10-h))+'px';
 requestAnimationFrame(()=>ipk.classList.add('on'))}
function ipkHide(){if(ipk.hidden)return;ipk.classList.remove('on');if(ipkAt)ipkAt.classList.remove('on');ipkAt=null;setTimeout(()=>{if(!ipk.classList.contains('on')){ipk.hidden=true;ipk.innerHTML=''}},180)}
dp.addEventListener('click',e=>{const s=e.target.closest('.go[data-ik]');if(!s)return;e.stopPropagation();e.preventDefault();if(ipkAt===s){ipkHide();return}ipkHide();ipkShow(s)},true);
dp.addEventListener('keydown',e=>{const s=e.target.closest&&e.target.closest('.go[data-ik]');if(s&&(e.key=='Enter'||e.key==' ')){e.preventDefault();ipkHide();ipkShow(s)}});
ipk.addEventListener('click',e=>{if(!e.target.closest('.ipg'))return;const s=ipkAt;ipkHide();if(s)wGo(s.dataset.ik,s)});
document.addEventListener('pointerdown',e=>{if(!ipk.hidden&&!e.target.closest('.ipk,.go[data-ik],mark.ky-gl'))ipkHide()},{passive:true,capture:true});
dp.addEventListener('scroll',ipkHide,{passive:true,capture:true});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!ipk.hidden){e.stopImmediatePropagation();ipkHide()}},true);
/* marked after the page has slid in, so opening a story does no extra work in its moving frames */
{const _o=open;open=function(p,how){ipkHide();_o(p,how);if(p)setTimeout(()=>idle(()=>ideaMark(p)),520)}}
{const _c=closeP;closeP=function(s){ipkHide();_c(s)}}
/* a new reading level redraws the text, so the marks go back on */
dp.addEventListener('click',e=>{if(e.target.closest('.lvb button[data-lvl]')&&state.det){const p=state.det;setTimeout(()=>idle(()=>ideaMark(p)),60)}});

/* ---- Remember this? helper kept for N3 (daily recall replaces delayed feed injection) ---- */
const dayStart=()=>{const d=new Date();d.setHours(0,0,0,0);return +d};
function rDay(d){if(!/^\d{4}-\d\d-\d\d$/.test(d||'')||d===state.data.date)return '';const x=new Date(d+'T12:00:00'),age=(Date.now()-x)/864e5;
 return x.toLocaleDateString('en-IN',age<6.5?{weekday:'long'}:{day:'numeric',month:'short'})}
function recallPick(){return null}
function recallPut(){}

/* ---- the end of today's For you: a good place to stop, one line to carry, and tomorrow's question ---- */
let TZ=ls.get('dr_tease',{});
function teasePick(){const td=today();if(TZ.d===td){const q=TL.c.find(x=>x.id===TZ.id);return q&&unread(q)?q:null}
 if(TL.st!==2)return null;const on=new Set(LIST.map(x=>x.id)),c=shuf(TL.c.filter(x=>x.ask&&unread(x)&&!hid[x.id]&&!on.has(x.id)&&x.id!==TZ.id))[0];if(!c)return null;
 TZ={id:c.id,d:td,c:JSON.parse(JSON.stringify(c,(k,v)=>k.startsWith('_')&&k!='_tl'?undefined:v))};ls.set('dr_tease',TZ);return c}
function teaseB(){const q=teasePick();if(!q)return '';return `<div class="tze"><small>${ic('compass')}Tomorrow</small><p>${esc(q.ask.q)}</p><span>The answer will be first in For you tomorrow.</span></div>`}
function carryB(list){const t0=dayStart(),line=p=>p&&(p.take||p.why);let r=null,at=0;
 /* the line from the last card read today; else from the first of today's news */
 for(const [id,ts] of Object.entries(rd))if(ts>=t0&&ts>at){const p=byId(id);if(line(p)){r=p;at=ts}}
 if(!r)r=[...list,...LIST].find(p=>p._k=='news'&&line(p));if(!r)return '';
 return `<div class="cry"><small>One line to carry</small><p>${hl(r.take||r.why)}</p></div>`}
function eodCheckB(){const t0=dayStart(),m=known(),seenI=new Set(),cand=[];
 for(const [id,ts] of Object.entries(rd)){if(+ts<t0||seenI.has(id))continue;seenI.add(id);const p=m.get(id)||byId(id);if(p&&typeof qDataOf=='function'&&qDataOf(p))cand.push(prep(p))}
 if(!cand.length||typeof guessHTML!='function')return '';
 cand.sort((a,b)=>hsh(daySeed()+'|eod|'+a.id)-hsh(daySeed()+'|eod|'+b.id));
 return `<div class="eodc"><small>End-of-day check</small>${cand.slice(0,3).map(p=>guessHTML(p,{cls:'qcard mkq eodq',nm:p.idea?cap1(p.idea):(p.sh||'')})).join('')}</div>`}
{const _cu=caughtUp;caughtUp=function(list,sub){const h=_cu(list,sub).replace('<b>You’re all caught up</b>','<b>A good place to stop</b>').replace(`<span>${esc(sub)}</span></div>`,()=>`<span class="cun">That’s everything new today. What follows is optional.</span>${eodCheckB()}${carryB(list)}<div class="tzh">${teaseB()}</div><span>${esc(sub)}</span></div>`);return h}}
function refreshEod(){const cup=fin.querySelector('.cup');if(!cup||typeof eodCheckB!='function')return;const old=cup.querySelector('.eodc'),h=eodCheckB();if(!h){old&&old.remove();return}if(old)old.outerHTML=h;else{const cry=cup.querySelector('.cry');if(cry)cry.insertAdjacentHTML('beforebegin',h);else cup.insertAdjacentHTML('beforeend',h)}}
/* R5: fill tomorrow's question only when the tail is empty and below the screen (never shifts visible cards) */
{const _t=tlTail;tlTail=function(){_t();const h=fin.querySelector('.cup .tzh');if(h&&!h.firstChild&&h.getBoundingClientRect().top>innerHeight){const b=teaseB();if(b)h.innerHTML=b}}}
/* the question asked yesterday (or earlier) comes first in For you while it is unread */
{const _c=compose;compose=function(){const r=_c();if(state.f==='all'&&TZ.id&&TZ.d&&TZ.d<today()&&!hid[TZ.id]&&!rd[TZ.id]){
  let q=(KN&&KN.get(TZ.id))||TL.c.find(x=>x.id===TZ.id);if(!q&&TZ.c){q=TZ.c;q._tl=1}
  if(q&&!r.list.some(x=>x.id===q.id)){const pq=prep(q),ti=r.list.findIndex(x=>x._tl&&!CY.has(x.id));
   if(ti>=0)r.list[ti]=pq;else{const ni=r.list.filter(x=>!CY.has(x.id)).length;if(ni>=10-(typeof TODAY_WOW!='undefined'&&TODAY_WOW?1:0)-(typeof TODAY_MEME!='undefined'&&TODAY_MEME?1:0)){const li=r.list.findLastIndex?r.list.findLastIndex(x=>!CY.has(x.id)):ni-1;if(li>=0)r.list[li]=pq;else r.list.unshift(pq)}else r.list.unshift(pq)}}}return r}}

/* ---- calmer after 10 pm: no markets and no grim news in For you until 5 am, a warmer screen; one tap shows everything ---- */
if(SET.calm==null){SET.calm=true;setSave()}
let calmOff=false;
const isLate=()=>{const h=new Date().getHours();return h>=22||h<5};
const calmOn=()=>SET.calm&&isLate();
function calmTint(){document.documentElement.classList.toggle('late',calmOn())}
{const _c=compose;compose=function(){const r=_c();if(state.f!=='all'||!calmOn()||calmOff)return r;const out=p=>p._k=='markets'||/\bar-grim\b/.test(areaOf(p));
  const n=r.list.filter(out).length;if(!n)return r;r.list=r.list.filter(p=>!out(p));r.seenL=r.seenL.filter(p=>!out(p));
  r.head=`<div class="calm" role="note"><span>${ic('moon')}</span><p>It’s late, so For you is calmer: ${n} market and hard-news ${n==1?'post waits':'posts wait'} for the morning.</p><button class="cmb" type="button">Show everything tonight</button></div>`+r.head;return r}}
dev.addEventListener('click',e=>{if(!e.target.closest('.cmb'))return;e.stopPropagation();calmOff=true;buzz(6);render(true)},true);
{const _s=setRows;setRows=function(){return _s().replace(/<\/div>$/,`<button class="setr" data-set="calm" role="switch" aria-checked="${!!SET.calm}"><span><b>Calmer after 10 pm</b><small>Until 5 am, For you leaves out markets and hard news, and the screen turns a little warmer.</small></span><i class="tg2${SET.calm?' on':''}"><i></i></i></button></div>`)}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-set="calm"]');if(!b)return;setTimeout(()=>{calmTint();toast(SET.calm?'Calmer after 10 pm is on':'Calmer after 10 pm is off')})},true);
/* the hour is checked again whenever the app comes back */
{let was=isLate();document.addEventListener('visibilitychange',()=>{if(document.hidden)return;const l=isLate();calmTint();if(l!==was){was=l;if(!l)calmOff=false;if(state.f==='all'&&!state.det)render(true)}})}
calmTint();
