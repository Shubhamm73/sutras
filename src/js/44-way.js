/* ---------- a world, one stop a day. The reader picks it in the world itself, and from then on its next stop stands after the last post of the day,
   above the ending. It goes on only when the last one has been seen: miss a week, and it waits where it was, with nothing said. No count, no bar, no date.
   dr_way: w the world, k the stop it stands at, n where that was, d the day it came, s seen ---------- */
const wayGet=()=>obj(ls.get('dr_way',{})),waySet=o=>ls.set('dr_way',o);
/* the stop of today: {w, i}, or null. Asked as often as anybody likes, it answers the same all day */
function wayNow(){const o=wayGet(),w=MORE.way&&o.w&&WL&&WL.L.find(x=>x.id==o.w);if(!w)return null;const t=today(),S=w.stops;let i=o.k?S.findIndex(s=>s.k==o.k):0;
 if(i<0)i=Math.min(o.n||0,S.length-1);if(o.k&&o.s&&o.d!=t){if(++i>=S.length){waySet({});return null}o.s=0}
 if(o.k!=S[i].k||o.d!=t){waySet({w:w.id,k:S[i].k,n:i,d:t,s:o.s||0})}return{w,i}}
const wayOn=id=>wayGet().w==id;
/* under the name of an opened world */
const wayHTML=w=>!MORE.way?'':wayOn(w.id)?`<p class="wdn">${wayGet().k&&wayGet().n?'Its next stop waits':'A stop a day waits'} on Home, after your last post.</p><button class="wplay" data-way="">Let it go</button>`:`<button class="wplay" data-way="${esc(w.id)}">One stop a day</button>`;
let WAYINK=null;addEventListener('scroll',()=>WAYINK&&WAYINK(),{passive:true});
/* one stop on Home: its picture goes the way it goes in its world, and the page's own scroll moves it. Where one picture stands for a whole world, it comes here from yesterday's stop */
function wayEl(w,i){lightsOf(w);const s=w.stops[i],D=WAYS[w.id],last=i==w.stops.length-1,e=el('ret way',`<p class="by">${esc(w.name)}</p><div class="wcb"><div class="wb"></div></div><div class="wot"><p class="wsh">${esc(s.sh)}</p><h2 class="top">${esc(s.t)}</h2><p>${esc(s.b)}</p>${s.n?`<small>${esc(s.n)}</small>`:''}<div class="wya"><button class="wgo" data-openid="p:${esc(s.k)}" data-d="${esc(s.d||'')}">The whole story</button>${last?'<button class="wgo" data-look>Pick another world</button>':`<button class="wgo" data-world="${esc(w.id)}" data-at="${i}">Go in</button>`}</div><i class="sk"></i></div>`,'section');
 COL(e,{light:w.light});const box=$('.wcb',e),c=$('.wb',e);let b=null,v=-1,raf=0,t0=0,U=1,on=0;
 const goal=()=>{const r=box.getBoundingClientRect();return RM.matches?.62:clamp1((innerHeight-r.top-r.height/2)/innerHeight+(WIDE()?.12:0))};
 const tick=t=>{raf=0;if(!on||!e.isConnected)return;const dt=Math.min(40,t0?t-t0:12);t0=t;const u=Math.min(box.clientWidth,WIDE()?1e4:600)/412;if(u!=U||!b){U=u;c.style.transform=`scale(${U})`;b=b||boardOf(c)}
  const g=goal(),n=v<0||Math.abs(g-v)<.0006?g:v+(g-v)*(1-Math.exp(-dt/TLAG));v=n;b.begin(U);if(D.stage){const k=clamp1((n-.16)/.4);D.stage(b,i?i-1+k*k*(3-2*k):0,w.stops,{half:box.clientWidth/2/U})}else(D.stops[s.art]||D.stops.wave)(b,n,s);if(b.end()||n!=g)go();else t0=0};
 const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 const near=new IntersectionObserver(E=>{on=E[E.length-1].isIntersecting;if(on)go();else if(b){b.free();b=null;v=-1}},{rootMargin:'70% 0px 70% 0px'});near.observe(box);WAYINK=()=>{if(on)go()};
 /* seen when its words have stood on the screen for a moment */
 let st=0;const eye=new IntersectionObserver(E=>{clearTimeout(st);if(E[E.length-1].isIntersecting)st=setTimeout(()=>{const o=wayGet();if(o.w==w.id&&o.k==s.k&&!o.s){o.s=1;waySet(o)}eye.disconnect()},900)},{threshold:.9});eye.observe($('.top',e));return e}
/* it is put in late, and only while it is below the screen, so that nothing anybody looks at ever moves */
async function wayPut(){const old=$('#home .way');if(!MORE.way||!wayGet().w||!await worlds()){if(old&&old.getBoundingClientRect().top>innerHeight){old.remove();THR.lay()}return}
 const n=wayNow(),end=$('#home .post.end');if(!end||old&&n&&old._k==n.w.stops[n.i].k)return;if((old||end).getBoundingClientRect().top<innerHeight)return;if(old)old.remove();if(!n)return;const e=wayEl(n.w,n.i);e._k=n.w.stops[n.i].k;end.before(e);THR.lay()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-way]');if(!b)return;e.stopPropagation();buzz(8);const l=b.closest('.layer'),w=l&&l._w,id=b.dataset.way;waySet(id?{w:id}:{});const h=b.closest('.wayb');if(h&&w){h.innerHTML=wayHTML(w);if(!RM.matches)h.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'});const f=$('button',h);f&&f.focus({preventScroll:true})}wayPut()});
