
/* ---------- pictures: each one takes its story's mood ---------- */
const artT=(spec,cap,p)=>{if(!spec)return '';const tn=p?toneOf(p):'steady',pal=TPAL[tn];
 const L=p?lookOf(p):{};ATONE=tn;ABV=L.bv||0;let svg='';try{svg=ART(spec,{},spec.vb||'',cap||spec.cap||'')}finally{ATONE='steady';ABV=0}
 const bk=BACK[spec.back||L.back];if(bk&&svg){const m=svg.match(/<circle[^>]*fill="url\(#aGl[^"]*\)"[^>]*\/>/);if(m){const i=svg.indexOf(m[0])+m[0].length;svg=svg.slice(0,i)+bk()+svg.slice(i)}}
 /* under an overlay of facts or links, the scene's own words would collide with it, so the scene goes without them */
 if(spec.ov&&spec.bare&&svg)svg=svg.replace(/<g [^>]*class="[^"]*\blb\b[^"]*"[^>]*>[\s\S]*?<\/g>/g,'').replace(/<g transform="translate\([^)]*\)"><rect [^>]*height="20" rx="10"[^>]*\/>\s*<text[\s\S]*?<\/text><\/g>/g,'').replace(/<text\b[\s\S]*?<\/text>/g,'');
 if(spec.ov&&svg)svg=svg.slice(0,svg.lastIndexOf('</svg>'))+spec.ov+'</svg>';
 return `<figure class="md t-${tn}${spec.s=='kit'?' kit':''}${spec.s=='line'?' line line-'+(spec.k||'news'):''}"${pal?` style="--ac:${tc(pal.ac,'fg')};--bg2:${tc(pal.bg2,'bg')};--bg3:${tc(pal.bg3,'bg')};--fg:${tc(pal.fg,'fg')}"`:''}>${svg}<i class="fx" aria-hidden="true"></i></figure>`};
/* where the words sit in a drawn scene (in 360x200 units), so a crop never cuts a label in half */
const aBoxes=svg=>{const out=[],st=[[0,0,1,0]],re=/<(\/?)(g|text)\b([^>]*)>/g;let m;
 while((m=re.exec(svg))){const [,cl,tag,at]=m,t=st[st.length-1];
  if(tag=='g'){if(cl){if(st.length>1)st.pop()}else if(!/\/\s*$/.test(at)){const tr=(at.match(/transform="([^"]*)"/)||[])[1]||'',tm=tr.match(/translate\(\s*([-\d.]+)[\s,]*([-\d.]*)/),sm=tr.match(/scale\(\s*([-\d.]+)/);
   st.push([tm?t[0]+t[2]*+tm[1]:t[0],tm?t[1]+t[2]*(+tm[2]||0):t[1],sm?t[2]*+sm[1]:t[2],t[3]||/rotate|matrix|skew/.test(tr)])}continue}
  if(cl)continue;const e=svg.indexOf('</text>',re.lastIndex),txt=svg.slice(re.lastIndex,e<0?re.lastIndex:e).replace(/<[^>]*>/g,'');if(e>0)re.lastIndex=e+7;
  const g=k=>{const v=at.match(new RegExp('\\s'+k+'="([^"]*)"'));return v?v[1]:''},x=+g('x')||0,y=+g('y')||0,fs=+g('font-size')||11,a=g('text-anchor'),w=aW(txt,fs,g('font-family'));
  const x0=a=='middle'?x-w/2:a=='end'?x-w:x,q=t[3]||/rotate|matrix/.test(g('transform'))?[x-fs,y-fs,x+fs,y+fs]:[x0,y-fs*.85,x0+w,y+fs*.25];
  out.push([t[0]+t[2]*q[0],t[1]+t[2]*q[1],t[0]+t[2]*q[2],t[1]+t[2]*q[3]])}
 return out};
/* keep the crop the day picked if every label fits inside it, else the first other framing that fits, else the whole scene */
const fitCrop=(svg,want,list)=>{if(!want)return '';const B=aBoxes(svg),ok=vb=>{const [x,y,w,h]=vb.split(' ').map(Number);return B.every(b=>b[0]>=x+2&&b[2]<=x+w-2&&b[1]>=y+2&&b[3]<=y+h-2)};
 if(ok(want))return want;const L=list||CROPS,o=Math.max(0,L.indexOf(want));for(let i=1;i<L.length;i++){const c=L[(o+i)%L.length];if(c&&ok(c))return c}return ''};
const mainArt=p=>{try{const a=artFor(p),L=lookOf(p);if(p.hero&&a&&(a.s=='kit'||a.s=='line'))return artT({...a,vb:HERO_VB},p.t,p).replace('<figure class="md ','<figure class="md hero ').replace('viewBox="0 0 360 200"',`viewBox="${HERO_VB}"`);let h=artT(a,p.t,p);
 if(a&&!a.vb&&L.vb){const vb=fitCrop(h,L.vb);if(vb)h=h.replace('viewBox="0 0 360 200"',`viewBox="${vb}"`)}return h}catch(e){return ''}};
const pnum=v=>{const m=String(v).replace(/,/g,'').match(/([-−+]?)\s*[$€£₹]?\s*(\d+(?:\.\d+)?)\s*(.*)/);if(!m)return null;return {n:+m[2]*(m[1]=='-'||m[1]=='−'?-1:1),u:m[3].trim().toLowerCase(),s:m[1]=='+'?1:m[1]?-1:0}};
const tiles=(f,poem)=>f&&f.length?`<div class="fts" style="--n:${Math.min(f.length,poem?2:3)}">${f.slice(0,poem?4:3).map(x=>{const q=poem?null:pnum(x[1]),c=q&&q.s?(q.s>0?' up':' dn'):'';const v=(q&&q.s?(q.s>0?'▲ ':'▼ '):'')+x[1],n=q&&String(v).length<=12?` class="fn" style="--l:${String(v).length}"`:'';return `<div class="ft${c}"><span>${esc(x[0])}</span><b${n}>${esc(v)}</b></div>`}).join('')}</div>`:'';
const bars=f=>{const q=(f||[]).map(x=>[x,pnum(x[1])]).filter(z=>z[1]&&!z[1].s);if(q.length<2)return '';const u=q[0][1].u,same=q.filter(z=>z[1].u==u);if(same.length<2)return '';
 const mx=Math.max(...same.map(z=>Math.abs(z[1].n)));if(!mx||same.every(z=>z[1].n==same[0][1].n))return '';
 return `<div class="bars">${same.map(z=>`<div><span>${esc(z[0][0])}</span><span><s style="--w:${(Math.abs(z[1].n)/mx*82+6).toFixed(0)}%"></s><b>${esc(z[0][1])}</b></span></div>`).join('')}</div>`};
/* the exact figures behind a chart, shown on tap: the chart reads at a glance, the table gives every number, its unit and the source */
function vzRows(v){const u=(d,x)=>`${x<0?'−':''}${esc(v.pre||'')}${num(Math.abs(x),v.dec||0)}${esc(v.unit||v.suf||'')}`,R=[];
 if(Array.isArray(v.items)&&v.items.length&&typeof v.items[0]=='object'&&v.k!='quad'&&v.k!='levers'){
  for(const d of v.items){if(v.k=='spans')R.push([d.l,`${spanLab(d.a)} to ${spanLab(d.b)}`+(d.s?` (${d.s})`:'')]);
   else if(typeof d.v=='number')R.push([d.l+(d.f?' (estimate)':''),(v.k=='dbars'&&d.v>0?'+':'')+u(d,d.v)])}}
 else if(Array.isArray(v.pts))for(const d of v.pts)R.push([d.l,u(d,d.v)]);
 else if(Array.isArray(v.rows))for(const r of v.rows){R.push([r.la||'A',num(r.a)]);R.push([r.lb||'B',num(r.b)])}
 else if(Array.isArray(v.tiles))for(const t of v.tiles)R.push([t.l,`${num(t.v,t.dec||0)}`+(typeof t.c=='number'?` (${t.c>0?'+':t.c<0?'−':''}${num(Math.abs(t.c),2)}%)`:'')]);
 else if(typeof v.v=='number'&&(v.k=='stat'||v.k=='gauge'))R.push([v.l||'Value',`${esc(v.pre||'')}${num(v.v,v.dec||0)}${esc(v.suf||'')}`+(v.max?` of ${num(v.max)}`:'')]);
 return R}
function vzTable(p){const v=p.v||{},R=vzRows(v);if(R.length<1)return '';const src=(p.s&&p.s[0]&&p.s[0][0])||'';
 return `<button class="vzb" type="button" aria-expanded="false">${ic('chart')}<span>Show the exact figures</span></button><div class="vzt" hidden><table>${v.cap?`<caption>${esc(v.cap)}</caption>`:''}<tbody>${R.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${b}</td></tr>`).join('')}</tbody></table>${src?`<p class="vzs">Source: ${esc(src)}</p>`:''}</div>`}
const chart=p=>{if(!p.v||!p.v.k||typeof viz!='function')return '';try{const h=chartFor(p);return h?`<div class="viz vz">${h}</div>${cmpTable(p)||vzTable(p)}`:''}catch(e){return ''}};
const LINKS=p=>(p.links||[]).filter(l=>l&&byKey[l.to]&&byKey[l.to].id!==p.id);
const SCAP={bg:'The scene of this story',num:'This story’s own figures over its scene',watch:'What to watch next in this story',use:'Putting this idea to use',links:'This story and the stories it connects to'};
const sectionArt=(kind,p)=>{try{return sbArt(p,kind,SCAP[kind]+': '+(p.sh||p.t))}catch(e){return kind=='bg'?mainArt(p):''}};
