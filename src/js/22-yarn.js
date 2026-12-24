/* ---------- the yarn. A calm line in, the same line as a hand would sew it out: a few thin strands that wander round each other, part and
   meet again, drawn over once more here and there, with a stray fibre now and then. Everything is worked out once, from the day; each
   strand is cut into short lengths that follow on from each other, so while it is drawn only the length in hand is painted again ---------- */
const YARN=(()=>{const TAU=Math.PI*2,f1=v=>Math.round(v*10)/10;
 /* any path of M L Q C, as points a step apart */
 const flat=(d,step=3.6)=>{const T=d.match(/[MLQC]|-?\d*\.?\d+/g)||[],P=[];let i=0,c='',x=0,y=0;const n=()=>+T[i++],to=(a,b)=>{const k=P.length;if(!k||Math.abs(P[k-1][0]-a)+Math.abs(P[k-1][1]-b)>.05)P.push([a,b]);x=a;y=b};
  while(i<T.length){if(/[MLQC]/.test(T[i]))c=T[i++];if(c=='M'||c=='L'){const a=n(),b=n();to(a,b)}else if(c=='Q'){const a=n(),b=n(),e=n(),f=n(),X=x,Y=y,m=Math.max(2,Math.ceil((Math.hypot(a-X,b-Y)+Math.hypot(e-a,f-b))/3));for(let j=1;j<=m;j++){const t=j/m,u=1-t;to(u*u*X+2*u*t*a+t*t*e,u*u*Y+2*u*t*b+t*t*f)}}
   else{const a=n(),b=n(),e=n(),f=n(),g=n(),h=n(),X=x,Y=y,m=Math.max(4,Math.ceil((Math.hypot(a-X,b-Y)+Math.hypot(e-a,f-b)+Math.hypot(g-e,h-f))/4));for(let j=1;j<=m;j++){const t=j/m,u=1-t;to(u*u*u*X+3*u*u*t*a+3*u*t*t*e+t*t*t*g,u*u*u*Y+3*u*u*t*b+3*u*t*t*f+t*t*t*h)}}}
  const L=[0];for(let j=1;j<P.length;j++)L.push(L[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]));const len=L[L.length-1],N=Math.max(2,Math.round(len/step)),O=[];let k=0;for(let j=0;j<=N;j++){const s=len*j/N;while(k<P.length-2&&L[k+1]<s)k++;const t=(s-L[k])/(L[k+1]-L[k]||1);O.push([P[k][0]+(P[k+1][0]-P[k][0])*t,P[k][1]+(P[k+1][1]-P[k][1])*t])}return{P:O,len,step:len/N}};
 /* a slow, even noise between -1 and 1 */
 const drift=(r,len,gap)=>{const n=Math.ceil(len/gap)+4,A=Array.from({length:n},()=>r(-1,1)),o=r(0,1);return s=>{const u=s/gap+o,i=u|0,t=u-i,k=t*t*(3-2*t);return A[i%n]*(1-k)+A[(i+1)%n]*k}};
 const pen=Q=>{let d='M'+f1(Q[0][0])+' '+f1(Q[0][1]);for(let i=1;i<Q.length-1;i++)d+=`Q${f1(Q[i][0])} ${f1(Q[i][1])} ${f1((Q[i][0]+Q[i+1][0])/2)} ${f1((Q[i][1]+Q[i+1][1])/2)}`;const z=Q[Q.length-1];return d+'L'+f1(z[0])+' '+f1(z[1])};
 /* three strands: one pressed, one lighter round it, one thin that strays and is gone over again. w width, a how far it swings, l how slowly,
    p where it starts, loose how far it strays, hair how often a fibre stands out */
 const S=[{w:1.5,a:.95,l:27,p:0},{w:1.25,a:1.25,l:27,p:2.6},{w:.85,a:.9,l:44,p:4.4,loose:4.2,hair:170}];
 /* r: the day's own chance. ends: the strands lie together at both ends, so two pieces meet cleanly */
 const strands=(d,r,far1=1)=>{const{P,len,step}=flat(d),N=P.length,wob=drift(r,len,58),open=drift(r,len,74),far=drift(r,len,120),tw=drift(r,len,95),end=i=>Math.min(1,i/5,(N-1-i)/5);
  /* across the line, and how hard it bends: the hand presses in a bend */
  const nx=[],ny=[],bend=[];for(let i=0;i<N;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;nx.push(-y/l);ny.push(x/l)}
  for(let i=0;i<N;i++){const a=Math.max(0,i-2),b=Math.min(N-1,i+2);bend.push(Math.min(1,Math.abs(nx[a]*ny[b]-ny[a]*nx[b])*1.4))}
  let ph=0;const PH=[];for(let i=0;i<N;i++){ph+=TAU*step/(1+tw(i*step)*.34);PH.push(ph)}
  /* a hair longer at both ends, so no seam shows between two pieces */
  const lap=(i,j)=>{const l=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])||1;P[i]=[P[i][0]+(P[i][0]-P[j][0])/l*1.2,P[i][1]+(P[i][1]-P[j][1])/l*1.2]};lap(0,1);lap(N-1,N-2);
  const w0=r(0,TAU);return S.map((q,k)=>{const O=[],at=O.at_=[],own=drift(r,len,44+k*9),h=q.hair&&far1?r(20,q.hair):1e9;let next=h;
   for(let i=0;i<N;i++){const s=i*step,e=end(i),a=q.a*(.42+.5*(open(s)+1)/2*1.5+bend[i]*.35),l=Math.max(0,far(s)-.15)*(q.loose||0)*far1,v=(a*Math.sin(PH[i]/q.l+(q.p||0)+w0)+own(s)*.28+l*(k%2?1:-1))*e+wob(s)*.8*e*Math.min(1,s/40,(len-s)/40),x=P[i][0]+nx[i]*v,y=P[i][1]+ny[i]*v;at.push(O.length);O.push([x,y]);
    /* a stray fibre: out along a small curve and back the same way, so the strand stays one line */
    if(s>next&&s<len-24&&i<N-2){next=s+r(q.hair*.6,q.hair*1.9);const g=r()<.5?1:-1,L=r(5,10),tx=ny[i],ty=-nx[i],b=r(.75,1.15),H=[1,2,3].map(j=>{const t=j/3;return[x+(tx*b*t+nx[i]*g*Math.pow(t,1.9)*.62)*L,y+(ty*b*t+ny[i]*g*Math.pow(t,1.9)*.62)*L]});O.push(...H,H[2],H[1],H[0],[x,y])}}
   return O})},spin=(d,r,far)=>strands(d,r,far).map(pen);
 /* the same strands in n lengths. All three are cut at the same places along the line, and each length begins exactly where the last one ended */
 const cuts=(d,r,far,most)=>{const T=strands(d,r,far),N=T[0].at_.length,n=Math.max(1,Math.min(most,Math.round(N/26))),m=(a,b)=>f1((a[0]+b[0])/2)+' '+f1((a[1]+b[1])/2);
  return T.map(Q=>Array.from({length:n},(_,j)=>{const a=Q.at_[Math.round(j*(N-1)/n)],b=Q.at_[Math.round((j+1)*(N-1)/n)];let o='M'+(j?m(Q[a-1],Q[a]):f1(Q[0][0])+' '+f1(Q[0][1]));for(let i=j?a:1;i<b;i++)o+=`Q${f1(Q[i][0])} ${f1(Q[i][1])} ${m(Q[i],Q[i+1])}`;if(j==n-1)o+=`L${f1(Q[b][0])} ${f1(Q[b][1])}`;return o}))};
 const svg=(w,h,D)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="#000">${D.map((d,i)=>`<path d="${d}" stroke-width="${S[i%3].w}" opacity="${[1,.78,.62][i%3]}"/>`).join('')}</svg>`,url=t=>`url("data:image/svg+xml,${encodeURIComponent(t)}")`;
 /* a bead is the same thread, wound over itself a few times where the line passes: no two alike */
 const bead=(r,R)=>{let o=`<circle r="${f1(R*.88)}"/>`;for(let k=0;k<6;k++){const u=-.84+1.68*k/5+r(-.05,.05),h=Math.sqrt(1-u*u*.94)*R*r(.95,1.03),s=R*r(.14,.26),X=u*R*.92;o+=`<path d="M${(X-s).toFixed(2)} ${(-h).toFixed(2)}Q${(X+R*r(.2,.34)).toFixed(2)} ${(-h*.1).toFixed(2)} ${(X+s*.7).toFixed(2)} ${h.toFixed(2)}" stroke-width="${([1.45,1.05,1.25][k%3]*R/5.6).toFixed(2)}" opacity="${[1,.72,.88][k%3]}"/>`}return o};
 /* the small cloths of it for what never moves along: a length for the briefing's bar and the menus, one that hangs, the stitches that bind the book, and three beads. Used as masks, so each takes the colour of its place */
 const tiles=r=>{const st=document.documentElement.style;st.setProperty('--yarn',url(svg(320,14,spin('M0 7L320 7',r,.7))));st.setProperty('--yarnv',url(svg(14,320,spin('M7 0L7 320',r,.7))));for(let i=0;i<3;i++)st.setProperty('--bd'+i,url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 16 16" fill="none" stroke="#000" stroke-linecap="round"><g transform="rotate(${f1(r(-14,14))})">${bead(r,6.6).replace('<circle','<circle fill="#000" fill-opacity=".42" stroke="none"')}</g></svg>`));let y=0;const D=[];for(let i=0;i<5;i++){const h=r(15,20);D.push(...spin(`M${f1(5+r(-.6,.6))} ${f1(y)}L${f1(5+r(-.6,.6))} ${f1(y+h)}`,r,.3));y+=h+r(8.5,11)}st.setProperty('--sew',url(svg(10,Math.round(y),D)));st.setProperty('--sewh',Math.round(y)+'px')};
 return{spin,strands,cuts,flat,pen,tiles,bead}})();
