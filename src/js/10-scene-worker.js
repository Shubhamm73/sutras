/* ---------- SCENES: an ordinary thing and its underside, drawn on the phone from small grey pictures (art/) and one colour.
   This whole function runs in a worker, so drawing never costs a scroll frame. It answers with a small tree of layers
   (class, box, picture); 11-scene.js puts them on the page and 20-scene.css holds every movement (transform and opacity only).
   Names a writer may use: lib/scenes.json. How each way opens: the build folder's SCENES.md, now docs/SCENES.md. ---------- */
function SCENEW(){
const SW=412,SH=360,LINE=216,OV=24;let ART='',PC={},LT=false,DPR=2,OUT=[];
const LIGHTS={sun:'#F6B53C',dawn:'#F2A07A',dusk:'#F08A62',ember:'#E8703A',flame:'#F2934A',lamp:'#EFB765',gold:'#D9A441',copper:'#D98552',river:'#46B3AC',sea:'#2F93C9',ice:'#9CCBE0',rain:'#7E9FB8',steel:'#BFD3D9',moon:'#C9D2E6',leaf:'#7FB04A',moss:'#8FA05A',glass:'#58B98F',rose:'#DE7F92',plum:'#B07AA6',brick:'#C9614A',red:'#E0463C',violet:'#9A8AD0',paper:'#E3CDA4',grey:'#8E8B86'};
/* one hue in, a dark to bright ramp out: black stays black and nothing turns grey. In light mode the ramp starts at the paper */
const LUTS={};
const lut=(hex,use)=>{const key=hex+(LT?use||'bg':'');if(LUTS[key])return LUTS[key];
 const lin=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,sr=x=>{x=Math.min(1,Math.max(0,x));return x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055};
 const [r,g,b]=[1,3,5].map(i=>lin(parseInt(hex.slice(i,i+2),16)/255)),c=Math.cbrt,l=c(.4122214708*r+.5363325363*g+.0514459050*b),m=c(.2119034982*r+.6806995451*g+.1073969566*b),s=c(.0883024619*r+.2817188376*g+.6299787005*b);
 const L=.2104542553*l+.7936177850*m-.0040720468*s,A=1.9779984951*l-2.4285922050*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.8086757660*s,C=Math.hypot(A,B),h=(Math.atan2(B,A)*180/Math.PI+360)%360;
 const h2=h>=330||h<30?h-10:h<75?h-26:h<120?h-20:h+14,T=(!LT?[[0,0,0,h2],[.04,.045,C*.10,h2],[.12,.135,C*.32,h2],[.30,.27,C*.62,h2+(h-h2)*.25],[.55,.45,C*.95,h2+(h-h2)*.6],[.78,L,C*1.02,h],[1,Math.min(.96,L+.24),C*.5,h+(h-h2)*.15]]:use=='thing'?[[0,.17,C*.10,h2],[.04,.19,C*.16,h2],[.12,.24,C*.34,h2],[.30,.36,C*.6,h2],[.55,.52,C*.9,h],[.78,.74,C,h],[1,.97,C*.25,h]]:use=='fire'?/* on paper a flame keeps its colour to the core: pale, it was a drop of water */[[0,.42,C*.9,h2],[.04,.44,C*.92,h2],[.12,.5,C,h2],[.30,.58,C*1.02,h],[.55,.66,C*1.05,h],[.78,.76,C*.95,h],[1,.93,C*.5,h]]:use=='far'?[[0,.74,C*.62,h],[.04,.75,C*.6,h],[.12,.78,C*.55,h],[.30,.83,C*.45,h],[.55,.88,C*.3,h],[.78,.93,C*.2,h],[1,1,0,h]]:[[0,1,0,h],[.04,.992,C*.05,h],[.12,.965,C*.18,h],[.30,.915,C*.42,h],[.55,.85,C*.72,h],[.78,.79,C*.95,h],[1,.73,C*1.08,h2]]).map(q=>[q[0],q[1],q[2]*Math.cos(q[3]*Math.PI/180),q[2]*Math.sin(q[3]*Math.PI/180)]);
 const o=new Uint8ClampedArray(1024*3);let k=0;
 for(let i=0;i<1024;i++){const I=i/1023;while(k<5&&I>T[k+1][0])k++;const f=(I-T[k][0])/(T[k+1][0]-T[k][0]),v=j=>T[k][j]+(T[k+1][j]-T[k][j])*f,LL=v(1),a=v(2),b2=v(3);
  const l3=(LL+.3963377774*a+.2158037573*b2)**3,m3=(LL-.1055613458*a-.0638541728*b2)**3,s3=(LL-.0894841775*a-1.291485548*b2)**3;
  o[i*3]=sr(4.0767416621*l3-3.3077115913*m3+.2309699292*s3)*255;o[i*3+1]=sr(-1.2684380046*l3+2.6097574011*m3-.3413193965*s3)*255;o[i*3+2]=sr(-.0041960863*l3-.7034186147*m3+1.707614701*s3)*255}
 return LUTS[key]=o};
const cv=(w,h)=>new OffscreenCanvas(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
const imgs=new Map(),pic=u=>{let p=imgs.get(u);if(p){imgs.delete(u);imgs.set(u,p);return p}p=fetch(u).then(r=>{if(!r.ok)throw u;return r.blob()}).then(b=>createImageBitmap(b));p.catch(()=>imgs.delete(u));imgs.set(u,p);if(imgs.size>70){const k=imgs.keys().next().value,o=imgs.get(k);imgs.delete(k);o.then(b=>b.close&&b.close(),()=>{})}return p};
let seedn=1;const rnd=()=>{seedn=(seedn*16807)%2147483647;return seedn/2147483647};
/* the light of a place */
const placeLight=async(pl,hex,gain)=>{const im=await pic(ART+`bk-${pl}.webp`),c=cv(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data,T=lut(hex);
 for(let i=0;i<p.length;i+=4){const g=p[i]/255;let I=1-Math.exp(-g*g*gain*1.25);I=Math.min(1,I*1.08)*1023+(rnd()-.5)*10*(g>.05);const j=(I<0?0:I>1023?1023:I|0)*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2]}
 x.putImageData(d,0,0);return c};
/* a light of our own: soft, with cloud in it */
let NZ;const noise=()=>{if(NZ)return NZ;const w=128,h=128,o=new Float32Array(w*h);let a=1,t=0;for(let q=4;q<=32;q*=2){const g=Array.from({length:(q+1)*(q+1)},rnd);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w*q,Y=y/h*q,i=X|0,j=Y|0,f=X-i,e=Y-j,u=f*f*(3-2*f),v=e*e*(3-2*e),i1=(i+1)%q,j1=(j+1)%q;o[y*w+x]+=a*((g[j*q+i]*(1-u)+g[j*q+i1]*u)*(1-v)+(g[j1*q+i]*(1-u)+g[j1*q+i1]*u)*v)}t+=a;a*=.5}for(let i=0;i<o.length;i++)o[i]/=t;return NZ=o};
const glow=(w,h,cx,cy,r,ax,ay,hex,gain,cut=1e9)=>{const k=.75,c=cv(w*k,h*k),x=c.getContext('2d'),d=x.createImageData(c.width,c.height),p=d.data,T=lut(hex),N=noise();
 for(let y=0,i=0;y<c.height;y++)for(let X=0;X<c.width;X++,i+=4){const u=X/k,v=y/k,q=((u-cx)/ax)**2+((v-cy)/ay)**2,n=N[((v*.9|0)&127)*128+((u*.32|0)&127)],e=Math.min(1,v/50)*Math.min(1,(h-v)/60)*Math.min(1,(u+14)/46)*Math.min(1,(w+14-u)/46);let I=gain/(1+q/(r*r))*(.72+.46*n)*(e<0?0:e*e*(3-2*e));I=v>cut?0:1-Math.exp(-I*1.12);const j=Math.max(0,Math.min(1023,I*1023+(rnd()-.5)*10|0))*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2];p[i+3]=255}
 x.putImageData(d,0,0);return c};
/* a thing. mode: dark (stands against the light), lit (is the light), shade (only its shadow) */
const D=()=>DPR;
const thing=async(n,box,hex,mode='dark')=>{const im=await pic(ART+`p/${n}.webp`),m=PC[n],dp=D(),k=Math.min(box.w/m[0],box.h/m[1]),w=m[0]*k,h=m[1]*k,soft=mode=='shade'?10:0,s=mode=='shade'?.22:dp;
 const c=cv((w+soft*4)*s,(h+soft*4)*s),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,soft*2*s,soft*2*s,w*s,h*s);
 const d=x.getImageData(0,0,c.width,c.height),p=d.data,T=lut(hex,n=='flame'?'fire':'thing');
 for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=p[i]/255;let I;if(mode=='shade')I=0;else if(mode=='lit')I=.62+.36*Math.min(1,L*2.6)+(1-(i/4/c.width|0)/c.height)*.10;else{const em=Math.min(1,Math.max(0,(L-.40)*7));I=(L*1.05)*(1-em)+em*Math.min(.96,.30+L*.75)+.014}const j=(Math.min(1,I)*1023|0)*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2]}
 x.putImageData(d,0,0);let o=c;if(mode=='shade'){o=cv(c.width*2.4,c.height*2.4);const y=o.getContext('2d');y.imageSmoothingQuality='high';for(const[a,b]of[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]]){y.globalAlpha=.34;y.drawImage(c,a,b,o.width,o.height)}}
 return{c:o,w:w+soft*4,h:h+soft*4,pad:soft*2}};
/* what a wet floor gives back: the same thing upside down, broken by ripples, fading */
const floor=(t,reach=110)=>{const s=.8,c=cv(t.w*s+16,Math.min(t.h,reach)*s),x=c.getContext('2d');for(let y=0;y<c.height;y++){const f=y/c.height;x.globalAlpha=.62*(1-f)**1.3;x.drawImage(t.c,0,Math.max(0,t.c.height-(y+1)/s*t.c.height/t.h),t.c.width,Math.max(1,t.c.height/t.h),8+Math.sin(y*.9)*(.6+f*2.6)+Math.sin(y*.31)*f*2,y,t.w*s,1.4)}return{c,w:c.width/s,h:c.height/s}};
const E=cls=>({cls,css:'',kids:[],bmp:null,append(...k){for(const q of k)q&&this.kids.push(q)}});
const put=(c,cls,x,y,w,h,sty='')=>{const e=E('sl '+cls),k=c.getContext?c:c.c;e.css=`left:${(x/SW*100).toFixed(2)}%;top:${(y/SH*100).toFixed(2)}%;width:${(w/SW*100).toFixed(2)}%;height:${(h/SH*100).toFixed(2)}%;${sty}`;e.cv=k;return e};
const el=(cls,...k)=>{const e=E(cls);e.append(...k.flat());return e};
/* things with a lid: how far down it reaches */
const LIDS={cooker:.40,gift:.42,'clay-pot':.30,pot:.32,tiffin:.24,kettle:.40,'ballot-box':.46};
const FLOATS={space:1,deep:1};
/* how each thing likes to stand: height, and where its inside is (0..1 from the left, from the top) */
const HOLD={'person-stand':[.5,.30],'person-kurta':[.5,.30],'person-suit':[.5,.30],'person-phone':[.42,.42],phone:[.5,.5],house:[.5,.62],robot:[.5,.52],laptop:[.62,.4],tv:[.5,.42],briefcase:[.5,.6],gift:[.5,.6],'person-sit':[.5,.36],brain:[.5,.45],'person-think':[.55,.35],couple:[.5,.3]};
async function mk(sp){seedn=(sp.seed%2147483646||1)+1;for(let i=0;i<4;i++)rnd();
 const how=sp.how,hx=LIGHTS[sp.light]||sp.light||LIGHTS.dusk,h2=LIGHTS[sp.light2]||hx,pl=sp.place||'table',st=el('st w-'+how),flo=FLOATS[pl];
 const bg=async(cls,g=1,hex=hx,p=pl)=>put(await placeLight(p,hex,g),cls,-OV,0,SW+2*OV,SH),gl=(cls,cx,cy,r,ax,ay,g,hex=h2,h=SH,cut)=>put(glow(SW+2*OV,h,cx+OV,cy,r,ax,ay,hex,g,cut),cls,-OV,0,SW+2*OV,h);
 const far=async cls=>{try{const im=await pic(ART+`fr-${pl}.webp`),c=cv(im.width,im.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height),p=d.data,T=lut(hx,'far');for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const j=((p[i]/255)**2*1023|0)*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2]}x.putImageData(d,0,0);return put(c,cls,-OV,0,SW+2*OV,SH)}catch(e){return null}};
 const stand=(t,cls,cx,base,sty)=>put(t,cls,cx-t.w/2,base-t.h+(t.pad||0),t.w,t.h,sty),ln=()=>el('sl ln');
 const T=(n,w,h,m,hex=hx)=>thing(n,{w,h},hex,m);
 if(how=='over'){const side=async(a,b,l,p,cls,lb)=>{const u=await T(a,300,176,'dark',l),v=await T(b,300,176,'lit',lb);return el('fc '+cls,await bg('b',1.15,l,p),cls=='f1'?await far('fr'):null,put(floor(v,144),'rf hint',SW/2-v.w/2-10,LINE,v.w+20,Math.min(v.h,144)),stand(u,'th',SW/2,LINE+2))};
  st.append(el('wd',await side(sp.a,sp.b,hx,pl,'f1',h2),await side(sp.b,sp.a,h2,sp.place2||pl,'f2',hx)),ln())}
 else if(how=='shadow'){const a=await T(sp.a,150,118,'dark'),sa=await T(sp.a,190,150,'shade'),sb=await T(sp.b,300,186,'shade');
  st.append(gl('b b1',128,150,96,1.5,1.25,.75,hx,SH,LINE+8),gl('b b2',214,140,130,1.5,1.2,1.75,h2,SH,LINE+8),put(glow(SW+48,120,190,-10,60,3.2,.7,hx,.8),'b fl',-OV,LINE,SW+48,120),stand(sa,'sh s1',250,LINE+6),stand(sb,'sh s2',262,LINE+8),ln(),stand(a,'th A',116,LINE+26),put(floor(a,70),'rf A',116-a.w/2-10,LINE+26,a.w+20,Math.min(a.h,70)))}
 else if(how=='opens'){const a=await T(sp.a,290,LIDS[sp.a]?170:250,'dark'),y=LINE+44,lid=LIDS[sp.a],b=await T(sp.b,lid?a.w*.62:Math.min(230,Math.max(140,a.w*.9)),lid?150:180,'dark',h2),
   cut=(cls,x,yy,w,h,fx,fy,fw,fh)=>{const s=a.c.width/a.w,c=cv(w*s,h*s);c.getContext('2d').drawImage(a.c,-fx*s,-fy*s);return put(c,cls,SW/2-a.w/2+x,yy,w,h)};
  st.append(await bg('b b1',.8),gl('b b2',SW/2,lid?128:170,lid?80:74,1.15,1.5,2.0),await far('fr'));
  if(lid){const h=a.h*lid;st.cls+=' lid';st.append(stand(b,'th B',SW/2,y-(a.h-h)*.72),cut('body',0,y-a.h+h-.5,a.w,a.h-h+.5,0,h-.5),cut('cap',0,y-a.h,a.w,h,0,0),put(floor(a,90),'rf',SW/2-a.w/2-10,y-3,a.w+20,Math.min(a.h,90)),ln())}
  else{const go=Math.min(146,Math.max(b.w/2+14,a.w*.36))/(a.w/2)*100;st.css='--go:'+go.toFixed(1)+'%';st.append(stand(b,'th B',SW/2,y-6),put(floor(b,80),'rf B',SW/2-b.w/2-10,y-6,b.w+20,Math.min(b.h,80)),cut('hl',0,y-a.h,a.w/2+.7,a.h,0,0),cut('hr',a.w/2,y-a.h,a.w/2,a.h,a.w/2,0),ln())}}
 else if(how=='under'){const a=await T(sp.a,220,112,'dark'),b=await T(sp.b,330,206,'dark',h2),c=el('cm',await bg('b b1',1),await far('fr'),put(glow(SW+48,330,SW/2+OV,130,88,1.6,1.15,h2,1.5),'b b2',-OV,LINE,SW+48,330),stand(a,'th A',SW/2,LINE+2),put(b,'th B',SW/2-b.w/2,LINE+16,b.w,b.h),ln());st.append(c)}
 else if(how=='behind'){const a=await T(sp.a,170,104,'dark'),b=await T(sp.b,370,232,'dark',h2),aa=el('sl aa',stand(a,'th A',SW/2,LINE+44));/* a narrow giant (a person): the small thing steps aside, so that it never stands between their feet */
  if(b.w<b.h*.62)aa.css=`--dx:${(-(b.w*.5+a.w*.5+10)/SW*100).toFixed(1)}%`;
  st.append(await bg('b b1',.9),gl('b b2',SW/2,136,96,1.4,1.25,1.7,h2),el('sl bb',stand(b,'th B',SW/2,LINE+30)),gl('b veil',SW/2,LINE+70,40,3,.6,.35,h2),ln(),aa)}
 else if(how=='inside'){const a=await T(sp.a,300,300,'dark'),hd=HOLD[sp.a]||[.5,.5],r=Math.min(a.w,a.h)*(sp.k||(/person|couple/.test(sp.a)?.40:.46)),b=await T(sp.b,r*1.25,r,'lit',h2),cx=SW/2-a.w/2+a.w*hd[0],cy=SH-26-a.h+a.h*hd[1];
  st.append(await bg('b b1',1.1),gl('b b2',cx,cy,62,1.5,1.5,.8),await far('fr'),stand(a,'th A',SW/2,SH-26),put(glow(200,200,100,100,26,1,1,h2,1.5),'gw',cx-100,cy-100,200,200),put(b,'th B',cx-b.w/2,cy-b.h/2,b.w,b.h))}
 else if(how=='reaches'){const a=await T(sp.a,150,130,'dark'),b=await T(sp.b,160,140,'dark',h2);
  st.append(gl('b b1',92,150,84,1.1,1.3,1.5,hx,SH,LINE),gl('b b2',318,146,92,1.1,1.3,2.0,h2,SH,LINE),stand(a,'th A',92,LINE+2),put(floor(a,90),'rf A',92-a.w/2-10,LINE,a.w+20,Math.min(a.h,90)),stand(b,'th B',318,LINE+2),put(floor(b,90),'rf B',318-b.w/2-10,LINE,b.w+20,Math.min(b.h,90)),el('sl ln lr'))}
 else if(how=='counts'){let N=sp.of||10,n=sp.n||1;if(N>20){n=Math.max(n>0?1:0,Math.round(n/N*20));N=20}const cols=N<=5?N:N<=10?5:N<=12?4:N<=15?5:7,rows=Math.ceil(N/cols),cw=340/cols,ch=Math.min(cw*2.3,240/rows),d=await T(sp.a,cw*.84,ch*.86,'dark'),l=await T(sp.a,cw*.84,ch*.86,'lit',h2),x0=SW/2-cw*cols/2,y0=190-ch*rows/2;
  const sheet=(from,to,t)=>{const s=D(),c=cv(SW*s,SH*s),x=c.getContext('2d');for(let i=from;i<to;i++)x.drawImage(t.c,(x0+(i%cols)*cw+(cw-t.w)/2)*s,(y0+(i/cols|0)*ch+(ch-t.h))*s,t.w*s,t.h*s);return c};
  /* with b: n of them turn out to be b, and the rest, the real ones, light up */
  if(sp.b){const q=await T(sp.b,cw*.84,Math.min(ch*.86,d.h*1.06),'dark',h2),k=N-n,on=put(sheet(0,k,l),'on',0,0,SW,SH),wp=el('sl wp',el('wi',on));wp.css='inset:0';
   st.append(await bg('b b1',1.5,hx,'space'),gl('b b2',SW/2,170,110,1.6,1.1,1.15),put(sheet(0,k,d),'off',0,0,SW,SH),put(sheet(k,N,d),'gone',0,0,SW,SH),put(sheet(k,N,q),'come',0,0,SW,SH),wp);return st}
  const on=put(sheet(0,n,l),'on',0,0,SW,SH);const wp=el('sl wp',el('wi',on));wp.css='inset:0';
  st.append(await bg('b b1',1.5,hx,'space'),gl('b b2',SW/2,170,110,1.6,1.1,.7),put(sheet(0,N,d),'off',0,0,SW,SH),wp)}
 else if(how=='lift'){const b=await T(sp.b,330,186,'dark',h2);/* the photo itself is put on top by 11-scene.js */
  st.append(gl('b b2',SW/2,262,128,1.9,1.05,2.1,h2),stand(b,'th B',SW/2,SH-30),put(floor(b,30),'rf B',SW/2-b.w/2-10,SH-32,b.w+20,Math.min(b.h,30)))}
 else{const a=await T(sp.a,300,190,'dark');st.append(await bg('b b1',.95),gl('b b2',SW/2,150,86,1.7,1.2,1.15),await far('fr'),stand(a,'th A',SW/2,LINE+2),put(floor(a,110),'rf A',SW/2-a.w/2-10,LINE,a.w+20,Math.min(a.h,110)))}
 return st}
/* bitmaps out, in the order they are met */
const flat=async e=>{const o={c:e.cls,s:e.css,k:[]};if(e.cv){o.b=OUT.length;OUT.push(e.cv.transferToImageBitmap())}for(const q of e.kids)o.k.push(await flat(q));return o};
/* one drawing at a time, nearest first; but everything a waiting scene needs is fetched at once, and a scene that was scrolled past is dropped */
const wants=sp=>{const p=sp.how=='counts'?'space':sp.place||'table';return[...[sp.a,sp.b].filter(n=>n&&PC[n]).map(n=>`p/${n}.webp`),...(sp.u?[]:[`bk-${p}.webp`,`fr-${p}.webp`])]},NOFR=/^fr-(table|night|space|room|water|deep|doors)\./,
 fetchAll=sp=>{for(const f of wants(sp))if(!NOFR.test(f))pic(ART+f).catch(()=>{})};
let Q=[],busy=false;
const next=async()=>{if(busy)return;const m=Q.shift();if(!m)return;busy=true;try{if(LT!==m.lt)LT=m.lt;DPR=m.dpr;OUT=[];const t=await flat(await mk(m.sp));postMessage({id:m.id,t,b:OUT},OUT)}catch(x){postMessage({id:m.id,err:String(x&&x.message||x)})}busy=false;next()};
/* for the worlds (43): one grey picture in one light, as a picture of its own. A place melts into the page on every side */
const inked=async m=>{const im=await pic(ART+(m.kind=='place'||m.kind=='glow'?`bk-${m.n}.webp`:`p/${m.n}.webp`)),f=m.w&&m.w<im.width?m.w/im.width:1,c=cv(Math.round(im.width*f),Math.round(im.height*f)),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);LT=m.lt;const d=x.getImageData(0,0,c.width,c.height),p=d.data,k=m.k||1,w=c.width,h=c.height,sm=(a,b,v)=>{v=(v-a)/(b-a);v=v<0?0:v>1?1:v;return v*v*(3-2*v)};
 if(m.kind!='thing'){const T=lut(m.hex);for(let i=0;i<p.length;i+=4){const g=p[i]/255,X=(i/4%w)/w,Y=(i/4/w|0)/h;let I=Math.min(1,(1-Math.exp(-g*g*k*1.25))*1.08)*1023+(rnd()-.5)*10*(g>.05);const j=(I<0?0:I>1023?1023:I|0)*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2];let a=255*sm(0,.16,Y)*sm(1,.8,Y)*sm(0,.12,X)*sm(1,.86,X);
   /* light alone: what is dark lets the water behind it through */if(m.kind=='glow'&&!m.lt){const b=Math.max(p[i],p[i+1],p[i+2],1);p[i]=p[i]*255/b;p[i+1]=p[i+1]*255/b;p[i+2]=p[i+2]*255/b;a*=b/255}else if(m.kind=='glow'){const b=Math.max(1,255-Math.min(p[i],p[i+1],p[i+2]));for(let j=i;j<i+3;j++)p[j]=255-(255-p[j])*255/b;a*=b/255}p[i+3]=a}}
 else{const T=lut(m.hex,'thing');for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const L=p[i]/255,em=Math.min(1,Math.max(0,(L-.4)*7)),j=(Math.min(1,Math.max(0,(L*1.05*(1-em)+em*Math.min(.96,.3+L*.75))*k+.012))*1023|0)*3;p[i]=T[j];p[i+1]=T[j+1];p[i+2]=T[j+2]}}
 x.putImageData(d,0,0);return c};
/* a whole picture: its place, the things in it and their lights, melted at the edge */
const whole=async m=>{const k=2,c=cv(412*k,360*k),x=c.getContext('2d'),B=await inked({kind:'place',n:m.bg,hex:m.hex,k:1.15,lt:m.lt}),had=new Map();x.scale(k,k);x.drawImage(B,-20,0,452,360);
 for(const o of m.on){if(o.length>5){const[n,hex,g,X,Y,w]=o,q=n+hex+g;if(!had.has(q))had.set(q,await inked({kind:'thing',n,hex,k:g,lt:m.lt}));const T=had.get(q),h=w*T.height/T.width;x.drawImage(T,X-w/2,Y-h,w,h)}
  else{const[X,Y,R,col,a]=o,g=x.createRadialGradient(X,Y,0,X,Y,R),s=n=>`rgba(${col},${n*a})`;g.addColorStop(0,s(1));g.addColorStop(.25,s(.52));g.addColorStop(.55,s(.16));g.addColorStop(1,s(0));x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R)}}
 x.globalCompositeOperation='destination-in';x.scale(1,360/412);const g=x.createRadialGradient(206,206,82,206,206,218);g.addColorStop(0,'#000');g.addColorStop(.42,'rgba(0,0,0,.92)');g.addColorStop(.75,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,412,412);return c};
const ink=async m=>(await(m.kind=='whole'?whole:inked)(m)).transferToImageBitmap();
onmessage=e=>{const m=e.data;if(m.init){ART=m.art;PC=m.things;return}if(m.pre){for(const sp of m.pre)fetchAll(sp);return}
 if(m.ink){ink({...m.ink,lt:m.lt}).then(b=>postMessage({id:m.id,b},[b]),x=>postMessage({id:m.id,err:String(x)}));return}
 if(m.drop){const i=Q.findIndex(q=>q.id==m.drop);if(i>=0){Q.splice(i,1);postMessage({id:m.drop,err:'passed'})}return}
 fetchAll(m.sp);Q.push(m);next()};
}
