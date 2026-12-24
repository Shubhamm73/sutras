/* ---------- your own book: the lines you kept, what you wrote, everything saved before; and the quiet page on Sunday ---------- */
const lineOf=s=>s.line||String(s.take||s.t||s.top||'').replace(/\*/g,'');
const keptList=()=>Object.entries(ST.saved).filter(([,s])=>isObj(s)&&lineOf(s)).map(([id,s])=>({id,s,at:+(s._at||s._sv||0)})).sort((a,b)=>b.at-a.at);
const lineBtn=(k)=>{const o=sceneOf({sub:k.s.sub?kindOf(k.s.sub):(TP[k.s.tp]||TP.wis)[1],top:k.s.top||k.s.t||'',turn:[],mood:k.s.mood||'calm',key:k.id,scene:k.s.scene}),c=LIGHTS[o.light2]||'#EFB765';return `<button class="kl" style="--c2:${c}" data-openid="${esc(k.id)}" data-d="${esc(k.s.d||'')}"><b>${esc(lineOf(k.s))}</b>${(k.s.top||k.s.t||'')!=lineOf(k.s)?`<span>${esc(k.s.top||k.s.t||'')}</span>`:''}</button>`};
const monthOf=t=>{const d=IST(t);return MONS[d.getMonth()]+(d.getFullYear()!=IST().getFullYear()?' '+d.getFullYear():'')};
/* what the reader made or gathered, in four parts */
const LIVEK=/^(shloka|shastra|man)$/,kindOfKept=s=>s.sub?kindOf(s.sub):(TP[s.tp]||TP.wis)[1];
const liveList=()=>keptList().filter(k=>k.s.do||LIVEK.test(kindOfKept(k.s)));
const notesList=()=>Object.entries(ST.notes).filter(([,n])=>isObj(n)&&n._note).sort((a,b)=>(b[1]._at||0)-(a[1]._at||0));
const marksList=()=>Object.entries(ST.hl).flatMap(([id,s])=>isObj(s)&&Array.isArray(s._hl)?s._hl.map(h=>[id,s,typeof h=='string'?h:h&&(h.t||h.x)]).filter(x=>x[2]):[]);
const likedList=()=>Object.entries(ST.liked).filter(([id,s])=>isObj(s)&&!ST.saved[id]&&(s.t||s.top)).map(([id,s])=>({id,s,at:+(s._at||0)})).sort((a,b)=>b.at-a.at);
const wordsList=()=>Object.entries(ST.words).filter(([,v])=>v&&v.m);
const sceneKept=k=>sceneOf({sub:kindOfKept(k.s),top:k.s.top||k.s.t||'',turn:[],mood:k.s.mood||'calm',key:k.id,scene:k.s.scene,ph:k.s.ph&&phOf(k.s.ph)});
/* ---- the pages. A page folds along a line that follows the finger: what lies past the line is turned over and seen from its back,
   and the next page is already lying there. Everything is one flat fold: a mirror in a line. Three sheets move, and nothing is drawn
   again while they do: the page, cut at the line (K); its back, mirrored in the line (F); the shade beside it (U). A cut is a large box
   with one edge on the line that hides what is outside it, turned with the line, while its content is turned back and so stands still.
   On a laptop it is an open book: a leaf holds the words of one page, and on its back the picture of the next.
   A finger or a pen on the screen moves the fold here. Two fingers on a trackpad move the scroller that lies over the pages: only the
   browser knows fingers that rest from fingers lifted, so it holds the fold as long as they rest, and stops at each page. The mouse button only opens. Only the page in hand and its neighbours exist: five hundred lines cost what five do ---- */
const M2=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]],
 MI=m=>[m[0],m[2],m[1],m[3],-(m[0]*m[4]+m[1]*m[5]),-(m[2]*m[4]+m[3]*m[5])],/* turned and moved only, so its way back is simple */
 MS=m=>`matrix(${m[0].toFixed(5)},${m[1].toFixed(5)},${m[2].toFixed(5)},${m[3].toFixed(5)},${m[4].toFixed(2)},${m[5].toFixed(2)})`,ID=[1,0,0,1,0,0];
function flip(L,at=0){const w=el('bkw'),N=L.length;w.innerHTML=`<div class="bka"><div class="bkz"><div class="bkv"><div class="bkuw"><i class="bku"></i></div></div></div><div class="bks" tabindex="0" role="group" aria-label="Pages">${L.map((_,i)=>`<i style="--i:${i}"></i>`).join('')}</div></div>${N>1?`<div class="bkn"><button data-t="-1" aria-label="Page before">${ic('back')}</button><span class="bkrg"><input type="range" min="0" max="${N-1}" step="any" value="${at}" aria-label="Turn to a page"><i class="bkth"></i></span><button data-t="1" aria-label="Next page">${ic('next')}</button></div><p class="bkc"></p>`:''}`;
 const s=$('.bks',w),v=$('.bkv',w),U=$('.bku',w),rg=$('input',w),cn=$('.bkc',w),th=$('.bkth',w),P=new Map();
 let W=0,H=0,S=0,TW=0,Q=1,/* how far a trackpad goes for one page */wide=WIDE(),pos=at,cur=-1,scrub=0,idleT=0,q=0,own=0,mute=0;
 const clamp=(x,a,b)=>x<a?a:x>b?b:x,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 /* a cut: the outer box turns with the line, the inner one is the page's own frame */
 const cut=(c,inner)=>{const e=el('bkcut '+c,null,c=='bkp'?'article':'div'),n=el('bkf');n.innerHTML=c=='bkp'?inner:'<i class="bksd"></i><div class="bkq">'+inner+'<i class="bkveil"></i><i class="bkcurl"></i></div>';e.append(n);e._n=n;e.style.visibility='hidden';e._on=0;if(c!='bkp'){e._c=$('.bkcurl',e);e._l=$('.bkveil',e);e._s=$('.bksd',e)}v.append(e);return e};
 const size=e=>{if(e.matches('.bkp')){e._u=e._t='';return}e.style.cssText+=`;left:${-S}px;top:${-S}px;width:${S}px;height:${2*S}px;transform-origin:${S}px ${S}px`;e._n.style.cssText=`left:${S}px;top:${S}px;width:${W}px;height:${H}px`;e._t=''};
 const make=i=>{const k=L[i],o=sceneKept(k),t=k.s.top||k.s.t||'',ln=lineOf(k.s),pic='<div class="bkl"><div class="box"></div></div>',
   words=`<div class="bkr"><button class="bkt" data-openid="${esc(k.id)}" data-d="${esc(k.s.d||'')}"><b class="line${ln.length<=84?' b':''}">${esc(ln)}</b>${t&&t!=ln?`<span>${esc(t)}</span>`:''}</button>${doHTML(k.s)}<p class="bkd">${k.at?'Kept in '+monthOf(k.at):''}</p></div>`;
  const K=cut('bkp',wide?words:pic+words),F=cut(wide?'bfl pic':'bfl',wide?pic:''),pg={K,F,o,i};COL(K,o);COL(F,o);size(K);size(F);
  const b=$('.box',wide?F:K);b._p={sub:kindOfKept(k.s),top:t};pg.box=b;b._un=()=>!own&&Math.round(pos)!=i;
  if(!wide){const l=$('.bkl',K),r=$('.bkr',K),f=()=>l.offsetHeight+r.offsetHeight+4-H;let x=f();if(l.offsetHeight-x<110){K.classList.add('tt');x=f()}
   /* many words: the picture gives way */
   if(x>0){const h=Math.max(72,l.offsetHeight-x);K.style.setProperty('--sh',h+'px');K.style.setProperty('--sw',h*412/360+'px')}
   /* the back of the paper: the scene's own light, dim, with the picture and the words showing through */
   const B=$('.bkq',F),a=o.a&&!o.ph?o.a:o.b,c=el('bkg',words);c.setAttribute('aria-hidden','true');c.inert=true;c.style.top=l.offsetHeight+'px';$$('[data-openid]',c).forEach(z=>z.removeAttribute('data-openid'));if(K.classList.contains('tt'))c.classList.add('tt');
   B.prepend(c);if(a){const g=el('bfi','','img');g.alt='';g.src='art/p/'+a+'.webp';g.style.cssText=`top:${l.offsetHeight*.14}px;height:${l.offsetHeight*.7}px`;B.prepend(g)}F._n.style.setProperty('--gy',l.offsetHeight*.46+'px')}
  P.set(i,pg);return pg};
 const kill=pg=>{empty(pg.box);pg.K.remove();pg.F.remove();P.delete(pg.i)};
 /* a page is paper: its scene is made of a dozen moving layers, so it is drawn once into one picture, and a turn carries only that */
 const flat=async pg=>{const b=pg.box,st=b.firstElementChild;if(own||!st||st===pg.fl||st.classList.contains('w-none')||!P.has(pg.i))return;const w=b.clientWidth,h=b.clientHeight,k=Math.min(2.5,devicePixelRatio||1);if(!w)return;const c=document.createElement('canvas');c.className='bkfl';c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d'),cs=getComputedStyle(st),op=+cs.opacity;x.imageSmoothingQuality='high';for(const q of['--c1','--c2'])st.style.setProperty(q,cs.getPropertyValue(q));st.getAnimations().forEach(a=>a.cancel());st.classList.add('fix');try{await flatScene(st,x,0,0,c.width)}catch(e){return}
  x.globalCompositeOperation='destination-in';for(const[X,Y,A]of[[0,c.height,[[.008,0],[.09,1],[.9,1],[.992,0]]],[c.width,0,[[0,0],[.09,1],[.91,1],[1,0]]]]){const g=x.createLinearGradient(0,0,X,Y);A.forEach(q=>g.addColorStop(q[0],q[1]?'#000':'#0000'));x.fillStyle=g;x.fillRect(0,0,c.width,c.height)}pg.fl=c;b.replaceChildren(c);/* it takes the scene's place as it is: a scene still coming up goes on coming up, and nothing blinks */if(op<.99&&!RM.matches)c.animate([{opacity:op},{opacity:1}],{duration:320*(1-op),easing:'ease-out'})};
 /* the pages round the one in hand, made and drawn in a quiet moment, so the next turn finds them ready */
 const ready=()=>{clearTimeout(idleT);idleT=setTimeout(()=>{if(own||!W)return;for(const j of near())if(j>=0&&j<N&&!P.has(j))make(j);draw(++dn);for(const pg of[...P.values()])if(Math.abs(pg.i-cur)>3)kill(pg);place(pos)},scrub?140:30)};
 /* one picture after another, each in a quiet moment, so no two of them ever fall into the same frame */
 let ld=1;/* the way the reader is leafing */const near=()=>[cur,cur+1,cur-1,cur+2*ld,cur+3*ld];
 /* leafing quickly: the next pages are asked for while this one is still in the air, so none of them comes up without its picture */
 let an=0;const ahead=async(c,d)=>{const n=++an;ld=d;for(let k=1;k<4;k++){const j=c+d*k;if(j<0||j>=N)return;await new Promise(r=>idle(r));if(n!=an||!W||!w.isConnected)return;const pg=P.get(j)||make(j);fill(pg.box,pg.o)}};
 let dn=0;const draw=async n=>{for(const j of near()){const pg=P.get(j);if(!pg)continue;if(j!=cur)await new Promise(r=>idle(r));if(n!=dn||own)return;await fill(pg.box,pg.o);if(Math.abs(j-cur)>1)continue;if(j!=cur)await new Promise(r=>idle(r));if(n!=dn||own)return;await flat(pg)}};
 const set=(e,M,T,z,on)=>{const a=MS(M);if(e._t!==a){e._t=a;e.style.transform=a}const b=MS(M2(MI(M),T));if(e._u!==b){e._u=b;e._n.style.transform=b}if(e._z!==z){e._z=z;e.style.zIndex=z}if(e._on!==on){e._on=on;e.style.visibility=on?'visible':'hidden'}};
 /* the page in hand lies still, and is cut where it lies. It must never be turned and turned back: every edge in its picture would shimmer */
 const cutK=(e,l,z,on)=>{const k=l?l.sx/l.cx:0,a=l?`polygon(-9px -9px,${(l.f+.4-k*(l.y+9)).toFixed(2)}px -9px,${(l.f+.4+k*(H+9-l.y)).toFixed(2)}px ${H+9}px,-9px ${H+9}px)`:'none';if(e._t!==a){e._t=a;e.style.clipPath=a}if(e._z!==z){e._z=z;e.style.zIndex=z}if(e._on!==on){e._on=on;e.style.visibility=on?'visible':'hidden'}};
 /* the line for a leaf turned by t (0 lying, 1 turned): where it crosses, and how far it leans. g: where the paper was taken, -1 its top, 1 its foot */
 const line=(t,g,y)=>{const sp=wide?W/2:0,lw=W-sp,f=W-t*lw,lean=-g*(wide?.36:.5)*smooth(t/.09)*Math.pow(1-t,.75),room=Math.max(0,f-sp)/Math.max(60,Math.max(y,H-y)),k=clamp(Math.tan(lean),-room,room),h=Math.hypot(1,k),sx=k/h,cx=1/h;return{f,sx,cx,y}};
 /* the last leaf of an open book has nothing on its back */
 let Z=null;const endF=()=>{if(!Z){Z=cut('bfl pic','');COL(Z,P.get(N-1).o);size(Z)}return Z};
 let G=0,Y=0;/* where the paper is held */
 /* put every sheet where it belongs for a position: 3.4 is the fourth page, turned by 0.4 */
 const place=x=>{if(!W)return;pos=x;const i=clamp(Math.floor(x+.0002),0,N-1),t=clamp(x-i,0,1),out=[W+60,0],R0=[1,0,0,1,...out],fade=RM.matches;
  for(let j=i;j<=Math.min(N-1,i+(t>0?1:0));j++)if(!P.has(j))make(j);
  const last=i==N-1,moving=t>.0004||tug;let M=R0,T=ID,C=null;
  if(moving&&!fade){const u=last?tug:t,l=C=line(u,G,Y||H*.6);/* the frame of the line: along it is down, across it is right */M=[l.cx,-l.sx,l.sx,l.cx,l.f,l.y];const c=l.sx,d=l.cx,R=[2*c*c-1,2*c*d,2*c*d,2*d*d-1,0,0];R[4]=l.f-(R[0]*l.f+R[2]*l.y);R[5]=l.y-(R[1]*l.f+R[3]*l.y);T=R;
   const e=Math.min(1,u/.06)*Math.min(1,(1-u)/.1);U.style.transform=MS(M);U.style.opacity=e.toFixed(3);const b=wide?last?endF():P.get(i+1).F:P.get(i).F,Q=wide?M2(T,[-1,0,0,1,W,0]):T;{b._c.style.transform=MS(M2(MI(Q),M));b._s.style.opacity=Math.min(1,u/.05).toFixed(3);if(wide)b._c.style.opacity=b._l.style.opacity=(Math.min(1,u/.04)*smooth((1-u)/.3)).toFixed(3)}if(wide&&last)set(b,M,Q,4,1)}else{U.style.opacity=0;if(Z)set(Z,R0,ID,-1,0)}
  for(const pg of P.values()){const d=pg.i-i;
   if(!wide){/* one page */
    if(d==0){const a=moving&&!fade;cutK(pg.K,C,3,1);set(pg.F,a?M:R0,a?T:ID,a?4:-1,a||!moving);if(fade)pg.K.style.opacity=1-t}
    else{if(fade)pg.K.style.opacity=1;const on=d==1||d==-1&&!(last&&moving);cutK(pg.K,null,d==1?1:0,on);set(pg.F,R0,ID,-1,on)}}
   else{/* the open book: words to the right of the spine, pictures to its left; the picture of the next page is the back of this leaf */
    if(d==0){cutK(pg.K,C,3,1);set(pg.F,R0,ID,1,1)}
    else if(d==1){cutK(pg.K,null,1,1);const on=moving&&!fade;set(pg.F,on?M:R0,on?M2(T,[-1,0,0,1,W,0]):ID,on?4:0,1);}
    else{const on=d==-1&&!(last&&moving);cutK(pg.K,null,0,on);set(pg.F,R0,ID,0,on)}
    if(fade){pg.K.style.opacity=d==0?1-t:1;if(d==1&&t>0)set(pg.F,R0,ID,0,1);pg.F.style.opacity=d==0?1-t:1}}
   const lit=pg.F._z>3;if(!lit&&pg.F._a){pg.F._s.style.opacity=0;if(wide)pg.F._c.style.opacity=pg.F._l.style.opacity=0}pg.F._a=lit;const sh=pg.K.inert,ih=!(d==0&&!moving);if(sh!==ih)pg.K.inert=ih}
  const n=Math.round(x);if(n!=cur){cur=n;if(cn)cn.textContent=`${n+1} of ${N}`;w._on&&w._on(n)}if(rg){th.style.transform=`translate3d(${((TW-15)*x/(N-1)).toFixed(2)}px,0,0)`;if(!scrub&&!moving)rg.value=x}if(!moving&&!own)ready()};
 let tug=0;/* the last page lifts a little and settles */
 const kick=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;place(want)})};let want=at;
 /* ---- let go, or an arrow: the page goes on by itself, with the speed it had ---- */
 let aT=0,air=0;const rest=x=>{own=0;pos=x;tug=0;air=0;aT=0;if(!wT){wB=x;dr=0}mute=1;s.scrollLeft=x*Q;place(x);setTimeout(()=>mute=0,60);ready()};
 const stopRun=()=>{cancelAnimationFrame(aT);aT=0};
 const run=(from,to,v,om=.0118,near=.0012)=>{stopRun();own=1;air=Math.sign(to-from);const A=from-to,B=v+om*A;let t0=0;const g0=G,f=t=>{if(!t0)t0=t-8;const d=t-t0;let x=to+(A+B*d)*Math.exp(-om*d);const over=A>0?x<=to:x>=to;if(d>1200||over&&d>16||Math.abs(x-to)<near){G=0;rest(to);next();return}place(x);aT=requestAnimationFrame(f)};aT=requestAnimationFrame(f)};
 const turn=(d,n=0)=>{wT=0;pend=0;const base=own?Math.round(goal):Math.round(pos),to=clamp(base+d,0,N-1);if(RM.matches){goal=to;const f=pos;let t0=0;own=1;stopRun();const go=t=>{if(!t0)t0=t;const k=Math.min(1,(t-t0)/200);place(f+(to-f)*k);if(k<1)aT=requestAnimationFrame(go);else rest(to)};aT=requestAnimationFrame(go);return}
  if(to==base&&!own){/* nothing further: it lifts and settles */if(d>0){lift();buzz(3)}return}
  if(own&&aT&&Math.abs(goal-pos)>1e-3&&to!=goal){/* pressed again before the page was down: it lands, and the next one goes */stopRun();rest(goal)}
  goal=to;buzz(4);G=.8;Y=H*.8;auto(to);ahead(to,d)};let goal=at;
 /* an arrow's turn: slow to lift, then over */
 const auto=to=>{stopRun();own=1;air=Math.sign(to-pos);const x0=pos,D=wide?720:620;let t0=0;const f=t=>{if(!t0)t0=t-8;const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k*.9+k*k*.2:1-Math.pow(-2*k+2,3)/2;place(x0+(to-x0)*clamp(e,0,1));if(k<1)aT=requestAnimationFrame(f);else{G=0;rest(to);next()}};aT=requestAnimationFrame(f)};
 const lift=()=>{stopRun();own=1;air=0;G=.9;Y=H*.86;let t0=0;const f=t=>{if(!t0)t0=t;const k=(t-t0)/460;tug=.09*Math.sin(Math.PI*clamp(k,0,1));if(k<1){place(N-1);aT=requestAnimationFrame(f)}else{G=0;rest(N-1)}};aT=requestAnimationFrame(f)};
 const settle=()=>{const f=tug;stopRun();own=1;air=0;let t0=0;const g=t=>{if(!t0)t0=t;const k=Math.min(1,(t-t0)/260);tug=f*(1-smooth(k));if(k<1){place(N-1);aT=requestAnimationFrame(g)}else{G=0;rest(N-1)}};aT=requestAnimationFrame(g)};
 /* ---- a finger or a pen holds the paper: the fold comes to it at once, stays under it, and waits when it waits. While the last page is
    still falling, a swipe the same way is for the next page: the one in the air lands quickly and the next one starts. A swipe the other way
    takes the page in the air back, from exactly where it is. A finger that only rests on it stops it there. The paper never moves against
    the finger, and one swipe is one page ---- */
 let bx=null,id=null,x0=0,y0=0,on=0,base=0,org=0,got=0,far=0,tr=[],moved=0,mx=0,my=0,g1=0,off0=0,sx=0,ht=0,pend=0,pv=0;
 const fx=x=>wide?(W+x)/2:x;/* the free edge of a leaf is under the finger on an open book; on one page the fold itself */
 const tOf=f=>{const sp=wide?W/2:0;return(W-f)/(W-sp)},hold1=()=>{try{s.setPointerCapture(id)}catch(q){}},lean=()=>clamp((y0/H-.5)*2.3,-1,1);
 s.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){x0=e.clientX;y0=e.clientY;moved=0;return}if(!e.isPrimary||e.button>0)return;if(on)up({pointerId:id,type:'pointercancel',timeStamp:e.timeStamp});
  const r=bx=s.getBoundingClientRect();id=e.pointerId;x0=mx=e.clientX-r.left;y0=my=e.clientY-r.top;tr=[[e.timeStamp,x0]];wT=0;clearTimeout(ht);moved=own&&aT&&air&&Math.abs(goal-pos)>.1?1:0;
  if(moved)ht=setTimeout(()=>{if(id==null||on||pend||!air||!aT||Math.abs(goal-pos)<.06)return;const g=goal;stopRun();begin(Math.min(g,g-air),1,g);hold1()},90)},{passive:true});
 /* b: the leaf that moves. caught: it was already in the air, and goes on from there. n: the page to come back to */
 const begin=(b,caught,n)=>{on=1;own=1;air=0;base=b;org=n;got=caught;far=0;tug=0;v.style.transform='';w.classList.add('held');if(!caught)G=lean();g1=G;Y=clamp(my,0,H);
  const t=clamp(pos-base,0,1),f=wide?W-t*W/2:W-t*W;off0=(wide?2*f-W:f)-mx;sx=mx;track();if(!caught)ahead(n,b<n?-1:1)};
 let hold=0;const track=()=>{if(!hold)hold=requestAnimationFrame(()=>{hold=0;if(!on)return;
   /* the paper is taken where the finger is not: over the first stretch the fold catches up with it. Never with a page that was caught: it would jump */
   const d=Math.abs(mx-sx),o=got?off0:off0*(1-smooth(d/(W*.26))),f=fx(mx+o),t=clamp(tOf(f),0,1);Y=clamp(my,0,H);G=clamp(g1-(my-y0)/H*-.9,-1.2,1.2);
   if(base>=N-1){tug=Math.min(.16,.16*(1-Math.exp(-t*2.2)));place(N-1)}else if(base<0){place(0);v.style.transform=`translate3d(${(26*(1-Math.exp(-Math.max(0,mx-sx)/160))).toFixed(1)}px,0,0)`}else place(base+Math.min(t,.9996))})};
 /* the page in the air is down: the swipe that waited for it goes on, under the finger or, when that has left, by itself */
 const next=()=>{if(!pend)return;const d=pend,n=Math.round(pos),here=!pr&&id!=null;pend=pr=0;if(here){begin(d>0?n:n-1,0,n);return}const to=clamp(n+d,0,N-1);if(to==n){if(d>0&&!RM.matches)lift();return}goal=to;G=lean();Y=clamp(my,0,H);buzz(4);run(pos,to,pv);ahead(to,d)};
 s.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const r=box0();mx=e.clientX-r.left;my=e.clientY-r.top;tr.push([e.timeStamp,mx]);while(tr.length>2&&e.timeStamp-tr[0][0]>90)tr.shift();
  const dx=mx-x0,dy=my-y0,X=Math.abs(dx),dir=dx<0?1:-1;
  if(on){far=Math.max(far,X);/* a first touch that slipped a little the wrong way: the page has hardly moved, so the other one is taken */if(!got&&far<W*.1&&X>9&&base!=(dir>0?org:org-1)){pos=org;begin(dir>0?org:org-1,0,org)}else track();return}
  if(pend&&!pr)return;if(Math.abs(dy)>24&&Math.abs(dy)>X*1.6){id=null;moved=1;clearTimeout(ht);return}if(X<9||X<Math.abs(dy)*1.2)return;moved=1;clearTimeout(ht);hold1();
  if(air&&aT&&dir!=air){const g=goal;stopRun();pend=pr=0;begin(Math.min(g,g-air),1,g);return}
  if(air&&aT){if(pend){/* a third one already: the second is let go at once */stopRun();rest(goal);next()}if(air&&aT){pend=dir;pr=0;run(pos,goal,air*.004,.03,.03);return}}
  if(own&&aT){stopRun();rest(goal)}const n=Math.round(pos);begin(dir>0?n:n-1,0,n)},{passive:true});
 const box0=()=>bx||(bx=s.getBoundingClientRect());let pr=0;/* the swipe that waits has already left the glass */
 const up=e=>{if(e.pointerId!==id)return;id=null;bx=null;clearTimeout(ht);
  const a=tr[0],b=tr[tr.length-1],T=e.timeStamp,vx=T-b[0]>70?0:(b[1]-a[1])/Math.max(8,T-a[0]),vt=clamp(-vx/W,-.006,.006),off=e.type=='pointercancel',fast=!off&&Math.abs(vx)>.32;
  if(!on){if(pend&&!pr){if(!off&&(fast?vx<0==pend>0:Math.abs(mx-x0)>W*.4)){pr=1;pv=vt}else pend=0}return}on=0;cancelAnimationFrame(hold);hold=0;w.classList.remove('held');
  if(base>=N-1){settle();return}if(base<0){v.style.transition='transform .28s cubic-bezier(.2,.8,.2,1)';v.style.transform='';setTimeout(()=>v.style.transition='',300);rest(0);return}
  const go=off?org==base+1:fast?vx<0:pos-base>.5;goal=base+(go?1:0);if(goal!=org)buzz(4);
  if(RM.matches){turnTo(goal);return}run(pos,goal,vt)};
 const turnTo=n=>{own=0;rest(n)};
 s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);
 s.addEventListener('dragstart',e=>e.preventDefault());
 /* a tap, not a turn: the page opens its post */
 s.addEventListener('click',e=>{e.stopPropagation();if(moved||e.pointerType=='mouse'&&Math.hypot(e.clientX-x0,e.clientY-y0)>8){moved=0;return}const pg=P.get(cur);if(pg)$('.bkt',pg.K).click()});
 /* ---- two fingers on a trackpad ----
    While they move, the fold follows the scroller. When the scroller moves and no wheel turns, the browser has begun to settle, so the
    fingers have left: from there the page falls the way it does from a finger. One gesture turns one page, whatever speed is left over */
 let wT=0,wB=0,wL=0,wE=0,wS=0,vT=0,vX=0,vv=0,dr=0,dT=0;
 s.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;const now=performance.now(),d=Math.abs(e.deltaX),fresh=now-wT>160,again=!fresh&&Math.abs(pos-wB)>.9&&(now-wT>70||wL<8&&d>wL*1.8+8);wT=now;/* what is left of a flick only gets slower: a new push after that is a new swipe */wL=fresh||again?d:Math.min(wL,d);
  if(own&&aT&&!on&&!(wS>=1e6&&!fresh)){/* caught in the air: the page goes back under the fingers from where it is */stopRun();dr=pos-goal;dT=now;wB=goal;own=0;tug=0;s.scrollLeft=goal*Q}
  else if(fresh||again){wB=Math.round(pos);dr=0}
  if(fresh||again){wS=0;wE=e.deltaX<0&&pos<.002?-1:e.deltaX>0&&pos>N-1.002?1:0;const r=s.getBoundingClientRect();if(Math.abs(pos-Math.round(pos))<.002){Y=clamp(e.clientY-r.top,0,H);G=clamp((Y/H-.5)*1.7,-.9,.9)}}
  /* a swipe that starts where there is no page further is ours, so it never becomes the browser's Back; at the end the last page lifts, once */
  if(wE&&wE*e.deltaX>0){if(e.cancelable)e.preventDefault();wS+=d;if(wE>0&&wS>24&&wS<1e6&&!own){wS=1e6;if(!RM.matches)lift()}}},{passive:false});
 const fall=to=>{goal=clamp(to,Math.max(0,wB-1),Math.min(N-1,wB+1));dr=0;if(Math.abs(pos-goal)<.004||RM.matches){rest(goal);return}buzz(4);run(pos,goal,clamp(vv,-.006,.006))};
 s.addEventListener('scroll',()=>{if(own||mute||!W||!wT)return;const now=performance.now(),n=s.scrollLeft/Q;let x=clamp(n,Math.max(0,wB-1),Math.min(N-1,wB+1));
  if(dr){const k=clamp((now-dT)/220,0,1);x=clamp(x+dr*(1-smooth(k)),0,N-1);if(k==1)dr=0}
  if(now-vT>4){const u=(n-vX)/(now-vT);vv=now-vT>80?u:vv*.4+u*.6;vT=now;vX=n}
  if(now-wT>60&&Math.abs(pos-Math.round(pos))>.004){fall(vv>0?Math.floor(pos)+1:Math.floor(pos));return}
  if(Math.abs(x-pos)<1e-4)return;want=x;goal=Math.round(x);kick()},{passive:true});
 /* should a browser never say so: the pointer moving means the fingers scroll no more */
 let wd=0;const loose=()=>{if(!own&&!on&&!scrub&&!dr&&W&&performance.now()-wT>260&&Math.abs(pos-Math.round(pos))>.002)fall(Math.round(pos))};s.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')loose()},{passive:true});
 s.addEventListener('wheel',()=>{clearTimeout(wd);wd=setTimeout(loose,6000)},{passive:true});
 /* the browser is done, and the page must lie flat */
 s.addEventListener('scrollend',()=>{if(own||on||scrub||!W)return;if(Math.abs(pos-Math.round(pos))>.002)fall(Math.round(pos));else if(Math.abs(s.scrollLeft-Math.round(pos)*Q)>1)rest(Math.round(pos))});
 const fit=()=>{const W1=s.clientWidth,H1=s.clientHeight,k=WIDE();if(!W1||W1==W&&H1==H&&k==wide)return;const n=W?Math.max(0,cur):at;for(const pg of[...P.values()])kill(pg);if(Z){Z.remove();Z=null}W=W1;H=H1;S=Math.ceil(Math.hypot(W,H)*1.7);wide=k;if(rg)TW=rg.offsetWidth;Q=wide?Math.round(W*.5):W;s.style.setProperty('--q',Q+'px');const c=Math.ceil(Math.hypot(W,H)*1.04);v.style.setProperty('--cl',c+'px');U.style.cssText=`top:${-c}px;height:${2*c}px;transform-origin:0 ${c}px`;own=0;stopRun();rest(n)};
 const ro=new ResizeObserver(fit);ro.observe(s);
 w.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)turn(+b.dataset.t)});
 s.addEventListener('keydown',e=>{if(e.key=='Enter'){const pg=P.get(cur);if(pg)$('.bkt',pg.K).click()}});
 if(rg){rg.addEventListener('input',()=>{wT=0;pend=0;stopRun();scrub=1;own=1;G=.5;Y=H*.7;want=+rg.value;kick();clearTimeout(rg._t);rg._t=setTimeout(rg._e,500)});rg._e=()=>{clearTimeout(rg._t);if(!scrub)return;scrub=0;goal=Math.round(rg.value);run(pos,goal,0)};rg.addEventListener('change',rg._e)}
 w._go=n=>{wT=0;pend=0;stopRun();goal=n;rest(n)};w._n=()=>Math.max(0,cur);w._turn=turn;w._p=()=>({pos,own,tug,cur,W,H});return w}
/* ---- the whole book ---- */
const plural=(n,a,b)=>n==1?'1 '+a:n+' '+b;
function yoursHTML(){const N=notesList(),H=marksList(),L=likedList(),W=wordsList(),lim=(A,f)=>A.slice(0,400).map(f).join('');
 return `${N.length?`<section class="bx"><h2>What you wrote</h2>${lim(N,([id,n])=>`<button class="nt" data-openid="${esc(id)}" data-d="${esc(n.d||'')}"><b>${esc(n._note)}</b><span>${esc(n.top||n.t||'')}</span></button>`)}</section>`:''}
 ${H.length?`<section class="bx"><h2>What you marked</h2>${lim(H,([id,s,t])=>`<button class="nt" data-openid="${esc(id)}" data-d="${esc(s.d||'')}"><b>${esc(t)}</b><span>${esc(s.t||s.top||'')}</span></button>`)}</section>`:''}
 ${L.length?`<section class="bx"><h2>What you liked</h2>${lim(L,k=>`<button class="row" data-openid="${esc(k.id)}" data-d="${esc(k.s.d||'')}"><b>${esc(k.s.t||k.s.top)}</b></button>`)}</section>`:''}
 ${W.length?`<section class="bx"><h2>Words you learned</h2>${lim(W,([w,v])=>`<p class="wd"><b>${esc(v.t||w)}</b> ${esc(v.m)}</p>`)}</section>`:''}
 <section class="bx"><button class="row" data-hist><b>Everything you’ve read</b><span>${plural(Object.keys(ST.read).length,'post','posts')}</span></button></section>`}
function bookDraw(e){const B=e._b||(e._b={k:'kept',at:{}}),K=keptList(),V=liveList(),more=notesList().length+marksList().length+likedList().length+wordsList().length;
 if(B.f&&B.f.isConnected)B.at[B.k]=B.id=B.f._n();if(B.k=='live'&&!V.length||B.k=='yours'&&!K.length&&!more)B.k='kept';
 const T=[['kept','Kept',K.length],['live','To live by',V.length],['yours','Yours',1]].filter(x=>x[2]);
 e._s.innerHTML=`<header class="lh"><h1>Your book</h1><div class="lhb">${K.length+more>3?`<button class="cg" data-find aria-label="Find a line">${ic('find')}</button>`:''}<button class="cg" data-set aria-label="Settings">${ic('cog')}</button></div></header><label class="find" hidden>${ic('find')}<input type="search" placeholder="Find a line" aria-label="Find a line" enterkeyhint="search" autocomplete="off"></label><div class="res" hidden></div><div class="bkb">${K.length&&T.length>1?`<div class="bst" role="tablist" style="--n:${T.length}">${T.map(([k,n])=>`<button role="tab" data-b="${k}" aria-selected="${k==B.k}">${n}</button>`).join('')}</div>`:''}<div class="bkh"></div></div>`;
 const h=$('.bkh',e);B.f=null;
 if(B.k=='yours')h.innerHTML=yoursHTML();
 else if(!K.length){h.innerHTML=`<div class="bke"><div class="box"></div><p class="line b">The lines you keep will live here.</p><p>Tap Keep under any post, and it becomes a page. Weeks later, on an ordinary morning, one of them comes back to you.</p></div>${yoursHTML()}`;const b=$('.box',h);COL(b.parentNode,{light:'lamp'});b._p={sub:'book',top:''};fill(b,{how:'still',a:'book-open',light:'lamp',light2:'lamp',place:'table',seed:5})}
 else{const L=B.k=='live'?V:K,n=Math.min(L.length-1,B.at[B.k]||0);B.f=flip(L,n);h.append(B.f)}}
const bookOpen=()=>pageOn('book');
/* the arrow keys turn the page wherever the reader last clicked */
addEventListener('keydown',e=>{const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key],f=PAGES.book&&PAGES.book._b&&PAGES.book._b.f;if(!d||!f||!f.isConnected||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea')||tabNow()!='book'||LAY.length>1||!f.getClientRects().length)return;e.preventDefault();f._turn(d)});
function bookMake(){const e=page('book','tab bookv','Your book','');const seg=k=>{const B=e._b;if(B.k==k)return;if(B.f)B.at[B.k]=B.f._n();B.f=null;B.k=k;$$('[data-b]',e).forEach(b=>b.setAttribute('aria-selected',b.dataset.b==k));const h=$('.bkh',e),f=()=>{bookDraw(e);const n=$('.bkh',e);if(!RM.matches)n.animate([{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})};if(RM.matches)f();else{const a=h.animate([{opacity:1},{opacity:0}],{duration:110,fill:'forwards'});a.onfinish=f}};
 const find=on=>{const f=$('.find',e),r=$('.res',e),b=$('.bkb',e),i=$('input',f);f.hidden=!on;if(on)i.focus();else{i.value='';r.hidden=true;b.hidden=false}};
 const go=()=>{const q=$('.find input',e).value.trim().toLowerCase(),r=$('.res',e),b=$('.bkb',e);r.hidden=q.length<2;b.hidden=q.length>=2;if(q.length<2)return;const W=q.split(/\s+/),hit=(...t)=>{const x=t.join(' ').toLowerCase();return W.every(w=>x.includes(w))},K=keptList().filter(k=>hit(lineOf(k.s),k.s.top||k.s.t||'',(k.s.turn||[]).join(' '),k.s.do||'',k.s.who||'',k.s.verse?k.s.verse.by:k.s.by||'')),N=notesList().filter(([,n])=>hit(n._note,n.top||n.t||'')),H=marksList().filter(([,s,t])=>hit(t,s.t||s.top||''));
  r.innerHTML=K.slice(0,60).map(lineBtn).join('')+[...N.slice(0,20).map(([id,n])=>[id,n.d,n._note,n.top||n.t]),...H.slice(0,20).map(([id,s,t])=>[id,s.d,t,s.t||s.top])].map(x=>`<button class="nt" data-openid="${esc(x[0])}" data-d="${esc(x[1]||'')}"><b>${esc(x[2])}</b><span>${esc(x[3]||'')}</span></button>`).join('')||`<p class="nada">Nothing with “${esc(q)}” in your book.</p>`};
 let t=0;e.addEventListener('input',v=>{if(v.target.matches('.find input')){clearTimeout(t);t=setTimeout(go,90)}});
 e.addEventListener('click',v=>{const T=v.target,b=T.closest('[data-b]');if(b){buzz(5);seg(b.dataset.b)}else if(T.closest('[data-find]'))find($('.find',e).hidden);else if(T.closest('[data-set]'))setOpen();else if(T.closest('[data-hist]'))histOpen()});
 e._r=()=>{e._d=0;bookDraw(e)};e._need=()=>{if(e._d)e._r();const c=$('[data-hist] span',e);if(c)c.textContent=plural(Object.keys(ST.read).length,'post','posts')};e._r();return e}
/* a book that isn't being looked at is written again in a quiet moment, so it is ready when it is opened */
let bfT=0;const bookFresh=()=>{const e=PAGES.book;if(!e)return;if(tabNow()=='book'&&LAY.length<2){e._r();return}e._d=1;clearTimeout(bfT);bfT=setTimeout(()=>idle(()=>{if(e._d)e._r()}),900)};
async function histOpen(){const e=layer('older',`<header class="lh"><h1>What you’ve read</h1></header><div class="hs"></div>`,{label:'What you’ve read'});e.append(el('bk',ic('back'),'button'));$('.bk',e).setAttribute('aria-label','Back');$('.bk',e).onclick=back;await pile(()=>false);const R=Object.entries(ST.read).sort((a,b)=>b[1]-a[1]);let m='',h='';for(const[id,t]of R.slice(0,600)){const p=KNOW.get(id);if(!p)continue;const d=+t>1e12?iso(IST(+t)):'';if(d&&d!=m){m=d;h+=`<h2>${wday(d)}, ${dlong(d)}</h2>`}h+=row(p)}$('.hs',e).innerHTML=h||'<p class="nada">Posts you finish will be listed here.</p>'}
/* ---- Sunday ---- */
const isSunday=()=>wday(today())=='Sunday';
function weekKeeps(){const t0=Date.now()-7*864e5;return keptList().filter(k=>k.at>=t0||(FAKE&&k.at))}
async function sundayPaint(F){const K=weekKeeps();let P=[];if(K.length<5){const ds=[...new Set([F.date,...await index()])].filter(d=>ddiff(today(),d)<=7&&d!=today()).slice(0,7),pool=[];for(const d of ds){const x=d==F.date?F:await loadDay(d);if(x)pool.push(...x.posts.filter(p=>p.sub!='news'&&p.mood!='grim'&&p.kind!='meme'&&!ST.hid[p.id]&&!ST.saved[p.id]))}
   P=choose(pool.sort((a,b)=>(ST.read[a.id]?1:0)-(ST.read[b.id]?1:0)||hash(a.id)%97-hash(b.id)%97),'sun'+today(),7,{shloka:1,man:1,people:1,world:1,book:1,saying:1,shayari:1,ai:0,news:0,power:0,sport:0,poem:0,shastra:0})}
 LIST=P;for(const o of[near,eye,foot,vis])o.disconnect();LIVE.clear();CUR=null;const f=document.createDocumentFragment(),n=K.length;f.append(el('hd',greet(today())));
 const W=['','one line','two lines','three lines','four lines','five lines','six lines','seven lines','eight lines','nine lines','ten lines'];
 f.append(el('sun',`<h2 class="top b">${n?`You kept ${W[n]||n+' lines'} this week.`:'Nothing new today. It’s Sunday.'}</h2><p>${n?P.length?'Read them again, slowly. A few you may have missed come after.':'Nothing new today. Read them again, slowly.':'Here’s what the week was worth keeping.'}</p>`,'section'));
 /* a kept line comes back as the whole post it was, in the same dress as any other day */
 for(const k of K){const p=await byId(k.id,k.s.d).catch(()=>null)||{id:k.id,key:k.id,d:k.s.d||'',top:k.s.top||k.s.t||lineOf(k.s),turn:k.s.turn||(k.s.b?[String(k.s.b).replace(/\*/g,'')]:[]),line:lineOf(k.s),sub:kindOfKept(k.s),mood:k.s.mood||'calm',idea:'',more:[],s:k.s.s||[],scene:k.s.scene,verse:k.s.verse,do:k.s.do};const a=postEl(p);a._i=null;f.append(a)}
 P.forEach((p,i)=>{const a=postEl(p);a._i=null;f.append(a)});
 f.append(endEl({top:'New posts come on Monday morning.',say:'Nothing to catch up on.',door:'Older posts'+(F.date==today()?', and today’s':'')}));home.replaceChildren(f);if(!SDA||RM.matches)step();THR.lay()}
