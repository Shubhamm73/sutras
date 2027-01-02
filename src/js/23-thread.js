/* ---------- सूत्र: the thread. It starts as the line the word hangs from, runs through every post and is tied off at the end.
   Between two posts it draws a figure of its own; in a scene it is the ground, and then the outline of the thing standing on it
   (art/lines.json, made by tools/lines.py). The outline is there only while the picture is shut: it lets go before the thing moves, and
   the thread hangs in the margin and along the foot instead, whole, until the picture is open. Beside the words it has one bead a post.
   Its path comes from the date and the posts, so no two are alike. Pieces:  hd (from the word), G (between posts), S (in a scene: the outline o, the plain thread v),
   W (beside the words), bead, end (the knot). 25-thread.css moves them: only a dash along a small drawing, a scale and an opacity. ---------- */
const THR=(()=>{const AB=Array.from({length:92},(_,i)=>String.fromCharCode(35+i)).filter(c=>c!='\\').slice(0,90).join('');
 let J=null,JP=null,over=null,W=0,vh=0,ON=[],HD=null,SV=0;/* how far down the screen it is drawn: --ty in 25-thread.css */const tipY=()=>WIDE()?.8:.72;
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
  steps:r=>{const n=4+(r()*3|0),q=r()<.6?-1:1,k=r(.34,.46);return t=>{const u=t*n,i=Math.floor(u),f=u-i,g=Math.min(1,Math.max(0,(f-(1-k))/k)),e=g*g*(3-2*g);return[0,q*((i+e)/n-.5)*3.1]}},
  peaks:r=>{const n=3+(r()*3|0),h=Array.from({length:n+1},()=>r(.45,1.45));return t=>{const u=t*n,i=Math.min(n-1,u|0),f=u-i;return[0,.9-(.5-.5*C2(TAU*f))**1.25*h[i]*1.7]}},
  ripple:r=>{const n=r(3,4.6);return t=>[0,S2(TAU*n*Math.pow(t,1.7))*1.25*Math.pow(1-t,.6)*1.2]},
  kolam:r=>{const n=3+(r()*2|0),s=r(.62,.75);return t=>{const u=t*n,f=u%1,i=u|0,a=TAU*f;return[-S2(a)*s*1.15,(i%2?1:-1)*(1-C2(a))*s]}},
  /* rails: along one, back along the other, then over the sleepers between them. Its own width, not carried by the line (WHOLE) */
  rails:r=>{const n=5+(r()*4|0),h=r(.62,.8),w=r(2.5,3.1);return t=>{if(t<.24)return[-w+2*w*t/.24,-h];if(t<.31){const v=Math.PI*(t-.24)/.07;return[w+S2(v)*h*.8,-C2(v)*h]}if(t<.55)return[w-2*w*(t-.31)/.24,h];if(t<.62){const v=Math.PI*(t-.55)/.07;return[-w-S2(v)*h*.8,h*(1+C2(v))/2+0]}
   const u=(t-.62)/.38;return[-w+2*w*u,-h*.98*Math.max(-1,Math.min(1,S2(TAU*n*u)*3))]}},
  /* a thought gone over and over, and then let go */
  tangle:r=>{const a=r(2.6,3.4),b=r(4.1,5.2),c=r(6.3,7.6),q=r(0,6);return t=>{const k=Math.pow(1-t,.75)*1.5;return[(S2(TAU*a*t+q)*.95+S2(TAU*c*t)*.6)*k,(C2(TAU*b*t+q)*.8+S2(TAU*a*1.7*t)*.5)*k*.92]}},
  /* a phone going off: two or three short bursts */
  buzz:r=>{const n=2+(r()*2|0),f=r(6,8);return t=>{const u=t*n,i=u|0,x=u-i,e=Math.max(0,S2(Math.PI*Math.min(1,x/.62)))*(x<.62?1:0);return[0,S2(TAU*f*x)*e*1.05*(1-i*.14)]}},
  /* steam: tall slow curls that lean and thin out */
  steam:r=>{const n=3+(r()*2|0),l=r(.5,.9);return t=>{const u=t*n,i=u|0,f=u-i,e=S2(Math.PI*f);return[S2(TAU*f)*.9*l,-(e*e)*1.9*(1-i*.12)+.8+S2(TAU*2*f)*.12]}},
  hand:r=>{const a=[r(.7,1.2),r(.4,1),r(.8,1.5)],n=[r(1.6,2.2),r(3,4),r(4.4,5.6)];return t=>[-S2(TAU*n[1]*t)*a[1]*.9,S2(TAU*n[0]*t)*a[0]*.5-S2(TAU*n[1]*t+1)*a[2]*.72]}};
 const FN=[...Object.keys(FIG),'petals','knot','eight','weave','orbit'],LIKE={sport:['bounce','ripple'],ai:['weave','coil'],power:['steps','peaks'],news:['peaks','wave'],world:['orbit','ripple','spiral'],people:['eight','loops','tangle'],man:['knot','peaks'],shastra:['spiral','kolam'],shloka:['kolam','petals'],shayari:['hand','loops'],poem:['hand','wave'],book:['loops','petals'],saying:['loops','eight']},
  THEME=[[/train|tatkal|railway|metro\b|\btracks?\b|\brails?\b/,'rails'],[/heart|chest|hospital|doctor|blood|pulse|breath|fever|nurse|\bmri\b/,'pulse'],[/phone|buzz|\bring|\bcalls?\b|\btexts?\b|alarm|signal|whatsapp|radio/,'buzz'],[/water|rain|river|\bsea\b|ocean|dishes|wash|swim|boat|ship|wave|\btap\b|monsoon|fish|whale|reef|tears|cloud/,'ripple'],[/worr|over everything|over it|can’t sleep|regret|anxi|argu|confus|tangle|forgot|remember|blank|was gone|mistake|sorry|decid|lie\b|excuse/,'tangle'],[/\bball|\bbat\b|\bsix\b|sixes|cricket|wicket|bowl|stump|\bruns?\b|over\b.*over|football|jump/,'bounce'],[/steam|chai|\btea\b|cook|kettle|smoke|\bfire\b|match(box|stick)|candle|\bdal\b|coffee|kitchen|diya|flame/,'steam'],[/₹|rupee|price|salary|market|stair|climb|promotion|\bcosts?\b|\bbank|money|\bloan|\bpaid?\b|ladder/,'steps'],[/mountain|\bhill|\bpeak|king\b|throne|empire|parliament|election/,'peaks'],[/\bstars?\b|moon|planet|\bsun\b|space|atom|orbit|satellite|telescope|galaxy/,'orbit'],[/flower|tree|leaf|leaves|wheat|roti|seed|\bbees?\b|garden|methi|farm|forest|butterfl/,'petals'],[/\bknot|thread|promise|marri|wedding|friend|family|father|mother|\btie|\bson\b|chain/,'knot'],[/\btwo\b|husband|wife|couple|twice|mirror|changed|both/,'eight'],[/poem|write|wrote|letter|\bbook|\bpen\b|\bread\b|diary|sign(ed|ature)|exam/,'hand'],[/wire|electric|spring|batter(y|ies)|\bmic\b|magnet|bulb|current/,'coil'],[/\bai\b|robot|network|computer|internet|\bweb\b|algorithm|spider/,'weave'],[/clock|\btime\b|years?|\bold\b|hour|minute|wait/,'spiral'],[/walk|road|journey|snake|dance|wind\b/,'wave']];
 /* the figure that leads to each post: what its first words are about, then the thing in its picture, then the rest of it, then its kind.
    Never one twice in a day until all have been used; and when nothing fits, one that is the day's own */
 const figures=(L,d)=>{const used=[];return L.map((p,i)=>{if(p.mood=='grim')return'';const o=sceneOf(p),r=rng(d+'|f|'+p.id),low=t=>String(t||'').toLowerCase(),hits=t=>THEME.filter(q=>q[0].test(low(t))).map(q=>q[1]),want=[...hits(p.top),...hits(o.a),...hits((p.idea||'')+' '+(o.b||'')),...(LIKE[p.sub]||[]),...hits((p.turn||[]).join(' ')),...FN.slice().sort((a,b)=>hash(d+i+a)-hash(d+i+b))];const f=want.find(x=>!used.includes(x))||want[r()*want.length|0];used.push(f);if(used.length>=FN.length)used.length=0;return f})};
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
 const WHOLE=/^rails$/;
 const between=(xa,xb,zone,h,fig,r,lo,hi)=>{const w=hi-lo,down=[[xb,zone+Math.min(12,(h-zone)*.5)],[xb,h]],put=P=>soft(P.concat(down).map((o,i)=>[Math.min(hi,Math.max(lo,o[0])),Math.min(h,Math.max(i?2:0,o[1]))]));
  if(!fig){const P=[[xa,0]];for(let i=1;i<12;i++){const t=i/12,e=t*t*(3-2*t);P.push([xa+(xb-xa)*e,zone*(t<.5?.5-2*(.5-t)**2:.5+2*(t-.5)**2)])}P.push([xb,zone]);return put(P)}
  const F0=(SHUT[fig]||FIG[fig])(r),lean=WHOLE.test(fig)?0:r(-.42,.42),big=r(.78,1.12),fl=r(.82,1.25),same=Math.abs(xa-xb)<w*.3;let F=F0,mv=0;
  /* a closed figure is fitted into the space between the posts, however it leans */
  if(SHUT[fig]){const q=xa<xb||same&&xa<(lo+hi)/2?1:-1;let a=9,b=-9;for(let i=0;i<=60;i++){const o=F0(i/60),y=o[0]*fl*q*S2(lean)+o[1]*C2(lean);a=Math.min(a,y);b=Math.max(b,y)}const k=Math.min(1,zone*.94/((b-a)*Math.min(zone*.42,w*.15)*big));F=u=>{const o=F0(u);return[o[0]*k,o[1]*k]};mv=-(a+b)/2*k*Math.min(zone*.42,w*.15)*big}
  if(same){const R=Math.min(zone*.42,w*.15)*big,q=xa<(lo+hi)/2?1:-1,cx=xa+q*w*r(.42,.66),cy=zone*.5+mv,T=u=>{const o=F(u),X=o[0]*fl*q,Y=o[1];return[cx+(X*C2(lean)-Y*S2(lean))*R,cy+(X*S2(lean)+Y*C2(lean))*R]},z=T(0),P=[[xa,0],[xa+q*w*.03,z[1]*.55],[xa+q*w*.14,z[1]*r(.8,1)],[z[0]-q*R*r(.8,1.2),z[1]+r(-3,3)]];
   for(let i=0;i<=130;i++)P.push(T(i/130));const ey=Math.min(zone-6,z[1]+zone*r(.06,.16));P.push([z[0]-q*R*.9,ey],[xb+q*w*.14,ey+(zone-ey)*.25],[xb+q*w*.02,ey+(zone-ey)*.7],[xb,zone]);return put(P)}
  const sg=xa<xb?1:-1,shut=!!SHUT[fig],R=shut?Math.min(zone*.42,w*.15)*big:Math.min(zone*.27,w*.09)*big,wd=shut?0:WHOLE.test(fig)?Math.min(.66,6.4*R/w):r(.46,.72),c=shut?r(.3,.7):r(.14+wd/2,.86-wd/2),P=[],N=WHOLE.test(fig)?420:220,
   sw=[r(-.13,.13),r(-.08,.08),r(0,6),r(0,6)],T=u=>{const o=F(u),X=o[0]*fl*sg,Y=o[1];return shut?[(X*C2(lean)-Y*S2(lean))*R,(X*S2(lean)+Y*C2(lean))*R]:[X*R*1.15,Y*R+X*R*lean*.5]},z=shut?T(0):[0,0],cy=shut?zone*.5+mv+z[1]:zone*.5,
   /* the companions take the room that is left on either side */
   comp=[];for(const[x0,x1]of[[.13,c-(shut?R*1.7/w:wd/2)-.02],[c+(shut?R*1.7/w:wd/2)+.02,.87]])if(x1-x0>.09&&r()<.72){const k=Math.min(x1-x0,r(.10,.2)),x=r(x0,x1-k);comp.push([x,k,SMALL[r()*SMALL.length|0](r),Math.min(zone*.17,k*w*.24)*r(.7,1.1)])}
  let done=!shut;for(let i=0;i<=N;i++){const t=i/N;let x=xa+(xb-xa)*(t<.08?t*t/.16+t*.5:t>.92?1-((1-t)**2/.16+(1-t)*.5):t),y=(cy+zone*(sw[0]*S2(TAU*t*.8+sw[2])+sw[1]*S2(TAU*t*1.9+sw[3]))*env(t,.3)*(shut?.4:1));if(t<.14)y*=1-(1-t/.14)**2.2;if(t>.86)y+=(zone-y)*((t-.86)/.14)**2.2;
   if(!shut){const u=(t-c)/wd+.5;if(u>0&&u<1){if(WHOLE.test(fig)){const o=F(u),e=Math.min(1,u*18,(1-u)*18),m=wd*w/2/3.1;x=xa+(xb-xa)*c+o[0]*m*sg;y+=o[1]*R*1.1*e}else{const o=T(u),e=env(u,.13);x+=o[0]*e;y+=o[1]*e}}}
   for(const[a,k,G,q]of comp){const u=(t-a)/k;if(u>0&&u<1){const o=G(u),e=env(u,.1);x+=o[0]*q*sg*e;y+=o[1]*q*e}}
   P.push([x,y]);if(!done&&t>=c){done=true;for(let j=1;j<130;j++){const o=T(j/130);P.push([x+o[0]-z[0],Math.min(zone-2,Math.max(2,y+o[1]-z[1]))])}}}
  P[0]=[xa,0];P[P.length-1]=[xb,zone];return put(P)};
 /* beside an open page (tablet on its side, laptop) the thread runs down the gutter between the picture and the words, all the way. Between two
   posts it leaves the gutter for the empty stretch beside it, draws its figure there and comes back */
 const beside=(x,zone,h,fig,r,hi)=>{if(!fig)return`M${f1(x)} 0L${f1(x)} ${f1(h)}`;if(SHUT[fig])return between(x,x,zone,h,fig,r,x-14,Math.min(hi,x+480));
  const F=FIG[fig](r),whole=WHOLE.test(fig),R=Math.min(zone*.16,46)*r(.85,1.15),N=whole?420:240,ox=R*r(1.5,2.1),P=[[x,0],[x,zone*.1]],n=zone*.8;
  for(let i=0;i<=N;i++){const t=i/N,o=F(t),e=env(t,.14),run=whole?o[0]/6.2+.5:t;P.push([x+ox*e+o[1]*R*(whole?Math.min(1,t*18,(1-t)*18):e),zone*.1+n*run+(whole?0:o[0]*R*e)])}
  P.push([x,zone*.94],[x,zone],[x,h]);return soft(P.map(p=>[Math.max(x-14,p[0]),Math.min(h,Math.max(0,p[1]))]))};
 /* where the thing stands while the scene is shut: x, y, w, h in the frame of 412 by 360, and the ground under it (10-scene-worker.js) */
 const fit=(n,w,h)=>{const m=THINGS[n],k=Math.min(w/m[0],h/m[1]);return[m[0]*k,m[1]*k]},LID=/^(cooker|gift|clay-pot|pot|tiffin|kettle|ballot-box)$/;
 const stands=o=>{const at=(w,h,cx,b)=>{const[a,c]=fit(o.a,w,h);return{x:cx-a/2,y:b-c,w:a,h:c,g:b}};switch(o.how){case'over':return at(300,176,206,218);case'shadow':return at(150,118,116,242);case'opens':return at(290,LID.test(o.a)?170:250,206,260);case'under':return at(220,112,206,218);case'behind':{const b=at(170,104,206,260);return{x:206-b.w*.95,y:259-(259-b.y)*1.9,w:b.w*1.9,h:b.h*1.9,g:261}}case'inside':{const b=at(300,300,206,334);return{x:206-b.w*.47,y:216-(216-b.y)*.94,w:b.w*.94,h:b.h*.94,g:327}}case'reaches':return at(150,130,92,218);default:return at(300,190,206,218)}};
 /* the plain thread of a scene: down the margin and across under the picture's foot, from the one side to the other. It touches nothing that moves */
 const plain=(xa,xb,k,h,r)=>{const q=xa<xb?1:-1,w=Math.abs(xb-xa),a=r(.945,.955),b=r(.975,.99);return soft([[xa,0],[xa,h*.4],[xa+q*r(-1,2),h*.7],[xa+q*3*k,h*.86],[xa+q*16*k,h*(a-.02)],[xa+q*52*k,h*a],[xa+q*w*.4,h*b],[xa+q*w*.7,h*(b-.004)],[xb-q*46*k,h*(a+.012)],[xb-q*13*k,h*(a+.018)],[xb-q*1.5*k,h*(a+.032)],[xb,h*.995],[xb,h]])};
 /* a count stands in rows (10-scene-worker.js) */
 const grid=o=>{const N=o.of,cols=N<=5?N:N<=10?5:N<=12?4:N<=15?5:7,rows=Math.ceil(N/cols),cw=340/cols,ch=Math.min(cw*2.3,240/rows);return{cols,rows,cw,ch,y0:190-ch*rows/2,x0:206-cw*cols/2,w:cw*cols,h:ch*rows}};
 /* how low the loop beside the words must reach to go round all of it */
 const lowOf=o=>o.u?0:o.how=='counts'?grid(o).y0+grid(o).h+28:outline(o.a)?stands(o).g+19:0;
 /* S: in at the top (xa), down to the ground, over the thing, along the ground, out at the foot (xb). k and ox put the frame on the page */
 let FT=null;const inside=(o,p,xa,xb,k,ox,h,r)=>{FT=null;const T=(x,y)=>[ox+x*k,y*k],q=xa<xb?1:-1;let P,g;
  if(o.u||p.mood=='grim'||o.how=='counts'){
   if(o.u&&p.mood!='grim'){/* a photo: once round what everyone missed, when the writer has said where that is */if(!o.at)return'';const c=T(o.focus[0]*4.12,Math.min(78,Math.max(26,o.focus[1]))*3.6),a=r(58,74)*k,b=a*r(.72,.9);P=[[xa,0],[xa,h*.03],[xa+q*10*k,h*.07]];for(let i=0;i<=60;i++){const t=i/60,u=-Math.PI*.7+t*TAU*1.42,e=(.94+.2*t)*(1+.05*S2(t*9));P.push([c[0]+q*C2(u)*a*e,c[1]+S2(u)*b*e])}P.push([xb-q*34*k,h*.8],[xb-q*4*k,h*.88],[xb,h*.95],[xb,h]);return soft(P)}
   if(o.how=='counts'&&p.mood!='grim'){const{cols,rows,cw,ch,y0,x0}=grid(o);P=[[xa,0],[xa,T(0,y0+ch*.6)[1]]];let s=q;for(let j=0;j<rows;j++){const y=y0+(j+1)*ch+3,a=T(s>0?x0+cw*.1:412-x0-cw*.1,y),b=T(s>0?412-x0-cw*.1:x0+cw*.1,y);P.push(a,[a[0]+(b[0]-a[0])*.33,a[1]+1],[a[0]+(b[0]-a[0])*.66,a[1]-1],b);if(j<rows-1)P.push([b[0]+s*cw*.34*k,b[1]+ch*.5*k]);s=-s}if(s==q)P.push([P[P.length-1][0],T(0,316)[1]]);P.push([xb,h*.95],[xb,h]);return soft(P)}
   g=216*k;return`M${f1(xa)} 0C${f1(xa)} ${f1(g*.8)} ${f1(xa+q*30*k)} ${f1(g)} ${f1(xa+q*96*k)} ${f1(g)}L${f1(xb-q*96*k)} ${f1(g)}C${f1(xb-q*30*k)} ${f1(g)} ${f1(xb)} ${f1(g*1.12)} ${f1(xb)} ${f1(h)}`}
  const out=outline(o.a);if(!out)return'';const b=stands(o);P=out.map(z=>T(b.x+z[0]*b.w,b.y+z[1]*b.h));if(q<0)P.reverse();g=b.g*k;
  const a=P[0],z=P[P.length-1];FT=[a[0],g];const c1=Math.min(60*k,Math.abs(a[0]-xa)*.7),c2=Math.min(60*k,Math.abs(xb-z[0])*.7);
  return`M${f1(xa)} 0C${f1(xa)} ${f1(g*.62)} ${f1(xa)} ${f1(g)} ${f1(xa+q*c1)} ${f1(g)}L${f1(a[0])} ${f1(g)}L${ln(P)}L${f1(z[0])} ${f1(g)}L${f1(xb-q*c2)} ${f1(g)}C${f1(xb)} ${f1(g)} ${f1(xb)} ${f1(g+(h-g)*.4)} ${f1(xb)} ${f1(h)}`};
 /* a long straight side gets points of its own, or the curve would cut its corners */
 const close=(P,d)=>P.flatMap((p,i)=>{const z=P[i-1],n=z?Math.ceil(Math.hypot(p[0]-z[0],p[1]-z[1])/d):1;return Array.from({length:n},(_,j)=>{const t=(j+1)/n;return z?[z[0]+(p[0]-z[0])*t,z[1]+(p[1]-z[1])*t]:p})});
 /* in a scene beside the words: a loop thrown from the gutter round the thing, and back to the gutter below. x: the gutter; from y0 to y1.
   k and ox put the frame of 412 by 360 on the page */
 const lasso=(o,x,y0,y1,k,ox,r)=>{FT=null;if(o.u&&!o.at)return'';const T=(a,b)=>[ox+a*k,b*k],lim=y1-10*k,out=o.a&&!o.u&&o.how!='counts'&&outline(o.a);let P;
  if(!out){/* once round what everyone missed, or round the whole count, close about it. A thing that has no outline of its own gets none */if(!o.u&&o.how!='counts')return'';
   const G=!o.u&&grid(o),c=o.u?T(o.focus[0]*4.12,Math.min(70,Math.max(30,o.focus[1]))*3.6):T(206,G.y0+G.h/2),a=o.u?r(60,74)*k:(G.w/2+17)*k,b=o.u?a*r(.72,.9):(G.h/2+14)*k,xp=o.u?1:.27,R=v=>Math.sign(v)*Math.abs(v)**xp;P=[[x,y0],[x,y0+10*k],[x-7*k,y0+22*k],[x-34*k,y0+Math.max(20*k,(c[1]-b-y0)*.5+12*k)],[c[0]+a*.75,c[1]-b*1.02]];
   for(let i=0;i<=(o.u?100:200);i++){const t=i/(o.u?100:200),u=-1.15-t*(TAU+3.15),e=o.u?(.94+.14*t)*(1+.03*S2(t*9)):.985+.03*t;/* in over the top, round, and out along the foot: no corner anywhere */P.push([c[0]+R(C2(u))*a*e,Math.min(lim,c[1]+R(S2(u))*b*e)])}
   const z=P[P.length-1];P.push([c[0]+a*.9,Math.min(lim,c[1]+b*1.1)],[x-24*k,Math.min(lim,Math.max(c[1]+b*1.1,y1-34*k))],[x-2*k,y1-14*k],[x,y1-1],[x,y1]);return soft(P)}
  const b=stands(o),q=out.map(z=>T(b.x+z[0]*b.w,b.y+z[1]*b.h)).map(p=>[p[0],Math.min(lim-8*k,p[1])]),g=Math.min(lim-8*k,b.g*k),A=q[0],Z=q[q.length-1],l=Math.min(A[0],Z[0]),e=Math.max(A[0],Z[0]);if(A[0]>Z[0])q.reverse();FT=[l,g];
  /* down from the gutter, along the ground in front of the thing, up round its far side, over it, and out again under itself */
  P=[[x,y0],[x,y0+(g-y0)*.3],[x-(x-e)*.34,y0+(g-y0)*.86],[e+(x-e)*.22,g+7*k],[e-6*k,g+8*k],[(l+e)/2,g+8.5*k],[l+4*k,g+7*k],[l-13*k,g+3*k],[l-9*k,g-4*k],...close(q,7*k),[e+7*k,g+1*k],[e+(x-e)*.4,g+3*k],[x-(x-e)*.2,Math.max(g,y1-26*k)],[x,y1-12*k],[x,y1]];return soft(P)};
 /* the line the word hangs from. At its far end it already draws the figure of the first post, small */
 const headline=(x0,xe,h,rr,fig,r,from)=>{const end=xe-rr-6,P=[[x0,1.5]],F=fig&&(SHUT[fig]||FIG[fig]),wd=Math.min(96,end-from);if(!F||wd<50)return`M${f1(x0)} 1.5L${f1(xe-rr)} 1.5C${f1(xe-rr*.3)} 1.5 ${f1(xe)} ${f1(rr*.3)} ${f1(xe)} ${f1(rr)}L${f1(xe)} ${f1(h)}`;
  const f=F(r),shut=SHUT[fig],c=end-wd/2-r(0,Math.max(0,end-from-wd)*.5),R=shut?15:12;P.push([c-wd/2-20,1.5],[c-wd/2-6,1.5]);if(shut){let b=-9;for(let i=0;i<=40;i++)b=Math.max(b,f(i/40)[1]);const z=f(0),up=Math.min(0,.55-b);P.push([c-R*1.6,1.5]);for(let i=0;i<=110;i++){const o=f(i/110);P.push([c+o[0]*R,1.5+(o[1]+up)*R*env(i/110,.06)])}P.push([c+R*1.6,1.5])}
  else for(let i=0;i<=120;i++){const u=i/120,o=f(u),e=env(u,.14);P.push([c-wd/2+wd*u+(WHOLE.test(fig)?(o[0]/3.1+1-2*u)*wd/2*Math.min(1,u*18,(1-u)*18):o[0]*R*e),1.5+Math.max(-26,Math.min(13,o[1]*R*e-3*e))])}
  P.push([c+wd/2+6,1.5],[xe-rr,1.5],[xe-rr*.45,2.5],[xe-rr*.12,rr*.35],[xe,rr],[xe,h]);return soft(P)};
 let uid=0;
 /* one piece of thread: its three strands (tl) */
 const svg=(cls,w,h,d,a,b,x1,y1,x2,y2,r,far)=>{const e=el(cls),id='tg'+(++uid),D=YARN.spin(d,r,far);e.setAttribute('aria-hidden','true');e.style.width=f1(w)+'px';e.style.height=f1(h)+'px';
  e.innerHTML=`<svg width="${f1(w)}" height="${f1(h)}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"><stop style="--tc:${a}"/><stop offset="1" style="--tc:${b}"/></linearGradient></defs><path class="un" d="${d}"/><g class="tl" stroke="url(#${id})">${D.map((q,i)=>`<path class="y${i}" pathLength="1" d="${q}"/>`).join('')}</g></svg>`;e._d=d;return e};
 /* the loose end that leads it: the strands part there. There is only one, and it rides whichever piece is being drawn (sway) */
 const END=[[-5,0,0,0,5,-.6,10,-3.4],[-5,0,1,.5,6,1.2,12.5,.2,15,-.2,16.6,.6,17.5,2],[-5,0,0,.3,4,2,7.5,5.2]];
 const strip=(x,y,h,c,gr,r,c0=c)=>{const e=el('tW'+(gr?' gr':'')),id='tg'+(++uid),H=f1(h),D=YARN.spin(`M8 0L8 ${f1(Math.max(8,h))}`,r,.55);e.style.cssText=`left:${f1(x)}px;top:${f1(y)}px;height:${H}px;--h:${H}px;--tc:${c}`;
  e.innerHTML=`<div class="w1"><div class="w2"><svg width="16" height="${H}"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="90"><stop style="--tc:${c0}"/><stop offset="1" style="--tc:${c};stop-opacity:.52"/></linearGradient></defs><g stroke="url(#${id})">${D.map((q,i)=>`<path class="y${i}" d="${q}"/>`).join('')}</g></svg></div></div><svg class="wt" width="16" height="${H}"></svg>`;return e};
 const col=(n,d='#8E8B86')=>LIGHTS[n]||d;
 /* the small viewport: what the movements in 25-thread.css count from */
 let PB=null;const svh=()=>{if(!PB){PB=el('');PB.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';document.body.append(PB)}return PB.offsetHeight||innerHeight};
 /* read the page once, then write it once */
 const lay=()=>{headWide();/* a post the reader took away is passed by */const all=$$('.post',home),posts=all.filter(a=>a.offsetHeight||(a._th=null));W=home.clientWidth;vh=innerHeight;SV=svh();if(!posts.length||!J)return;const H=home.getBoundingClientRect(),wide=WIDE(),L=posts.map(a=>{const s=$('.stage',a),b=$('.box',a),t=$('.top',a),w=$('.words',a),ac=$('.acts',a),l=$('.line',a),pr=a.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(t);const tr=rg.getBoundingClientRect(),wr=w.getBoundingClientRect(),cs=getComputedStyle(w);
   const sh=s.offsetHeight,bw=b.offsetWidth,top=wide?pr.top+(SV-sh)/2:t.getBoundingClientRect().bottom,bx=b.getBoundingClientRect().left;
   /* a line that came back stands between two posts: the thread runs past it, and makes its figure after */
   const rt=a.previousElementSibling,rl=rt&&rt.classList.contains('ret')&&$('.line,.sk',rt),sk=rl?rl.getBoundingClientRect().bottom+34-H.top:0;
   return{sk,a,s,sh,bw,bx:bx-H.left,top:top-H.top,pt:pr.top-H.top,sl:s.getBoundingClientRect().left-H.left,tt:tr.top-H.top,wl:wr.left+parseFloat(cs.paddingLeft)-H.left,wr:wr.right-parseFloat(cs.paddingRight)-H.left,ac:(ac?ac.getBoundingClientRect().bottom:wr.bottom)-H.top,ly:l?l.getBoundingClientRect().top+Math.min(18,l.offsetHeight/2)-H.top:0}});
  const hdw=$('.hd .su',home),hr=hdw&&hdw.getBoundingClientRect(),bl=hdw&&$('i',hdw),mp=$('.hd .mean p',home),mr=mp&&(()=>{const g=document.createRange();g.selectNodeContents(mp);return g.getBoundingClientRect()})(),hd=$('.hd',home),date=DAY&&(DAY.show||DAY.date)||today(),figs=figures(all.map(a=>a._p||{id:'end',mood:'calm',sub:'end'}),date).filter((_,i)=>posts.includes(all[i]));
  if(!over)YARN.tiles(rng(date+'|yarn'));else over.remove();$$('.tS,.tk,.tcv',home).forEach(e=>e.remove());HD=null;over=el('thr');over.setAttribute('aria-hidden','true');ON=[];
  /* the two sides it may hang on, in the margins of a phone. On a laptop there is one place, the gutter */
  const side=(m,right)=>wide?m.bx+m.bw+22:right?Math.min(W-9.5,m.wr+11):Math.max(9.5,m.wl-11);
  let was=null,D0=null;const out=[];
  L.forEach((m,i)=>{const p=m.a._p||{id:'end',mood:'calm',sub:'end'},o=m.a._o,r=rng(date+'|'+p.id+'|'+all.indexOf(m.a)),right=wide||(was?(SHUT[figs[i]]&&r()<.55?was.right:!was.right):true),k=m.bw/412,grim=p.mood=='grim';
   /* in at one side, out at the other */
   const xa=side(m,right),xb=side(m,!right),ay=wide?Math.round(m.sh*.2):0,bt=wide?Math.round(Math.min(m.sh*.86,SV*.8-(SV-m.sh)/2-10)):m.sh,by=wide&&!grim?Math.round(Math.max(bt,Math.min(m.sh*.985,lowOf(o)*k))):bt,y2=m.top+ay,ca=col(o.light),cb=col(o.light2,ca);
   if(was&&m.sk>was.y){const h=m.sk-was.y,e=strip(was.x,was.y,h,was.c,grim,r);out.push(e);ON.push({k:'W',e,y:was.y,h,x:was.x,c:was.c,gr:grim});was.y=m.sk}
   if(was){const y0=was.y,h=y2-y0,zone=Math.max(40,Math.min(h-10,m.tt-(wide?26:10)-y0)),x0=wide?xa-40:0,w=wide?m.wr-x0:W,e=svg('tG'+(grim?' gr':''),w,h,wide?beside(40,zone,h,grim?'':figs[i],r,w-6):between(was.x,xa,zone,h,grim?'':figs[i],r,9.5,W-9.5),was.c,ca,0,0,0,h,r);if(wide)e.style.left=f1(x0)+'px';e.style.top=f1(y0)+'px';e.style.setProperty('--h',f1(h)+'px');out.push(e);ON.push({k:'G',e,y:y0,h,c:was.c,c2:ca,gr:grim})}
   else if(hr){const x0=hr.left-H.left-2,y0=(bl?bl.getBoundingClientRect().bottom-parseFloat(getComputedStyle(hdw).fontSize)*SHI:hr.top)-H.top,xe=xa,mx=mr?mr.right-H.left+10:hr.right-H.left+150,w0=W;const HDF=(h,r)=>{/* through the six lessons at the top of Home on its way down */const wv=!wide&&$('.hd .wvl',home),O=home.getBoundingClientRect(),K=wv&&wv.offsetWidth?WEAVE.spots(wv,O.left,O.top+y0-1.5):null;const rr=Math.min(26,h*.3);let way=headline(x0,xe,K&&K.length?rr+2:h,rr,figs[0],r,mx);if(K&&K.length){way+=WEAVE.way(K,xe,rr+2,xe,Math.min(h-4,K[K.length-1].b+46))+`L${f1(xe)} ${f1(h)}`}const e=svg('tG hdl'+(K?' long':''),w0,h,way,'#F4C98A',ca,0,0,0,h,r,.4);e.style.top=f1(y0-1.5)+'px';e.style.setProperty('--h',f1(h)+'px');return{k:'G',e,y:y0-1.5,h,c:'#F4C98A',c2:ca}};HD=HDF(y2-y0+2,r);out.push(HD.e)}
   /* in the scene */
   const Q=m.a._th={o:null,v:null,c:null};if(!wide||!grim){const sw=wide?Math.max(m.s.offsetWidth,xa-m.sl+10):m.s.offsetWidth,put=(cls,d,far)=>{const e=svg('tS '+cls+(i?'':' first')+(grim?' gr':''),sw,m.sh,d,ca,grim?ca:cb,0,ay,0,by,r,far);m.s.append(e);return e},
     d=p.plain?'':wide?lasso(o,xa-m.sl,ay,by,k,m.bx-m.sl,r):inside(o,p,xa-m.sl,xb-m.sl,k,m.bx-m.sl,m.sh,r),ft=FT;
    /* while the loop is out, the gutter beside it is bare: the thread is in the picture. Before the picture turns, the gutter shows its thread again */
    if(wide&&d){const c=Q.c=el('tcv');c.style.cssText=`left:${f1(xa-m.sl-9)}px;top:${ay+1}px;height:${by-ay-2}px`;m.s.append(c)}
    if(!wide)Q.v=put('tV',plain(xa-m.sl,xb-m.sl,k,m.sh,rng(date+'|v|'+p.id)),.7);if(d)Q.o=put('tO',d,1.25);const S=Q.o||Q.v;
    if(!i&&S)D0=[S,S._d,ft];const tk=el('tk');tk.style.top=f1(y2-m.pt)+'px';m.a.append(tk);/* it is whole by the time the tip is at bt, also when it reaches lower */m.a.style.setProperty('--sh1',(bt-ay)+'px');if(S)ON.push({k:'S',e:S,e2:Q.o&&Q.v,y:y2,h:bt-ay,a:m.a,c:ca,c2:cb,gr:grim,s:m.s,fi:!i})}
   const v0=m.a._v;m.a._v=undefined;turned(m.a,v0==null?-LEAD:v0);
   /* beside the words, down to where the next figure starts */
   const nx=L[i+1],y0=wide?y2:m.top+m.sh,y1=nx?wide?Math.min(nx.tt-90,Math.max(m.ac+14,nx.pt-m.sh+by+12)):Math.min(nx.pt-8,m.ac+14):0;
   if(nx){const e=strip(xb,y0,y1-y0,cb,grim,r,wide?ca:cb);if(!i)e.classList.add('wf');out.push(e);ON.push({k:'W',e,y:y0,h:y1-y0,x:xb,c:cb,gr:grim});if(m.ly){const b=el('tb'+(grim?' gr':''),'<i></i>');b.style.cssText=`left:${f1(xb)}px;top:${f1(m.ly)}px;--tc:${cb}`;out.push(b);ON.push({k:'b',e:b,y:m.ly,h:30})}was={x:xb,y:y1,c:cb,right:!right}}
   else knot(m,xb,cb,L,out,date,y0,wide,H)});
  over.append(...out);home.prepend(over);sig=place();watchPlace();fl0=fl0||performance.now();tips();DAWN.go();if(!SDA||RM.matches)step3()};
 /* the last post ties it off: one bead for each post turned over, wound from the thread itself */
 const knot=(m,xb,cb,L,out,date,y0,wide,H)=>{const w=$('.kn',m.a);if(!w)return;const q=w.getBoundingClientRect(),yk=q.top-H.top,x0=q.left-H.left,ww=q.width,hh=86,n=L.length-1,r=rng(date+'|knot'),from=xb<x0+ww/2?1:-1;
  const e=yk>y0&&strip(xb,y0,yk-y0,cb,false,r);if(e){out.push(e);ON.push({k:'W',e,y:y0,h:yk-y0,x:xb,c:cb})}
  const kw=72,a=from>0?14:ww-14,b=from>0?ww-kw-6:kw+6,y=hh*.46,sag=r(3.5,5),X=t=>a+(b-a)*t,Y=t=>y+S2(Math.PI*t)*sag+S2(TAU*t*r(1,1.01))*2;let P=[[xb-x0,0],[xb-x0,y*.5]];for(let i=0;i<=16;i++)P.push([X(i/16),Y(i/16)]);
  const c=[b+from*kw*.44,y+2];for(let i=0;i<=44;i++){const u=TAU*(i/44)+Math.PI/2;P.push([c[0]+from*(S2(u)+2*S2(2*u))*-9.6,c[1]-(C2(u)-2*C2(2*u))*8.6])}P.push([c[0]+from*31,y-3],[c[0]+from*40,y+8],[c[0]+from*35,y+22]);
  const s=svg('tK gr',ww,hh,soft(P),'#F4C98A','#F4C98A',0,0,from>0?ww:0,0,r,0),D=YARN.strands(soft(P),r,0),Q=YARN.flat(soft(P)).P,X2=[];s.classList.remove('gr');$$('.tl path',s).forEach((e,i)=>e.setAttribute('d',YARN.pen(D[i])));
  /* really tied: where the thread crosses itself it goes over, then under */
  for(let i=1;i<Q.length;i++)for(let j=i+3;j<Q.length;j++){const[a,b]=[Q[i-1],Q[i]],[c1,d1]=[Q[j-1],Q[j]],z=(b[0]-a[0])*(d1[1]-c1[1])-(b[1]-a[1])*(d1[0]-c1[0]);if(!z)continue;const u=((c1[0]-a[0])*(d1[1]-c1[1])-(c1[1]-a[1])*(d1[0]-c1[0]))/z,v=((c1[0]-a[0])*(b[1]-a[1])-(c1[1]-a[1])*(b[0]-a[0]))/z;if(u>=0&&u<1&&v>=0&&v<1)X2.push(i,j)}
  const tie=X2.sort((a,b)=>a-b).filter((_,i)=>i%2).map(i=>{const at=(q,k)=>q.slice(Math.max(0,i-k),i+k);return`<g class="ty" style="--i:${(i/Q.length).toFixed(3)}"><path class="yc" d="M${ln(at(Q,2))}"/>${D.map((q,n)=>`<path class="y${n}" d="M${ln(at(q,4))}"/>`).join('')}</g>`}).join('');
  const g=$('svg',s);g.insertAdjacentHTML('beforeend',tie+L.slice(0,n).map((z,i)=>{const t=(i+.7)/(n+.4),a=Math.atan2(Y(t+.01)-Y(t),X(t+.01)-X(t))*57.3+r(-10,10);return`<g transform="translate(${f1(X(t))} ${f1(Y(t))}) rotate(${f1(a)})"><g class="bd" style="--i:${i}">${YARN.bead(r,r(5.1,5.9))}</g></g>`}).join(''));w.replaceChildren(s);CLOTH.put(w,L.slice(0,n).map(z=>z.a._p).filter(Boolean),date,Math.min(a,b)+2,Math.min(Math.abs(b-a)-4,wide?400:500),y+sag*.7-3);ON.push({k:'K',e:s,y:yk,h:hh})};
 /* the loose end leans back as the page moves, and swings to rest when it stops: one small spring, only while something moves */
 let FR=null,fk=null,sw=0,sv=0,sy=0,sR=0,st0=0,rp=0,sT0=0,sw0=0;const tips=()=>{if(!FR){const NS='http://www.w3.org/2000/svg';FR=document.createElementNS(NS,'g');FR.setAttribute('class','fr');FR._d=[0,1,2].map(k=>{const p=document.createElementNS(NS,'path');p.setAttribute('class','y'+k);FR.append(p);return p})}fk=null;rp=0;FR.remove();if(RM.matches)return;sy=scrollY;st0=performance.now();sway()};
 const done=q=>1-parseFloat(getComputedStyle($('.tl',q.e)).strokeDashoffset);
 /* sixty steps a second, whatever the screen does; between two steps it is drawn part of the way */
 const sway=()=>{if(!sR&&FR&&!RM.matches)sR=requestAnimationFrame(f=>{sR=0;const y=scrollY,early=f-st0<3300;if(f-sT0>120)sT0=f-17;const n=Math.min(6,Math.floor((f-sT0)/16.6667+.02)),d=n?Math.max(-60,Math.min(60,(y-sy)/n)):0;if(n){sy=y;sT0+=n*16.6667}for(let i=0;i<n;i++){sw0=sw;sv+=-d*.5-sw*.075-sv*.17+(early?S2(f/95)*1.2:0);sw=Math.max(-46,Math.min(46,sw+sv))}const lean=sw0+(sw-sw0)*Math.min(1,Math.max(0,(f-sT0)/16.6667));
  /* the piece in hand is the first that isn't whole yet; the first two of the day draw themselves */
  const tip=y-home.offsetTop+SV*tipY();let q=null,u=0;if(early&&HD&&(u=done(HD))<.999)q=HD;else for(const z of ON){if(z.k=='b')continue;if(z.fi){if(early&&(u=done(z))<.999){q=z;break}continue}u=(tip-z.y)/z.h;if(u<1){q=z;break}}
  /* it lives in the drawing of its piece and takes its colour. Written as a line and not moved as a layer, which would have the page sorted again on every frame */
  /* when the first piece is laid, the thread goes on from there: the next piece grows out of it, and the loose end never leaves the page */
  if(q&&q.k=='W'&&fk&&fk.fi&&early&&u>0){rp=f;q.e.style.animation='none';q.gr0=1}
  if(rp){const w=q&&q.gr0?q:ON.find(z=>z.gr0);let t=(f-rp)/420;if(t>=1||w!==q){rp=0;t=1}t=t*t*(3-2*t);if(w){w.e.firstChild.style.clipPath=rp?`inset(0 -20px ${f1(Math.min(1,Math.max(0,u))*w.h*(1-t))}px -20px)`:'';if(w===q)u*=t;if(!rp)w.gr0=0}}
  if(!q||q.k=='K'){if(fk!==q){fk=q;FR.remove()}}
  else{u=Math.max(0,u);let x,Y,a=90;if(q.k=='W'){x=8;Y=u*q.h}else{const P=q.P||(q.P=YARN.flat(q.e._d).P),n=u*(P.length-1),i=Math.min(P.length-2,n|0),t=n-i,A=P[i],B=P[i+1],C=P[Math.min(P.length-1,i+3)],Z=P[Math.max(0,i-2)];x=A[0]+(B[0]-A[0])*t;Y=A[1]+(B[1]-A[1])*t;a=Math.atan2(C[1]-Z[1],C[0]-Z[0])*57.3}
   if(fk!==q){fk=q;const g=q.k=='W'?$('.wt',q.e):$('svg',q.e),l=q.k!='W'&&$('.tl',g);l?FR.setAttribute('stroke',l.getAttribute('stroke')):FR.removeAttribute('stroke');g.append(FR)}
   END.forEach((p,k)=>{let d='';for(let i=0;i<p.length;i+=2){/* it bends more towards its tip */const w=(a+lean*(.35+Math.max(0,p[i])/14))/57.3,c=C2(w),n=S2(w);d+=(i?i==2?'C':' ':'M')+f1(x+p[i]*c-p[i+1]*n)+' '+f1(Y+p[i]*n+p[i+1]*c)}FR._d[k].setAttribute('d',d)})}
  if(early||rp||Math.abs(sw)>.2||Math.abs(sv)>.1||d||y!=sy)sway()})};
 addEventListener('scroll',sway,{passive:true});
 /* browsers that can't tie a movement to the scroll, and readers who want none: the same thread, stepped */
 let sT=0;const step3=()=>{if(sT)return;sT=requestAnimationFrame(()=>{sT=0;const top=scrollY-home.offsetTop,tip=top+SV*tipY();for(const q of ON){const on=q.y<top+vh*1.3&&q.y+q.h>top-vh;let u=(tip-q.y)/q.h;u=u<0?0:u>1?1:u;if(RM.matches)u=1;if(q.k=='S'&&q.e.classList.contains('first'))u=1;if(!on||q.u===u)continue;q.u=u;q.e.style.setProperty('--u',u.toFixed(4));if(q.e2)q.e2.style.setProperty('--u',u.toFixed(4))}})};
 if(!SDA||RM.matches)addEventListener('scroll',step3,{passive:true});
 let lT=0;const later=(ms=0)=>{clearTimeout(lT);lT=setTimeout(()=>lines().then(()=>requestAnimationFrame(lay)),ms)};
 addEventListener('resize',()=>{SV=svh();if(home.clientWidth!=W||Math.abs(innerHeight-vh)>vh*.18){/* a tablet turned round: the thread is laid again, and stands there at once, without its first drawing */home.classList.add('relaid');later(160)}});
 /* a window made lower, a size of text, a line that came late: when a post or its picture is not where it was, the thread is laid again there */
 let sig='';const place=()=>{const s=$('.stage',home);if(!s)return'';const y=home.getBoundingClientRect().top;return[s.offsetWidth,s.offsetHeight,...$$('.post>.top,.post>.words>.acts',home).filter(e=>e.offsetHeight).map(e=>Math.round(e.getBoundingClientRect().top-y))].join()};
 let RO=null,fl0=0;const watchPlace=()=>{if(RO||!window.ResizeObserver)return;RO=new ResizeObserver(()=>{if(!over||!over.isConnected||!home.clientWidth)return;const p=place();if(p&&p!=sig){/* once the first drawing is over, without drawing it again */if(performance.now()-fl0>4500&&!home.classList.contains('waits'))home.classList.add('relaid');later(160)}});RO.observe(home)};
 return{wake:()=>{st0=performance.now();sy=scrollY;sway()},svh:()=>SV||(SV=svh()),
  /* the words at the top of Home grew or shrank by d, and everything under them moved as one: the thread moves with it, and only its
     first stretch grows longer. Laying all of it costs a slow phone a third of a second, just as the reader comes back to Home */
  shift:d=>{if(!over||!over.isConnected||!HD||HD.h+d<60)return later();for(const e of over.children)if(e!==HD.e&&e.style.top)e.style.top=f1(parseFloat(e.style.top)+d)+'px';for(const q of ON)q.y+=d;
   /* under its first corner it goes straight down: everything from there on moves, and the straight part takes up the difference */
   const e=HD.e,Y=27;for(const q of e.querySelectorAll('path'))q.setAttribute('d',q.getAttribute('d').replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,x,y)=>+y>Y?x+' '+f1(+y+d):m));HD.h+=d;e.style.height=e.firstChild.style.height=f1(HD.h)+'px';e.style.setProperty('--h',f1(HD.h)+'px');home.classList.add('relaid');sig=place();fk=null},
  lay:()=>{fl0=0;home.classList.remove('relaid');later()},lines,figures,between,rng,FN,inside,_t:(L,d)=>{const f=figures(L,d);return L.map((p,i)=>{const r=rng(d+'|'+p.id+'|'+i);r();return{f:f[i],d:between(i%2?9:403,i%2?403:9,110,190,p.mood=='grim'?'':f[i],r,9,403)}})}}})();
const SHI=.5985;/* the line a Devanagari word hangs from, above its baseline, in ems. Browsers place the baseline differently, so it is measured */
