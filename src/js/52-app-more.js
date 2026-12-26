/* ---------- the Android app: Back, a tapped notification, its two notifications, a newer app. And, in a browser on Android, the way to get it ---------- */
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
/* DATE: Home, on that day's edition. DATE.KEY: that post, over Home, so Back goes to Home. Nothing is loaded again */
async function appGo(to){const d=to.slice(0,10),key=to.slice(11),n=LAY.length+(sheetOn()?1:0);
 if(n){SWIPED=true;const w=new Promise(r=>addEventListener('popstate',()=>setTimeout(r,30),{once:true}));history.go(-n);await Promise.race([w,new Promise(r=>setTimeout(r,700))])}
 if(DAWN.off)DAWN.off();
 if(!DAY||DAY.date<d){const F=norm(await Promise.race([getJ('data/latest.json?full=1&t='+Date.now(),{cache:'no-store'}),new Promise(r=>setTimeout(r,6000))]));if(F&&(!DAY||F.date>DAY.date)){PEND=null;scrollTo(0,0);await open1(F)}}
 if(!key){scrollTo(0,0);navShow(true);return}
 const p=await Promise.race([byId('p:'+key,d),new Promise(r=>setTimeout(r,6000))]);if(!p){toast('That story needs the internet.');return}
 opening=-1e4;storyOpen(p)}
/* the page stands: what was tapped is opened first, then the app takes its cover away */
async function appReady(){APP.say('hi',{go:APP.go});appSeen();const g=APP.go;if(g)try{await appGo(g)}catch(e){}APP.go='';requestAnimationFrame(()=>requestAnimationFrame(()=>APP.say('ready')));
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
const appRow=()=>APP.on?btnRow('upd','Check for updates','Version '+esc(APP.version)+'.'):ANDR?btnRow('apk','Get the Android app','Full screen, and the briefing plays on with the screen off.'):standalone()?'':btnRow('inst','Install Sutras','Opens full screen, like any other app.');
document.addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(!b)return;const k=b.dataset.s;if(k=='upd')upLook(1);else if(k=='apk')apkSheet();else if(k=='ntphone')APP.say('notes',{do:'phone'})});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.s;if(k&&k.startsWith('nt_'))APP.say('notes',{do:'set',k:k.slice(3),on:e.target.checked})});

/* ---- a newer app. The number and the thread don't jump with the reports of the download: they follow the last one with a soft spring that takes its
   pace from how often reports come. It is never ahead of what has arrived, never goes back, and says 100 only when the whole file is here ---- */
const UP={j:null,at:'ready',say:'',x:0,v:0,to:0,gap:300,k:.2,seen:0,live:false,last:0,el:null,f:0,t:0,end:null,slow:false,shown:false},mbOf=j=>+j.size?(Math.max(1,Math.round(j.size/1e5))/10).toFixed(1)+' MB':'';
const appJson=async()=>{const r=await fetch('downloads/sutras-android.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();if(!(+j.build>0))throw 0;return j};
async function upLook(by){if(!APP.on)return;if(by&&UP.live){upSheet();return}if(!by&&(performance.now()-UP.last<20000&&UP.last||navigator.onLine===false))return;UP.last=performance.now();let j;try{j=await appJson()}catch(e){if(by)toast('Couldn’t look just now. Try again with the internet on.');return}
 if(!(+j.build>APP.build)){if(by)toast('You have the newest Sutras.');return}UP.j=j;if(!UP.live)UP.at='ready';if(by){if(!sheetOn())upSheet();return}
 const l=obj(ls.get('dr_uplater',{}));if(l.b==j.build&&Date.now()-l.t<864e5||UP.wait||UP.shown)return;UP.wait=1;whenCalm(()=>'yes',()=>{UP.wait=0;UP.shown=true;upSheet()})}
function upSheet(){ls.set('dr_uplater',{b:UP.j.build,t:Date.now()});sheetUp('<div class="upd"></div>',b=>{UP.el=$('.upd',b);sheetGone(()=>{UP.el=null;cancelAnimationFrame(UP.f);UP.f=0});UP.el.onclick=e=>{const k=e.target.closest('[data-k]');if(!k)return;buzz(6);k.dataset.k=='go'?upGo():sheetOff()};upDraw()})}
function upDraw(){const e=UP.el;if(!e)return;const a=UP.at,j=UP.j,run=a=='run';e.className='upd '+a;
 const T={ready:'A new Sutras is ready',run:'Bringing it in',allow:'Let Sutras install it',open:'Tap Update on Android’s screen',bad:UP.say}[a],D={ready:j.new||'',run:'',allow:'Turn on “Allow from this source”, then come back. It carries on by itself.',open:'It goes in over this one.',bad:''}[a];
 e.innerHTML=`<h2 class="ah">${esc(T)}</h2><p class="ap">${esc(D)}</p><p class="am"><span>Version ${esc(j.version)}${mbOf(j)?', '+mbOf(j):''}. Everything you kept, and your sign-in, stay.</span></p><div class="upt" aria-hidden="true"><i class="up0"></i><div class="upf"><i></i></div><b></b><span></span></div><p class="aw">The internet is slow just now. Sutras keeps trying.</p><div class="sr"><button data-k="later">${run?'Hide':'Later'}</button><button data-k="go" class="go"${run?' disabled':''}>${{ready:'Install',run:'Install',allow:'Carry on',open:'Open it again',bad:'Try again'}[a]}</button></div>`;upPut();if(run)upRun()}
function upPut(){const e=UP.el;if(!e)return;const x=Math.max(0,Math.min(100,UP.x)),w=$('.upt',e).clientWidth,f=$('.upf',e);f.style.transform=`translate3d(${(x-100).toFixed(3)}%,0,0)`;f.firstChild.style.transform=`translate3d(${(100-x).toFixed(3)}%,0,0)`;$('.upt b',e).style.transform=`translate3d(${(w*x/100).toFixed(2)}px,0,0)`;const n=Math.floor(x+.001)+'%',s=$('.upt span',e);if(s.textContent!=n)s.textContent=n}
function upStep(t){UP.f=0;if(!UP.el||UP.at!='run')return;const n=performance.now(),d=Math.min(.1,Math.max(0,(t-(UP.t||t))/1000));UP.t=t;const full=UP.to>=100,aim=full?.09:Math.max(.2,Math.min(4,UP.gap*.00055));UP.k=full?aim:UP.k+(aim-UP.k)*Math.min(1,d*3);
 const w=1/UP.k,e=UP.x-UP.to,c=Math.min(0,UP.v+w*e),q=Math.exp(-w*d);UP.x=Math.min(UP.to,UP.to+(e+c*d)*q);UP.v=Math.max(0,(c-w*(e+c*d))*q);if(full&&UP.x>99.7)UP.x=100;if(RM.matches)UP.x=UP.to;upPut();
 const slow=!full&&n-UP.seen>Math.max(8000,3*UP.gap);if(slow!=UP.slow){UP.slow=slow;UP.el.classList.toggle('slow',slow)}if(UP.x>=100&&UP.end){setTimeout(UP.end,90);return}UP.f=requestAnimationFrame(upStep)}
const upRun=()=>{if(!UP.f&&UP.at=='run'&&UP.el){UP.t=0;UP.f=requestAnimationFrame(upStep)}};
function upGo(){if(UP.live)return;UP.live=true;UP.end=null;UP.seen=performance.now();UP.gap=300;UP.k=.2;UP.slow=false;if(UP.at=='ready'||UP.at=='bad'){UP.x=UP.v=UP.to=0;UP.at='run';upDraw()}APP.say('update',{sha256:String(UP.j.sha256||''),build:+UP.j.build})}
function upStage(a,say){cancelAnimationFrame(UP.f);UP.f=0;UP.at=a;UP.say=say||'';upDraw()}
if(APP.on)APP.when('update',o=>{const n=performance.now();if(!UP.j)return;
 if(o.pct!=null){if(UP.at!='run'){UP.x=UP.v=UP.to=0;UP.at='run';upDraw()}if(o.pct>UP.to){UP.gap=UP.gap*.6+Math.min(n-UP.seen,UP.gap*2.5+300)*.4;UP.to=Math.min(100,o.pct)}UP.seen=n;upRun()}
 if(o.error){UP.live=false;upStage('bad',{download:'The download stopped. Check the internet and try again.',damaged:'The file didn’t arrive whole, so it wasn’t opened.',other:'That file isn’t a newer Sutras, so it was left alone.'}[o.error]||'That didn’t work.')}
 if(o.allow||o.opened){UP.live=false;const end=()=>{if(UP.end!==end)return;UP.end=null;UP.x=100;upStage(o.allow?'allow':'open')};UP.end=end;if(UP.at!='run'||!UP.el||document.hidden)return end();UP.to=100;upRun();setTimeout(end,1600)}});

/* ---- in a browser on Android: the app, in three steps. Add to Home screen stays as the smaller choice ---- */
async function apkSheet(){let j;try{j=await appJson()}catch(e){if(standalone())toast('Couldn’t reach it just now.');else install();return}if(sheetOn())return;
 sheetUp(`<h2 class="ah">Sutras for Android</h2><p class="ap">${mbOf(j)}. It opens full screen, and the briefing plays on with the screen off.</p><ol class="steps">${['Tap Download, then open the file.','If Android asks, allow this browser.','Tap Install, and open Sutras.'].map(x=>`<li>${x}</li>`).join('')}</ol>
 <p class="am">${acIn()?'Sign in there too, and your kept posts and notes come along.':'The app starts empty. Sign in here first, then there, and your kept posts and notes come along.'}</p><div class="sr">${standalone()?'':'<button data-k="home">Add to Home screen</button>'}<a class="go" href="downloads/sutras-android.apk" download="sutras.apk">Download</a></div>`,b=>{b.onclick=e=>{if(e.target.closest('a.go')){buzz(6);toast('It’s on its way. Open it from your downloads.')}else if(e.target.closest('[data-k=home]')){buzz(6);sheetGone(()=>setTimeout(install,60));sheetOff()}}})}
