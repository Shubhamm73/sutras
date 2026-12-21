/* ---------- pacing on For you (mockup "Pacing", his pick 18 Dec) ----------
   Never three hard-news cards in a row, and after a sombre story the next card is a lighter one. Hard news is a
   news or world story whose tone is not good news or hopeful; lighter is anything else (a lesson, a poem, a
   timeless card, markets, good news). Only today's run is paced: the cards carried from earlier days keep their order,
   and a card that must stay where it is (a review) is never moved. A lighter card is pulled forward, nothing is dropped. */
const paceHard=p=>!!p&&(p._k=='news'||p._k=='world')&&!/^(upbeat|hopeful)$/.test(toneOf(p));
const paceHeavy=p=>!!p&&paceHard(p)&&toneOf(p)=='grim';
function paceList(L){const end=L.findIndex(p=>CY.has(p.id));const n=end<0?L.length:end;
 for(let i=0;i<n;i++){const p=L[i];if(!paceHard(p))continue;
  const run=i>=2&&paceHard(L[i-1])&&paceHard(L[i-2]),after=i>=1&&paceHeavy(L[i-1]);if(!run&&!after)continue;
  let j=i+1;while(j<n&&(paceHard(L[j])||L[j]._rev))j++;if(j>=n)break;
  const [q]=L.splice(j,1);L.splice(i,0,q)}
 return L}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(state.f==='all'&&r&&Array.isArray(r.list))paceList(r.list);return r}}
/* the Wisdom card always shows as a quote (his pick, 21 Dec: "Always a quote"). Two quote cards never sit side by side,
   so when the Wisdom card lands next to the poem or a verse, it moves down (or, if no place below fits, up) to the first
   place with no quote card beside it that keeps the pacing rule. Nothing is dropped and reviews never move. */
const qLook=p=>!!p&&(p._k=='poems'||(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length>0)||(p.tp=='wis'&&!!p.qt&&!!String(p.qt.q||'').trim()));
const qWis=p=>!!p&&p.tp=='wis'&&qLook(p);
function quoteApart(L){const end=L.findIndex(p=>CY.has(p.id)),n=end<0?L.length:end;
 const i=L.slice(0,n).findIndex(qWis);if(i<0)return L;
 const near=k=>qLook(L[k-1])&&!qWis(L[k-1])||qLook(L[k+1])&&!qWis(L[k+1]);if(!near(i))return L;
 const [w]=L.splice(i,1),m=n-1;
 const run3=()=>{for(let k=2;k<=m;k++)if(paceHard(L[k])&&paceHard(L[k-1])&&paceHard(L[k-2]))return true;return false};
 const tries=[];for(let k=i+1;k<=m;k++)tries.push(k);for(let k=i-1;k>=0;k--)tries.push(k);
 for(const k of tries){L.splice(k,0,w);if(!near(k)&&!run3())return L;L.splice(k,1)}
 L.splice(i,0,w);return L}
