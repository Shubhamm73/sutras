/* ---------- Listen: one voice reads the reader's own posts, in their order, and the page follows. The scene opens on the pause.
   Between two posts: quiet, then a soft bell and a few words that name what comes ("अब एक श्लोक"), and the next bead on the thread lights.
   data/audio/brief-DATE.json: parts {ch, to, t0, t1, tt, say}. tt is the second the underside starts.
   data/audio/cues/cues.json: {cues: {KIND: [{f, dur, tv}]}}, clips that hold the bell and the words. None yet, or one that won't load: a pause ---------- */
const PL={on:false,play:false,seg:[],i:0,a:null,d:null,open:-1,gap:0};const player=$('#player');
const briefOf=async d=>{const u='data/audio/brief-'+d+'.json';let j=await getJ(u);try{const c=await caches.open('sutras-audio');if(j)c.put(u,new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}}));else{const m=await c.match(u);j=m?await m.json():null}}catch(e){}return j&&Array.isArray(j.parts)?j:null};
/* ---- the cues ---- */
const CUEDIR='data/audio/cues/';let CUES=null;const CUEB={};
const cuesOf=()=>CUES||(CUES=(async()=>{let j=await getJ(CUEDIR+'cues.json');try{const c=await caches.open('sutras-audio');if(j)c.put(CUEDIR+'cues.json',new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}}));else{const m=await c.match(CUEDIR+'cues.json');j=m?await m.json():null}}catch(e){}const c=j&&isObj(j.cues)?j.cues:null;if(!c)CUES=null;return c})());
/* the clips this reading will use, fetched while the greeting plays: ready the moment they are due, and kept with the recording for offline */
async function cuesReady(C){PL.C=C;if(!C)return;PL.cue=PL.seg.map(s=>s.n>=0&&s.n<LIST.length?cueFor(C,LIST[s.n],s.n):null);const F=new Set(['bell.mp3',...PL.cue.filter(Boolean).map(x=>x.f)]);let k=null;try{k=await caches.open('sutras-audio')}catch(e){}
 for(const f of F){if(CUEB[f]||!PL.on)continue;try{let r=k&&await k.match(CUEDIR+f);if(!r){r=await fetch(CUEDIR+f);if(!r.ok)continue;if(k)await k.put(CUEDIR+f,r.clone())}CUEB[f]=URL.createObjectURL(await r.blob())}catch(e){}}}
function cueFor(C,p,n){if(!C||!p)return null;if(p.L)return{f:'bell.mp3',dur:2.2};const L=C['world/'+p.corner]&&p.sub=='world'?C['world/'+p.corner]:C[p.sub]||C[Object.keys(WASSUB).find(o=>WASSUB[o]==p.sub)];if(!Array.isArray(L)||!L.length)return null;const u=PL.used||(PL.used={});let k=(hash(PL.d+'|'+p.sub)+n)%L.length;if(L.length>1&&u[p.sub]===k)k=(k+1)%L.length;u[p.sub]=k;const x=L[k];return x&&typeof x.f=='string'&&/^[\w-]+\.(mp3|ogg|m4a)$/.test(x.f)?x:null}
const later2=(f,ms)=>{const g=PL.gap;PL.w=setTimeout(()=>{if(PL.on&&PL.gap===g&&g)f()},ms)};
let gapN=0;
/* from one part to the next. After a sad one the quiet is longer, before the bell says anything */
const easeOf=(S,i)=>{const q=S[i-1],p=q&&q.n>=0&&q.n<LIST.length&&LIST[q.n];return p&&p.mood=='grim'?1800:0};
function nextPart(i){const n=PL.seg[i];if(!n){stop();return}clearTimeout(PL.w);clearTimeout(PL.z);PL.z=0;PL.gap=++gapN;PL.held=0;PL.to=i;PL.a.pause();PL.i=i;PL.open=-1;const p=n.n>=0&&n.n<LIST.length?LIST[n.n]:null,first=!PL.seg.slice(0,i).some(x=>x.n>=0);
 follow(n,0);bar();media();pp();
 const go=()=>{PL.gap=0;PL.a.currentTime=n.t0;PL.a.playbackRate=rateOf();PL.a.play().catch(()=>{PL.play=false;pp()})},bead=()=>{ring(i)},ease=easeOf(PL.seg,i);PL.go=go;
 if(SET.bell===false||!p){later2(()=>{if(p)bead();go()},(p?1200:900)+ease);return}
 const x=first?{f:'bell.mp3',dur:2.2}:PL.cue&&PL.cue[i]||cueFor(PL.C,p,n.n);if(!x||!PL.C){later2(()=>{bead();later2(go,850)},650+ease);return}
 const c=PL.c||(PL.c=new Audio);c.src=CUEB[x.f]||CUEDIR+x.f;c.muted=false;c.playbackRate=rateOf();let done=0;const end=()=>{if(done)return;done=1;c.onended=c.onerror=null;later2(go,350)};
 later2(()=>{bead();c.onended=end;c.onerror=end;const pr=c.play();if(pr)pr.catch(end);/* a clip that hangs never stops the reading */later2(end,((+x.dur||3)+2.5)*1000/rateOf())},600+ease)}
const rateOf=()=>[.88,1,1.15][{s:0,f:2}[SET.rate]??1];
/* the bead lights: on the player's thread, and on the page */
function ring(i){const b=$$('.pb',player)[i];if(b){b.classList.add('on');if(!RM.matches)b.animate([{transform:'scale(.4)'},{transform:'scale(2.3)',offset:.3},{transform:'none'}],{duration:900,easing:'ease-out'})}const s=PL.seg[i],a=s&&s.n>=0&&artOf(s.n);if(a&&!RM.matches){const t=$('.top',a);t.animate([{opacity:.45},{opacity:1}],{duration:900,easing:'ease-out'})}buzz(5)}
const toggle=()=>{if(PL.nat){PL.play=!PL.play;PL.play?PL.a.play():PL.a.pause();pp();return}if(PL.gap){if(PL.held){PL.held=0;PL.play=true;PL.go()}else{PL.held=1;PL.play=false;PL.gap=++gapN;clearTimeout(PL.w);if(PL.c)PL.c.pause()}pp();return}PL.play?PL.a.pause():PL.a.play().catch(()=>{})};
const HUSH='data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA'+'gICA'.repeat(267);
/* the parts of a reading, in the reader's own order; null when there are too few */
function segsOf(J){const at=new Map(J.parts.filter(x=>x.to).map(x=>[x.to,x])),S=[],hi=J.parts.find(x=>/^(hello|open)$/.test(x.ch)),by=J.parts.find(x=>/^(bye|close|end)$/.test(x.ch));
 if(hi)S.push({...hi,n:-1});LIST.forEach((p,i)=>{const x=at.get(p.key);if(x)S.push({...x,n:i})});if(by)S.push({...by,n:LIST.length});return S.filter(x=>x.n>=0&&x.n<LIST.length).length<3?null:S}
async function listen(){if(PL.on){toggle();return}
 const d=DAY&&DAY.date;if(!d)return;if(LAY.length)history.go(-LAY.length);if(APP.on){appListen(d);return}
 /* the sound must start inside the tap, or phones refuse it: a breath of silence starts there, and the recording takes its place as soon
    as the parts list says which one it is. Its size stands in its address, so new times never meet an older sound */
 const a=PL.a||(PL.a=new Audio);a.preload='auto';a.src=HUSH;a.loop=true;PL.on=true;PL.gap=0;PL.used={};PL.C=null;PL.cue=null;
 /* the bell's own player is woken inside the same tap */
 if(!PL.c){PL.c=new Audio(CUEDIR+'bell.mp3');PL.c.preload='auto'}PL.c.muted=true;PL.c.onended=PL.c.onerror=null;{const q=PL.c.play();if(q)q.then(()=>{if(!PL.gap){PL.c.pause();PL.c.currentTime=0}}).catch(()=>{})}PL.d=d;PL.i=0;PL.seg=[];PL.open=-1;PL.wait=true;bar();navPaint();const pr=a.play();a.muted=true;if(pr)pr.catch(()=>{});
 const J=await briefOf(d);if(!PL.on)return;if(!J){stop();toast('There’s no recording for this one yet.');return}
 dayUp();const S=segsOf(J);if(!S){stop();toast('There’s no recording for this one yet.');return}
 PL.seg=S;faces();const base='data/audio/brief-'+d+'.mp3',url=base+(+J.size||+J.dur?'?v='+(+J.size||+J.dur):'');a.loop=false;a.src=url;{const q=a.play();if(q)q.catch(()=>{})}cuesOf().then(cuesReady).catch(()=>{});
 const go=()=>{a.muted=false;seg(0)};
 /* a server that can't serve parts of a file: take the whole recording first (it is kept for offline too) */
 const whole=async()=>{let r=null;try{const c=await caches.open('sutras-audio');r=await c.match(url);if(!r){r=await fetch(url);if(r.ok)await c.put(url,r.clone())}/* an older reading of the same day goes */for(const k of await c.keys())if(k.url.split('?')[0].endsWith(base)&&!k.url.endsWith(url))c.delete(k)}catch(e){r=await fetch(url).catch(()=>null)}return r&&r.ok?URL.createObjectURL(await r.blob()):null};
 const ready=()=>new Promise((y,n)=>{if(a.readyState>=1)return y();if(a.error)return n();a.addEventListener('loadedmetadata',y,{once:true});a.addEventListener('error',n,{once:true});setTimeout(n,9000)});
 try{await ready();const k=a.seekable;if(!k.length||k.end(k.length-1)<S[S.length-1].t0)throw 0;go();idle(whole)}
 catch(e){const b=await whole().catch(()=>null);if(!PL.on)return;if(!b){stop();toast('The recording needs the internet the first time.');return}a.src=b;PL.blob=b;try{await ready()}catch(x){}a.play().catch(()=>{});go()}}
function seg(i){const s=PL.seg[i];if(!s){stop();return}clearTimeout(PL.w);clearTimeout(PL.z);PL.z=0;PL.gap=0;if(PL.c&&!PL.c.muted)PL.c.pause();PL.a.playbackRate=rateOf();$$('.pb',player).forEach((b,k)=>b.classList.toggle('on',k<=i));PL.i=i;PL.open=-1;PL.a.currentTime=s.t0;PL.wait=false;follow(s,0);bar();media()}
const artOf=n=>home.querySelectorAll('article.post:not(.sent)')[n];
function follow(s,open){if(LAY.length||document.hidden)return;if(s.n<0){glide(0,600);return}const a=artOf(s.n);if(!a){const e=$('.end',home);if(e)glide(open?openY(e):goTop(e),1200);return}$$('.now',home).forEach(x=>x.classList.remove('now'));a.classList.add('now');fill($('.box',a),a._o);glide(open?openY(a):goTop(a),open?1700:1100)}
document.addEventListener('visibilitychange',()=>{if(PL.on&&!document.hidden&&PL.seg[PL.i])follow(PL.seg[PL.i],PL.open==PL.i)});
function endPart(){const s=PL.seg[PL.i],p=s.n>=0&&LIST[s.n];if(p){if(!p.L)markRead(p);markHeard(p)}nextPart(PL.i+1)}
function tick(){const a=PL.a;if(!PL.on||PL.wait||!PL.seg.length)return;if(PL.nat)natTick();const s=PL.seg[PL.i],t=a.currentTime,tt=s.tt||s.t0+(s.t1-s.t0)*.38;
 if(!PL.gap){if(PL.open!=PL.i&&s.n>=0&&t>=tt-.7){PL.open=PL.i;follow(s,1)}
  /* the last quarter second is timed, so not a sound of the next part is heard before its bell */
  const left=PL.nat?1:(s.t1-.03-t)/a.playbackRate;if(left<=0){endPart();return}if(left<.3&&!PL.z&&PL.play){const i=PL.i;PL.z=setTimeout(()=>{PL.z=0;if(PL.on&&!PL.gap&&PL.i==i&&PL.play)endPart()},left*1000)}}
 const f=$('.pf',player);if(f){const D=PL.D||(PL.D=PL.seg.reduce((x,q)=>x+q.t1-q.t0,0)),g=PL.seg.slice(0,PL.i).reduce((x,q)=>x+q.t1-q.t0,0)+(PL.gap?0:Math.min(s.t1-s.t0,Math.max(0,t-s.t0)));const k=Math.min(1,g/D);f.style.transform=`translate3d(${((k-1)*100).toFixed(2)}%,0,0)`;f.firstChild.style.transform=`translate3d(${((1-k)*100).toFixed(2)}%,0,0)`;const w=$('.pw',player);if(w)w.style.transform=`translate3d(${(k*player.clientWidth).toFixed(1)}px,0,0)`}}
function stop(told){if(PL.nat){PL.nat=false;NAT.no++;PL.a=null;if(told!==1)APP.say('ear',{do:'stop'})}PL.on=false;PL.play=false;PL.gap=0;PL.D=0;clearTimeout(PL.w);clearTimeout(PL.z);PL.z=0;clearInterval(PL.t);if(PL.c)PL.c.pause();if(PL.a){PL.a.pause();PL.a.muted=false}if(PL.blob){URL.revokeObjectURL(PL.blob);PL.blob=null}$$('.now',home).forEach(x=>x.classList.remove('now'));player.classList.remove('up');setTimeout(()=>{if(!PL.on){player.hidden=true;player.innerHTML=''}},240);document.documentElement.classList.remove('pl');navPaint();facesSoon();try{navigator.mediaSession.playbackState='none'}catch(e){}}
function bar(){const s=PL.seg[PL.i],p=s&&s.n>=0&&LIST[s.n],t=p?p.top:s&&s.n>=LIST.length?'Until tomorrow':PL.wait?'One moment':'Good morning';
 if(player.hidden||!player.firstChild){player.hidden=false;player.innerHTML=`<div class="pl0"></div><div class="pf"><i></i></div><div class="pbs"></div><svg class="pw" viewBox="0 0 34 14" aria-hidden="true"><path d="M1 7c3 0 3-5 6-5s3 10 6 10 3-10 6-10 3 8 6 8 3-3 8-3"/></svg><button data-p="t" aria-label="Pause">${ic('pause')}</button><button class="pt" data-p="g"><small></small><span></span></button><button data-p="b" aria-label="The post before">${ic('back')}</button><button data-p="n" aria-label="The next post">${ic('next')}</button><button data-p="x" aria-label="Stop">${ic('x')}</button>`;requestAnimationFrame(()=>player.classList.add('up'));document.documentElement.classList.add('pl');clearInterval(PL.t);PL.t=setInterval(tick,120);
  if(!PL.nat){PL.a.onplay=()=>{PL.play=true;pp()};PL.a.onpause=()=>{if(PL.gap)return;PL.play=false;pp()};PL.a.onended=()=>{if(PL.on&&!PL.gap)endPart()}}}
 const bs=$('.pbs',player);if(PL.seg.length&&!bs.firstChild){const D=PL.D=PL.seg.reduce((x,q)=>x+q.t1-q.t0,0);let g=0;bs.innerHTML=PL.seg.map((q,i)=>{const x=g/D*100;g+=q.t1-q.t0;const z=q.n>=0&&LIST[q.n];return `<i class="pb${i<=PL.i&&!PL.gap?' on':''}" style="left:${x.toFixed(2)}%"${z?'':' hidden'}></i>`}).join('')}
 const w=$('.pt span',player);if(w.textContent!=t){w.textContent=t;$('.pt small',player).textContent=p?kindName(p):'Today’s briefing';if(!RM.matches)w.parentNode.animate([{opacity:0},{opacity:1}],{duration:320})}}
const pp=()=>{const b=$('[data-p=t]',player);if(b){b.innerHTML=ic(PL.play?'pause':'play');b.setAttribute('aria-label',PL.play?'Pause':'Play')}player.classList.toggle('run',PL.play&&!PL.gap);try{navigator.mediaSession.playbackState=PL.play?'playing':'paused'}catch(e){}};
const jump=d=>{if(PL.wait)return;if(PL.nat){APP.say('ear',{do:d<0?'back':'next'});return}const s=PL.seg[PL.i];if(d<0)seg(!PL.gap&&s&&PL.a.currentTime-s.t0>4?PL.i:Math.max(0,PL.i-1));else seg(PL.i+1);if(PL.on&&!PL.play)PL.a.play().catch(()=>{})};
player.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;buzz(5);const k=b.dataset.p;if(k=='t')toggle();else if(k=='n')jump(1);else if(k=='b')jump(-1);else if(k=='x')stop();else{const s=PL.seg[PL.i];if(LAY.length)history.go(-LAY.length);setTimeout(()=>s&&follow(s,PL.open==PL.i),60)}});
function media(){if(PL.nat||!('mediaSession' in navigator))return;const s=PL.seg[PL.i],p=s&&s.n>=0&&LIST[s.n];try{navigator.mediaSession.metadata=new MediaMetadata({title:p?p.top:'Sutras',artist:p?kindName(p):'Today’s briefing',album:'Sutras',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});const H=(k,f)=>navigator.mediaSession.setActionHandler(k,f);H('play',()=>PL.gap||!PL.play?toggle():0);H('pause',()=>PL.play?toggle():0);H('nexttrack',()=>jump(1));H('previoustrack',()=>jump(-1));H('stop',stop)}catch(e){}}
/* the screen stays awake while it reads to you */
let wake=null;const wakeOn=async()=>{if(APP.on)return;/* the app does this itself */try{if(PL.play&&!wake&&!document.hidden&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}else if(!PL.play&&wake){wake.release();wake=null}}catch(e){}};setInterval(wakeOn,3000);
