
/* ---------- a post in the timeline ---------- */
/* the newest day on hand can be older than today (the morning file is late or missing): then say which day it is */
const stale=()=>!!state.data.date&&state.data.date<today();
const longDay=s=>{const d=new Date(s+'T12:00:00');return isNaN(d)?s:d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})};
const shortWk=s=>{const d=new Date(s+'T12:00:00');return isNaN(d)?s:d.toLocaleDateString('en-GB',{weekday:'long'})};
const whenOf=p=>CY.has(p.id)?'From '+cyDay(p.d):p._k=='poems'?'Sit with this':p._tl?'Timeless':p.d&&p.d!==state.data.date?dayName(p.d):p.when?String(p.when).split(',')[0]:stale()?dayName(state.data.date):'Today';
function partsOf(p){const dt=p.dt||{};return 1+(dt.d?1:0)+(dt.e?1:0)+(dt.m?1:0)+(dt.n?1:0)+(dt.w||p.why||p.take?1:0)+(p._k=='lessons'||LINKS(p).length?1:0)+(p.sides?1:0)+(p.arc?1:0)}
function post(p,i){if(typeof mkCard=='function')return '<article class="post"></article>';const t=TOP[p._k]||TOP.news,nL=LINKS(p).length;
 const tag=p._rev?'Review':p._k=='lessons'?subjOf(p):(p.sh||'');
 let body;
 if(p._k=='poems')body=`<div class="pq">${(p.lines||[]).map(esc).join('<br>')}<cite>${esc(String(p.by||'').split(',')[0])}</cite></div>`;
 else if(p._k=='lessons')body=`${p.hook?`<p class="hook">${esc(p.hook)}</p>`:''}<h3 class="pt">${kin(p,p.t)}</h3>${wkLine(p)}${verseB(p,0)}${askB(p)}`;
 else body=`<h3 class="pt">${kin(p,p.t)}</h3><p class="pl">${hl(sents(bOf(p))[0]||'')}</p>`;
 const fig=`<div class="mdh${p.hero?' hero':''}" data-a="1"></div>`,fts=p._k=='news'||p._k=='markets'||p._k=='world'?(p.sb&&p.sb.length?sbB(p):tiles(p.facts)):'';
 const ln=nL?LINKS(p)[0]:null,conn=nL?`<div class="conn">${ic('link')}<span>Connects to <b>${esc(byKey[ln.to].sh||byKey[ln.to].t)}</b>${nL>1?` and ${nL-1} more`:''}</span></div>`:'';
 const sn=state.f=='archive'&&seen[p.id]?`<span class="sn">${ic('chk')}Watched</span>`:'';
 return `<article class="post ${areaOf(p)}${nL?' thr':''}" data-id="${esc(p.id)}" style="${vars(t)};${fontVars(p)}" tabindex="0"><div class="av">${ic(t.ic)}</div><div class="pb">
 <div class="ph1"><b>${esc(t.n)}</b><span class="hd">@${t.h}</span><span>·</span><span class="wh">${esc(whenOf(p))}</span>${tag?`<span>·</span><span class="tg">${esc(tag)}</span>`:''}${stTag(p)}${sn}<button class="pmo" aria-label="More options" aria-haspopup="dialog">${ic('dots')}</button></div>
 ${fuTag(p)}${arcTag(p)}${body}${fig}${fts}${sidesRow(p)}${wanRow(p)}${deepBtn(p)}${fwdTag(p)}${noteLine(p)}${state.f=="you"&&state.yt=="hl"?hlLine(p):""}
 <div class="acts"><button class="act dd" aria-label="Open the full story">${ic('book')}<span>${partsOf(p)} parts</span></button>${p.tp=='poem'?'':p.q?`<button class="act qz" aria-label="Think it through, then see the answer">${ic('eye')}<span>Show me</span></button>`:p.dt&&p.dt.n?`<button class="act nb" aria-label="See the numbers">${ic('chart')}<span>Numbers</span></button>`:''}<button class="act rd${rd[p.id]?' on':''}" aria-label="${rd[p.id]?'Mark as unread':'Mark as read'}" aria-pressed="${!!rd[p.id]}">${ic('chk')}</button><button class="act lv${liked[p.id]?' on':''}" aria-label="${liked[p.id]?'Unlike':'Like'}" aria-pressed="${!!liked[p.id]}">${ic('heartf')}</button><button class="act sv${saved[p.id]?' on':''}" aria-label="${saved[p.id]?'Remove from Saved':'Save'}" aria-pressed="${!!saved[p.id]}">${ic('mark')}</button><button class="act sh" aria-label="Share">${ic('share')}</button></div></div></article>`}
function briefCard(N){
 return `<section class="brief" data-id="cover" style="${vars(TOP.news)}">${stale()?`<small>Latest edition · ${esc(longDay(state.data.date))}</small><h3>${N.length?`Here’s ${esc(shortWk(state.data.date))}’s world.`:'You’re all caught up.'}</h3><p class="bold">Today’s edition (${esc(longDay(today()))}) isn’t out yet, so you’re reading ${esc(shortWk(state.data.date))}’s stories.</p>`:`<small>${esc(longDay(state.data.date))}</small><h3>${N.length?'Here’s your world today.':'You’re all caught up.'}</h3>`}${N.length?`<ol>${N.slice(0,3).map((p,i)=>`<li data-id="${esc(p.id)}"><b>0${i+1}</b><span>${esc(p.t)}</span></li>`).join('')}</ol>`:''}</section>`}
/* the counters live on the You page, not on the cover of For you */
function youStats(all){return ''}
const divider=(h,s)=>`<div class="divd"><b>${esc(h)}</b>${s?`<span>${esc(s)}</span>`:''}</div>`;
/* a Wisdom card credits its work: the title, the author and, when known, the year */
const wkLine=p=>p.tp=='wis'&&p.wk?`<p class="wkc">${ic('book')}<span><i>${esc(p.wk.w)}</i> · ${esc(p.wk.a)}${p.wk.y?`, ${esc(String(p.wk.y).replace(/^-(\d+)/,'$1 BCE'))}`:''}</span></p>`:'';
const empty=(h,s)=>`<div class="empty"><b>${esc(h)}</b><span>${esc(s)}</span></div>`;
