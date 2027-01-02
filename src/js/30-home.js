/* ---------- Home: the first post, told in full, then the next. Nothing else on the page ---------- */
const home=$('#home');let DAY=null,LIST=[],PEND=null;
const paras=t=>t.map(x=>`<p>${esc(x)}</p>`).join('');
const big=t=>t.length<=80?' b':'';
const lineCls=t=>t.length<=64?' b':'';
const verseHTML=v=>v?`<div class="verse${/[\u0900-\u097f]/.test(v.lines[0])?' dv':''}" lang="${/[\u0900-\u097f]/.test(v.lines[0])?'hi':'en'}">${v.lines.map(l=>`<span>${esc(l)}</span>`).join('')}</div>${v.by?`<p class="by">${esc(v.own?'After '+v.by:v.by)}</p>`:''}`:'';
const doHTML=p=>p.do?`<p class="do"><svg viewBox="0 0 26 16" aria-hidden="true"><path d="M1 9C6 9 9 15 13 12S13 2 10 4s1 9 6 8 6-4 9-4"/></svg><span>${esc(p.do)}</span></p>`:'';
const actsHTML=p=>`<div class="acts"><button class="kb${kept(p.id)?' on':''}" data-keep aria-pressed="${kept(p.id)}">${ic('keep')}<span>${kept(p.id)?'Kept':'Keep'}</span></button><button data-send>${ic('send')}<span>Send</span></button></div>`;
function postEl(p){learnPosts([p]);if(p.L)return lessonEl(p);const a=el('post s-'+p.sub+' m-'+p.mood+(p.verse?' vs':''),null,'article'),f=faceOf(p),o=faceScene(p);a.dataset.id=p.id;a._f=f;COL(a,o);a._p=p;a._o=o;
 const g=f||p;a.innerHTML=`<h2 class="top${big(g.top)}">${esc(g.top)}</h2><div class="stage"><div class="box"></div></div><div class="words">${f?heardLine:sinceHTML(p)}${f?'':verseHTML(p.verse)}<i class="mk"></i><div class="turn">${paras(g.turn)}</div>${g.line?`<p class="line${lineCls(g.line)}">${esc(g.line)}</p>`:''}${f?'':doHTML(p)}${looseHTML(p)}${actsHTML(p)}</div>`;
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
const vis=new IntersectionObserver(E=>{for(const e of E)e.isIntersecting?LIVE.add(e.target):LIVE.delete(e.target);step()},{rootMargin:'20% 0px 20% 0px'});
function watch(a){a._hold=p=>turned(a,p>0?Math.min(1,p):-LEAD);/* a check can hold a picture anywhere in its turn; 0 is shut */a._at=open=>open?openY(a):goTop(a);/* where the briefing stands with it */near.observe(a);vis.observe(a);if(a._p){eye.observe(a);const f=$('.acts',a);if(f&&!a._p.L)foot.observe(f)}}
/* the turn follows the scroll and never runs ahead of the eye. Where the post stands says how far its picture should have turned; the picture
   goes there evenly, and takes at least TFULL for the whole of it. A slow finger turns it by hand; a quick swipe sees it turn at its own
   pace, where it used to be over in a few frames. The heights are those of the small viewport (svh), so an address bar that comes or goes
   changes nothing. Only the post on the screen costs anything, and only while it moves */
const WIDE=()=>document.documentElement.classList.contains('wide'),TFULL=640,TLAG=70;
const clamp1=x=>x<0?0:x>1?1:x,mkOf=a=>a._mk||(a._mk=$('.mk',a)),stOf=a=>a._st||(a._st=$('.stage',a));
/* a turn runs from -LEAD to 1. In the lead, before anything in the picture moves, the thread lets go of the thing it outlines; so wherever the
   page stops, by a finger or while the briefing moves it, no outline is ever beside its picture */
const LEAD=.16;let gapV=0;const gapOf=a=>{if(a._gv!==gapV){a._gv=gapV;a._g=parseFloat(getComputedStyle(mkOf(a)).marginTop)||0}return a._g};
/* where the turn begins (y0) and ends (y1). A post that stands with its first words at the top of the screen is always shut: the briefing
   rests there, for as long as it reads them */
const spanOf=(a,sv,w,m)=>{const sh=stOf(a).offsetHeight,y1=w?sv*.28:sh+22;return[Math.max(y1+40,Math.min(w?sv*.57:sh+gapOf(a)+50,m-a.getBoundingClientRect().top-5)),y1]};
const goalOf=(a,sv,w)=>{const y=mkOf(a).getBoundingClientRect().top,[y0,y1]=spanOf(a,sv,w,y);return clamp1((y0-y)/(y0-y1))*(1+LEAD)-LEAD};
/* a scene is taken away when its post is far off, and made again on the way back: the new one opens as far as the old one was, at once */
const bxOf=a=>{const b=$('.box',a);b._in=()=>{const v=a._v;if(v!=null){a._v=undefined;turned(a,v)}};return b};
const turned=(a,q)=>{if(a._v===q)return;const p=Math.max(0,q),same=a._v!=null&&a._p1===p,b=a._bx||(a._bx=bxOf(a)),T=a._th;
 /* the outline while the picture is shut; the plain thread while it turns; beside the words alone once it is open. Beside an open page the straight thread is in the gutter all along, under a cover */
 if(T){/* a scene that stands in for a photo is not what the thread was laid round: the plain thread then */const k=b._alt?0:clamp1(-q/LEAD),o=T.o?k:0;if(T.o)T.o.style.opacity=k.toFixed(3);if(T.c)T.c.style.opacity=k.toFixed(3);if(T.v)T.v.style.opacity=Math.min(1-o,1-clamp1((p-.74)/.26)).toFixed(3)}
 a._v=q;if(same)return;a._p1=p;/* a scene that has just come in reads --p; after that its movements are set by hand, which costs a third of styling it again */
 const st=b.firstElementChild;if(st&&st===a._an0)for(const n of a._an)n.currentTime=(p-a._p0)*1000;else{b.style.setProperty('--p',p.toFixed(4));if(st){a._an0=st;a._p0=+p.toFixed(4);a._an=st.getAnimations({subtree:true}).filter(n=>n.animationName)}}};
const turnRun=set=>{let q=0,last=0;const f=t=>{q=0;const dt=Math.min(40,last?t-last:8),sv=THR.svh(),w=WIDE(),J=[];last=t;let more=false;
  for(const a of set){if(!mkOf(a)||!stOf(a))continue;const g=goalOf(a,sv,w),r=stOf(a).getBoundingClientRect(),seen=r.bottom>0&&r.top<innerHeight,v=a._v;let p=g;
   if(RM.matches)p=g>.5?1:-LEAD;else if(seen&&v!=null&&Math.abs(g-v)>.0006){const d=(g-v)*(1-Math.exp(-dt/TLAG)),m=dt/TFULL;p=v+(d>m?m:d<-m?-m:d);more=true}
   J.push([a,p])}
  for(const[a,p]of J)turned(a,p);if(more)go();else last=0};
 const go=()=>{if(!q)q=requestAnimationFrame(f)};return go};
const step=turnRun(LIVE);
addEventListener('scroll',step,{passive:true});addEventListener('resize',()=>{gapV++;step()},{passive:true});
RM.addEventListener&&RM.addEventListener('change',()=>location.reload());
/* ---- the page of the day ---- */
const greet=d=>`<p class="day">${wday(d)}, ${dlong(d)}</p><div class="mean"><span class="su" lang="sa">सूत्र<i></i></span><p>${DAY&&DAY.path&&!SENT&&LIST.some(p=>p.L)?`Today’s thread: <b>${esc(DAY.path.name)}</b>.`:'Every ordinary thing has a loose end.'} <span class="nb">Pull it.</span></p></div>${headHTML(d)}`;
function retPick(){/* a line kept weeks ago comes back once, in the middle of a day: after two weeks, then two months, then half a year */
 const t=today(),r=ST.ret;if(r._d==t)return r._id&&ST.saved[r._id]?r._id:null;const W=[14,60,180],c=Object.entries(ST.saved).filter(([id,s])=>isObj(s)&&(s.line||s.take)&&(s._at||s._sv)&&!LIST.some(p=>p.id==id)).map(([id,s])=>{const n=(r[id]||0),age=(Date.now()-(s._at||s._sv))/864e5;return[id,n<3&&age>=W[n]?age-W[n]:-1]}).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]);
 const id=c.length?c[0][0]:null;r._d=t;r._id=id;if(id)r[id]=(r[id]||0)+1;saveST('ret');return id}
const ago=t=>{const n=Math.round((Date.now()-t)/864e5);return n<1?'today':n==1?'yesterday':n<14?n+' days ago':n<60?Math.round(n/7)+' weeks ago':n<340?Math.round(n/30)+' months ago':'a year ago'};
function retEl(id){const s=ST.saved[id],e=el('ret',`<p class="since">You kept this ${ago(s._at||s._sv)}.</p><button class="line b" data-openid="${esc(id)}" data-d="${esc(s.d||'')}">${esc(s.line||String(s.take||'').replace(/\*/g,''))}</button>`,'section');COL(e,sceneOf({sub:kindOf(s.sub||'book'),top:s.top||s.t||'',turn:[],mood:s.mood||'calm',key:id,scene:s.scene}));return e}
const NUMW=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function endEl(S){const n=LIST.length,t=DAY&&DAY.tomorrow,e=el('post end',`<h2 class="top b">${S?S.top:t?esc(t):'That’s all for today.'}</h2><div class="stage"><div class="box"></div></div><div class="words"><i class="mk"></i><div class="turn"><p>${S?S.say:n>7&&NUMW[n]?'That was all '+NUMW[n]+'.':'That was the last one.'} ${S?'':t?'See you in the morning.':'New ones come in the morning.'}</p></div><div class="kn"></div><div class="acts"><button data-older>${ic('next')}<span>${S?S.door:'Older posts'}</span></button>${MORE.worlds?`<button data-look>${ic('look')}<span>All of Sutras</span></button>`:''}</div></div>`,'section');e._o={how:'opens',a:'window',b:'sun',light:'moon',light2:'dawn',place:'night',seed:7};COL(e,e._o);$('.box',e)._p={sub:'people',top:'tomorrow'};watch(e);return e}
function paint(){for(const o of[near,eye,foot,vis])o.disconnect();LIVE.clear();CUR=null;const f=document.createDocumentFragment();
 if(!LIST.length){f.append(el('none',`<p class="day">Sutras</p><h2 class="top b">Today’s posts are on their way.</h2><p>Check your connection, then try again.</p><div class="acts"><button data-again><span>Try again</span></button></div>`,'section'));home.replaceChildren(f);return}
 f.append(el('hd',greet(DAY?DAY.show||DAY.date:today())));
 if(SENT){const a=postEl(SENT);a.classList.add('sent');f.append(a)}
 const bk=!SENT&&LIST.length>7?backPick():null,rid=!SENT&&LIST.length>7&&!bk?retPick():null;
 LIST.forEach((p,i)=>{const a=postEl(p);a._i=i;if(i&&!p.L&&LIST[i-1].L)f.append(el('ret brk',`<p class="by">Left open for the next thread</p><p class="lk">${esc(askEnd(LIST[i-1].L.ask))}</p><h2 class="sk">And from today</h2>`,'section'));f.append(a);if(rid&&(DAY.path?i==DAY.path.n:i==5))f.append(retEl(rid))});f.append(DAY&&DAY.path&&!SENT?endEl(pathEnd()):endEl());home.replaceChildren(f);DAWN.veil($('article.post',home));headWide();step();THR.lay();if(!SENT)wayPut();links().then(()=>{looseLate();if(!SENT&&LIST.length>7)backPut()})}
const onPost=i=>{if(i>=2)tally('r3');if(i>=5)tally('r6');if(i>=8)tally('r9')};
let SENT=null;
/* where an opened post stands: its scene right at the top, so no end of the thread shows above it, and the turn just under it */
const openY=a=>{const m=$('.mk',a),s=$('.stage',a);return scrollY+m.getBoundingClientRect().top-(WIDE()?THR.svh()*.27:s.offsetHeight)};
const goTop=a=>scrollY+a.getBoundingClientRect().top-(a._i===0?200:0);
let glideT=0;/* a slow, even glide (the browser's own smooth scroll is too quick for the turn); a touch ends it. The time counts from its own first frame: counted from the call, a late frame gave a time before the start, and the page shot the other way */
function glide(y,ms=1100){cancelAnimationFrame(glideT);y=Math.max(0,y);if(RM.matches){scrollTo(0,y);return}const y0=scrollY,d=y-y0;let t0=0;if(Math.abs(d)>innerHeight*3){scrollTo(0,y);return}const f=t=>{if(!t0)t0=t;const k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;scrollTo(0,y0+d*e);if(k<1)glideT=requestAnimationFrame(f)};glideT=requestAnimationFrame(f)}
for(const e of['touchstart','wheel','keydown'])addEventListener(e,()=>cancelAnimationFrame(glideT),{passive:true});
