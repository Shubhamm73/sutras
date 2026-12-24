/* ---------- layers over Home (a story, Explore, your book, older posts): each has its own scroll, so Home never moves.
   Back, Escape and a swipe from the left all close the top one ---------- */
const views=$('#views'),LAY=[];
function layer(cls,html,o={}){const e=el('layer '+cls,null,'section');e.setAttribute('role','dialog');e.tabIndex=-1;if(o.label)e.setAttribute('aria-label',o.label);const s=el('scr');if(typeof html=='string')s.innerHTML=html;else if(html)s.append(html);e.append(s);e._s=s;e._x=o;views.append(e);
 const L={e,close:o.close,tab:o.tab,back:document.activeElement};LAY.push(L);if(!o.quiet)history.pushState({l:LAY.length},'');document.documentElement.classList.add('over');home.inert=true;LAY.slice(0,-1).forEach(x=>x.e.inert=true);
 if(!RM.matches&&o.anim!==0){e.animate(o.tab?[{opacity:0},{opacity:1}]:[{transform:`translate3d(${o.wide?'0,28px':'100%,0'},0)`,opacity:o.wide?0:1},{transform:'none',opacity:1}],{duration:o.tab?160:320,easing:'cubic-bezier(.2,.8,.2,1)'});if(!o.tab&&!o.wide)under(e,1)}
 if(!o.tab)swipe(e);e.focus({preventScroll:true});navPaint();return e}
/* the page underneath dims and comes back */
const under=(e,on)=>{let d=e.previousElementSibling;if(!d||!d.classList.contains('dim')){d=el('dim');e.before(d)}d.animate([{opacity:on?0:.6},{opacity:on?.6:0}],{duration:on?320:240,fill:'both',easing:'ease-out'});return d};
function drop(L,fast){const e=L.e,d=e.previousElementSibling&&e.previousElementSibling.classList.contains('dim')?e.previousElementSibling:null,fin=()=>{e.remove();if(d)d.remove()};if(L.close)try{L.close()}catch(x){}
 e.classList.add('go');if(fast||RM.matches){fin()}else{const x=+e.dataset.x||0;const a=e.animate(L.tab?[{opacity:1},{opacity:0}]:[{transform:e._x.wide?'none':`translate3d(${x}px,0,0)`,opacity:1},{transform:e._x.wide?'translate3d(0,28px,0)':'translate3d(100%,0,0)',opacity:e._x.wide?0:1}],{duration:L.tab?120:240,easing:'cubic-bezier(.3,.6,.3,1)',fill:'both'});if(d)d.animate([{opacity:.6*(1-x/innerWidth)},{opacity:0}],{duration:240,fill:'both'});a.onfinish=a.oncancel=fin;setTimeout(fin,400)}
 try{L.back&&L.back.isConnected&&L.back.focus({preventScroll:true})}catch(x){}}
function popTo(n,fast){while(LAY.length>n)drop(LAY.pop(),fast);LAY.forEach((x,i)=>x.e.inert=i<LAY.length-1);home.inert=LAY.length>0;document.documentElement.classList.toggle('over',LAY.length>0);navPaint()}
const back=()=>{if(sheetOn()||LAY.length)history.back()};
addEventListener('popstate',e=>{if(sheetOn())sheetClose();const n=e.state&&e.state.l||0;if(n<LAY.length)popTo(n,e.hasUAVisualTransition||SWIPED);SWIPED=false});
addEventListener('keydown',e=>{if(e.key=='Escape')back()});
/* swipe to the right anywhere on a story closes it and follows the finger */
let SWIPED=false;
function swipe(e){let x0=0,y0=0,t0=0,on=0,d=0,id=null;const s=e._s;
 e.addEventListener('pointerdown',v=>{if(v.pointerType=='mouse'||id!=null||LAY[LAY.length-1]?.e!==e||v.target.closest('textarea,input'))return;id=v.pointerId;x0=v.clientX;y0=v.clientY;t0=performance.now();on=0;d=0},{passive:true});
 e.addEventListener('pointermove',v=>{if(v.pointerId!==id)return;const dx=v.clientX-x0,dy=v.clientY-y0;if(!on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){id=null;return}if(dx>12&&dx>Math.abs(dy)*1.6){on=1;x0=v.clientX;try{e.setPointerCapture(id)}catch(q){}s.style.overflowY='hidden'}else return}
  d=Math.max(0,v.clientX-x0);e.dataset.x=d;e.style.transform=`translate3d(${d}px,0,0)`;const m=e.previousElementSibling;if(m&&m.classList.contains('dim')){m.getAnimations().forEach(a=>a.cancel());m.style.opacity=.6*(1-d/innerWidth)}},{passive:true});
 const up=v=>{if(v.pointerId!==id)return;id=null;if(!on)return;s.style.overflowY='';const fast=d/(performance.now()-t0)>.55&&d>40;if(v.type!='pointercancel'&&(d>innerWidth*.36||fast)){buzz(5);history.back()}else{e.animate([{transform:`translate3d(${d}px,0,0)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'});e.style.transform='';const m=e.previousElementSibling;if(m&&m.classList.contains('dim'))m.style.opacity=.6;e.dataset.x=0}};
 e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
/* ---- the bottom bar: Home, Explore, Listen, your book. It leaves while you read down ---- */
const nav=$('#nav');const NAVS=[['home','Home'],['look','Explore'],['ear','Listen'],['book','Your book']];
nav.innerHTML=NAVS.map(([k,l])=>`<button data-nav="${k}" aria-label="${l}">${ic(k)}<span>${l}</span></button>`).join('');
const tabNow=()=>{const L=LAY.find(x=>x.tab);return L?L.tab:'home'};
function navPaint(){const t=tabNow();$$('button',nav).forEach(b=>{const k=b.dataset.nav,on=k==t||(k=='ear'&&PL.on);b.classList.toggle('on',on);if(k==t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});nav.classList.toggle('gone',LAY.some(x=>!x.tab));navShow(true)}
let navUp=true;const navShow=v=>{if(v!=navUp){navUp=v;nav.classList.toggle('off',!v)}};
let ly=0,acc=0;const roll=y=>{const d=y-ly;ly=y;if(y<60||!LAY.length&&y+innerHeight>document.documentElement.scrollHeight-24){acc=0;navShow(true);return}acc=Math.sign(d)==Math.sign(acc)?acc+d:d;if(acc>18)navShow(false);else if(acc<-26)navShow(true)};
addEventListener('scroll',()=>{if(!LAY.length)roll(scrollY)},{passive:true});
nav.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(!b)return;buzz(5);const k=b.dataset.nav,t=tabNow();
 if(k=='ear'){listen();return}
 if(k=='home'){if(LAY.length)history.go(-LAY.length);else glide(0,Math.min(900,300+scrollY/8));return}
 if(k==t){LAY.find(x=>x.tab==k).e._s.scrollTo({top:0,behavior:'smooth'});return}
 const open=k=='look'?exploreOpen:bookOpen;if(LAY.length){popTo(0,1);history.replaceState({l:0},'');open()}else open()});
/* ---- a sheet from below: a note, not for me ---- */
const sheet=$('#sheet');const sheetOn=()=>!sheet.hidden;
function sheetUp(html,fn){$('#toast').classList.remove('on');sheet.innerHTML=`<div class="sbk"></div><div class="sbx" role="dialog" aria-modal="true">${html}</div>`;sheet.hidden=false;history.pushState({l:LAY.length,s:1},'');const b=$('.sbx',sheet);if(!RM.matches){b.animate([{transform:'translate3d(0,100%,0)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});$('.sbk',sheet).animate([{opacity:0},{opacity:1}],{duration:200})}fn&&fn(b)}
const sheetOff=()=>{if(sheetOn())history.back()};
function sheetClose(fast){if(sheet.hidden)return;const b=$('.sbx',sheet),f=()=>{sheet.hidden=true;sheet.innerHTML=''};if(fast||RM.matches||!b)return f();const a=b.animate([{transform:'none'},{transform:'translate3d(0,100%,0)'}],{duration:190,easing:'ease-in',fill:'both'});$('.sbk',sheet).animate([{opacity:1},{opacity:0}],{duration:190,fill:'both'});a.onfinish=f;setTimeout(()=>{if(b.isConnected)f()},320)}
sheet.addEventListener('click',e=>{if(e.target.classList.contains('sbk'))sheetOff()});
