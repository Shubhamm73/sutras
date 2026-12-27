/* ---------- the new Sutras comes in as a cloth (the Android app only; 52 uses it). Bare threads hang from a string; as the file arrives a shuttle
   weaves it in, row by row, with सूत्र in the ground's own colour. When the last row is in, the word takes the light. The cloth and the number are
   one value, and it never passes what has truly arrived. The same loom as the day's cloth (24): a worker draws it once, the page only uncovers it ---------- */
function LOOMW(){
 const hash=(i,j)=>((i*73856093^j*19349663)>>>0)%97/97;
 onmessage=async e=>{const m=e.data;try{const{nx,ny,p,dp,lt,tw:TW,th:TH,rows,split,wh,ww,bx,by}=m,W=nx*p,H=ny*p;
  const fig=await Promise.all(m.imgs.map(async u=>{const b=await createImageBitmap(await(await fetch(u)).blob()),c=new OffscreenCanvas(TW,TH),q=c.getContext('2d',{willReadFrequently:true}),k=Math.min((TW-9)/b.width,(TH-9)/b.height),w=b.width*k,h=b.height*k;q.imageSmoothingQuality='high';q.drawImage(b,(TW-w)/2,(TH-h)/2,w,h);const d=q.getImageData(0,0,TW,TH).data,a=new Float32Array(TW*TH),l=new Float32Array(TW*TH);for(let i=0;i<a.length;i++){a[i]=d[i*4+3]/255;l[i]=d[i*4]/255}return{a,l}}));
  /* the word, as threads */
  const wc=new OffscreenCanvas(ww,wh),wq=wc.getContext('2d',{willReadFrequently:true});wq.drawImage(m.word,0,0,ww,wh);const wa=wq.getImageData(0,0,ww,wh).data,wx=Math.round((nx-ww)/2),wy=by+split*TH;
  const at=[],dots=[],in0=bx+3,inw=nx-2*in0;let k=0;rows.forEach((n,r)=>{const y=by+r*TH+(r>=split?wh:0);for(let c=0;c<n;c++)at.push({x:Math.round(in0+inw*(c+.5)/n-TW/2),y,f:fig[k++]});if(r!=split-1&&r<rows.length-1)for(let c=1;c<n;c++)dots.push([Math.round(in0+inw*c/n),y+TH])});
  const G=lt?[184,116,22]:[255,212,142],K=lt?[250,241,224]:[74,54,32],R=lt?[170,116,48]:[214,162,88],P=[];for(let i=0;i<p;i++){const t=(i+.5)/p*2-1;P.push(Math.sqrt(Math.max(0,1-t*t*.84)))}
  const pick=(i,j)=>{for(const t of at)if(j>=t.y&&j<t.y+TH&&i>=t.x&&i<t.x+TW)return t};
  const paint=lit=>{const o=new Uint8ClampedArray(W*H*4);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const h=hash(i,j),ex=Math.min(i,nx-1-i),ey=Math.min(j,ny-1-j);let c=K,l=lt?.93+h*.045:.46+h*.09,weft=(i+j)%2;
   const inW=i>=wx&&i<wx+ww&&j>=wy&&j<wy+wh,wv=inW?wa[((j-wy)*ww+i-wx)*4+3]/255:0;
   if(ex<bx||ey<by-3){const z=Math.min(ex,ey),along=ex<ey?j:i;if(z==1||z==bx-2){c=G;l=.86+h*.1;weft=1}else if(z>2&&z<bx-3){const q=Math.abs((along%8)-4),s=Math.abs(z-(bx-1)/2);if(q+s<2.3){c=R;l=.84+h*.12;weft=1}}}
   else if(wv>.46){/* the word: in the ground's own colour until the last row is in, then gold */
    if(lit){c=G;l=lt?.86+h*.05:1.16+h*.08;weft=(i+2*j)%5?1:0}else{l=lt?.80+h*.03:.80+h*.08;weft=1}}
   else{const t=pick(i,j),x=t?i-t.x:0,y=t?j-t.y:0,a=t&&t.f?t.f.a[y*TW+x]:0;
    if(a>.42){c=G;const v=t.f.l[y*TW+x];l=(.80+Math.min(.30,v*.7)+.08*(1-y/TH))*(.95+h*.07);if(lt)l=1.06-.32*v+h*.05;weft=(i+2*j)%5?1:0}
    else if(dots.some(d=>Math.abs(i-d[0])+Math.abs(j-d[1])<2)){c=R;l=.7;weft=1}}
   const x0=i*p,y0=j*p;for(let y=0;y<p;y++)for(let x=0;x<p;x++){const f=lt?(c==K?.9+.1*(weft?P[y]:P[x]):weft?.58+.42*P[y]:.66+.34*P[x]):weft?(c==K?P[y]:.3+.7*P[y])*(.86+.14*P[x]):P[x]*(.8+.2*P[y])*(c==G?.62:.5),q=((y0+y)*W+x0+x)*4,g=l*f;o[q]=c[0]*g;o[q+1]=c[1]*g;o[q+2]=c[2]*g;o[q+3]=255}}
   const C=new OffscreenCanvas(W,H);C.getContext('2d').putImageData(new ImageData(o,W,H),0,0);return C.transferToImageBitmap()};
  const a=paint(0),b=paint(1);postMessage({a,b,wy:wy*p,wh:wh*p},[a,b])}catch(x){postMessage({err:String(x&&x.stack||x)})}}}

/* o: el, its canvas, lt, sat (the clock's height), rm (no movement), tick(x,stage), done() when the last row is in */
const LOOM=(()=>{
 const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>1-Math.pow(1-cl(t),3),io=t=>{t=cl(t);return t*t*(3-2*t)};
 let S=null;
 const FIG='temple elephant lantern anchor butterfly kettle key quill trophy candle bell gift crown cup hourglass scooter'.split(' ');
 function mount(o){
  const el=o.el,cv=el.querySelector('canvas'),W=el.clientWidth,H=el.clientHeight,dp=Math.min(3,Math.max(1,devicePixelRatio||1)),p=Math.max(2,Math.round(1.4*dp)),lt=!!o.lt;
  /* the words stand below, or beside on a low screen; the cloth takes what is left */
  const side=H<560,cwid=side?Math.min(W*.42,380):Math.min(W-56,420),bx=9,by=12,per=4,top=o.sat+34,room=side?H-top-44:H-top-262-o.sab;let nx=Math.floor(cwid*dp/p),TW,TH,wh,ww,R;
  for(;;){TW=Math.min(74,Math.floor((nx-2*bx-6)/per));TH=Math.round(TW*.9);wh=Math.round(nx*.42);ww=Math.round(nx*.8);R=cl(Math.floor((room*dp/p-wh-2*by)/TH),2,4)&~1;if((TH*R+wh+2*by)*p/dp<=room||nx<130)break;nx=Math.floor(nx*.94)}
  const rows=Array(R).fill(per),split=R/2,ny=TH*R+wh+2*by,cw=nx*p/dp,ch=ny*p/dp,cx=side?W*.27-cw/2:(W-cw)/2;
  cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);
  const N=Math.round(cw/5.2),rnd=i=>{const v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)};
  const me=S={o,cv,x:cv.getContext('2d'),dp,W,H,p,lt,top,cx,cw,ch,a:null,b:null,side,
   warp:Array.from({length:N+1},(_,i)=>({x:i*cw/N,a:rnd(i),b:rnd(i+99),c:rnd(i+500)})),
   t0:performance.now(),st:'ready',tt:0,x_:0,v:0,to:0,beat:0,fell:0,lit:0,fin:0,raf:0,born:0};
  go();let w=null;(async()=>{
   await document.fonts.load('600 100px DV','सूत्र');
  const wc=new OffscreenCanvas(ww*4,wh*4),q=wc.getContext('2d');let fs=wh*4*.62;q.font=`600 ${fs}px DV`;let m=q.measureText('सूत्र');const k=Math.min(ww*4*.96/m.width,wh*4*.80/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));fs*=k;q.font=`600 ${fs}px DV`;m=q.measureText('सूत्र');q.fillText('सूत्र',(ww*4-m.width)/2,(wh*4+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  const word=wc.transferToImageBitmap();w=new Worker(URL.createObjectURL(new Blob(['('+LOOMW.toString()+')()'],{type:'text/javascript'})));
  const r=await new Promise((y,n)=>{w.onmessage=e=>e.data.err?n(e.data.err):y(e.data);w.postMessage({nx,ny,p,dp,lt,tw:TW,th:TH,rows,split,wh,ww,bx,by,imgs:FIG.slice(0,R*per).map(n=>new URL('art/p/'+n+'.webp',location.href.split(/[?#]/)[0]).href),word},[word])});
   if(S!==me){w.terminate();return}Object.assign(S,{a:r.a,b:r.b});go()})().catch(()=>{if(S===me){S.no=1;go()}});
  return{side,set,to:v=>{S.to=Math.max(S.to,v);go()},stop:()=>{/* not before: on Android the pictures a worker made go with it */if(w)w.terminate();cancelAnimationFrame(me.raf);if(S===me)S=null;for(const b of[me.a,me.b])b&&b.close&&b.close()}}}
 /* one loop; it stops by itself when nothing moves */
 const go=()=>{if(S&&!S.raf){S.last=0;S.raf=requestAnimationFrame(frame)}};
 function set(st){S.st=st;S.tt=performance.now();if(st=='run'){S.pk=-1;S.x_=S.v=S.to=0;S.lit=0;S.fin=0}/* what was woven before: it hangs there, finished */if(st=='hung'){S.st='done';S.x_=100;S.lit=1;S.fin=-1e5}go()}
 /* the number and the cloth are one value: it follows what has truly arrived, never passes it, and never goes faster than an eye can follow */
 function step(d){if(S.st!='run'||!S.a&&!S.no)return;if(S.o.rm)S.x_=S.to;const top=S.to>=100?40:46,want=Math.min(top,(S.to-S.x_)*(S.to>=100?3.2:2.2)+(S.to>S.x_?1.5:0));S.v+=(want-S.v)*Math.min(1,d*5);S.x_=Math.min(S.to,S.x_+Math.max(0,S.v)*d);if(S.to>=100&&S.x_>99.85){S.x_=100;S.st='done';S.fin=S.tt=performance.now();if(S.o.rm){S.lit=1;S.fin=-1e5}S.o.done&&S.o.done()}}
 function frame(n){S.raf=0;const d=S.last?Math.min(.05,(n-S.last)/1000):0;S.last=n;step(d);S.beat+=d*(S.st=='run'?1.15+Math.min(1,S.v/40)*.75:0);const me=S,busy=draw(n,S.o.rm);S.o.tick&&S.o.tick(S.x_,S.st);if(S!==me)return;if(S&&busy)S.raf=requestAnimationFrame(frame)}
 function draw(n,still){const{x,dp,W,H,lt,top,cx,cw,ch,p}=S,age=(n-S.t0)/1000,ts=(n-S.tt)/1000,f=S.x_/100,run=S.st=='run',done=S.st=='done'&&f>=1,slack=S.st=='ready'||S.st=='bad';
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S.cv.width,S.cv.height);x.setTransform(dp,0,0,dp,0,0);
  const inn=still?1:ease(age/1.1),fin=S.fin?(n-S.fin)/1000:-1,tight=slack?(S.st=='bad'?1-io(ts/.9):0):io(ts/.45)*.9,tw=run||S.st=='done'?Math.exp(-ts*5)*Math.sin(ts*46)*1.6:0;
  /* light behind the cloth */
  const gl=.10*inn+.10*f+(done?.16*ease(fin/1.2):0),gy=top+ch*(.12+.8*f-(done?.42*io(fin/1.2):0));let g=x.createRadialGradient(W/2,gy,0,W/2,gy,cw*.95);const gc=lt?'214,150,60':'214,146,62';g.addColorStop(0,`rgba(${gc},${gl*(lt?.8:1)})`);g.addColorStop(1,`rgba(${gc},0)`);x.fillStyle=g;x.fillRect(0,0,W,H);
  const px=v=>Math.round(v*dp)/dp,y0=px(top),X0=px(cx),yf=y0+ch*f,end=y0+ch+Math.max(26,S.side?0:(H-248-S.o.sab-(y0+ch))*.9),th=lt?'138,90,30':'233,197,144';
  /* the string it hangs from */
  x.lineCap='round';for(let i=0;i<3;i++){x.beginPath();x.strokeStyle=`rgba(${lt?'138,84,24':'246,211,160'},${[.95,.7,.5][i]*inn})`;x.lineWidth=[1.5,1.1,.8][i];const L=W*inn;for(let q=0;q<=L;q+=6){const Y=y0-9+Math.sin(q/27+i*2.4)*[.7,1,1.6][i]*(.6+.4*Math.sin(q/61))+(i?0:0);q?x.lineTo(q,Y):x.moveTo(q,Y)}x.stroke()}
  const pass=S.beat,pk=Math.floor(pass),u=pass-pk,right=pk%2==0,sx=cx+cw*(right?u:1-u),band=run&&!still?Math.min(15,2+S.v*.36)*Math.min(1,f*14)*Math.min(1,(1-f)*14):0,_=(S.pk!==pk&&!still?(S.pk=pk,S.flip=yf):0),lo_=still?yf-band:Math.min(yf,Math.max(S.flip||0,yf-band)),fellAt=X=>run&&(right?X>sx:X<sx)?lo_:yf;
  /* the bare threads. They hang a little loose until the weaving starts, and are pulled straight then */
  for(const w of S.warp){const drop=still?1:ease((age-.25-w.a*.35)/1.0);if(drop<=0)continue;const Xw=cx+w.x,a=(1-tight)*(1.6+w.b*3.4)*(w.c>.5?1:-1),len=(end-y0+(1-tight)*(w.a-.5)*34)*drop,yb=y0+len,ys=Math.min(yb,Math.max(y0-9,f>0?fellAt(Xw)-1:0)),br=still?0:Math.sin(n/2600+w.b*6)*(1-tight)*.8;
   x.beginPath();x.moveTo(Xw,ys);const m1=(yb-ys)/3;x.bezierCurveTo(Xw+a+br+tw*(w.b-.5)*2,ys+m1,Xw-a*.8-br-tw*(w.b-.5)*2,ys+2*m1,Xw+(1-tight)*(w.c-.5)*3+br,yb);x.lineWidth=.8;
   const fade=x.createLinearGradient(0,y0,0,end+8);const al=(.24+.3*w.a)*(done?Math.max(0,1-fin/.6):1);fade.addColorStop(0,`rgba(${th},${al*1.25})`);fade.addColorStop(Math.min(.9,(ch+4)/(end+8-y0)),`rgba(${th},${al*.8})`);fade.addColorStop(1,`rgba(${th},0)`);x.strokeStyle=fade;x.stroke();
   /* its loop over the string */
   if(w.c>.0&&age>.2){x.beginPath();x.moveTo(Xw-1.3,y0+1);x.quadraticCurveTo(Xw-1.8,y0-10,Xw,y0-11);x.quadraticCurveTo(Xw+1.8,y0-10,Xw+1.2,y0+1);x.strokeStyle=`rgba(${th},${.55*drop})`;x.stroke()}}
  /* the cloth so far. The shuttle lays each band: behind it the row is in, ahead of it not yet */
  if(f>0){x.save();x.beginPath();x.moveTo(X0-1,y0);x.lineTo(X0+cw+1,y0);
   if(run){const hi=yf,lo=lo_;x.lineTo(X0+cw+1,right?lo:hi);x.lineTo(sx,right?lo:hi);x.lineTo(sx,right?hi:lo);x.lineTo(X0-1,right?hi:lo)}else{x.lineTo(X0+cw+1,yf);x.lineTo(X0-1,yf)}x.closePath();x.clip();
   x.imageSmoothingEnabled=false;if(S.a)x.drawImage(S.a,X0,y0,cw,ch);
   /* the word takes the light, from one side to the other */
   if(done||S.lit){const l=S.lit||cl((fin-.12)/1.05),sk=cw*.35,E=-sk+(cw+2*sk)*io(l);x.save();x.beginPath();x.moveTo(X0,y0);x.lineTo(X0+E+sk/2,y0);x.lineTo(X0+E-sk/2,y0+ch);x.lineTo(X0,y0+ch);x.closePath();x.clip();if(S.b)x.drawImage(S.b,X0,y0,cw,ch);x.restore();
    if(l<1){x.globalCompositeOperation=lt?'overlay':'lighter';const G=x.createLinearGradient(X0+E-46,y0,X0+E+34,y0+22);G.addColorStop(0,'rgba(255,214,150,0)');G.addColorStop(.6,'rgba(255,220,160,.42)');G.addColorStop(1,'rgba(255,214,150,0)');x.fillStyle=G;x.save();x.transform(1,0,-sk/ch,1,sk/ch*(y0+ch/2),0);x.fillRect(X0-60,y0,cw+120,ch);x.restore();x.globalCompositeOperation='source-over'}}
   /* the rows that have just gone in are still warm */
   if(run){x.globalCompositeOperation=lt?'multiply':'lighter';const G=x.createLinearGradient(0,yf-30,0,yf);G.addColorStop(0,'rgba(255,190,110,0)');G.addColorStop(1,lt?'rgba(240,190,110,.4)':'rgba(255,190,110,.20)');x.fillStyle=G;x.fillRect(X0,yf-30,cw,30);x.globalCompositeOperation='source-over'}
   x.restore();
   if(run&&f<1&&!still){/* the shuttle and its thread */
    const sy=(yf+lo_)/2,dir=right?1:-1,vis=Math.min(1,Math.sin(Math.PI*cl(u))*4);const G=x.createRadialGradient(sx,sy,0,sx,sy,24);G.addColorStop(0,`rgba(255,214,150,${(lt?.28:.30)*vis})`);G.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=G;x.fillRect(sx-36,sy-36,72,72);
    x.beginPath();const edge=right?X0:X0+cw;x.moveTo(edge,yf);x.quadraticCurveTo((edge+sx)/2,yf+1.5,sx-dir*13,sy+2);x.strokeStyle=lt?'rgba(138,84,24,.9)':'rgba(255,226,180,.95)';x.lineWidth=1.3;x.stroke();
    x.save();x.translate(sx,sy);x.scale(dir,1);x.globalAlpha=Math.max(.25,vis);const B=x.createLinearGradient(0,-4,0,4);B.addColorStop(0,lt?'#B97A32':'#FFE9C6');B.addColorStop(1,lt?'#6E430F':'#C98C3F');x.fillStyle=B;x.beginPath();x.moveTo(-15,0);x.quadraticCurveTo(-6,-4.6,4,-3.6);x.quadraticCurveTo(11,-2.4,17,0);x.quadraticCurveTo(11,2.4,4,3.6);x.quadraticCurveTo(-6,4.6,-15,0);x.fill();x.fillStyle=lt?'rgba(255,240,215,.75)':'rgba(70,42,10,.7)';x.beginPath();x.ellipse(-1,0,5.5,1.3,0,0,TAU);x.fill();x.restore()}
   /* the fringe, knotted once the last row is in */
   if(done){const T=Math.round(cw/11),t=cw/T,e=ease(fin/.7);x.lineWidth=.95;for(let i=0;i<T;i++){const c=cx+(i+.5)*t,Y=y0+ch,kn=Y+6.5*e;for(let q=-2;q<=2;q++){x.strokeStyle=`rgba(${th},${[.95,.75,.9,.7,.95][q+2]*e})`;x.beginPath();x.moveTo(c+q*t*.2,Y-1);x.quadraticCurveTo(c+q*t*.16,Y+3,c+q*.35,kn);x.quadraticCurveTo(c+q*.9,kn+4*e,c+q*1.5+Math.sin(i*7+q)*.8,Y+(17+Math.sin(i*5+q*3)*2)*e);x.stroke()}x.fillStyle=`rgba(${th},${e})`;x.beginPath();x.ellipse(c,kn,1.9,2,0,0,TAU);x.fill()}}}
  /* the loose end, alight, that asks to be pulled */
  if(slack||(run&&ts<.5)){const go_=slack?0:ease(ts/.5),drop=still?1:ease((age-.7)/1.2),ph=still?1:n/1500,Lx=W/2,Y1=y0-9,Y2=Y1+(ch+48)*drop*(1-go_);if(Y2>Y1+2){const sw=Math.sin(ph)*5;x.beginPath();x.moveTo(Lx,Y1);x.bezierCurveTo(Lx-7+sw*.2,Y1+(Y2-Y1)*.35,Lx+9+sw*.6,Y1+(Y2-Y1)*.7,Lx+sw,Y2-14);x.bezierCurveTo(Lx+sw-3,Y2-5,Lx+sw-1,Y2+3,Lx+sw+6,Y2+7);x.lineWidth=5;x.strokeStyle=lt?'rgba(214,150,60,.16)':'rgba(244,163,64,.16)';x.stroke();x.lineWidth=1.7;x.strokeStyle=lt?'#9A5A10':'#FFD79A';x.stroke()}}
  return run||!still&&(slack||(done?fin<2.6:ts<3)||age<1.4)}
 return{mount}})();
