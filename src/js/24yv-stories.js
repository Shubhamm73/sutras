/* ---------- N1 Morning stories (stl) and N2 One thing to understand today (one) ---------- */
const MS={list:[],i:0,seen:{},drag:null};
function msLoad(){const raw=ls.get('dr_mseen',{}),td=(state.data&&state.data.date)||today();return raw&&typeof raw=='object'&&Array.isArray(raw[td])?new Set(raw[td]):new Set()}
function msMark(id){const td=(state.data&&state.data.date)||today(),raw=ls.get('dr_mseen',{}),o=raw&&typeof raw=='object'?raw:{};const S=new Set(Array.isArray(o[td])?o[td]:[]);S.add(id);const keep={[td]:[...S]};ls.set('dr_mseen',keep);const el=fin.querySelector(`.mstb[data-ms="${CSS.escape(id)}"]`);if(el)el.classList.add('seen')}
function msTrim(t,maxW){const s=unmk(String(t||'')).replace(/\s+/g,' ').trim();const W=s.split(/\s+/).filter(Boolean);if(W.length<=maxW)return s;return W.slice(0,maxW).join(' ').replace(/[,;:]+$/,'')+'…'}
function msFrames(){const Lx=lists(),out=typeof pickTodayOutline=='function'?pickTodayOutline(Lx):[];const m=known();
 const cards=out.filter(r=>r.kind==='card').map(r=>m.get(r.id)).filter(Boolean).slice(0,10);
 return cards.map(p=>({id:p.id,p,label:String(p.sh||p.idea||p.t||'').replace(/\*/g,'').slice(0,18),line:p.stl||msTrim(p.hook||sents(bOf(p))[0]||p.t||'',12)}))}
function msStripHTML(){const F=msFrames();MS.list=F;if(!F.length)return '';const seenS=msLoad();
 return `<div class="mstor" role="region" aria-label="Morning stories">${F.map((f,i)=>{const t=TOP[f.p._k]||TOP.news,ph=f.p.ph&&typeof okU=='function'&&okU(f.p.ph.u);
  return `<button type="button" class="mstb${seenS.has(f.id)?' seen':''}" data-ms="${esc(f.id)}" data-msi="${i}" style="${vars(t)}" aria-label="${esc(f.label)}: ${esc(f.line)}"><span class="msth">${ph?`<img src="${esc(f.p.ph.u)}" alt="" loading="lazy" decoding="async">`:`<i class="mstic">${ic(t.ic||'bulb')}</i>`}</span><small>${esc(f.label)}</small></button>`}).join('')}</div>`}
function oneCardHTML(){const o=state.data&&state.data.one;if(!o||!o.t||!o.b)return '';
 const q=byKey[o.from]||null;
 const fig=(()=>{try{return typeof artT=='function'?artT({s:'line',k:'lesson',see:o.see||o.t,v:o.v||{},sh:o.t,subj:'Today’s idea',id:'one:'+(state.data.date||''),cap:o.t},o.t):''}catch(e){return ''}})();
 return `<section class="onec" aria-label="One thing to understand today"><div class="onehd">${aic('spark')}<span>One thing to understand today</span></div><h3>${esc(o.t)}</h3>${fig?`<div class="onefig">${fig}</div>`:''}<p>${hl(o.b)}</p>${q?`<button type="button" class="onego" data-hopen="${esc(q.id)}">Read the story ›</button>`:''}</section>`}

const mstov=document.createElement('div');mstov.className='mstov';mstov.hidden=true;mstov.setAttribute('role','dialog');mstov.setAttribute('aria-modal','true');mstov.setAttribute('aria-label','Morning stories');document.body.appendChild(mstov);
function mstRender(i){const F=MS.list;if(!F.length)return;i=Math.max(0,Math.min(F.length-1,i));MS.i=i;const f=F[i],p=f.p,t=TOP[p._k]||TOP.news;msMark(f.id);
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
 mstov.hidden=true;mstov.innerHTML='';if(typeof ovOn!='undefined'&&ovOn==='mstor'){ovOn=null;if(typeof ovNext=='function')ovNext()}}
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
