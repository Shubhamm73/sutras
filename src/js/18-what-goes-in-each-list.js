
/* ---------- what goes in each list ---------- */
const fresh=p=>!seen[p.id];
/* For you shows only unread posts, in an order shuffled once per app session (24r-read.js) */
const unread=p=>!rd[p.id];
let SHUF=0;function daySeed(){return hsh('day|'+((typeof state!='undefined'&&state.data&&state.data.date)||today()))}
function newShuffle(){SHUF=daySeed();try{sessionStorage.setItem('dr_shuf',String(SHUF))}catch(e){}}
const shuf=a=>{const sd=daySeed();return a.map(p=>[hsh(sd+'|'+(p.key||p.id)),p]).sort((x,y)=>x[0]-y[0]||String(x[1].id||'').localeCompare(String(y[1].id||''))).map(x=>x[1])};
/* a built-in lesson steps aside when a daily lesson teaches the same idea, so the Lessons list never shows it twice:
   the same named idea ("Anchoring: ..." or a whole title), or two or more of the same content words ("Loss aversion: why
   a fall hurts ..." and "Losses hurt about twice ..."). A built-in lesson that steps aside stays in the archive and search. */
const lhead=t=>{t=String(t||'').trim().toLowerCase();const i=t.indexOf(':');return (i>0?t.slice(0,i):t).trim()};
const LSTOP=new Set('a an and are as at be by can do does for from how in into is it its more most of on one or so than that the their them they this to two what when where who why will with you your yet not no up out over about just own own'.split(' '));
const lwords=t=>new Set(String(t||'').toLowerCase().replace(/[’']s\b/g,'').split(/[^a-z]+/).filter(w=>w.length>2&&!LSTOP.has(w)).map(w=>w.replace(/ing$/,'').replace(/(ss|x|ch|sh)es$/,'$1').replace(/([^s])s$/,'$1')).filter(w=>w.length>2));
const lsame=(a,b)=>{let n=0;for(const w of a)if(b.has(w)&&++n>1)return true;return false};
function lists(){const m=known();KN=m;const all=[...m.values()].map(prep);byKey={};
 const dl=all.filter(p=>p.q&&!/^l\d+$/.test(p.id)),dh=new Set(dl.map(p=>lhead(p.t)).filter(Boolean)),dw=dl.map(p=>lwords(p.t));
 const aside=p=>{if(!/^l\d+$/.test(p.id))return false;if(dh.has(lhead(p.t)))return true;const w=lwords(p.t);return dw.some(x=>lsame(w,x))};
 for(const p of [...all].reverse())if(p.key)byKey[p.key]=p;
 const td=dayPosts(state.data).map(p=>prep(m.get(p.id)||p));td.forEach(p=>{if(p.key)byKey[p.key]=p});
 try{assignLooks(td,(state.data.date||'')+'|'+(state.data.updated||''))}catch(e){}
 return {m,all,td,news:td.filter(p=>p.tp=='news'),mk:td.filter(p=>p.tp=='markets'),wd:td.filter(p=>p.tp=='world'),learn:all.filter(p=>(p.q||p.tp=='poem'||p._tl)&&!aside(p))}}
/* saved posts, the one saved most recently first (each save keeps its own time) */
const savedList=all=>marked(saved,all);
/* posts carried over from an earlier edition into today's For you (compose fills it); a day whose lessons and poems are
   all read is remembered on this device (dr_cdone) so the app stops fetching it at every open */
const CY=new Set(),CDONE=ls.get('dr_cdone',{});
const cyDay=d=>{const m=/^\d{4}-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[2])+' '+MON[+m[1]-1]:''};
function cdoneUpdate(){const t0=state.data.date||today();let ch=0;for(const [d,day] of Object.entries(state.days)){if(!day||d>=t0||CDONE[d])continue;
  const P=dayPosts(day).filter(p=>!p._tl&&!['news','markets','world'].includes(p.tp));if(P.length&&P.every(p=>rd[p.id])){CDONE[d]=1;ch=1}}if(ch)ls.set('dr_cdone',CDONE)}
/* the You page (top-bar person icon): one tab per list kept on this device. To add a section later, add a row here. */
const YOU_TABS=[['saved','Saved','mark',null],['liked','Liked','heartf',null]];
/* Settings sits in its own tab, drawn as a cog (24yg-fit.js adds it last), so the lists start right under the tabs */
YOU_TABS.push(['notes','Notes','pen',null]);
/* highlights: lines picked out of stories (24h-highlights.js paints and saves them) */
let hls=ls.get('dr_hl',{});const hlOf=id=>{const h=hls[id];return h&&Array.isArray(h._hl)?h._hl:[]};
YOU_TABS.push(['hl','Highlights','pen',['No highlights yet','Select a few words in any story, then tap Highlight.']]);
YOU_TABS[0][3]=['Nothing saved yet','Tap the bookmark on any post to keep it here.'];YOU_TABS[1][3]=['Nothing liked yet','Tap the heart on any post you enjoyed.'];YOU_TABS[2][3]=['No notes yet','Open any story and tap Note to keep a line for yourself.'];
const marked=(S,all)=>all.filter(p=>S[p.id]).map((p,i)=>[p,+(S[p.id]._at||S[p.id]._sv||0),i]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).map(x=>x[0]);
function youHead(all){if(!YOU_TABS.some(t=>t[0]==state.yt))state.yt='saved';const n={saved:marked(saved,all).length,liked:marked(liked,all).length,notes:marked(notes,all).length,hl:marked(hls,all).length};
 return `<section class="you"><div class="yh"><span class="yav">${ic('user')}</span><div><h3>You</h3><p>Kept on this device only. Nothing here is shared or synced.</p></div></div>${youStats(all)}<div class="ytabs" role="tablist">${YOU_TABS.map(([k,l,i])=>k=='set'?`<button role="tab" data-yt="set" aria-label="${l}" title="${l}" aria-selected="${state.yt===k}" class="ygear${state.yt===k?' on':''}">${ic(i)}</button>`:`<button role="tab" data-yt="${k}" aria-selected="${state.yt===k}" class="${state.yt===k?'on':''}">${l}${n[k]!=null?` <em>${n[k]}</em>`:''}</button>`).join('')}</div>${state.yt=='set'?`<div class="yset">${setRows()}${appRows()}</div>`:''}</section>`}
const order=a=>[...a.filter(fresh),...a.filter(p=>!fresh(p))];
function compose(){const Lx=lists(),{m,all,news,mk,wd,learn}=Lx,f=state.f;let head='',list=[],tail='',seenL=[];
 if(f=='news'){list=order(news);head=mapBlock(Lx.td)}else if(f=='markets')list=order(mk);else if(f=='world'){list=order(wd);if(!list.length){/* no new world story today (stories are never copied forward): show the last week's, newest first */
  const wk=new Date(Date.parse((state.data.date||today())+'T12:00:00')-7*864e5).toISOString().slice(0,10);
  list=all.filter(p=>p.tp=='world'&&p.d&&p.d<(state.data.date||'')&&p.d>=wk).sort((a,b)=>String(b.d).localeCompare(String(a.d))).slice(0,8);
  head=divider('No new world story today',list.length?'Earlier this week':'New world stories appear when something changes.')}}
 else if(f=='poems'){const P=learn.filter(p=>p.tp=='poem');list=[...rankLearn(P.filter(fresh)),...P.filter(p=>!fresh(p))]}
 else if(f=='lessons'){/* tabs: Lessons, Economics, Finance, Wisdom, Shastras and Vedas (LTABS in 14) */const lt=state.lt|0,P=learn.filter(p=>p.tp!='poem'&&ltOf(p.tp)===lt);list=[...rankLearn(P.filter(fresh)),...P.filter(p=>!fresh(p))]}
 else if(f=='explore'){head=exploreHead(Lx);list=wanderStarts(Lx)}
 else if(f=='saved'){list=savedList(all)}
 else if(f=='you'){head=youHead(all);list=state.yt=='set'?[]:state.yt=='liked'?marked(liked,all):state.yt=='notes'?marked(notes,all):state.yt=='hl'?marked(hls,all):savedList(all)}
 else if(f=='archive'){head=archHead(all);const k=state.lib;
  if(k=='saved')list=savedList(all);else if(k=='read')list=all.filter(p=>rd[p.id]).sort((a,b)=>rd[b.id]-rd[a.id]);else if(k=='watched')list=all.filter(p=>seen[p.id]).sort((a,b)=>String(seen[b.id]).localeCompare(String(seen[a.id])));
  else if(k=='starter')list=BASE.map(prep);else if(k=='week'){head+=digestCard(true);list=digestList()}else if(k){const d=k===state.data.date?state.data:state.days[k];list=d?dayPosts(d).map(p=>prep(m.get(p.id)||p)):[]}}
 else{const due=Object.entries(rev).filter(([id,r])=>r&&r.due<=today()&&m.has(id)).map(([id])=>({...m.get(id),_rev:1})).slice(0,3);
  /* today's unread posts, each pool shuffled; the market snapshot stays first among markets; older lessons and poems
     come only while never opened, after today's (so the list does not fill with every day's lessons) */
  const tdi=new Set(Lx.td.map(p=>p.id)),mU=mk.filter(unread),snap=mU.filter(p=>p.v&&p.v.k=='snapshot');
  const q={N:mineFirst(shuf(news.filter(unread))),W:mineFirst(shuf(wd.filter(unread))),M:[...snap,...shuf(mU.filter(p=>!snap.includes(p)))],R:due.filter(unread),
   L:shuf(learn.filter(p=>tdi.has(p.id)&&unread(p)&&!rev[p.id]))};
  const pat='NLMLNWLRNLMLNWLL';let i=0;while(Object.values(q).some(x=>x.length)){const k=pat[i++%pat.length];if(q[k].length)list.push(q[k].shift())}
  /* then every unread lesson, verse and poem from earlier editions, newest day first, until it is read (his ask, 18 Dec);
     news, markets and world stories never carry over (DATA-SPEC 3.4). The built-in starter lessons come last, while
     never opened. */
  CY.clear();const t0=state.data.date||today(),old=learn.filter(p=>!tdi.has(p.id)&&!p._tl&&p.d&&p.d<t0&&unread(p)&&!rev[p.id]),byD={};
  for(const p of old)(byD[p.d]=byD[p.d]||[]).push(p);
  for(const d of Object.keys(byD).sort().reverse())for(const p of shuf(byD[d])){CY.add(p.id);list.push(p)}
  list.push(...shuf(learn.filter(p=>!tdi.has(p.id)&&!p._tl&&!p.d&&fresh(p)&&unread(p)&&!rev[p.id])));
  head=listenCard()+(isSun(today())&&state.data.date>=addDays(today(),-1)?digestCard():'')+briefCard(news.filter(unread))+verseCard()}
 return {head,list,seenL,Lx}}
function archHead(all){const days=[...new Set([state.data.date,...state.index.map(x=>x.date)].filter(Boolean))].sort().reverse();
 const nS=all.filter(p=>saved[p.id]).length,nW=all.filter(p=>seen[p.id]).length,nR=all.filter(p=>rd[p.id]).length;
 if(!state.lib)state.lib=days.find(d=>d!==state.data.date)||'saved';
 const b=(k,l)=>`<button data-lib="${esc(k)}" class="${state.lib===k?'on':''}">${l}</button>`;
 return `<section class="arch"><h3>Every day stays here</h3><p>Past days, the posts you saved, read and watched.</p><div class="achips">${b('saved',`${ic('mark')}Saved <em>${nS}</em>`)}${b('read',`${ic('chk')}Read <em>${nR}</em>`)}${b('watched',`${ic('chk')}Watched <em>${nW}</em>`)}${b('week','This week')}${days.map(d=>b(d,d===today()?'Today':esc(dayName(d)))).join('')}${b('starter','Starter lessons')}</div></section>`}

/* ---------- News only: a map of how today's stories connect ----------
   a ring of stories grouped by section, curved links through the middle; tap a dot to light up its links
   and read what connects them underneath. Built once per render, drawn as plain SVG, no running animation. */
const MG={news:{n:'News',c:'#ff8a7a'},world:{n:'World now',c:'#5fe0c4'},markets:{n:'Markets',c:'#8ec5ff'}};
let SMAP=null;
function mapData(posts){const P=posts.filter(p=>['news','markets','world'].includes(p.tp)&&p.key),by={},E=[],seenE=new Set();P.forEach(p=>by[p.key]=p);
 P.forEach(p=>(p.links||[]).forEach(l=>{if(!l||!by[l.to]||l.to===p.key)return;const id=[p.key,l.to].sort().join('|');if(seenE.has(id))return;seenE.add(id);E.push({a:p.key,b:l.to,an:!!l.an,r:String(l.r||'')})}));
 const deg={};E.forEach(e=>{deg[e.a]=(deg[e.a]||0)+1;deg[e.b]=(deg[e.b]||0)+1});
 const N=['news','world','markets'].flatMap(g=>P.filter(p=>p.tp===g&&deg[p.key]).slice(0,8));const keep=new Set(N.map(p=>p.key));
 const E2=E.filter(e=>keep.has(e.a)&&keep.has(e.b));
 const hub=N.reduce((m,p)=>!m||deg[p.key]>deg[m.key]?p:m,null);return {by,E:E2,N,deg,hub:hub&&hub.key}}
function mapLines(s){s=String(s||'').trim();if(s.length<=12)return [s];const w=s.split(/\s+/);if(w.length<2)return [s.slice(0,13)+(s.length>13?'…':'')];let best=[s,''],bd=1e9;
 for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.max(a.length,b.length);if(d<bd){bd=d;best=[a,b]}}return best.map(x=>x.length>14?x.slice(0,13)+'…':x)}
function mapBlock(posts){const M=mapData(posts);if(M.E.length<2||M.N.length<3){SMAP=null;return ''}SMAP=M;
 const n=M.N.length,W=420,H=n>14?420:380,cx=W/2,cy=H/2,rx=n>14?128:112,ry=n>14?150:128,pos={},LB=[];let nodes='',edges='';
 M.N.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a),x=cx+rx*c,y=cy+ry*s;pos[p.key]=[x,y];
  const r=5+Math.min(M.deg[p.key],5)*1.1,L=mapLines(p.sh||p.t),tw=Math.max(...L.map(t=>t.length))*6.6;
  LB.push({p,i,x,y,r,L,tw,c,s})});
 /* each label takes the spot around its dot that covers the fewest other labels and dots and stays inside the map */
 const box=(sd,sx,sy,b)=>{const x0=sd=='start'?sx:sd=='end'?sx-b.tw:sx-b.tw/2;return [x0-2,sy-12,x0+b.tw+2,sy-10+13*b.L.length+1]},
  ar=(A,B)=>Math.max(0,Math.min(A[2],B[2])-Math.max(A[0],B[0]))*Math.max(0,Math.min(A[3],B[3])-Math.max(A[1],B[1])),
  DT=LB.map(o=>[o.x-o.r-2,o.y-o.r-2,o.x+o.r+2,o.y+o.r+2]),placed=[];
 const HB=new Set([M.hub]);M.E.forEach(e=>{if(e.a===M.hub||e.b===M.hub){HB.add(e.a);HB.add(e.b)}});
 [...LB].sort((u,v)=>(v.p.key===M.hub)-(u.p.key===M.hub)||HB.has(v.p.key)-HB.has(u.p.key)||u.i-v.i).forEach(b=>{
  const {x,y,r,L,c,s}=b,h=13*(L.length-1),C=[];const out=c>0?'start':'end',ox=c>0?x+r+6:x-r-6;
  [0,-7,7,-14,14].forEach((d,k)=>{C.push([out,ox,y+4-h/2+d,k*.3],[out=='start'?'end':'start',out=='start'?x-r-6:x+r+6,y+4-h/2+d,1.4+k*.3])});
  [0,-14,14,-28,28].forEach((d,k)=>{C.push(['middle',x+d,y-r-5-h,(s<-.6?0:1)+k*.3],['middle',x+d,y+r+14,(s>.6?0:1)+k*.3])});
  let best=null,bc=1e9;C.forEach(([sd,sx,sy,pen])=>{const A=box(sd,sx,sy,b);let q=pen*40;
   placed.forEach(P=>q+=ar(A,P)*3);DT.forEach((D,j)=>{if(LB[j]!==b)q+=ar(A,D)*2});
   q+=(Math.max(0,-A[0])+Math.max(0,A[2]-W)+Math.max(0,-A[1])+Math.max(0,A[3]-H))*80;if(q<bc){bc=q;best=[sd,sx,sy]}});
  [b.sd,b.sx,b.sy]=best;placed.push(box(b.sd,b.sx,b.sy,b))});
 M.E.forEach((e,i)=>{const A=pos[e.a],B=pos[e.b];if(!A||!B)return;const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,qx=cx+(mx-cx)*.18,qy=cy+(my-cy)*.18;
  edges+=`<path class="me2${e.an?' an':''}${e.a===M.hub||e.b===M.hub?' hi':''}" data-a="${esc(e.a)}" data-b="${esc(e.b)}" style="--d:${(.15+i*.025).toFixed(2)}s" d="M${A[0].toFixed(1)} ${A[1].toFixed(1)} Q${qx.toFixed(1)} ${qy.toFixed(1)} ${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="${MG[M.by[e.a].tp].c}"/>`});
 LB.forEach(({p,x,y,r,L,sx,sy,sd})=>{
  nodes+=`<g class="mn${HB.has(p.key)?' hi':''}${p.key===M.hub?' me':''}" data-msel="${esc(p.key)}" role="button" tabindex="0" aria-label="${esc(MG[p.tp].n+': '+p.t)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20" fill="transparent"/><circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${MG[p.tp].c}"/><text x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="${sd}">${L.map((t,j)=>`<tspan x="${sx.toFixed(1)}" dy="${j?13:0}">${esc(t)}</tspan>`).join('')}</text></g>`});
 return `<section class="smap" aria-label="How today’s stories connect"><div class="smh"><div><small>Story map</small><h3>How today’s stories connect</h3></div><span>${M.E.length} links</span></div>
 <div class="smv"><svg class="msvg sel" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map of how today’s stories connect">${edges}${nodes}</svg></div>
 <div class="mleg">${['news','world','markets'].map(g=>`<span><i style="background:${MG[g].c}"></i>${MG[g].n}</span>`).join('')}<span><b class="ls"></b>Reported</span><span><b class="ls la"></b>Our analysis</span></div>
 <div class="mdet" aria-live="polite">${mapDetail(M.hub)}</div></section>`}
function mapRow(e,from){const o=e.a===from?e.b:e.a,q=SMAP.by[o],out=e.a===from;if(!q)return '';
 return `<li><button data-mgo="${esc(o)}"><i style="background:${MG[q.tp].c}"></i><span><b>${out?'Affects':'Shaped by'} ${esc(q.sh||q.t)}</b>${e.r?' '+esc(e.r):''}</span>${e.an?'<em>Analysis</em>':''}</button></li>`}
function mapDetail(k){const M=SMAP;if(!M)return '';
 if(!k){return `<div class="mhd"><b>All ${M.E.length} links</b><span>Tap a dot to focus on one story</span></div><ul class="mlst">${M.E.map(e=>{const a=M.by[e.a],b=M.by[e.b];return `<li><button data-mgo="${esc(e.a)}"><i style="background:${MG[a.tp].c}"></i><span><b>${esc(a.sh||a.t)} → ${esc(b.sh||b.t)}</b>${e.r?' '+esc(e.r):''}</span>${e.an?'<em>Analysis</em>':''}</button></li>`}).join('')}</ul>`}
 const p=M.by[k],L=M.E.filter(e=>e.a===k||e.b===k);
 return `<div class="mhd"><i style="background:${MG[p.tp].c}"></i><b>${esc(p.t)}</b></div><div class="mact"><button class="mopen" data-mgo="${esc(k)}">Open story</button><button class="mall" data-mall="1">Show all links</button></div><ul class="mlst">${L.map(e=>mapRow(e,k)).join('')}</ul>`}
function mapSelect(k){const sec=fin.querySelector('.smap');if(!sec||!SMAP)return;const svg=sec.querySelector('.msvg'),det=sec.querySelector('.mdet');
 const nb=new Set(k?[k]:[]);svg.querySelectorAll('.me2').forEach(e=>{const on=!!k&&(e.dataset.a===k||e.dataset.b===k);e.classList.toggle('hi',on);if(on){nb.add(e.dataset.a);nb.add(e.dataset.b)}});
 svg.querySelectorAll('.mn').forEach(g=>{g.classList.toggle('hi',nb.has(g.dataset.msel));g.classList.toggle('me',g.dataset.msel===k)});svg.classList.toggle('sel',!!k);det.innerHTML=mapDetail(k)}
