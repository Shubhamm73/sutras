/* ---------- One dictionary for hard words (his item 4, 22 Dec: "if I don't know about the word or term itself, the whole
   picture of the topics feels shallow and vague"; DATA-SPEC 3.26) ----------
   data/terms.json (scripts/terms.py, rebuilt by every import) holds every term the editions have defined: each card's
   gloss and its expert terms. On a story's page the first use of any of them is underlined, in the text, the parts, the
   quiz's question and the Expert layer alike (never inside a button, a link, a heading or a number), at most three in a
   paragraph, and a tap opens the same word note as a starred term (24yx-words.js). A word he has opened once (dr_wseen)
   is not underlined again, so he is never talked down to; a starred term he knows keeps its weight but loses the line.
   The card's own gloss wins over the dictionary. A term that could be an everyday word (terms.py, a: 0) is underlined only on
   the card that defines it. The work runs when the browser is idle, after the page has opened. */
let TERMS=null,TERMP=null;
let wseen=ls.get('dr_wseen',{});if(!wseen||typeof wseen!='object'||Array.isArray(wseen))wseen={};
const wsKey=t=>String(t||'').trim().toLowerCase();
function termsLoad(){if(TERMP)return TERMP;
 TERMP=fetch('data/terms.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{const m=new Map();
  if(j&&Array.isArray(j.terms))for(const t of j.terms)if(Array.isArray(t)&&typeof t[0]=='string'&&typeof t[1]=='string'&&t[0].length>=2&&t[3]!==0)m.set(wsKey(t[0]),[t[0],t[1],t[2]||'']);
  TERMS=termsIx(m);return m}).catch(()=>{TERMP=null;return null});return TERMP}
/* No big pattern to build (Tap lag, 22 Dec: building one took most of a 66 ms frame on a slow phone): the text is cut into
   words and each run of up to TW words is looked up in the dictionary, longest first. */
let TW=1;const WRD=/[\p{L}\p{N}][\p{L}\p{N}'’.\-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu;
function termsIx(M){let w=1;for(const k of M.keys()){if(k.length<3&&!/\d/.test(k))continue;const n=k.split(' ').length;if(n>w)w=n}TW=Math.min(w,6);return M}
const ABBR=/^(?=.*\p{Lu}.*\p{Lu})[^\p{Ll}]+$/u;
function findTerm(s,M,used){WRD.lastIndex=0;const tk=[];let m;while((m=WRD.exec(s)))tk.push([m.index,m.index+m[0].length]);
 for(let i=0;i<tk.length;i++)for(let L=Math.min(TW,tk.length-i);L>=1;L--){const a=tk[i][0],e=tk[i+L-1][1];const w=s.slice(a,e);
  const k=wsKey(w).replace(/\s+/g,' ');if(k.length<3&&!/\d/.test(k))continue;if(!M.has(k)||used.has(k)||wseen[k])continue;
  /* a term written in capitals (TIPS, FDI, DNA) is an abbreviation: it matches only when the text writes it in capitals too, so
     the everyday word "tips" is never underlined as the bond (22 Dec, seen live on the worm story's Expert part) */
  if(ABBR.test(M.get(k)[0])&&w!==w.toUpperCase())continue;
  if(L>1&&/[^\s\p{L}\p{N}'’.\-]/u.test(w))continue;return{i:a,w,k}}
 return null}
const TSKIP='mark,a,button,h1,h2,h3,h4,h5,b.nm,code,summary,.lvb,.prog,.srcs,.tone,.xpsrc,.sigs,small';
/* The work is done in slices of about 6 ms while the browser is idle (Tap lag, 22 Dec: one pass took 66 ms on a slow phone and
   held a frame just after the story opened), and a new story or a level switch stops a pass that is still running. */
let ATK=0;
const sliceIdle=f=>'requestIdleCallback' in window?requestIdleCallback(f,{timeout:1200}):setTimeout(()=>f({timeRemaining:()=>6,didTimeout:false}),16);
function autoTerms(p){if(!p||state.det!==p||!TERMS)return;const tk=++ATK;const own=typeof glossMapOf=='function'?glossMapOf(p):new Map();
 const M=own.size?new Map([...TERMS,...own]):TERMS;
 const go=()=>{if(tk!==ATK||state.det!==p)return;const body=dp.querySelector('.dbody');if(!body)return;const used=new Set();
  body.querySelectorAll('mark.ky').forEach(mk=>{const k=wsKey(mk.textContent);used.add(k);if(wseen[k])mk.classList.add('ky-kn')});
  const roots=[...body.querySelectorAll('p,li,dd,.aq,td,blockquote')];let at=0;
  const step=dl=>{if(tk!==ATK||state.det!==p||!body.isConnected)return;const t0=performance.now();
   while(at<roots.length){const r=roots[at++];if(!r.isConnected||r.closest(TSKIP))continue;doRoot(r,M,used,p);
    if(performance.now()-t0>6||(dl&&dl.timeRemaining&&dl.timeRemaining()<2&&!dl.didTimeout))break}
   if(at<roots.length)sliceIdle(step)};
  sliceIdle(step)};
 if(own.size)termsIx(M);go()}
function doRoot(r,M,used,p){let n=0;const tw=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement&&x.parentElement.closest(TSKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];for(let x=tw.nextNode();x;x=tw.nextNode())nodes.push(x);
  for(const tn of nodes){if(n>=3)break;const s=tn.nodeValue;if(!s||s.length<3)continue;const hit=findTerm(s,M,used);if(!hit)continue;const g=M.get(hit.k);if(!g)continue;used.add(hit.k);n++;
   const after=tn.splitText(hit.i);after.nodeValue=after.nodeValue.slice(hit.w.length);
   const mk=document.createElement('mark');mk.className='ky ky-gl ky-auto';mk.textContent=hit.w;mk.setAttribute('role','button');mk.tabIndex=0;
   mk.dataset.glt=g[0];mk.dataset.glm=g[1];mk.dataset.gle=g[2]||'';mk.dataset.glf=p.id;mk.setAttribute('aria-label','Definition of '+g[0]);
   tn.parentNode.insertBefore(mk,after)}}
/* the dictionary is fetched while idle soon after the app opens, so the first story waits for nothing */
idle(()=>termsLoad());
function autoTermsSoon(p){termsLoad().then(()=>setTimeout(()=>autoTerms(p),80))}
{const _o=open;open=function(p,how){_o(p,how);if(p)setTimeout(()=>autoTermsSoon(p),420)}}
/* the level switch redraws the text, so the words are found again */
dp.addEventListener('click',e=>{if(e.target.closest('.lvb button[data-lvl]')&&state.det){const p=state.det;setTimeout(()=>autoTermsSoon(p),140)}});
/* opening a word note once means he knows the word now */
{const _s=ipkShowGloss;ipkShowGloss=function(el){try{const k=wsKey(el.dataset.glt||el.textContent);if(k&&!wseen[k]){wseen[k]=Date.now();const ks=Object.keys(wseen);if(ks.length>2000)ks.sort((a,b)=>wseen[a]-wseen[b]).slice(0,ks.length-2000).forEach(x=>delete wseen[x]);ls.set('dr_wseen',wseen)}}catch(x){}return _s(el)}}
globalThis.DR_TERMS={load:termsLoad,run:()=>{const p=state.det;if(p)return termsLoad().then(()=>{autoTerms(p);return new Promise(r=>setTimeout(()=>r(dp.querySelectorAll('.dbody mark.ky-auto').length),1500))})}};
