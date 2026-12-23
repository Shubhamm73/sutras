/* ---------- For you, card by card as the mockup drew it (his ask, 19 Dec: "at least deliver what you promised") ----------
   mockup-flow/ is the bar. On For you a card leads with the interesting part, never a long headline (that is in the
   story): a news card with its first sentence and its picture; one news card in three with its first figure, big; a
   lesson or a timeless question as a question with Show me; a verse in its own panel with the meaning and words you
   can tap; a poem as lines; a Wisdom quote as a quote; the markets close as a small board of the day's moves. Under
   each: the series line, a For you line, up to three Wander chips, then Read, Like, Save, Share and More. A story's
   Both sides question becomes its own card after it, with both cases and where you lean. The top is one row: play
   the briefing, the date, how many new cards today. DATA-SPEC 3.4, QUALITY-RULES 10. */
Object.assign(X,{arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'});
const MK={hk:new Set(),look:{}};
const mkLead=p=>hl(p.hook||sents(bOf(p))[0]||'');
/* two short lines that say the same thing (half or more of the shorter one's content words, at least 4): the big number's
   caption and the hook under it say it once (the sweep, 22 Dec: "331 · Yes votes in the US House…" then "Not a single US
   House member voted no…") */
const mkW=t=>new Set(String(t||'').toLowerCase().match(/[a-z0-9']+/g)?.filter(w=>w.length>2&&!/^(the|and|for|with|that|this|from|into|than|are|was|were|has|have|had|not|but|its|new|all|one|two|who|what|when|which|their|they|them|you|your|our)$/.test(w)).map(w=>w.replace(/(ing|ed|es|s)$/,''))||[]);
const mkSame=(a,b)=>{const A=mkW(a),B=mkW(b),n=Math.min(A.size,B.size);if(n<4)return false;let k=0;for(const w of A)if(B.has(w))k++;return k/n>=.5};
const mkTone=v=>/^\s*\+/.test(v)?'up':/^\s*[−-]/.test(v)?'dn':'';
function mkName(p){const t=TOP[p._k]||TOP.news;return p._k=='lessons'||p._tl?subjOf(p):t.n}
/* G24 (the minimal look, his option B, 22 Dec): the small grey line says what a post is and what it costs, "World news ·
   Mon 21 Dec · 2 min", and no longer repeats the story's short name or its place (the hook and the story page carry them).
   Minutes: the post's words at its reading level, why and take, at about 180 words a minute, plus half a minute for a
   question to answer; at least 1. */
const mkWc=t=>String(t||'').split(/\s+/).filter(Boolean).length;
/* the parts (dt) and the question are read too (23 Dec: every card said 1 min, so the line told him nothing) */
const mkWt=x=>typeof x=='string'?mkWc(x):Array.isArray(x)?x.reduce((a,v)=>a+mkWt(v),0):x&&typeof x=='object'?Object.entries(x).reduce((a,[k,v])=>/^(u|pg|url|s|c|k|i|a)$/.test(k)?a:a+mkWt(v),0):0;
const mkMin=p=>{if(p._k=='poems')return 1;const w=mkWc(typeof bOf=='function'?bOf(p):p.b)+mkWc(p.why)+mkWc(p.take)+mkWc(p.try)+mkWt(p.dt)+mkWt(p.q||p.ask);return Math.max(1,Math.round(w/180+((p.q&&p.q.q)||p.ask?.5:0)))};
function mkMeta(p){const wh=String(whenOf(p)).split(' \u00b7 ')[0];
 return `<div class="ph1 mkm"><b>${esc(mkName(p))}</b><span>·</span><span class="wh">${esc(wh)}</span><span>·</span><span class="mmin">${mkMin(p)} min</span>${stTag(p)}${state.f==='all'&&XSET.has(p.id)?'<span>·</span><span class="xs">Outside your usual</span>':''}</div>`}
function mkVerse(p){const v=p.vr,sk=p.sk||[],G=vGloss((v.dv||[]).map(esc),sk);
 const hint=G.n?' · tap an underlined word':G.left.length?' · tap a word below':'';
 return `<div class="mkvr" lang="sa"><div class="dv">${G.lines.join('<br>')}</div>${v.en?`<p class="mken" lang="en">${esc(v.en)}</p>`:''}${vChips(G.left)}<p class="mksrc" lang="en">${esc(v.src||'')}${hint}</p></div>`}
function mkAsk(p){if(!qDataOf(p))return '';
 const nm=p.idea?p.idea[0].toUpperCase()+p.idea.slice(1):(p.sh||'');
 return guessHTML(p,{nm,go:1,cls:'qcard mkq'})}
/* a Wisdom card's real quote: san() keeps qt as {q, by} */
const mkQt=p=>p.tp=='wis'&&p.qt&&typeof p.qt.q=='string'&&!!p.qt.q.trim();
const mkStepsArr=p=>{
 if(p.v&&p.v.k=='steps'&&Array.isArray(p.v.steps)&&p.v.steps.length>=2)return p.v.steps.slice(0,4).map(x=>typeof x=='string'?x:Array.isArray(x)?x.filter(Boolean).join(': '):(x&&(x.t||x.l||'')));
 if(p.dt&&p.dt.d&&Array.isArray(p.dt.d.pts)&&p.dt.d.pts.length>=2)return p.dt.d.pts.slice(0,4).map(String);
 if(Array.isArray(p.frames)&&p.frames.length>=2)return p.frames.slice(0,4).map(String);
 return []};
const mkBaOf=p=>{
 if(p.ba&&p.ba.b&&p.ba.a)return p.ba;
 if(p.v&&(p.v.k=='compare'||p.v.k=='split')&&Array.isArray(p.v.items)&&p.v.items.length>=2){
  const a=p.v.items[0],b=p.v.items[1];if(a&&b)return {b:[String(a.l||a[0]||'Before'),String(a.v||a[1]||'')],a:[String(b.l||b[0]||'After'),String(b.v||b[1]||'')]};
 }
 return null};
const mkLooksOf=p=>{
 const s=[];
 if(p._k=='markets'&&p.art&&(p.art.tick||[]).length)s.push('board');
 if(mkBaOf(p))s.push('ba');
 if(mkStepsArr(p).length>=2)s.push('steps');
 if(p._k=='poems'||(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length)||mkQt(p)||(Array.isArray(p.said)&&p.said.length))s.push('quote');
 /* a sad number (a grim story's toll) is never the card's big, counting figure (22 Dec, G20) */
 if(toneOf(p)!='grim'&&(HM.big.has(p.id)||(p.tp!='veda'&&p._k!='poems'&&(p.facts||[]).length&&figLike(p.facts[0][1],p.facts[0][0]))))s.push('num');
 if(qDataOf(p))s.push('q');
 s.push('pic');
 return [...new Set(s)]};
function mkPickLook(p){
 const sup=mkLooksOf(p);
 if(p.look&&sup.includes(p.look))return p.look;
 if(p._k=='poems'||(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length)||mkQt(p))return 'quote';
 if(p._k=='markets'&&p.art&&(p.art.tick||[]).length)return 'board';
 if(mkBaOf(p))return 'ba';
 if(HM.big.has(p.id)&&toneOf(p)!='grim')return 'num';
 if((p._k=='lessons'||p._tl)&&qDataOf(p))return 'q';
 if(sup.includes('steps')&&p._k=='lessons')return 'steps';
 return 'pic'}
function assignFeedLooks(list){
 MK.look={};MK.hk.clear();
 let prev='';
 for(let i=0;i<(list||[]).length;i++){
  const p=list[i],sup=mkLooksOf(p),next=list[i+1];
  let lk=mkPickLook(p);
  if(lk===prev&&!(lk==='quote'&&mkQt(p))){
   const alt=sup.find(x=>x!==prev&&x!==(next&&mkPickLook(next)))||sup.find(x=>x!==prev);
   if(alt)lk=alt;
  }
  MK.look[p.id]=lk;if(lk!=='q'&&(p._k=='lessons'||p._tl)&&qDataOf(p))MK.hk.add(p.id);
  prev=lk;
 }
}
function mkBody(p,lk){const fig=`<div class="mdh${p.hero?' hero':''}" data-a="1"></div>`;
 lk=lk||MK.look[p.id]||mkPickLook(p);
 if(p._k=='poems')return `<div class="mkpoem">${(p.lines||[]).map(esc).join('<br>')}</div><p class="mkby">${esc(String(p.by||'').split(',')[0])}</p>`;
 if(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length)return mkVerse(p);
 if(lk=='quote'){
  if(mkQt(p))return `<blockquote class="mkqt"><p>${esc(p.qt.q)}</p><cite>${esc([p.qt.by||(p.wk&&p.wk.a),p.wk&&p.wk.w].filter(Boolean).join(', '))}</cite></blockquote>`;
  if(Array.isArray(p.said)&&p.said[0])return `<blockquote class="mkqt"><p>${esc(p.said[0].w)}</p><cite>${esc([p.said[0].by,p.said[0].r].filter(Boolean).join(', '))}</cite></blockquote>`;
 }
 if(lk=='q'){const a=mkAsk(p);if(a)return a}
 if(lk=='ba'){const ba=mkBaOf(p);if(ba)return `<p class="pl mkh">${mkLead(p)}</p><div class="mkba"><div class="b"><b>${esc(ba.b[0])}</b><span>${esc(ba.b[1])}</span></div><div class="a"><b>${esc(ba.a[0])}</b><span>${esc(ba.a[1])}</span></div></div>`}
 if(lk=='steps'){const st=mkStepsArr(p);if(st.length>=2)return `<p class="pl mkh">${mkLead(p)}</p><ol class="mkst">${st.map((x,i)=>`<li><i>${i+1}</i><span>${esc(x.replace(/\*/g,''))}</span></li>`).join('')}</ol>`}
 if(lk=='board'&&p._k=='markets'&&p.art&&(p.art.tick||[]).length)return `<p class="pl">${mkLead(p)}</p><div class="mktick">${p.art.tick.slice(0,4).map(([n,v])=>`<div><small>${esc(n)}</small><b class="${mkTone(v)}">${esc(v)}</b></div>`).join('')}</div>`;
 if(lk=='num'&&(p.facts||[])[0]&&figLike(p.facts[0][1],p.facts[0][0])){const cap=p.big||p.facts[0][0];return `<div class="bign"><b>${esc(p.facts[0][1])}</b><span>${esc(cap)}</span></div>${mkSame(cap,p.hook)?'':`<p class="pl mkh">${mkLead(p)}</p>`}`}
 return `<p class="pl">${mkLead(p)}</p>${fig}`}
function mkWander(p){const I=wItems(p).slice(0,3);if(!I.length)return '';
 return `<div class="wan" role="group" aria-label="Related"><span class="wlb">${ic('wander')}<span>Related</span></span>${I.map(n=>`<button class="wch" data-wk="${esc(n.k)}" style="${vars(wTop(n))}"><span>${esc(wLabel(n))}</span></button>`).join('')}</div>`}
/* Read opens the story (his 20 Dec night list: "there is no clear way to open a story"); Mark read stays beside it (M2b) */
const mkActs=p=>`<div class="acts mka"><button class="act dd mko" aria-label="Open the full story">${ic('book')}<span>Read</span></button><button class="act rd mkr${rd[p.id]?' on':''}" aria-label="${rd[p.id]?'Mark as unread':'Mark as read'}" aria-pressed="${!!rd[p.id]}">${ic('chk')}<span>${rd[p.id]?'Done':'Mark read'}</span></button><button class="act lv${liked[p.id]?' on':''}" aria-label="${liked[p.id]?'Unlike':'Like'}" aria-pressed="${!!liked[p.id]}">${ic('heartf')}</button><button class="act sv${saved[p.id]?' on':''}" aria-label="${saved[p.id]?'Remove from Saved':'Save'}" aria-pressed="${!!saved[p.id]}">${ic('mark')}</button><button class="act sh" aria-label="Share">${ic('share')}</button><button class="pmo" aria-label="More options" aria-haspopup="dialog">${ic('dots')}</button></div>`;
function mkCard(p,extraCls,preHtml){const t=TOP[p._k]||TOP.news,m=mineOf(p),lk=MK.look[p.id]||mkPickLook(p);
 return `<article class="post mkc ${areaOf(p)}${LINKS(p).length?' thr':''}${lk=='num'?' bigc':''}${extraCls?' '+extraCls:''}" data-id="${esc(p.id)}" data-sid="${esc(p.id)}" data-look="${esc(lk)}" style="${vars(t)};${fontVars(p)}" tabindex="0"><div class="av">${ic(t.ic)}</div><div class="pb">
 ${preHtml||''}${mkMeta(p)}${fuTag(p)}${arcTag(p)}${mkBody(p,lk)}${m?`<p class="mine"><b>For you · ${esc(LIFEN[m[0]])}</b> ${hl(m[1])}</p>`:''}${extraCls==='sxr-row'?'':mkWander(p)}${mkActs(p)}</div></article>`}
/* Both sides, as its own card after the story it comes from */
function mkSides(p){const S=p.sides;if(!S||!S.yes||!S.no)return '';const l=lean[p.id],side=(k,c)=>`<div class="${c}"><h5>${esc(S[k].l)}</h5><ul>${(S[k].pts||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
 return `<article class="mkbs" data-sid="${esc(p.id)}" style="--ac:#9aa5ff"><div class="av">${ic('scale')}</div><div class="pb"><div class="ph1 mkm"><b>Both sides</b><span>·</span><span>you decide</span></div>
 <p class="mkbq">${esc(S.q)}</p><div class="mksd">${side('yes','y')}${side('no','n')}</div>
 <div class="mkvote" data-id="${esc(p.id)}" role="radiogroup" aria-label="Where do you lean?">${Object.keys(LEANS).map(k=>`<button type="button" role="radio" data-flean="${k}" aria-checked="${l==k}" class="${l==k?'on':''}">${LEANS[k]}</button>`).join('')}</div>
 <div class="mkbft"><p class="mkbf">From the ${esc(p.sh||'story')} story. No right answer; your lean stays with you.</p>
 <button type="button" class="bsr mkbr" data-bs="1" data-id="${esc(p.id)}" aria-label="Both sides: ${esc(S.q)}"><small>${ic('scale')}<span>Both sides</span></small><span class="bsq1">${esc(S.q)}</span><b>Both cases in full ›</b></button></div></div></article>`}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-flean]');if(!b)return;e.stopPropagation();e.preventDefault();const c=b.closest('[data-id]'),p=c&&byId(c.dataset.id);if(!p)return;
 const k=b.dataset.flean;if(lean[p.id]==k)delete lean[p.id];else lean[p.id]=k;ls.set('dr_lean',lean);buzz(6);const l=lean[p.id];
 b.parentNode.querySelectorAll('[data-flean]').forEach(x=>{const on=x.dataset.flean==l;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)})},true);
/* Wait, what?: tap for why */
dev.addEventListener('click',e=>{const w=e.target.closest('.wowc');if(!w||e.target.closest('a,button,summary,details'))return;e.stopPropagation();e.preventDefault();w.setAttribute('aria-expanded',w.classList.toggle('open'));buzz(6)},true);
/* R10: one card design everywhere (For you, Explore, Shelves, History, You) */
{const _p=post;post=function(p,i){const h=_p(p,i);if(!p)return h;const a=h.indexOf('<article class="post'),b=h.lastIndexOf('</article>');if(a<0||b<a)return h;
 return h.slice(0,a)+mkCard(p)+(state.f=='all'&&FF=='all'?mkSides(p):'')+h.slice(b+10)}}
/* the top of For you: one row with the briefing, the date and how many new cards today */
function mkToday(){const on=typeof LX!='undefined'&&LX.a&&!LX.a.paused,j=typeof LX!='undefined'&&LX.j;
 const cnt=`${TODAY_META.newTotal} new today${TODAY_META.rev?` · ${TODAY_META.rev} review`:''}`;
 return `<section class="lcard mkt${on?' on':''}" data-id="cover" role="button" tabindex="0" aria-label="Open today’s briefing"><button class="lplay" aria-label="${on?'Pause':'Play'} today’s briefing">${aic(on?'pause':'play')}</button><div class="lmeta"><b>${(()=>{const L=String(longDay(state.data.date)),i=L.indexOf(" ");return i>0?`<span class="lwk">${esc(L.slice(0,i))}</span> <span class="ldt">${esc(L.slice(i+1))}</span>`:esc(L)})()}</b><span>${cnt}${j?` · ${Math.max(1,Math.round(j.dur/60))} min briefing`:''}</span></div></section>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!r)return r;
 if(state.f==='all'&&Array.isArray(r.list))quoteApart(r.list);
 assignFeedLooks(r.list||[]);
 if(state.f!='all'||FF!='all'||typeof r.head!='string')return r;
 const newCards=(r.list||[]).filter(p=>!CY.has(p.id)).length,revN=(r.list||[]).filter(p=>CY.has(p.id)).length;
 TODAY_META.newCards=newCards;TODAY_META.wow=typeof TODAY_WOW!='undefined'&&TODAY_WOW&&!HBX.has(TODAY_WOW.id)&&newCards>0?1:0;TODAY_META.meme=typeof TODAY_MEME!='undefined'&&TODAY_MEME&&!HBX.has(TODAY_MEME.id)&&newCards>0?1:0;
 TODAY_META.newTotal=newCards+TODAY_META.wow+TODAY_META.meme;TODAY_META.rev=revN;
 r.head=r.head.replace(/<section class="brief"[\s\S]*?<\/section>/,'').replace(/<section class="vkeep[\s\S]*?<\/section>/,'');
 r.head=/<section class="lcard/.test(r.head)?r.head.replace(/<section class="lcard[\s\S]*?<\/section>/,()=>mkToday()):r.head.replace(/(<div class="ffc"[\s\S]*?<\/div>)/,m=>m+mkToday());
 return r}}
{const _r=render;render=function(){const x=_r.apply(this,arguments);document.documentElement.classList.toggle('fy',state.f=='all');return x}}
/* R7: after a card leaves in place, avoid two adjacent cards sharing data-look */
function mkTwins(){const cards=[...fin.querySelectorAll(':scope > article.post.mkc')];let prev='';
 for(let i=0;i<cards.length;i++){const el=cards[i],p=byId(el.dataset.id);if(!p)continue;
  let lk=el.dataset.look||mkPickLook(p);
  if(lk===prev&&!(lk==='quote'&&mkQt(p))){const sup=mkLooksOf(p),nx=cards[i+1]&&cards[i+1].dataset.look,alt=sup.find(x=>x!==prev&&x!==nx)||sup.find(x=>x!==prev);
   if(alt&&alt!==lk){lk=alt;MK.look[p.id]=lk;el.dataset.look=lk;el.classList.toggle('bigc',lk==='num');
    const pb=el.querySelector('.pb');if(pb){const t=document.createElement('div');t.innerHTML=mkCard(p);const npb=t.querySelector('.pb');if(npb){pb.replaceWith(npb);fillArt(el)}}}}
  prev=lk}}
{const _d=dropCard;dropCard=function(p){_d.apply(this,arguments);if(state.f=='all')setTimeout(mkTwins,RM.matches?0:520)}}
