/* ---------- layers over Home (a story, Explore, your book, older posts): each has its own scroll, so Home never moves.
   Back, Escape and a swipe from the left all close the top one ---------- */
const views=$('#views'),LAY=[];
/* Home is switched off for the keyboard and for screen readers while something lies over it. The browser then styles all of Home again, so it
   waits until the page has come in (or gone): it used to be most of what a tap cost */
let hT=0;const homeOff=()=>{clearTimeout(hT);const on=LAY.length>0,f=()=>{const w=LAY.length>0;if(home.inert!==w)home.inert=w};hT=setTimeout(()=>on&&self.requestIdleCallback?requestIdleCallback(f,{timeout:1200}):f(),on?560:270)};
/* ---- one movement. Whatever opens or closes with the finger goes on a spring that never swings past its place. The whole way is worked out
   beforehand and given to the browser as keyframes, so a busy page can't hold it up. Its place and its speed are known at any moment (now),
   so a finger can take it out of the air (stop), and let it go again with the speed of the hand. parts: [[element, x => its style at x]] ---- */
const SPRING=(x0,x1,v0,w,parts,o={})=>{const lo=o.lo??-1e9,hi=o.hi??1e9,A=x0-x1,B=v0+w*A,at=t=>x1+(A+B*t)*Math.exp(-w*t),sp=t=>(B-w*(A+B*t))*Math.exp(-w*t),cl=x=>x<lo?lo:x>hi?hi:x,end=cl(x1),past=x1>hi;
 let T=1/60;while(T<1.1&&(past?at(T)<hi:Math.abs(at(T)-x1)>.5||Math.abs(sp(T))>16))T+=1/60;
 const n=Math.round(T*60),X=Array.from({length:n+1},(_,i)=>i==n?end:cl(at(i/60))),L=parts.map(([e,f])=>e.animate(X.map(f),{duration:T*1e3,fill:'both'})),t=()=>Math.max(0,Math.min(T,(+L[0].currentTime||0)/1e3));
 const M={to:x1,live:1,f:null,now:()=>[cl(at(t())),sp(t())],put:x=>{for(const[e,f]of parts)Object.assign(e.style,f(x))},
  stop:()=>{const r=M.now();if(M.live){M.live=0;M.put(r[0]);for(const a of L)a.cancel()}return r}},
  done=()=>{if(!M.live)return;M.live=0;M.put(end);for(const a of L)a.cancel();if(M.f)M.f()};
 L[0].onfinish=done;setTimeout(done,T*1e3+(o.hold?900:500));
 /* it starts when its page has been drawn: whatever the building costs is over before the first frame */
 if(o.hold){for(const a of L){a.pause();a.currentTime=0}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(M.live)for(const a of L)a.play()}))}
 return M};
/* the speed of a hand over its last tenth of a second, in px a second */
const handOf=()=>{let H=[];return{add:v=>{H.push([v.timeStamp,v.clientX]);if(H.length>12)H.shift()},end:v=>{const z=H[H.length-1],a=H.find(h=>z[0]-h[0]<100)||z,d=z[0]-a[0];return!d||v.timeStamp-z[0]>90?0:Math.max(-6000,Math.min(6000,(z[1]-a[1])/d*1e3))}}};
const xPart=x=>({transform:x?`translate3d(${x.toFixed(2)}px,0,0)`:'none'}),dimPart=x=>({opacity:(.6*(1-Math.min(1,x/innerWidth))).toFixed(3)}),dimOf=e=>{const d=e.previousElementSibling;return d&&d.classList.contains('dim')?d:null};
/* a layer: where it is (0 open, a screen's width gone), put there by hand, sent on its way */
const layParts=e=>{const d=dimOf(e);return d?[[e,xPart],[d,dimPart]]:[[e,xPart]]},moving=e=>!!(e._m&&e._m.live);
const layTake=e=>e._x.step?e._x.step.take():(e._at=moving(e)?e._m.stop()[0]:e._at||0);
const layPut=(e,x)=>{if(e._x.step)return e._x.step.drag(x);e._at=x;for(const[q,f]of layParts(e))Object.assign(q.style,f(x))};
const layGo=(e,out,v=0,hold)=>{if(e._x.step)return e._x.step.go(out,v);const W=innerWidth,x=layTake(e);e._at=out?W:0;return e._m=SPRING(x,out?W*1.12:0,v,out?16:17,layParts(e),{lo:0,hi:W,hold})};
/* the keys move the page in front, not Home behind it */
const keysTo=e=>{const s=e._s||e;s.tabIndex=-1;s.focus({preventScroll:true})};
function layer(cls,html,o={}){const e=el('layer '+cls,null,'section');e.setAttribute('role','dialog');e.tabIndex=-1;if(o.label)e.setAttribute('aria-label',o.label);const s=el('scr');if(typeof html=='string')s.innerHTML=html;else if(html)s.append(html);e.append(s);e._s=s;e._x=o;views.append(e);
 const L={e,close:o.close,tab:o.tab,back:document.activeElement};LAY.push(L);if(!o.quiet)history.pushState({l:LAY.length},'');document.documentElement.classList.add('over');homeOff();LAY.slice(0,-1).forEach(x=>x.e.inert=true);
 if(!o.step){e.before(el('dim'));if(!RM.matches&&o.anim!==0){e._at=innerWidth;layGo(e,0,0,1)}else layPut(e,0)}
 swipe(e);keysTo(e);navPaint();return e}
function drop(L,fast){if(L.tab){pageOff(L,fast);return}if(L.close)try{L.close()}catch(x){}if(L.e._x.step){L.e._x.step.close(fast,()=>L.back);return}const e=L.e,d=dimOf(e),fin=()=>{e.remove();if(d)d.remove()};
 e.classList.add('go');if(fast||RM.matches)fin();else{const m=moving(e)&&e._m.to>0?e._m:layGo(e,1);m.f=fin;setTimeout(fin,1e3)}
 try{L.back&&L.back.isConnected&&L.back.focus({preventScroll:true})}catch(x){}}
function popTo(n,fast){while(LAY.length>n)drop(LAY.pop(),fast);LAY.forEach((x,i)=>x.e.inert=i<LAY.length-1);homeOff();document.documentElement.classList.toggle('over',LAY.length>0);navPaint()}
const back=()=>{if(sheetOn()||LAY.length)history.back()};
addEventListener('popstate',e=>{if(sheetOn())sheetClose();const n=e.state&&e.state.l||0;if(n<LAY.length)popTo(n,e.hasUAVisualTransition||SWIPED);SWIPED=false});
addEventListener('keydown',e=>{if(e.key=='Escape')back()});
/* a finger to the right takes what is open with it, and what is still on its way can be caught, held and sent either way */
let SWIPED=false;
function swipe(e){let x0=0,y0=0,b=0,x=0,on=0,ate=0,id=null,h=null;const s=e._s,hold=v=>{on=1;x0=v.clientX;try{e.setPointerCapture(id)}catch(q){}s.style.overflowY='hidden'};
 let goal=0;e._down=v=>{ate=0;if(v.pointerType=='mouse'||id!=null||LAY[LAY.length-1]?.e!==e||v.target.closest('textarea,input'))return;id=v.pointerId;x0=v.clientX;y0=v.clientY;on=b=x=0;h=handOf();h.add(v);
  const S=e._x.step,m=S?S.m():e._m;if(m&&m.live&&m.now()[0]>8){goal=m.to;b=x=layTake(e);ate=1;hold(v)}};e.addEventListener('pointerdown',v=>e._down(v),{passive:true});
 e.addEventListener('pointermove',v=>{if(v.pointerId!==id)return;h.add(v);const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){id=null;return}if(dx>12&&dx>Math.abs(dy)*1.6){b=layTake(e);hold(v)}else return}
  x=Math.max(0,b+v.clientX-x0);layPut(e,x)},{passive:true});
 const up=v=>{if(v.pointerId!==id)return;id=null;if(!on)return;s.style.overflowY='';const k=v.type=='pointercancel'?0:h.end(v);setTimeout(()=>ate=0,60);
  /* caught and let go again without a pull: it goes on where it was going */
  if(ate&&Math.abs(x-b)<6&&Math.abs(k)<60?goal>0:v.type!='pointercancel'&&k>-150&&x+k*.25>innerWidth*.4){buzz(5);layGo(e,1,k);history.back()}else layGo(e,0,k)};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
 /* a tap that only caught the page presses nothing on it */
 e.addEventListener('click',v=>{if(ate){ate=0;v.stopPropagation();v.preventDefault()}},true)}
/* a finger that lands beside a page on its way catches it all the same */
document.addEventListener('pointerdown',v=>{const L=LAY[LAY.length-1];if(!L||L.tab||sheetOn()||L.e.contains(v.target))return;const S=L.e._x.step,m=S?S.m():L.e._m;if(m&&m.live&&L.e._down)L.e._down(v)},{passive:true,capture:true});
/* ---- the bottom bar: Home, Explore, Listen, your book. It leaves while you read down ---- */
const nav=$('#nav');const NAVS=[['home','Home'],['look','Explore'],['ear','Listen'],['book','Your book']];
nav.innerHTML=NAVS.map(([k,l])=>`<button data-nav="${k}" aria-label="${l}">${ic(k)}<span>${l}</span></button>`).join('');
const tabNow=()=>{const L=LAY.find(x=>x.tab);return L?L.tab:'home'};
/* ---- Explore and your book are pages that wait beside Home, already drawn. A tap only moves them: on a phone from the right, over
   Home; on a laptop up from below. The thread under the menu runs to the one you tapped ---- */
const PAGES={},PG=['look','book'];
const page=(k,cls,label,html)=>{const e=el('layer pg '+cls,null,'section');e.dataset.pg=k;e.setAttribute('role','dialog');e.setAttribute('aria-label',label);e.tabIndex=-1;e.inert=true;const s=el('scr',html);e.append(s);e._s=s;e._x={tab:k};PAGES[k]=e;const n=PG.slice(PG.indexOf(k)+1).map(x=>PAGES[x]).find(Boolean);n?n.before(e):views.prepend(e);s.addEventListener('scroll',()=>roll2(s),{passive:true});return e};
const pageOf=k=>PAGES[k]||(k=='look'?exploreMake():bookMake());
const still=(e,f)=>{e.classList.add('now');f();e.offsetWidth;e.classList.remove('now')};
const pdim=el('pdim');views.before(pdim);
/* on a phone the page goes on the same spring (0 at its place, OFF beside the screen); on a laptop it comes up from below by its style */
const OFF=()=>innerWidth+18,pgAt=e=>e._at??OFF(),pgSet=(e,open)=>{e._at=open?0:OFF()};
function pgGo(e,open,v=0,solo){const x=moving(e)?e._m.stop()[0]:pgAt(e),P=solo?[[e,xPart]]:[[e,xPart],[pdim,dimPart]];pgSet(e,open);e.classList.add('now');if(!solo)pdim.classList.add('drag');e.classList.toggle('at',!!open);
 const m=e._m=SPRING(x,open?0:OFF()*1.12,v,open?17:16,P,{lo:0,hi:OFF()});m.f=()=>{for(const[q]of P)q.style.transform=q.style.opacity='';e.offsetWidth;e.classList.remove('now');pdim.classList.remove('drag')}}
const slides=fast=>!fast&&!RM.matches&&!WIDE();
function pageOn(k,fast,v=0){const e=pageOf(k),L=LAY.find(x=>x.tab),was=L&&L.e;if(was===e)return e;if(e._need)e._need();const f=()=>e.classList.add('at'),go=slides(fast);
 if(!L){LAY.unshift({e,tab:k,back:document.activeElement});history.pushState({l:LAY.length},'')}else{L.e=e;L.tab=k;was.inert=true}
 document.documentElement.classList.add('over');homeOff();e.inert=false;pdim.classList.add('on');
 const off=()=>{if(!LAY.some(x=>x.e===was)){pgSet(was,0);still(was,()=>was.classList.remove('at'))}};
 if(fast||RM.matches){if(moving(e))e._m.stop();e.style.transform='';pgSet(e,1);still(e,f);if(was)off()}
 /* the page on the left of the two lies under: going right the new one slides over, going left the old one slides away */
 else if(was&&PG.indexOf(k)<PG.indexOf(was.dataset.pg)){pgSet(e,1);still(e,f);if(go)pgGo(was,0,0,1);else{pgSet(was,0);was.classList.remove('at')}}
 else{if(go)pgGo(e,1,v,!!was);else{pgSet(e,1);f()}if(was)setTimeout(off,go?640:420)}
 keysTo(e);navPaint();return e}
function pageOff(L,fast){const e=L.e,f=()=>e.classList.remove('at');e.inert=true;pdim.classList.remove('on');if(slides(fast)){if(!(moving(e)&&e._m.to>0))pgGo(e,0)}else{if(moving(e))e._m.stop();e.style.transform='';pdim.style.opacity='';pgSet(e,0);fast||RM.matches?still(e,f):f()}try{L.back&&L.back.isConnected&&L.back.focus({preventScroll:true})}catch(x){}}
/* a finger moves the page itself: Explore in from the right edge of Home, and any page back to the right; and it catches one on its way */
{let id=null,x0=0,y0=0,on=0,b=0,x=0,e=null,dir=0,h=null,ate=0,goal=0;const W=()=>innerWidth,put=q=>{x=Math.max(0,Math.min(OFF(),q));e._at=x;Object.assign(e.style,xPart(x));Object.assign(pdim.style,dimPart(x));navTo((1-Math.min(1,x/W()))*NAVI[e.dataset.pg],0)},
  grab=()=>{e.classList.add('drag');pdim.classList.add('drag')};
 const down=v=>{ate=0;if(v.pointerType=='mouse'||id!=null||sheetOn()||WIDE()||RM.matches||v.target.closest('input,textarea,.bks,#nav'))return;const L=LAY[LAY.length-1];if(L&&!L.tab)return;id=v.pointerId;x0=v.clientX;y0=v.clientY;on=0;h=handOf();h.add(v);
  const m=Object.values(PAGES).find(q=>moving(q)&&q._m.now()[0]>8&&(!L||L.e===q));if(m){e=m;goal=m._m.to;b=m._m.stop()[0];on=ate=1;grab();put(b);return}
  dir=L?1:-1;e=L?L.e:null;b=L?0:OFF()};
 const move=v=>{if(v.pointerId!==id)return;h.add(v);const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){id=null;return}if(dx*dir>14&&Math.abs(dx)>Math.abs(dy)*1.7){on=1;x0=v.clientX;if(!e){if(!PAGES.look){id=null;return}e=PAGES.look}if(moving(e))b=e._m.stop()[0];grab()}else return}put(b+v.clientX-x0)};
 const up=v=>{if(v.pointerId!==id)return;id=null;if(!on)return;setTimeout(()=>ate=0,60);const k=v.type=='pointercancel'?0:h.end(v),is=LAY.some(q=>q.e===e),open=ate&&Math.abs(x-b)<6&&Math.abs(k)<60?goal<=0:v.type=='pointercancel'?is:x+k*.25<W()*(is?.38:.62);e.classList.remove('drag');
  if(open==is){pgGo(e,is,k);navPaint()}else{buzz(5);if(is){pgGo(e,0,k);history.back()}else pageOn(e.dataset.pg,0,k)}};
 document.addEventListener('pointerdown',v=>{if(home.contains(v.target)||views.contains(v.target)||Object.values(PAGES).some(moving))down(v)},{passive:true});document.addEventListener('pointermove',move,{passive:true});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
 for(const t of[home,views]){t.addEventListener('click',v=>{if(ate){ate=0;v.stopPropagation();v.preventDefault()}},true)}}
/* the thread under the menu */
const NAVI={home:0,look:1,ear:2,book:3};nav.insertAdjacentHTML('beforeend','<i class="nl"><b></b></i>');const nline=$('.nl',nav);let navAt=0;
function navTo(i,anim=1){if(i===navAt)return;const far=Math.abs(i-navAt);navAt=i;nline.classList.toggle('drag',!anim);nline.style.setProperty('--ni',i);if(anim&&!RM.matches&&far>.3)nline.firstChild.animate([{transform:'none'},{transform:WIDE()?'scaleY(2.6)':`scaleX(${1.6+far*.7})`,offset:.38},{transform:'none'}],{duration:380,easing:'ease-out'})}
function navPaint(){const t=tabNow();$$('button',nav).forEach(b=>{const k=b.dataset.nav,on=k==t||(k=='ear'&&PL.on);b.classList.toggle('on',on);if(k==t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});nav.classList.toggle('gone',LAY.some(x=>!x.tab));navShow(true);navTo(NAVI[t])}
let navUp=true;const navShow=v=>{if(v!=navUp){navUp=v;nav.classList.toggle('off',!v)}};
let ly=0,acc=0;const roll=y=>{const d=y-ly;ly=y;if(y<60||!LAY.length&&y+innerHeight>document.documentElement.scrollHeight-24){acc=0;navShow(true);return}acc=Math.sign(d)==Math.sign(acc)?acc+d:d;if(acc>18)navShow(false);else if(acc<-26)navShow(true)};
addEventListener('scroll',()=>{if(!LAY.length)roll(scrollY)},{passive:true});
nav.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b)return;buzz(5);const k=b.dataset.nav,t=tabNow();
 if(k=='ear'){listen();return}
 if(k=='home'){if(LAY.length)history.go(-LAY.length);else glide(0,Math.min(900,300+scrollY/8));return}
 if(k==t){LAY.find(x=>x.tab==k).e._s.scrollTo({top:0,behavior:'smooth'});return}
 pageOn(k)});
/* ---- a sheet from below: a note, not for me ---- */
const sheet=$('#sheet');const sheetOn=()=>!sheet.hidden;
function sheetUp(html,fn){$('#toast').classList.remove('on');sheet.innerHTML=`<div class="sbk"></div><div class="sbx" role="dialog" aria-modal="true">${html}</div>`;sheet.hidden=false;history.pushState({l:LAY.length,s:1},'');const b=$('.sbx',sheet);if(!RM.matches){b.animate([{transform:'translate3d(0,100%,0)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});$('.sbk',sheet).animate([{opacity:0},{opacity:1}],{duration:200})}fn&&fn(b)}
const sheetOff=()=>{if(sheetOn())history.back()};
function sheetClose(fast){if(sheet.hidden)return;sentOff();const b=$('.sbx',sheet),f=()=>{sheet.hidden=true;sheet.innerHTML=''};if(fast||RM.matches||!b)return f();const full=sheet.classList.contains('full'),a=b.animate(full?[{opacity:b.style.opacity||1},{opacity:0}]:[{transform:b.style.transform||'none'},{transform:'translate3d(0,100%,0)'}],{duration:full?300:190,easing:'ease-in',fill:'both'});$('.sbk',sheet).animate([{opacity:1},{opacity:0}],{duration:190,fill:'both'});a.onfinish=f;setTimeout(()=>{if(b.isConnected)f()},320)}
sheet.addEventListener('click',e=>{if(e.target.classList.contains('sbk'))sheetOff()});
