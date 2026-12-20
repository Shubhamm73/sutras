/* ---------- timeless cards (DATA-SPEC 3.2): short, sourced cards that never go out of date ----------
   Each morning's file brings a few (its `timeless` list); lib/timeless.json holds the starter library. Today's mix into
   For you with everything else. After "You're all caught up", For you keeps going with timeless cards you haven't read,
   a few at a time as you near the end, never two of the same topic in a row. The Lessons tab "Timeless" lists them too. */
const TL={c:[],st:0,pr:null};
function tlLoad(){if(TL.st===2)return Promise.resolve();if(TL.pr)return TL.pr;TL.st=1;TL.pr=fetch('lib/timeless.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{
  const A=j&&Array.isArray(j.cards)?j.cards:[];TL.c=lessonIcons(A.map(san).filter(p=>p.key&&p.tp&&TLT.includes(p.tp)&&p.b).map(p=>({...p,q:undefined,_tl:1,id:'t:'+p.key})));TL.st=2;
  if(state.f=='all'&&!state.det&&fin.querySelector('.cup')){const t=fin.querySelector('.tlt');if(!t||(!t.querySelector('.tlx')&&t.getBoundingClientRect().top>innerHeight))tlTail()}
  else if(state.f=='lessons'&&(state.lt|0)==TLTAB)render(true)}).catch(()=>{TL.st=0;TL.pr=null});return TL.pr}
{const _k=known;known=function(){const m=_k();for(const p of TL.c)if(!m.has(p.id))m.set(p.id,p);return m}}
const TLTAB=LTABS.findIndex(t=>t[0]=='Timeless');
/* never two of the same topic in a row: take the next card whose topic differs from the last one, else the next card */
function tlSpread(a){const r=[],q=[...a];while(q.length){const l=r.length?r[r.length-1].tp:'';let i=q.findIndex(p=>p.tp!==l);if(i<0)i=0;r.push(q.splice(i,1)[0])}return r}
/* the Timeless tab: today's first, then unread from earlier days and the library, then the rest; at most 40 at once */
{const _c=compose;compose=function(){const r=_c();if(state.f=='lessons'&&(state.lt|0)==TLTAB){const td=r.list.filter(p=>p.d===state.data.date),
  rest=r.list.filter(p=>!td.includes(p));r.list=[...td,...tlSpread(shuf(rest.filter(p=>unread(p)&&fresh(p)))),...rest.filter(p=>!unread(p)||!fresh(p))].slice(0,40)}return r}}
/* For you, after the end of today's: the endless tail */
let tlQ=[],tlIO=null;
function tlPool(){const on=new Set(LIST.map(p=>p.id)),all=[...(KN||known()).values()].filter(p=>p._tl&&!on.has(p.id)&&unread(p)).map(prep);
 const old=all.filter(p=>p.d&&p.d!==state.data.date);/* earlier days' timeless cards come before the library's */
 return [...tlSpread(shuf(old.filter(fresh))),...tlSpread(shuf(all.filter(p=>!p.d&&fresh(p)))),...tlSpread(shuf(all.filter(p=>!fresh(p))))]}
function tlTail(){if(state.f!='all')return;const old=fin.querySelector('.tlt');if(old)old.remove();if(tlIO){tlIO.disconnect();tlIO=null}
 tlQ=tlPool();if(!tlQ.length){if(TL.st==2&&TL.c.length)fin.insertAdjacentHTML('beforeend',`<div class="tlt">${divider('You’ve read every timeless card','New ones arrive every morning.')}</div>`);return}
 fin.insertAdjacentHTML('beforeend',`<div class="tlt">${divider('Keep going: timeless cards','Ideas, true stories and how things work. Stop whenever you like.')}<div class="tlx"></div><i class="tls" aria-hidden="true"></i></div>`);
 const s=fin.querySelector('.tls');tlIO=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))idle(tlMore)},{rootMargin:'0px 0px 1400px 0px'});tlIO.observe(s)}
function tlMore(){const box=fin.querySelector('.tlx');if(!box||!tlQ.length||state.f!='all')return;const n=tlQ.splice(0,8);
 const t=document.createElement('template');t.innerHTML=n.map(post).join('');const els=[...t.content.querySelectorAll('.post')];box.appendChild(t.content);
 LIST.push(...n);state.posts.push(...n);els.forEach(el=>{visIO.observe(el);nearIO.observe(el);farIO.observe(el)});smil(box,0);
 if(!tlQ.length){const s=fin.querySelector('.tls');if(s)s.remove();if(tlIO){tlIO.disconnect();tlIO=null}box.insertAdjacentHTML('afterend',divider('That’s every timeless card for now','New ones arrive every morning.'))}}
{const _r=render;render=function(keep){_r(keep);if(state.f=='all'){if(TL.st==2)tlTail()}else if(tlIO){tlIO.disconnect();tlIO=null}}}
/* an "ask" card: a question first, and the answer when you tap Show me */
function askB(p,full){if(!p||!p.ask)return '';return `<div class="ask${full?' full':''}"><p class="aq">${esc(p.ask.q)}</p><button class="showme" type="button">${ic('eye')}<span>Show me</span></button><p class="aa" hidden>${hl(p.ask.a)}</p></div>`}
dev.addEventListener('click',e=>{const b=e.target.closest('.showme');if(!b)return;e.stopPropagation();e.preventDefault();const a=b.parentNode.querySelector('.aa');if(!a)return;a.hidden=false;b.remove();buzz(6)},true);
