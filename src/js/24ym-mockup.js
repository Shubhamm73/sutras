/* ---------- For you, card by card as the mockup drew it (his ask, 19 Dec: "at least deliver what you promised") ----------
   mockup-flow/ is the bar. On For you a card leads with the interesting part, never a long headline (that is in the
   story): a news card with its first sentence and its picture; one news card in three with its first figure, big; a
   lesson or a timeless question as a question with Show me; a verse in its own panel with the meaning and words you
   can tap; a poem as lines; a Wisdom quote as a quote; the markets close as a small board of the day's moves. Under
   each: the series line, a For you line, up to three Wander chips, then Read, Like, Save, Share and More. A story's
   Both sides question becomes its own card after it, with both cases and where you lean. The top is one row: play
   the briefing, the date, how many new cards today. DATA-SPEC 3.4, QUALITY-RULES 10. */
Object.assign(X,{arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'});
const MK={hk:new Set()};
const mkLead=p=>hl(sents(bOf(p))[0]||'');
const mkTone=v=>/^\s*\+/.test(v)?'up':/^\s*[−-]/.test(v)?'dn':'';
function mkName(p){const t=TOP[p._k]||TOP.news;return p._k=='lessons'||p._tl?subjOf(p):t.n}
function mkMeta(p){const isL=p._k=='lessons'||p._tl,story=!isL||(!p.ask&&!(p.q&&p.q.q)&&p.tp!='wis'&&p.tp!='veda'),k=story&&p._k!='poems'?(p.sh||''):'';
 return `<div class="ph1 mkm"><b>${esc(mkName(p))}</b><span>·</span><span class="wh">${esc(whenOf(p))}</span>${k?`<span>·</span><span class="tg">${esc(k)}</span>`:''}${stTag(p)}${state.f==='all'&&XSET.has(p.id)?'<span>·</span><span class="xs">Outside your usual</span>':''}</div>`}
function mkVerse(p){const v=p.vr,sk=p.sk||[],G=vGloss((v.dv||[]).map(esc),sk);
 const hint=G.n?' · tap an underlined word':G.left.length?' · tap a word below':'';
 return `<div class="mkvr" lang="sa"><div class="dv">${G.lines.join('<br>')}</div>${v.en?`<p class="mken" lang="en">${esc(v.en)}</p>`:''}${vChips(G.left)}<p class="mksrc" lang="en">${esc(v.src||'')}${hint}</p></div>`}
function mkAsk(p){const Q=p.ask&&p.ask.q?{q:p.ask.q,a:p.ask.a}:p.q&&p.q.q?{q:p.q.q,a:[(p.q.o||[])[p.q.a],p.q.w].filter(Boolean).join('. ')}:null;if(!Q)return '';
 const nm=p.idea?p.idea[0].toUpperCase()+p.idea.slice(1):(p.sh||'');
 return `<div class="qcard mkq"><p class="aq">${esc(Q.q)}</p><button class="showme" type="button">${ic('eye')}<span>Show me</span></button><div class="aa" hidden>${nm?`<b class="nm">${esc(nm)}</b>`:''}<p>${esc(String(Q.a||'').replace(/\.\.$/,'.'))}</p><button type="button" class="mkgo" data-hopen="${esc(p.id)}">Go deeper ›</button></div></div>`}
/* a Wisdom card's real quote: san() keeps qt as {q, by} */
const mkQt=p=>p.tp=='wis'&&p.qt&&typeof p.qt.q=='string'&&!!p.qt.q.trim();
function mkBody(p){const fig=`<div class="mdh${p.hero?' hero':''}" data-a="1"></div>`;
 if(p._k=='poems')return `<div class="mkpoem">${(p.lines||[]).map(esc).join('<br>')}</div><p class="mkby">${esc(String(p.by||'').split(',')[0])}</p>`;
 if(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length)return mkVerse(p);
 if(mkQt(p))return `<blockquote class="mkqt"><p>${esc(p.qt.q)}</p><cite>${esc([p.qt.by||(p.wk&&p.wk.a),p.wk&&p.wk.w].filter(Boolean).join(', '))}</cite></blockquote>`;
 if(p._k=='lessons'||p._tl){const a=MK.hk.has(p.id)?'':mkAsk(p);return a||`<p class="pl mkh">${hl(p.hook||sents(bOf(p))[0]||'')}</p>`}
 if(p._k=='markets'&&p.art&&(p.art.tick||[]).length)return `<p class="pl">${mkLead(p)}</p><div class="mktick">${p.art.tick.slice(0,4).map(([n,v])=>`<div><small>${esc(n)}</small><b class="${mkTone(v)}">${esc(v)}</b></div>`).join('')}</div>`;
 if(HM.big.has(p.id)&&(p.facts||[])[0])return `<div class="bign"><b>${esc(p.facts[0][1])}</b><span>${esc(p.big||p.facts[0][0])}</span></div><p class="pl mkh">${hl(p.hook||sents(bOf(p))[0]||'')}</p>`;
 return `<p class="pl">${mkLead(p)}</p>${fig}`}
function mkWander(p){const I=wItems(p).slice(0,3);if(!I.length)return '';
 return `<div class="wan" role="group" aria-label="Wander from here"><span class="wlb">${ic('wander')}<span>Wander</span></span>${I.map(n=>`<button class="wch" data-wk="${esc(n.k)}" style="${vars(wTop(n))}"><span>${esc(wLabel(n))}</span></button>`).join('')}</div>`}
const mkActs=p=>`<div class="acts mka"><button class="act rd mkr${rd[p.id]?' on':''}" aria-label="${rd[p.id]?'Mark as unread':'Mark as read'}" aria-pressed="${!!rd[p.id]}">${ic('chk')}<span>${rd[p.id]?'Read':'Mark as read'}</span></button><button class="act lv${liked[p.id]?' on':''}" aria-label="${liked[p.id]?'Unlike':'Like'}" aria-pressed="${!!liked[p.id]}">${ic('heartf')}</button><button class="act sv${saved[p.id]?' on':''}" aria-label="${saved[p.id]?'Remove from Saved':'Save'}" aria-pressed="${!!saved[p.id]}">${ic('mark')}</button><button class="act sh" aria-label="Share">${ic('share')}</button><button class="pmo" aria-label="More options" aria-haspopup="dialog">${ic('dots')}</button></div>`;
function mkCard(p){const t=TOP[p._k]||TOP.news,m=mineOf(p);
 return `<article class="post mkc ${areaOf(p)}${LINKS(p).length?' thr':''}${HM.big.has(p.id)?' bigc':''}" data-id="${esc(p.id)}" style="${vars(t)};${fontVars(p)}" tabindex="0"><div class="av">${ic(t.ic)}</div><div class="pb">
 ${mkMeta(p)}${fuTag(p)}${arcTag(p)}${mkBody(p)}${m?`<p class="mine"><b>For you · ${esc(LIFEN[m[0]])}</b> ${hl(m[1])}</p>`:''}${mkWander(p)}${mkActs(p)}</div></article>`}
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
/* the cards on For you (every chip): the card above is swapped for the mockup's, the blocks around it stay */
{const _p=post;post=function(p,i){const h=_p(p,i);if(!p||state.f!='all')return h;const a=h.indexOf('<article class="post'),b=h.lastIndexOf('</article>');if(a<0||b<a)return h;
 return h.slice(0,a)+mkCard(p)+(FF=='all'?mkSides(p):'')+h.slice(b+10)}}
/* the top of For you: one row with the briefing, the date and how many new cards today (no cover list, no verse box) */
function mkToday(){const on=typeof LX!='undefined'&&LX.a&&!LX.a.paused,j=typeof LX!='undefined'&&LX.j;
 const cnt=`${TODAY_META.newTotal} new today${TODAY_META.rev?` · ${TODAY_META.rev} review`:''}`;
 return `<section class="lcard mkt${on?' on':''}" data-id="cover" role="button" tabindex="0" aria-label="Open today’s briefing"><button class="lplay" aria-label="${on?'Pause':'Play'} today’s briefing">${aic(on?'pause':'play')}</button><div class="lmeta"><b>${esc(longDay(state.data.date))}</b><span>${cnt}${j?` · ${Math.max(1,Math.round(j.dur/60))} min briefing`:''}</span></div></section>`}
/* never two cards of the same kind in a row (the mockup's rule): a lesson right after a question leads with its hook */
const mkKind=p=>p._k=='poems'?'poem':p.tp=='veda'&&p.vr?'verse':mkQt(p)?'quote':(p._k=='lessons'||p._tl)&&(p.ask||p.q&&p.q.q)?'q':p._k=='markets'&&p.art&&(p.art.tick||[]).length?'board':HM.big.has(p.id)?'num':'s';
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(state.f!='all'||!r)return r;
 MK.hk.clear();let last='';for(const p of r.list||[]){const k=mkKind(p);if(k==last&&k=='q'){MK.hk.add(p.id);last='s'}else last=k}
 if(FF!='all'||typeof r.head!='string')return r;
 const newCards=(r.list||[]).filter(p=>!CY.has(p.id)).length,revN=(r.list||[]).filter(p=>CY.has(p.id)).length;
 TODAY_META.newCards=newCards;TODAY_META.wow=typeof TODAY_WOW!='undefined'&&TODAY_WOW&&!HBX.has(TODAY_WOW.id)&&newCards>0?1:0;TODAY_META.meme=typeof TODAY_MEME!='undefined'&&TODAY_MEME&&!HBX.has(TODAY_MEME.id)&&newCards>0?1:0;
 TODAY_META.newTotal=newCards+TODAY_META.wow+TODAY_META.meme;TODAY_META.rev=revN;
 r.head=r.head.replace(/<section class="brief"[\s\S]*?<\/section>/,'').replace(/<section class="vkeep[\s\S]*?<\/section>/,'');
 r.head=/<section class="lcard/.test(r.head)?r.head.replace(/<section class="lcard[\s\S]*?<\/section>/,()=>mkToday()):r.head.replace(/(<div class="ffc"[\s\S]*?<\/div>)/,m=>m+mkToday());
 return r}}
{const _r=render;render=function(){const x=_r.apply(this,arguments);document.documentElement.classList.toggle('fy',state.f=='all');return x}}
/* a card read or hidden on For you leaves in place, so two question cards can meet; the lower one then leads with its hook, as compose does */
function mkTwins(){for(const a of fin.querySelectorAll(':scope > article.post.mkc')){const q=a.querySelector('.qcard.mkq'),b=a.previousElementSibling;
 if(!q||!b||!b.matches('article.post.mkc')||!b.querySelector('.qcard.mkq'))continue;const p=byId(a.dataset.id);if(!p)continue;
 MK.hk.add(p.id);q.outerHTML=`<p class="pl mkh">${hl(p.hook||sents(bOf(p))[0]||'')}</p>`}}
{const _d=dropCard;dropCard=function(p){_d.apply(this,arguments);if(state.f=='all')setTimeout(mkTwins,RM.matches?0:520)}}
