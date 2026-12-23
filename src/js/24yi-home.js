/* ---- For you, as the mockup showed it (his ask, 18 Dec; DATA-SPEC 3.4 and 3.9) ----
   Filter chips at the top (All, News, Markets, Ideas, Verses & poems, Timeless, Wait, what?); the day's "Wait, what?"
   facts; The thread, which joins today's first linked story to the idea behind it; Back again, a card you liked days
   ago, once a day; and cards that look like what they are: one news card in three leads with its first figure, big;
   one lesson in three asks its question first with Show me in place; a Wisdom card with a real pull quote shows it as a
   quote; a verse's key words can be tapped for their meaning. Nothing here is a new post: the blocks sit between posts. */
/* the five science and nature topics share one chip, so the row stays short (DATA-SPEC 4.1) */
const SCIT=['phys','chem','envs','mnat','anim'];
const FFS=[['all','All'],['news','News'],['markets','Markets'],['ideas','Ideas'],['science','Science & nature'],['verses','Verses & poems'],['timeless','Timeless'],['wow','Wait, what?']];
let FF=(()=>{try{const v=sessionStorage.getItem('dr_ff');return FFS.some(f=>f[0]==v)?v:'all'}catch(e){return 'all'}})();
/* a verse's words joined to its key terms (sk). Sandhi changes how a word ends inside a verse (उद्धरेत् is written
   उद्धरेद् before a vowel, एकम् as एकं), so both sides drop the marks it changes (virama, visarga, anusvara, the
   dandas) and a term also matches by its voiced last letter (t to d, k to g, p to b) or by its stem (all but its last
   letter). Each word takes the term that fits it best. Terms no word took are shown as words to tap under the verse, so
   the glossary always works, and "tap an underlined word" is said only when a word is underlined. */
const vNorm=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/ऽ/g,'अ').replace(/[\u0901-\u0903\u094D\u0964\u0965\u200C\u200D]/g,'');
const VSV={'त':'द','क':'ग','प':'ब','ट':'ड'};
function vHit(w,s){const k=vNorm(s&&s[0]),n=vNorm(w);if(!k||!n)return 0;if(n.includes(k))return 3;const L=k.slice(-1),st=k.slice(0,-1);
 if(VSV[L]&&n.includes(st+VSV[L]))return 2;return (st.length>=3?n.includes(st):st.length>=2&&n.startsWith(st))?1:0}
const vGl=s=>`role="button" tabindex="0" data-gl="${esc(s[1]+': '+s[2])}"`;
function vGloss(lines,sk){sk=(sk||[]).filter(s=>s&&s[0]);const used=new Set();
 const out=lines.map(seg=>seg.split(' ').map(w=>{let b=-1,bs=0;sk.forEach((s,i)=>{const h=vHit(w,s);if(h>bs||h&&h==bs&&used.has(b)&&!used.has(i)){b=i;bs=h}});
  if(!bs)return w;used.add(b);return `<span class="glw" ${vGl(sk[b])}>${w}</span>`}).join(' '));
 return {lines:out,n:used.size,left:sk.filter((_,i)=>!used.has(i))}}
const vChips=L=>L.length?`<p class="vkt" lang="sa">${L.map(s=>`<span class="glw glc" ${vGl(s)}>${esc(s[0])}</span>`).join(' ')}</p>`:'';
const HM={wowAt:{},back:null,backAt:null,bridge:null,big:new Set(),qc:new Set()};
const ffOf=p=>p._tl?'timeless':p._k=='news'||p._k=='world'?'news':p._k=='markets'?'markets':p._k=='poems'||p.tp=='veda'?'verses':p._k=='lessons'?(SCIT.includes(p.tp)?'science':'ideas'):'';
const wowAll=()=>{const out=[],td=state.data&&state.data.date;const add=(d,ws)=>(ws||[]).forEach((w,i)=>out.push({...w,d,id:'wow:'+d+':'+i}));
  if(state.data)add(td,state.data.wow);for(const d of Object.keys(state.days).sort().reverse())if(d!==td&&state.days[d])add(d,state.days[d].wow);return out};
const chipsB=()=>`<div class="ffc" role="tablist" aria-label="Show only">${FFS.filter(([k])=>k!='wow'||wowAll().length).map(([k,l])=>`<button type="button" role="tab" data-ff="${k}" aria-selected="${FF==k}" class="${FF==k?'on':''}">${l}</button>`).join('')}</div>`;
/* Wait, what?, The thread and Memes are boxes between posts, not posts (no likes, reads or ranking), but each one can be
   shared or put away: Share sends its words and a link; Hide takes it off For you on this device, with Undo (19 Dec). */
/* the expert part of a Wait, what? fact or a meme (xp: how, past, src; DATA-SPEC 3.12), open at once when the reader's level is Expert */
const bxpB=(x,title)=>{if(!x||!x.how)return '';const S=(x.src||[]).filter(s=>Array.isArray(s)&&/^https:\/\/[^\s"<>]+$/.test(s[1]||''));
 return `<details class="bxp"${typeof lvDef=='function'&&lvDef()=='x'?' open':''}><summary>${aic('spark')}<span>${esc(title)}</span></summary>${x.past?`<p>${esc(x.past)}</p>`:''}<p>${esc(x.how)}</p>${S.length?`<p class="sigs">${S.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join(' · ')}</p>`:''}</details>`};
const cap1=t=>{t=String(t||'');return t.charAt(0).toUpperCase()+t.slice(1)};
const HBX=new Set(ls.get('dr_hidbx',[]));
const bxActs=id=>`<div class="bxa"><button type="button" class="bxb" data-bxs="${esc(id)}">${ic('share')}<span>Share</span></button><button type="button" class="bxb" data-bxh="${esc(id)}" aria-label="Hide this from For you"><span>Hide</span></button></div>`;
/* Guess first on a Wait, what? fact (DATA-SPEC 3.18): three options above the fact, which stays blurred until a pick */
const wGsOpen=w=>!!(w.gs&&Array.isArray(w.gs.o)&&!(ls.get('dr_gs',[])||[]).includes(w.id));
const wGs=w=>wGsOpen(w)?`<div class="gso wgs" role="group" aria-label="Guess first"><small>Guess first</small>${w.gs.o.map((o,i)=>`<button type="button" data-wgi="${i}">${esc(o)}</button>`).join('')}</div>`:'';
const wowB=w=>{if(HBX.has(w.id))return '';const q=w.k&&byKey[w.k],src=q&&w.d===state.data.date?`From today’s ${q.sh||'story'} story`:(w.s&&w.s[0])||'';
  return `<div class="wowc" data-wid="${esc(w.id)}" role="button" tabindex="0" aria-expanded="false"><div class="wtg">${aic('spark')}<span>Wait, what?</span>${w.d&&w.d!==state.data.date?`<i>${esc(cyDay(w.d))}</i>`:''}</div>${wGs(w)}<p class="wtx${wGsOpen(w)?' gsbl':''}">${esc(w.t)}</p><div class="wwy">${w.why?`<p>${esc(w.why)}</p>`:''}${bxpB(w.xp,'Expert: why it is true')}<div class="wln">${w.s?`<a href="${esc(w.s[1])}" target="_blank" rel="noopener">${esc(w.s[0])}</a>`:''}${q?`<button type="button" data-hopen="${esc(q.id)}">Read the story</button>`:''}</div></div><div class="wft"><span>${esc(src)}</span><span class="wtap">Tap for why</span></div>${bxActs(w.id)}</div>`};
/* Back again: a card liked at least two days ago and not shown in the last week, once a day */
function backPick(){const td=state.data.date,b=ls.get('dr_back',{});if(b.d===td)return b.id&&liked[b.id]?b.id:null;
  const now=Date.now(),shown=b.h||{},c=Object.entries(liked).filter(([id,v])=>v&&typeof v=='object'&&v._at&&now-v._at>2*864e5&&!(shown[id]&&now-shown[id]<7*864e5)&&v.t);
  const id=c.length?c.sort((x,y)=>x[1]._at-y[1]._at)[0][0]:null;if(id)shown[id]=now;ls.set('dr_back',{d:td,id,h:shown});return id}
function backB(id){const v=liked[id];if(!v)return '';const n=notes[id],nt=n&&n._note||"",t=TOP[v._k]||TOP.lessons;
  return `<div class="bkc" data-hopen="${esc(id)}" role="button" tabindex="0" style="${vars(t)}"><div class="av">${ic(t.ic||'bulb')}</div><div class="pb"><div class="btg">${ic('heartf')}<span>Back again · you liked this on ${esc(dayName(ymd(new Date(v._at))))}</span></div><p class="bkt">${esc(v.t)}</p>${nt?`<p class="bkn"><b>You kept</b>${esc(String(nt).slice(0,200))}</p>`:v.take?`<p class="bkn"><b>The idea</b>${hl(v.take)}</p>`:''}</div></div>`}
/* The thread: today's first story whose links name a lesson of today, and that lesson */
function bridgeB(p){if(HBX.has('thr:'+p.id))return '';const L=(p.links||[]).map(l=>({l,q:byKey[l.to]})).find(x=>x.q&&x.q._k=='lessons');if(!L)return '';
  return `<div class="brc" style="${vars(TOP.lessons)}"><div class="av">${ic('link')}</div><div class="pb"><div class="brt"><b>The thread</b><span>·</span><span>how today connects</span></div>${L.l.r?`<p class="brr">${esc(L.l.r)}</p>`:''}<div class="brg"><button type="button" class="brn" data-hopen="${esc(p.id)}"><small>Today’s story</small><b>${esc(p.sh||p.t)}</b></button><span class="brar" aria-hidden="true">${ic('arrow')}</span><button type="button" class="brn to" data-hopen="${esc(L.q.id)}"><small>The idea behind it</small><b>${esc(cap1(L.q.idea||L.q.sh||L.q.t))}</b></button></div>${bxActs('thr:'+p.id)}</div></div>`}
/* a figure worth drawing big: a count, an amount or a share. A year, a decade or a span of years is a date, not a figure
   (23 Dec, seen live: "2015–2025" drawn big meant nothing), and neither is a fact labelled as a date or a span */
const FIGYR=/^(?:1[5-9]\d\d|20\d\d)(?:s|\s?[–-]\s?(?:\d\d|1[5-9]\d\d|20\d\d))?$/,FIGLAB=/\b(span|since|dates?|period|founded|built|era|decade|century|in year)\b/i;
const figLike=(v,lab)=>{if(typeof v!='string'||v.length>14)return false;v=v.trim();if(FIGYR.test(v)||(lab&&FIGLAB.test(String(lab))&&!/[%$₹€£¥]/.test(v)))return false;return /^[+\-−~]?[$₹€£¥]?\d[\d.,]*\s?(%|bn|tn|m|k|x|million|billion|trillion|crore|lakh)?$/i.test(v)||/^\d+\s?[–-]\s?\d+$/.test(v)};
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(state.f!='all'||!r)return r;
  HM.wowAt={};HM.back=null;HM.backAt=null;HM.bridge=null;HM.big.clear();HM.qc.clear();
  if(FF!='all'){r.head=chipsB();
    if(FF=='timeless')r.list=tlSpread([...(KN||known()).values()].filter(p=>p._tl&&unread(p)).map(prep)).slice(0,60);
    else if(FF=='wow'){r.list=[];r.head+=wowAll().map(wowB).join('')||empty('No “Wait, what?” facts yet','They come with each morning’s edition.')}
    else r.list=r.list.filter(p=>ffOf(p)==FF);
    r.seenL=[];return r}
  r.head=chipsB()+r.head;const L=r.list;
  const W=typeof TODAY_WOW!='undefined'&&TODAY_WOW?[TODAY_WOW]:[];
  if(W[0]){const at=L[4]||L[L.length-1];if(at)HM.wowAt[at.id]=W[0]}
  const b=backPick();if(b&&L[7]&&!L.some(p=>p.id===b)){HM.back=b;HM.backAt=L[7].id}
  const br=L.find(p=>(p._k=='news'||p._k=='world')&&p.d===state.data.date&&(p.links||[]).some(l=>byKey[l.to]&&byKey[l.to]._k=='lessons'));if(br)HM.bridge=br.id;
  let n=0,m=0;for(const p of L){if(p._k=='news'&&!(p.sb&&p.sb.length)&&(p.facts||[]).length&&figLike(p.facts[0][1],p.facts[0][0])){if(n++%3==0)HM.big.add(p.id)}
    else if(p._k=='lessons'&&p.q&&p.q.q&&!p.ask&&p.tp!='veda'&&p.tp!='wis'&&!p._tl){if(m++%3==1)HM.qc.add(p.id)}}
  return r}}
{const _p=post;post=function(p,i){if(!p||state.f!='all')return _p(p,i);let q=p,big='',qc='',qt='';
  if(HM.big.has(p.id)){q={...p,facts:p.facts.slice(1)};big=`<div class="bign"><b>${esc(p.facts[0][1])}</b><span>${esc(p.facts[0][0])}</span></div>`}
  if(HM.qc.has(p.id)){const o=p.q.o||[];qc=`<div class="ask qcard"><p class="aq">${esc(p.q.q)}</p><button class="showme" type="button">${ic('eye')}<span>Show me</span></button><p class="aa" hidden><b>${esc(o[p.q.a]||'')}</b>${p.q.w?` ${esc(p.q.w)}`:''}</p></div>`}
  if(p.tp=='wis'&&typeof p.qt=='string'&&p.qt.trim())qt=`<blockquote class="qtc"><p>${esc(p.qt)}</p>${p.wk&&p.wk.a?`<cite>${esc(p.wk.a)}</cite>`:''}</blockquote>`;
  let h=_p(q,i);
  if(big||qc||qt)h=h.replace('<div class="mdh',()=>big+qc+qt+'<div class="mdh');
  if(big)h=h.replace('<article class="post ','<article class="post bigc ');
  if(qc)h=h.replace(/<button class="act qz"[\s\S]*?<\/button>/,'');/* one Show me on the card: the one in place */
  if(p.tp=='veda'&&(p.sk||[]).length)h=h.replace(/<div class="dv">([\s\S]*?)<\/div>/,(m,dv)=>{const parts=dv.split(/(<br>)/),G=vGloss(parts.filter(x=>x!='<br>'),p.sk);let i=0;
   return `<div class="dv">${parts.map(seg=>seg=='<br>'?seg:G.lines[i++]).join('')}</div>${vChips(G.left)}`});
  const pre=(HM.wowAt[p.id]?wowB(HM.wowAt[p.id]):'')+(HM.backAt===p.id?backB(HM.back):'');
  return pre+h+(HM.bridge===p.id?bridgeB(p):'')}}
{const _t=tlTail;tlTail=function(){if(FF!='all'){const o=fin.querySelector('.tlt');if(o)o.remove();if(tlIO){tlIO.disconnect();tlIO=null}return}return _t.apply(this,arguments)}}
dev.addEventListener('click',e=>{const T=e.target;
  const c=T.closest('[data-ff]');if(c){e.stopPropagation();e.preventDefault();const v=c.dataset.ff;if(v===FF){scrollTo({top:0,behavior:beh()});return}FF=v;try{sessionStorage.setItem('dr_ff',v)}catch(x){}buzz(6);render();return}
  const g=T.closest('.glw');if(g){e.stopPropagation();e.preventDefault();const o=g.parentNode.querySelector('.glb');if(o){const same=o.previousElementSibling===g;o.remove();if(same)return}
    g.insertAdjacentHTML('afterend',`<span class="glb" role="note">${esc(g.dataset.gl)}</span>`);buzz(6);return}
  const h=T.closest('[data-hopen]');if(h&&!T.closest('a')){e.stopPropagation();e.preventDefault();const q=byId(h.dataset.hopen)||KN.get(h.dataset.hopen)||liked[h.dataset.hopen]&&{...liked[h.dataset.hopen],id:h.dataset.hopen};if(q)open(q);return}},true);
dev.addEventListener('keydown',e=>{if(e.key!='Enter'&&e.key!=' ')return;const t=e.target;if(t.matches&&(t.matches('.glw,.bkc,.wowc'))){e.preventDefault();t.click()}},true);
/* the boxes' Share and Hide */
dev.addEventListener('click',e=>{const sb=e.target.closest('[data-bxs]'),hb=e.target.closest('[data-bxh]');if(!sb&&!hb)return;e.stopPropagation();e.preventDefault();
  const box=(sb||hb).closest('.wowc,.memc,.brc,.ywc');if(!box)return;
  if(sb){const T=s=>{const x=box.querySelector(s);return x?x.textContent.trim():''},a=box.querySelector('.mft a,.wln a'),url=location.origin+location.pathname;
   const text=[T('.wtx,.mtx,.brr,.ywl')||[...box.querySelectorAll('.brn b')].map(b=>b.textContent).join(' → '),T('.wwy p,.mwy'),a&&/^https:/.test(a.href)?a.href:''].filter(Boolean).join('\n\n');
   (async()=>{try{if(navigator.share){await navigator.share({title:'Sutras',text,url});return}}catch(x){if(x&&x.name=='AbortError')return}
    try{await navigator.clipboard.writeText(text+'\n\n'+url);toast('Copied to share')}catch(x){toast('Sharing isn’t allowed here')}})();return}
  const id=hb.dataset.bxh;HBX.add(id);ls.set('dr_hidbx',[...HBX].slice(-300));buzz(6);
  const go=()=>box.remove();if(RM.matches||document.documentElement.classList.contains('cm'))go();else{box.style.transition='opacity .2s';box.style.opacity='0';setTimeout(go,210)}
  toast('Hidden from For you',()=>{HBX.delete(id);ls.set('dr_hidbx',[...HBX]);render()})},true);
