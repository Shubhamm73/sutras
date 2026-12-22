/* ---------- reading levels, the switches: one on a card's page, the default under You ---------- */
dp.addEventListener('click',e=>{const b=e.target.closest('.lvb button[data-lvl]');if(!b)return;e.stopPropagation();const p=state.det;if(!p||!p.rl)return;
 const l=b.dataset.lvl;if(l==lvOf(p))return;const wasX=lvOf(p)=='x';lvSet(p,l);buzz(6);{const n=p.tp&&typeof tpName=='function'?tpName(p.tp):'';if(n&&l=='x')toast(`Expert stays on for ${n} posts`);else if(n&&wasX)toast(`${n} posts open at ${LVN[l]} again`)}
 b.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.lvl==l;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
 const t=dp.querySelector('.lvt');if(t){t.innerHTML=hl(bOf(p));if(!RM.matches)try{t.animate([{opacity:.25,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(x){}}
 try{hlPaint()}catch(x){}
 /* the card in the list keeps its hook (R3), falling back to the first sentence when absent */
 fin.querySelectorAll('.post[data-id]').forEach(el=>{if(el.dataset.id===p.id&&!p.hook){const pl=el.querySelector('.pl');if(pl)pl.innerHTML=hl(sents(bOf(p))[0]||'')}})},true);
{const _s=setRows;setRows=function(){const d=lvDef();
 return `<div class="sets lvset"><div class="setr lvrow"><span><b>Reading level</b><small>Where every card starts. You can still switch on any card’s page.</small></span></div><div class="lvb lvdef" role="radiogroup" aria-label="Default reading level">${Object.keys(LVN).map(k=>`<button type="button" role="radio" data-lvd="${k}" aria-checked="${d==k}" class="${d==k?'on':''}">${LVN[k]}</button>`).join('')}</div></div>`+_s()}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-lvd]');if(!b)return;e.stopPropagation();const l=b.dataset.lvd;if(l==lvDef())return;ls.set('dr_lvl',l);buzz(6);
 b.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.lvd==l;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
 toast(l=='s'?'Cards start simple now':l=='x'?'Cards start at expert depth now':'Cards start at standard depth now')},true);
