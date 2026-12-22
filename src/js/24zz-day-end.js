/* ---------- The end of the day's posts: a peak and a good ending (G13, the 22 Dec round; DATA-SPEC 3.27) ----------
   His 13 Dec words: "hook me all day in order to gain things from these reels rather than wasting my time"; and the
   finite day of 20 Dec (12 new posts and up to 3 reviews). Both hold: the day still ends, and the end gives him something
   worth going on with instead of more of the same. Under "A good place to stop", in this order:
     1. Tomorrow's question, at the top, so the day ends on a question he wants answered (it opens tomorrow's For you);
     2. What you learned today: the take-away line of up to three posts he read today, lessons and ideas first, so the
        day is remembered by what it taught (it takes the place of the single "One line to carry");
     3. the end-of-day check and the rest, as before;
     4. Go deeper: one idea he hasn't opened that leads on from something he read today (a rabbit hole with a reason),
        or, if none, an idea from a topic he reads most. Nothing here repeats a post from the day's list. */
function deLearned(){const t0=dayStart(),out=[],seenT=new Set();
 const rows=Object.entries(rd).filter(([,ts])=>+ts>=t0).sort((a,b)=>b[1]-a[1]).map(([id])=>byId(id)||(KN&&KN.get(id))).filter(Boolean);
 const rank=p=>p._k=='lessons'||p._tl?0:p._k=='poems'?1:2;
 for(const p of rows.sort((a,b)=>rank(a)-rank(b))){const l=String(p.take||p.key||p.why||'').trim();if(!l||seenT.has(l))continue;seenT.add(l);out.push([p,l]);if(out.length>=3)break}
 return out}
function deLearnedB(){const L=deLearned();if(!L.length)return '';
 return `<div class="delr"><small>What you learned today</small><ol>${L.map(([p,l])=>`<li><button type="button" class="dell" data-hopen="${esc(p.id)}">${hl(l)}</button></li>`).join('')}</ol></div>`}
function deDeeper(list){const t0=dayStart(),inList=new Set([...(list||[]),...(typeof LIST!='undefined'?LIST:[])].map(p=>p.id));
 const read=Object.entries(rd).filter(([,ts])=>+ts>=t0).sort((a,b)=>b[1]-a[1]).map(([id])=>byId(id)||(KN&&KN.get(id))).filter(Boolean);
 const ok=n=>n&&n.id&&!rd[n.id]&&!inList.has(n.id)&&!(typeof hid!='undefined'&&hid[n.id]);
 for(const p of read){let it=[];try{it=wItems(p)}catch(e){}const n=it.find(ok);if(n)return {n,from:p,w:n.w}}
 return null}
function deDeeperB(list){const r=deDeeper(list);if(!r)return '';const n=r.n,lbl=String(n.t||'').replace(/\*/g,'');
 return `<div class="dedp"><small>Go deeper</small><button type="button" class="lk wlk" data-hopen="${esc(n.id)}"><div class="av">${ic('wander')}</div><span><small>${esc(r.w||('From “'+String(r.from.t||'').replace(/\*/g,'').slice(0,60)+'”'))}</small><b>${esc(lbl)}</b></span></button></div>`}
{const _cu=caughtUp;caughtUp=function(list,sub){let h=_cu.apply(this,arguments);if(state.f!=='all')return h;
 const box=document.createElement('div');box.innerHTML=h;const cup=box.querySelector('.cup');if(!cup)return h;
 const title=cup.querySelector(':scope > b'),after=cup.querySelector(':scope > p.eodn')||cup.querySelector(':scope > p')||title;
 const tz=cup.querySelector('.tzh');if(tz&&after)after.insertAdjacentElement('afterend',tz);
 const lr=deLearnedB();if(lr){const cry=cup.querySelector('.cry');if(cry)cry.remove();const at=cup.querySelector('.eodc')||cup.querySelector('.cun');
  if(at)at.insertAdjacentHTML('beforebegin',lr);else cup.insertAdjacentHTML('beforeend',lr)}
 const dd=deDeeperB(list);if(dd){const last=cup.querySelector(':scope > span:last-child');if(last)last.insertAdjacentHTML('beforebegin',dd);else cup.insertAdjacentHTML('beforeend',dd)}
 return box.innerHTML}}
globalThis.DR_DAYEND={learned:()=>deLearned().map(x=>x[1]),deeper:()=>{const r=deDeeper([]);return r&&r.n.id}};
