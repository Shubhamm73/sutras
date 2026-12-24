/* ---------- सूत्र: the thread. It starts as the line the word hangs from, runs through every post and is tied off at the end.
   Between two posts it draws a figure of its own; in a scene it is the ground, and then the outline of the thing standing on it
   (art/lines.json, made by tools/lines.py); as the scene opens it is pulled through and hangs beside the words, with one bead a post.
   Its path comes from the date and the posts, so no two are alike. Pieces:  hd (from the word), G (between posts), S (in a scene),
   W (beside the words), bead, end (the knot). 25-thread.css moves them: only a dash along a small drawing, a scale and an opacity. ---------- */
const THR=(()=>{const AB=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>c!='\\').slice(0,90).join('');
 let J=null,JP=null,over=null,W=0,vh=0,tipY=.72,ON=[];
 const lines=()=>J?Promise.resolve(J):JP||(JP=fetch('art/lines.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>J=j));
 const outline=n=>{const s=J&&J[n];if(!s)return null;const o=[];for(let i=0;i<s.length;i+=3){const v=AB.indexOf(s[i])*8100+AB.indexOf(s[i+1])*90+AB.indexOf(s[i+2]);o.push([(v/853|0)/852,v%853/852])}return o};
 const rng=s=>{let a=hash(s)||1;return(lo=0,hi=1)=>{a=Math.imul(a^a>>>15,2246822519);a^=a+Math.imul(a^a>>>7,3266489917);return lo+((a^a>>>14)>>>0)/4294967296*(hi-lo)}};
 const f1=v=>Math.round(v*10)/10,ln=P=>P.map(p=>f1(p[0])+' '+f1(p[1])).join('L');
 /* a smooth curve through many points: each point is a corner the curve only leans towards, so nothing kinks */
 const soft=P=>{let d='M'+f1(P[0][0])+' '+f1(P[0][1]);for(let i=1;i<P.length-1;i++)d+=`Q${f1(P[i][0])} ${f1(P[i][1])} ${f1((P[i][0]+P[i+1][0])/2)} ${f1((P[i][1]+P[i+1][1])/2)}`;const z=P[P.length-1];return d+'L'+f1(z[0])+' '+f1(z[1])};
 /* ---- the figures between posts. t runs 0 to 1; each gives an offset from a calm path, in units of R ---- */
 const S2=Math.sin,C2=Math.cos,TAU=Math.PI*2,env=(t,a=.16)=>{const k=Math.min(1,Math.max(0,t/a),Math.max(0,(1-t)/a));return k*k*(3-2*k)};
 const FIG={
  loops:r=>{const n=2+(r()*4|0),s=r(.8,1.15);return t=>[-S2(TAU*n*t)*s,-(1-C2(TAU*n*t))*s*.9*(.7+.5*S2(Math.PI*t))+.9]},
  wave:r=>{const n=r(2.4,4.6),a=r(.8,1.2);return t=>[0,S2(TAU*n*t)*a*(.35+S2(Math.PI*t))]},
  pulse:r=>{const b=[r(.24,.32),r(.48,.55),r(.72,.8)],h=[r(.6,.9),r(1,1.5),r(.5,.9)];return t=>{let y=0;b.forEach((c,i)=>{const d=(t-c)/.036;if(Math.abs(d)<1.6)y+=h[i]*(d<-.8?-.28*(1-Math.abs(d+1.15)/.45):d<0?1.5*(1+d/.8)-0:d<.7?1.5-3.4*d:-.88*(1-(d-.7)/.9))});return[0,-y*1.15]}},
  spiral:r=>{const n=r(1.6,2.5),q=r()<.5?1:-1;return t=>{const u=t<.5?t*2:2-2*t,k=(1-u)*1.9+.12,a=TAU*n*u*(t<.5?1:1)+(t<.5?0:Math.PI),z=env(t,.3);return[C2(a)*k*q*z,S2(a)*k*z]}},
  coil:r=>{const n=6+(r()*4|0),s=r(.42,.58);return t=>[-S2(TAU*n*t)*s*1.1,C2(TAU*n*t)*s*1.5]},
  bounce:r=>{const n=3+(r()*3|0),k=r(.55,.85),b=r()<.35;return t=>{if(b)t=1-t;const u=t*n,i=Math.min(n-1,u|0),f=u-i;return[0,1.1-4*f*(1-f)*2.5*Math.pow(k,i)]}},
  steps:r=>{const n=4+(r()*3|0),q=r()<.6?-1:1;return t=>{const u=t*n,i=Math.floor(u),f=u-i,e=f<.5?0:Math.min(1,(f-.5)/.12);return[0,q*((i+e)/n-.5)*3.1]}},
  peaks:r=>{const n=4+(r()*3|0),h=Array.from({length:n+1},()=>r(.35,1.45));return t=>{const u=t*n,i=Math.min(n-1,u|0),f=u-i;return[0,.9-(f<.5?2*f:2-2*f)*h[i]*1.5]}},
  ripple:r=>{const n=r(3,4.6);return t=>[0,S2(TAU*n*Math.pow(t,1.7))*1.25*Math.pow(1-t,.6)*1.2]},
  kolam:r=>{const n=3+(r()*2|0),s=r(.62,.75);return t=>{const u=t*n,f=u%1,i=u|0,a=TAU*f;return[-S2(a)*s*1.15,(i%2?1:-1)*(1-C2(a))*s]}},
  hand:r=>{const a=[r(.7,1.2),r(.4,1),r(.8,1.5)],n=[r(1.6,2.2),r(3,4),r(4.4,5.6)];return t=>[-S2(TAU*n[1]*t)*a[1]*.9,S2(TAU*n[0]*t)*a[0]*.5-S2(TAU*n[1]*t+1)*a[2]*.72]}};
 const FN=[...Object.keys(FIG),'petals','knot','eight','weave','orbit'],LIKE={cricket:['bounce','ripple'],sport:['bounce','ripple'],ai:['weave','steps'],power:['steps','peaks'],news:['peaks','wave'],science:['orbit','spiral'],world:['orbit','ripple','spiral'],people:['eight','loops'],man:['knot','peaks'],thinkers:['spiral','hand'],shastra:['spiral','kolam'],shloka:['kolam','petals'],shayari:['hand','loops'],poem:['hand','wave'],book:['loops','petals'],saying:['loops','eight']},
  THEME=[[/heart|brain|mri|person-old|germs|virus|tooth|pills/,'pulse'],[/kettle|bulb|battery|pylon|lamp|chip|magnet|mic/,'coil'],[/wave|boat|ship|fish|whale|rain|tap|sea|reef|steamer|submarine|octopus|turtle/,'ripple'],[/ball|bat|stump|bowler|helmet|stadium/,'bounce'],[/coin|bank|wallet|receipt|price|market|stairs|scales/,'steps'],[/planet|atom|satellite|globe|moon|telescope|space/,'orbit'],[/flower|butterfl|bee|leaf|sprout|tree|banyan/,'petals'],[/knot|thread|chain|loom|web/,'knot'],[/quill|book|envelope|exam|newspaper/,'hand']];
 /* the figure for each post of the day: what suits it, never one twice until all have been used */
 const figures=(L,d)=>{const used=[];return L.map((p,i)=>{if(p.mood=='grim')return'';const o=sceneOf(p),r=rng(d+'|f|'+p.id),want=[...THEME.filter(q=>q[0].test(o.a||'')).map(q=>q[1]),...(LIKE[p.sub]||[]),...FN.slice().sort((a,b)=>hash(d+i+a)-hash(d+i+b))];const f=want.find(x=>!used.includes(x))||want[r()*want.length|0];used.push(f);if(used.length>=FN.length)used.length=0;return f})};
 /* figures that close on themselves: the thread runs in, draws the whole of it and runs on (or back to the side it came from) */
 const SHUT={petals:r=>{const k=3+(r()*5|0),q=r()<.5?1:-1,d=r(.28,.5);return u=>{const a=Math.PI/2-q*TAU*u,z=d+(1-d)*Math.abs(C2(k*(a-Math.PI/2)/2));return[C2(a)*z*1.18,S2(a)*z]}},
  knot:r=>{const q=r()<.5?1:-1,m=r(.7,1.35);return u=>{const a=TAU*u;return[(S2(a)+2*m*S2(2*a))*.36*q,(2*m*C2(2*a)-C2(a))*.33+.12]}},
  eight:r=>{const q=r(.5,1),l=r(-.4,.4),n=r(-.3,.3);return u=>{const a=TAU*u,z=1+l*S2(a);return[S2(a)*1.55*z,(S2(2*a)*q+n*S2(a)**2)*z]}},
  weave:r=>{const c=2+(r()*3|0),q=r()<.5?1:-1,e=c+1,l=r(-.25,.25);return u=>{const a=TAU*u;return[S2(c*a)*1.5*(1+l*C2(a)),q*S2(e*a)*.9*(1-l*C2(a))]}},
  orbit:r=>{const n=2+(r()*4|0),e=r(.3,.62);return u=>{const a=TAU*n*u+Math.PI/2,p=TAU*u;return[(C2(a)*1.35*C2(p)-S2(a)*e*S2(p))*1.1,(C2(a)*1.35*S2(p)+S2(a)*e*C2(p))*.74]}}};
 /* the small ones that keep a figure company */
 const SMALL=[r=>{const q=r()<.5?1:-1;return u=>[-S2(TAU*u)*1.05,q*(1-C2(TAU*u))*.9]},r=>{const n=2+(r()*3|0);return u=>[0,S2(TAU*n*u)*.55]},r=>{const n=2+(r()*2|0);return u=>[-S2(TAU*n*u)*.8,(C2(TAU*n*u)-1)*.5]},r=>u=>[0,-Math.max(0,1-Math.abs(u-.5)*7)*1.7+Math.max(0,1-Math.abs(u-.66)*8)*.8],r=>{const q=r()<.5?1:-1;return u=>[0,q*(1-Math.abs(2*u-1))**2*1.8]},r=>{const q=r()<.5?1:-1;return u=>[-S2(2*TAU*u)*.7*(1-u*.5),q*(1-C2(2*TAU*u))*.7*(1-u*.5)]}];
 /* G: from (xa,0) through its figure to (xb,zone), then straight down past the heading to h. Where the figure stands, how it leans, how
    large it is, how the line sways and who keeps it company all come from the day and the post */
 const between=(xa,xb,zone,h,fig,r,lo,hi)=>{const w=hi-lo,down=[[xb,zone+Math.min(12,(h-zone)*.5)],[xb,h]],put=P=>soft(P.concat(down).map((o,i)=>[Math.min(hi,Math.max(lo,o[0])),Math.min(h,Math.max(i?2:0,o[1]))]));
  if(!fig){const P=[[xa,0]];for(let i=1;i<12;i++){const t=i/12,e=t*t*(3-2*t);P.push([xa+(xb-xa)*e,zone*(t<.5?.5-2*(.5-t)**2:.5+2*(t-.5)**2)])}P.push([xb,zone]);return put(P)}
  const F0=(SHUT[fig]||FIG[fig])(r),lean=r(-.42,.42),big=r(.78,1.12),fl=r(.82,1.25),same=Math.abs(xa-xb)<w*.3;let F=F0,mv=0;
  /* a closed figure is fitted into the space between the posts, however it leans */
  if(SHUT[fig]){const q=xa<xb||same&&xa<(lo+hi)/2?1:-1;let a=9,b=-9;for(let i=0;i<=60;i++){const o=F0(i/60),y=o[0]*fl*q*S2(lean)+o[1]*C2(lean);a=Math.min(a,y);b=Math.max(b,y)}const k=Math.min(1,zone*.94/((b-a)*Math.min(zone*.42,w*.15)*big));F=u=>{const o=F0(u);return[o[0]*k,o[1]*k]};mv=-(a+b)/2*k*Math.min(zone*.42,w*.15)*big}
  if(same){const R=Math.min(zone*.42,w*.15)*big,q=xa<(lo+hi)/2?1:-1,cx=xa+q*w*r(.42,.66),cy=zone*.5+mv,T=u=>{const o=F(u),X=o[0]*fl*q,Y=o[1];return[cx+(X*C2(lean)-Y*S2(lean))*R,cy+(X*S2(lean)+Y*C2(lean))*R]},z=T(0),P=[[xa,0],[xa+q*w*.03,z[1]*.55],[xa+q*w*.14,z[1]*r(.8,1)],[z[0]-q*R*r(.8,1.2),z[1]+r(-3,3)]];
   for(let i=0;i<=130;i++)P.push(T(i/130));const ey=Math.min(zone-6,z[1]+zone*r(.06,.16));P.push([z[0]-q*R*.9,ey],[xb+q*w*.14,ey+(zone-ey)*.25],[xb+q*w*.02,ey+(zone-ey)*.7],[xb,zone]);return put(P)}
  const sg=xa<xb?1:-1,shut=!!SHUT[fig],R=shut?Math.min(zone*.42,w*.15)*big:Math.min(zone*.27,w*.09)*big,wd=shut?0:r(.46,.72),c=shut?r(.3,.7):r(.14+wd/2,.86-wd/2),P=[],N=220,
   sw=[r(-.13,.13),r(-.08,.08),r(0,6),r(0,6)],T=u=>{const o=F(u),X=o[0]*fl*sg,Y=o[1];return shut?[(X*C2(lean)-Y*S2(lean))*R,(X*S2(lean)+Y*C2(lean))*R]:[X*R*1.15,Y*R+X*R*lean*.5]},z=shut?T(0):[0,0],cy=shut?zone*.5+mv+z[1]:zone*.5,
   /* the companions take the room that is left on either side */
   comp=[];for(const[x0,x1]of[[.13,c-(shut?R*1.7/w:wd/2)-.02],[c+(shut?R*1.7/w:wd/2)+.02,.87]])if(x1-x0>.09&&r()<.72){const k=Math.min(x1-x0,r(.10,.2)),x=r(x0,x1-k);comp.push([x,k,SMALL[r()*SMALL.length|0](r),Math.min(zone*.17,k*w*.24)*r(.7,1.1)])}
  let done=!shut;for(let i=0;i<=N;i++){const t=i/N;let x=xa+(xb-xa)*(t<.08?t*t/.16+t*.5:t>.92?1-((1-t)**2/.16+(1-t)*.5):t),y=(cy+zone*(sw[0]*S2(TAU*t*.8+sw[2])+sw[1]*S2(TAU*t*1.9+sw[3]))*env(t,.3)*(shut?.4:1));if(t<.14)y*=1-(1-t/.14)**2.2;if(t>.86)y+=(zone-y)*((t-.86)/.14)**2.2;
   if(!shut){const u=(t-c)/wd+.5;if(u>0&&u<1){const o=T(u),e=env(u,.13);x+=o[0]*e;y+=o[1]*e}}
   for(const[a,k,G,q]of comp){const u=(t-a)/k;if(u>0&&u<1){const o=G(u),e=env(u,.1);x+=o[0]*q*sg*e;y+=o[1]*q*e}}
   P.push([x,y]);if(!done&&t>=c){done=true;for(let j=1;j<130;j++){const o=T(j/130);P.push([x+o[0]-z[0],Math.min(zone-2,Math.max(2,y+o[1]-z[1]))])}}}
  P[0]=[xa,0];P[P.length-1]=[xb,zone];return put(P)};
 /* where the thing stands while the scene is shut: x, y, w, h in the frame of 412 by 360, and the ground under it (10-scene-worker.js) */
 const fit=(n,w,h)=>{const m=THINGS[n],k=Math.min(w/m[0],h/m[1]);return[m[0]*k,m[1]*k]},LID=/^(cooker|gift|clay-pot|pot|tiffin|kettle|ballot-box)$/;
 const stands=o=>{const at=(w,h,cx,b)=>{const[a,c]=fit(o.a,w,h);return{x:cx-a/2,y:b-c,w:a,h:c,g:b}};switch(o.how){case'over':return at(300,176,206,218);case'shadow':return at(150,118,116,242);case'opens':return at(290,LID.test(o.a)?170:250,206,260);case'under':return at(220,112,206,218);case'behind':{const b=at(170,104,206,260);return{x:206-b.w*.95,y:259-(259-b.y)*1.9,w:b.w*1.9,h:b.h*1.9,g:261}}case'inside':{const b=at(300,300,206,334);return{x:206-b.w*.47,y:216-(216-b.y)*.94,w:b.w*.94,h:b.h*.94,g:327}}case'reaches':return at(150,130,92,218);default:return at(300,190,206,218)}};
 /* S: in at the top (xa), down to the ground, over the thing, along the ground, out at the foot (xb). k and ox put the frame on the page */
 const inside=(o,p,xa,xb,k,ox,h,r)=>{const T=(x,y)=>[ox+x*k,y*k],q=xa<xb?1:-1;let P,g;
  if(o.u||p.mood=='grim'||o.how=='counts'||!outline(o.a)){
   if(o.u&&p.mood!='grim'){/* a photo: once round what everyone missed */const c=T(o.focus[0]*4.12,Math.min(78,Math.max(26,o.focus[1]))*3.6),a=r(58,74)*k,b=a*r(.72,.9);P=[[xa,0],[xa,h*.03],[xa+q*10*k,h*.07]];for(let i=0;i<=60;i++){const t=i/60,u=-Math.PI*.7+t*TAU*1.42,e=(.94+.2*t)*(1+.05*S2(t*9));P.push([c[0]+q*C2(u)*a*e,c[1]+S2(u)*b*e])}P.push([xb-q*34*k,h*.8],[xb-q*4*k,h*.88],[xb,h*.95],[xb,h]);return soft(P)}
   if(o.how=='counts'&&p.mood!='grim'){const N=o.of,cols=N<=5?N:N<=10?5:N<=12?4:N<=15?5:7,rows=Math.ceil(N/cols),cw=340/cols,ch=Math.min(cw*2.3,240/rows),y0=190-ch*rows/2,x0=206-cw*cols/2;P=[[xa,0],[xa,T(0,y0+ch*.6)[1]]];let s=q;for(let j=0;j<rows;j++){const y=y0+(j+1)*ch+3,a=T(s>0?x0+cw*.1:412-x0-cw*.1,y),b=T(s>0?412-x0-cw*.1:x0+cw*.1,y);P.push(a,[a[0]+(b[0]-a[0])*.33,a[1]+1],[a[0]+(b[0]-a[0])*.66,a[1]-1],b);if(j<rows-1)P.push([b[0]+s*cw*.34*k,b[1]+ch*.5*k]);s=-s}if(s==q)P.push([P[P.length-1][0],T(0,316)[1]]);P.push([xb,h*.95],[xb,h]);return soft(P)}
   g=216*k;return`M${f1(xa)} 0C${f1(xa)} ${f1(g*.8)} ${f1(xa+q*30*k)} ${f1(g)} ${f1(xa+q*96*k)} ${f1(g)}L${f1(xb-q*96*k)} ${f1(g)}C${f1(xb-q*30*k)} ${f1(g)} ${f1(xb)} ${f1(g*1.12)} ${f1(xb)} ${f1(h)}`}
  const b=stands(o);P=outline(o.a).map(z=>T(b.x+z[0]*b.w,b.y+z[1]*b.h));if(q<0)P.reverse();g=b.g*k;
  const a=P[0],z=P[P.length-1],c1=Math.min(60*k,Math.abs(a[0]-xa)*.7),c2=Math.min(60*k,Math.abs(xb-z[0])*.7);
  return`M${f1(xa)} 0C${f1(xa)} ${f1(g*.62)} ${f1(xa)} ${f1(g)} ${f1(xa+q*c1)} ${f1(g)}L${f1(a[0])} ${f1(g)}L${ln(P)}L${f1(z[0])} ${f1(g)}L${f1(xb-q*c2)} ${f1(g)}C${f1(xb)} ${f1(g)} ${f1(xb)} ${f1(g+(h-g)*.4)} ${f1(xb)} ${f1(h)}`};
 let uid=0;
 const svg=(cls,w,h,d,a,b,x1,y1,x2,y2)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg'),id='tg'+(++uid);e.setAttribute('class',cls);e.setAttribute('width',f1(w));e.setAttribute('height',f1(h));e.setAttribute('aria-hidden','true');
  e.innerHTML=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"><stop style="--tc:${a}"/><stop offset="1" style="--tc:${b}"/></linearGradient></defs><g class="tl" stroke="url(#${id})"><path class="g3" pathLength="1" d="${d}"/><path class="g2" pathLength="1" d="${d}"/><path class="g1" pathLength="1" d="${d}"/><path class="g0" pathLength="1" d="${d}"/></g><path class="tip" pathLength="1" d="${d}"/>`;return e};
 const col=(n,d='#8E8B86')=>LIGHTS[n]||d;
 /* read the page once, then write it once */
 const lay=()=>{const posts=$$('.post',home);W=home.clientWidth;vh=innerHeight;if(!posts.length||!J)return;const H=home.getBoundingClientRect(),wide=WIDE(),L=posts.map(a=>{const s=$('.stage',a),b=$('.box',a),t=$('.top',a),w=$('.words',a),ac=$('.acts',a),l=$('.line',a),pr=a.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(t);const tr=rg.getBoundingClientRect(),wr=w.getBoundingClientRect(),cs=getComputedStyle(w);
   const sh=s.offsetHeight,bw=b.offsetWidth,top=wide?pr.top+(vh-sh)/2:t.getBoundingClientRect().bottom,bx=b.getBoundingClientRect().left;
   return{a,s,sh,bw,bx:bx-H.left,top:top-H.top,pt:pr.top-H.top,sl:s.getBoundingClientRect().left-H.left,tt:tr.top-H.top,wl:wr.left+parseFloat(cs.paddingLeft)-H.left,wr:wr.right-parseFloat(cs.paddingRight)-H.left,ac:(ac?ac.getBoundingClientRect().bottom:wr.bottom)-H.top,ly:l?l.getBoundingClientRect().top+Math.min(18,l.offsetHeight/2)-H.top:0}});
  const hdw=$('.hd .su',home),hr=hdw&&hdw.getBoundingClientRect(),hd=$('.hd',home),date=DAY&&(DAY.show||DAY.date)||today(),figs=figures(posts.map(a=>a._p||{id:'end',mood:'calm',sub:'end'}),date);
  if(over)over.remove();$$('.tS,.tk',home).forEach(e=>e.remove());over=el('thr');over.setAttribute('aria-hidden','true');ON=[];
  /* the two sides it may hang on: in the margins of a phone; under the picture on a laptop */
  const side=(m,right)=>wide?m.bx+m.bw*(right?.88:.12):right?Math.min(W-9.5,m.wr+11):Math.max(9.5,m.wl-11);
  let was=null;const out=[];
  L.forEach((m,i)=>{const p=m.a._p||{id:'end',mood:'calm',sub:'end'},o=m.a._o,r=rng(date+'|'+p.id+'|'+i),right=was?(SHUT[figs[i]]&&r()<.55?was.right:!was.right):true,k=m.bw/412,grim=p.mood=='grim';
   /* in at one side, out at the other */
   const xa=side(m,right),xb=side(m,!right),ca=col(o.light),cb=col(o.light2,ca);
   if(was){const y0=was.y,h=m.top-y0,zone=wide?h:Math.max(40,Math.min(h-10,m.tt-10-y0)),e=svg('tG'+(grim?' gr':''),W,h,between(was.x,xa,zone,h,grim?'':figs[i],r,wide?m.bx+6:9.5,wide?m.bx+m.bw-6:W-9.5),was.c,ca,0,0,0,h);e.style.cssText=`top:${f1(y0)}px;--h:${f1(h)}px`;out.push(e);ON.push({k:'G',e,y:y0,h})}
   else if(hr){const x0=hr.left-H.left-2,y0=hr.top-H.top+hr.height*SHI,h=m.top-y0+2,xe=xa,rr=Math.min(26,h*.3),d=`M${f1(x0)} 1.500L${f1(xe-rr)} 1.500C${f1(xe-rr*.3)} 1.500 ${f1(xe)} ${f1(rr*.3)} ${f1(xe)} ${f1(rr)}L${f1(xe)} ${f1(h)}`;const e=svg('tG hdl',W,h,d,'#F4C98A',ca,0,0,0,h);e.style.cssText=`top:${f1(y0-1.5)}px;--h:${f1(h)}px`;out.push(e)}
   /* in the scene */
   const v0=m.s._v;const S=svg('tS'+(i?'':' first')+(grim?' gr':''),m.s.offsetWidth,m.sh,inside(o,p,xa-m.sl,xb-m.sl,k,m.bx-m.sl,m.sh,r),ca,grim?ca:cb,0,0,0,m.sh);if(v0!=null)S.style.setProperty('--v',Math.min(1,Math.max(0,(v0-.05)/.55)).toFixed(3));m.s.append(S);const tk=el('tk');tk.style.top=f1(m.top-m.pt)+'px';m.a.append(tk);m.a.style.setProperty('--sh1',m.sh+'px');ON.push({k:'S',e:S,y:m.top,h:m.sh,a:m.a});
   /* beside the words, down to where the next figure starts */
   const nx=L[i+1],y0=m.top+m.sh,y1=nx?(wide?nx.pt:Math.min(nx.pt-8,m.ac+14)):0;
   if(nx){const e=el('tW'+(grim?' gr':''),'<i></i>');e.style.cssText=`left:${f1(xb)}px;top:${f1(y0)}px;height:${f1(y1-y0)}px;--h:${f1(y1-y0)}px;--tc:${cb}`;out.push(e);ON.push({k:'W',e,y:y0,h:y1-y0});if(m.ly&&!wide){const b=el('tb'+(grim?' gr':''),'<i></i>');b.style.cssText=`left:${f1(xb)}px;top:${f1(m.ly)}px;--tc:${cb}`;out.push(b);ON.push({k:'b',e:b,y:m.ly,h:30})}was={x:xb,y:y1,c:cb,right:!right}}
   else knot(m,xb,cb,L,out,date,y0,wide,H)});
  over.append(...out);home.prepend(over);if(!SDA||RM.matches)step3()};
 /* the last post ties it off: one bead for each post turned over, in that post's light */
 const knot=(m,xb,cb,L,out,date,y0,wide,H)=>{const w=$('.kn',m.a);if(!w)return;const q=w.getBoundingClientRect(),yk=q.top-H.top,x0=q.left-H.left,ww=q.width,hh=q.height,n=L.length-1,r=rng(date+'|knot'),from=xb<x0+ww/2?1:-1;
  const e=el('tW',"<i></i>");e.style.cssText=`left:${f1(xb)}px;top:${f1(y0)}px;height:${f1(Math.max(0,yk-y0))}px;--h:${f1(Math.max(1,yk-y0))}px;--tc:${cb}`;if(yk>y0&&!wide){out.push(e);ON.push({k:'W',e,y:y0,h:yk-y0})}
  const kw=58,a=from>0?14:ww-14,b=from>0?ww-kw-6:kw+6,y=hh*.46,sag=r(7,12),X=t=>a+(b-a)*t,Y=t=>y+S2(Math.PI*t)*sag+S2(TAU*t*r(1,1.01))*2;let P=[[wide?a:xb-x0,wide?y-20:0],[wide?a:xb-x0,y*.5]];for(let i=0;i<=16;i++)P.push([X(i/16),Y(i/16)]);
  const c=[b+from*kw*.44,y+2];for(let i=0;i<=44;i++){const u=TAU*(i/44)+Math.PI/2;P.push([c[0]+from*(S2(u)+2*S2(2*u))*-7.5,c[1]-(C2(u)-2*C2(2*u))*7])}P.push([c[0]+from*24,y-2],[c[0]+from*32,y+8],[c[0]+from*27,y+20]);
  const s=svg('tK',ww,hh,soft(P),cb,'#F4C98A',0,0,from>0?ww:0,0);s.insertAdjacentHTML('beforeend',L.slice(0,n).map((z,i)=>{const t=(i+.7)/(n+.4),c=col(z.a._o.light2,col(z.a._o.light));return`<circle class="bd" cx="${f1(X(t))}" cy="${f1(Y(t))}" r="${z.a._p&&z.a._p.mood=='grim'?3.4:4.6}" style="--tc:${c};--i:${i}"/>`}).join(''));w.replaceChildren(s);ON.push({k:'K',e:s,y:yk,h:hh})};
 /* browsers that can't tie a movement to the scroll, and readers who want none: the same thread, stepped */
 let sT=0;const step3=()=>{if(sT)return;sT=requestAnimationFrame(()=>{sT=0;const top=scrollY-home.offsetTop,tip=top+vh*tipY;for(const q of ON){const on=q.y<top+vh*1.3&&q.y+q.h>top-vh;let u=(tip-q.y)/q.h;u=u<0?0:u>1?1:u;if(RM.matches)u=1;if(q.k=='S'&&q.e.classList.contains('first'))u=1;if(!on||q.u===u)continue;q.u=u;q.e.style.setProperty('--u',u.toFixed(4))}})};
 if(!SDA||RM.matches)addEventListener('scroll',step3,{passive:true});
 let lT=0;const later=(ms=0)=>{clearTimeout(lT);lT=setTimeout(()=>lines().then(()=>requestAnimationFrame(lay)),ms)};
 addEventListener('resize',()=>{if(home.clientWidth!=W||Math.abs(innerHeight-vh)>vh*.18)later(160)});
 return{lay:later,lines,figures,between,rng,FN,inside,_t:(L,d)=>{const f=figures(L,d);return L.map((p,i)=>{const r=rng(d+'|'+p.id+'|'+i);r();return{f:f[i],d:between(i%2?9:403,i%2?403:9,110,190,p.mood=='grim'?'':f[i],r,9,403)}})}}})();
const SHI=.2963;/* where the line of a Devanagari word runs, as a part of the word's box */
