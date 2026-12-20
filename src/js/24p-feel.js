
/* ---------- the feel pass (15 Dec night): haptics, sound, press, springs, gestures, peek, undo, pull to refresh, offline,
   ranking, story mode, the ambient tint, fresh markers, remembered place and the daily ritual ---------- */
const SPRING=(()=>{const v=getComputedStyle(document.documentElement).getPropertyValue('--spring').trim();return v&&(!/^linear/.test(v)||CSS.supports('transition-timing-function',v))?v:'cubic-bezier(.34,1.4,.5,1)'})();
const SMOOTH='cubic-bezier(.32,.72,0,1)';
/* settings kept on this device: light mode (off: pure black) and soft sounds (off). The old time-of-day tint is retired: off is pure black. */
const SET=Object.assign({lt:false,snd:false},ls.get('dr_set',{}));SET.amb=false;const setSave=()=>ls.set('dr_set',SET);
/* haptics: a short tap where the phone allows it (Chrome on Android); Safari has no vibration and this does nothing there */
function buzz(p){try{if(navigator.vibrate&&!document.hidden)navigator.vibrate(p||8)}catch(e){}}
/* sound: a barely audible click, off unless turned on. On iPhone the "ambient" audio session follows the silent switch. */
let actx=null;
function clk(kind){if(!SET.snd)return;try{if(navigator.audioSession&&navigator.audioSession.type!=='ambient')navigator.audioSession.type='ambient'}catch(e){}
 try{if(!actx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;actx=new C()}if(actx.state==='suspended')actx.resume();const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();
  o.type='sine';o.frequency.setValueAtTime(kind=='up'?1320:kind=='down'?660:980,t);o.frequency.exponentialRampToValueAtTime(kind=='up'?1760:kind=='down'?520:760,t+.05);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.035,t+.006);g.gain.exponentialRampToValueAtTime(0.0001,t+.07);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.08)}catch(e){}}

/* ---- toast with Undo ---- */
{const tEl=$('.toast');tEl.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('.tu');if(b&&tEl._u){const u=tEl._u;tEl._u=null;tEl.classList.remove('show');u()}})}
/* like and save: haptic, click, and a toast to undo */
{const _sv=toggleSave,_lv=toggleLike;
 toggleSave=function(p,b,quiet){_sv(p,b);const on=!!saved[p.id];buzz(on?[6,40,10]:6);clk(on?'up':'down');affNote(p,on?3:-2);
  if(quiet){$('.toast').classList.remove('show');return}toast(on?'Added to Saved':'Removed from Saved',()=>toggleSave(p,b,true))};
 toggleLike=function(p,b,quiet){_lv(p,b);const on=!!liked[p.id];buzz(on?[6,40,10]:6);clk(on?'up':'down');affNote(p,on?2:-1.5);
  if(quiet){$('.toast').classList.remove('show');return}toast(on?'Liked':'Like removed',()=>toggleLike(p,b,true))}}
/* switching a list: a light tap, and the tab you're on takes you back to the top */
{const _f=setF;setF=function(f,lib){if(f!==state.f||lib){buzz(8)}return _f(f,lib)}}

/* ---- instant press: the thing under the finger answers in the same frame, before anything loads ---- */
const PRESS='button,.wch,.xt,.post,.lk,.brief li,[role="button"],.sxr-row,.sxtr,.sxsg,.mk,.lsn,.achips button,.htabs button,.lcard';
let prsEl=null,prsX=0,prsY=0;
function cancelPress(){if(prsEl){prsEl.classList.remove('prs');prsEl=null}}
document.addEventListener('pointerdown',e=>{if(e.button>0)return;const el=e.target.closest(PRESS);if(!el||el.disabled)return;cancelPress();prsEl=el;prsX=e.clientX;prsY=e.clientY;el.classList.add('prs')},{passive:true,capture:true});
document.addEventListener('pointermove',e=>{if(prsEl&&(Math.abs(e.clientX-prsX)>8||Math.abs(e.clientY-prsY)>8))cancelPress()},{passive:true,capture:true});
['pointerup','pointercancel','dragstart'].forEach(k=>document.addEventListener(k,()=>{const el=prsEl;prsEl=null;if(el)requestAnimationFrame(()=>el.classList.remove('prs'))},{passive:true,capture:true}));
addEventListener('scroll',cancelPress,{passive:true,capture:true});

/* ---- a card's picture grows into the story page, and shrinks back to its card on close ----
   View Transitions where the browser has them (Chrome, Edge, Safari 18), a moving copy of the picture elsewhere */
/* the story page gets a Story mode button in its top bar (wrapped first, so it is in place inside a view transition too) */
{const _o=open;open=function(p,how){_o(p,how);const h=dp.querySelector('.dhd');if(h&&!h.querySelector('.cgo')){const b=document.createElement('button');b.className='cgo';b.setAttribute('aria-label','Story mode');b.innerHTML=`${aic('play')}<span>Story mode</span>`;const tn=h.querySelector('.tone');h.insertBefore(b,tn)}}}
let vtFrom=null;
/* a real photo grows into the story's photo the same way as a drawn picture (audit, 19 Dec) */
const vtFig=el=>el&&el.querySelector(':scope figure.phf,:scope figure.md:not([data-r])');
const heroOf=()=>dp.querySelector('.dtop figure.phf,.dtop figure.md');
const onScreen=el=>{if(!el||!el.isConnected)return false;const r=el.getBoundingClientRect();return r.bottom>40&&r.top<innerHeight-40&&r.width>0};
/* ---- the post's picture grows into the story, and shrinks back into the post on close ----
   An earlier version used a View Transition: the browser photographed the whole page first, which froze phones for
   100-190 ms. This one photographs nothing, and moves only with transform and opacity, which the graphics chip does by
   itself: a still copy of the post's picture flies to its place on the story page. Behind it the story's black page
   fades in fast, and its words fade in only once the picture is nearly there, so text never shows through text.
   It runs only when both pictures are on screen; otherwise the story slides in as before. */
const GROW=360;let GR=null;
function growClone(f,r){const c=f.cloneNode(true);c.classList.add('growc');c.removeAttribute('data-a');
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;z-index:40;pointer-events:none;transform-origin:0 0;will-change:transform,opacity`;
 c.querySelectorAll('svg').forEach(s=>{try{s.pauseAnimations()}catch(e){}});document.body.appendChild(c);return c}
/* the first grow would otherwise pay for its code and layers on the tap: rehearse it once, unseen, while the app is idle */
/* the picture grows into the story on tablet and laptop. On phone-sized screens it stays off: in the phone test slowed 6x the
   story starts to move about as soon either way (about 100 to 140 ms), but with the grow the longest frame of the open was about
   117 to 133 ms against 67 to 100 ms without, a small hitch. ?perf=grow turns it on to test, ?perf=nogrow turns it off */
const growOK=()=>!RM.matches&&!PERF.has('nogrow')&&(Math.min(innerWidth,screen.width||innerWidth)>=700||PERF.has('grow'));
setTimeout(()=>idle(()=>{try{if(!growOK()||state.det)return;const f=vtFig(fin.querySelector('.post'));if(!f)return;
 const c=growClone(f,f.getBoundingClientRect());c.style.opacity='0';c.style.visibility='hidden';
 const m=c.animate([{transform:'none'},{transform:'translate(1px,1px) scale(1.01)'}],{duration:16});growKF(f.getBoundingClientRect(),f.getBoundingClientRect());
 m.onfinish=m.oncancel=()=>c.remove();setTimeout(()=>c.remove(),400)}catch(e){}}),2500);
/* the story page back to its ordinary slide, without a slide being seen */
function ungrow(){if(!dp.classList.contains('grow'))return;const t=dp.style.transition;dp.style.transition='none';dp.classList.remove('grow');getComputedStyle(dp).transform;dp.style.transition=t}
const growStop=a=>{(a||[]).forEach(x=>{try{x.onfinish=null;x.cancel()}catch(e){}})};
function growEnd(){if(!GR)return;const g=GR;GR=null;clearTimeout(g.t);clearTimeout(g.u);if(g.h)g.h.style.visibility='';growStop(g.an);if(g.c)g.c.remove();if(g.f)g.f.style.visibility='';ungrow()}
/* from rectangle a to rectangle b: the picture keeps its own shape (no stretching) and fades into the real one at the end */
const growKF=(a,b)=>{const sx=b.width/a.width,sy=b.height/a.height,same=Math.abs(sx/sy-1)<.04,s=same?null:sx,
 to=same?`translate(${(b.left-a.left).toFixed(1)}px,${(b.top-a.top).toFixed(1)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`
  :`translate(${(b.left-a.left).toFixed(1)}px,${(b.top+b.height/2-a.top-a.height*s/2).toFixed(1)}px) scale(${s.toFixed(4)})`;return {to,same}};
const onView=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>0&&r.top>=-r.height*.25&&r.bottom<=innerHeight+r.height*.25};
{const _o=open;
 /* The tap's own frame does only what a plain open does (draw the story page) and starts the black page fading in with
    its words held back. The picture's copy is made and measured one frame later, so the tap answers as fast as it would
    with no grow at all; on that frame the post's picture is still in place under the faint page, so nothing jumps. */
 open=function(p,how){const card=vtFrom;vtFrom=null;const f=card&&vtFig(card);growEnd();
  if(!f||state.det||!growOK()||!onScreen(f)){ungrow();_o(p,how);return}
  const a=f.getBoundingClientRect();dp.classList.add('grow');_o(p,how);dp._card=card;
  const an=[dp.animate([{opacity:0},{opacity:1}],{duration:120,easing:'linear'}),
   ...[...dp.children].map(x=>x.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:GROW,easing:'ease-out'}))];
  const g=GR={c:null,f:null,h:null,an,t:setTimeout(growEnd,GROW+200)};
  requestAnimationFrame(()=>{if(GR!==g||!state.det)return;const h=heroOf();
   if(!onView(h)||!f.isConnected){/* the story's picture is below the fold: slide in as usual */
    growEnd();dp._card=null;dp.animate([{transform:'translateX(102%)'},{transform:'none'}],{duration:RM.matches?1:400,easing:'cubic-bezier(.2,.8,.2,1)'});return}
   const b=h.getBoundingClientRect(),k=growKF(a,b),c=growClone(f,a);f.style.visibility='hidden';h.style.visibility='hidden';
   dp.dataset.g=(+dp.dataset.g||0)+1;
   const m=c.animate([{transform:'none',opacity:1},{transform:k.to,opacity:1,offset:.82},{transform:k.to,opacity:0}],{duration:GROW,easing:SMOOTH,fill:'forwards'});
   an.push(m);Object.assign(g,{c,f,h});clearTimeout(g.t);g.t=setTimeout(growEnd,GROW+120);g.u=setTimeout(()=>{h.style.visibility=''},GROW*.8);m.onfinish=growEnd})}}{const _c=closeP;
 closeP=function(silent){const card=dp._card;dp._card=null;growEnd();const h=state.det&&heroOf(),f=card&&card.isConnected&&vtFig(card);
  if(!state.det||!h||!f||!growOK()||dp.classList.contains('drag')||!onScreen(f)||!onView(h)){_c(silent);return}
  const a=h.getBoundingClientRect(),b=f.getBoundingClientRect();
  const kids=[...dp.children].map(x=>x.animate([{opacity:1},{opacity:0}],{duration:GROW*.3,easing:'ease-in',fill:'forwards'}));
  dp.classList.add('grow');_c(silent);dp.dataset.g=(+dp.dataset.g||0)+1;
  const c=growClone(f,b),k=growKF(b,a);f.style.visibility='hidden';h.style.visibility='hidden';
  const an=[c.animate([{transform:k.to,opacity:k.same?1:0},{transform:k.to,opacity:1,offset:.12},{transform:'none',opacity:1}],{duration:GROW,easing:SMOOTH,fill:'forwards'}),
   dp.animate([{opacity:1},{opacity:1,offset:.2},{opacity:0,offset:.55},{opacity:0}],{duration:GROW,easing:'linear',fill:'forwards'}),...kids];
  GR={c,f,h,an,t:setTimeout(growEnd,GROW+120)};an[0].onfinish=growEnd}}

/* ---- swipe back: drag a story from the left edge; it follows the finger and springs home or away ---- */
(()=>{let s=null;
 document.addEventListener('touchstart',e=>{s=null;if(!state.det||e.touches.length>1||!cine.hidden||lbOpen())return;const t=e.touches[0],dl=dp.getBoundingClientRect().left,rx=t.clientX-dl;if(!(t.clientX<28||(rx>=-24&&rx<=32)))return;s={x:t.clientX,y:t.clientY,on:false,dx:0,v:0,lx:t.clientX,lt:performance.now()}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!s)return;const t=e.touches[0],dx=t.clientX-s.x,dy=t.clientY-s.y;
  if(!s.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){s=null;return}if(dx<8)return;s.on=true;growEnd();dp.classList.add('drag');dp.style.transition='none'}
  const now=performance.now();s.v=(t.clientX-s.lx)/Math.max(1,now-s.lt);s.lx=t.clientX;s.lt=now;s.dx=Math.max(0,dx);dp.style.transform=`translate3d(${s.dx.toFixed(1)}px,0,0)`},{passive:true});
 const end=()=>{if(!s||!s.on){s=null;return}const w=dp.offsetWidth||innerWidth,go=s.dx>w*.33||(s.v>.5&&s.dx>30),d=s.dx;s=null;
  if(go){dp.style.transition=`transform ${RM.matches?1:260}ms cubic-bezier(.2,.7,.3,1)`;dp.style.transform='translate3d(102%,0,0)';buzz(6);setTimeout(()=>{dp.style.transition='none';closeP();requestAnimationFrame(()=>{dp.style.transition='';dp.style.transform='';dp.classList.remove('drag')})},RM.matches?0:250)}
  else{dp.style.transition=`transform ${RM.matches?1:380}ms ${SPRING}`;dp.style.transform='';setTimeout(()=>{dp.style.transition='';dp.classList.remove('drag')},400)}};
 document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true})})();

/* ---- feed gestures: a tap opens the story at once, long-press to peek ---- */
const NOGEST='button,a,input,textarea,select,label,[data-msel],[data-mgo],[data-mall],.vzb,.quiz,.acts,.conn,.unote,.deep,.lplay,figure.md';
let lastTap=null,tapT=0,skipCapture=false,peekOn=false,lpT=0;
function burstHeart(card,x,y){if(RM.matches)return;const r=card.getBoundingClientRect(),h=document.createElement('div');h.className='hburst';h.innerHTML=ic('heartf');h.style.left=Math.max(46,Math.min(r.width-46,x-r.left))+'px';h.style.top=Math.max(48,Math.min(r.height-48,y-r.top))+'px';card.appendChild(h);setTimeout(()=>h.remove(),900)}
let lastPT='mouse';addEventListener('pointerdown',e=>{lastPT=e.pointerType},{passive:true,capture:true});
fin.addEventListener('click',e=>{if(skipCapture)return;const card=e.target.closest('.post');if(card&&e.target.closest('.act.dd,.act.qz,.act.nb')){vtFrom=card;setTimeout(()=>{vtFrom=null});return}if(!card||e.target.closest(NOGEST)||!e.isTrusted)return;if(lastPT=='mouse'&&!(peekOn||e.timeStamp-lpT<500)){vtFrom=card;setTimeout(()=>{vtFrom=null});return}
 if(peekOn||e.timeStamp-lpT<500){e.stopPropagation();e.preventDefault();return}
 /* a tap opens the story at once; nothing waits to see whether a second tap follows */
 vtFrom=card;setTimeout(()=>{vtFrom=null})},true);
/* long-press: a peek at the story; let go to close it, or slide onto Open story and let go to open it */
const peek=document.createElement('div');peek.className='peek';peek.hidden=true;peek.setAttribute('role','dialog');peek.setAttribute('aria-label','Story preview');document.body.appendChild(peek);
function showPeek(card){const p=byId(card.dataset.id);if(!p)return;prep(p);const t=TOP[p._k]||TOP.news,f=card.querySelector('figure.md');
 peek.style.cssText=vars(t)+';'+fontVars(p);
 peek.innerHTML=`<div class="pkc"><div class="pkm"><span class="av">${ic(t.ic)}</span><b>${esc(t.n)}</b><span>${esc(whenOf(p))}</span></div>${f?`<div class="pkf">${f.outerHTML}</div>`:''}<h3>${esc(p.t||(p.lines||[])[0]||'')}</h3><p>${hl(p._k=='poems'?(p.lines||[]).join(' · '):(p.hook||p.b||''))}</p><div class="pka"><button class="pko" data-pk="open">${ic('book')}Open story</button><button class="pkl" data-pk="like">${ic('heartf')}${liked[p.id]?'Liked':'Like'}</button><button class="pks" data-pk="save">${ic('mark')}${saved[p.id]?'Saved':'Save'}</button></div><small class="pkh">Let go to close · slide onto a button to choose it</small></div>`;
 peek.hidden=false;peek._card=card;peekOn=true;smil(peek,1);buzz(12);cancelPress();document.documentElement.classList.add('lock');requestAnimationFrame(()=>peek.classList.add('on'))}
function hidePeek(act){if(!peekOn)return;peekOn=false;const card=peek._card,p=card&&byId(card.dataset.id);peek.classList.remove('on');document.documentElement.classList.remove('lock');setTimeout(()=>{if(!peekOn){peek.hidden=true;peek.innerHTML=''}},220);
 if(!p||!act)return;const b=k=>card.querySelector('.act.'+k);
 if(act=='open'){vtFrom=card;open(p)}else if(act=='like'&&b('lv'))toggleLike(p,b('lv'));else if(act=='save'&&b('sv'))toggleSave(p,b('sv'))}
(()=>{let t=0,sx=0,sy=0,card=null,over=null;
 const clear=()=>{clearTimeout(t);t=0;card=null};
 fin.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&e.button!==0)return;if(peekOn)return;const c=e.target.closest('.post');if(!c||e.target.closest(NOGEST))return;card=c;sx=e.clientX;sy=e.clientY;
  t=setTimeout(()=>{t=0;if(!card||scrolling)return;lpT=e.timeStamp+1e9;showPeek(card)},430)},{passive:true});
 fin.addEventListener('pointermove',e=>{if(t&&(Math.abs(e.clientX-sx)>8||Math.abs(e.clientY-sy)>8))clear()},{passive:true});
 /* while the finger is held, the button under it lights up */
 document.addEventListener('pointermove',e=>{if(!peekOn)return;const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest('[data-pk]');if(b!==over){over&&over.classList.remove('hov');over=b;if(b){b.classList.add('hov');buzz(4)}}},{passive:true});
 const up=e=>{clearTimeout(t);t=0;if(peekOn){const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest('[data-pk]');over&&over.classList.remove('hov');over=null;lpT=performance.now();hidePeek(b&&b.dataset.pk)}card=null};
 document.addEventListener('pointerup',up,{passive:true});document.addEventListener('pointercancel',e=>{clear();if(peekOn&&e.pointerType!='touch')hidePeek()},{passive:true});
 /* the browser's own long-press menu would cover the peek */
 fin.addEventListener('contextmenu',e=>{if(e.target.closest('.post')&&!e.target.closest('a,input,textarea'))e.preventDefault()});
 addEventListener('scroll',()=>{if(t)clear()},{passive:true})})();
/* a peek can also be closed with a tap (mouse, or after letting go on a laptop) */
peek.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');hidePeek(b&&b.dataset.pk)});

/* ---- pull to refresh (phone and tablet): pull the top of the list down to fetch today's file in place ---- */
const ptr=document.createElement('div');ptr.className='ptr';ptr.innerHTML='<i></i>';ptr.setAttribute('aria-hidden','true');colEl.appendChild(ptr);
async function refreshNow(){ptr.classList.add('go');clk();const t0=performance.now();let d=null;
 try{const r=await fetch('data/latest.json?t='+Date.now(),{cache:'no-store'});if(r.ok)d=clean(await r.json())}catch(e){}
 await new Promise(r=>setTimeout(r,Math.max(0,520-(performance.now()-t0))));
 if(d&&newer(d)){adopt(d);pending=null;newp.hidden=true;render();rail();buzz([6,40,10]);toast('New posts are in')}
 else if(d){render(true);hdrStats();toast('You’re up to date')}else toast(navigator.onLine===false?'You’re offline. Showing saved stories.':'Couldn’t reach the server. Showing saved stories.');
 ptr.classList.remove('go','arm');ptr.style.transform='';ptr.style.opacity=''}
(()=>{let s=null;const MAX=110,ARM=72;
 document.addEventListener('touchstart',e=>{s=null;if(dev.dataset.v=='lp'||state.det||SX.open||peekOn||PG.scrollTop>0||e.touches.length>1||ptr.classList.contains('go'))return;if(e.target.closest('.sx,.dp,.lbx,.lsh,.isheet,.cine,.peek'))return;s={y:e.touches[0].clientY,x:e.touches[0].clientX,d:0,on:false}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!s)return;const t=e.touches[0],dy=t.clientY-s.y,dx=t.clientX-s.x;if(!s.on){if(dy<10||Math.abs(dx)>dy||PG.scrollTop>0){if(dy<-4||Math.abs(dx)>14)s=null;return}s.on=true;cancelPress()}
  const d=Math.min(MAX,(dy-10)*.5);s.d=d;ptr.style.transform=`translate3d(-50%,${d.toFixed(1)}px,0) rotate(${(d*3.2).toFixed(0)}deg)`;ptr.style.opacity=Math.min(1,d/40).toFixed(2);
  const arm=d>=ARM*.62;if(arm!==ptr.classList.contains('arm')){ptr.classList.toggle('arm',arm);if(arm)buzz(10)}},{passive:true});
 const end=()=>{if(!s)return;const on=s.on&&ptr.classList.contains('arm');s=null;if(on){ptr.style.transform='translate3d(-50%,52px,0)';refreshNow()}else{ptr.classList.remove('arm');ptr.style.transform='';ptr.style.opacity=''}};
 document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true})})();

/* ---- offline: a quiet note, never a broken screen; recent days, fonts and the briefing are saved ahead ---- */
const offEl=document.createElement('div');offEl.className='offl';offEl.setAttribute('role','status');offEl.hidden=true;offEl.innerHTML=`${ic('dl')}<span>Offline · showing saved stories</span>`;colEl.appendChild(offEl);
function offCheck(){const off=navigator.onLine===false;offEl.hidden=!off;dev.classList.toggle('isoff',off)}
addEventListener('online',()=>{offCheck();toast('Back online')});addEventListener('offline',offCheck);offCheck();
/* once the app is idle, ask the offline helper to keep the last week of days and the fonts ready */
function warmOffline(){if(!navigator.serviceWorker||!navigator.serviceWorker.controller||(navigator.connection&&navigator.connection.saveData))return;
 const days=[state.data.date,...state.index.map(x=>x.date)].filter(Boolean).sort().reverse().slice(0,8);
 navigator.serviceWorker.controller.postMessage({warm:['data/latest.json','data/index.json',...days.map(d=>'data/day-'+d+'.json')]});
 try{if(LX&&LX.j)audioURL(LX.j.date,true)}catch(e){}}
setTimeout(()=>idle(warmOffline),9000);

/* ---- smart personal ranking, on this device only ----
   Each story belongs to one or two topics (Oil, Rates, India...). Time spent reading, opening, liking and saving give a topic
   a little weight (it fades over about two weeks). For you keeps the day's top stories first and lets the rest move a few places. */
let AFF=ls.get('dr_aff',{});const affK=new Map();
function affOf(p){if(!p)return [];if(affK.has(p.id))return affK.get(p.id);const tx=sxN([p.t,p.sh,p.b].filter(Boolean).join(' ')),out=[];
 for(const g of SG){if(g.slice(1).some(t=>{const R=sxRe(t,false);return R.test(tx)}))out.push(g[0]);if(out.length>1)break}affK.set(p.id,out);return out}
function affNote(p,w){const ks=affOf(p);if(!ks.length)return;const now=Date.now();for(const k of ks){const a=AFF[k]||{s:0,t:now};const age=(now-a.t)/864e5;a.s=Math.max(-6,Math.min(30,a.s*Math.pow(.95,age)+w));a.t=now;AFF[k]=a}
 clearTimeout(affNote.t);affNote.t=setTimeout(()=>ls.set('dr_aff',AFF),800)}
const affScore=p=>{const now=Date.now();return affOf(p).reduce((m,k)=>{const a=AFF[k];return a?m+a.s*Math.pow(.95,(now-a.t)/864e5):m},0)};
function affSort(a){if(a.length<4)return a;const keep=a.slice(0,2),rest=a.slice(2).map((p,i)=>[p,i-Math.max(-2,Math.min(3,affScore(p)/4))]);return [...keep,...rest.sort((x,y)=>x[1]-y[1]).map(x=>x[0])]}
{const _lv=logView;logView=function(p,ms,fx){_lv(p,ms,fx);if(p&&ms>4000)affNote(p,Math.min(2,ms/20000))}}
{const _o=open;open=function(p,how){_o(p,how);if(p)affNote(p,1)}}

/* ---- the ambient tint: the black takes a very faint colour through the day ---- */
const AMB=[[0,[2,3,8]],[5,[3,3,6]],[7,[8,5,3]],[10,[5,4,3]],[13,[4,4,4]],[17,[6,4,3]],[20,[3,3,7]],[24,[2,3,8]]];
function ambNow(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;let i=0;while(i<AMB.length-2&&AMB[i+1][0]<=h)i++;const [h0,a]=AMB[i],[h1,b]=AMB[i+1],k=(h-h0)/(h1-h0);return a.map((x,j)=>Math.round(x+(b[j]-x)*k))}
function amb(){const c=SET.amb?ambNow():[0,0,0],r=document.documentElement.style;r.setProperty('--bk',`rgb(${c.join(',')})`);r.setProperty('--bka',`rgba(${c.join(',')},.85)`);document.documentElement.classList.toggle('amb',!!SET.amb)}
amb();
/* ---- light mode and pure black: the whole app changes together in one soft cross-fade, and the choice stays on this device ---- */
function setTheme(on){const go=()=>{const ss=document.getElementById('ltcss');if(ss)ss.media=on?'all':'not all';document.documentElement.classList.toggle('lt',!!on);const t=$('meta[name="theme-color"]'),b=$('meta[name="apple-mobile-web-app-status-bar-style"]');if(t)t.content=on?'#ffffff':'#000000';if(b)b.content=on?'default':'black-translucent';
  dev.style.cssText=vars(TOP[state.f]||TOP.news)+';--hh:'+(hdr.offsetHeight||56)+'px';const y=PG.scrollTop;render(true);rail();PG.scrollTop=y;
};
 if(document.startViewTransition&&!RM.matches)document.startViewTransition(go);else go()}

/* ---- fresh markers kept quiet (R5: no dots or ticking header times after first draw) ---- */
const KNOWN0=new Set(ls.get('dr_kn',null)||[]),firstVisit=!ls.get('dr_kn',null);
const isNew=p=>!firstVisit&&p&&p.d&&!KNOWN0.has(p.id)&&!seen[p.id];
function knSave(){try{const ids=[...new Set([...KNOWN0,...dayPosts(state.data).map(p=>p.id)])].slice(-600);ls.set('dr_kn',ids)}catch(e){}}
addEventListener('pagehide',knSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)knSave()});
const ago=s=>{const t=Date.parse(s);if(!t)return '';const m=Math.round((Date.now()-t)/6e4);return m<1?'just now':m<60?m+'m ago':m<36*60?Math.round(m/60)+'h ago':Math.round(m/1440)+'d ago'};
function liveTimes(){}
{const _h=hdrStats;hdrStats=function(){_h();ritual()}}
function freshMarks(){}

/* ---- the quiet daily ritual: a small ring in the top bar fills as you read today, built on the days-read count ---- */
function ritual(){const k=$('.hdr .rit')||(()=>{const b=document.createElement('button');b.className='hb rit';b.setAttribute('aria-label','Today’s reading');$('.hdr .sub').insertBefore(b,$('.hdr .sub .hb.sxo'));return b})();
 const n=Math.min(5,act[today()]||0),done=n>=5,c=2*Math.PI*8;k.classList.toggle('done',done);k.setAttribute('aria-label',done?'You’ve read today':'Today’s reading: '+n+' of 5');
 k.innerHTML=`<svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="8" class="rt0"/><circle cx="11" cy="11" r="8" class="rt1" style="stroke-dasharray:${c.toFixed(1)};stroke-dashoffset:${(c*(1-n/5)).toFixed(1)}"/>${done?'<path d="M7.4 11.3l2.4 2.4 4.8-5" class="rtc"/>':''}</svg>`}
dev.addEventListener('click',e=>{if(!e.target.closest('.hb.rit'))return;e.stopPropagation();const n=readDays().size,w=weekDots().filter(x=>x.on).length,r=act[today()]||0;
 const R=runs(),sk=R.cur>=2?` · ${R.cur}-day streak`:'';toast(r>=5?`Read today${sk} · ${w} ${w==1?'day':'days'} this week · ${n} in all`:`${r} of 5 stories today${sk} · ${w} ${w==1?'day':'days'} this week`)},true);

/* ---- story mode: full screen, one part at a time, tap to move on; it follows the spoken briefing where it covers the story ---- */
const cine=document.createElement('div');cine.className='cine';cine.hidden=true;cine.setAttribute('role','dialog');cine.setAttribute('aria-label','Story mode');document.body.appendChild(cine);
const CX={p:null,i:0,n:0,t:0,dur:7000,start:0,paused:false,a:null,seg:null,raf:0};
function cineFrames(p){const F=[];const top=dp.querySelector('.dtop');const hero=top&&top.querySelector('figure.md');
 F.push({h:p.t||(p.lines||[])[0]||'',s:p._k=='poems'?(p.lines||[]).join('\n'):sents(p.b||'').slice(0,2).join(' '),fig:hero?hero.outerHTML:'',k:'Top'});
 dp.querySelectorAll('.dsec').forEach(s=>{const h=s.querySelector('h4'),fg=s.querySelector('figure.md'),tx=[...s.querySelectorAll('p')].map(x=>x.textContent.trim()).filter(Boolean)[0]||'';F.push({h:h?h.textContent.replace(/^\d+/,'').trim():'',s:tx.length>260?tx.slice(0,257)+'…':tx,fig:fg?fg.outerHTML:'',k:''})});
 return F.filter(f=>f.fig||f.s)}
function cineOpen(p){if(!p)return;CX.p=p;const F=cineFrames(p);if(!F.length)return;CX.F=F;CX.n=F.length;CX.i=0;CX.paused=false;const t=TOP[p._k]||TOP.news;
 cine.style.cssText=vars(t)+';'+fontVars(p);
 cine.innerHTML=`<div class="cbars">${F.map(()=>'<i><b></b></i>').join('')}</div><div class="chd"><span class="av">${ic(t.ic)}</span><b>${esc(t.n)}</b><span class="csnd" hidden>${ic('chart')}With the briefing</span><button class="cx" aria-label="Close story mode">${ic('xx')}</button></div><div class="cst"></div><div class="ctap"><button class="cprev" aria-label="Previous part"></button><button class="cnext" aria-label="Next part"></button></div>`;
 cine.hidden=false;document.documentElement.classList.add('lock');requestAnimationFrame(()=>cine.classList.add('on'));buzz(10);
 if(LX&&LX.a&&!LX.a.paused)LX.a.pause();
 const part=LX&&LX.j&&LX.j.parts.find(x=>x.to&&x.to===p.key);CX.seg=null;if(part){CX.seg=part;cineAudio(part)}
 cineShow(0)}
async function cineAudio(part){try{const u=await audioURL(LX.j.date);if(!u||!CX.p||cine.hidden)return;const a=new Audio(u);a.playbackRate=LX.sp||1;CX.a=a;a.currentTime=part.t0;await a.play();cine.querySelector('.csnd').hidden=false;
  /* the parts share the spoken stretch evenly */
  CX.dur=Math.max(3500,(part.t1-part.t0)*1000/(LX.sp||1)/CX.n);CX.start=performance.now()-CX.i*0;cineShow(CX.i)}catch(e){CX.a=null}}
function cineShow(i){if(i<0)i=0;if(i>=CX.n){cineClose();return}CX.i=i;const f=CX.F[i],st=cine.querySelector('.cst');
 st.innerHTML=`<div class="cfr${RM.matches?'':' in'}">${f.fig?`<div class="cfig">${f.fig}</div>`:''}<div class="ctx">${f.k||f.h?`<small>${esc(f.k?'':'Part '+(i+1))}</small>`:''}<h2>${esc(f.h)}</h2>${f.s?`<p>${esc(f.s).replace(/\n/g,'<br>')}</p>`:''}</div></div>`;
 smil(st,1);cine.querySelectorAll('.cbars i').forEach((b,k)=>{b.classList.toggle('done',k<i);b.classList.toggle('cur',k===i);b.firstChild.style.transform=k<i?'scaleX(1)':'scaleX(0)'});
 if(CX.a&&CX.seg){const sp=(CX.seg.t1-CX.seg.t0)/CX.n;try{if(Math.abs(CX.a.currentTime-(CX.seg.t0+sp*i))>1.2)CX.a.currentTime=CX.seg.t0+sp*i}catch(e){}}
 CX.start=performance.now();CX.el=0;cancelAnimationFrame(CX.raf);CX.raf=requestAnimationFrame(cineLoop)}
function cineLoop(now){if(cine.hidden)return;const b=cine.querySelector('.cbars i.cur b');let k;
 if(CX.a&&CX.seg&&!CX.a.paused){const sp=(CX.seg.t1-CX.seg.t0)/CX.n,t=CX.a.currentTime-CX.seg.t0;k=Math.max(0,Math.min(1,(t-sp*CX.i)/sp));if(CX.a.currentTime>=CX.seg.t1-.05){CX.a.pause();k=1}}
 else if(CX.paused){CX.start=now-CX.el;k=CX.el/CX.dur}else{CX.el=now-CX.start;k=CX.el/CX.dur}
 if(b)b.style.transform=`scaleX(${Math.min(1,k).toFixed(4)})`;if(k>=1){cineShow(CX.i+1);return}CX.raf=requestAnimationFrame(cineLoop)}
function cineClose(){if(cine.hidden)return;cancelAnimationFrame(CX.raf);if(CX.a){try{CX.a.pause()}catch(e){}CX.a=null}cine.classList.remove('on');if(!state.det&&!SX.open)document.documentElement.classList.remove('lock');setTimeout(()=>{cine.hidden=true;cine.innerHTML=''},RM.matches?0:260);CX.p=null}
cine.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('.cx')){cineClose();return}if(e.target.closest('.cprev')){buzz(5);cineShow(CX.i-1);return}if(e.target.closest('.cnext')){buzz(5);cineShow(CX.i+1)}});
/* hold to pause, as in story apps; swipe down to close */
(()=>{let y0=0,ht=0;cine.addEventListener('pointerdown',e=>{y0=e.clientY;ht=setTimeout(()=>{CX.paused=true;if(CX.a)CX.a.pause();cine.classList.add('held')},220)});
 cine.addEventListener('pointerup',e=>{clearTimeout(ht);if(CX.paused){CX.paused=false;cine.classList.remove('held');if(CX.a&&CX.seg&&CX.a.currentTime<CX.seg.t1)CX.a.play().catch(()=>{});e.preventDefault();cine._skip=true;setTimeout(()=>cine._skip=false,50)}if(e.clientY-y0>90)cineClose()});
 cine.addEventListener('click',e=>{if(cine._skip){e.stopImmediatePropagation()}},true)})();
addEventListener('keydown',e=>{if(cine.hidden)return;if(e.key=='Escape'){e.stopImmediatePropagation();cineClose()}else if(e.key=='ArrowRight'||e.key==' '){e.preventDefault();cineShow(CX.i+1)}else if(e.key=='ArrowLeft')cineShow(CX.i-1)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!cine.hidden){CX.paused=true;if(CX.a)CX.a.pause()}});
dp.addEventListener('click',e=>{if(e.target.closest('.cgo')){e.stopPropagation();cineOpen(state.det)}},true);

/* ---- the You page: two quiet switches ---- */
function setRows(){const sw=(k,l,s)=>`<button class="setr" data-set="${k}" role="switch" aria-checked="${!!SET[k]}"><span><b>${l}</b><small>${s}</small></span><i class="tg2${SET[k]?' on':''}"><i></i></i></button>`;
 return `<div class="sets">${sw('lt','Light mode','On is a full light theme. Off is pure black.')}${sw('snd','Soft sounds','Barely audible clicks on like, save and refresh.')}</div>`}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;e.stopPropagation();const k=b.dataset.set;SET[k]=!SET[k];setSave();b.setAttribute('aria-checked',SET[k]);b.querySelector('.tg2').classList.toggle('on',SET[k]);buzz(8);if(k=='lt')setTheme(SET.lt);if(k=='snd'&&SET.snd)clk('up')},true);

/* ---- remembered place: the list, the tab, the open story and the spot in the list come back when the app opens again ---- */
/* where the open story is read up to: which part is at the top, and how far into it */
function dsAt(){const b=dp.querySelector('.dbody');if(!b)return null;const t=b.getBoundingClientRect().top,ss=[...b.querySelectorAll('.dsec')];for(let i=0;i<ss.length;i++){const r=ss[i].getBoundingClientRect();if(r.bottom>t+1)return {i,dy:Math.round(r.top-t)}}return null}
function ctxSave(){try{const top=(hdr.getBoundingClientRect().bottom||0)+4;let at=null;if(!state.det)for(const el of fin.querySelectorAll('.post')){const r=el.getBoundingClientRect();if(r.bottom>top){at={id:el.dataset.id,dy:Math.round(r.top-top)};break}}
 const prev=ls.get('dr_ctx',null)||{};ls.set('dr_ctx',{f:state.f,lt:state.lt|0,ltv:3,lib:state.lib||null,yt:state.yt,d:state.data.date,y:state.det?prev.y||0:PG.scrollTop,at:state.det?prev.at||null:at,det:state.det?state.det.id:null,ds:state.det&&dp.querySelector('.dbody')?dp.querySelector('.dbody').scrollTop:0,dsa:state.det?dsAt():null,ts:Date.now()})}catch(e){}}
addEventListener('pagehide',ctxSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)ctxSave()});
let ctxQ=0;addEventListener('scroll',()=>{clearTimeout(ctxQ);ctxQ=setTimeout(ctxSave,700)},{passive:true});
/* called once the first day is on screen: a fresh day starts at the top of For you; the same day picks up where you were */
function ctxRestore(){const c=ls.get('dr_ctx',null);if(!c||c.d!==state.data.date||Date.now()-c.ts>36*3600e3||location.hash)return false;
 if(c.f&&c.f!=='all'&&(TITLE[c.f]||c.f=='archive')){state.f=c.f;state.lt=Math.min(LTABS.length-1,c.ltv==3?c.lt|0:c.ltv==2?((c.lt|0)>=5?(c.lt|0)+2:c.lt|0):c.lt==1?4:0);if(c.lib)state.lib=c.lib;if(c.yt)state.yt=c.yt;$('.hdr h2').textContent=TITLE[c.f]||'For you';dev.style.cssText=vars(TOP[c.f]||TOP.news)+';--hh:'+(hdr.offsetHeight||56)+'px';
  dev.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f==c.f&&!b.classList.contains('mark')&&(!b.classList.contains('hb')||b.classList.contains('you'))));ltShow();render();rail()}
 const el=c.at&&fin.querySelector(`.post[data-id="${CSS.escape(c.at.id)}"]`);if(el){const top=(hdr.getBoundingClientRect().bottom||0)+4;PG.scrollTop+=el.getBoundingClientRect().top-top-c.at.dy}else if(c.y)PG.scrollTop=c.y;
 if(c.det){const p=byId(c.det);if(p){open(p);if(c.ds)requestAnimationFrame(()=>{const b=dp.querySelector('.dbody');if(!b)return;b.scrollTop=c.ds;
  /* parts are laid out only as they come near, so the saved spot is found again by its part, once and again a frame later as the parts around it settle */
  const go=()=>{const a=c.dsa,s=a&&b.querySelectorAll('.dsec')[a.i];if(s)b.scrollTop+=s.getBoundingClientRect().top-b.getBoundingClientRect().top-a.dy};go();requestAnimationFrame(go)})}}return true}

/* ---- shimmer while a list, a day or search loads ---- */
function skelPosts(n){let h='';for(let i=0;i<n;i++)h+=`<div class="skp" aria-hidden="true"><i class="sa"></i><div><i class="s1"></i><i class="s2"></i><i class="s3"></i>${i%2?'':'<i class="sf"></i>'}</div></div>`;return h}

/* ---- the end of For you: a calm moment with a one-line recap of the day ---- */
function caughtUp(list,sub){const r=act[today()]||0,n=list.length,w=weekDots().filter(x=>x.on).length,k={};let cy=0;for(const p of list){if(CY.has(p.id)){cy++;continue}const x=p._k||'news';k[x]=(k[x]||0)+1}
 const parts=[['news','news'],['markets','markets'],['world','world'],['lessons','lessons'],['poems','poems']].filter(([x])=>k[x]).map(([x,l])=>k[x]+' '+l);if(cy)parts.push(cy+' from earlier days');
 return `<div class="cup" role="note"><i class="cupi">${ic('chk')}</i><b>You’re all caught up</b><p>${esc(parts.join(' · '))}${r?` · you read ${r} today`:''}${w>1?` · ${w} days this week`:''}</p><span>${esc(sub)}</span></div>`}

/* after each list is drawn: fresh dots */
{const _r=render;render=function(keep){_r(keep);idle(freshMarks)}}

/* the search index is built in a quiet moment after start, so the first search opens at once */
setTimeout(()=>idle(()=>{try{sxIndex()}catch(e){}}),4000);
