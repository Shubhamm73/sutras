/* ---------- the day, woven. At the end the thread hangs a small cloth from its string of beads and weaves the day into it: one figure for
   each post, gold on black. It weaves once a day, as the reader first gets there; after that the cloth is simply there.
   The figures are the pictures the scenes are made of. Not every one reads as cloth (a disc, a block), so READS holds those that do, and
   a post whose things don't gets one that stands for its kind. A sad post is left as plain cloth with a small star.
   Everything is drawn once, in a worker; the weaving only copies rows of that picture onto the page ---------- */
function WEAVEW(){
 const hash=(i,j)=>((i*73856093^j*19349663)>>>0)%97/97;
 onmessage=async e=>{const m=e.data;try{const{nx,ny,p,rows,lt,top,foot,dp}=m,W=nx*p,H=ny*p,TW=m.tw,TH=m.th;
  /* each figure as threads: how much of a cell it covers, and how light it is there */
  const fig=await Promise.all(m.names.map(async n=>{if(!n)return null;try{const b=await createImageBitmap(await(await fetch(m.art+'p/'+n+'.webp')).blob()),c=new OffscreenCanvas(TW,TH),q=c.getContext('2d',{willReadFrequently:true}),k=Math.min((TW-9)/b.width,(TH-9)/b.height),w=b.width*k,h=b.height*k;q.imageSmoothingQuality='high';q.drawImage(b,(TW-w)/2,(TH-h)/2,w,h);const d=q.getImageData(0,0,TW,TH).data,a=new Float32Array(TW*TH),l=new Float32Array(TW*TH);for(let i=0;i<a.length;i++){a[i]=d[i*4+3]/255;l[i]=d[i*4]/255}return{a,l}}catch(x){return null}}));
  const at=[],dots=[],in0=m.bx+3,inw=nx-2*in0;let k=0;rows.forEach((n,r)=>{for(let c=1;c<n&&r<rows.length-1;c++)dots.push([Math.round(in0+inw*c/n),m.by+(r+1)*TH]);for(let c=0;c<n;c++)at.push({r,x:Math.round(in0+inw*(c+.5)/n-TW/2),y:m.by+r*TH,f:fig[k++]})});
  const G=lt?[134,80,18]:[255,212,142],K=lt?[250,241,224]:[74,54,32],R=lt?[170,116,48]:[214,162,88],bx=m.bx,by=m.by,o=new Uint8ClampedArray(W*H*4),P=[];for(let i=0;i<p;i++){const t=(i+.5)/p*2-1;P.push(Math.sqrt(Math.max(0,1-t*t*.84)))}
  const pick=(i,j)=>{for(const t of at)if(j>=t.y&&j<t.y+TH&&i>=t.x&&i<t.x+TW)return t};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const h=hash(i,j),ex=Math.min(i,nx-1-i),ey=Math.min(j,ny-1-j);let c=K,l=lt?.93+h*.045:.46+h*.09,weft=(i+j)%2;
   if(ex<bx||ey<by-3){/* the edge: a line, a row of small diamonds, a line */
    const z=Math.min(ex,ey),along=ex<ey?j:i;if(z==1||z==bx-2){c=G;l=.86+h*.1;weft=1}else if(z>2&&z<bx-3){const q=Math.abs((along%8)-4),s=Math.abs(z-(bx-1)/2);if(q+s<2.3){c=R;l=.84+h*.12;weft=1}}}
   else{const t=pick(i,j),x=t?i-t.x:0,y=t?j-t.y:0,a=t&&t.f?t.f.a[y*TW+x]:0;
    if(a>.42){/* the thing itself, in the thread: its lit side brighter, so a face, a fold or a seam still shows */c=G;const v=t.f.l[y*TW+x];l=(.80+Math.min(.30,v*.7)+.08*(1-y/TH))*(.95+h*.07);if(lt)l=1.06-.32*v+h*.05;weft=(i+2*j)%5?1:0}
    else{/* a sad post keeps a small star of its own; and tiny ones sit between the figures */
     const s=t&&!t.f?Math.abs(x-(TW>>1))+Math.abs(y-(TH>>1)):99,u=dots.some(d=>Math.abs(i-d[0])+Math.abs(j-d[1])<2)?0:99;if(s<4&&s!=2){c=R;l=.8;weft=1}else if(!u){c=R;l=.7;weft=1}}}
   const x0=i*p,y0=j*p;for(let y=0;y<p;y++)for(let x=0;x<p;x++){const f=lt?(c==K?.9+.1*(weft?P[y]:P[x]):weft?.72+.28*P[y]:.80+.2*P[x]):weft?(c==K?P[y]:.3+.7*P[y])*(.86+.14*P[x]):P[x]*(.8+.2*P[y])*(c==G?.62:.5),q=((y0+y)*W+x0+x)*4,g=l*f;o[q]=c[0]*g;o[q+1]=c[1]*g;o[q+2]=c[2]*g;o[q+3]=255}}
  const C=new OffscreenCanvas(W,H);C.getContext('2d').putImageData(new ImageData(o,W,H),0,0);
  /* the warp it is woven on: loops over the string above, the bare threads, and a knotted fringe below */
  const F=new OffscreenCanvas(W,H+top+foot),x=F.getContext('2d'),sd=m.seed,rn=i=>hash(i+sd%991,sd%577);x.lineCap='round';x.strokeStyle=lt?'#8A5A1E':'#E9C590';
  for(let i=1;i<nx;i+=2){x.globalAlpha=.16+.14*rn(i);x.fillStyle=lt?'#8A5A1E':'#D9B078';x.fillRect(i*p,top,Math.max(1,p*.4),H)}
  const N=Math.round(W/dp/9),st=W/N;for(let i=0;i<=N;i++){const X=Math.min(W-dp,Math.max(dp,i*st+(rn(i*7)-.5)*2*dp));x.globalAlpha=.9;x.lineWidth=1.1*dp;x.beginPath();x.moveTo(X-1.6*dp,top+dp);x.quadraticCurveTo(X-2.2*dp,dp*2,X,dp);x.quadraticCurveTo(X+2.2*dp,dp*2,X+1.4*dp,top+dp);x.stroke()}
  const T=Math.round(W/dp/11),tw=W/T;for(let i=0;i<T;i++){const c=(i+.5)*tw,y=top+H,kn=y+foot*(.30+.07*rn(i*3));for(let q=-2;q<=2;q++){x.globalAlpha=[.95,.75,.9,.7,.95][q+2];x.lineWidth=.95*dp;x.beginPath();x.moveTo(c+q*tw*.2,y-dp);x.quadraticCurveTo(c+q*tw*.16,y+foot*.16,c+q*.35*dp,kn);x.quadraticCurveTo(c+q*.9*dp,kn+foot*.2,c+(q*1.3+(rn(i*11+q)-.5)*1.6)*dp,y+foot*(.80+.16*rn(i*13+q)));x.stroke()}x.globalAlpha=1;x.lineWidth=1.1*dp;for(let z=-1;z<=1;z++){x.beginPath();x.moveTo(c-1.7*dp,kn+z*1.1*dp+.5*dp);x.lineTo(c+1.7*dp,kn+z*1.1*dp-.5*dp);x.stroke()}}
  const a=C.transferToImageBitmap(),b=F.transferToImageBitmap();postMessage({id:m.id,a,b},[a,b])}catch(x){postMessage({id:m.id,err:String(x)})}}}
const CLOTH=(()=>{const S=t=>t.split(' '),
 READS=new Set(S('anchor ant balloon banana banyan basket bat-and-ball batter bee bell birdcage bolt brain briefcase bulb butterfly candle car cart cat chai chain chair chip clay-pot coins compass cooker couple cow crow crown cup cycle diya dog dumbbell elephant factory family-table flag flame flask flower gate gavel gears gift globe hand headphones heart helmet hourglass house kettle key king knot lantern lighthouse lock magnet magnifier medal microscope mirror molecule mosque mushrooms parent-child parliament pawn people-walking person-climb person-kurta person-low person-old person-phone person-point person-push person-read person-run person-sit person-stand person-suit person-walk pills planet pot pumpjack quill raindrop rickshaw ring robot ruins sailboat satellite scooter shirt signpost sitar speech-bubble spinning-top spool-of-thread sprout stairs steamer stumps suitcase tank tap telescope temple thermometer tiffin tooth tree trophy turtle two-masks two-talking tv virus volcano wave whale windmill window worker eye')),
 KIND={shloka:S('diya temple bell'),shastra:S('temple diya lantern'),man:S('person-climb dumbbell person-stand'),shayari:S('quill lantern candle'),poem:S('quill sailboat tree'),book:S('person-read quill spool-of-thread'),saying:S('speech-bubble gavel two-talking'),people:S('two-talking couple family-table parent-child'),ai:S('robot chip gears'),sport:S('stumps trophy bat-and-ball batter'),power:S('king crown gavel parliament'),news:S('globe signpost satellite'),world:S('tree planet molecule butterfly sprout')};
 /* one figure a post, never the same one twice while there is another */
 const figures=L=>{const used=new Set();return L.map(p=>{if(p.mood=='grim')return'';const o=sceneOf(p),W=[o.a,o.b].filter(n=>READS.has(n)),K=(KIND[p.sub]||KIND.world).filter(n=>THINGS[n]),n=W.find(x=>!used.has(x))||K.find(x=>!used.has(x))||W[0]||K[0];used.add(n);return n})};
 let w=null,id=0;const wait=new Map(),ok=typeof OffscreenCanvas!='undefined'&&typeof Worker!='undefined';
 const ask=m=>new Promise((y,n)=>{if(!w){w=new Worker(URL.createObjectURL(new Blob(['('+WEAVEW.toString()+')()'],{type:'text/javascript'})));w.onmessage=e=>{const f=wait.get(e.data.id);wait.delete(e.data.id);if(f)e.data.err?f[1](e.data.err):f[0](e.data)}}m.id=++id;wait.set(id,[y,n]);w.postMessage(m)});
 /* how much is woven at each moment: the first rows one by one, then faster than the eye can follow, then slowly to the edge */
 const done=t=>{if(t<.2)return.035*Math.pow(t/.2,1.35);const u=(t-.2)/.8;return.035+.965*(u<.5?.5*Math.pow(2*u,1.9):1-Math.pow(2-2*u,3.2)/2)};
 /* drawn while it is still a screen and a half away; woven when the reader is there */
 const io=new IntersectionObserver(E=>{for(const x of E)if(x.isIntersecting&&!x.target._m)make(x.target)},{rootMargin:'150% 0px'}),io2=new IntersectionObserver(E=>{for(const x of E)if(x.isIntersecting)start(x.target)},{rootMargin:'0px 0px -30% 0px'});
 async function make(c){c._m=1;try{const m=await ask(c._ask);if(!c._ask)return;const put=(cv,b)=>{cv.width=b.width;cv.height=b.height;return cv.getContext('2d')},[q,v]=$$('canvas',c);put(q,m.b).drawImage(m.b,0,0);m.b.close&&m.b.close();c._x=put(v,m.a);c._b=m.a;c._ok=1;if(c._old||RM.matches){c._x.drawImage(m.a,0,0);c.classList.add('hung')}else if(c._go)weave(c)}catch(e){c.hidden=true}}
 const start=c=>{if(c._go||c._old)return;c._go=1;if(c._ok&&!RM.matches)weave(c)};
 const weave=c=>{const x=c._x,b=c._b,a=c._ask,NY=a.ny,p=a.p,cw=c.clientWidth,rh=p/a.dp,sh=$('.cs',c),D=3400;ls.set('dr_woven',c._day);c.classList.add('hung','on');let t0=0,last=0,lt=0;
  const f=n=>{if(!c.isConnected)return;if(!t0){t0=n+420;lt=n}const t=Math.min(1,Math.max(0,(n-t0)/D)),r=done(t)*NY,j=r|0,fr=r-j,sp=(r-last)/Math.max(1,(n-lt)/16.7),k=last|0,W=b.width;
   if(j>k)x.drawImage(b,0,k*p,W,(j-k)*p,0,k*p,W,(j-k)*p);if(j<NY&&fr>0&&sp<1.2){const u=W*fr;j%2?x.drawImage(b,W-u,j*p,u,p,W-u,j*p,u,p):x.drawImage(b,0,j*p,u,p,0,j*p,u,p)}
   /* the end of the thread goes to and fro while a row can still be followed */
   sh.style.transform=`translate3d(${((j%2?1-fr:fr)*cw).toFixed(1)}px,${((j+.5)*rh).toFixed(1)}px,0) scaleX(${j%2?-1:1})`;sh.style.opacity=t>0&&t<1?Math.max(0,1-Math.max(0,sp-.3)):0;last=r;lt=n;
   if(t<1){requestAnimationFrame(f);return}x.drawImage(b,0,0);c.classList.remove('on');buzz(12);
   /* it swings once from its string and is still */
   const K=[];for(let i=0;i<=60;i++){const s=2.4*i/60;K.push({transform:`rotateX(${i==60?0:(-15*Math.exp(-1.9*s)*Math.sin(5.6*s)).toFixed(2)}deg)`})}$('.cw',c).animate(K,{duration:2400})};requestAnimationFrame(f)};
 /* hang it under the string: w the place, L the posts, x and W where it hangs and how wide, y where the string runs */
 const put=(w,L,day,x,W,y)=>{if(!ok||L.length<3)return;w._put=[L,day,x,W,y];const dp=Math.min(3,Math.max(1,devicePixelRatio||1)),n=Math.min(L.length,24);L=L.slice(0,n);const names=figures(L),key=[day,Math.round(W),dp,isLt()?1:0,names].join('|');let c=w._cl;
  if(!c||c._key!==key){if(c){io.unobserve(c);io2.unobserve(c)}const p=Math.max(2,Math.round(1.4*dp)),nx=Math.floor(W*dp/p),bx=9,by=12,per=Math.max(4,Math.min(6,Math.round(W/78))),R=Math.ceil(n/per),rows=Array.from({length:R},(_,i)=>Math.floor(n/R)+(i<n%R?1:0)),tw=Math.min(74,Math.floor((nx-2*bx-6)/Math.max(...rows))),th=Math.round(tw*.9),ny=th*R+2*by,top=Math.round(12*dp),foot=Math.round(20*dp),cw=nx*p/dp,ch=ny*p/dp;
   const was=c&&(c._go||c._old);c=el('cloth',`<div class="cw"><canvas class="cq"></canvas><canvas class="cv"></canvas><div class="cs"><svg width="1" height="1"><path class="y0" d="M-9 0C-4 0 3 -.6 9 -2.400"/><path class="y1" d="M-9 0C-3 .5 4 1.200 11 .6"/><path class="y2" d="M-9 0C-5 .3 1 2 5 4"/></svg></div></div>`);c.setAttribute('role','img');c.setAttribute('aria-label','The day, woven into a small cloth');c.style.cssText=`width:${cw}px;height:${ch+32}px;--ch:${ch}px`;
   c._key=key;c._day=day;c._old=was||ls.get('dr_woven','')===day;c._ask={art:new URL('art/',location.href.split(/[?#]/)[0]).href,names,nx,ny,p,rows,tw,th,bx,by,lt:isLt(),top,foot,dp,seed:hash(day)};w._cl=c;io.observe(c);io2.observe(c)}
  c.style.marginTop=y+'px';c.style.marginLeft=x+(W-parseFloat(c.style.width))/2+'px';w.append(c)};
 /* the light was changed: the same cloth, in the other colours */
 const redo=()=>{const w=$('.kn',home);if(w&&w._put){const c=w._cl;put(w,...w._put);if(c&&c!==w._cl)c.remove()}};
 return{put,redo,figures}})();
