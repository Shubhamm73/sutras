/* ---------- N1 Morning stories (stl) and N2 One thing to understand today (one) ---------- */
const MS={list:[],i:0,seen:{},drag:null};
function msLoad(){const raw=ls.get('dr_mseen',{}),td=(state.data&&state.data.date)||today();return raw&&typeof raw=='object'&&Array.isArray(raw[td])?new Set(raw[td]):new Set()}
function msMark(id){const td=(state.data&&state.data.date)||today(),raw=ls.get('dr_mseen',{}),o=raw&&typeof raw=='object'?raw:{};const S=new Set(Array.isArray(o[td])?o[td]:[]);S.add(id);const keep={[td]:[...S]};ls.set('dr_mseen',keep);const el=fin.querySelector(`.mstb[data-ms="${CSS.escape(id)}"]`);if(el){el.classList.add('seen');el.setAttribute('aria-label',el.getAttribute('aria-label').replace(/ \(new\)$/,''))}MS.moved=true}
/* seen = watched in Morning stories or read; fresh ones sit on the left, seen ones at the right end (his ask, 21 Dec) */
function msSeenSet(){const S=msLoad();try{for(const k in rd)if(rd[k])S.add(k)}catch(e){}return S}
function msSort(F){const S=msSeenSet();return [...F.filter(f=>!S.has(f.id)),...F.filter(f=>S.has(f.id))]}
/* every story gets a picture: its own photo, else a fitting icon on its topic's colour (never a plain empty circle) */
const MSIC={micro:'coin',money:'coin',fin:'coin',macro:'bank',game:'target',psych:'spiral',pers:'chat',ethics:'scale',math:'sigma',stat:'bars',cs:'code',ai:'chip',ml:'tree',philo:'key',veda:'book',wis:'bulb',hist:'hourglass',how:'gauge',big:'planet',story:'book',nature:'leaf',words:'chat',power:'bolt',bio:'leaf',phys:'atom',chem:'atom',envs:'cloud',mnat:'leaf',anim:'tree',grit:'shield'};
function msIcOf(p){const g=grpOf(p),a=p.art||{},words=[p.t,p.sh,a.cap,a.tag,a.l].filter(Boolean).join(' ');let k='';
 if(g=='lessons')k=MSIC[p.tp]||LSUBJ[p.tp];else if(g=='poems')k='heart';
 else{try{k=lKey(words,g!='markets')}catch(e){}if(!k)k=g=='markets'?'bars':'globe'}
 return LIC[k]?k:'bulb'}
const msIcSVG=k=>`<i class="mstic" data-ic="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LIC[k]||LIC.bulb}</svg></i>`;
function msTrim(t,maxW){const s=unmk(String(t||'')).replace(/\s+/g,' ').trim();const W=s.split(/\s+/).filter(Boolean);if(W.length<=maxW)return s;return W.slice(0,maxW).join(' ').replace(/[,;:]+$/,'')+'…'}
function msFrames(){const Lx=lists(),out=typeof pickTodayOutline=='function'?pickTodayOutline(Lx):[];const m=known();
 const cards=out.filter(r=>r.kind==='card').map(r=>m.get(r.id)).filter(Boolean).slice(0,10);
 return cards.map(p=>({id:p.id,p,label:String(p.sh||p.idea||p.t||'').replace(/\*/g,'').slice(0,18),line:p.stl||msTrim(p.hook||sents(bOf(p))[0]||p.t||'',12)}))}
function msStripHTML(){const F=msSort(msFrames());MS.list=F;MS.moved=false;if(!F.length)return '';const seenS=msSeenSet();
 return `<div class="mstor" role="region" aria-label="Morning stories">${F.map((f,i)=>{const t=TOP[grpOf(f.p)]||TOP.news,ph=f.p.ph&&typeof okU=='function'&&okU(f.p.ph.u),sn=seenS.has(f.id);
  return `<button type="button" class="mstb${sn?' seen':''}" data-ms="${esc(f.id)}" data-msi="${i}" style="${vars(t)}" aria-label="${esc(f.label)}: ${esc(f.line)}${sn?'':' (new)'}"><span class="msth">${ph?`<img src="${esc(f.p.ph.u)}" alt="" loading="lazy" decoding="async" data-ic="${msIcOf(f.p)}">`:msIcSVG(msIcOf(f.p))}</span><small>${esc(f.label)}</small></button>`}).join('')}</div>`}
/* a photo that fails to load turns into the story's icon, so a circle is never left empty */
document.addEventListener('error',e=>{const im=e.target;if(!(im instanceof HTMLImageElement)||!im.closest('.msth'))return;const k=im.dataset.ic||'bulb';im.insertAdjacentHTML('afterend',msIcSVG(k));im.remove()},true);
/* after the stories close, seen ones slide to the right end and fresh ones close up on the left (FLIP, transform only) */
function msReorder(){const row=fin.querySelector('.mstor');if(!row||!MS.list.length)return;MS.moved=false;
 const F=msSort(MS.list);if(F.every((f,i)=>f===MS.list[i]))return;MS.list=F;
 const B=new Map([...row.querySelectorAll('.mstb[data-ms]')].map(b=>[b.dataset.ms,b]));
 const calm=document.documentElement.classList.contains('cm')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const first=new Map();if(!calm)B.forEach((b,id)=>first.set(id,b.getBoundingClientRect().left));
 F.forEach((f,i)=>{const b=B.get(f.id);if(!b)return;b.dataset.msi=i;row.appendChild(b)});
 row.scrollLeft=0;if(calm)return;
 const moves=[];B.forEach((b,id)=>{const dx=first.get(id)-b.getBoundingClientRect().left;if(Math.abs(dx)>0.5){b.style.transition='none';b.style.transform=`translate3d(${dx.toFixed(1)}px,0,0)`;moves.push(b)}});
 if(!moves.length)return;row.offsetWidth;
 requestAnimationFrame(()=>moves.forEach(b=>{b.style.transition='transform .34s cubic-bezier(.2,.8,.2,1)';b.style.transform='';b.addEventListener('transitionend',function t(){b.style.transition='';b.removeEventListener('transitionend',t)})}))}
function oneCardHTML(){const o=state.data&&state.data.one;if(!o||!o.t||!o.b)return '';
 const q=byKey[o.from]||null;
 /* the drawing: the edition's own, else the chart of the story it explains, else its see line beside the topic's sign, so it
    shows the idea and never only its title */
 const okV=v=>!!v&&(/^(steps|quad|bars|hbars|dbars|donut|stat|gauge)$/.test(v.k||'')||(v.k=='split'&&Array.isArray(v.rows)&&v.rows.length>0)),
  ov=okV(o.v)?o.v:okV(q&&q.v)?q.v:{};
 const fig=(()=>{try{return typeof artT=='function'?artT({s:'line',k:'lesson',see:o.see||o.t,v:ov,tl:!ov.k,sh:o.t,subj:'Today’s idea',id:'one:'+(state.data.date||''),cap:o.t},o.t):''}catch(e){return ''}})();
 return `<section class="onec" aria-label="One thing to understand today"><div class="onehd">${aic('spark')}<span>One thing to understand today</span></div><h3>${esc(o.t)}</h3>${fig?`<div class="onefig">${fig}</div>`:''}<p>${hl(o.b)}</p>${q?`<button type="button" class="onego" data-hopen="${esc(q.id)}">Read the story ›</button>`:''}</section>`}

const mstov=document.createElement('div');mstov.className='mstov';mstov.hidden=true;mstov.setAttribute('role','dialog');mstov.setAttribute('aria-modal','true');mstov.setAttribute('aria-label','Morning stories');document.body.appendChild(mstov);
function mstRender(i){const F=MS.list;if(!F.length)return;i=Math.max(0,Math.min(F.length-1,i));MS.i=i;const f=F[i],p=f.p,t=TOP[grpOf(p)]||TOP.news;msMark(f.id);
 const art=(()=>{if(p.ph&&typeof okU=='function'&&okU(p.ph.u))return `<figure class="mstph"><img src="${esc(p.ph.u)}" alt="${esc(p.ph.alt||f.label)}" decoding="async"></figure>`;try{return mainArt(p)}catch(e){return ''}})();
 mstov.style.cssText=vars(t);
 mstov.innerHTML=`<div class="mstbars" aria-hidden="true">${F.map((_,k)=>`<i class="${k<i?'done':k===i?'cur':''}"><b></b></i>`).join('')}</div>
 <div class="msthd"><span class="av">${ic(t.ic||'bulb')}</span><b>${esc(f.label)}</b><span class="mstct">${i+1} / ${F.length}</span><button type="button" class="mstx" aria-label="Close morning stories">${ic('xx')}</button></div>
 <div class="mstfr"><div class="mstpic">${art}</div><p class="mstln">${esc(f.line)}</p><button type="button" class="mstm" data-mgo="${esc(f.id)}">Read more ›</button></div>
 <div class="mstzones"><button type="button" class="mstz prev" aria-label="Previous story"></button><button type="button" class="mstz next" aria-label="Next story"></button></div>`}
function mstOpen(idx){if(!MS.list.length)MS.list=msFrames();if(!MS.list.length)return;
 mstRender(idx|0);mstov.hidden=false;document.documentElement.classList.add('lock');
 mstov.classList.add('on');if(typeof ovPush=='function')ovPush('mstor');buzz(6)}
function mstClose(){if(mstov.hidden)return;mstov.classList.remove('on');if(!state.det&&!(typeof SX!='undefined'&&SX.open))document.documentElement.classList.remove('lock');
 mstov.hidden=true;mstov.innerHTML='';if(MS.moved)requestAnimationFrame(msReorder);if(typeof ovOn!='undefined'&&ovOn==='mstor'){ovOn=null;if(typeof ovNext=='function')ovNext()}}
if(typeof OVX!='undefined')OVX.push({k:'mstor',on:()=>!mstov.hidden&&mstov.classList.contains('on'),close:mstClose});
dev.addEventListener('click',e=>{const b=e.target.closest('.mstb[data-msi]');if(!b)return;e.stopPropagation();e.preventDefault();mstOpen(+b.dataset.msi|0)},true);
mstov.addEventListener('click',e=>{e.stopPropagation();
 if(e.target.closest('.mstx')){mstClose();return}
 const go=e.target.closest('[data-mgo]');if(go){const id=go.dataset.mgo,p=byId(id)||KN.get(id);mstClose();if(p)setTimeout(()=>open(p),20);return}
 if(e.target.closest('.mstz.prev')){mstRender(MS.i-1);return}
 if(e.target.closest('.mstz.next')){if(MS.i+1<MS.list.length)mstRender(MS.i+1);else mstClose();return}});
(()=>{let sx=0,sy=0,dx=0,on=false;
 mstov.addEventListener('touchstart',e=>{if(e.touches.length>1)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;dx=0;on=false},{passive:true});
 mstov.addEventListener('touchmove',e=>{const t=e.touches[0],mx=t.clientX-sx,my=t.clientY-sy;if(!on){if(Math.abs(my)>14&&Math.abs(my)>Math.abs(mx))return;if(Math.abs(mx)<10)return;on=true}dx=mx;const fr=mstov.querySelector('.mstfr');if(fr)fr.style.transform=`translate3d(${dx.toFixed(1)}px,0,0)`},{passive:true});
 mstov.addEventListener('touchend',()=>{if(!on)return;on=false;const fr=mstov.querySelector('.mstfr');if(fr)fr.style.transform='';if(dx<-55){if(MS.i+1<MS.list.length)mstRender(MS.i+1);else mstClose()}else if(dx>55)mstRender(MS.i-1)},{passive:true})})();
addEventListener('keydown',e=>{if(mstov.hidden)return;if(e.key==='Escape'){e.stopImmediatePropagation();mstClose()}else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();if(MS.i+1<MS.list.length)mstRender(MS.i+1);else mstClose()}else if(e.key==='ArrowLeft'){e.preventDefault();mstRender(MS.i-1)}},true);

/* inject Morning stories strip + One thing to understand today at top of For you */
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||typeof r.head!='string')return r;
 const add=msStripHTML()+oneCardHTML();if(!add)return r;
 if(/<section class="lcard[\s\S]*?<\/section>/.test(r.head))r.head=r.head.replace(/<section class="lcard[\s\S]*?<\/section>/,m=>m+add);
 else r.head=add+r.head;
 return r}}
