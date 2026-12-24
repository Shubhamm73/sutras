/* ---------- Listen: one voice reads the reader's own twelve, in their order, and the page follows. The scene opens on the pause ----------
   data/audio/brief-DATE.json: parts {ch, to, t0, t1, tt, say}. tt is the second the underside starts. */
const PL={on:false,play:false,seg:[],i:0,a:null,d:null,open:-1};const player=$('#player');
const briefOf=async d=>{const u='data/audio/brief-'+d+'.json';let j=await getJ(u);try{const c=await caches.open('sutras-audio');if(j)c.put(u,new Response(JSON.stringify(j),{headers:{'content-type':'application/json'}}));else{const m=await c.match(u);j=m?await m.json():null}}catch(e){}return j&&Array.isArray(j.parts)?j:null};
async function listen(){if(PL.on){PL.play?PL.a.pause():PL.a.play().catch(()=>{});return}
 const d=DAY&&DAY.date;if(!d)return;if(LAY.length)history.go(-LAY.length);
 /* the sound must start inside the tap, or phones refuse it; the parts list follows a moment later */
 const a=PL.a||(PL.a=new Audio);a.preload='auto';const url='data/audio/brief-'+d+'.mp3';a.src=url;PL.on=true;PL.d=d;PL.i=0;PL.seg=[];PL.open=-1;PL.wait=true;bar();navPaint();const pr=a.play();a.muted=true;if(pr)pr.catch(()=>{});
 const J=await briefOf(d);if(!PL.on)return;if(!J){stop();toast('There’s no recording for this one yet.');return}
 const at=new Map(J.parts.filter(x=>x.to).map(x=>[x.to,x])),S=[],hi=J.parts.find(x=>/^(hello|open)$/.test(x.ch)),by=J.parts.find(x=>/^(bye|close|end)$/.test(x.ch));
 if(hi)S.push({...hi,n:-1});LIST.forEach((p,i)=>{const x=at.get(p.key);if(x)S.push({...x,n:i})});if(by)S.push({...by,n:LIST.length});if(S.filter(x=>x.n>=0&&x.n<LIST.length).length<3){stop();toast('There’s no recording for this one yet.');return}
 PL.seg=S;
 const go=()=>{a.muted=false;seg(0)};
 /* a server that can't serve parts of a file: take the whole recording first (it is kept for offline too) */
 const whole=async()=>{let r=null;try{const c=await caches.open('sutras-audio');r=await c.match(url);if(!r){r=await fetch(url);if(r.ok)await c.put(url,r.clone())}}catch(e){r=await fetch(url).catch(()=>null)}return r&&r.ok?URL.createObjectURL(await r.blob()):null};
 const ready=()=>new Promise((y,n)=>{if(a.readyState>=1)return y();a.addEventListener('loadedmetadata',y,{once:true});a.addEventListener('error',n,{once:true});setTimeout(n,9000)});
 try{await ready();const k=a.seekable;if(!k.length||k.end(k.length-1)<S[S.length-1].t0)throw 0;go();idle(whole)}
 catch(e){const b=await whole().catch(()=>null);if(!PL.on)return;if(!b){stop();toast('The recording needs the internet the first time.');return}a.src=b;PL.blob=b;try{await ready()}catch(x){}a.play().catch(()=>{});go()}}
function seg(i){const s=PL.seg[i];if(!s){stop();return}PL.i=i;PL.open=-1;PL.a.currentTime=s.t0;PL.wait=false;follow(s,0);bar();media()}
const artOf=n=>home.querySelectorAll('article.post:not(.sent)')[n];
function follow(s,open){if(LAY.length||document.hidden)return;if(s.n<0){glide(0,600);return}const a=artOf(s.n);if(!a){const e=$('.end',home);if(e)glide(open?openY(e):goTop(e),1200);return}$$('.now',home).forEach(x=>x.classList.remove('now'));a.classList.add('now');fill($('.box',a),a._o);glide(open?openY(a):goTop(a),open?1700:1100)}
function tick(){const a=PL.a;if(!PL.on||PL.wait||!PL.seg.length)return;const s=PL.seg[PL.i],t=a.currentTime;const tt=s.tt||s.t0+(s.t1-s.t0)*.38;
 if(PL.open!=PL.i&&s.n>=0&&t>=tt-.7){PL.open=PL.i;follow(s,1)}
 if(t>=s.t1-.03){const p=s.n>=0&&LIST[s.n];if(p)markRead(p);const n=PL.seg[PL.i+1];if(!n){stop();return}
  /* the next part in this reader's order is often elsewhere in the recording */
  if(Math.abs(n.t0-s.t1)<1.5&&n.t0>=s.t1){PL.i++;PL.open=-1;follow(n,0);bar();media()}else seg(PL.i+1)}
 const f=$('.pf',player);if(f){const D=PL.seg.reduce((x,q)=>x+q.t1-q.t0,0),g=PL.seg.slice(0,PL.i).reduce((x,q)=>x+q.t1-q.t0,0)+Math.max(0,t-PL.seg[PL.i].t0);f.style.transform=`scaleX(${Math.min(1,g/D).toFixed(4)})`}}
function stop(){PL.on=false;PL.play=false;clearInterval(PL.t);if(PL.a){PL.a.pause();PL.a.muted=false}if(PL.blob){URL.revokeObjectURL(PL.blob);PL.blob=null}$$('.now',home).forEach(x=>x.classList.remove('now'));player.classList.remove('up');setTimeout(()=>{if(!PL.on){player.hidden=true;player.innerHTML=''}},240);document.documentElement.classList.remove('pl');navPaint();try{navigator.mediaSession.playbackState='none'}catch(e){}}
function bar(){const s=PL.seg[PL.i],p=s&&s.n>=0&&LIST[s.n],t=p?(p.line||p.top):s&&s.n>=LIST.length?'Until tomorrow':PL.wait?'One moment':'Good morning';
 if(player.hidden||!player.firstChild){player.hidden=false;player.innerHTML=`<div class="pf"></div><button data-p="t" aria-label="Pause">${ic('pause')}</button><button class="pt" data-p="g"></button><button data-p="n" aria-label="Next">${ic('next')}</button><button data-p="x" aria-label="Stop">${ic('x')}</button>`;requestAnimationFrame(()=>player.classList.add('up'));document.documentElement.classList.add('pl');clearInterval(PL.t);PL.t=setInterval(tick,120);
  PL.a.onplay=()=>{PL.play=true;pp()};PL.a.onpause=()=>{PL.play=false;pp()};PL.a.onended=()=>{if(PL.on)stop()}}
 $('.pt',player).textContent=t}
const pp=()=>{const b=$('[data-p=t]',player);if(b){b.innerHTML=ic(PL.play?'pause':'play');b.setAttribute('aria-label',PL.play?'Pause':'Play')}try{navigator.mediaSession.playbackState=PL.play?'playing':'paused'}catch(e){}};
player.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;buzz(5);const k=b.dataset.p;if(k=='t')PL.play?PL.a.pause():PL.a.play().catch(()=>{});else if(k=='n')seg(PL.i+1);else if(k=='x')stop();else{const s=PL.seg[PL.i];if(LAY.length)history.go(-LAY.length);setTimeout(()=>s&&follow(s,PL.open==PL.i),60)}});
function media(){if(!('mediaSession' in navigator))return;const s=PL.seg[PL.i],p=s&&s.n>=0&&LIST[s.n];try{navigator.mediaSession.metadata=new MediaMetadata({title:p?p.top:'Sutras',artist:'Sutras',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});const H=(k,f)=>navigator.mediaSession.setActionHandler(k,f);H('play',()=>PL.a.play());H('pause',()=>PL.a.pause());H('nexttrack',()=>seg(PL.i+1));H('previoustrack',()=>seg(Math.max(0,PL.a.currentTime-PL.seg[PL.i].t0>4?PL.i:PL.i-1)));H('stop',stop)}catch(e){}}
/* the screen stays awake while it reads to you */
let wake=null;const wakeOn=async()=>{try{if(PL.play&&!wake&&!document.hidden&&navigator.wakeLock){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}else if(!PL.play&&wake){wake.release();wake=null}}catch(e){}};setInterval(wakeOn,3000);
