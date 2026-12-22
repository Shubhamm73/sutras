
/* ---------- a post's full page: each part has its own picture ---------- */
function page(p){const t=TOP[p._k]||TOP.news,dt=p.dt||{},isL=p._k=='lessons',isP=p._k=='poems',isW=p.tp=='wis',S=[];
 /* a lesson from 17 Dec: how it works, a real example, the worked numbers, where it goes wrong, how to use it in life */
 const para=x=>x&&x.p?`<p>${hl(sents(x.p).join(' '))}</p>`:'';
 const hasFr=Array.isArray(p.frames)&&p.frames.length===4&&typeof framesHTML=='function';
 if(dt.d)S.push({l:dt.d.h||(isW?'The big idea':isL?'How it works':isP?'Behind the poem':'The background'),h:`<p>${hl(sents(dt.d.p).join(' '))}</p>${hasFr?framesHTML(p):(dt.d.pts||[]).length?`<ol class="tln">${dt.d.pts.map((x,i)=>`<li><em>${i+1}</em><span>${hl(x)}</span></li>`).join('')}</ol>`:''}`});
 else if(hasFr)S.push({l:'How it works in 4 frames',h:framesHTML(p)});
 if(dt.e)S.push({l:dt.e.h||(isW?'From the work':'A real example'),h:para(dt.e)});
 if(dt.n)S.push({l:dt.n.h||(isP?'Words to know':isL?'Worked example':'By the numbers'),h:tiles(dt.n.f,isP)+vsB(dt.n)+(dt.n.p?`<p class="sp">${hl(sents(dt.n.p).join(' '))}</p>`:'')});
 if(dt.m)S.push({l:dt.m.h||(isW?'Where it can mislead':'Watch out'),h:`<div class="wo">${para(dt.m)}</div>`});
 const W=(dt.w&&dt.w.pts)||[];
 if(W.length||p.why||(isP&&p.take))S.push({l:(dt.w&&dt.w.h)||(isP?'Sit with it':isW?'Bring it into your day':isL?(dt.e||dt.m?'In your life':'Where you’ll see it'):'What to watch'),h:(!isL&&!isP&&p.why?`<div class="why"><b class="wh">Why it matters</b>${hl(p.why)}</div>`:'')+(isP&&p.take?`<div class="why"><b class="wh">Take with you</b>${hl(p.take)}</div>`:'')+(W.length?`<ol class="tln">${W.map(x=>`<li><em>${ic(pico(x))}</em><span>${hl(x)}</span></li>`).join('')}</ol>`:'')});
 const L=LINKS(p);
 if(p.sides)S.push({l:'Both sides',h:sidesSec(p)});
 if(p.arc)S.push({l:'The series',h:arcSec(p)});
 if(p.ask)S.push({l:'Think first',h:askB(p,1)});
 /* question before answer (22 Dec, G8): a lesson's Guess first sits above its text (see top), so curiosity comes first */
 if(isL&&p.try)S.push({l:'Use it',h:`<div class="why"><b class="wh">Try it today</b>${hl(p.try)}</div>`});
 {const WO=wanSec(p);if(WO)S.push({l:'Wander on',h:WO})}
 const sn={},src=[...(p.s||[]),...((dt.s)||[])].filter(s=>s&&ok(s[1])&&!sn[s[1]]&&(sn[s[1]]=1)).slice(0,6);
 const fig=(()=>{try{return mainArt(hasFr&&p.v&&p.v.k==='steps'?{...p,v:{}}:p)}catch(e){return ''}})();
 const youH=p.you?`<div class="youb"><b class="wh">Why this matters to you</b><p>${hl(p.you)}</p></div>`:'';
 const top=isP?`<div class="pq">${(p.lines||[]).map(esc).join('<br>')}<cite>${esc(p.by||'')}</cite></div><h1>${kin(p,p.t)}</h1>${p.rl?`<p class="lvt">${hl(bOf(p))}</p>`:`<p class="lvt">${hl(p.b||'')}</p>`}${fig}${glB(p)}`
  :`${arcTag(p)}<h1>${kin(p,p.t)}${stTag(p)}</h1>${wkLine(p)}${isL&&p.q?`<div id="qz" class="qfirst">${guessHTML(p,{cls:'quiz qcard mkq'})}</div>`:''}<p class="lvt">${hl(bOf(p))}</p>${fig}${youH}${verseB(p,1)}${skB(p)}${termB(p)}${saidB(p)}${p.qt?`<blockquote class="pq pqx">${esc(p.qt.q)}${p.qt.by?`<cite>${esc(p.qt.by)}</cite>`:''}</blockquote>`:''}${p.sb&&p.sb.length?sbB(p):isL?'':tiles(p.facts)}${isW&&p.amp?`<div class="why amp"><b class="wh">What it strengthens</b>${hl(p.amp)}</div>`:''}${rememberB(p)}`;
 const tn=toneOf(p),lvc=p.rl?lvBar(p).replace('class="lvb"','class="lvb lvb-c"'):'';
 return `<div class="dhd"><button class="back" aria-label="Back">${ic('back')}</button><div class="dht"><b>${esc(t.n)}</b><small>${S.length+1} parts${p.sh?' · '+esc(p.sh):''}</small></div><span class="tone t-${tn}">${TNAME[tn]}</span></div>
 <div class="dbody ${areaOf(p)}">${wTrail()}<div class="dtop"><div class="ph1 ph1-lv"><b>${esc(t.n)}</b><span>·</span><span>${esc(whenOf(p))}</span>${lvc}</div>${top}${fuBanners(p)}
 <div class="acts dacts">${p.q?`<button class="act qz" aria-label="Guess first, then see the answer">${ic('eye')}<span>Guess first</span></button>`:''}${keepBtn(p)}<button class="act rd${rd[p.id]?' on':''}" aria-label="${rd[p.id]?'Mark as unread':'Mark as read'}" aria-pressed="${!!rd[p.id]}">${ic('chk')}<span>${rd[p.id]?'Read':'Mark read'}</span></button><button class="act lv${liked[p.id]?' on':''}" aria-label="${liked[p.id]?'Unlike':'Like'}" aria-pressed="${!!liked[p.id]}">${ic('heartf')}<span>${liked[p.id]?'Liked':'Like'}</span></button><button class="act sv${saved[p.id]?' on':''}" aria-label="${saved[p.id]?'Remove from Saved':'Save'}" aria-pressed="${!!saved[p.id]}">${ic('mark')}<span>${saved[p.id]?'Saved':'Save'}</span></button><button class="act nt${noteOf(p.id)?' on':''}" aria-label="Write a note">${aic('note')}<span>${noteOf(p.id)?'Edit note':'Note'}</span></button><button class="act sh" aria-label="Share">${ic('share')}<span>Share</span></button></div>${noteBox(p)}</div>
 ${S.length?`<nav class="prog">${S.map((s,i)=>`<button data-s="${i}">${esc(s.l)}</button>`).join('')}</nav>`:''}
 ${S.map((s,i)=>`<section class="dsec" data-s="${i}"><h4><i>${i+1}</i>${esc(s.l)}</h4>${s.h}</section>`).join('')}
 ${src.length?`<div class="srcs"><small>Sources</small>${src.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])} ↗</a>`).join('')}</div>`:''}
 <div class="dend">${ic('chk')}<span>That’s the whole story.</span></div></div>`}
