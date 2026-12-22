/* ---- Polish from the 19 Dec audit ----
   A big number counts up once, the first time its card settles in focus scrolling down (never under reduced motion or
   Calm motion, and it lands at once if the page starts moving). The markets board's tiles come in one after another
   (30s-polish.css). Both change only text or transform and opacity. */
function countBig(el){const b=el.querySelector('.bign b');el._cu=1;if(!b||RM.matches||document.documentElement.classList.contains('cm'))return;
 {const p=byId(el.dataset.id);if(p&&/^(grim|tense)$/.test(toneOf(p)))return}
 const T=b.textContent,m=/^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(T);if(!m)return;const raw=m[2],v=+raw.replace(/,/g,''),dec=(raw.split('.')[1]||'').length;
 if(!isFinite(v)||v<10||/^(1[89]|20)\d\d$/.test(raw))return;
 const fmt=x=>{const s=x.toFixed(dec);if(!raw.includes(','))return s;const [i,f]=s.split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(f?'.'+f:'')};
 const t0=performance.now(),D=650,H=document.documentElement;
 const step=now=>{if(!b.isConnected)return;const k=Math.min(1,(now-t0)/D);if(k>=1||H.classList.contains('scr')){b.textContent=T;return}
  b.textContent=m[1]+fmt(v*(1-Math.pow(1-k,3)))+m[3];requestAnimationFrame(step)};
 b.textContent=m[1]+fmt(0)+m[3];requestAnimationFrame(step)}
{const _s=setCur;setCur=function(el){_s(el);if(el&&!el._cu&&el.classList.contains('bigc')&&!el.classList.contains('st')&&!upOf(el))countBig(el)}}
