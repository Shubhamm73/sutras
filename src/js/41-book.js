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
/* ---- the pages. The browser's own sideways scroll gives the feel (a finger, a trackpad, the arrow keys); each page is turned about its
   bound edge by how far that scroll has gone. On a laptop it is an open book: the picture on the left leaf, the words on the right one.
   Only the page in hand and its neighbours exist, so five hundred lines cost what five do ---- */
function flip(L,at=0,done){const w=el('bkw'),N=L.length;w.innerHTML=`<div class="bks" tabindex="0" role="group" aria-label="Pages"><div class="bkv"></div>${L.map((_,i)=>`<i style="left:${i*100}%"></i>`).join('')}</div>${N>1?`<div class="bkn"><button data-t="-1" aria-label="Page before">${ic('back')}</button><input type="range" min="0" max="${N-1}" step="any" value="${at}" aria-label="Turn to a page"><button data-t="1" aria-label="Next page">${ic('next')}</button></div><p class="bkc"></p>`:''}`;
 const s=$('.bks',w),v=$('.bkv',w),rg=$('input',w),cn=$('.bkc',w),P=new Map();let W=0,q=0,idleT=0,scrub=0,cur=-1;
 const make=i=>{const k=L[i],o=sceneKept(k),t=k.s.top||k.s.t||'',ln=lineOf(k.s),a=el('bkp',`<div class="bkl"><div class="box"></div></div><div class="bkr"><button class="bkt" data-openid="${esc(k.id)}" data-d="${esc(k.s.d||'')}"><b class="line${ln.length<=84?' b':''}">${esc(ln)}</b>${t&&t!=ln?`<span>${esc(t)}</span>`:''}</button>${doHTML(k.s)}<p class="bkd">${k.at?'Kept in '+monthOf(k.at):''}</p></div>`,'article');a._o=o;COL(a,o);$('.box',a)._p={sub:kindOfKept(k.s),top:t};$('.bkl',a).dataset.openid=k.id;$('.bkl',a).dataset.d=k.s.d||'';a._l=$('.bkl',a);a._r=$('.bkr',a);v.append(a);
  /* many words: the picture gives way */
  if(!WIDE()){const l=a._l.offsetHeight,f=()=>l+a._r.offsetHeight+4-v.clientHeight;let o=f();if(l-o<110){a.classList.add('tt');o=f()}if(o>0){const h=Math.max(72,l-o);a.style.setProperty('--sh',h+'px');a.style.setProperty('--sw',h*412/360+'px')}}return a};
 const draw=()=>{clearTimeout(idleT);const go=()=>{for(const[i,a]of P)if(Math.abs(i-cur)<2)fill($('.box',a),a._o)};idleT=setTimeout(go,scrub?140:0)};
 const paint=()=>{q=0;if(!W)W=s.clientWidth;if(!W)return;const x=Math.max(0,Math.min(N-1,s.scrollLeft/W)),i=Math.min(N-1,Math.floor(x+.0004)),t=Math.max(0,x-i),wide=WIDE();
  for(let j=Math.max(0,i-1);j<=Math.min(N-1,i+2);j++)if(!P.has(j))P.set(j,make(j));for(const[j,a]of P)if(j<i-2||j>i+3){empty($('.box',a));a.remove();P.delete(j)}
  for(const[j,a]of P){const d=j-i;if(!wide){/* one page: it turns away to the left and the next one is already lying under it */
     a.style.visibility=d==0||d==1&&t>0?'visible':'hidden';a.style.zIndex=d==0?2:1;a.style.transform=d==0&&t>0?`rotateY(${(-t*112).toFixed(2)}deg)`:'none';a.style.setProperty('--s',d==0?(t*.75).toFixed(3):d==1?((1-t)*.72).toFixed(3):0);a._l.style.transform=a._r.style.transform='';a._l.style.visibility=a._r.style.visibility=''}
   else{/* an open book: the leaf between carries the words of this page on its front and the picture of the next on its back */
     a.style.transform='none';a.style.visibility='visible';a.style.zIndex=d==0?(t<.5?3:1):d==1?(t<.5?1:3):0;const L0=d==0||d==1&&t>=.5,R0=d==1&&t>0||d==0&&t<.5;a._l.style.visibility=L0?'visible':'hidden';a._r.style.visibility=R0?'visible':'hidden';
     a._r.style.transform=d==0&&t>0?`rotateY(${(-t*180).toFixed(2)}deg)`:'none';a._l.style.transform=d==1?`rotateY(${((1-t)*180).toFixed(2)}deg)`:'none';a._r.style.zIndex=d==0?2:1;a.style.setProperty('--s',0);a._r.style.setProperty('--s',d==0?(t*.8).toFixed(3):((1-t)*.5).toFixed(3));a._l.style.setProperty('--s',d==1?((1-t)*.8).toFixed(3):(t*.5).toFixed(3))}
   a.inert=!(d==0&&t<.02)}
  const n=Math.round(x);if(n!=cur){cur=n;if(cn)cn.textContent=`${n+1} of ${N}`;if(w.isConnected&&scrub!=2)buzz(3);draw()}if(rg&&!scrub)rg.value=x;if(done)done(n)};
 const kick=()=>{if(!q)q=requestAnimationFrame(paint)};s.addEventListener('scroll',kick,{passive:true});
 const ro=new ResizeObserver(()=>{const n=Math.max(0,cur),W1=s.clientWidth;if(W1&&W1!=W){W=W1;s.scrollLeft=n*W;kick()}});ro.observe(s);
 const turn=d=>{const n=Math.max(0,Math.min(N-1,Math.round(s.scrollLeft/W)+d));if(RM.matches)s.scrollLeft=n*W;else sway(n*W)};
 /* a slow, even turn for the arrows (the browser's own is too quick to see a page go over) */
 let aT=0;const sway=y=>{cancelAnimationFrame(aT);const y0=s.scrollLeft,t0=performance.now(),D=560;s.style.scrollSnapType='none';const f=t=>{const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;s.scrollLeft=y0+(y-y0)*e;if(k<1)aT=requestAnimationFrame(f);else s.style.scrollSnapType=''};aT=requestAnimationFrame(f)};
 for(const k of['touchstart','wheel'])s.addEventListener(k,()=>{cancelAnimationFrame(aT);s.style.scrollSnapType=''},{passive:true});
 w.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){buzz(4);turn(+b.dataset.t)}});
 w.addEventListener('keydown',e=>{const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d&&e.target!==rg){e.preventDefault();turn(d)}});
 if(rg){rg.addEventListener('input',()=>{scrub=1;cancelAnimationFrame(aT);s.style.scrollSnapType='none';s.scrollLeft=rg.value*W;clearTimeout(rg._t);rg._t=setTimeout(rg._e,500)});rg._e=()=>{clearTimeout(rg._t);if(!scrub)return;scrub=0;sway(Math.round(rg.value)*W);draw()};rg.addEventListener('change',rg._e)}
 scrub=2;requestAnimationFrame(()=>{W=s.clientWidth;s.scrollLeft=at*W;paint();scrub=0});w._go=n=>{s.scrollLeft=n*W};w._n=()=>Math.max(0,cur);return w}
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
