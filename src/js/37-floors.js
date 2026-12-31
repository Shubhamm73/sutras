/* ---------- floors. Under an opened post there is another one. At its end stands one line, and from the line a thread hangs down to the floor.
   Pulled up, the floor parts along the thread and shows the picture under it; it stops wherever the hand stops, and closes the way it opened.
   First the post's own second turn, then the floors its writer added, then the older posts on its thread, one under another to the first of them.
   Nothing here loads while somebody pulls: the next floor is written and drawn while the one above it is still being read ---------- */
const ASKS={next:'And what happened after that?',disagrees:'Did anybody look again?',stops:'Is it always true?',home:'And nearer home?',person:'Who was behind it?',found:'What do people leave out?'};
const floorsOn=p=>!!(MORE.floors&&!p.old&&p.key&&p.mood!='grim'),FLOORT=560;
/* s: a small post of its own (a second turn, a writer's floor); q: a whole older post */
function floorHTML(ask,s,q){const g=s||q,W=q?wordsFor(q):[],v=q&&q.verse;
 return `<button class="pull" data-pull><span>${esc(ask)}</span></button><div class="well"><div class="stage"><div class="box"></div></div><i class="lip a"></i><i class="lip b"></i></div>
 <div class="txt">${q&&/^\d{4}/.test(q.d)?`<p class="by">${dlong(q.d)}</p>`:''}<h2 class="top${big(g.top)}">${esc(g.top)}</h2>${v?(W.length&&wordVerse(v,W)||verseHTML(v)):''}<div class="turn">${paras(g.turn)}</div>${v&&v.en?`<p class="en">${esc(v.en)}${v.tr?` <span>${esc(v.tr)}</span>`:''}</p>`:''}${g.line?`<p class="line${lineCls(g.line)}">${esc(g.line)}</p>`:''}${q?(q.more.length||q.second?'<button class="fmore" data-fmore>The rest of this one</button>':'')+actsHTML(q):''}${s&&s.world?`<button class="wgo" data-world="${esc(s.world)}">Go in</button>`:''}</div>`}
const floorRest=q=>`<div class="more">${moreHTML(q.more)}</div>${q.second?secHTML(q.second):''}<div class="src">${q.s.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join('')}${credit(q.ph)}</div>`;
function floorsInto(e,p){if(!floorsOn(p))return;const s=e._s,seen=new Set([p.key]),Q=[],V=new Set(),F=[];let last=p,busy=0,done=0,raf=0,t0=0,wide1=0;
 if(MORE.second&&p.second&&!faceOf(p))Q.push([p.second,ASKS[p.second.kind]||ASKS.found]);
 for(const f of p.floors||[])Q.push([f,f.ask||'And under that?']);
 /* how far a floor has opened: shut while it comes up from the foot of the screen, open by the middle. It goes there evenly, as every picture does */
 const goal=(f,H)=>{const r=f._w.getBoundingClientRect(),y=r.top+r.height/2;return clamp1((H*.94-y)/(H*.38))};
 const put=(f,v)=>{if(f._f===v)return;const was=f._f,l=clamp1(v/.7),k=l*l*(3-2*l);f._f=v;f._a.style.transform=`translate3d(0,${(-k*106).toFixed(2)}%,0)`;f._b.style.transform=`translate3d(0,${(k*106).toFixed(2)}%,0)`;turned(f,clamp1((v-.28)/.72)*(1+LEAD)-LEAD);if(was!=null&&was<.5&&v>=.5)buzz(5)};
 const tick=t=>{raf=0;const dt=Math.min(40,t0?t-t0:8),H=s.clientHeight;t0=t;let more=0;
  for(const[f,g]of[...V].map(f=>[f,goal(f,H)])){const v=f._f;let n=g;if(RM.matches)n=g>.4?1:0;else if(v!=null&&Math.abs(g-v)>.0008){const d=(g-v)*(1-Math.exp(-dt/TLAG)),m=dt/FLOORT;n=v+(d>m?m:d<-m?-m:d);more=1}put(f,n)}
  if(more)go();else t0=0};
 const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 const near=new IntersectionObserver(E=>{for(const x of E){const b=$('.box',x.target);if(x.isIntersecting)fill(b,x.target._o);else empty(b)}},{root:s,rootMargin:'110% 0px 130% 0px'});
 const vis=new IntersectionObserver(E=>{for(const x of E){if(x.isIntersecting)V.add(x.target);else{V.delete(x.target);put(x.target,x.boundingClientRect.top>0?0:1)}}go()},{root:s,rootMargin:'6% 0px 6% 0px'});
 const foot=el('fend');s.append(foot);
 /* the next one down; null at the end of the thread. A sad one is never pulled up from under another */
 const next=async()=>{const w=Q.shift();if(w)return{s:w[0],ask:w[1]};const n=wide1?null:await older();if(n||wide1)return n;
  /* and under all of them the world it belongs to */
  wide1=1;await worlds();const W=[...seen].map(worldOf).find(Boolean);return W?{s:{top:W.name,turn:[W.sub],line:'',scene:W.scene,world:W.id},ask:'It’s one story in something bigger.'}:null};
 const older=async()=>{await links();const l=linkOf(last),to=last.thr&&last.thr.to||l&&l.to,j=joinOf(last);if(!to||!j||seen.has(to))return null;seen.add(to);
  const q=await byKey(to);if(!q||q.mood=='grim'||q.old)return null;last=q;return{q,ask:j}};
 const end=()=>{done=1;watch2.disconnect();const t=threadOf(p);if(!t)return;foot.innerHTML=`<button class="loose" data-thread><span>All of it: ${esc(LK2.names[t]||'')}</span>${CURL}</button>`;foot.dataset.id=p.id;foot._p=p};
 /* a floor is built between two movements, never in the middle of one */
 const calm=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(r,{timeout:450}):setTimeout(r,40));
 const more=async()=>{if(busy||done)return;busy=1;const n=await next().catch(()=>null);if(n)await calm();busy=0;if(!e.isConnected)return;if(!n){end();return}
  const P=n.q||p,k=p.key+F.length,f=el('flo m-'+P.mood,floorHTML(n.ask,n.s,n.q),'section');f.dataset.id=P.id;f._p=P;f._own=!!n.q;f.setAttribute('aria-label',(n.s||n.q).top);
  f._o=n.q?sceneOf(n.q):n.s.scene&&thingOK(n.s.scene.a)?sceneOf({...p,ph:null,scene:n.s.scene,key:k}):sceneOf({sub:p.sub,top:n.s.top,turn:n.s.turn,line:n.s.line,mood:p.mood,key:k,id:p.id});
  COL(f,f._o);f._w=$('.well',f);[f._a,f._b]=$$('.lip',f);$('.box',f)._p=P;if(n.q)learnPosts([n.q]);foot.before(f);F.push(f);put(f,0);near.observe(f);vis.observe(f);/* asked again from the start: a foot that stayed in reach would never be called a second time */watch2.unobserve(foot);watch2.observe(foot)};
 const watch2=new IntersectionObserver(E=>{/* on a busy phone two answers come at once: the last one counts */if(E[E.length-1].isIntersecting)more()},{root:s,rootMargin:'0px 0px 170% 0px'});
 s.addEventListener('scroll',()=>{go();for(const f of F)if(f._own&&!f._rd&&$('.acts',f).getBoundingClientRect().top<innerHeight){f._rd=1;markSeen(f._p.id);markRead(f._p)}},{passive:true});
 setTimeout(()=>{if(e.isConnected)watch2.observe(foot)},RM.matches?60:700)}
document.addEventListener('click',e=>{const T=e.target,b=T.closest&&T.closest('[data-pull],[data-fmore]');if(!b)return;e.stopPropagation();const f=b.closest('.flo'),s=f.closest('.scr');buzz(5);
 if(b.dataset.fmore!=null){const d=el('frest',floorRest(f._p));b.replaceWith(d);if(!RM.matches)d.animate([{opacity:0,transform:'translate3d(0,-6px,0)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});return}
 const r=f._w.getBoundingClientRect();s.scrollTo({top:s.scrollTop+r.top+r.height/2-s.clientHeight*(WIDE()?.5:.34),behavior:RM.matches?'auto':'smooth'})},true);
