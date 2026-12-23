/* ---------- item 102a: Your mix (DATA-SPEC 3.8). Each person gets their own Sutras: the reader picks what shows up,
   the app learns how often and in what order from what they read (weight(), 12-overlays), and a share of cards comes
   from outside their usual so they keep growing. All of it is kept on the device in dr_mix; when the reader signs in,
   24yf-accounts.js carries it to their other devices. ---------- */
Object.assign(X,{sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
 minus:'<path d="M5 12h14"/>',cloud:'<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6A3.8 3.8 0 0 1 17.5 18z"/>'});
/* the areas of life a card's `mine` lines speak to (check_day.py MINE_KEYS) */
const LIFE=[['money','Savings and investing'],['tech','Work in tech'],['biz','Running a business'],['health','Health and fitness'],['exams','Studying for exams'],['home','Family and home'],['travel','Travel']];
const LIFEN=Object.fromEntries(LIFE);
const STR=[[0,'Never'],[10,'1 card in 10'],[5,'1 card in 5'],[3,'1 card in 3'],[2,'1 card in 2']];
let mix=ls.get('dr_mix',null);
const mixFix=()=>{if(!mix||typeof mix!='object')mix={};if(!mix.t||typeof mix.t!='object')mix.t={};if(!Array.isArray(mix.life))mix.life=[];mix.life=mix.life.filter(k=>LIFEN[k]);if(!(mix.st>=0&&mix.st<=4))mix.st=2;mix.st|=0};mixFix();
const mixSave=()=>ls.set('dr_mix',mix);
const MXF={more:1.7,less:.45},MXL={off:'Off',less:'Less',auto:'Auto',more:'More'};
const mixOf=tp=>{const s=mix.t[tp];return MXL[s]?s:'auto'};
const mixW=tp=>{const s=mixOf(tp);return s=='off'?0:weight(tp)*(MXF[s]||1)};
const tpName=tp=>SUBJ[tp]||{news:'News',world:'World',markets:'Markets',poem:'Poems'}[tp]||tp;
const tpTop=tp=>TOP[{news:'news',world:'world',markets:'markets',poem:'poems'}[tp]||'lessons']||TOP.news;
/* the reader's usual: topics they chose More for, or that Sutras learned they read deeply (weight 1.15 and up) */
const isUsual=tp=>{const s=mixOf(tp);if(s=='more')return true;if(s!='auto')return false;return weight(tp)>=1.15};
const XSET=new Set();
/* set by 24yf-accounts.js once it has loaded: whether the reader is signed in */
let acInH=()=>false;

/* ---- How long have you got? Chosen for one sitting (sessionStorage): every fresh open starts at No limit ---- */
const TLIM={cut:0,n:0};
const tlimGet=()=>{try{const v=+sessionStorage.getItem('dr_tlim')||0;return [2,10,20].includes(v)?v:0}catch(e){return 0}};
const tlimSet=v=>{try{v?sessionStorage.setItem('dr_tlim',String(v)):sessionStorage.removeItem('dr_tlim')}catch(e){}};
/* a card in the list takes about this long to take in: its title and first line, then a look at its picture */
function cardSecs(p){const tx=[p.t,p.hook,(sents(bOf(p)||'')[0]||''),(p.lines||[]).join(' ')].filter(Boolean).join(' ');return Math.max(10,Math.min(45,tx.length/16+6))}
const tselB=()=>{const l=tlimGet();return `<div class="tsel" role="group" aria-label="How long have you got?"><span>How long have you got?</span><div class="tsc">${[0,2,10,20].map(v=>`<button type="button" data-tlim="${v}" aria-pressed="${l==v}" class="${l==v?'on':''}">${v?v+' min':'No limit'}</button>`).join('')}</div></div>`};

/* For you: topics switched Off leave it; the rest come in the learned order; one card in N is a stretch card; and a
   time limit ends the list early at a good place to stop */
{const _c=compose;compose=function(){const r=_c();if(state.f!=='all')return r;XSET.clear();
 const off=p=>p.tp&&mixOf(p.tp)=='off';r.list=r.list.filter(p=>!off(p));r.seenL=r.seenL.filter(p=>!off(p));
 const fixed=p=>CY.has(p.id)||p._rev||(typeof TZ!='undefined'&&p.id===TZ.id)||(p.v&&p.v.k=='snapshot');
 const idx=[],mv=[];r.list.forEach((p,i)=>{if(!fixed(p)){idx.push(i);mv.push(p)}});
 if(mv.length>1){const W=mv.map(p=>p.tp?mixW(p.tp)||1:1),avg=W.reduce((a,b)=>a+b,0)/W.length||1;
  const ord=mv.map((p,i)=>[p,(i+1)*avg/W[i],i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
  const N=STR[mix.st][0];
  if(N&&ord.some(p=>p.tp&&isUsual(p.tp))){let run=0;
   for(let i=0;i<ord.length;i++){const p=ord[i];if(!p.tp||!isUsual(p.tp)){run=0;continue}if(++run<N)continue;
    let j=-1,bv=1e9;for(let k=i+1;k<ord.length;k++){const q=ord[k];if(q.tp&&mixOf(q.tp)=='auto'&&!isUsual(q.tp)){const v=(prof.t[q.tp]||{}).v||0;if(v<bv){bv=v;j=k}}}
    if(j<0)break;const [q]=ord.splice(j,1);ord.splice(i,0,q);XSET.add(q.id);run=0}}
  idx.forEach((i,k)=>{r.list[i]=ord[k]})}
 const lim=tlimGet();TLIM.cut=0;TLIM.n=0;
 if(lim){
  if(lim===20&&(typeof FF=='undefined'||FF==='all')){
   let curS=r.list.reduce((a,p)=>a+cardSecs(p),0);
   if(curS<lim*60){
    const have=new Set(r.list.map(p=>p.id)),extra=[...((r.Lx&&r.Lx.td)||[]),...((typeof TL!='undefined'&&TL.c)||[])].filter(p=>p&&!have.has(p.id)&&unread(p)&&!hid[p.id]&&(!p.tp||mixOf(p.tp)!='off'));
    const cyAt=r.list.findIndex(p=>CY.has(p.id)),ins=cyAt<0?r.list.length:cyAt,added=[];
    for(const p of extra){if(curS>=lim*60)break;have.add(p.id);added.push(prep(p));curS+=cardSecs(p)}
    if(added.length)r.list.splice(ins,0,...added);
   }
  }
  r._full=r.list.slice();/* the day's plan (24yyz-plan.js) cuts again from its own order, so a short sitting keeps its slots */
  let s=0;const out=[];for(const p of r.list){const c=cardSecs(p);if(out.length&&s+c>lim*60)break;out.push(p);s+=c}
  if(out.length<r.list.length){TLIM.cut=lim;TLIM.n=out.length;r.list=out;r.seenL=[]}}
 r.head=(r.head||'')+tselB();return r}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-tlim]');if(!b)return;e.stopPropagation();const v=+b.dataset.tlim||0;tlimSet(v);buzz(6);render(true)},true);
/* the end of a timed list says so, and Keep going lifts the limit */
{const _cu=caughtUp;caughtUp=function(list,sub){const h=_cu(list,sub);if(!TLIM.cut||state.f!=='all')return h;
 return h.replace(/<b>[^<]*<\/b>/,`<b>That’s your ${TLIM.cut} minutes</b>`).replace(/<span class="cun">[^<]*<\/span>/,`<span class="cun">You met ${TLIM.n} ${TLIM.n==1?'idea':'ideas'}. The rest will wait for you.</span><button type="button" class="tgo" data-tlim="0">Keep going</button>`)}}
/* no endless tail while a time limit is on */
{const _t=tlTail;tlTail=function(){if(TLIM.cut&&state.f==='all'){const o=fin.querySelector('.tlt');if(o)o.remove();if(tlIO){tlIO.disconnect();tlIO=null}return}_t()}}
{const _p=tlPool;tlPool=function(){return _p().filter(p=>!p.tp||mixOf(p.tp)!='off')}}

/* on a card in For you: a stretch card says so, and a news or market card speaks to the reader's life when they told
   the app what is in it (the card's `mine` line for that area) */
const mineOf=p=>{if(!p.mine||!mix.life.length)return null;for(const k of mix.life)if(p.mine[k])return [k,p.mine[k]];return null};
{const _p=post;post=function(p,i){let h=_p(p,i);
 if(state.f==='all'&&XSET.has(p.id))h=h.replace('<button class="pmo"',`<span>·</span><span class="xs">Outside your usual</span><button class="pmo"`);
 const m=mineOf(p);if(m)h=h.replace('<div class="acts">',()=>`<p class="mine"><b>For you · ${esc(LIFEN[m[0]])}</b> ${hl(m[1])}</p><div class="acts">`);return h}}

/* the ⋯ sheet: More like this, Less like this, and Off for the card's topic */
{const _o=mshOpen;mshOpen=function(p,from){_o(p,from);if(!p||!p.tp||!msh.querySelector('[data-mo="hide"]'))return;const n=tpName(p.tp),s=mixOf(p.tp);
 msh.querySelector('[data-mo="hide"]').insertAdjacentHTML('beforebegin',mshRow('mxmore','plus','More like this',`More ${n} in For you`)+mshRow('mxless','minus','Less like this',`Less ${n} in For you`)+
  (s=='off'?mshRow('mxon','sliders',`Turn ${n} back on`,'It comes back into For you'):mshRow('mxoff','sliders',`Not interested in ${n}`,'Keeps it out of For you. Turn it back on in You, Your mix.')))}}
function mixPut(tp,o,say){const was=mixOf(tp);if(was===o)return;mix.t[tp]=o;if(o=='auto')delete mix.t[tp];mixSave();buzz(8);
 toast(say,()=>{if(was=='auto')delete mix.t[tp];else mix.t[tp]=was;mixSave();render(true)})}
msh.addEventListener('click',e=>{const b=e.target.closest('[data-mo^="mx"]');if(!b)return;e.stopImmediatePropagation();const p=mshP,k=b.dataset.mo;mshClose();if(!p||!p.tp)return;const tp=p.tp,n=tpName(tp);
 if(k=='mxmore')mixPut(tp,mixOf(tp)=='less'?'auto':'more',`More ${n} from now on`);
 else if(k=='mxless')mixPut(tp,mixOf(tp)=='more'?'auto':'less',`Less ${n} from now on`);
 else if(k=='mxoff'){mixPut(tp,'off',`No more ${n} in For you`);if(state.f==='all')render(true)}
 else if(k=='mxon'){mixPut(tp,'auto',`${n} is back in For you`);if(state.f==='all')render(true)}},true);

/* ---- You, Your mix ---- */
YOU_TABS.push(['mix','Your mix','sliders',['Learned as you read','Sutras keeps learning from what you read to the end, save, open deeper and skip.']]);
function mixTopics(){const has=new Set();for(const p of (KN||known()).values())if(p.tp)has.add(p.tp);for(const p of TL.c||[])if(p.tp)has.add(p.tp);
 return AT.filter(tp=>has.has(tp)||mix.t[tp]).sort((a,b)=>mixW(b)-mixW(a)||AT.indexOf(a)-AT.indexOf(b))}
function mixWhy(tp){const s=prof.t[tp];if(mixOf(tp)=='off')return 'Kept out of For you';if(!s||s.v<3)return 'Still learning';
 const avg=s.dw/s.v/1000;if(s.sk/s.v>.5)return 'Often skipped after the first line';if(s.s>1)return `You saved ${s.s}`;if(s.dp>1)return 'Often opened deeper';if(avg>20)return 'Mostly read to the end';return ''}
function mixBlock(){const tps=mixTopics(),W=tps.map(mixW),mx=Math.max(...W,.0001),signed=acInH();
 return `<section class="mixb"><p class="mxi"><b>Your own Sutras.</b> You decide which topics show up. From what you read to the end, save, open deeper and skip, Sutras learns how often and in what order to show each one. Anyone else who opens the link gets a mix of their own.</p>
 <div class="mxs"><h4>Stretch</h4><p>How often you meet something outside your usual</p><input type="range" min="0" max="4" step="1" value="${mix.st}" data-mxst aria-label="Stretch" aria-valuetext="${STR[mix.st][1]}"><div class="mxsv"><span>Never</span><b>${STR[mix.st][1]}</b><span>Often</span></div></div>
 <div class="mxs"><h4>What’s in your life</h4><p>Picks the “For you” line on news and market cards. Only ever shown to you.</p><div class="lifec">${LIFE.map(([k,l])=>`<button type="button" data-life="${k}" aria-pressed="${mix.life.includes(k)}" class="${mix.life.includes(k)?'on':''}">${l}</button>`).join('')}</div></div>
 <div class="mxs"><h4>Topics</h4><p>Auto lets Sutras learn. More and Less nudge it. Off keeps a topic out of For you; it stays in its own section.</p></div>
 ${tps.map((tp,i)=>{const s=mixOf(tp),why=mixWhy(tp);return `<div class="mxt" style="${vars(tpTop(tp))}"><div class="mxh"><b>${esc(tpName(tp))}</b><div class="mxg" role="radiogroup" aria-label="${esc(tpName(tp))}">${['off','less','auto','more'].map(o=>`<button type="button" role="radio" data-mx="${tp}" data-o="${o}" aria-checked="${s==o}" class="${s==o?'on':''}">${MXL[o]}</button>`).join('')}</div></div>${why?`<small>${esc(why)}</small>`:''}<i class="mxbar"><i style="width:${Math.round(W[i]/mx*100)}%"></i></i></div>`}).join('')}
 <div class="mxs mxr"><p>${signed?'Learned from what you read on every device you sign in on.':'Learned on this device only.'}</p><button type="button" class="mxreset" data-mxreset>Reset what Sutras learned</button></div></section>`}
{const _c=compose;compose=function(){const r=_c();if(state.f=='you'&&state.yt=='mix'){r.head=(r.head||'')+mixBlock();r.list=[]}return r}}
const mixRedraw=()=>{const b=fin.querySelector('.mixb');if(!b)return;const t=document.createElement('template');t.innerHTML=mixBlock();b.replaceWith(t.content)};
dev.addEventListener('input',e=>{const r=e.target.closest('[data-mxst]');if(!r)return;mix.st=Math.max(0,Math.min(4,+r.value|0));mixSave();const v=r.parentNode.querySelector('.mxsv b');if(v)v.textContent=STR[mix.st][1];r.setAttribute('aria-valuetext',STR[mix.st][1])},true);
dev.addEventListener('change',e=>{if(e.target.closest('[data-mxst]'))buzz(6)},true);
dev.addEventListener('click',e=>{const T=e.target;
 const lf=T.closest('[data-life]');if(lf){e.stopPropagation();const k=lf.dataset.life,on=!mix.life.includes(k);mix.life=on?[...mix.life,k]:mix.life.filter(x=>x!==k);mixSave();buzz(6);lf.classList.toggle('on',on);lf.setAttribute('aria-pressed',on);return}
 const mb=T.closest('[data-mx]');if(mb){e.stopPropagation();const tp=mb.dataset.mx,o=mb.dataset.o;if(mixOf(tp)==o)return;if(o=='auto')delete mix.t[tp];else mix.t[tp]=o;mixSave();buzz(6);
  mb.parentNode.querySelectorAll('button').forEach(x=>{const on=x.dataset.o==o;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
  const row=mb.closest('.mxt'),sm=row.querySelector('small'),w=mixWhy(tp);if(sm)sm.textContent=w;else if(w)row.querySelector('.mxh').insertAdjacentHTML('afterend',`<small>${esc(w)}</small>`);
  const tps=mixTopics(),mx=Math.max(...tps.map(mixW),.0001);fin.querySelectorAll('.mxt').forEach(el=>{const t=el.querySelector('[data-mx]').dataset.mx,bar=el.querySelector('.mxbar i');if(bar)bar.style.width=Math.round(mixW(t)/mx*100)+'%'});return}
 if(T.closest('[data-mxreset]')){e.stopPropagation();const pt=JSON.parse(JSON.stringify(prof.t)),mt={...mix.t},rs=prof.rs;prof.t={};prof.rs=Date.now();mix.t={};mixSave();persist();buzz(10);mixRedraw();
  toast('Sutras starts learning again',()=>{prof.t=pt;prof.rs=rs;mix.t=mt;mixSave();persist();mixRedraw()})}},true);
