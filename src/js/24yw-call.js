/* ---------- N6 Make a call: one neutral daily prediction + outcome banner ---------- */
let calls=ls.get('dr_calls',{});if(!calls||typeof calls!='object')calls={};
function callResText(pick,outcome){
 const said=pick==='yes'?'You said yes.':pick==='no'?'You said no.':'You said not sure.';
 const hap=outcome==='yes'?'It happened.':'It didn’t happen.';
 return said+' '+hap}
function callResHTML(){const c=state.data&&state.data.call,R=c&&Array.isArray(c.res)?c.res:[];if(!R.length)return '';
 const hits=R.map(r=>{const k=Object.keys(calls).find(x=>x===r.d+'|'+r.key||x.endsWith('|'+r.key));const entry=k&&calls[k];if(!entry)return '';
  return `<div class="callres" role="status"><b>${esc(callResText(entry.pick,r.outcome))}</b>${r.note?`<p>${esc(r.note)}</p>`:''}</div>`}).filter(Boolean);
 return hits.join('')}
function callCardHTML(){const c=state.data&&state.data.call,td=(state.data&&state.data.date)||today();
 const res=callResHTML();if(!c||!c.q||!c.by||!c.key)return res;
 const ck=td+'|'+c.key,picked=calls[ck]&&calls[ck].pick||'',q=byKey[c.key]||null;
 const btns=[['yes','Yes'],['no','No'],['unsure','Not sure']].map(([k,l])=>`<button type="button" data-cpick="${k}" data-ckey="${esc(ck)}" data-cq="${esc(c.q)}" data-cby="${esc(c.by)}" class="${picked===k?'on':''}" aria-pressed="${picked===k}">${l}</button>`).join('');
 return `${res}<section class="callc" aria-label="Make a call"><div class="callhd">${aic('spark')}<span>Make a call</span><small>Checks on ${esc(dayName(c.by))}</small></div><p class="callq">${esc(c.q)}</p><div class="callbs" role="group" aria-label="Your prediction">${btns}</div>${picked?`<p class="callst">Kept on this device. We’ll show the outcome after ${esc(dayName(c.by))}.</p>`:''}${q?`<button type="button" class="callgo" data-hopen="${esc(q.id)}">Read the story ›</button>`:''}</section>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||typeof r.head!='string')return r;
 const h=callCardHTML();if(h)r.head+=h;return r}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-cpick]');if(!b)return;e.stopPropagation();e.preventDefault();
 const ck=b.dataset.ckey,pick=b.dataset.cpick;calls[ck]={pick,q:b.dataset.cq,by:b.dataset.cby,at:Date.now()};ls.set('dr_calls',calls);buzz(6);
 const box=b.closest('.callc');if(box){box.querySelectorAll('[data-cpick]').forEach(x=>{const on=x.dataset.cpick===pick;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});
  let st=box.querySelector('.callst');const msg=`Kept on this device. We’ll show the outcome after ${dayName(b.dataset.cby)}.`;if(st)st.textContent=msg;else box.querySelector('.callbs').insertAdjacentHTML('afterend',`<p class="callst">${esc(msg)}</p>`)}},true);
