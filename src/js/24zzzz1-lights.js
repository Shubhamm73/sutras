/* ---------- The light of a post (24 Dec; DATA-SPEC 6.8) ----------
   Every post has a scene: a few drawn layers in the story's own colour that move at their own speed as he scrolls. They are
   drawn each morning by scripts/draw_lights.py and kept as one small file a post (data/lights/DATE/KEY.HASH.sl), named by the
   day's index (data/lights/DATE.json; library.json for the timeless library). This file only finds and shows them:
     lightOf(p)   {k: colour, f: file, t: its thing, v: the figures it shows}; a colour always, a file when there is one
     sceneB(p)    the scene's box, its height fixed from the start, with the colour's own glow inside it
     sceneIn(el)  watches the boxes inside el: layers go in shortly before a box is on screen, and out again far away
   No index, no file, no network, or a browser without scroll timelines: the glow stays, in the post's colour. Never a gap. */
const LGT={ix:{},buf:new Map(),on:new Set(),q:[],busy:false};
const LGC={news:'#7E9FB8',world:'#46B3AC',markets:'#3FC58F',poem:'#F2934A',veda:'#F6B53C',meme:'#B07AA6',wow:'#F6B53C'},LGCL=['#9CCBE0','#EFB765','#58B98F','#DE7F92','#D98552','#9A8AD0','#46B3AC','#D9A441'];
const lightKey=p=>p.key||String(p.id||'').replace(/^wow:(\d{4}-\d\d-\d\d):(\d+)$/,'wow-$2').replace(/^meme:\d{4}-\d\d-\d\d:/,'');
const lightDay=p=>/^\d{4}-\d\d-\d\d$/.test(p.d||'')?p.d:p._tl||p._lib?'library':'';
function lightLoad(d){if(!d||LGT.ix[d])return LGT.ix[d]&&LGT.ix[d].then?LGT.ix[d]:Promise.resolve(LGT.ix[d]);
 return LGT.ix[d]=fetch('data/lights/'+d+'.json').then(r=>r.ok?r.json():null).then(j=>LGT.ix[d]=j&&j.c?j:{c:{}},()=>{delete LGT.ix[d];return null})}
function lightOf(p){if(!p)return {k:'#8E8B86'};const d=lightDay(p),I=LGT.ix[d],e=I&&I.c&&(I.c[lightKey(p)]||null);
 if(e)return {k:e.k,f:e.f?'data/lights/'+d+'/'+e.f:'',t:e.t||'',v:Array.isArray(e.v)?e.v:null};
 return {k:typeof toneOf=='function'&&toneOf(p)=='grim'?'#8E8B86':LGC[p.tp]||LGCL[hsh(String(p.key||p.id||''))%LGCL.length],f:'',t:'',v:null}}
const sceneB=(p,x='')=>{const L=lightOf(p);return `<div class="scw${x?' '+x:''}"><div class="sc" data-ld="${esc(lightDay(p))}" data-lk="${esc(lightKey(p))}" style="--c:${esc(L.k)}" aria-hidden="true"></div></div>`};
/* one file: a length, the list of layers, then the pictures one after another */
function lightOpen(ab){const n=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n)));if(h.v!==1||!Array.isArray(h.l))throw 0;return {h,at:4+n,ab}}
function lightGet(u){let x=LGT.buf.get(u);if(x){LGT.buf.delete(u);LGT.buf.set(u,x);return x}
 x=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(lightOpen);x.catch(()=>LGT.buf.delete(u));LGT.buf.set(u,x);
 if(LGT.buf.size>60)LGT.buf.delete(LGT.buf.keys().next().value);return x}
const lgN=/^[-\w().,%\s]*$/,lgS=v=>typeof v=='string'&&lgN.test(v)?v:'none';
function lightHTML(o,urls){const {h}=o,W=h.w||412,H=h.h||300,pc=(v,t)=>(v/t*100).toFixed(2)+'%';
 return h.l.map((d,i)=>{const z=String(d.z||'').replace(/[^a-z0-9 ]/g,''),r=String(d.r||'').replace(/[^a-z]/g,''),b=d.b.map(Number),wp=/\bwp\b/.test(z);
  const st=`left:${pc(b[0],W)};top:${pc(b[1],H)};width:${pc(b[2],W)};height:${pc(b[3],H)};--a:${lgS(d.a||'none')};--b:${lgS(d.e||'none')}${d.m?`;--m:${lgS(d.m)}`:''}${d.og?`;transform-origin:${+d.og[0]}% ${+d.og[1]}%`:''}`;
  const im=`<img src="${urls[i]}" alt="" draggable="false" decoding="async">`;
  return `<div class="l ${z}${d.m?' m3':''}${r?' r-'+r:''}" style="${st}">${wp?`<div class="wo"><div class="wi">${im}</div></div>`:im}</div>`}).join('')}
/* the words and figures over a scene that shows numbers, standing where lights/special.py drew the bars (same sums as layout() there) */
function lightLabel(t,v){if(!Array.isArray(v)||!v.length)return '';const nm=x=>esc(String(x[0]||'').slice(0,18)),W=412,H=300;
 if(t=='bars'){const y=v.map(x=>+x[1]||0),up=Math.max(0,...y),dn=Math.max(0,...y.map(x=>-x)),k=164/Math.max(up+dn,.01),gr=62+(up?up*k:-10),st=Math.min(95,380/v.length),x0=206-st*v.length/2;
  return `<div class="scl bars">${v.map((x,i)=>{const h=Math.max(3,Math.abs(y[i])*k),u=y[i]>0;return `<span class="${u?'up':'dn'}" style="left:${((x0+st*(i+.5))/W*100).toFixed(2)}%;top:${((u?gr-h:gr+h+7)/H*100).toFixed(2)}%;width:${(st/W*100).toFixed(2)}%;--g:${h.toFixed(1)}"><b>${u?'+':'\u2212'}${Math.abs(y[i]).toFixed(2).replace(/0$/,'')}%</b><em>${nm(x)}</em></span>`}).join('')}</div>`}
 if(t=='share')return `<div class="scl share"><span><b>${+v[0][1]}</b> ${nm(v[0])}</span>${v[1]?`<span><b>${+v[1][1]}</b> ${nm(v[1])}</span>`:''}</div>`;return ''}
/* the layers go in between scroll frames, already decoded, so nothing hitches as a post comes near */
async function lightPut(el){if(el._on||!el.isConnected)return;el._on=1;
 try{await lightLoad(el.dataset.ld);const I=LGT.ix[el.dataset.ld],e=I&&I.c&&I.c[el.dataset.lk];if(!e||!el.isConnected){el._on=e?0:1;return}
  el.style.setProperty('--c',e.k);if(!e.f)return;
  const o=await lightGet('data/lights/'+el.dataset.ld+'/'+e.f);if(!el.isConnected||!el._on)return;
  const urls=o.h.l.map(d=>URL.createObjectURL(new Blob([new Uint8Array(o.ab,o.at+d.o[0],d.o[1])],{type:'image/webp'})));
  const box=document.createElement('div');box.innerHTML=lightHTML(o,urls)+lightLabel(e.t,e.v);
  await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
  LGT.q.push(()=>{if(!el.isConnected||!el._on){urls.forEach(u=>URL.revokeObjectURL(u));return}
   el._u=urls;el.append(...box.children);el.classList.add('on');LGT.on.add(el)});lightFlush()
 }catch(x){el._on=0}}
function lightFlush(){if(LGT.busy||!LGT.q.length)return;LGT.busy=true;idleRun(()=>{LGT.busy=false;const f=LGT.q.shift();f&&f();lightFlush()})}
function lightOut(el){el._on=0;if(!el._u)return;el._u.forEach(u=>URL.revokeObjectURL(u));el._u=null;el.classList.remove('on');el.querySelectorAll(':scope>.l,:scope>.scl').forEach(x=>x.remove());LGT.on.delete(el)}
const lgNear=typeof IntersectionObserver=='undefined'?null:new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting)lightPut(e.target)},{rootMargin:'1300px 0px'});
const lgFar=typeof IntersectionObserver=='undefined'?null:new IntersectionObserver(E=>{for(const e of E)if(!e.isIntersecting&&e.target._on)lightOut(e.target)},{rootMargin:'4000px 0px'});
function sceneIn(root){for(const el of [...LGT.on])if(!el.isConnected)lightOut(el);if(!lgNear)return;(root||document).querySelectorAll('.sc:not([data-w])').forEach(el=>{el.dataset.w='1';lgNear.observe(el);lgFar.observe(el)})}
/* today's files, for the offline copy (24p-feel.js) */
function lightFiles(d){const I=LGT.ix[d];return I&&I.c?Object.values(I.c).filter(e=>e.f).map(e=>'data/lights/'+d+'/'+e.f):[]}
globalThis.DR_LIGHT={of:lightOf,load:lightLoad,box:sceneB,watch:sceneIn,open:lightOpen,state:()=>({on:LGT.on.size,kept:LGT.buf.size,q:LGT.q.length})};
