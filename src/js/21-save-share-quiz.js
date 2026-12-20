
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
let guesses=ls.get('dr_guess',{});if(!guesses||typeof guesses!='object')guesses={};
function learnDaysMap(){const raw=ls.get('dr_learn_days',{});if(Array.isArray(raw)){const m={};for(const d of raw)if(/^\d{4}-\d\d-\d\d$/.test(d))m[d]=1;ls.set('dr_learn_days',m);return m}return raw&&typeof raw=='object'?raw:{}}
function markLearnDay(){const m=learnDaysMap(),td=today();m[td]=(+m[td]||0)+1;ls.set('dr_learn_days',m)}
function revUpdate(id,ok){if(!id)return;if(ok){const n=((rev[id]&&rev[id].n)||0)+1;if(n>=REV_DAYS.length)delete rev[id];else rev[id]={n,due:addDays(today(),REV_DAYS[n])};markLearnDay()}else{rev[id]={n:1,due:addDays(today(),1)};markLearnDay()}ls.set('dr_rev',rev)}
function saveGuess(id,pick,ok){if(!id)return;guesses[id]={p:pick,ok:ok?1:0,at:Date.now()};ls.set('dr_guess',guesses)}
function qDataOf(p){if(!p)return null;
 if(p.ask&&p.ask.q){return {q:p.ask.q,o:Array.isArray(p.ask.o)&&p.ask.o.length>=2?p.ask.o:null,a:+(p.ask.i|0),ans:p.ask.a||''}}
 if(p.q&&p.q.q&&Array.isArray(p.q.o)&&p.q.o.length>=2){return {q:p.q.q,o:p.q.o,a:+(p.q.a|0),ans:[(p.q.o||[])[p.q.a],p.q.w].filter(Boolean).join('. ')}}
 return null}
function guessHTML(p,opts){opts=opts||{};const Q=qDataOf(p);if(!Q)return '';const id=p.id||'',g=guesses[id],nm=opts.nm||'';
 const cls=opts.cls||'qcard mkq',go=opts.go?`<button type="button" class="mkgo" data-hopen="${esc(id)}">Go deeper ›</button>`:'';
 const ansTxt=esc(String(Q.ans||'').replace(/\.\.$/,'.'));
 const kBox=g&&g.k!=null?`<div class="gfk"><span class="gfd">${g.k?'Noted — scheduled for review later.':'Got it — back for review tomorrow.'}</span></div>`:`<div class="gfk"><span class="gfl">Did you know it?</span><button type="button" data-gk="1" data-gfid="${esc(id)}">I knew it</button><button type="button" data-gk="0" data-gfid="${esc(id)}">Not yet</button></div>`;
 if(!Q.o){return `<div class="${cls} gfw" data-gfid="${esc(id)}"><p class="aq">${esc(Q.q)}</p><button class="showme" type="button">${ic('eye')}<span>Show me</span></button><div class="aa" hidden>${nm?`<b class="nm">${esc(nm)}</b>`:''}<p>${ansTxt}</p>${kBox}${go}</div></div>`}
 const btns=Q.o.map((o,i)=>{const st=g?(i===Q.a?' ok':(i===g.p&&i!==Q.a?' bad':' dim')):'';return `<button type="button" class="gfo${st}" data-gf="${esc(id)}" data-gi="${i}" aria-pressed="${g&&g.p===i?'true':'false'}"${g?' disabled':''}><i>${'ABC'[i]||i+1}</i><span>${esc(o)}</span></button>`}).join('');
 return `<div class="${cls} gfw${g?' gfdone':''}" data-gfid="${esc(id)}" data-ga="${Q.a}"><small class="gft">Guess first</small><p class="aq">${esc(Q.q)}</p><div class="gfos" role="group" aria-label="Guess first">${btns}</div><div class="aa"${g?'':' hidden'}>${nm?`<b class="nm">${esc(nm)}</b>`:''}<p>${ansTxt}</p>${kBox}${go}</div></div>`}
dev.addEventListener('click',e=>{
 const gb=e.target.closest('[data-gf]');
 if(gb){e.stopPropagation();e.preventDefault();const id=gb.dataset.gf,gi=+gb.dataset.gi|0,box=gb.closest('.gfw');if(!box||box.classList.contains('gfdone'))return;
  const ga=+box.dataset.ga|0,ok=gi===ga;saveGuess(id,gi,ok);box.classList.add('gfdone');
  box.querySelectorAll('.gfo').forEach(x=>{const idx=+x.dataset.gi|0;x.disabled=true;x.setAttribute('aria-pressed',idx===gi?'true':'false');x.classList.add(idx===ga?'ok':idx===gi?'bad':'dim')});
  const aa=box.querySelector('.aa');if(aa)aa.hidden=false;
  const p=byId(id);if(p){const s=tstat(p.tp);if(ok)s.r++;else s.w++;persist()}
  markLearnDay();buzz(ok?8:4);return}
 const kb=e.target.closest('[data-gk]');
 if(kb){e.stopPropagation();e.preventDefault();const id=kb.dataset.gfid,knew=kb.dataset.gk==='1',p=byId(id);
  const g=guesses[id]||(guesses[id]={p:-1,ok:knew?1:0,at:Date.now()});g.k=knew?1:0;ls.set('dr_guess',guesses);
  if(p){const s=tstat(p.tp);if(knew){s.r++;prof.mast[id]=brief(p);delete prof.miss[id];const d=ls.get('dr_done',{});d[today()]=(d[today()]||0)+1;ls.set('dr_done',d);revUpdate(id,true)}
   else{s.w++;prof.miss[id]=brief(p);delete prof.mast[id];revUpdate(id,false)}persist();hdrStats()}
  else revUpdate(id,knew);
  const w=kb.closest('.gfk');if(w)w.innerHTML=`<span class="gfd">${knew?'Noted — scheduled for review later.':'Got it — back for review tomorrow.'}</span>`;buzz(6);return}
},true);
function answer(b){const qz=b.closest('.quiz'),p=state.det;if(!qz||!p||!p.q)return;
 if(b.classList.contains('qshow')){if(qz.classList.contains('shown'))return;qz.classList.add('shown','done');const li=qz.querySelectorAll('.qo li')[p.q.a];if(li)li.classList.add('ok');
  qz.querySelector('.ex').innerHTML=esc(p.q.w||'');b.remove();const k=qz.querySelector('.qk');if(k)k.hidden=false;buzz(6);return}
 const k=b.closest('.qk');if(!k||!b.dataset.k||qz.classList.contains('told'))return;qz.classList.add('told');const r=b.dataset.k==='1';
 k.innerHTML=`<span>${r?'Nice. Scheduled for review later.':'It will come back for review tomorrow.'}</span>`;
 const s=tstat(p.tp);
 if(r){s.r++;prof.mast[p.id]=brief(p);delete prof.miss[p.id];const d=ls.get('dr_done',{});d[today()]=(d[today()]||0)+1;ls.set('dr_done',d);revUpdate(p.id,true)}
 else{s.w++;prof.miss[p.id]=brief(p);delete prof.mast[p.id];revUpdate(p.id,false)}
 persist();hdrStats()}
