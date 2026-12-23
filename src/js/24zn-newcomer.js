/* ---------- Newcomers and word of mouth (the first-impression review of 21 Dec 2026; his answer: all 14 changes, all
   defaults; DATA-SPEC 3.22, QUALITY-RULES 14). Friends who opened Sutras saw "For you", a macroeconomics lesson three
   times over, fifteen kinds of card and labels only the owner knew, and closed it as "one more app". This layer:
     1  a welcome screen on the very first open: the name, one promise, pick what you like, Start (or the 60-second tour)
     4  the first 3 days hide what only makes sense later: Back for review, Daily recall, the series line, the night note
     5  a new reader's For you opens on the day's surprise (Wait, what?) and a news story with a photo; One thing comes
        after the third post
     6  a new reader's cards carry only Read, Save and Share, with no Wander chips and no "The thread" box
     7  the picks decide what For you shows (News always; Markets & money, Science & nature, Mind & wisdom,
        Verses & poems, Quizzes), changeable under You, Settings; every poem shows its meaning in one English line
     3  (everyone) the card that One thing explains never sits right under it: it moves to the 7th place or later
     8  (everyone) a thin line on the briefing row fills as today's posts are read; the end card says how many
     9  (everyone) after a guess: how readers answered (once the counts table exists) and Challenge a friend
    10  (everyone) Today in 3, a 9:16 picture of the day's news, surprise and idea, on the end card
    12  (everyone) on the end card, once today is read and the app is not installed: Add Sutras to your home screen
    13  the 60-second tour opens Morning stories from its first frame
    14  (everyone, once the owner has set up supabase/counts.sql) counts with no names: which day, which card, which event
   Nothing here asks for a permission, sends a notification or reads anything aloud (his standing rules). ---------- */

/* ---- 7: what the reader picked. dr_int is a list of group keys; no list means everything (every reader before 21 Dec) ---- */
const INT=[['news','News'],['money','Markets & money'],['sci','Science & nature'],['mind','Mind & wisdom'],['verse','Verses & poems'],['quiz','Quizzes']];
const INT_DEF=['news','sci','mind','quiz'];
const INT_TP={money:['micro','macro','money','fin'],
 sci:['phys','chem','envs','mnat','anim','how','math','stat','cs','ml','ai','bio','nature'],
 mind:['psych','pers','game','ethics','philo','grit','hist','big','story','words','power','wis'],
 verse:['veda','poem']};
function intGet(){let v=null;if(NW.peek){try{v=JSON.parse(sessionStorage.getItem('dr_int_p')||'null')}catch(e){}}else v=ls.get('dr_int',null);
 return Array.isArray(v)?[...new Set(['news',...v.filter(k=>INT.some(x=>x[0]==k))])]:null}
function intSet(v){v=[...new Set(['news',...v])];if(NW.peek){try{sessionStorage.setItem('dr_int_p',JSON.stringify(v))}catch(e){}}else ls.set('dr_int',v)}
/* the group a card belongs to: news and world are News; markets are money; poems and verses are Verses & poems */
function intOf(p){if(!p)return null;const k=p._k;if(k=='news'||k=='world')return 'news';if(k=='markets')return 'money';if(k=='poems'||p.tp=='poem')return 'verse';
 for(const g in INT_TP)if(INT_TP[g].includes(p.tp))return g;return null}
const intKeep=(I,p)=>{const g=intOf(p);return !g||g=='news'||I.includes(g)};

/* ---- 14 and 9: counts with no names (supabase/counts.sql). Until the owner runs that file the server answers "not found";
   the app then waits a day before it asks again, so it costs nothing. One of each event per device per day. ---- */
const TLY={ok:null,p:null,got:{}};
const tlyCfg=()=>typeof ACC_CFG!='undefined'&&ACC_CFG.url&&ACC_CFG.key?ACC_CFG:null;
function tlyOff(){const o=ls.get('dr_tlyoff','');return o===today()}
/* the first call finds out whether the counts exist; calls made meanwhile wait for it, so a day with no table costs one call */
async function tlyCall(c,fn,body){try{const r=await fetch(c.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true});
  if(r.status==404){TLY.ok=false;ls.set('dr_tlyoff',today());return null}TLY.ok=true;if(!r.ok)return null;const t=await r.text();return t?JSON.parse(t):null}catch(e){if(TLY.ok==null)TLY.p=null;return null}}
async function tlyRpc(fn,body){const c=tlyCfg();if(!c||tlyOff()||NW.peek||navigator.webdriver||TLY.ok===false)return null;
 if(TLY.ok==null){if(TLY.p){await TLY.p;if(TLY.ok!==true)return null}else{const q=tlyCall(c,fn,body);TLY.p=q;return q}}
 return tlyCall(c,fn,body)}
function tly(card,ev){if(!card||!ev||navigator.webdriver)return;const td=today(),st=ls.get('dr_tly',{});const S=st.d===td&&Array.isArray(st.s)?st.s:[],k=card+'|'+ev;
 if(S.includes(k))return;S.push(k);ls.set('dr_tly',{d:td,s:S.slice(-200)});tlyRpc('sutras_bump',{p_day:(state.data&&state.data.date)||td,p_card:String(card).slice(0,120),p_ev:ev})}
/* how readers answered one guess: [count for A, B, C], or null while too few have answered */
async function tlyGuess(id){if(TLY.got[id]!==undefined)return TLY.got[id];const rows=await tlyRpc('sutras_tally_get',{p_card:String(id).slice(0,120)});
 let out=null;if(Array.isArray(rows)){const n=[0,0,0];rows.forEach(r=>{const m=/^g([0-2])$/.exec(r.ev||'');if(m)n[+m[1]]+=+r.n||0});if(n[0]+n[1]+n[2]>=10)out=n}
 TLY.got[id]=out;return out}

/* ---- 1: the welcome screen, on a new reader's first open only ---- */
const wel=document.createElement('div');wel.className='welc';wel.hidden=true;wel.setAttribute('role','dialog');wel.setAttribute('aria-modal','true');wel.setAttribute('aria-labelledby','welh');document.body.appendChild(wel);
let welPick=null;
function welHTML(){const P=welPick;
 return `<div class="welin"><div class="welmk" aria-hidden="true">सू</div><p class="welnm">Sutras</p>
 <h1 id="welh">10 minutes a day that leave you sharper about the world, then it stops.</h1>
 <p class="welsub">The news, what it means for you, and one idea worth keeping. No endless feed.</p>
 <p class="wellb">Pick what you like</p>
 <div class="welch" role="group" aria-label="Pick what you like">${INT.map(([k,l])=>{const on=P.includes(k),lock=k=='news';
  return `<button type="button" class="welc1${on?' on':''}" data-wint="${k}" aria-pressed="${on}"${lock?' aria-disabled="true"':''}>${on?ic('chk'):''}<span>${esc(l)}</span>${lock?'<small>always</small>':''}</button>`}).join('')}</div>
 <button type="button" class="welgo" data-wgo="1">Start today’s 10 minutes</button>
 <button type="button" class="weltour" data-wgo="tour">Or see today in 60 seconds</button>
 <p class="welft">You can change these any time under You, Settings.</p></div>`}
function welShow(){if(!wel.hidden)return;welPick=intGet()||[...INT_DEF];wel.innerHTML=welHTML();wel.hidden=false;document.documentElement.classList.add('welon');
 requestAnimationFrame(()=>{wel.classList.add('on');const b=wel.querySelector('.welgo');try{b&&b.focus({preventScroll:true})}catch(e){}});
 if(typeof ovPush=='function')ovPush('wel')}
function welClose(tour){if(wel.hidden)return;intSet(welPick||INT_DEF);wel.classList.remove('on');document.documentElement.classList.remove('welon');
 const done=()=>{wel.hidden=true;wel.innerHTML=''};if(RM.matches)done();else setTimeout(done,220);
 tly('app','welcome');if(ovOn=='wel'){ovOn=null;ovNext()}
 render(true);if(tour)setTimeout(()=>{const b=fin.querySelector('.mstb');if(b){tly('app','tour');b.click()}},RM.matches?30:260)}
OVX.push({k:'wel',on:()=>!wel.hidden,close:()=>welClose(false)});
wel.addEventListener('click',e=>{const c=e.target.closest('[data-wint]');
 if(c){e.preventDefault();const k=c.dataset.wint;if(k=='news'){buzz(4);return}const i=welPick.indexOf(k);if(i<0)welPick.push(k);else welPick.splice(i,1);
  const on=welPick.includes(k);c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.innerHTML=`${on?ic('chk'):''}<span>${esc(INT.find(x=>x[0]==k)[1])}</span>`;buzz(6);return}
 const g=e.target.closest('[data-wgo]');if(g){e.preventDefault();buzz(8);welClose(g.dataset.wgo=='tour')}});
wel.addEventListener('keydown',e=>{if(e.key=='Escape'){e.preventDefault();welClose(false)}});
const welDue=()=>NW.on&&NW.fresh&&!intGet()&&!CHL;

/* a new reader's first day is shown whole: no "it's late" note on their first evening */
if(NW.on&&NW.day===1&&typeof calmOff!='undefined')calmOff=true;

/* ---- 7, 3, 4, 5: For you, after every other wrapper (24zn sorts after 24yz) ---- */
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);
 if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!Array.isArray(r.list))return r;
 const S=typeof FTOP!='undefined'&&FTOP.slots,dropSlot=re=>{if(!S)return;for(const k of Object.keys(S)){S[k]=S[k].filter(h=>!re.test(h));if(!S[k].length)delete S[k]}};
 const I=intGet();
 /* G34 (23 Dec), some range for a new reader: about a quarter of the posts in the first 3 days come from topics they didn't
    pick, then about a tenth (plan section 3, "A brand-new reader"), never a grim or markets post; they are marked
    Outside your usual, and the day's plan places them */
 if(I){const all=r.list,keep=all.filter(p=>intKeep(I,p)),share=NW.on&&NW.day<=3?.25:.1;
  const k=Math.round(share*keep.length/(1-share)),kept=new Set(keep.map(p=>p.id));
  const out=all.filter(p=>!kept.has(p.id)&&!p._rev&&!CY.has(p.id)&&p._k!='markets'&&!(typeof toneOf=='function'&&toneOf(p)=='grim'))
   .sort((a,b)=>((b._k=='lessons'||b._tl)?1:0)-((a._k=='lessons'||a._tl)?1:0)).slice(0,k);
  const pick=new Set(out.map(p=>p.id));if(typeof XSET!='undefined')out.forEach(p=>XSET.add(p.id));
  r.list=all.filter(p=>kept.has(p.id)||pick.has(p.id));r.seenL=(r.seenL||[]).filter(p=>intKeep(I,p));if(!I.includes('quiz'))dropSlot(/class="(drec|callc|callres)\b/)}
 /* 3: the card One thing explains sits no higher than 7th, so the same idea does not come twice in the first screens */
 const o=state.data&&state.data.one,q=o&&byKey[o.from];
 if(q){const i=r.list.findIndex(p=>p.id===q.id);if(i>=0&&i<6&&r.list.length>7){const [x]=r.list.splice(i,1);r.list.splice(6,0,x)}}
 if(NW.on){
  /* 4: nothing that only makes sense later */
  r.list=r.list.filter(p=>!(CY.has(p.id)||p._rev));dropSlot(/class="drec\b/);
  r.head=r.head.replace(/<div class="calm"[\s\S]*?<\/button><\/div>/,'');
  /* 5: a news story with a photo first, the day's surprise above it, and One thing after the third post */
  const grim=p=>typeof areaOf=='function'&&/\bar-grim\b/.test(areaOf(p)),okN=p=>p._k=='news'&&typeof phOk=='function'&&phOk(p);
  let ni=r.list.findIndex(p=>okN(p)&&!grim(p));if(ni<0)ni=r.list.findIndex(okN);if(ni>0){const [x]=r.list.splice(ni,1);r.list.unshift(x)}
  if(S&&S[-1]&&r.list.length>3){S[2]=[...S[-1],...(S[2]||[])];delete S[-1]}
  if(typeof HM!='undefined'&&HM.wowAt){const w=Object.values(HM.wowAt)[0];HM.wowAt={};if(w&&r.list[0])HM.wowAt[r.list[0].id]=w}
 }
 /* the moves above come after the pacing and the quote rule: apply both again (neither moves the first post), then choose
    the looks again so no two neighbours share one (R7) */
 nwRefit(r.list);
 /* the count on the briefing row follows what is really in the list */
 if(typeof TODAY_META!='undefined'){const nc=r.list.filter(p=>!CY.has(p.id)).length,rv=r.list.length-nc,nt=nc+(TODAY_META.wow||0)+(TODAY_META.meme||0);
  TODAY_META.newCards=nc;TODAY_META.rev=rv;TODAY_META.newTotal=nt;
  r.head=r.head.replace(/<span>\d+ new today(?: · \d+ review)?/,()=>`<span>${nt} new today${rv?` · ${rv} review`:''}`)}
 /* 8: the reading line on the briefing row */
 r.head=r.head.replace(/(<section class="lcard[^>]*>)([\s\S]*?)(<\/section>)/,(m,a,b,c)=>a+b+pgBar(r.list)+c);
 return r}}

function nwRefit(L){if(typeof paceList=='function')paceList(L);if(typeof quoteApart=='function')quoteApart(L);if(typeof assignFeedLooks=='function')assignFeedLooks(L)}
/* ---- 8: today's reading line ---- */
const pgCount=list=>{const L=(list||LIST).filter(p=>p&&!CY.has(p.id)&&!p._rev);return [L.filter(p=>rd[p.id]).length,L.length]};
function pgBar(list){const [n,t]=pgCount(list);if(!t)return '';const w=Math.round(100*n/t);
 return `<div class="nwpg" role="progressbar" aria-label="Today’s posts read" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}" aria-valuetext="${n} of ${t} read"><i style="width:${w}%"></i></div>`}
function pgRefresh(){const b=fin.querySelector('.lcard .nwpg');if(!b)return;const [n,t]=pgCount();if(!t)return;b.setAttribute('aria-valuenow',n);b.setAttribute('aria-valuetext',`${n} of ${t} read`);const i=b.firstElementChild;if(i)i.style.width=Math.round(100*n/t)+'%'}
{const _m=markRead;markRead=function(p,on=true){const r=_m.apply(this,arguments);if(r){pgRefresh();if(on&&p&&state.f==='all')tlyReach()}return r}}
/* 14: how far down today's posts a reader gets (3, 6, 9 or all of them read), once each a day */
function tlyReach(){const [n,t]=pgCount();if(!t)return;for(const s of [3,6,9])if(n>=s)tly('day','r'+s);if(n>=t)tly('day','all')}

/* ---- 6: the new reader's poems, and everyone's: the meaning in one English line (en, or the first sentence of b) ---- */
const poemEn=p=>{const s=String(p.en||'').trim()||String((typeof sents=='function'?sents(String(p.b||'')):[String(p.b||'')])[0]||'').trim();return unmk(s)};
{const _b=mkBody;mkBody=function(p){const h=_b(p);if(!p||p._k!='poems')return h;const e=poemEn(p);if(!e)return h;
 return h.replace(/(<div class="mkpoem">[\s\S]*?<\/div>)/,m=>m+`<div class="mkpen"><p class="mkpl">Meaning</p><p class="mkpe">${esc(e)}</p></div>`)}}

/* ---- 9: after a guess, how readers answered and Challenge a friend ---- */
const CHL=(()=>{try{const q=new URLSearchParams(location.search),c=q.get('c'),a=q.get('a');if(c&&/^[\w:.\-]{3,140}$/.test(c)){const o={id:c,a:/^[0-2]$/.test(a||'')?+a:null};
 sessionStorage.setItem('dr_ch',JSON.stringify(o));history.replaceState(history.state,'',location.pathname+location.hash);return o}
 return JSON.parse(sessionStorage.getItem('dr_ch')||'null')}catch(e){return null}})();
const chLink=(id,a)=>location.origin+location.pathname+'?c='+encodeURIComponent(id)+(a!=null&&a>=0?'&a='+a:'');
/* the button answers on itself (his item 2, 22 Dec): a press, "Opening…" while the share sheet comes up, then "Sent" or
   "Link copied" with a tick, and back to "Challenge a friend" a moment later; a share sheet closed without sending says nothing */
const CHT={};
function chSet(b,t,cls){if(!b||!b.isConnected)return;const s=b.querySelector('span');if(s)s.textContent=t;b.classList.remove('busy','done');if(cls)b.classList.add(cls);b.setAttribute('aria-live','polite')}
function chDone(b,t){chSet(b,t,'done');clearTimeout(CHT[b.dataset.chs]);CHT[b.dataset.chs]=setTimeout(()=>chSet(b,'Challenge a friend'),2600)}
async function chShare(id,b){const p=byId(id)||(typeof KN!='undefined'&&KN.get(id));const Q=p&&qDataOf(p),g=guesses[id];if(!Q)return;if(b&&b.classList.contains('busy'))return;
 const url=chLink(id,g&&g.p>=0?g.p:null),text=`I made my guess on Sutras. Can you beat me?\n\n${Q.q}`;tly(id,'challenge');
 try{if(navigator.share){chSet(b,'Opening…','busy');await navigator.share({title:'Sutras',text,url});chDone(b,'Sent');return}}catch(e){if(e&&e.name=='AbortError'){chSet(b,'Challenge a friend');return}}
 try{await navigator.clipboard.writeText(text+'\n\n'+url);chDone(b,'Link copied');toast('Challenge link copied. Paste it to a friend.')}catch(e){chSet(b,'Challenge a friend');toast('Sharing isn’t allowed here')}}
function chBox(id){const Q=qDataOf(byId(id)||{}),g=guesses[id];if(!Q||!Q.o)return '';
 const fr=CHL&&CHL.id===id&&CHL.a!=null&&Q.o[CHL.a]!=null?`<p class="chfr"><b>Your friend picked ${'ABC'[CHL.a]}</b>${CHL.a===Q.a?' and got it right.':', which was not right.'}${g&&g.p===Q.a?' You got it.':''}</p>`:'';
 return `<div class="chb" data-chid="${esc(id)}">${fr}<p class="chst" aria-live="polite"></p><button type="button" class="chgo" data-chs="${esc(id)}">${ic('share')}<svg class="chk" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Challenge a friend</span></button></div>`}
async function chStats(box,id){const n=await tlyGuess(id),el=box.querySelector('.chst');if(!el||!n)return;const Q=qDataOf(byId(id)||{});if(!Q)return;const T=n[0]+n[1]+n[2];
 el.textContent=`${Math.round(100*n[Q.a]/T)}% of ${T} readers got this right.`}
function chAdd(box){if(!box||box.querySelector('.chb'))return;const id=box.dataset.gfid,aa=box.querySelector('.aa');if(!id||!aa||aa.hidden||!guesses[id])return;
 aa.insertAdjacentHTML('beforeend',chBox(id));const b=aa.querySelector('.chb');if(b)chStats(b,id)}
dev.addEventListener('click',e=>{const gb=e.target.closest('[data-gf]');if(gb){const box=gb.closest('.gfw');if(box&&box.classList.contains('gfdone')){
  const id=gb.dataset.gf,g=guesses[id];if(g&&g.p>=0)tly(id,'g'+g.p);chAdd(box);if(CHL&&CHL.id===id){try{sessionStorage.removeItem('dr_ch')}catch(x){}}}return}
 const s=e.target.closest('[data-chs]');if(s){e.stopPropagation();e.preventDefault();buzz(6);chShare(s.dataset.chs,s)}},true);
/* a card answered earlier shows its line and the button again when it is drawn */
{const _r=render;render=function(){const x=_r.apply(this,arguments);requestAnimationFrame(()=>fin.querySelectorAll('.gfw.gfdone').forEach(chAdd));return x}}
/* a challenge link: that card comes first on For you, under a line that says who asked */
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!CHL||!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!Array.isArray(r.list))return r;
 const p=byId(CHL.id)||(typeof KN!='undefined'&&KN.get(CHL.id));if(!p||!qDataOf(p))return r;const pp=prep(p);
 r.list=[pp,...r.list.filter(x=>x.id!==pp.id)];CHLF=pp.id;nwRefit(r.list);return r}}
let CHLF=null;
{const _p=post;post=function(p,i){const h=_p(p,i);if(!p||!CHL||p.id!==CHLF||state.f!=='all')return h;
 return `<div class="chhd" role="note">${aic('spark')}<span><b>A friend challenged you.</b> Make your guess, then see theirs.</span></div>`+h}}

/* ---- 10, 12 and the count, on the end of today's For you ---- */
{const _cu=caughtUp;caughtUp=function(list,sub){const h=_cu.apply(this,arguments);if(state.f!=='all')return h;const [n,t]=pgCount();
 const read=t?`<p class="eodn">${n>=t?'You’ve read all of today’s posts.':n?`You’ve read ${n} of today’s posts.`:'Nothing read yet today. The posts above are waiting.'}</p>`:'';
 const t3=`<button type="button" class="eodb" data-t3="1">${ic('image')}<span>Share today in 3</span></button>`;
 const inst=n>=Math.min(3,t)&&typeof instOn=='function'&&instOn()?`<div class="eodi"><p>Add Sutras to your home screen so tomorrow’s 10 minutes are one tap away.</p><button type="button" class="eodb" data-inst="1">${ic('dl')}<span>Add to home screen</span></button></div>`:'';
 /* one count, not two: the line of how many were read takes the place of "N new today" */
 return h.replace(/(<b>A good place to stop<\/b>)<p>[^<]*<\/p>/,(m,x)=>x+(read||m.slice(x.length))).replace('<span class="cun">',()=>`<div class="eodr">${t3}</div>`+inst+'<span class="cun">')}}
{const _t=tlTail;tlTail=function(){const x=_t.apply(this,arguments);const c=fin.querySelector('.cup');if(c&&!c.dataset.tly){c.dataset.tly='1';
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();tly('day','end')}});io.observe(c)}return x}}
dev.addEventListener('click',e=>{const t=e.target.closest('[data-t3]');if(t){e.stopPropagation();e.preventDefault();buzz(6);today3Share();return}
 const i=e.target.closest('[data-inst]');if(i){e.stopPropagation();e.preventDefault();buzz(6);tly('app','install');try{install()}catch(x){}}},true);

/* Today in 3: one news fact, one surprise and one idea, on a tall 1080x1920 picture for a status or a story, under 300 KB */
function today3Pick(){const d=state.data||{},m=known(),T=(d.today||[]).map(k=>byKey[k]).filter(Boolean);
 const news=T.find(p=>p._k=='news'&&p.hook)||(d.news||[]).map(x=>byKey[x.key]).find(p=>p&&p.hook);
 const w=(d.wow||[])[0],o=d.one;
 return [news&&['Today',unmk(news.hook||news.t)],w&&['Wait, what?',unmk(w.t)],o&&['One idea',unmk(o.t)]].filter(Boolean).slice(0,3)}
async function today3Blob(){const R=today3Pick();if(!R.length)return null;const C=document.createElement('canvas');C.width=1080;C.height=1920;const g=C.getContext('2d');if(!g)return null;
 const ff=getComputedStyle(document.body).fontFamily||'system-ui,sans-serif',FR="Georgia,'Noto Serif',serif",DV="'DR Devanagari','Noto Serif Devanagari',serif";
 try{await Promise.all([document.fonts.load(`700 60px ${FR}`),document.fonts.load(`600 60px ${DV}`,'सू')])}catch(e){}
 g.fillStyle='#0a0c10';g.fillRect(0,0,1080,1920);const gr=g.createRadialGradient(900,180,0,900,180,900);gr.addColorStop(0,'#1d9bf040');gr.addColorStop(1,'#1d9bf000');g.fillStyle=gr;g.fillRect(0,0,1080,1920);
 g.fillStyle='#1d9bf0';g.font=`600 76px ${DV}`;g.fillText('सू',88,196);g.fillStyle='#eef2f8';g.font=`800 52px ${ff}`;g.fillText('Sutras',190,184);
 g.fillStyle='#9aa5b1';g.font=`600 34px ${ff}`;g.fillText(`Today in 3 · ${longDay(state.data.date)}`,88,266);
 const AC=['#ff8a7a','#ffd166','#b69cff'];let y=380;
 R.forEach(([lab,txt],i)=>{g.fillStyle=AC[i];g.fillRect(88,y,72,8);g.font=`800 30px ${ff}`;g.fillText(lab.toUpperCase(),88,y+56);y+=110;
  g.fillStyle='#eef2f8';g.font=`700 58px ${FR}`;for(const l of wrapTxt(g,txt,904,5)){g.fillText(l,88,y);y+=74}y+=86});
 g.fillStyle='#2f3336';g.fillRect(88,1700,904,2);g.fillStyle='#eef2f8';g.font=`700 36px ${ff}`;g.fillText('10 minutes a day, then it stops.',88,1770);
 g.fillStyle='#aab4be';g.font=`500 32px ${ff}`;g.fillText((location.host+location.pathname).replace(/\/$/,''),88,1826);
 let blob=await new Promise(r=>C.toBlob(r,'image/png')),ext='png';
 if(!blob||blob.size>=295*1024){blob=await new Promise(r=>C.toBlob(r,'image/jpeg',0.84));ext='jpg'}
 if(blob&&blob.size>=295*1024){blob=await new Promise(r=>C.toBlob(r,'image/jpeg',0.7));ext='jpg'}
 if(!blob)return null;return {blob,file:new File([blob],'sutras-today-'+state.data.date+'.'+ext,{type:blob.type}),size:blob.size}}
async function today3Share(){const res=await today3Blob();if(!res){toast('Couldn’t draw the picture');return}tly('day','t3');
 const url=location.origin+location.pathname;
 try{if(navigator.canShare&&navigator.canShare({files:[res.file]})){await navigator.share({files:[res.file],text:'Today in 3, from Sutras: '+url});return}}catch(e){if(e&&e.name=='AbortError')return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(res.blob);a.download=res.file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Picture saved to your downloads')}catch(e){toast('Couldn’t share the picture')}}

/* ---- 7: Your interests under You, Settings ---- */
{const _s=setRows;setRows=function(){const I=intGet()||INT.map(x=>x[0]);
 return `<div class="sets intset"><div class="setr"><span><b>Your interests</b><small>What For you shows. News is always on.</small></span></div><div class="welch inset" role="group" aria-label="Your interests">${INT.map(([k,l])=>{const on=I.includes(k);
  return `<button type="button" class="welc1${on?' on':''}" data-sint="${k}" aria-pressed="${on}"${k=='news'?' aria-disabled="true"':''}>${on?ic('chk'):''}<span>${esc(l)}</span></button>`}).join('')}</div></div>`+_s()}}
dev.addEventListener('click',e=>{const c=e.target.closest('[data-sint]');if(!c)return;e.stopPropagation();e.preventDefault();const k=c.dataset.sint;if(k=='news'){buzz(4);return}
 const I=intGet()||INT.map(x=>x[0]),was=[...I],i=I.indexOf(k);if(i<0)I.push(k);else I.splice(i,1);intSet(I);const on=I.includes(k);
 c.classList.toggle('on',on);c.setAttribute('aria-pressed',on);c.innerHTML=`${on?ic('chk'):''}<span>${esc(INT.find(x=>x[0]==k)[1])}</span>`;buzz(6);
 toast(`${INT.find(x=>x[0]==k)[1]}: ${on?'on':'off'}`,()=>{intSet(was);render(true)})},true);

/* ---- first open: the welcome screen once the first posts are drawn; 14: one "open" a day ---- */
{let shown=false;const _r=render;render=function(){const x=_r.apply(this,arguments);
 if(!shown&&state.data&&state.data.date){shown=true;tly('app','open');if(NW.on)tly('app','new'+NW.day);if(welDue())setTimeout(welShow,RM.matches?0:120)}return x}}

/* ---- the laptop's Today's outline in plain words: a story's headline, a lesson's idea, never a short code such as
   "Katha 1.3.14" or "Chinakuri Day 8" that only means something once the post is read (the review's item 6) ---- */
{const _o=pickTodayOutline;pickTodayOutline=function(){const R=_o.apply(this,arguments);if(!Array.isArray(R))return R;
 return R.map(r=>{if(!r||r.kind!=='card')return r;const p=byId(r.id)||(typeof KN!='undefined'&&KN.get(r.id));if(!p)return r;
  const isL=p._k=='lessons'||p._tl,t=unmk(String((isL&&p.idea?p.idea.charAt(0).toUpperCase()+p.idea.slice(1):'')||p.t||r.title||'')).trim();
  return t?{...r,title:t.length>70?t.slice(0,69).replace(/\s+\S*$/,'')+'…':t}:r})}}
