/* ---------- round 5: the pieces each fact can live in, and the area a card belongs to ---------- */
/* area: decides how key words, points, numbers and quotes are marked (one style per area, see 19-x-look.css) */
const areaOf=p=>{const k=p._k||'';if(k=='markets')return 'ar-mkt'+(p.mood=='down'?' dn':'');if(k=='poems')return 'ar-poem';
 if(k=='lessons')return p.tp=='veda'?'ar-veda':'ar-learn';if(k=='world')return 'ar-brief';
 if(p.tone=='grim'||p.mood=='bad')return 'ar-grim';if(p.mood=='good'||p.tone=='hopeful'||p.tone=='upbeat')return 'ar-good';return 'ar-brief'};
const ini=s=>String(s||'').split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'·';
const stTag=p=>p.st?`<span class="stg">${esc(p.st)}</span>`:'';
const saidB=p=>(p.said||[]).length?`<ul class="said">${p.said.map(x=>`<li><i class="av2">${esc(ini(x.by))}</i><span><span><b>${esc(x.by)}</b>${x.r?`<small>${esc(x.r)}</small>`:''}</span><em>${hl(x.w)}</em></span></li>`).join('')}</ul>`:'';
const sbB=p=>(p.sb||[]).length?`<div class="sbd">${p.sb.map(r=>`<div class="sbr ${r.r}"><span>${esc(r.l)}</span><b>${esc(r.v)}</b>${r.ex?`<small>vs ${esc(r.ex)} expected</small>`:''}<i>${r.r=='beat'?'Beat':r.r=='miss'?'Missed':'Met'}</i>${r.n?`<em>${esc(r.n)}</em>`:''}</div>`).join('')}</div>`:'';
const termB=p=>p.term?`<div class="term"><b>${esc(p.term.w)}</b><span>${esc(p.term.m)}</span></div>`:'';
const glB=p=>(p.gl||[]).length?`<div class="gl">${p.gl.map(x=>`<span><b>${esc(x[0])}</b>${esc(x[1])}</span>`).join('')}</div>`:'';
const vsB=n=>n&&(n.vs||[]).length==2?`<div class="vs">${n.vs.map(x=>`<div><small>${esc(x[0])}</small><b>${esc(x[1])}</b></div>`).join('<i>vs</i>')}</div>`:'';
const rememberB=p=>p.take?`<div class="why rem"><b class="wh">Remember</b>${hl(p.take)}</div>`:'';
/* Shastras and Vedas: the verse in Devanagari, its transliteration and meaning, cited; key terms with their meaning */
const verseB=(p,full)=>{const v=p.vr;if(!v||!(v.dv||[]).length)return '';
 return `<figure class="vr" lang="sa"><div class="dv">${v.dv.map(esc).join('<br>')}</div>${full&&(v.tr||[]).length?`<div class="tr" lang="sa-Latn">${v.tr.map(esc).join('<br>')}</div>`:''}${full&&v.en?`<p class="en">${esc(v.en)}</p>`:''}<figcaption><b>${esc(v.src||'')}</b>${full&&v.by?`<small>${esc(v.by)}</small>`:''}</figcaption></figure>`};
const skB=p=>(p.sk||[]).length?`<div class="sk"><small>Words to know</small>${p.sk.map(x=>`<span><b lang="sa">${esc(x[0])}</b><i>${esc(x[1])}</i><em>${esc(x[2])}</em></span>`).join('')}</div>`:'';
