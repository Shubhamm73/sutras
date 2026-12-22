/* ---------- Progress on the Lessons tabs (G28, 22 Dec; plan section 4: "progress per topic shown as a thin bar on the
   tab, so a path is visible") ----------
   Each tab carries a thin bar for how much of its lessons he has read (every lesson and timeless card the app knows of in
   that tab's topics, from every day), and the tab's list opens with the same in words: "Economics: 14 of 20 read". The
   counts come from the cards on the phone and his read marks (dr_read); nothing is sent anywhere. */
const LTP={kn:null,n:-1,c:null};
const ltpIs=p=>!!p&&(p._k==='lessons'||p._k==='timeless'||!!p._tl);
function ltpCounts(){const n=Object.keys(rd).length;if(LTP.c&&LTP.kn===KN&&LTP.n===n)return LTP.c;
 const c=LTABS.map(()=>({t:0,r:0}));
 for(const p of KN.values()){if(!ltpIs(p))continue;const i=ltOf(p.tp);c[i].t++;if(rd[p.id])c[i].r++}
 LTP.kn=KN;LTP.n=n;LTP.c=c;return c}
function ltpPaint(){if(typeof ltB=='undefined')return;const c=ltpCounts();
 ltB.forEach((b,i)=>{const x=c[i];if(!x)return;const f=x.t?x.r/x.t:0;let bar=b.querySelector('.ltpb');
  if(!bar){bar=document.createElement('i');bar.className='ltpb';bar.setAttribute('aria-hidden','true');b.appendChild(bar)}
  bar.style.setProperty('--p',(Math.round(f*1000)/10)+'%');
  b.setAttribute('aria-label',`${LTABS[i][0]}, ${x.r} of ${x.t} read`)})}
const ltpLine=n=>{const x=ltpCounts()[n];if(!x||!x.t)return '';return `<p class="ltsum">${esc(LTABS[n][0])}: ${x.r} of ${x.t} read</p>`};
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(r&&state.f==='lessons'&&typeof r.head=='string')r.head=ltpLine(state.lt)+r.head;return r}}
{const _s=ltShow;ltShow=function(){const x=_s.apply(this,arguments);if(state.f==='lessons')idle(ltpPaint);return x}}
{const _m=markRead;markRead=function(p,on){const x=_m.apply(this,arguments);if(state.f==='lessons')idle(ltpPaint);return x}}
globalThis.DR_LTP={counts:()=>ltpCounts().map((x,i)=>({tab:LTABS[i][0],...x}))};
