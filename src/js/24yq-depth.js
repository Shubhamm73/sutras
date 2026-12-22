/* ---- Simple, Standard and Expert that truly differ, and "Read the full story" (Shubham, 19 Dec; DATA-SPEC 3.12) ----
   "From simple to standard to expert, the content and the data representation should expand ... The expert mode should
   actually feel like expert mode." On a story's page, under its text:
   - Simple: the gist (rl.s) and one line to carry; the story's parts stay below for anyone who wants them.
   - Standard: the text (b) and the story's parts, as before.
   - Expert: the expert text (rl.x) and the expert layer xp: how it works underneath, the numbers as a table, what came
     before, what is uncertain or argued, key terms and primary sources.
   And on every news, markets and world story, "Read the full story" opens the exact article it rests on (full). */
const okU=u=>typeof u=='string'&&/^https:\/\/[^\s"<>]+$/.test(u);
function xpB(p){const x=p.xp;if(!x)return '';const d=x.data||{},C=Array.isArray(d.cols)&&d.cols.length>=2?d.cols:null,rows=(d.rows||[]).filter(r=>Array.isArray(r)&&r.length==(C?C.length+1:2));
  const sec=(h,b)=>b?`<section class="xps"><h5>${h}</h5>${b}</section>`:'';
  const P=p._k=='poems'||p.tp=='poem',T=P?['How the poem works','The tradition it writes in','Other readings','Words and devices']:['How it works underneath','What came before','What is uncertain','Key terms'];
  return `<div class="xpl" aria-label="Expert layer"><div class="xpt">${ic('chart')}<span>Expert layer</span></div>`
   +sec(T[0],x.how?`<p>${hl(x.how)}</p>`:'')
   +sec('The numbers',rows.length?`<table class="xpd${C?' xpc':''}">${d.cap?`<caption>${esc(d.cap)}</caption>`:''}${C?`<thead><tr><td></td>${C.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>${d.s&&okU(d.s[1])?`<p class="xpsrc">Source: <a href="${esc(d.s[1])}" target="_blank" rel="noopener noreferrer">${esc(d.s[0])}</a></p>`:''}`:'')
   +sec(T[1],x.past?`<p>${hl(x.past)}</p>`:'')
   +sec(T[2],x.unk?`<p>${hl(x.unk)}</p>`:'')
   +sec(T[3],(x.terms||[]).length?`<dl class="xpk">${x.terms.map(t=>`<dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd>`).join('')}</dl>`:'')
   +sec('Primary sources',(x.src||[]).filter(s=>s&&okU(s[1])).length?`<ul class="xpr">${x.src.filter(s=>s&&okU(s[1])).map(s=>`<li><a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a></li>`).join('')}</ul>`:'')
   +`</div>`}
/* the expert layer as one find (his item 5, 22 Dec: "very weirdly lengthy ... almost same for a post ... No surprise or hook
   element ... out-of-context"; DATA-SPEC 3.12): it no longer sits between the story's opening and its picture. It comes at
   the story's end (xEndB, before the sources). At Standard: one part, the most telling for this kind of post and never the
   same kind as the last one shown, under a heading that says why it matters, with the rest behind "More from an expert".
   At Expert: that part leads and every other part follows, open. A grim story never leads with a table of its toll. */
const XK={unk:['What nobody knows yet','quest'],past:['How we got here','clock'],how:['What is really going on underneath','bulb'],data:['The number that matters','chart'],terms:['Words the experts use','book']};
function xKinds(p){const x=p.xp||{},P=p._k=='poems'||p.tp=='poem',grim=typeof toneOf=='function'&&toneOf(p)=='grim';
 const rows=x.data&&Array.isArray(x.data.rows)?x.data.rows.filter(r=>Array.isArray(r)&&r.length>=2):[];
 const has={unk:!!(x.unk&&x.unk.trim()),past:!!(x.past&&x.past.trim()),how:!!(x.how&&x.how.trim()),data:rows.length>0,terms:(x.terms||[]).length>0};
 const order=P?['how','past','unk','terms']:p._k=='markets'?['data','how','unk','past','terms']:['news','world'].includes(p._k)?['unk','how','past','data','terms']:['past','how','unk','data','terms'];
 /* on a grim story the table never leads: it goes last, under More from an expert (and the expert check finds it there) */
 const K=order.filter(k=>has[k]);return grim&&K.length>1&&K.includes('data')?[...K.filter(k=>k!=='data'),'data']:K}
let xLast=ls.get('dr_xlast','');const xPick=ls.get('dr_xk',{})||{};
function xLead(p){const K=xKinds(p);if(!K.length)return '';const id=p.key||p.id;if(xPick[id]&&K.includes(xPick[id]))return xPick[id];
 const k=K.find(k=>k!==xLast)||K[0];xPick[id]=k;xLast=k;try{const ks=Object.keys(xPick);if(ks.length>300)delete xPick[ks[0]];ls.set('dr_xk',xPick);ls.set('dr_xlast',k)}catch(e){}return k}
function xPart(p,k,lead){const x=p.xp||{},P=p._k=='poems'||p.tp=='poem',T=P?{how:'How the poem works',past:'The tradition it writes in',unk:'Other readings',terms:'Words and devices'}:{};
 const h=lead?(P&&T[k]?T[k]:XK[k][0]):(T[k]||{how:'How it works underneath',past:'What came before',unk:'What is uncertain',data:'The numbers',terms:'Key terms'}[k]);
 const d=x.data||{},C=Array.isArray(d.cols)&&d.cols.length>=2?d.cols:null,rows=(d.rows||[]).filter(r=>Array.isArray(r)&&r.length==(C?C.length+1:2));
 let b='';if(k=='how'||k=='past'||k=='unk')b=`<p>${hl(x[k])}</p>`;
 else if(k=='data')b=rows.length?`<table class="xpd${C?' xpc':''}">${d.cap?`<caption>${esc(d.cap)}</caption>`:''}${C?`<thead><tr><td></td>${C.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>${d.s&&okU(d.s[1])?`<p class="xpsrc">Source: <a href="${esc(d.s[1])}" target="_blank" rel="noopener noreferrer">${esc(d.s[0])}</a></p>`:''}`:'';
 else if(k=='terms')b=(x.terms||[]).length?`<dl class="xpk">${x.terms.map(t=>`<dt>${esc(t[0])}</dt><dd>${esc(t[1])}</dd>`).join('')}</dl>`:'';
 if(!b)return '';return lead?`<div class="xfind"><div class="xft">${ic(XK[k][1])}<span>${esc(h)}</span></div>${b}</div>`:`<section class="xps"><h5>${esc(h)}</h5>${b}</section>`}
function xEndB(p){if(!p||!p.xp||lvOf(p)=='s')return '';const lead=xLead(p);if(!lead)return '';const x=p.xp,l=lvOf(p);
 const rest=xKinds(p).filter(k=>k!==lead).map(k=>xPart(p,k,false)).join('');
 const src=(x.src||[]).filter(s=>s&&okU(s[1]));const srcH=src.length?`<section class="xps"><h5>Primary sources</h5><ul class="xpr">${src.map(s=>`<li><a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a></li>`).join('')}</ul></section>`:'';
 const more=rest+srcH;
 return `<div class="xend" aria-label="From an expert">${xPart(p,lead,true)}${more?`<details class="xmore"${l=='x'?' open':''}><summary>${l=='x'?'The rest of the expert layer':'More from an expert'}</summary>${more}</details>`:''}</div>`}
function lvxB(p){const l=lvOf(p);
  if(l=='x')return '';
  if(l=='s'){const t=p.take||p.why;return t?`<div class="why lvs"><b class="wh">In one line</b>${hl(t)}</div>`:''}
  return ''}
const fullB=p=>p.full&&okU(p.full[1])?`<a class="fullb" href="${esc(p.full[1])}" target="_blank" rel="noopener noreferrer">${ic('link')}<span>Read the full story</span><small>${esc(p.full[0])}</small></a>`:'';
{const _pg=page;page=function(p){const h=_pg(p);if(!p||!p.rl&&!p.full&&!p.xp)return h;
  let o=h.replace(/(<p class="lvt">[\s\S]*?<\/p>)/,m=>m+`<div class="lvx">${p.rl?lvxB(p):''}</div>${fullB(p)}`);
  const xe=`<div class="xendw">${xEndB(p)}</div>`;const i=o.lastIndexOf('<div class="srcs">'),j=o.lastIndexOf('<div class="dend">');const at=i>=0?i:j;
  return at>=0?o.slice(0,at)+xe+o.slice(at):o+xe}}
/* switching the level on a story's page redraws the extra layer too (24v-levels.js redraws the text) */
dp.addEventListener('click',e=>{const b=e.target.closest('.lvb button[data-lvl]');if(!b)return;const p=state.det;if(!p||!p.rl)return;
  requestAnimationFrame(()=>{const x=dp.querySelector('.lvx');if(x){x.innerHTML=lvxB(p);dp.classList.toggle("lvexp",lvOf(p)=="x")}const e=dp.querySelector('.xendw');if(e)e.innerHTML=xEndB(p)})},true);
