/* ---------- Home: the first post, told in full, then the next. Nothing else on the page ---------- */
const home=$('#home');let DAY=null,LIST=[],PEND=null;
const paras=t=>t.map(x=>`<p>${esc(x)}</p>`).join('');
const big=t=>t.length<=80?' b':'';
const lineCls=t=>t.length<=64?' b':'';
const verseHTML=v=>v?`<div class="verse${/[\u0900-\u097f]/.test(v.lines[0])?' dv':''}" lang="${/[\u0900-\u097f]/.test(v.lines[0])?'hi':'en'}">${v.lines.map(l=>`<span>${esc(l)}</span>`).join('')}</div>${v.by?`<p class="by">${esc(v.own?'After '+v.by:v.by)}</p>`:''}`:'';
const doHTML=p=>p.do?`<p class="do"><svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 9C6 9 9 15 13 12S13 2 10 4s1 9 6 8 6-4 9-4"/></svg><span>${esc(p.do)}</span></p>`:'';
const actsHTML=p=>`<div class="acts"><button class="kb${kept(p.id)?' on':''}" data-keep aria-pressed="${kept(p.id)}">${ic('keep')}<span>${kept(p.id)?'Kept':'Keep'}</span></button><button data-send>${ic('send')}<span>Send</span></button></div>`;
function postEl(p){learnPosts([p]);const a=el('post s-'+p.sub+' m-'+p.mood+(p.verse?' vs':''),null,'article'),o=sceneOf(p);a.dataset.id=p.id;COL(a,o);a._p=p;a._o=o;
 a.innerHTML=`<h2 class="top${big(p.top)}">${esc(p.top)}</h2><div class="stage"><div class="box"></div></div><div class="words">${p.news&&followed(p.after)?`<p class="since">${esc(p.news)}</p>`:''}${verseHTML(p.verse)}<i class="mk"></i><div class="turn">${paras(p.turn)}</div>${p.line?`<p class="line${lineCls(p.line)}">${esc(p.line)}</p>`:''}${doHTML(p)}${actsHTML(p)}</div>`;
 $('.box',a)._p=p;watch(a);return a}
/* ---- what is near is drawn, what is far gives its pictures back ---- */
const near=new IntersectionObserver(E=>{for(const e of E){const b=e.target.querySelector('.box');if(!b)continue;if(e.isIntersecting)fill(b,e.target._o);else empty(b)}},{rootMargin:'110% 0px 150% 0px'});
/* the post under the reader's eye: a thin line across the middle of the screen */
let CUR=null,curT=0;const time=new Map();
const leave=()=>{if(!CUR)return;const p=CUR._p,t=(time.get(p.id)||0)+(performance.now()-curT);time.set(p.id,t);const r=CUR.getBoundingClientRect();if(t<1500&&r.bottom<innerHeight*.6&&!p._sk){p._sk=1;act3.skip(p)}CUR=null};
const eye=new IntersectionObserver(E=>{for(const e of E)if(!e.isIntersecting&&e.target===CUR)leave();for(const e of E)if(e.isIntersecting&&e.target!==CUR){leave();CUR=e.target;curT=performance.now();const p=CUR._p;setTimeout(()=>{if(CUR&&CUR._p===p)markSeen(p.id)},900);if(CUR._i!=null)onPost(CUR._i)}},{rootMargin:'-54% 0px -45% 0px'});
/* reaching Keep and Send after time enough to have read it */
const foot=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){const a=e.target.closest('.post');if(!a)continue;const p=a._p,t=(time.get(p.id)||0)+(CUR===a?performance.now()-curT:0),need=Math.min(9000,1800+p.turn.join(' ').length*14);if(t>=need)markRead(p);else setTimeout(()=>{if(a.isConnected&&CUR===a)markRead(p)},need-t)}},{threshold:.9});
document.addEventListener('visibilitychange',()=>{if(!CUR)return;if(document.hidden){const p=CUR._p;time.set(p.id,(time.get(p.id)||0)+(performance.now()-curT))}curT=performance.now()});
const LIVE=new Set();
const vis=new IntersectionObserver(E=>{for(const e of E)e.isIntersecting?LIVE.add(e.target):LIVE.delete(e.target);if(!SDA||RM.matches)step()},{rootMargin:'20% 0px 20% 0px'});
function watch(a){near.observe(a);vis.observe(a);if(a._p){eye.observe(a);const f=$('.acts',a);if(f)foot.observe(f)}}
/* browsers without scroll-tied styles: the same keyframes, stepped from where the post stands. With reduced motion: open or shut, nothing between */
const WIDE=()=>document.documentElement.classList.contains('wide');let stT=0;const step=()=>{if(stT)return;stT=requestAnimationFrame(()=>{stT=0;const H=innerHeight,W=[];for(const a of LIVE){const m=$('.mk',a),s=$('.stage',a);if(!m||!s)continue;const y=m.getBoundingClientRect().top,sh=s.offsetHeight,w=WIDE(),y0=w?H*.53:sh+H*.11+84,y1=w?H*.28:sh+22;let p=(y0-y)/Math.max(60,y0-y1);p=p<0?0:p>1?1:p;if(RM.matches)p=p>.5?1:0;W.push([s,p])}for(const[s,p]of W)if(s._v!==p){s._v=p;s.style.setProperty('--p',p.toFixed(3));const t=$('.tS',s);if(t)t.style.setProperty('--v',Math.min(1,Math.max(0,(p-.05)/.55)).toFixed(3))}})};
if(!SDA||RM.matches){addEventListener('scroll',step,{passive:true});addEventListener('resize',step,{passive:true})}
RM.addEventListener&&RM.addEventListener('change',()=>location.reload());
/* ---- the page of the day ---- */
const greet=d=>`<p class="day">${wday(d)}, ${dlong(d)}</p><div class="mean"><span class="su" lang="sa">सूत्र<i></i></span><p>Every ordinary thing has a loose end. <span class="nb">Pull it.</span></p></div>`;
function retPick(){/* a line kept weeks ago comes back once, in the middle of a day: after two weeks, then two months, then half a year */
 const t=today(),r=ST.ret;if(r._d==t)return r._id&&ST.saved[r._id]?r._id:null;const W=[14,60,180],c=Object.entries(ST.saved).filter(([id,s])=>isObj(s)&&(s.line||s.take)&&(s._at||s._sv)&&!LIST.some(p=>p.id==id)).map(([id,s])=>{const n=(r[id]||0),age=(Date.now()-(s._at||s._sv))/864e5;return[id,n<3&&age>=W[n]?age-W[n]:-1]}).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]);
 const id=c.length?c[0][0]:null;r._d=t;r._id=id;if(id)r[id]=(r[id]||0)+1;saveST('ret');return id}
const ago=t=>{const n=Math.round((Date.now()-t)/864e5);return n<1?'today':n==1?'yesterday':n<14?n+' days ago':n<60?Math.round(n/7)+' weeks ago':n<340?Math.round(n/30)+' months ago':'a year ago'};
function retEl(id){const s=ST.saved[id],e=el('ret',`<p class="since">You kept this ${ago(s._at||s._sv)}.</p><button class="line b" data-openid="${esc(id)}" data-d="${esc(s.d||'')}">${esc(s.line||String(s.take||'').replace(/\*/g,''))}</button>`,'section');COL(e,sceneOf({sub:kindOf(s.sub||'book'),top:s.top||s.t||'',turn:[],mood:s.mood||'calm',key:id,scene:s.scene}));return e}
const NUMW=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function endEl(S){const n=LIST.length,t=DAY&&DAY.tomorrow,e=el('post end',`<h2 class="top b">${S?S.top:t?esc(t):'That’s all for today.'}</h2><div class="stage"><div class="box"></div></div><div class="words"><i class="mk"></i><div class="turn"><p>${S?S.say:n>7&&NUMW[n]?'That was all '+NUMW[n]+'.':'That was the last one.'} ${S?'':t?'See you in the morning.':'New ones come in the morning.'}</p></div><div class="kn"></div><div class="acts"><button data-older>${ic('next')}<span>${S?S.door:'Older posts'}</span></button></div></div>`,'section');e._o={how:'opens',a:'window',b:'sun',light:'moon',light2:'dawn',place:'night',seed:7};COL(e,e._o);$('.box',e)._p={sub:'people',top:'tomorrow'};watch(e);return e}
function paint(){for(const o of[near,eye,foot,vis])o.disconnect();LIVE.clear();CUR=null;const f=document.createDocumentFragment();
 if(!LIST.length){f.append(el('none',`<p class="day">Sutras</p><h2 class="top b">Today’s posts are on their way.</h2><p>Check your connection, then try again.</p><div class="acts"><button data-again><span>Try again</span></button></div>`,'section'));home.replaceChildren(f);return}
 f.append(el('hd',greet(DAY?DAY.show||DAY.date:today())));
 if(SENT){const a=postEl(SENT);a.classList.add('sent');f.append(a)}
 const rid=!SENT&&LIST.length>7?retPick():null;
 LIST.forEach((p,i)=>{const a=postEl(p);a._i=i;f.append(a);if(i==5&&rid)f.append(retEl(rid))});f.append(endEl());home.replaceChildren(f);DAWN.veil($('article.post',home));if(!SDA||RM.matches)step();THR.lay()}
const onPost=i=>{if(i>=2)tally('r3');if(i>=5)tally('r6');if(i>=8)tally('r9')};
let SENT=null;
/* where an opened post stands: its scene at the top, the turn just under it */
const openY=a=>{const m=$('.mk',a),s=$('.stage',a);return scrollY+m.getBoundingClientRect().top-(WIDE()?innerHeight*.27:s.offsetHeight+18)};
const goTop=a=>scrollY+a.getBoundingClientRect().top-(a._i===0?200:0);
let glideT=0;/* a slow, even glide (the browser's own smooth scroll is too quick for the turn); a touch ends it */
function glide(y,ms=1100){cancelAnimationFrame(glideT);y=Math.max(0,y);if(RM.matches){scrollTo(0,y);return}const y0=scrollY,d=y-y0,t0=performance.now();if(Math.abs(d)>innerHeight*3){scrollTo(0,y);return}const f=t=>{const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,y0+d*e);if(k<1)glideT=requestAnimationFrame(f)};glideT=requestAnimationFrame(f)}
for(const e of['touchstart','wheel','keydown'])addEventListener(e,()=>cancelAnimationFrame(glideT),{passive:true});
