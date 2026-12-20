/* ---------- Signal over spin, and the Expert layer on every kind of post (Shubham, 19 Dec, his second list) ----------
   On a story's page, at Standard and Expert: where the facts stand (tv: verified, contested, the open question), the
   document's own words (pq: one exact sentence, what it means, a link to the document), the long view of a number
   (zo: low, middle, today, record, with its source), and on a follow-up, what actually happened since (out).
   Guess first (gs) hides a big number until the reader picks one of three. A steps picture can be walked one step at a
   time. Wait, what? and Memes show their expert part (xp) under Expert, open at once when the reader's level is Expert.
   DATA-SPEC 3.12 and 3.14 to 3.18. */
const sigSrc=s=>s&&okU(s[1])?`<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`:'';
function tvB(p){const t=p.tv;if(!t||!t.v)return '';const r=(k,l,i,v)=>v?`<div class="tvr ${k}"><b>${ic(i)}<span>${l}</span></b><p>${hl(v)}</p></div>`:'';
 return `<section class="tvb" aria-label="Where the facts stand"><h5>Where the facts stand</h5>${r('tvv','Verified','shield',t.v)}${r('tvc','Contested','scale',t.c)}${r('tvq','Open question','quest',t.q)}${t.s?`<p class="sigs">Record: ${sigSrc(t.s)}</p>`:''}</section>`}
function pqB(p){const q=p.pq;if(!q||!q.q)return '';
 return `<section class="pqb" aria-label="What the document says"><h5>What the document says</h5><blockquote>“${esc(q.q)}”</blockquote>${q.m?`<p>${hl(q.m)}</p>`:''}<p class="sigs">${sigSrc(q.s)}</p></section>`}
function zoB(p){const z=p.zo;if(!z)return '';const n=v=>{const m=/[-−]?\d[\d,]*(?:\.\d+)?/.exec(String(v||''));return m?+m[0].replace(/,/g,'').replace('−','-'):null};
 const lo=n(z.lo[1]),hi=n(z.hi[1]),now=n(z.now[1]),md=z.md?n(z.md[1]):null;if(lo==null||hi==null||now==null||hi<=lo)return '';
 const at=v=>Math.max(0,Math.min(100,(v-lo)/(hi-lo)*100)).toFixed(1);
 return `<section class="zob" aria-label="The long view: ${esc(z.l)}"><h5>The long view</h5><p class="zol">${esc(z.l)}</p><div class="zot"><i class="zon" style="left:${at(now)}%"></i>${md!=null?`<i class="zom" style="left:${at(md)}%"></i>`:''}</div>
 <div class="zox"><span><small>${esc(z.lo[0])}</small><b>${esc(z.lo[1])}</b></span>${z.md?`<span class="m"><small>${esc(z.md[0])}</small><b>${esc(z.md[1])}</b></span>`:''}<span class="n"><small>${esc(z.now[0])}</small><b>${esc(z.now[1])}</b></span><span class="h"><small>${esc(z.hi[0])}</small><b>${esc(z.hi[1])}</b></span></div><p class="sigs">Source: ${sigSrc(z.s)}</p></section>`}
function outB(p){const o=p.out;if(!o||!o.r)return '';let d=o.since;try{d=new Date(o.since+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}catch(e){}
 return `<section class="outb" aria-label="What actually happened"><h5>Watched since ${esc(d)}</h5>${o.w?`<p class="outw">${hl(o.w)}</p>`:''}<p class="outr"><b>What actually happened</b> ${hl(o.r)}</p>${o.s?`<p class="sigs">${sigSrc(o.s)}</p>`:''}</section>`}
{const _l=lvxB;lvxB=function(p){const l=lvOf(p),h=_l(p);if(l=='s')return h;return outB(p)+tvB(p)+pqB(p)+zoB(p)+h}}
/* a story without rl still shows them, under its text */
{const _pg=page;page=function(p){const h=_pg(p);if(!p||p.rl||!(p.tv||p.pq||p.zo||p.out))return h;return h.replace(/(<p class="lvt">[\s\S]*?<\/p>)/,m=>m+outB(p)+tvB(p)+pqB(p)+zoB(p))}}

/* Guess first on a big-number card: three options, then the number */
const GSK=new Set(ls.get('dr_gs',[]));
{const _b=mkBody;mkBody=function(p,lk){const h=_b(p,lk);if(!p||!p.gs||GSK.has(p.id)||!h.includes('<div class="bign">'))return h;
 return h.replace(/<div class="bign"><b>([\s\S]*?)<\/b>/,(m,v)=>`<div class="bign gsw" data-gs="${esc(p.id)}"><b class="gsh" aria-label="Hidden until you guess">?</b><div class="gso" role="group" aria-label="Guess first"><small>Guess first</small>${p.gs.o.map((o,i)=>`<button type="button" data-gsi="${i}">${esc(o)}</button>`).join('')}</div><b class="gsv" hidden>${v}</b>`)}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-gsi]');if(!b)return;e.stopPropagation();e.preventDefault();const w=b.closest('[data-gs]'),p=w&&byId(w.dataset.gs);if(!p||!p.gs)return;
 const i=+b.dataset.gsi,ok=i===p.gs.a;GSK.add(p.id);ls.set('dr_gs',[...GSK].slice(-400));buzz(6);
 w.querySelectorAll('[data-gsi]').forEach(x=>{const k=+x.dataset.gsi;x.disabled=true;x.classList.toggle('ok',k===p.gs.a);x.classList.toggle('no',k===i&&!ok)});
 w.querySelector('.gsh').remove();const v=w.querySelector('.gsv');v.hidden=false;w.classList.add('gsd');w.querySelector('.gso small').textContent=ok?'You had it':'The answer'},true);

/* R6: duplicate step walker folded out — steps show once inside the diagram or N9 4-frame explainer */

/* Guess first on a Wait, what? fact: the pick shows right or wrong, then the fact */
dev.addEventListener('click',e=>{const b=e.target.closest('[data-wgi]');if(!b)return;e.stopPropagation();e.preventDefault();const c=b.closest('.wowc'),w=c&&wowAll().find(x=>x.id===c.dataset.wid);if(!w||!w.gs)return;
 const i=+b.dataset.wgi;GSK.add(w.id);ls.set('dr_gs',[...GSK].slice(-400));buzz(6);
 c.querySelectorAll('[data-wgi]').forEach(x=>{const k=+x.dataset.wgi;x.disabled=true;x.classList.toggle('ok',k===w.gs.a);x.classList.toggle('no',k===i&&i!==w.gs.a)});
 const t=c.querySelector('.wtx');if(t){t.classList.remove('gsbl');t.classList.add('gsv')}},true);
