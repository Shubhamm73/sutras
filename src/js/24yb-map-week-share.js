/* ---------- item 106b: the map of what you read, your week in ideas (Sundays), share as a picture ----------
   All on the device: dr_read (what you read), dr_walk (trails you followed from one idea to the next). */
Object.assign(X,{nodes:'<circle cx="6" cy="7" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.3 7.9l2.6 7.7M15.7 7.2l-2.6 8.4M8.5 6.8l7-.6"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'});
/* trails: every hop from one story to another through Wander on, an underlined idea or a series */
let walk=ls.get('dr_walk',[]);if(!Array.isArray(walk))walk=[];
{const _o=open;open=function(p,how){const from=how=='wander'&&WT.length?WT[WT.length-1]:null;_o(p,how);
 if(from&&p&&from!==p.id){walk.push([from,p.id,Date.now()]);if(walk.length>400)walk=walk.slice(-400);ls.set('dr_walk',walk)}}}
const KMG=[['news','News'],['world','World'],['markets','Markets'],['lessons','Lessons'],['tl','Timeless'],['poems','Poems']];
const kgOf=p=>p._tl?'tl':TOP[p._k]?p._k:'news',kgAc=g=>g=='tl'?'#b69cff':(TOP[g]||TOP.news).ac;
/* what you read since a moment, newest first, as cards on hand */
function kmRead(since){const out=[];for(const [id,t] of Object.entries(rd).sort((a,b)=>b[1]-a[1])){if(+t<since)break;const p=KN.get(id);if(p)out.push(prep(p))}return out}
function kmEdges(P,since){const ids=new Set(P.map(p=>p.id)),E=new Map(),key=(a,b)=>a<b?a+'|'+b:b+'|'+a;
 for(const [a,b,t] of walk)if(+t>=since&&ids.has(a)&&ids.has(b))E.set(key(a,b),{a,b,w:1});
 const byK=new Map(P.map(p=>[p.key,p.id]));
 for(const p of P)for(const g of [...(p.go||[]),...(p.links||[])]){const b=byK.get(g.to);if(b&&b!==p.id&&!E.has(key(p.id,b)))E.set(key(p.id,b),{a:p.id,b,w:0})}
 return [...E.values()]}
/* clusters by section on a ring; each cluster a small sunflower, newest in the middle */
function kmSVG(P,since,mini){const S=mini?220:360,c=S/2,G=KMG.filter(([g])=>P.some(p=>kgOf(p)==g)),R=G.length>1?S*(mini?.3:.31):0,pos=new Map(),lab=[];
 G.forEach(([g,n],gi)=>{const a=-Math.PI/2+gi*2*Math.PI/G.length,cx=c+R*Math.cos(a),cy=c+R*Math.sin(a),Q=P.filter(p=>kgOf(p)==g).slice(0,mini?30:70),st=mini?4.6:6.4;
  Q.forEach((p,i)=>{const r=st*Math.sqrt(i+.6),t=i*2.39996;pos.set(p.id,[cx+r*Math.cos(t),cy+r*Math.sin(t),g])});
  if(!mini){const rr=st*Math.sqrt(Q.length+.6)+12,ly=cy<c-4?cy-rr:cy+rr+10;lab.push(`<text class="kml" x="${cx.toFixed(1)}" y="${Math.max(12,Math.min(S-4,ly)).toFixed(1)}" text-anchor="middle">${esc(n)} · ${Q.length}</text>`)}});
 const E=kmEdges(P.filter(p=>pos.has(p.id)),since);
 const ln=E.map(e=>{const a=pos.get(e.a),b=pos.get(e.b);return `<line class="${e.w?'kmw':'kmk'}" data-a="${esc(e.a)}" data-b="${esc(e.b)}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}"/>`}).join('');
 const dots=[...pos].map(([id,[x,y,g]])=>{const p=KN.get(id),t=String((p&&(p.sh||p.idea||p.t))||'').replace(/\*/g,'');return `<g class="kmd"${mini?'':` data-km="${esc(id)}" role="button" tabindex="-1" aria-label="${esc(t)}"`}><circle class="kmh" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${mini?0:11}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${mini?2.6:4.2}" fill="${kgAc(g)}"/><title>${esc(t)}</title></g>`}).join('');
 return `<svg class="kmap${mini?' mini':''}" viewBox="0 0 ${S} ${S}" role="img" aria-label="${P.length} ideas you read, in ${G.length} sections, with ${E.length} links between them">${ln}${dots}${lab.join('')}</svg>`}
function kmBlock(){const P=kmRead(0);if(!P.length)return `<div class="kmb"><p class="kms">Read a few stories and your map starts to draw itself: each dot is an idea, each line a link you can follow.</p></div>`;
 const E=kmEdges(P,0),w=E.filter(e=>e.w).length;
 return `<div class="kmb"><p class="kms"><b>${P.length}</b> ${P.length==1?'idea':'ideas'} you read${w?`, <b>${w}</b> ${w==1?'trail':'trails'} you followed`:''}. Lines join ideas that connect; brighter ones are trails you walked. Tap a dot to see it and its links; tap it again to open it.</p>${kmSVG(P,0)}<div class="kmpv" aria-live="polite" hidden></div></div>${divider('Read lately','Newest first')}`}
YOU_TABS.push(['map','Map','nodes',['Nothing read yet','Read a few stories and your map starts to draw itself.']]);
{const _c=compose;compose=function(){const r=_c();if(state.f=='you'&&state.yt=='map'){r.head=(r.head||'')+kmBlock();r.list=kmRead(0).slice(0,20)}return r}}
/* a dot: the first tap shows what it is and lights its links (on a phone there is no hover to show a name); a second
   tap, or Open, opens it; a tap on the empty map clears it (audit, 19 Dec) */
function kmSel(svg,id){const pv=svg.parentNode.querySelector('.kmpv');svg.querySelectorAll('.kmd.on,.kmd.nb').forEach(x=>x.classList.remove('on','nb'));svg.querySelectorAll('line.lk').forEach(x=>x.classList.remove('lk'));
 if(!id){svg.classList.remove('sel');if(pv){pv.hidden=true;pv.innerHTML=''}return}
 const nb=new Set();svg.querySelectorAll('line').forEach(l=>{if(l.dataset.a===id||l.dataset.b===id){l.classList.add('lk');nb.add(l.dataset.a===id?l.dataset.b:l.dataset.a)}});
 svg.querySelectorAll('[data-km]').forEach(g=>{if(g.dataset.km===id)g.classList.add('on');else if(nb.has(g.dataset.km))g.classList.add('nb')});svg.classList.add('sel');
 const p=KN.get(id);if(!pv||!p)return;const t=String(p.sh||p.idea||p.t||'').replace(/\*/g,''),tp=TOP[p._k]||TOP.lessons;
 pv.innerHTML=`<small>${esc(p._k=='lessons'||p._tl?subjOf(p):tp.n)}</small><b>${esc(t)}</b><span>${nb.size?`${nb.size} ${nb.size==1?'link':'links'} on your map`:'No links on your map yet'}</span><button type="button" class="kmgo" data-hopen="${esc(id)}">Open ›</button>`;pv.hidden=false}
dev.addEventListener('click',e=>{const svg=e.target.closest('.kmap:not(.mini)');if(!svg)return;const g=e.target.closest('[data-km]');e.stopPropagation();
 if(!g){kmSel(svg,null);return}const id=g.dataset.km;if(g.classList.contains('on')){const p=KN.get(id);if(p){buzz(6);open(p)}return}buzz(4);kmSel(svg,id)},true);

/* ---- your week in ideas, inside the Sunday card and the archive's week page ---- */
function weekIdeas(){const since=Date.now()-7*864e5,P=kmRead(since);if(!P.length)return '';const w=walk.filter(x=>+x[2]>=since).length;
 const carry=P.find(p=>p.take)||P.find(p=>p.why),cl=carry?unmk(carry.take||carry.why):'';
 const ser=P.filter(p=>p.arc).map(p=>{const parts=arcParts(p),last=parts[parts.length-1];return last&&last.arc.i<last.arc.of&&last.arc.next?last:null}).filter(Boolean)[0];
 return `<div class="wki"><small>Your week in ideas</small><p><b>${P.length}</b> ${P.length==1?'idea':'ideas'}${w?`, <b>${w}</b> ${w==1?'trail':'trails'} followed`:''}, and how they link. No scores.</p>${kmSVG(P,since,1)}
 ${cl?`<div class="wkc2"><small>One line to carry</small><p>${esc(cl)}</p></div>`:''}${ser?`<p class="wks2">Next in “${esc(ser.arc.n)}”: ${esc(ser.arc.next)}</p>`:''}<button type="button" class="wkg2" data-ymap="1">Open your map ›</button></div>`}
{const _d=digestCard;digestCard=function(inArch){const h=_d(inArch);if(!h||!inArch)return h;const b=weekIdeas();return b?h.replace('<p class="wkr">',()=>b+'<p class="wkr">'):h}}
dev.addEventListener('click',e=>{const b=e.target.closest('[data-wkfull]');if(!b)return;e.stopPropagation();if(state.det)closeP();setF('archive','week')},true);
dev.addEventListener('click',e=>{const b=e.target.closest('[data-ymap]');if(!b)return;e.stopPropagation();if(state.det)closeP();state.yt='map';if(state.f=='you')render();else setF('you')},true);

/* ---- share as a picture: drawn on the phone, no screenshot clutter, with a link back ---- */
function wrapTxt(g,t,w,max){const W=String(t).split(/\s+/),L=[];let s='';for(const x of W){const n=s?s+' '+x:x;if(g.measureText(n).width>w&&s){L.push(s);s=x;if(L.length==max)break}else s=n}if(L.length<max&&s)L.push(s);
 if(L.length==max&&W.join(' ')!==L.join(' ')){let l=L[max-1];while(l&&g.measureText(l+'…').width>w)l=l.replace(/\s*\S+$/,'');L[max-1]=l+'…'}return L}
async function svgToImg(p,ac){
 try{
  const h=mainArt(p);const m=h&&h.match(/<svg[\s\S]*<\/svg>/);if(!m)return null;
  let svg=m[0].replace(/style="--d:[^"]*"/g,'').replace(/var\(--ac\)/g,ac).replace(/var\(--fg\)/g,'#eef2f8').replace(/var\(--bg2\)/g,'#161b22').replace(/var\(--bg3\)/g,'#0b0d10').replace(/var\(--mu\)/g,'#8b98a5').replace(/var\(--up\)/g,'#00ba7c').replace(/var\(--dn\)/g,'#f4212e');
  if(!/xmlns=/.test(svg))svg=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
  if(!/width=/.test(svg))svg=svg.replace('<svg ','<svg width="900" height="500" ');
  const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return await new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=url});
 }catch(e){return null}
}
async function buildShareBlob(p){if(!p)return null;prep(p);const C=document.createElement('canvas');C.width=1080;C.height=1350;const g=C.getContext('2d');if(!g)return null;
 const t=TOP[p._k]||TOP.news,ac=p._tl?'#b69cff':t.ac;
 const ff=getComputedStyle(document.body).fontFamily||'system-ui,sans-serif',FR="'DR Fraunces',Georgia,serif",DV="'DR Devanagari','Noto Serif Devanagari',serif";
 try{await Promise.all([document.fonts.load(`700 58px ${FR}`),document.fonts.load(`500 44px ${DV}`,'सू'),document.fonts.load(`700 24px 'DR Space Grotesk'`)])}catch(e){}try{await document.fonts.ready}catch(e){}
 g.fillStyle='#0a0c10';g.fillRect(0,0,1080,1350);const gr=g.createRadialGradient(940,120,0,940,120,780);gr.addColorStop(0,ac+'40');gr.addColorStop(1,ac+'00');g.fillStyle=gr;g.fillRect(0,0,1080,1350);
 g.fillStyle=ac;g.fillRect(88,88,64,8);
 const lab=(p._k=='lessons'?subjOf(p):p._tl?'Timeless':t.n)||'Sutras';g.font=`800 28px ${ff}`;g.fillText(String(lab).toUpperCase(),88,148);
 /* card picture drawn cleanly on the share card */
 const artImg=await svgToImg(p,ac);let y=210;
 if(artImg){const px=88,pw=904,ph=460;g.save();g.beginPath();if(g.roundRect)g.roundRect(px,y,pw,ph,24);else g.rect(px,y,pw,ph);g.clip();g.fillStyle='#0b0d10';g.fillRect(px,y,pw,ph);g.drawImage(artImg,px,y,pw,ph);g.restore();g.strokeStyle='#2f3336';g.lineWidth=2;g.beginPath();if(g.roundRect)g.roundRect(px,y,pw,ph,24);else g.rect(px,y,pw,ph);g.stroke();y+=ph+56}
 else y=260;
 /* one-line idea (take or hook, falling back to title/lines) */
 const idea=unmk(p.take||p.hook||(p.lines&&p.lines.length?p.lines.join(' / '):p.t||''));
 g.fillStyle='#eef2f8';g.font=`700 54px ${FR}`;for(const l of wrapTxt(g,idea,904,4)){g.fillText(l,88,y);y+=68}
 if(p.t&&unmk(p.t)!==idea&&y<1090){y+=22;g.fillStyle='#9aa5b1';g.font=`600 32px ${ff}`;for(const l of wrapTxt(g,unmk(p.t),904,2)){g.fillText(l,88,y);y+=42}}
 if(p.tp=='veda'&&p.vr&&(p.vr.dv||[]).length&&y<1080){y+=24;g.fillStyle='#ffd9a3';g.font=`500 38px ${DV}`;for(const l of p.vr.dv.slice(0,2)){g.fillText(l,88,y);y+=54}}
 g.fillStyle='#2f3336';g.fillRect(88,1208,904,2);
 const link=(location.host+location.pathname).replace(/\/$/,'')+'#p='+encodeURIComponent(p.id||'');
 const shortLink=link.length>46?(location.host+location.pathname).replace(/\/$/,''):link;
 g.font=`500 26px ${ff}`;const hw=Math.min(720,g.measureText(shortLink).width+40);
 g.strokeStyle='#3a3f44';g.lineWidth=2;g.beginPath();if(g.roundRect)g.roundRect(88,1232,hw,50,25);else g.rect(88,1232,hw,50);g.stroke();g.fillStyle='#aab4be';g.fillText(shortLink,108,1266);
 g.fillStyle='#eef2f8';g.font=`700 28px ${ff}`;g.textAlign='right';g.fillText('Sutras',916,1266);
 g.fillStyle=ac;g.font=`600 54px ${DV}`;g.fillText('सू',992,1274);g.textAlign='left';
 let blob=await new Promise(r=>C.toBlob(r,'image/png')),ext='png';
 if(!blob||blob.size>=295*1024){blob=await new Promise(r=>C.toBlob(r,'image/jpeg',0.84));ext='jpg'}
 if(blob&&blob.size>=295*1024){blob=await new Promise(r=>C.toBlob(r,'image/jpeg',0.72));ext='jpg'}
 if(!blob)return null;
 const url=location.origin+location.pathname+'#p='+encodeURIComponent(p.id);
 const file=new File([blob],'sutras-'+(p.key||'card')+'.'+ext,{type:blob.type});
 return {blob,file,url,width:C.width,height:C.height,size:blob.size,type:blob.type}}
async function sharePic(p){const res=await buildShareBlob(p);if(!res){if(typeof share=='function')return share(p);toast('Couldn’t draw the picture');return}
 try{if(navigator.canShare&&navigator.canShare({files:[res.file]})){await navigator.share({files:[res.file],title:unmk(p.t||''),text:res.url});return}}catch(e){if(e&&e.name=='AbortError')return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(res.blob);a.download=res.file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Picture saved to your downloads')}catch(e){if(typeof share=='function')share(p)}}
{const _o=mshOpen;mshOpen=function(p,from){_o(p,from);const s=msh.querySelector('[data-mo="share"]');if(s&&!msh.querySelector('[data-mo="pic"]'))s.insertAdjacentHTML('afterend',mshRow('pic','image','Share as a picture','A clean image of this card, with a link back'))}}
msh.addEventListener('click',e=>{const b=e.target.closest('[data-mo="pic"]');if(!b)return;e.stopImmediatePropagation();const p=mshP;mshClose();if(p)setTimeout(()=>sharePic(p),60)},true);
