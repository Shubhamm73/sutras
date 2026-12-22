
/* ---------- overlays for the full page, drawn over a framing of the card's own scene ---------- */
let OVID=0;
const OV={
 dim:(x,y,w,h,side)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ovg${side}${OVID})"/>`,
 grad:()=>`<defs>${['l','r','b','t'].map(s=>{const c={l:'x1="0" y1="0" x2="1" y2="0"',r:'x1="1" y1="0" x2="0" y2="0"',b:'x1="0" y1="1" x2="0" y2="0"',t:'x1="0" y1="0" x2="0" y2="1"'}[s];return `<linearGradient id="ovg${s}${OVID}" ${c}><stop offset="0" stop-color="#000" stop-opacity=".82"/><stop offset=".55" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`}).join('')}</defs>`};
function facts(p,f,vb,lay){const [X,Y,W,H]=vb.split(' ').map(Number),u=W/240,F=(f||[]).filter(x=>x&&x[1]).slice(0,4),n=F.length;if(!n)return '';
 const val=(s,fs,w)=>fsFit(s,fs,w).toFixed(1),T=(x,y,s,fs,o)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="'DR Inter',Inter,system-ui,sans-serif" font-size="${fs}" ${o||''}>${esc(s)}</text>`;
 const lab=x=>fit(x[0],26),vl=x=>fit(x[1],18);let o='';
 if(lay==0){/* plaques down the right side */o+=OV.dim(X+W*.4,Y,W*.6,H,'r');const ph=H*.86/n,px=X+W*.6,pw=W*.37;
  F.forEach((x,i)=>{const y=Y+H*.07+i*ph;o+=`<g class="pop" ${D(.15+i*.15)}><rect x="${px}" y="${y}" width="${pw}" height="${ph-4*u}" rx="${5*u}" fill="#000" fill-opacity=".55" stroke="var(--ac)" stroke-opacity=".55" stroke-width="${u}"/>`+T(px+6*u,y+ph*.48,vl(x),val(vl(x),13*u,pw-12*u),'font-weight="800" fill="var(--ac)"')+T(px+6*u,y+ph*.8,lab(x),val(lab(x),7*u,pw-12*u),'fill="#e7e9ea" opacity=".85"')+'</g>'})}
 else if(lay==1){/* a band along the bottom */o+=OV.dim(X,Y+H*.45,W,H*.55,'b');const cw=W/n;
  F.forEach((x,i)=>{const cx=X+cw*i+6*u;o+=`<g class="pop" ${D(.15+i*.15)}>`+(i?`<path d="M${X+cw*i} ${Y+H*.72}v${H*.22}" stroke="#fff" stroke-opacity=".25" stroke-width="${u}"/>`:'')+T(cx,Y+H*.83,vl(x),val(vl(x),13*u,cw-12*u),'font-weight="800" fill="#fff"')+T(cx,Y+H*.94,lab(x),val(lab(x),6.6*u,cw-12*u),'fill="var(--ac)"')+'</g>'})}
 else if(lay==2){/* the lead figure large, the rest as chips */o+=OV.dim(X,Y,W*.7,H,'l');const a=F[0];
  o+=`<g class="pop" ${D(.15)}>`+T(X+10*u,Y+H*.52,vl(a),val(vl(a),24*u,W*.6),'font-weight="800" fill="#fff"')+T(X+10*u,Y+H*.68,lab(a),val(lab(a),8.5*u,W*.6),'fill="var(--ac)"')+'</g>';
  F.slice(1).forEach((x,i)=>{const s=vl(x)+'  '+lab(x),w=Math.min(W*.5,tw(s,6.4*u)+12*u),y=Y+H*.08+i*15*u;o+=`<g class="pop" ${D(.35+i*.15)}><rect x="${X+W-w-6*u}" y="${y}" width="${w}" height="${12*u}" rx="${6*u}" fill="#000" fill-opacity=".6" stroke="#fff" stroke-opacity=".2" stroke-width="${.8*u}"/>`+T(X+W-w,y+8.4*u,fit(s,40),val(fit(s,40),6.4*u,w-10*u),'fill="#e7e9ea"')+'</g>'})}
 else if(lay==3){/* glass cards in a grid */o+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" fill-opacity=".45"/>`;const cols=n>2?2:n,rows=Math.ceil(n/cols),cw=(W-20*u)/cols,ch=(H-24*u)/rows;
  F.forEach((x,i)=>{const cx=X+10*u+(i%cols)*cw,cy=Y+12*u+Math.floor(i/cols)*ch;o+=`<g class="pop" ${D(.15+i*.12)}><rect x="${cx+2*u}" y="${cy+2*u}" width="${cw-4*u}" height="${ch-4*u}" rx="${6*u}" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".18" stroke-width="${u}"/>`+T(cx+9*u,cy+ch*.5,vl(x),val(vl(x),15*u,cw-18*u),'font-weight="800" fill="var(--ac)"')+T(cx+9*u,cy+ch*.78,lab(x),val(lab(x),7*u,cw-18*u),'fill="#e7e9ea"')+'</g>'})}
 else if(lay==4){/* pins on the scene */o+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" fill-opacity=".3"/>`;const P=[[.08,.16],[.54,.1],[.1,.6],[.56,.56]];
  F.forEach((x,i)=>{const px=X+W*P[i][0],py=Y+H*P[i][1],s1=vl(x),s2=lab(x),w=Math.min(W*.42,Math.max(tw(s1,11*u),tw(s2,6.4*u))+14*u);o+=`<g class="pop" ${D(.15+i*.15)}><circle cx="${px+4*u}" cy="${py+30*u}" r="${3*u}" fill="var(--ac)"/><path d="M${px+4*u} ${py+30*u}V${py+24*u}" stroke="var(--ac)" stroke-width="${u}"/><rect x="${px}" y="${py}" width="${w}" height="${24*u}" rx="${5*u}" fill="#000" fill-opacity=".7" stroke="var(--ac)" stroke-opacity=".6" stroke-width="${u}"/>`+T(px+6*u,py+11*u,s1,val(s1,11*u,w-12*u),'font-weight="800" fill="#fff"')+T(px+6*u,py+20*u,s2,val(s2,6.4*u,w-12*u),'fill="var(--ac)"')+'</g>'})}
 else{/* tags hanging from the top */o+=OV.dim(X,Y,W,H*.7,'t');const cw=W/n;
  F.forEach((x,i)=>{const cx=X+cw*i+cw/2,len=(16+(i%2)*14)*u,w=cw-10*u,y=Y+len;o+=`<g class="pop" ${D(.15+i*.15)}><path d="M${cx} ${Y}V${y}" stroke="#fff" stroke-opacity=".5" stroke-width="${u}"/><rect x="${cx-w/2}" y="${y}" width="${w}" height="${30*u}" rx="${5*u}" fill="var(--ac)" fill-opacity=".92"/><circle cx="${cx}" cy="${y+4*u}" r="${1.6*u}" fill="#000" fill-opacity=".5"/>`+T(cx,y+17*u,vl(x),val(vl(x),11*u,w-8*u),'text-anchor="middle" font-weight="800" fill="#000"')+T(cx,y+26*u,lab(x),val(lab(x),6*u,w-8*u),'text-anchor="middle" fill="#000" opacity=".75"')+'</g>'})}
 return o}
function marks(vb,icons,lay){const [X,Y,W,H]=vb.split(' ').map(Number),u=W/240,n=icons.length;let o='';const I=(k,x,y,s)=>`<g transform="translate(${(x-s/2).toFixed(1)} ${(y-s/2).toFixed(1)}) scale(${(s/24).toFixed(3)})" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${(typeof IIC!='undefined'&&IIC[k])||''}</g>`;
 const node=(x,y,i,k,r)=>`<g class="pop" ${D(.2+i*.2)}><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#000" fill-opacity=".72" stroke="var(--ac)" stroke-width="${1.4*u}"/>${I(k,x,y,r*1.1)}<circle cx="${(x+r*.75).toFixed(1)}" cy="${(y-r*.75).toFixed(1)}" r="${5*u}" fill="var(--ac)"/><text x="${(x+r*.75).toFixed(1)}" y="${(y-r*.75+2.4*u).toFixed(1)}" font-family="'DR Inter',Inter,system-ui,sans-serif" font-size="${7*u}" font-weight="800" text-anchor="middle" fill="#000">${i+1}</text></g>`;
 if(lay==0){/* a dotted road across the scene */const P=icons.map((_,i)=>[X+W*(.18+.64*i/Math.max(1,n-1)),Y+H*(i%2?.4:.62)]);o+=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" fill-opacity=".3"/><path class="draw" ${D(.1)} pathLength="1" d="M${P.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')}" fill="none" stroke="var(--ac)" stroke-width="${2*u}" stroke-dasharray="1"/>`;P.forEach((q,i)=>o+=node(q[0],q[1],i,icons[i],14*u))}
 else if(lay==1){/* a radar in the corner */const cx=X+W*.8,cy=Y+H*.82;o+=OV.dim(X+W*.35,Y,W*.65,H,'r')+[1,2,3].map(r=>`<circle cx="${cx}" cy="${cy}" r="${r*30*u}" fill="none" stroke="var(--ac)" stroke-opacity="${.5-r*.12}" stroke-width="${u}"/>`).join('')+`<path class="asway" d="M${cx} ${cy}L${cx-80*u} ${cy-50*u}" stroke="var(--ac)" stroke-opacity=".6" stroke-width="${1.5*u}"/>`;icons.forEach((k,i)=>{const a=Math.PI*(1.08+i*.2),r=(34+i*24)*u;o+=node(cx+Math.cos(a)*r,cy+Math.sin(a)*r,i,k,12*u)})}
 else if(lay==2){/* a column of signals at the left */o+=OV.dim(X,Y,W*.5,H,'l');icons.forEach((k,i)=>o+=node(X+26*u,Y+H*(.2+.3*i),i,k,13*u))}
 else{/* beacons along the bottom */o+=OV.dim(X,Y+H*.4,W,H*.6,'b');icons.forEach((k,i)=>{const x=X+W*(.2+.6*i/Math.max(1,n-1)),y=Y+H*.74;o+=`<path d="M${x} ${y}L${x-10*u} ${Y+H*.2}M${x} ${y}L${x+10*u} ${Y+H*.2}" stroke="var(--ac)" stroke-opacity=".25" stroke-width="${6*u}"/>`+node(x,y,i,k,14*u)})}
 return o}
function linkOv(vb,me,ls,lay){const [X,Y,W,H]=vb.split(' ').map(Number),u=W/240;let o=`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" fill-opacity=".5"/>`;
 const box=(cx,cy,s,hi,i)=>{const t=fit(s,22),w=Math.min(W*.46,tw(t,7.6*u)+16*u);return `<g class="pop" ${D(.15+i*.15)}><rect x="${(cx-w/2).toFixed(1)}" y="${(cy-10*u).toFixed(1)}" width="${w.toFixed(1)}" height="${20*u}" rx="${10*u}" fill="${hi?'var(--ac)':'#000'}" fill-opacity="${hi?1:.75}" stroke="var(--ac)" stroke-width="${u}"/><text x="${cx.toFixed(1)}" y="${(cy+2.8*u).toFixed(1)}" font-family="'DR Inter',Inter,system-ui,sans-serif" font-size="${fsFit(t,7.6*u,w-12*u).toFixed(1)}" font-weight="700" text-anchor="middle" fill="${hi?'#000':'#fff'}">${esc(t)}</text></g>`};
 const n=ls.length;let C,P;if(lay==0){C=[X+W/2,Y+H/2];P=ls.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/Math.max(n,1)+.4;return [X+W/2+Math.cos(a)*W*.32,Y+H/2+Math.sin(a)*H*.34]})}
 else if(lay==1){C=[X+W*.26,Y+H/2];P=ls.map((_,i)=>[X+W*.72,Y+H*(n==1?.5:.18+.64*i/(n-1))])}
 else{C=[X+W/2,Y+H*.24];P=ls.map((_,i)=>[X+W*(n==1?.5:.2+.6*i/(n-1)),Y+H*.76])}
 P.forEach(q=>o+=`<path class="draw" ${D(.1)} pathLength="1" d="M${C[0].toFixed(1)} ${C[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="var(--ac)" stroke-opacity=".7" stroke-width="${1.4*u}" stroke-dasharray="1"/>`);
 o+=box(C[0],C[1],me,1,0);ls.forEach((s,i)=>o+=box(P[i][0],P[i][1],s,0,i+1));return o}
/* the "use it" note: the lesson's own icon and the first step of its "try it today", written by hand on a card */
function useOv(vb,lay,k,tr){const [X,Y,W,H]=vb.split(' ').map(Number),u=W/240;const w=W*.42,x=lay?X+W*.53:X+W*.05,y=Y+H*.1,h=H*.8;
 const first=String(tr||'').split(/(?<=[.?!])\s+/)[0]||'',fs=8.8*u,cpl=Math.max(12,Math.floor((w-26*u)/(fs*.47))),L=wrap(first,cpl,5);
 const ico=(typeof IIC!='undefined'&&IIC[k])?`<g transform="translate(${(x+7*u).toFixed(1)} ${(y+5*u).toFixed(1)}) scale(${(14*u/24).toFixed(3)})" fill="none" stroke="#1f2633" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IIC[k]}</g>`:'';
 const hand=(tx,ty,t,f,c)=>`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-family="'DR Caveat','Segoe Print',cursive" font-size="${f.toFixed(1)}" font-weight="700" fill="${c}">${esc(t)}</text>`;
 return OV.dim(lay?X+W*.4:X,Y,W*.6,H,lay?'r':'l')+`<g class="pop" ${D(.15)}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${6*u}" fill="#f4efe2"/><rect x="${x}" y="${y}" width="${w}" height="${24*u}" rx="${6*u}" fill="var(--ac)"/><rect x="${x}" y="${y+18*u}" width="${w}" height="${6*u}" fill="var(--ac)"/>${ico}${hand(x+26*u,y+16.5*u,'Try it today',11*u,'#1f2633')}`+
  `<rect x="${x+8*u}" y="${y+33*u}" width="${9*u}" height="${9*u}" rx="${2*u}" fill="none" stroke="#333" stroke-width="${1.2*u}"/><path class="draw" ${D(.7)} pathLength="1" d="M${x+9.6*u} ${y+37.4*u}l${2.6*u} ${2.8*u}l${5.4*u} ${-6.4*u}" stroke="var(--ac)" stroke-width="${2*u}" fill="none" stroke-dasharray="1"/>`+
  L.map((t,i)=>hand(x+21*u,y+(41+i*12.5)*u,t,fs,'#2b2b2b')).join('')+`</g>`}
function sbArt(p,kind,cap){const base=artFor(p);if(!base)return '';if(base.s=='line'&&typeof lineSec=='function')return lineSec(p,kind,base,cap)||artT(base,cap,p);const L=lookOf(p),ks={bg:0,num:1,watch:2,use:3,links:4}[kind]||0,h=hsh(p.id+kind);
 OVID++;let vb=kind=='bg'?(L.vb||''):SECCROP[(hsh(p.id)+ks*2)%SECCROP.length];
 if(vb&&!base.vb){NOTAG=kind!='bg'||p._k=='poems';try{vb=fitCrop(artT(base,cap,p),vb,kind=='bg'?CROPS:SECCROP)}finally{NOTAG=false}}const box=vb||'0 0 360 200';let ov='';const dt=p.dt||{};
 if(kind=='num')ov=facts(p,(dt.n&&dt.n.f)||p.facts||[],box,h%6);
 else if(kind=='watch'){const pts=(dt.w&&dt.w.pts)||[p.why||p.take||p.t],icn=[];pts.slice(0,3).forEach(t=>{let k=pico(t);if(icn.includes(k))k=['eye','clock','globe','target','flag','bulb'].find(x=>!icn.includes(x));icn.push(k)});ov=marks(box,icn,h%4)}
 else if(kind=='use')ov=useOv(box,h%2,p.ic||pico(p.try||p.t),p.try||'');
 else if(kind=='links'){const ls=LINKS(p).slice(0,3).map(l=>{const t=byKey[l.to];return t.sh||t.t});ov=linkOv(box,p.sh||p.t,ls,h%3)}
 else if(kind=='bg'&&p._k=='poems'){const by=String(p.by||''),nm=by.split('(')[0].split(',')[0].trim();ov=facts(p,[[/^original/i.test(nm)?'An original poem':'Poet',/^original/i.test(nm)?'Daily reels':nm]],box,h%2?2:1)}
 NOTAG=!!ov;try{return artT({...base,vb:box=='0 0 360 200'?'':box,ov:OV.grad()+ov,bare:!!ov},cap,p)}finally{NOTAG=false}}

/* ===== Sutras: a timeline of posts, one full page per post ===== */
const ls={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ok=u=>typeof u=='string'&&/^https:\/\/[^\s"'<>]+$/.test(u);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)};
const dayName=s=>{const d=new Date(s+'T12:00:00');return isNaN(d)?s:d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})};
const slug=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const state={data:DATA,yt:'understand',f:'all',lib:null,posts:[],days:{},index:[],det:null};

/* ---- carried over from the earlier app: data cleaning, progress and ranking ----
 */
const PICO=[[/rate|fed|bank|inflation|yield|bond|price|cost|₹|\$|€|budget|fund|money|revenue|sales|earn/i,'coin'],[/oil|crude|brent|gas|energy|lng/i,'oil'],[/chip|ai\b|server|data cent|tech|model|computer|code/i,'chip'],[/vote|parliament|congress|senate|house|law|bill|court|government|minister|election/i,'gov'],[/ship|tanker|strait|port|sea/i,'ship'],[/war|strike|attack|military|missile|blast|kill/i,'warn'],[/trade|deal|export|import|tariff/i,'deal'],[/climate|heat|el ni|rain|drought|flood|weather/i,'leaf'],[/factory|output|manufactur/i,'factory'],[/stock|share|market|index|nifty|sensex|dow|nasdaq/i,'up'],[/people|public|voter|family|worker|job/i,'people'],[/brain|memory|mind|feel|think|learn|remember/i,'brain'],[/phone|call|app|message/i,'phone'],[/time|day|week|month|year|deadline|date/i,'clock'],[/world|global|country|countries|nation/i,'globe']];
const pico=t=>{for(const [re,k] of PICO)if(re.test(t))return k;return 'target'};
/* a lesson's own picture: words in its title pick an icon for its idea, and no two lessons on one day share one */
const LICO=[[/decision tree/i,'dtree'],[/planning fallacy|take longer|deadline/i,'hourglass'],[/signature/i,'pen'],[/cach/i,'layers'],[/sunk cost/i,'anchor'],[/costly signal|talk is cheap|signal/i,'flagp'],[/focal point|agree without/i,'pin'],[/regression to the mean|average|extreme/i,'bell'],[/decoy|third option/i,'three'],[/hallucinat|false things|chatbot/i,'quest'],[/is-ought|is and ought|ought/i,'gap'],[/tariff|border|import/i,'gate'],[/winners|losers|compensat/i,'split'],[/double effect|harm/i,'scale'],[/game|strateg/i,'target'],[/memory|mind|bias|think/i,'brain']];
const LSPARE=['bulb','book','target','eye','clock','globe','person','gear','shield','chat','heart','bolt'];
const lessonIcon=p=>{if(p.ic&&IIC[p.ic])return p.ic;const t=p.t||'';for(const [re,k] of LICO)if(re.test(t))return k;return pico(t)};
function lessonIcons(list){const used=new Set();for(const p of list){let k=lessonIcon(p);if(used.has(k)){const t=p.t||'';k=[...LICO.filter(([re])=>re.test(t)).map(x=>x[1]),...PICO.filter(([re])=>re.test(t)).map(x=>x[1]),...LSPARE].find(x=>!used.has(x)&&IIC[x])||k}used.add(k);p.ic=k}return list}
const sents=t=>{const x=String(t||'').trim().replace(/(\d)\.(\d)/g,'$1\u2024$2').replace(/\b(U\.S|U\.K|U\.N|e\.g|i\.e|vs|Mr|Mrs|Ms|Dr|St|No|Inc|Ltd|Co)\./g,m=>m.replace(/\./g,'\u2024'));if(!x)return [];const out=(x.match(/[^.!?]+(?:[.!?]+["”’)]?|$)/g)||[x]).map(z=>z.replace(/\u2024/g,'.'));
 const m=[];for(const q of out.map(z=>z.trim()).filter(Boolean)){if(m.length&&(q.length<28||/^[a-z]/.test(q)))m[m.length-1]+=' '+q;else m.push(q)}return m};
const NUMRE=/(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.? )?(?:[$€£₹¥]\s?)?\d(?:[\d,]*\d)?(?:\.\d+)?(?:[–-]\d(?:[\d,]*\d)?(?:\.\d+)?)?(?:\s?(?:%|percent|per cent|bn|billion|million|trillion|lakh|crore|km|kg|GW|MW|bps|pts|points|x|×|°C|years?|months?|weeks?|days?|hours?))?(?![\w])/gi;
const hl=t=>{const s=String(t??'');let o='',i=0;for(const m of s.matchAll(/\*([^*\n]{1,60})\*|“([^”\n]{6,240})”/g)){o+=hlN(s.slice(i,m.index));o+=m[1]!=null?`<mark class="ky">${hlN(m[1])}</mark>`:`<span class="iq">“${hlN(m[2])}”</span>`;i=m.index+m[0].length}return o+hlN(s.slice(i))};
const hlN=t=>{const s=String(t??'');let o='',i=0;for(const m of s.matchAll(NUMRE)){const pv=s[m.index-1]||'';if(/[\w.-]/.test(pv)&&/\d/.test(m[0][0]))continue;o+=esc(s.slice(i,m.index))+'<b class="nm">'+esc(m[0])+'</b>';i=m.index+m[0].length}return o+esc(s.slice(i))};
let saved=ls.get('dr_saved',{}),liked=ls.get('dr_liked',{}),seen=ls.get('dr_seen',{}),rd=ls.get('dr_read',{}),rev=ls.get('dr_rev',{}),act=ls.get('dr_act',{});
let prof=ls.get('dr_prof',null);if(!prof||typeof prof!='object'||!prof.t)prof={t:{},c:{},fx:{},miss:{},mast:{},deep:{}};
['c','fx','miss','mast','deep'].forEach(k=>{if(!prof[k]||typeof prof[k]!='object')prof[k]={}});
const GOAL=5;
const doneToday=()=>(ls.get('dr_done',{})[today()]||0);
function streak(){const d=ls.get('dr_done',{}),a=act;let n=0,cur=today();const hit=x=>(d[x]||0)>0||(a[x]||0)>=5;if(!hit(cur))cur=addDays(cur,-1);while(hit(cur)&&n<999){n++;cur=addDays(cur,-1)}return n}
const tstat=tp=>prof.t[tp]||(prof.t[tp]={v:0,dw:0,s:0,dp:0,r:0,w:0,sk:0});
/* how much he cares for a topic (G12, 22 Dec): time spent is measured against the time the post needs (its words at about
   250 a minute, ex, against the time spent since that was first kept, dx), so a long post read in full counts the same as a short one; topics with no such record yet fall back
   to plain seconds. "Was this worth it?" answers (wy, wn; 24zy-worth.js) move it a little more. */
function weight(tp){const s=prof.t[tp];if(!s||!s.v)return 1;const avg=s.dw/s.v/1000;
 const time=s.ex>0&&s.dx>0?Math.min(s.dx/s.ex,1.6)*.9:Math.min(avg,45)/30;const wv=(s.wy||0)+(s.wn||0),worth=wv?(.5*(s.wy||0)-.7*(s.wn||0))/Math.max(3,wv):0;
 return Math.max(.6,Math.min(2.4,.6+time+(1.5*s.s+s.dp+.5*s.r+.5*s.w)/s.v-.8*s.sk/s.v+worth))}
const needMs=p=>{const n=String(p&&p.b||'').split(/\s+/).filter(Boolean).length+String(p&&p.rl&&p.rl.x||'').split(/\s+/).filter(Boolean).length*.3;return Math.max(4000,Math.min(90000,n*240))};
const brief=p=>({k:p.key||'',t:String(p.t||'').slice(0,80),tp:p.tp,at:today()});
let saveT;const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>idle(()=>{ls.set('dr_prof',prof);ls.set('dr_seen',seen);ls.set('dr_read',rd);ls.set('dr_rev',rev);ls.set('dr_act',act)}),600);sync()};
const idle=f=>'requestIdleCallback' in window?requestIdleCallback(f,{timeout:1500}):setTimeout(f,1);
function trimC(){const ks=Object.keys(prof.c);if(ks.length>500)ks.slice(0,ks.length-500).forEach(k=>delete prof.c[k])}
function logView(p,ms,fx){if(!p||!p.tp)return;const s=tstat(p.tp);s.v++;s.dw+=Math.min(ms,90000);s.ex=(s.ex||0)+needMs(p);s.dx=(s.dx||0)+Math.min(ms,90000);if(ms<1500)s.sk++;
 const c=prof.c[p.id]||(prof.c[p.id]={...brief(p),d:0,v:0});c.d+=Math.min(ms,90000);c.v++;trimC();
 if(fx){const f=prof.fx[fx]||(prof.fx[fx]={n:0,dw:0});f.n++;f.dw+=Math.min(ms,90000)}persist()}
function markSeen(p){if(!p||seen[p.id])return;seen[p.id]=today();act[today()]=(act[today()]||0)+1;persist()}
/* read (Shubham, 18 Dec): a post read to its end, or marked read, leaves the For you list for good; History keeps it by day.
   seen (above) only means it was on screen a moment. dr_read holds {id: time read}. */
function markRead(p,on=true){if(!p)return false;const was=!!rd[p.id];if(on){if(was)return false;rd[p.id]=Date.now();markSeen(p)}else{if(!was)return false;delete rd[p.id]}persist();return true}
const TLT=['hist','how','big','story','nature','words'];/* timeless topics: only in a day's timeless list and the library (DATA-SPEC 3.2) */
const LT=Object.keys(T).filter(k=>!['news','markets','world','poem',...TLT].includes(k));
const AT=['news','world','markets',...LT,'poem'];
const mkId=(pre,d,p,i)=>pre+':'+(p.key||(d+':'+i));
function dayPosts(d){if(!d)return [];const dt=d.date||'';
 return [...(d.news||[]).map((p,i)=>({...p,tp:'news',d:dt,id:'n:'+dt+':'+(p.key||i)})),
  ...(d.markets||[]).map((p,i)=>({...p,tp:'markets',d:dt,id:'m:'+dt+':'+(p.key||i)})),
  ...(d.world||[]).map((p,i)=>({...p,tp:'world',d:dt,id:'w:'+(p.key||dt+i)+':'+(p.rev||1)})),
  ...(d.lessons||[]).map((p,i)=>({...p,d:dt,id:mkId('x',dt,p,i)})),
  ...(d.poems||[]).map((p,i)=>({...p,tp:'poem',d:dt,id:mkId('x',dt,p,i)})),
  ...(d.timeless||[]).map((p,i)=>({...p,d:dt,_tl:1,id:mkId('t',dt,p,i)}))]}
const BASE=[...LESSONS.map((p,i)=>({...p,take:p.take||p.key,key:slug(p.t),id:'l'+i})),...POEMS.map((p,i)=>({...p,tp:'poem',take:p.take||p.key,key:slug(p.t),id:'p'+i}))];
function known(){const m=new Map(),add=p=>{if(!m.has(p.id))m.set(p.id,p)};dayPosts(state.data).forEach(add);
 Object.keys(state.days).sort().reverse().forEach(k=>dayPosts(state.days[k]).forEach(add));BASE.forEach(add);
 for(const S of [saved,liked,notes])for(const [id,v] of Object.entries(S))if(v&&typeof v=='object'&&!m.has(id))m.set(id,{...v,id});return m}

