/* ---------- Listen, in the Android app: the phone plays the whole reading itself (android/.../Ear.kt), so it runs on with the screen off, and the
   page only shows where it is. The same parts, the same quiet, bell and words as in 34, laid out beforehand as one list ---------- */
const NAT={pos:0,at:0,play:false,rate:1,parts:[],rung:-1};
const natPos=()=>NAT.pos+(NAT.play?(performance.now()-NAT.at)*NAT.rate:0);
/* what 34 asks of its own player, answered by the phone's */
const NATA={get currentTime(){const s=PL.seg[PL.i],q=NAT.parts[PL.i];return s&&q?s.t0+Math.max(0,natPos()-q.gap)/1000:0},set currentTime(v){},get playbackRate(){return NAT.rate},set playbackRate(v){NAT.pos=natPos();NAT.at=performance.now();NAT.rate=v;APP.say('ear',{do:'rate',rate:v})},play(){APP.say('ear',{do:'play'});return Promise.resolve()},pause(){APP.say('ear',{do:'pause'})}};
function natParts(S,C){PL.used={};return S.map((s,i)=>{const p=s.n>=0&&s.n<LIST.length?LIST[s.n]:null,first=!S.slice(0,i).some(x=>x.n>=0),o={key:p?p.key:'',title:p?p.top:s.n<0?'Good morning':'Until tomorrow',kind:p?kindName(p):'Today’s briefing',t0:s.t0,t1:s.t1,cue:'',cueDur:0,before:0,after:0};
  if(!i)return{...o,gap:0};if(SET.bell===false||!p){o.before=p?1200:900}else{const x=first?{f:'bell.mp3',dur:2.2}:cueFor(C,p,s.n);if(!x||!C)o.before=1500;else{o.before=600;o.after=350;o.cue=CUEDIR+x.f;o.cueDur=+x.dur||3}}o.before+=easeOf(S,i);
  return{...o,gap:o.before+o.after+o.cueDur*1000}})}
const natUrl=(d,J)=>'data/audio/brief-'+d+'.mp3'+(+J.size||+J.dur?'?v='+(+J.size||+J.dur):'');
const natOn=d=>{PL.nat=true;PL.on=true;PL.play=true;PL.gap=0;PL.d=d;PL.D=0;PL.i=0;PL.seg=[];PL.open=-1;PL.wait=true;PL.a=NATA;NAT.rung=-1;NAT.play=false;NAT.pos=0;NAT.rate=rateOf()};
async function appListen(d){natOn(d);bar();navPaint();pp();const no=NAT.no=(NAT.no||0)+1,J=await briefOf(d);if(!PL.on||no!=NAT.no)return;if(J)dayUp();const S=J&&segsOf(J);if(!S){stop();toast('There’s no recording for this one yet.');return}
 const C=await cuesOf().catch(()=>null);if(!PL.on||no!=NAT.no)return;PL.seg=S;NAT.parts=natParts(S,C);APP.say('ear',{do:'start',audio:natUrl(d,J),rate:rateOf(),parts:NAT.parts})}
/* where the reading is, told by the phone at every change */
function natHeard(m){if(m.done)for(const k of m.done){const p=LIST.find(x=>x.key===k);if(p){if(!p.L)markRead(p);markHeard(p)}}
 if(m.err){if(PL.on){stop(1);toast('The recording needs the internet the first time.')}return}if(m.end){if(PL.on)stop(1);return}
 if(!PL.on){if(m.again)natAgain(m);return}if(!PL.seg.length)return;
 const was=PL.i,wait=PL.wait;NAT.pos=m.pos;NAT.at=performance.now();NAT.play=m.play;PL.play=m.play;PL.wait=false;
 if(m.i!=was||wait){PL.i=m.i;PL.open=-1;NAT.rung=-1;const s=PL.seg[m.i];if(s)follow(s,0);bar()}
 natTick();$$('.pb',player).forEach((b,k)=>b.classList.toggle('on',k<m.i||k==m.i&&!PL.gap));pp()}
/* the page was opened again while the reading ran on */
async function natAgain(m){const d=(/brief-(\d{4}-\d\d-\d\d)/.exec(m.audio)||[])[1];if(!DAY||DAY.date!=d){APP.say('ear',{do:'stop'});return}natOn(d);const J=await briefOf(d);if(J)dayUp();const S=J&&segsOf(J),C=await cuesOf().catch(()=>null),P=S?natParts(S,C):[];
 if(!S||P.map(x=>x.key).join()!=m.keys.join()){stop();return}PL.seg=S;NAT.parts=P;navPaint();natHeard({...m,again:0})}
function natTick(){const q=NAT.parts[PL.i];if(!q||PL.wait)return;const t=natPos(),g=t<q.gap?1:0;if(g!=PL.gap){PL.gap=g;player.classList.toggle('run',PL.play&&!g)}if(q.key&&NAT.rung!=PL.i&&t>=q.before){NAT.rung=PL.i;if(g)ring(PL.i)}}
if(APP.on)APP.when('ear',natHeard);
