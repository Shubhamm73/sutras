
/* ---------- laptop: the right column ---------- */
function miniMap(M){const n=M.N.length,W=300,H=170,cx=150,cy=85,pos={};M.N.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;pos[p.key]=[cx+Math.cos(a)*118,cy+Math.sin(a)*62]});
 const e=M.E.map(x=>{const A=pos[x.a],B=pos[x.b];return A&&B?`<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}Q${cx} ${cy} ${B[0].toFixed(1)} ${B[1].toFixed(1)}"/>`:''}).join('');
 const nd=M.N.map(p=>{const [x,y]=pos[p.key],h=p.key===M.hub;return `<circle class="${h?'hb':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${h?9:6}"/>${h?`<text x="${x.toFixed(1)}" y="${(y+(y<cy?-14:22)).toFixed(1)}" text-anchor="middle">${esc(String(p.sh||p.t).slice(0,22))}</text>`:''}`}).join('');
 return `<svg class="mm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Small map of ${n} linked stories, ${M.E.length} links">${e}${nd}</svg>`}
function rail(){if(dev.dataset.v!=='lp')return;const {mk,news,learn}=lists(),Ls=learn.find(p=>p.tp!='poem'&&fresh(p))||learn.find(p=>p.tp!='poem'),Nw=news.find(p=>p.dt&&p.dt.w&&p.dt.w.pts);
 const mkR=mk.filter(p=>(p.facts||[]).some(f=>f&&f[1]));
 /* Markets now shows only when a card has a figure to list (closing levels live in the snapshot card, one fact in one place), so the box is never drawn empty */
 $('.rbox').innerHTML=`${mkR.length?`<div class="box" style="${vars(TOP.markets)}"><h5>Markets now</h5>${mkR.slice(0,6).map(p=>{const f=(p.facts||[]).find(f=>f&&f[1]),q=pnum(f[1]);return `<div class="mk" data-id="${esc(p.id)}"><span>${esc(p.sh||p.t)}<small>${esc(f[0]||'')}</small></span><b class="${q&&q.s?(q.s>0?'up':'dn'):''}">${esc(f[1])}</b></div>`}).join('')}</div>`:''}
 ${Ls?`<div class="box" style="${vars(TOP.lessons)}"><h5>${stale()?'Latest lesson':'Today’s lesson'}</h5><div class="lsn" data-id="${esc(Ls.id)}"><span class="lb">${ic(pico(Ls.t))}</span><div><small>${esc(subjOf(Ls))}</small><b style="${fontVars(Ls)}">${esc(Ls.t)}</b>${Ls.hook?`<p>${esc(Ls.hook)}</p>`:''}</div></div>${Ls.q?`<button class="qgo act qz" data-id="${esc(Ls.id)}">${ic('eye')}Guess first</button>`:''}</div>`:''}
 ${state.f=='news'&&SMAP?`<div class="box" style="${vars(TOP.news)}"><h5>Story map</h5>${miniMap(SMAP)}<span class="mmgo">See how they connect</span></div>`:''}
 ${Nw?`<div class="box" style="${vars(TOP.news)}"><h5>On the radar</h5>${Nw.dt.w.pts.slice(0,3).map(x=>`<div class="mk rd" data-id="${esc(Nw.id)}"><b>${ic(pico(x))}</b><span>${esc(x)}</span></div>`).join('')}</div>`:''}`;
 }
(()=>{const inp=$('.srch input'),res=$('.sres');let t;inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{const q=inp.value.trim().toLowerCase();if(q.length<2){res.hidden=true;return}
 const hits=[...KN.values()].filter(p=>((p.t||'')+' '+(p.sh||'')+' '+(p.b||'')+' '+(p.lines||[]).join(' ')).toLowerCase().includes(q)).slice(0,8);
 res.innerHTML=hits.length?hits.map(p=>{prep(p);const tq=TOP[p._k]||TOP.news;return `<button class="lk" data-id="${esc(p.id)}" style="${vars(tq)}"><div class="av">${ic(tq.ic)}</div><span><small>${esc(tq.n)} · ${esc(p.d?dayName(p.d):'Starter')}</small><b>${esc(p.t)}</b></span></button>`}).join(''):'<p class="nores">No posts match that yet.</p>';res.hidden=false},160)});
 inp.addEventListener('keydown',e=>{if(e.key=='Escape'){inp.value='';res.hidden=true}})})();
