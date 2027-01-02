/* ---------- start: the saved copy of today at once, the network's copy behind it ---------- */
const later=(a,b)=>!a||!b?!!a:a.date>b.date||(a.date==b.date&&(a.updated||'')>(b.updated||''));
async function open1(F){const t=today();DAYF[F.date]=F;DAY=F;if(APP.on)appSeen();learnPosts(F.posts);
 if(sunPage()){await sundayPaint(F);return}
 /* nothing new by ten: twelve they haven't seen. Before ten, yesterday's page stays as it was */
 if((F.date<t&&hourNow()>=10&&!FAKE||Q.has('late'))&&F.path){const x=await threadWithout(F,t);if(x){LIST=x.posts;DAY={...F,show:t,path:x.path,tomorrow:''};paint();return}}
 else if(F.date<t&&hourNow()>=10&&!FAKE||Q.has('late')){const L=await dayWithout(F,t).catch(()=>null);if(L&&L.length>5){LIST=L;DAY={...F,show:t,tomorrow:''};paint();return}}
 LIST=(Q.has('all')?F.posts:dayFor(F)).filter(p=>!SENT||p.id!=SENT.id);paint();if(APP.on)appSeen()}/* ?all shows every post of the day (the checks look at all of them) */
const atRest=()=>scrollY<120&&!LAY.length&&!PL.on&&!sheetOn();
async function take(F){if(!F)return;/* a page that comes late waits until the first light has run, and never cuts it off */if(DAWN.runs()){setTimeout(()=>take(F),300);return}if(later(F,DAY&&{date:DAY.date,updated:DAYF[DAY.date]?DAYF[DAY.date].updated:''})){if(!DAY||atRest())await open1(F);else{PEND=F;if(F.date!=DAY.date)toast('Today’s posts are in.','Open',()=>{const P=PEND;PEND=null;if(!P)return;popTo(0,1);history.replaceState({l:0},'');scrollTo(0,0);open1(P)})}}}
(async()=>{history.scrollRestoration='manual';if(history.state&&history.state.l)history.replaceState({l:0},'');else history.replaceState({l:0},'');
 const f=obj({v:ls.get('dr_first',null)}).v;if(typeof f!='string'){const has=Object.keys(localStorage).some(k=>/^(dr_|dailyreels-)/.test(k)&&!['dr_dev','dr_sm'].includes(k));ls.set('dr_first',has||navigator.webdriver?'2000-01-01':today())}
 /* a link someone sent: that post first, about to turn, then the reader's own day under it */
 const m=/^#p=(.+)$/.exec(location.hash),q=Q.get('p');let want=null;if(q){const[d,...r]=q.includes('~')?q.split('~'):[q.slice(0,10),'p:'+q.slice(11)];want={d,id:r.join('~')}}else if(m)want={d:'',id:decodeURIComponent(m[1])};
 if(want){history.replaceState({l:0},'',location.pathname);SENT=await Promise.race([byId(want.id,want.d),new Promise(r=>setTimeout(r,6000))])||null}
 let F=LOCAL&&LOCAL.date==today()?LOCAL:null;if(!F){const n=await Promise.race([NET,new Promise(r=>setTimeout(()=>r(undefined),LOCAL?2500:9000))]);F=norm(n)||LOCAL||norm(await NET)}
 if(!F){const L=await reserve().catch(()=>[]);if(L.length>5){learnPosts(L);LIST=choose(L,today(),wantOf(L),{...cntOf(L),news:0});DAY={date:today(),fmt:3,posts:L,tomorrow:'',mkt:null};paint()}else paint()}
 else await open1(F);
 document.documentElement.classList.add('ready');if(APP.on)appReady();if(document.fonts)document.fonts.ready.then(()=>THR.lay());NET.then(j=>take(norm(j))).catch(()=>{});
 if(SENT){const a=$('.post.sent',home);if(a)setTimeout(()=>{if(scrollY<20)glide(openY(a),2600)},1500)}
 const go=Q.get('go');if(go){history.replaceState({l:0},'',location.pathname);if(go=='saved')bookOpen();else if(go=='search'){const e=exploreOpen();setTimeout(()=>$('input',e).focus(),300)}else if(go=='listen')toast('Tap to hear today.','Listen',listen)}
 /* once the first scene stands, the pictures of the whole day come in behind it, so a quick thumb never meets an empty stage */
 if(SCN.ok)setTimeout(()=>{SCN.pre(LIST.map(p=>sceneOf(p)));for(const p of LIST)if(p.ph){const i=new Image;i.referrerPolicy='no-referrer';i.src=p.ph.u}},700);
 /* Explore and the book are made ready while the reader looks at the first post */
 setTimeout(()=>idle(()=>{pageOf('book');setTimeout(()=>idle(()=>pageOf('look')),500)}),1500);
 tally('open');const n=ddiff(today(),ls.get('dr_first','2000-01-01'))+1;if(n>=1&&n<=3)tally('new'+n);
 if(+ls.get('dr_fresh',0)&&Date.now()-ls.get('dr_fresh',0)<12e4){ls.set('dr_fresh',0);history.replaceState({l:0},'',location.pathname);toast('Fresh copy loaded. Everything you saved is still here.')}
 const E=new IntersectionObserver(x=>{if(x[0].isIntersecting)tally('end')});const en=$('.end');if(en)E.observe(en)
})();
/* back after a while: a new day, or a newer copy */
document.addEventListener('visibilitychange',()=>{if(document.hidden||FAKE)return;if(!DAY||DAY.date<today())getJ('data/latest.json?t='+Date.now(),{cache:'no-store'}).then(j=>{const F=norm(j);if(j&&F){try{localStorage.setItem(LK,JSON.stringify(j))}catch(e){}take(F)}})});
if('serviceWorker' in navigator&&(location.protocol=='https:'||Q.has('sw'))){const reg=()=>setTimeout(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{
  /* what the next offline open needs: the days, the library, and the pictures of today's scenes */
  idle(async()=>{const d=(await index()).slice(0,7),U=new Set(['data/latest.json','data/index.json','data/links.json','data/worlds.json','lib/timeless.json','lib/starter.json','lib/reserve.json','lib/threads.json','art/lines.json','art/p/window.webp','art/p/sun.webp','art/p/book-open.webp','art/bk-night.webp','art/bk-table.webp',...d.map(x=>'data/day-'+x+'.json')]);const R=await reserve().catch(()=>[]);for(const p of [...LIST,...R]){const o=sceneOf(p.ph?{...p,ph:null}:p);for(const x of[o.a,o.b])if(x)U.add('art/p/'+x+'.webp');const w=o.how=='counts'?'space':o.place;U.add('art/bk-'+w+'.webp');U.add('art/fr-'+w+'.webp')}r.active&&r.active.postMessage({warm:[...U]})})}).catch(()=>{}),2500);document.readyState=='complete'?reg():addEventListener('load',reg)}
/* ?t lets a check ask for the thread of any day */
if(Q.has('t'))window.SUTRA_T={THR,norm:x=>norm(x),reserve};
}
