/* ---------- scenes on the page: ask the worker, put its layers in, give them back when far away ---------- */
const LIGHTS={sun:'#F6B53C',dawn:'#F2A07A',dusk:'#F08A62',ember:'#E8703A',flame:'#F2934A',lamp:'#EFB765',gold:'#D9A441',copper:'#D98552',river:'#46B3AC',sea:'#2F93C9',ice:'#9CCBE0',rain:'#7E9FB8',steel:'#BFD3D9',moon:'#C9D2E6',leaf:'#7FB04A',moss:'#8FA05A',glass:'#58B98F',rose:'#DE7F92',plum:'#B07AA6',brick:'#C9614A',red:'#E0463C',violet:'#9A8AD0',paper:'#E3CDA4',grey:'#8E8B86'};
const HOWS=['shadow','over','opens','under','behind','inside','reaches','counts','still'],PLACES=['water','night','space','hills','desert','city','street','room','hall','stage','table','deep','field','forest','racks','doors','aurora'];
const SCN=(()=>{let w=null,n=0;const wait=new Map();
 const boot=()=>{if(w)return w;const u=URL.createObjectURL(new Blob(['('+SCENEW.toString()+')()'],{type:'text/javascript'}));w=new Worker(u);w.postMessage({init:1,art:new URL('art/',location.href.split(/[?#]/)[0]).href,things:THINGS});
  w.onmessage=e=>{const m=e.data,f=wait.get(m.id);wait.delete(m.id);if(f)m.err?f[1](m.err):f[0](m)};return w};
 const ask=(sp,box)=>new Promise((ok,no)=>{const id=++n;if(box)box._q=id;wait.set(id,[ok,no]);boot().postMessage({id,sp,lt:isLt(),dpr:Math.min(2.5,(devicePixelRatio||1)*(sp.d||1))})});
 const make=(t,b)=>{let e;if(t.b!=null){const p=b[t.b];e=document.createElement('canvas');e.width=p.width;e.height=p.height;const x=e.getContext('bitmaprenderer');if(x)x.transferFromImageBitmap(p);else e.getContext('2d').drawImage(p,0,0)}else e=document.createElement('div');
  e.className=t.c;if(t.s)e.style.cssText=t.s;for(const k of t.k)e.append(make(k,b));return e};
 return{draw:async(sp,box)=>{const m=await ask(sp,box);return make(m.t,m.b)},drop:id=>w&&wait.has(id)&&w.postMessage({drop:id}),pre:L=>boot().postMessage({pre:L}),ink:o=>new Promise((ok,no)=>{const id=++n;wait.set(id,[m=>ok(m.b),no]);boot().postMessage({id,ink:o,lt:isLt()})}),ok:typeof OffscreenCanvas!='undefined'&&typeof Worker!='undefined'}})();
/* a scene the writer named, made safe; or one the app chooses from the words, the subject and the mood (12-pick.js) */
const thingOK=n=>typeof n=='string'&&THINGS[n];
/* a wide thing (a crowd, a train) is a smudge inside somebody's chest: it is their shadow instead */
const insideWay=o=>{const t=THINGS[o.b];return!INSIDE.has(o.a)?'opens':t&&t[0]/t[1]>2.25?'shadow':'inside'};
function sceneOf(p){const s=isObj(p.scene)?p.scene:null,k=pickScene(p),L=n=>LIGHTS[n]?n:null;let o;
 if(p.ph){const g=p.mood=='grim';o={how:!g&&s&&thingOK(s.b)?'lift':'look',b:s&&s.b,light:L(s&&s.light)||k.light,light2:L(s&&s.light2)||k.light2,focus:!g&&s&&Array.isArray(s.focus)&&s.focus.every(x=>+x>=0&&+x<=100)?s.focus.map(Number):[50,p.ph.h>p.ph.w*1.05?22:42],at:!g&&!!s&&Array.isArray(s.focus)&&s.focus.every(x=>+x>=0&&+x<=100),u:p.ph.u,alt:p.ph.alt}}
 else if(p.mood=='grim')o={how:'still',a:s&&thingOK(s.a)?s.a:k.a,light:'grey',light2:'grey',place:s&&PLACES.includes(s.place)?s.place:'hills'};
 else if(s&&HOWS.includes(s.how)&&thingOK(s.a)&&(thingOK(s.b)||s.how=='counts'||s.how=='still'))o={how:s.how,a:s.a,b:s.b,n:Math.max(0,+s.n|0)||1,of:Math.min(20,Math.max(2,+s.of|0||10)),light:L(s.light)||k.light,light2:L(s.light2)||L(s.light)||k.light2,place:PLACES.includes(s.place)?s.place:'table'};
 else o={...k,...(s&&thingOK(s.a)?{a:s.a}:{}),...(s&&thingOK(s.b)?{b:s.b}:{}),light:L(s&&s.light)||k.light,light2:L(s&&s.light2)||k.light2};
 if(o.how=='inside')o.how=insideWay(o);if(o.how=='counts')o.n=Math.min(o.n,o.of);
 o.seed=hash(p.key||p.id||'x')%1e9;return o}
/* the movement: scroll-tied styles where the browser has them, the same keyframes stepped from the scroll where it hasn't */
const SDA=CSS.supports('animation-timeline:view()')&&CSS.supports('timeline-scope:--a');
document.documentElement.classList.add(SDA?'sda':'nosda');
const COL=(e,o)=>{e.style.setProperty('--c1',LIGHTS[o.light]||'#8E8B86');e.style.setProperty('--c2',LIGHTS[o.light2]||LIGHTS[o.light]||'#8E8B86')};
/* fills one stage. o: the scene; the box keeps its size before, during and after, so nothing ever jumps */
async function fill(box,o){if(box._o===o&&(box._on||box._busy))return;box._o=o;box._busy=1;box._alt=0;const mine=box._n=(box._n||0)+1;
 try{let st;
  if(o.u){st=o.how=='lift'?await SCN.draw(o,box):el('st w-look');const w=el('sl ph'),m=new Image;m.alt=o.alt||'';m.decoding='async';m.draggable=false;m.referrerPolicy='no-referrer';w.style.setProperty('--fx',o.focus[0]+'%');w.style.setProperty('--fy',o.focus[1]+'%');m.style.objectPosition=o.focus[0]+'% '+o.focus[1]+'%';w.append(m);
   const ok=new Promise((y,n)=>{m.onload=y;m.onerror=n});m.src=o.u;
   /* lift: the photo's upper half stays, its lower half melts into the light, and the writer's thing rises in front of it */
   if(o.how=='lift'){const w2=w.cloneNode(true);w2.classList.add('ph2');st.firstElementChild.after(w2)}
   st.append(w,el('sl hush'));
   const real=st,ro=o;
   try{await Promise.race([ok,new Promise((_,n)=>setTimeout(n,1500))]);if(m.decode)await m.decode()}catch(e){/* no photo, or a slow one: the scene the app would have drawn stands in. A late photo takes its place only while nobody is looking */
    ok.then(()=>m.decode?m.decode():0).then(()=>{const put=()=>{if(mine!==box._n||!box.isConnected)return;const r=box.getBoundingClientRect();if(box._un?box._un():r.bottom<0||r.top>innerHeight){COL(box.closest('[data-id]')||box,ro);box._alt=0;box.replaceChildren(real);box._in&&box._in();box._re&&box._re()}else setTimeout(put,900)};put()}).catch(()=>{});
    o={...pickScene(box._p||{sub:'news',top:''}),seed:1};if(thingOK(ro.b)){o.b=ro.b;o.light2=ro.light2;if(o.how=='counts'||o.how=='still')o.how='over'}if(o.how=='inside')o.how=insideWay(o);COL(box.closest('[data-id]')||box,o);st=await SCN.draw(o,box);if(mine===box._n)box._alt=1}}
  else st=await SCN.draw(o,box);
  if(mine!==box._n)return;box.replaceChildren(st);box._in&&box._in();box._on=1;st.animate&&!RM.matches&&st.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})}
 catch(e){if(mine===box._n){box.replaceChildren(el('st w-none'));box._on=1}}
 finally{if(mine===box._n)box._busy=0}}
const empty=box=>{if(!box._on&&!box._busy)return;box._n=(box._n||0)+1;box._on=box._busy=0;if(box._q){SCN.drop(box._q);box._q=0}box._o=null;box.replaceChildren()};
