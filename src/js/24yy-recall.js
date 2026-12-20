/* ---------- N3 Daily recall: single recall surface once a day at top of For you ---------- */
function drLoad(){const td=today(),raw=ls.get('dr_drec',null);if(raw&&raw.d===td)return {d:td,skip:!!raw.skip,done:Array.isArray(raw.done)?raw.done:[]};return {d:td,skip:false,done:[]}}
function drSave(s){ls.set('dr_drec',s)}
function drWordItems(allWords,seed){
 if(!allWords.length)return [];
 const out=[];
 for(let i=0;i<allWords.length;i++){
  const [slug,w]=allWords[i];
  const others=allWords.filter(([k])=>k!==slug).map(([,v])=>v.m);
  const fall=['A measure of price change over time','A rule that fixes the order of steps','A short pause before answering'];
  const pool=[...others,...fall].filter(m=>m&&m!==w.m).slice(0,2);
  if(pool.length<2)continue;
  const opts=[w.m,...pool];
  const rot=hsh(seed+'|w|'+slug)%opts.length;
  const o=opts.slice();const [ans]=o.splice(0,1);o.splice(rot,0,ans);
  out.push({kind:'word',id:'word:'+slug,t:w.t||slug,o,a:rot,ans:w.m+(w.e?' — '+w.e:'')});
 }
 return out}
/* cards already on For you today (today's posts and the ones back for review) never show again as a recall question */
let DR_EX=new Set();
function drPick(){
 const st=drLoad();if(st.skip)return [];
 const td=today(),m=known(),seenDates=new Set([1,3,7,21].map(n=>addDays(td,-n))),seed=daySeed();
 const doneSet=new Set(st.done);
 const cands=[];
 for(const [id,r] of Object.entries(rev)){
  if(!r||r.due>td||doneSet.has(id)||DR_EX.has(id))continue;
  const p=m.get(id);if(p&&typeof qDataOf=='function'&&qDataOf(p))cands.push({kind:'card',id,p,pri:0});
 }
 for(const [id,d] of Object.entries(seen)){
  const ds=typeof d=='number'?ymd(new Date(d)):typeof d=='string'?d:'';
  if(!ds||!seenDates.has(ds)||doneSet.has(id)||DR_EX.has(id)||cands.some(c=>c.id===id))continue;
  const p=m.get(id);if(p&&typeof qDataOf=='function'&&qDataOf(p))cands.push({kind:'card',id,p,pri:1});
 }
 const wordsRaw=ls.get('dr_words',{}),wEntries=wordsRaw&&typeof wordsRaw=='object'?Object.entries(wordsRaw).filter(([k,v])=>v&&v.m&&!doneSet.has('word:'+k)):[];
 const wItems=drWordItems(wEntries,seed).filter(w=>!doneSet.has(w.id));
 for(const w of wItems)cands.push({...w,pri:2});
 cands.sort((a,b)=>a.pri-b.pri||hsh(seed+'|'+a.id)-hsh(seed+'|'+b.id));
 return cands.slice(0,3)}
function drHTML(){
 const items=drPick();if(!items.length)return '';
 const body=items.map(it=>{
  if(it.kind==='word'){
   return `<div class="qcard mkq gfw drecw" data-wrec="${esc(it.id)}" data-ga="${it.a}"><small class="gft">Word recall</small><p class="aq">What does “${esc(it.t)}” mean?</p><div class="gfos" role="group" aria-label="Word recall">${it.o.map((o,i)=>`<button type="button" class="gfo" data-wri="${i}"><i>${'ABC'[i]||i+1}</i><span>${esc(o)}</span></button>`).join('')}</div><div class="aa" hidden><p>${esc(it.ans)}</p></div></div>`;
  }
  return guessHTML(it.p,{cls:'qcard mkq drecq',nm:it.p.idea?cap1(it.p.idea):(it.p.sh||'')});
 }).join('');
 return `<section class="drec" aria-label="Daily recall"><div class="drech"><b>${aic('spark')}<span>Daily recall</span></b><button type="button" class="drecsk" data-drskip="1">Skip for today</button></div><p class="drecs">Quick check from earlier days. Answer what you know; skip the rest.</p><div class="drecl">${body}</div></section>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||typeof r.head!='string')return r;
 DR_EX=new Set((r.list||[]).map(p=>p&&p.id));const d=drHTML();if(d)r.head+=d;return r}}
dev.addEventListener('click',e=>{
 const sk=e.target.closest('[data-drskip]');
 if(sk){e.stopPropagation();e.preventDefault();const st=drLoad();st.skip=true;drSave(st);const box=sk.closest('.drec');if(box)box.remove();buzz(6);return}
 const wb=e.target.closest('[data-wri]');
 if(wb){e.stopPropagation();e.preventDefault();const box=wb.closest('.drecw');if(!box||box.classList.contains('gfdone'))return;
  const gi=+wb.dataset.wri|0,ga=+box.dataset.ga|0,ok=gi===ga;box.classList.add('gfdone');
  box.querySelectorAll('.gfo').forEach(x=>{const k=+x.dataset.wri|0;x.disabled=true;x.classList.add(k===ga?'ok':k===gi?'bad':'dim')});
  const aa=box.querySelector('.aa');if(aa)aa.hidden=false;
  const st=drLoad(),wid=box.dataset.wrec;if(!st.done.includes(wid)){st.done.push(wid);drSave(st)}
  if(typeof markLearnDay=='function')markLearnDay();buzz(ok?8:4);return}
 const gf=e.target.closest('.drec [data-gf]');
 if(gf){const st=drLoad(),id=gf.dataset.gf;if(id&&!st.done.includes(id)){st.done.push(id);drSave(st)}}
},true);
