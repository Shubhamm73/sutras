/* ---------- the Android app: Back, a tapped notification, a widget or a menu of the icon, its two notifications, a newer app. And, in a browser on Android, the way to get it ---------- */
const ANDR=!APP.on&&/Android/.test(navigator.userAgent);
/* when the sheet that is up goes away, however it goes */
const sheetGone=f=>addEventListener('popstate',f,{once:true});
if(APP.on){
 /* true: something closed. false: Home with nothing open, and Android takes it from there */
 let P=0,T=0;addEventListener('popstate',()=>{P=Math.max(0,P-1)});
 window.__sutrasBack=()=>{const n=LAY.length+(sheetOn()?1:0);if(P>=n)return P>0;P++;clearTimeout(T);T=setTimeout(()=>P=0,700);history.back();return true};
 APP.when('go',m=>appGo(m.to));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){appSeen();upLook()}})}
/* this day's edition is in front of the reader: no notification is needed for it */
function appSeen(){if(!document.hidden&&DAY&&DAYF[DAY.date])APP.say('seen',{d:DAY.date})}
/* listen, book, look: from the icon's menu, the widget or a notification. DATE: Home, on that day's edition. DATE.KEY: that post, over Home, so Back goes to Home. Nothing is loaded again */
async function appGo(to){const word=/^(listen|book|look)$/.test(to)?to:'',d=word?today():to.slice(0,10),key=word?'':to.slice(11),n=LAY.length+(sheetOn()?1:0);
 if(n){SWIPED=true;const w=new Promise(r=>addEventListener('popstate',()=>setTimeout(r,30),{once:true}));history.go(-n);await Promise.race([w,new Promise(r=>setTimeout(r,700))])}
 if(DAWN.off)DAWN.off();
 if(!DAY||DAY.date<d){const F=norm(await Promise.race([getJ('data/latest.json?full=1&t='+Date.now(),{cache:'no-store'}),new Promise(r=>setTimeout(r,6000))]));if(F&&(!DAY||F.date>DAY.date)){PEND=null;scrollTo(0,0);await open1(F)}}
 if(word=='book'||word=='look'){pageOn(word,1);return}if(word){if(!PL.on)listen();else if(!PL.play)toggle();return}if(!key){scrollTo(0,0);navShow(true);return}
 const p=await Promise.race([byId('p:'+key,d),new Promise(r=>setTimeout(r,6000))]);if(!p){toast('That story needs the internet.');return}
 opening=-1e4;storyOpen(p)}
/* the page stands: what was tapped is opened first, then the app takes its cover away */
async function appReady(){APP.say('hi',{go:APP.go});appSeen();const g=APP.go;upFin();if(g)try{await appGo(g)}catch(e){}APP.go='';requestAnimationFrame(()=>requestAnimationFrame(()=>APP.say('ready')));
 const a=obj(ls.get('dr_app',{}));ls.set('dr_app',{...a,n:(+a.n||0)+1});setTimeout(()=>{upLook();whenCalm(()=>!NT.s||NT.s.asked||!(+obj(ls.get('dr_app',{})).n>1||Object.keys(ST.read).length)?'later':UP.shown?'no':'yes',noteAsk)},g?9000:3500)}
/* a question waits for a quiet moment on Home: never over a story, the first light or the briefing, nor under a moving finger */
let touchAt=0;for(const t of['pointerdown','pointermove','scroll'])addEventListener(t,()=>touchAt=performance.now(),{passive:true,capture:true});
const calm=()=>!document.hidden&&!LAY.length&&!sheetOn()&&!PL.on&&!$('.dawn')&&!APP.kb&&!$('#toast').classList.contains('on')&&performance.now()-touchAt>1400;
function whenCalm(want,f){const t=setInterval(()=>{const w=want();if(w=='no')return clearInterval(t);if(w=='yes'&&calm()){clearInterval(t);f()}},500)}

/* ---- the two notifications: one line that says why, once ---- */
const NT={s:null};
if(APP.on)APP.when('notes',m=>{NT.s=m;const b=$('.ntg');if(b){const t=document.createElement('template');t.innerHTML=noteRows();b.replaceChildren(t.content)}});
function noteAsk(){let yes=false;NT.s.asked=true;sheetUp(`<h2 class="ah">Shall Sutras tell you when it’s in?</h2><p class="ap">Once in the morning, when the day’s Sutras is ready. On a day you haven’t opened it, a quick story or two.</p><div class="sr"><button data-k="n">Not now</button><button data-k="y" class="go">Yes, tell me</button></div>`,b=>{sheetGone(()=>APP.say('notes',{do:'ask',yes}));b.onclick=e=>{const k=e.target.closest('[data-k]');if(!k)return;buzz(6);yes=k.dataset.k=='y';sheetOff()}})}
const swRow=(k,t,d,on)=>`<label class="set sw"><div><b>${t}</b><span>${d}</span></div><input type="checkbox" role="switch" data-s="${k}" ${on?'checked':''}></label>`,btnRow=(k,t,d)=>`<button class="set" data-s="${k}"><div><b>${t}</b><span>${d}</span></div></button>`;
function noteRows(){const s=NT.s;if(!s)return '';const e=s.edition&&s.allowed&&s.editionOpen,q=s.story&&s.allowed&&s.storyOpen,shut=s.asked&&!s.allowed&&(s.edition||s.story)||s.allowed&&(s.edition&&!s.editionOpen||s.story&&!s.storyOpen);
 return swRow('nt_edition','Today’s edition','Once, when the day’s Sutras is in.',e)+swRow('nt_story','A quick story','On a day you haven’t opened Sutras.',q)+(shut?btnRow('ntphone','Your phone is holding them back','Open the phone’s own setting.'):'')}
const noteGroup=()=>APP.on?`<section class="sg"><h2>Notifications</h2><div class="ntg">${noteRows()}</div></section>`:'';
/* the first row of "The app" in Settings: what it says depends on where Sutras is open */
const appRow=()=>APP.on?btnRow('upd','Check for updates','Version '+esc(APP.version)+'.')+(NEWAPP?btnRow('pin','Today on your home screen','The day’s first line and its picture, as a widget.'):''):ANDR?btnRow('apk','Get the Android app','Full screen, and the briefing plays on with the screen off.'):standalone()?'':btnRow('inst','Install Sutras','Opens full screen, like any other app.');
document.addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;const k=b.dataset.s;if(k=='upd')upLook(1);else if(k=='pin'){buzz(6);APP.say('pin')}else if(k=='apk')apkSheet();else if(k=='ntphone')APP.say('notes',{do:'phone'})});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.s;if(k&&k.startsWith('nt_'))APP.say('notes',{do:'set',k:k.slice(3),on:e.target.checked})});

/* ---- a newer app: a screen of its own, where the file that arrives is woven into a cloth (51). Android's question waits until the last row is in.
   The first version (build 1) asks as soon as it has the file, so for that one the page brings the file first and weaves by that ---- */
const UP={j:null,at:'ready',say:'',live:false,last:0,el:null,w:null,to:0,seen:0,slow:0,got:false,shown:false,wait:0},mbOf=j=>+j.size?(Math.max(1,Math.round(j.size/1e5))/10).toFixed(1)+' MB':'',NEWAPP=APP.on&&APP.build>=2;
const appJson=async()=>{const r=await fetch('downloads/sutras-android.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(!(+j.build>0))throw 0;return j};
async function upLook(by){if(!APP.on)return;if(by&&UP.live){upSheet();return}if(!by&&(performance.now()-UP.last<20000&&UP.last||navigator.onLine===false))return;UP.last=performance.now();let j;try{j=await appJson()}catch(e){if(by)toast('Couldn’t look just now. Try again with the internet on.');return}
 if(!(+j.build>APP.build)){if(by)toast('You have the newest Sutras.');return}UP.j=j;if(!UP.live)UP.at='ready';if(by){if(!sheetOn())upSheet();return}
 const l=obj(ls.get('dr_uplater',{}));if(l.b==j.build&&Date.now()-l.t<864e5||UP.wait||UP.shown)return;UP.wait=1;whenCalm(()=>'yes',()=>{UP.wait=0;UP.shown=true;upSheet()})}
const upPage=(k,h,p,b,s)=>`<div class="upg" data-p="${k}"><h2>${h}</h2><p>${p}</p>${s?`<small>${s}</small>`:''}<div class="bt">${b}</div></div>`,upGoB=t=>`<button data-k="go" class="go">${t}</button>`,upLater='<button data-k="later">Later</button>';
/* the whole screen, on the layer of the sheets, so Back closes it like one */
function weaveUp(html,o){sheetUp(`<div class="upv"><div class="upc"><canvas></canvas></div><div class="upw">${html}</div></div>`,b=>{sheet.classList.add('full');b.getAnimations().forEach(a=>a.cancel());if(!RM.matches)b.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'});const el=$('.upv',b),css=getComputedStyle(document.documentElement),px=k=>parseFloat(css.getPropertyValue(k))||0;let W=0;
  const make=()=>{W=innerWidth+'x'+innerHeight;const x=UP.w;UP.hung=false;UP.w=LOOM.mount({el,lt:isLt(),sat:px('--sat'),sab:px('--sab'),rm:RM.matches,tick:o.tick,done:o.done});el.classList.toggle('side',UP.w.side);if(x)x.stop()};UP.el=el;make();
  const turned=()=>{if(UP.el!==el)return removeEventListener('resize',turned);if(W==innerWidth+'x'+innerHeight)return;make();upStage(UP.at)};addEventListener('resize',turned);
  sheetGone(()=>{UP.el=null;if(UP.w)UP.w.stop();UP.w=null;setTimeout(()=>{if(!UP.el)sheet.classList.remove('full')},330);if(o.gone)o.gone()});el.onclick=e=>{const k=e.target.closest('[data-k]');if(!k)return;buzz(6);o.tap(k.dataset.k)}})}
function upSheet(){const j=UP.j,v=`Version ${esc(j.version)}${mbOf(j)?', '+mbOf(j):''}. Everything you kept stays.`;ls.set('dr_uplater',{b:j.build,t:Date.now()});
 weaveUp(upPage('ready','A new Sutras is ready',esc(j.new||''),upLater+upGoB('Install'),v)+`<div class="upg run" data-p="run"><div class="upn"><b>0</b><sup>%</sup></div><p>Weaving in the new Sutras</p></div>`+upPage('woven','It’s woven','One moment.','')+
  upPage('allow','Let Sutras install it','Turn on “Allow from this source”, then come back. It carries on by itself.',upLater+upGoB('Carry on'))+upPage('open','It’s woven','Tap Update on Android’s screen.',upLater+upGoB('Open it again'))+
  upPage('soft','It’s woven','It goes in by itself after you leave Sutras. Nothing to tap.','<button data-k="later" class="go">Good</button>')+upPage('bad','The thread went slack','',upLater+upGoB('Try again')),
  {tick:x=>{const b=UP.el&&$('.upn b',UP.el),n=String(Math.floor(x+.001));if(b&&b.textContent!=n)b.textContent=n;const slow=UP.at=='run'&&UP.to<99&&performance.now()-UP.seen>8000;if(slow!=UP.slow&&UP.el){UP.slow=slow;$('.run p',UP.el).textContent=slow?'The internet is slow just now. Sutras keeps trying.':'Weaving in the new Sutras'}},
   done:()=>{UP.hung=true;buzz(14);sway();setTimeout(()=>{if(UP.at=='run')upStage('woven')},500);setTimeout(upAsk,1500)},gone:()=>{if(UP.live&&UP.got)upAsk()},tap:k=>k=='go'?upGo():sheetOff()});upStage(UP.at)}
/* the finished cloth swings once from its string */
const sway=()=>{const c=UP.el&&$('canvas',UP.el);if(!c||RM.matches)return;const K=[];for(let i=0;i<=60;i++){const s=2.4*i/60;K.push({transform:`rotateX(${i==60?0:(-5*Math.exp(-1.9*s)*Math.sin(5.6*s)).toFixed(2)}deg)`})}c.animate(K,{duration:2400})};
/* the words change; the cloth hangs where it is */
function upStage(a,say){UP.at=a;if(say!=null)UP.say=say;const e=UP.el;if(!e)return;$$('.upg',e).forEach(x=>{const on=x.dataset.p==a;x.classList.toggle('on',on);x.inert=!on});if(a=='bad')$('[data-p=bad] p',e).textContent=UP.say;
 const w=UP.w;if(a=='run'){w.set('run');w.to(UP.to)}else if(a=='ready'||a=='bad')w.set(a);else if(!UP.hung){w.set('hung');UP.hung=true}}
function upGo(){if(UP.live)return;UP.live=true;UP.got=UP.asked=false;UP.seen=performance.now();UP.slow=0;if(UP.at=='ready'||UP.at=='bad'){UP.to=0;upStage('run')}else UP.got=true;
 ls.set('dr_upgo',{b:+UP.j.build,v:UP.j.version,n:UP.j.new||'',t:Date.now()});const m={sha256:String(UP.j.sha256||''),build:+UP.j.build};if(NEWAPP)APP.say('update',{...m,hold:true});else if(UP.got){UP.asked=true;APP.say('update',m)}else upFetch()}
const upPct=v=>{if(v>UP.to){UP.to=v;UP.seen=performance.now()}if(UP.w&&UP.at=='run')UP.w.to(UP.to)};
const upBad=k=>{UP.live=false;upStage('bad',{download:'The download stopped. Check the internet and try again.',damaged:'The file didn’t arrive whole, so it wasn’t opened.',other:'That file isn’t a newer Sutras, so it was left alone.'}[k]||'That didn’t work.')};
/* the file is here and whole: the last rows may go in. With nobody looking there is nothing to wait for */
function upGot(){UP.got=true;UP.to=100;if(!UP.el||UP.at!='run'){upAsk();return}upPct(100);UP.w.to(100)}
function upAsk(){if(!UP.live||!UP.got||UP.asked)return;UP.asked=true;if(NEWAPP)APP.say('updateOpen');else APP.say('update',{sha256:String(UP.j.sha256||''),build:+UP.j.build})}
async function upFetch(){try{const r=await fetch('downloads/sutras-android.apk?b='+UP.j.build,{cache:'no-store'});if(!r.ok||!r.body)throw 0;const all=+UP.j.size||+r.headers.get('content-length')||0,q=r.body.getReader();let n=0;for(;;){const{done,value}=await q.read();if(done)break;n+=value.length;if(all)upPct(Math.min(99,n/all*100))}if(all&&n<all)throw 0;upGot()}catch(e){upBad('download')}}
if(APP.on)APP.when('update',o=>{if(!UP.j){if(o.soft||o.opened)UP.live=false;return}
 if(o.pct!=null){if(!UP.asked)upPct(Math.min(99,o.pct))}if(o.got)upGot();if(o.error)upBad(o.error);
 if(o.allow||o.opened||o.soft){UP.live=false;upStage(o.allow?'allow':o.soft?'soft':'open')}});
/* the first opening of the new one: the cloth hangs there, finished, and says what is new. Once */
function upFin(){const g=obj(ls.get('dr_upgo',{}));if(!+g.b||APP.build<+g.b)return;ls.set('dr_upgo',{});if(Date.now()-g.t>6048e5||APP.go)return;UP.at='fin';weaveUp(upPage('fin','You’re on the new Sutras',esc(g.n||''),'<button data-k="later" class="go">Open today</button>','Version '+esc(APP.version)+'.'),{tap:()=>sheetOff(),gone:()=>{UP.at='ready'}});upStage('fin')}

/* ---- the second version of the app and later: what is open, so Back can follow the finger; the touch under it; what was kept from a notification ---- */
if(NEWAPP){let was=-1;const n=()=>LAY.length+(sheetOn()?1:0),say=()=>{const k=n();if(k!=was){was=k;APP.say('depth',{n:k})}},soon=()=>{setTimeout(say,0);setTimeout(say,420)},push=history.pushState.bind(history);history.pushState=(...a)=>{push(...a);soon()};addEventListener('popstate',soon);soon();
 /* the page goes with the finger, from either edge, and comes back if the finger does */
 let B=null;const put=(e,x)=>{e.style.transform=x?`translate3d(${x}px,0,0)`:''},dimOf=e=>{const m=e.previousElementSibling;return m&&m.classList.contains('dim')?m:null};
 APP.when('back',m=>{if(m.s=='start'){const L=LAY[LAY.length-1];B=RM.matches?null:sheetOn()?{k:'sheet',e:$('.sbx',sheet),full:sheet.classList.contains('full')}:!L?null:L.tab?{k:'tab',e:L.e}:L.e._x.step?{k:'step',e:L.e}:{k:'lay',e:L.e};if(!B||!B.e){B=null;return}B.d=0;B.e.getAnimations().forEach(a=>a.cancel());if(B.k=='tab'){B.e.classList.add('drag');pdim.classList.add('drag')}}
  if(!B)return;const e=B.e,W=innerWidth;
  if(m.s=='move'){const d=B.d=Math.max(0,Math.min(W,m.x));if(B.k=='sheet'){if(B.full)e.style.opacity=1-d/W*.6;else e.style.transform=`translate3d(0,${(d*.45).toFixed(1)}px,0)`}else if(B.k=='step')e._x.step.drag(d);else{put(e,d);if(B.k=='tab')pdim.style.opacity=.6*(1-d/W);else{e.dataset.x=d;const q=dimOf(e);if(q){q.getAnimations().forEach(a=>a.cancel());q.style.opacity=.6*(1-d/W)}}}return}
  if(m.s=='cancel'){const d=B.d,o={duration:240,easing:'cubic-bezier(.2,.8,.2,1)'};if(B.k=='step')e._x.step.rest(d);else if(B.k=='tab'){e.offsetWidth;e.classList.remove('drag');pdim.classList.remove('drag');pdim.style.opacity='';put(e,0)}else if(B.k=='sheet'){const t=e.style.transform,p=e.style.opacity;e.style.transform=e.style.opacity='';e.animate([{transform:t||'none',opacity:p||1},{transform:'none',opacity:1}],o)}else{put(e,0);e.dataset.x=0;e.animate([{transform:`translate3d(${d}px,0,0)`},{transform:'none'}],o);const q=dimOf(e);if(q)q.style.opacity=.6}B=null}
  else if(m.s=='done'){if(B.k=='tab'){e.offsetWidth;e.classList.remove('drag');pdim.classList.remove('drag');pdim.style.opacity='';put(e,0)}B=null}});
 /* left open since yesterday, and the day is already on the phone */
 APP.when('day',m=>take(norm(m.day)));
 APP.when('kept',async m=>{const ok=[];for(const x of m.list||[]){const p=await Promise.race([byId('p:'+x.slice(11),x.slice(0,10)),new Promise(r=>setTimeout(r,6000))]);if(!p)continue;ok.push(x);if(!kept(p.id)){learnPosts([p]);keepSet(p,true);$$('[data-id]').forEach(h=>{if(h._p&&h._p.id==p.id)$$('[data-keep]',h).forEach(k=>{k.classList.add('on');k.setAttribute('aria-pressed',true);$('span',k).textContent='Kept'})})}}if(ok.length)APP.say('keptOk',{list:ok})})}

/* ---- in a browser on Android: the app, in three steps. Add to Home screen stays as the smaller choice ---- */
async function apkSheet(){let j;try{j=await appJson()}catch(e){if(standalone())toast('Couldn’t reach it just now.');else install();return}if(sheetOn())return;
 sheetUp(`<h2 class="ah">Sutras for Android</h2><p class="ap">${mbOf(j)}. It opens full screen, and the briefing plays on with the screen off.</p><ol class="steps">${['Tap Download, then open the file.','If Android asks, allow this browser.','Tap Install, and open Sutras.'].map(x=>`<li>${x}</li>`).join('')}</ol>
 <p class="am">${acIn()?'Sign in there too, and your kept posts and notes come along.':'The app starts empty. Sign in here first, then there, and your kept posts and notes come along.'}</p><div class="sr">${standalone()?'':'<button data-k="home">Add to Home screen</button>'}<a class="go" href="downloads/sutras-android.apk" download="sutras.apk">Download</a></div>`,b=>{b.onclick=e=>{if(e.target.closest('a.go')){buzz(6);toast('It’s on its way. Open it from your downloads.')}else if(e.target.closest('[data-k=home]')){buzz(6);sheetGone(()=>setTimeout(install,60));sheetOff()}}})}
