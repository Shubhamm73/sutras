
/* ---------- save, share, quiz ---------- */
function toggleSave(p,b){let add=false;if(saved[p.id])delete saved[p.id];else{const {_rev,_k,_id,_tn,...keep}=p;saved[p.id]={...keep,_sv:Date.now()};add=true}
 /* the heart changes first; saving to the phone waits until after the screen has updated */
 setTimeout(()=>{if(add){tstat(p.tp).s++;persist()}ls.set('dr_saved',saved)},0);
 dev.querySelectorAll('.act.sv').forEach(x=>{const host=x.closest('[data-id]');if(host&&host.dataset.id===p.id||x.closest('.dp')&&state.det===p){x.classList.toggle('on',!!saved[p.id]);x.setAttribute('aria-pressed',!!saved[p.id]);x.setAttribute('aria-label',saved[p.id]?'Remove from Saved':'Save');const s=x.querySelector('span');if(s)s.textContent=saved[p.id]?'Saved':'Save'}});
 b.classList.remove('bump','burst');void b.offsetWidth;b.classList.add('bump');if(saved[p.id]&&!RM.matches)b.classList.add('burst');toast(saved[p.id]?'Added to Saved':'Removed from Saved')}
function toggleLike(p,b){let add=false;if(liked[p.id])delete liked[p.id];else{const {_rev,_k,_id,_tn,...keep}=p;liked[p.id]={...keep,_at:Date.now()};add=true}
 setTimeout(()=>ls.set('dr_liked',liked),0);
 dev.querySelectorAll('.act.lv').forEach(x=>{const host=x.closest('[data-id]');if(host&&host.dataset.id===p.id||x.closest('.dp')&&state.det===p){x.classList.toggle('on',!!liked[p.id]);x.setAttribute('aria-pressed',!!liked[p.id]);x.setAttribute('aria-label',liked[p.id]?'Unlike':'Like');const s=x.querySelector('span');if(s)s.textContent=liked[p.id]?'Liked':'Like'}});
 b.classList.remove('bump','burst');void b.offsetWidth;b.classList.add('bump');if(add&&!RM.matches)b.classList.add('burst')}
async function share(p){const url=location.origin+location.pathname+'#p='+encodeURIComponent(p.id),text=p.t+(p.lines?'\n\n'+p.lines.join('\n')+'\n— '+(p.by||''):'')+(p.b&&!p.lines?'\n\n'+unmk(sents(p.b)[0]):'');
 try{if(navigator.share){await navigator.share({title:p.t,text,url});return}}catch(e){if(e&&e.name=='AbortError')return}
 try{await navigator.clipboard.writeText(text+'\n\n'+url);toast('Copied to share')}catch(e){toast('Sharing isn’t allowed here')}}
/* Show me (his pick, 18 Dec: no quiz that feels like school): think first, tap Show me to see the answer and why,
   then say whether you had it. "I knew it" counts as right; "Not yet" brings the idea back for review tomorrow. */
const REV_DAYS=[0,1,3,7,21];
function markLearnDay(){const d=ls.get('dr_learn_days',[]);const td=today();if(Array.isArray(d)&&!d.includes(td)){d.push(td);ls.set('dr_learn_days',d.slice(-400))}else if(!Array.isArray(d))ls.set('dr_learn_days',[td])}
function revUpdate(id,ok){if(!id)return;if(ok){const n=((rev[id]&&rev[id].n)||0)+1;if(n>=REV_DAYS.length)delete rev[id];else rev[id]={n,due:addDays(today(),REV_DAYS[n])};markLearnDay()}else{rev[id]={n:1,due:addDays(today(),1)};markLearnDay()}}
function answer(b){const qz=b.closest('.quiz'),p=state.det;if(!qz||!p||!p.q)return;
 if(b.classList.contains('qshow')){if(qz.classList.contains('shown'))return;qz.classList.add('shown','done');const li=qz.querySelectorAll('.qo li')[p.q.a];if(li)li.classList.add('ok');
  qz.querySelector('.ex').innerHTML=esc(p.q.w||'');b.remove();const k=qz.querySelector('.qk');if(k)k.hidden=false;buzz(6);return}
 const k=b.closest('.qk');if(!k||!b.dataset.k||qz.classList.contains('told'))return;qz.classList.add('told');const r=b.dataset.k==='1';
 k.innerHTML=`<span>${r?'Nice. Scheduled for review later.':'It will come back for review tomorrow.'}</span>`;
 const s=tstat(p.tp);
 if(r){s.r++;prof.mast[p.id]=brief(p);delete prof.miss[p.id];const d=ls.get('dr_done',{});d[today()]=(d[today()]||0)+1;ls.set('dr_done',d);revUpdate(p.id,true)}
 else{s.w++;prof.miss[p.id]=brief(p);delete prof.mast[p.id];revUpdate(p.id,false)}
 persist();hdrStats()}
