
/* ---------- full page ---------- */
let pushed=false,secIO=null;
function open(p,how){if(!p)return;prep(p);const was=state.det;if(!was||how!='wander'&&how!='trail')WT=[];state.det=p;if(!state.posts.includes(p))state.posts.push(p);
 lay();dp.style.cssText=vars(TOP[p._k]||TOP.news)+';'+fontVars(p);dp.dataset.id=p.id;dp.innerHTML=page(p);MUP.p=false;dp.classList.add('open');dp.querySelectorAll('.dsec').forEach(x=>smil(x,0));
 /* the feed behind is told it is covered two frames later, once the page is already moving, so the tap's frame only draws the page */
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(state.det!==p)return;setCur(null);colEl.classList.add('dim');document.body.classList.add('pg')}));/* the page behind is held still by the story itself (it contains its own scrolling); only the laptop, with a mouse wheel over the side columns, also locks the page, since switching the page's overflow re-lays out the whole feed */if(dev.dataset.v=='lp')document.documentElement.classList.add('lock');mood(p);
 if(!was){try{history.pushState({dr:1},'', '#p='+encodeURIComponent(p.id));pushed=true}catch(e){pushed=false}}else{try{history.replaceState({dr:1},'','#p='+encodeURIComponent(p.id))}catch(e){}}
 /* the bookkeeping waits until the page has started to move, so the tap is answered first */
 setTimeout(()=>{tstat(p.tp).dp++;prof.deep[p.id]=brief(p);markSeen(p);persist()},60);
 const body=dp.querySelector('.dbody'),chips=[...dp.querySelectorAll('.prog button')];secIO&&secIO.disconnect();
 secIO=new IntersectionObserver(es=>{for(const e of es){const s=e.target;if(e.isIntersecting&&(s.classList.contains('st')||dscr&&MUP.p))still(s);else if(e.isIntersecting&&dscr)s.classList.add('kz');s.classList.toggle('on',e.isIntersecting);if(e.isIntersecting&&!dscr)markPl(s,'on');smil(s,e.isIntersecting);if(e.isIntersecting){s.classList.add('in');if(!s.dataset.cd){s.dataset.cd=1;count(s,s.classList.contains('st'))}}}},{root:body,threshold:.25});
 dp.querySelectorAll('.dsec').forEach(s=>secIO.observe(s));
 PT.on=-2;PT.chips=chips;PT.body=body;requestAnimationFrame(()=>{if(state.det===p)partPick()});
 if(how=='quiz')setTimeout(()=>jumpTo(dp.querySelector('#qz')),380);if(how=='num')setTimeout(()=>{const n=[...dp.querySelectorAll('.dsec')].find(s=>/numbers|example|picture|words/i.test(s.querySelector('h4').textContent));jumpTo(n)},380)}
/* the part being read (his item 1, 22 Dec): the last part whose top has passed a line a third of the way down the story,
   or the last part once the story's end is reached. Its tab lights and comes into view (centred) only when the part changes,
   so the tab row no longer scrolls on every section event; the edge that hides more tabs fades (99x-guards.css). */
const PT={on:-2,chips:[],body:null,f:0};
function partPick(){const b=PT.body,C=PT.chips;if(!b||!C.length||!b.isConnected)return;const S=b.querySelectorAll('.dsec');if(!S.length)return;
 const pr=b.querySelector('.prog'),bt=b.getBoundingClientRect().top+(pr?pr.offsetHeight:0),line=(b.clientHeight-(pr?pr.offsetHeight:0))*.33;
 let i=0;for(const s of S){if(s.getBoundingClientRect().top-bt<=line)i=+s.dataset.s;else break}
 if(b.scrollTop+b.clientHeight>=b.scrollHeight-4)i=+S[S.length-1].dataset.s;
 const n=C[0].parentNode;if(n){const w=n.scrollWidth>n.clientWidth+2;n.classList.toggle('fl',w&&n.scrollLeft>4);n.classList.toggle('fr',w&&n.scrollLeft+n.clientWidth<n.scrollWidth-4)}
 if(i===PT.on)return;const first=PT.on===-2;PT.on=i;
 C.forEach((c,k)=>{const on=k==i;c.classList.toggle('on',on);if(on)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
 const c=C[i];if(c&&n&&n.scrollWidth>n.clientWidth+2){const x=Math.max(0,Math.min(n.scrollWidth-n.clientWidth,c.offsetLeft-(n.clientWidth-c.offsetWidth)/2));if(Math.abs(n.scrollLeft-x)>2)n.scrollTo({left:x,behavior:first?'auto':beh()})}}
dp.addEventListener('scroll',e=>{const t=e.target;if(!t.classList)return;if(t.classList.contains('prog')){const n=t,w=n.scrollWidth>n.clientWidth+2;n.classList.toggle('fl',w&&n.scrollLeft>4);n.classList.toggle('fr',w&&n.scrollLeft+n.clientWidth<n.scrollWidth-4);return}
 if(!t.classList.contains('dbody')||PT.f)return;PT.f=1;requestAnimationFrame(()=>{PT.f=0;partPick()})},{capture:true,passive:true});
function jumpTo(el){if(!el)return;const b=dp.querySelector('.dbody'),pr=dp.querySelector('.prog'),at=()=>el.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop-(pr?pr.offsetHeight:0)-8;b.scrollTo({top:at(),behavior:beh()});
 /* parts further down are laid out only as they come near, so their true place is known once the scroll arrives: settle there */
 clearTimeout(jumpTo.t);jumpTo.t=setTimeout(()=>{if(!el.isConnected)return;const y=at();if(Math.abs(y-b.scrollTop)>6)b.scrollTo({top:y,behavior:beh()})},beh()=='smooth'?520:60)}
function closeP(silent){if(!state.det)return;dp.classList.remove('open');colEl.classList.remove('dim');document.body.classList.remove('pg');document.documentElement.classList.remove('lock');state.det=null;secIO&&secIO.disconnect();
 const wn=WT.length;WT=[];if(pushed&&!silent){pushed=false;try{wn?history.go(-(wn+1)):history.back()}catch(e){}}else if(pushed){pushed=false;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
 /* the feed picks its current post once the page has started to slide away, so the tap is answered first */
 curP=null;setTimeout(()=>{if(state.det)return;const el=[...vis.keys()][0];setCur(null);if(el)focusOn(el)},80);setTimeout(()=>{if(!state.det)dp.innerHTML=''},450)}
addEventListener('popstate',()=>{if(lbPop())return;if(wBack())return;if(state.det){pushed=false;closeP(true)}});
function count(el,now){el.querySelectorAll('[data-c]').forEach(t=>{const v=+t.dataset.c,dec=+t.dataset.dec||0,pre=t.dataset.pre||'',suf=t.dataset.suf||'';if(!isFinite(v)||!v)return;const s0=performance.now()+120;if(RM.matches||now){t.textContent=pre+(v<0?'−':'')+num(Math.abs(v),dec)+suf;return}
 const step=n=>{const k=Math.max(0,Math.min(1,(n-s0)/1300)),e=1-(1-k)**4;t.textContent=pre+(v<0?'−':'')+num(Math.abs(v)*e,dec)+suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}

/* while a full story scrolls, sections that slide in arrive finished and looping motion holds its pose; when the story stops, the sections in view draw themselves in */
let dscr=false,dscT=0;
dp.addEventListener('scroll',e=>{const b=e.target;if(!b.classList||!b.classList.contains('dbody'))return;{const y=b.scrollTop,d=y-(b._ly||0);b._ly=y;if(d)MUP.p=d<0}if(!dscr){dscr=true;dp.classList.add('scr');dp.querySelectorAll('.dsec.on').forEach(x=>x.classList.add('scp'))}clearTimeout(dscT);dscT=setTimeout(()=>{dscr=false;dp.classList.remove('scr');dp.querySelectorAll('.dsec.scp').forEach(x=>x.classList.remove('scp'));dp.querySelectorAll('.dsec.on.kz').forEach(replay)},140)},{capture:true,passive:true});
