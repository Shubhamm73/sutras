/* ---------- Was this worth it? (G12, the 22 Dec round, his default 6: "1 card in 5"; DATA-SPEC 3.27) ----------
   At the end of about one story in five (a fixed pick by the post's id, never a review, never a post he has answered),
   one quiet line asks "Was this worth your time?" with two buttons. His answer stays on this device (dr_worth, and the
   topic's wy or wn in his profile, which weight() in 12-overlays reads), so the next days give more of what was worth it.
   No pop-up, no reminder, nothing asked twice: the line folds into a thank-you and is never shown for that post again. */
let worth=ls.get('dr_worth',{});if(!worth||typeof worth!='object'||Array.isArray(worth))worth={};
const wPick=p=>!!p&&!!p.id&&!p._rev&&!p._tl&&p._k!=='memes'&&hsh('worth|'+(p.key||p.id))%5===0&&!worth[p.id];
function wBox(p){return `<div class="wrth" role="group" aria-label="Was this worth your time?" data-wid="${esc(p.id)}"><span>Was this worth your time?</span><span class="wrb"><button type="button" data-wv="1">Yes</button><button type="button" data-wv="0">Not really</button></span></div>`}
function wPaint(p){if(!wPick(p)||state.det!==p)return;const e=dp.querySelector('.dend');if(!e||dp.querySelector('.wrth'))return;e.insertAdjacentHTML('beforebegin',wBox(p))}
{const _o=open;open=function(p,how){_o(p,how);if(p)requestAnimationFrame(()=>wPaint(p))}}
dp.addEventListener('click',e=>{const b=e.target.closest('.wrth button[data-wv]');if(!b)return;e.stopPropagation();
 const box=b.closest('.wrth'),p=byId(box.dataset.wid)||state.det;if(!p)return;const v=b.dataset.wv==='1';
 worth[p.id]={v:v?1:0,at:Date.now(),tp:p.tp||''};const ks=Object.keys(worth);if(ks.length>1500)ks.sort((a,c)=>worth[a].at-worth[c].at).slice(0,ks.length-1500).forEach(k=>delete worth[k]);
 ls.set('dr_worth',worth);if(p.tp){const s=tstat(p.tp);if(v)s.wy=(s.wy||0)+1;else s.wn=(s.wn||0)+1;persist()}
 if(typeof buzz=='function')buzz(6);
 box.innerHTML=`<span>${v?'Thanks. More like this.':'Thanks. Fewer like this.'}</span>`;box.classList.add('done')},true);
globalThis.DR_WORTH={pick:wPick,paint:()=>{const p=state.det;if(p)wPaint(p);return !!dp.querySelector('.wrth')}};
