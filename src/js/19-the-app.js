
/* ---------- the app ---------- */
const dev=document.createElement('div');dev.className='device vph';dev.id='app';dev.style.cssText=vars(TOP.news);
const sideH=`<div class="edge" aria-hidden="true"></div><nav class="side" aria-label="Menu"><button class="mark" data-f="all" aria-label="For you">${ic('logo')}</button>${NAV.map(([k,l,i])=>`<button class="it${k=='all'?' on':''}" data-f="${k}">${ic(i)}<span>${l}</span></button>`).join('')}<button class="it inst" hidden>${ic('dl')}<span>Install app</span></button><p class="hint">Hover or tap the left edge to open</p></nav>`;
dev.innerHTML=`<div class="bgl" aria-hidden="true"><i></i><i></i><i></i></div><div class="app">${sideH}
 <div class="col"><header class="hdr"><button class="mark" data-f="all" aria-label="For you">${ic('logo')}</button><h2>For you</h2><div class="sub"><span class="chip dte"></span><button class="hb fs" aria-label="Full screen" hidden>${ic('full')}</button><button class="hb inst" aria-label="Install app" hidden>${ic('dl')}</button><button class="hb you" data-f="you" aria-label="You: saved, liked and notes">${ic('user')}</button><button class="hb ar" data-f="archive" aria-label="Archive">${ic('arch')}</button></div><div class="htabs" role="tablist" aria-label="Lessons" hidden>${LTABS.map((t,i)=>`<button role="tab" data-lt="${i}"><span>${t[0]}</span></button>`).join('')}<i class="hln"></i></div></header>
 <button class="newp" hidden>${ic('upa')}New posts</button>
 <main class="feed" id="feed" aria-live="polite"><div class="feedin"><div class="load skl" aria-label="Getting today’s posts"><span class="vh">Getting today’s posts…</span>${skelPosts(4)}</div></div></main>
 <div class="dp" role="dialog" aria-modal="true" aria-label="Full story"></div>
 <nav class="bnav" aria-label="Menu">${NAV.map(([k,l,i])=>`<button data-f="${k}" class="${k=='all'?'on':''}">${ic(i)}<span>${l}</span></button>`).join('')}</nav></div>
 <aside class="rail"><label class="srch">${ic('search')}<input type="search" placeholder="Search posts" aria-label="Search posts" autocomplete="off"></label><div class="sres" hidden></div><div class="rbox"></div></aside></div>
 <div class="toast" role="status"></div><div class="isheet" hidden role="dialog" aria-modal="true" aria-labelledby="ish"><div class="isc"><div class="isi">${ic('logo')}</div><h3 id="ish">Install Sutras</h3><p class="ist"></p><ol class="iss"></ol><div class="isb"><button class="isl">Not now</button><button class="isd">I’ve added it</button></div></div></div>`;
document.body.appendChild(dev);
const $=s=>dev.querySelector(s);
const feed=$('.feed'),fin=$('.feedin'),dp=$('.dp'),colEl=$('.col'),bgl=$('.bgl'),hdr=$('.hdr'),side=$('.side'),newp=$('.newp');
/* the page itself scrolls (as on X), so the browser can scroll it on its own fast path and a phone's address bar can tuck away */
const PG=document.scrollingElement||document.documentElement;try{history.scrollRestoration='manual'}catch(e){}
const touch=matchMedia('(hover:none)').matches;
/* phone, tablet or laptop, from the screen's width */
/* the layout is chosen by the page's own width (the layout viewport, documentElement.clientWidth), never by a zoomed-out
   window: coming back from Google sign-in, the installed app's window could report a stale desktop-sized width for a
   moment, the laptop layout was chosen, the page grew wider than the phone and Chrome zoomed out (his report, 19 Dec).
   A layout width much wider than what the phone shows is not believed either (VWF, 00v-viewport.js, his report 21 Dec).
   Phone under 700, tablet 700 to 999 (menu and feed), laptop and tablet landscape from 1000 (menu, feed and right column),
   as X does; the widths of each are in 30y-wide.css (DATA-SPEC 3.25). */
const vwOf=()=>VWF.width();
function lay(){const w=vwOf(),k=w<700?'ph':w<1000?'tb':'lp';if(dev.dataset.v!==k){dev.classList.remove('vph','vtb','vlp');dev.classList.add('v'+k);dev.dataset.v=k;document.body.dataset.v=k;document.documentElement.dataset.v=k;if(k!='ph'){colEl&&colEl.classList.remove('hid')}if(k=='lp')rail()}
 const hh=hdr.offsetHeight;if(hh)dev.style.setProperty('--hh',hh+'px');colBox()}
/* the full story and the pills sit over the middle column, which no longer fills the window */
/* Android tablets can report the window's new width before the page has laid itself out again (on load,
   on rotating, when Chrome's bars settle), which left the story page full width under the menu. So the column's
   place is measured again whenever the column, the menu or the window changes size, and again when a story opens. */
let cbL=-1,cbW=-1;
function colBox(){const r=colEl.getBoundingClientRect();if(r.width<1)return;const l=Math.round(r.left),w=Math.round(r.width);if(l===cbL&&w===cbW)return;cbL=l;cbW=w;dev.style.setProperty('--cl',l+'px');dev.style.setProperty('--cw',w+'px')}
let layQ=0;const layLater=()=>{if(layQ)return;layQ=requestAnimationFrame(()=>{layQ=0;lay()})};
addEventListener('resize',()=>{lay();layLater()},{passive:true});
/* and it is checked again whenever the window may have changed under the page: back from another page or app, shown
   again, refocused, or the visible area resized, and twice more just after start */
addEventListener('pageshow',layLater);addEventListener('focus',layLater);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)layLater()});
if(window.visualViewport)visualViewport.addEventListener('resize',layLater,{passive:true});
addEventListener('orientationchange',()=>{layLater();setTimeout(lay,300)},{passive:true});
addEventListener('pageshow',layLater);
if(window.ResizeObserver){const ro=new ResizeObserver(layLater);ro.observe(document.documentElement);ro.observe(colEl);side&&ro.observe(side)}
let toastT;function toast(s,undo){const t=$('.toast');t.textContent=s;t._u=undo||null;t.classList.toggle('hasu',!!undo);if(undo)t.insertAdjacentHTML('beforeend','<button class="tu">Undo</button>');t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>{t.classList.remove('show');t._u=null},undo?4200:2200)}

/* the moving background follows the post on screen */
let curP=null,t0=0,seenT=0;
function mood(p){const t=TOP[p&&p._k]||TOP.news,tn=p?toneOf(p):'steady',pal=TPAL[tn]||t;
 bgl.style.setProperty('--b1',tc(pal.ac||t.ac,'bg'));bgl.style.setProperty('--b2',tc(pal.bg2||t.bg2,'bg'));bgl.style.setProperty('--b3',tc(t.ac,'bg'));bgl.dataset.t=tn}
function focusOn(el){setCur(el);const p=el&&el.dataset.id&&el.dataset.id!=='cover'?byId(el.dataset.id):null;
 if(curP&&curP!==p){logView(curP,performance.now()-t0)}clearTimeout(seenT);
 if(p!==curP){curP=p;t0=performance.now();if(p){mood(p);seenT=setTimeout(()=>{if(curP===p){markSeen(p);hdrStats()}},1500)}else mood(null)}}

/* pictures fill in just before a post scrolls into view; motion runs only while it is on screen */
const vis=new Map();
/* pictures are drawn in quiet moments, a few at a time, so building one never lands inside a scroll frame */
const artQ=[];let artBusy=false;
const idleRun=window.requestIdleCallback?(f=>requestIdleCallback(f,{timeout:400})):(f=>setTimeout(()=>f({timeRemaining:()=>6}),60));
function fillArt(el){if(PERF.has('noart'))return;const h=el.querySelector('.mdh[data-a],figure.md[data-r]');if(!h)return;const p=byId(el.dataset.id);h.removeAttribute('data-a');if(p)h.outerHTML=mainArt(p);smil(el,el===curEl)}
function flushArt(){if(artBusy||!artQ.length)return;artBusy=true;idleRun(dl=>{artBusy=false;let n=0;
 while(artQ.length&&(n<1||(!scrolling&&dl.timeRemaining()>5))){const el=artQ.shift();if(el.isConnected)fillArt(el);n++}
 if(artQ.length)flushArt()})}
/* a meta row too long for the card (a long topic on a phone) moves its topic to a second line instead of cutting it: all reads first, then the writes */
function fitMeta(els){const two=els.map(el=>{const m=el.querySelector('.ph1');const g=m&&m.querySelector('.tg');return m&&g&&!m.classList.contains('two')&&(g.scrollWidth>g.clientWidth+1||m.scrollWidth>m.clientWidth+1)?m:null});for(const m of two)if(m)m.classList.add('two')}
const nearIO=new IntersectionObserver(es=>{const fm=es.filter(e=>e.isIntersecting).map(e=>e.target);if(fm.length)idleRun(()=>fitMeta(fm));for(const e of es)if(e.isIntersecting){const el=e.target;nearIO.unobserve(el);
 const b=e.boundingClientRect,r=e.rootBounds;if(r&&b.bottom>r.top-40&&b.top<r.bottom+40)fillArt(el);else artQ.push(el)}flushArt()},{rootMargin:'1400px 0px'});
/* only the cards near the screen keep their pictures: one that scrolls far away gives its drawing back (its box stays, so nothing moves) and draws again on the way back */
const farIO=new IntersectionObserver(es=>{for(const e of es)if(!e.isIntersecting){const el=e.target,f=el.querySelector('figure.md');if(f&&!f.dataset.r&&!el.querySelector('.mdh[data-a]')){f.dataset.r='1';f.innerHTML='';nearIO.observe(el)}}},{rootMargin:'4200px 0px'});
const visIO=new IntersectionObserver(es=>{if(PERF.has('noio'))return;for(const e of es){const el=e.target;if(e.isIntersecting){if(el.classList.contains('st')||MUP.f){if(!el.classList.contains('in'))el.classList.add('kq');still(el)}else if(scrolling){if(!el.classList.contains('in'))el.classList.add('kq');el.classList.add('kz')}el.classList.add('in','on');vis.set(el,e.intersectionRatio)}else{el.classList.remove('on');vis.delete(el)}}
 if(!scrolling)pickCur()},{threshold:[0,.2,.4,.6,.8,1]});
function pickCur(){let best=null,r=-1;for(const [el,v] of vis){const b=el.getBoundingClientRect(),fr={top:0,height:innerHeight},mid=fr.top+fr.height*.42,d=Math.abs((b.top+b.bottom)/2-mid),s=v*2-d/fr.height;if(s>r){r=s;best=el}}if(best)focusOn(best)}
let scpEl=null,scrolling=false,scT=0,lastY=0,hidT=0;
addEventListener('scroll',()=>{if(state.det||PERF.has('noscr'))return;const y=PG.scrollTop,d=y-lastY;/* read first, then change classes: no forced layout */
 if(!scrolling){scrolling=true;feed.classList.add('scr');document.documentElement.classList.add('scr');scpEl=curEl;if(scpEl)scpEl.classList.add('scp')}clearTimeout(scT);scT=setTimeout(()=>{scrolling=false;feed.classList.remove('scr');document.documentElement.classList.remove('scr');if(scpEl){scpEl.classList.remove('scp');scpEl=null}pickCur();flushArt();savePlace()},140);
lastY=y;if(d)MUP.f=d<0;if(dev.dataset.v!='lp'&&!SX.open){if(d>6&&y>120){if(!colEl.classList.contains('hid'))colEl.classList.add('hid')}else if((d<-6||y<60)&&colEl.classList.contains('hid'))colEl.classList.remove('hid')}
 if(y<40&&pending)newp.classList.add('top')},{passive:true});

let LIST=[];
function render(keep){visIO.disconnect();nearIO.disconnect();farIO.disconnect();vis.clear();const y=PG.scrollTop;
 const {head,list,seenL}=compose();LIST=list;state.posts=[...list,...seenL];
 let h=head;
 if(list.length)h+=list.map(post).join('');
 if(state.f=='all'){const sub=seenL.length?(stale()?'Posts you’ve already seen':'Today’s posts you’ve already seen'):Object.keys(rd).length?'Posts you’ve read are in History, by day':'New posts arrive every morning';h+=(list.length?caughtUp(list,sub):divider('Nothing new right now',sub))+seenL.map(post).join('')}
 else if(!list.length)h+=state.f=='lessons'?empty(...LTEMPTY(state.lt|0)):state.f=='you'?((t=>t[3]?empty(...t[3]):'')(YOU_TABS.find(t=>t[0]==state.yt)||YOU_TABS[0])):state.f=='saved'||state.lib=='saved'?empty('Nothing saved yet','Open a story and tap Save under it to keep it here. Saves stay on this device only.'):state.lib=='watched'?empty('Nothing watched yet','Posts you read stay here with their day.'):state.lib=='read'?empty('Nothing read yet','Read a story to its end, or tap its check mark, and it moves here from For you.'):state.f=='archive'&&state.lib&&state.lib!=='starter'&&!state.days[state.lib]&&state.lib!==state.data.date?skelPosts(3):empty('All caught up here','New posts arrive every morning.');
 fin.innerHTML=h;
 fin.querySelectorAll('.post,.brief').forEach(el=>{visIO.observe(el);if(el.classList.contains('post')){nearIO.observe(el);farIO.observe(el)}});
 smil(fin,0);curEl=null;PG.scrollTop=keep?y:0;hdrStats();if(!keep)curP=null;r6after()}
function hdrStats(){const dt=$('.dte'),o=stale();dt.textContent=(o?'Latest: ':'')+dayName(state.data.date);dt.classList.toggle('old',o);dt.title=o?'Today’s edition isn’t out yet':'';dev.querySelectorAll('.hb.you,.side .it[data-f="you"],.bnav [data-f="you"]').forEach(b=>b.classList.remove('dot'))}
function setF(f,lib){if(f==state.f&&!lib&&f!='archive'){scrollTo({top:0,behavior:beh()});return}PLACE[placeKey()]=PG.scrollTop;state.f=f;if(lib)state.lib=lib;ltShow();$('.hdr h2').textContent=TITLE[f]||'For you';
 dev.style.cssText=vars(TOP[f]||TOP.news)+';--hh:'+(hdr.offsetHeight||56)+'px';cbL=cbW=-1;colBox();dev.querySelectorAll('[data-f]').forEach(b=>b.classList.toggle('on',b.dataset.f==f&&!b.classList.contains('mark')&&!b.classList.contains('xt')&&(!b.classList.contains('hb')||b.classList.contains('you'))));
 if(f!='explore')dev.querySelectorAll('.bnav [data-f="explore"],.side [data-f="explore"]').forEach(bx=>bx.classList.toggle('on',XF.has(f)));
 colEl.classList.remove('hid');closeP(true);fin.classList.add('sw');setTimeout(()=>{render();rail();fin.classList.remove('sw');const y=PLACE[placeKey()];if(y)PG.scrollTop=y},170)}
/* Back keeps your place: each list remembers where you were, and the page remembers its spot when you leave and come back */
const PLACE={};const placeKey=()=>state.f+'|'+(state.f=='archive'?state.lib||'':state.f=='lessons'?'lt'+(state.lt|0):'');
function savePlace(){if(state.det)return;const top=(hdr.getBoundingClientRect().bottom||0)+4;let at=null;for(const el of fin.querySelectorAll('.post')){const r=el.getBoundingClientRect();if(r.bottom>top){at={id:el.dataset.id,dy:Math.round(r.top-top)};break}}
 try{sessionStorage.setItem('dr_place',JSON.stringify({k:placeKey(),d:state.data.date,y:PG.scrollTop,at}))}catch(e){}}
function restorePlace(){let s=null;try{s=JSON.parse(sessionStorage.getItem('dr_place')||'null')}catch(e){}if(!s||s.k!==placeKey()||s.d!==state.data.date)return;
 const el=s.at&&fin.querySelector(`.post[data-id="${CSS.escape(s.at.id)}"]`);if(el){const top=(hdr.getBoundingClientRect().bottom||0)+4;PG.scrollTop+=el.getBoundingClientRect().top-top-s.at.dy}else PG.scrollTop=s.y}
addEventListener('pagehide',savePlace);
