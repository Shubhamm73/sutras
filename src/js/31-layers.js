/* ---------- layers over Home (a story, Explore, your book, older posts): each has its own scroll, so Home never moves.
   Back, Escape and a swipe from the left all close the top one ---------- */
const views=$('#views'),LAY=[];
/* one curve for everything that opens, and a movement that starts only when its page has been drawn: whatever the building costs is
   over before the first frame of the movement, so nothing jumps at the start */
const EASE='cubic-bezier(.22,.82,.24,1)',hold=a=>{a.pause();a.currentTime=0;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(a.playState=='paused')a.play()}))};
/* Home is switched off for the keyboard and for screen readers while something lies over it. The browser then styles all of Home again, so it
   waits until the page has come in (or gone): it used to be most of what a tap cost */
let hT=0;const homeOff=()=>{clearTimeout(hT);const on=LAY.length>0,f=()=>{const w=LAY.length>0;if(home.inert!==w)home.inert=w};hT=setTimeout(()=>on&&self.requestIdleCallback?requestIdleCallback(f,{timeout:1200}):f(),on?560:270)};
function layer(cls,html,o={}){const e=el('layer '+cls,null,'section');e.setAttribute('role','dialog');e.tabIndex=-1;if(o.label)e.setAttribute('aria-label',o.label);const s=el('scr');if(typeof html=='string')s.innerHTML=html;else if(html)s.append(html);e.append(s);e._s=s;e._x=o;views.append(e);
 const L={e,close:o.close,tab:o.tab,back:document.activeElement};LAY.push(L);if(!o.quiet)history.pushState({l:LAY.length},'');document.documentElement.classList.add('over');homeOff();LAY.slice(0,-1).forEach(x=>x.e.inert=true);
 if(!RM.matches&&o.anim!==0){hold(e.animate([{transform:`translate3d(${o.wide?'0,28px':'100%,0'},0)`,opacity:o.wide?0:1},{transform:'none',opacity:1}],{duration:340,easing:EASE,fill:'backwards'}));if(!o.wide)under(e,1)}
 swipe(e);e.focus({preventScroll:true});navPaint();return e}
/* the page underneath dims and comes back */
const under=(e,on)=>{let d=e.previousElementSibling;if(!d||!d.classList.contains('dim')){d=el('dim');e.before(d)}d.animate([{opacity:on?0:.6},{opacity:on?.6:0}],{duration:on?320:240,fill:'both',easing:'ease-out'});return d};
function drop(L,fast){if(L.tab){pageOff(L,fast);return}if(L.e._x.step){L.e._x.step.close(fast,()=>L.back);return}const e=L.e,d=e.previousElementSibling&&e.previousElementSibling.classList.contains('dim')?e.previousElementSibling:null,fin=()=>{e.remove();if(d)d.remove()};if(L.close)try{L.close()}catch(x){}
 e.classList.add('go');if(fast||RM.matches){fin()}else{const x=+e.dataset.x||0;const a=e.animate([{transform:e._x.wide?'none':`translate3d(${x}px,0,0)`,opacity:1},{transform:e._x.wide?'translate3d(0,28px,0)':'translate3d(100%,0,0)',opacity:e._x.wide?0:1}],{duration:260,easing:'cubic-bezier(.3,.6,.3,1)',fill:'both'});if(d)d.animate([{opacity:.6*(1-x/innerWidth)},{opacity:0}],{duration:240,fill:'both'});a.onfinish=a.oncancel=fin;setTimeout(fin,400)}
 try{L.back&&L.back.isConnected&&L.back.focus({preventScroll:true})}catch(x){}}
function popTo(n,fast){while(LAY.length>n)drop(LAY.pop(),fast);LAY.forEach((x,i)=>x.e.inert=i<LAY.length-1);homeOff();document.documentElement.classList.toggle('over',LAY.length>0);navPaint()}
const back=()=>{if(sheetOn()||LAY.length)history.back()};
addEventListener('popstate',e=>{if(sheetOn())sheetClose();const n=e.state&&e.state.l||0;if(n<LAY.length)popTo(n,e.hasUAVisualTransition||SWIPED);SWIPED=false});
addEventListener('keydown',e=>{if(e.key=='Escape')back()});
/* swipe to the right anywhere on a story closes it and follows the finger */
let SWIPED=false;
function swipe(e){let x0=0,y0=0,t0=0,on=0,d=0,id=null;const s=e._s;
 e.addEventListener('pointerdown',v=>{if(v.pointerType=='mouse'||id!=null||LAY[LAY.length-1]?.e!==e||v.target.closest('textarea,input'))return;id=v.pointerId;x0=v.clientX;y0=v.clientY;t0=performance.now();on=0;d=0},{passive:true});
 e.addEventListener('pointermove',v=>{if(v.pointerId!==id)return;const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){id=null;return}if(dx>12&&dx>Math.abs(dy)*1.6){on=1;x0=v.clientX;try{e.setPointerCapture(id)}catch(q){}s.style.overflowY='hidden'}else return}
  d=Math.max(0,v.clientX-x0);if(e._x.step){e._x.step.drag(d);return}e.dataset.x=d;e.style.transform=`translate3d(${d}px,0,0)`;const m=e.previousElementSibling;if(m&&m.classList.contains('dim')){m.getAnimations().forEach(a=>a.cancel());m.style.opacity=.6*(1-d/innerWidth)}},{passive:true});
 const up=v=>{if(v.pointerId!==id)return;id=null;if(!on)return;s.style.overflowY='';const fast=d/(performance.now()-t0)>.55&&d>40;if(v.type!='pointercancel'&&(d>innerWidth*.36||fast)){buzz(5);history.back()}else if(e._x.step)e._x.step.rest(d);else{e.animate([{transform:`translate3d(${d}px,0,0)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});e.style.transform='';const m=e.previousElementSibling;if(m&&m.classList.contains('dim'))m.style.opacity=.6;e.dataset.x=0}};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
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
function pageOn(k,fast){const e=pageOf(k),L=LAY.find(x=>x.tab),was=L&&L.e;if(was===e)return e;if(e._need)e._need();const f=()=>e.classList.add('at');
 if(!L){LAY.unshift({e,tab:k,back:document.activeElement});history.pushState({l:LAY.length},'')}else{L.e=e;L.tab=k;was.inert=true}
 document.documentElement.classList.add('over');homeOff();e.inert=false;pdim.classList.add('on');
 if(fast||RM.matches){still(e,f);if(was)still(was,()=>was.classList.remove('at'))}
 /* the page on the left of the two lies under: going right the new one slides over, going left the old one slides away */
 else if(was&&PG.indexOf(k)<PG.indexOf(was.dataset.pg)){still(e,f);was.classList.remove('at')}else{f();if(was)setTimeout(()=>{if(!LAY.some(x=>x.e===was))still(was,()=>was.classList.remove('at'))},420)}
 e.focus({preventScroll:true});navPaint();return e}
function pageOff(L,fast){const e=L.e,f=()=>e.classList.remove('at');e.inert=true;e.style.transform='';pdim.classList.remove('on');pdim.style.opacity='';fast||RM.matches?still(e,f):f();try{L.back&&L.back.isConnected&&L.back.focus({preventScroll:true})}catch(x){}}
/* a finger moves the page itself: Explore in from the right edge of Home, and any page back to the right */
{let id=null,x0=0,y0=0,t0=0,on=0,d=0,e=null,dir=0;const W=()=>innerWidth,put=x=>{e.style.transform=`translate3d(${x}px,0,0)`;const k=1-x/W();pdim.style.opacity=k*.6;navTo(k*NAVI[e.dataset.pg],0)};
 const down=v=>{if(v.pointerType=='mouse'||id!=null||sheetOn()||WIDE()||RM.matches||v.target.closest('input,textarea,.bks'))return;const L=LAY[LAY.length-1];if(L&&!L.tab)return;dir=L?1:-1;e=L?L.e:null;id=v.pointerId;x0=v.clientX;y0=v.clientY;t0=performance.now();on=0;d=0};
 const move=v=>{if(v.pointerId!==id)return;const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){id=null;return}if(dx*dir>14&&Math.abs(dx)>Math.abs(dy)*1.7){on=1;x0=v.clientX;if(!e){if(!PAGES.look){id=null;return}e=PAGES.look}e.classList.add('drag');pdim.classList.add('drag')}else return}d=v.clientX-x0;put(dir>0?Math.max(0,d):Math.max(0,W()+Math.min(0,d)))};
 const up=v=>{if(v.pointerId!==id)return;id=null;if(!on)return;const go=v.type!='pointercancel'&&(d*dir>W()*.34||d*dir>36&&d*dir/(performance.now()-t0)>.5);e.offsetWidth;e.classList.remove('drag');pdim.classList.remove('drag');pdim.style.opacity='';e.style.transform='';
  if(go){buzz(5);dir>0?history.back():pageOn('look')}else navPaint()};
 for(const t of[home,views]){t.addEventListener('pointerdown',down,{passive:true});t.addEventListener('pointermove',move,{passive:true});t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up)}}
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
