/* ---------- line-art motion graphics (since 15 Dec, round 3) ----------
   Every picture is thin lines on a dark panel: one key fact, one small chart drawn from the story's own numbers,
   and a line icon for the topic. No people, figures or characters. Lines draw in once when the card reaches the
   screen and the scroll has stopped, then everything stays still (see 15-pictures.css). */
const LFF="-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const l1=n=>(+n).toFixed(1).replace(/\.0$/,'');
/* labels: never smaller than 9.5 in the 360-wide picture (a phone shows it near 1:1) and never fainter than .72, so small
   chart words stay readable (audit, 19 Dec); a label with a width (mw) still shrinks to fit it */
const lT=(x,y,t,o)=>{o={ff:LFF,...(o||{})};if(o.fs&&o.fs<10)o.fs=+(o.fs+1.5).toFixed(1);if(isLt()){o.op=1}else if(o.op!=null&&o.op>=.5&&o.op<.72)o.op=.72;return aT(l1(x),l1(y),t,o)};
const lD=d=>` style="--d:${(+d).toFixed(2)}s"`;
const upC=()=>isLt()?'#006e49':'#00ba7c',dnC=()=>isLt()?'#c01824':'#f4212e';
const LGI=()=>isLt()?'#0f1419':'#fff',LBGK=()=>isLt()?'#f6f8fa':'#0b0d10';
/* a drawn line: draws itself in once (class lnd) */
const lP=(d,o)=>{o=o||{};return `<path class="lnd" pathLength="1" d="${d}" fill="none" stroke="${o.c||'var(--fg)'}" stroke-opacity="${o.op??1}" stroke-width="${o.w||1.4}" stroke-linecap="${o.cap||'round'}" stroke-linejoin="round"${lD(o.d||0)}/>`};
/* anything else fades in once (class lnf) */
const lF=(s,d)=>`<g class="lnf"${lD(d||0)}>${s}</g>`;
const lArc=(cx,cy,r,a0,a1)=>{const p=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)],[x0,y0]=p(a0),[x1,y1]=p(a1),big=Math.abs(a1-a0)>Math.PI?1:0;return `M${l1(x0)} ${l1(y0)}A${l1(r)} ${l1(r)} 0 ${big} ${a1>a0?1:0} ${l1(x1)} ${l1(y1)}`};
const lCirc=(cx,cy,r)=>`M${l1(cx-r)} ${l1(cy)}a${l1(r)} ${l1(r)} 0 1 0 ${l1(2*r)} 0a${l1(r)} ${l1(r)} 0 1 0 ${l1(-2*r)} 0`;
const lDots=(pts,r)=>pts.map(([x,y])=>lCirc(x,y,r)).join('');
const lNumOf=v=>{if(typeof v=='number')return v;const n=parseFloat(String(v??'').replace(/[−–]/g,'-').replace(/[^\d.+-]/g,''));return isNaN(n)?null:n};
const lFmt=(n,v,sg)=>{v=v||{};if(n==null||isNaN(n))return '';const d=v.dec!=null?v.dec:Math.abs(n)>=100||n%1==0?0:Math.abs(n)<1?2:1;
 const s=Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});return (n<0?'−':sg&&n>0?'+':'')+(v.pre||'')+s+(v.unit??v.suf??'')};
const lWrap=(t,fs,w,max)=>{const cpl=Math.max(6,Math.floor(w/(fs*.56))),W=unmk(t||'').split(/\s+/).filter(Boolean),L=[];let c='';
 for(const x of W){if((c+' '+x).trim().length>cpl&&c){L.push(c);c=x}else c=(c+' '+x).trim()}if(c)L.push(c);
 if(L.length>max){const k=L.slice(0,max);k[max-1]=(/\s/.test(k[max-1])?k[max-1].replace(/\s*\S*$/,''):k[max-1])+'…';return k}return L};

/* ---- line icons, drawn on a 24 grid ---- */
const LIC={
 chip:'<path d="M7.5 6h9A1.5 1.5 0 0 1 18 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 16.5v-9A1.5 1.5 0 0 1 7.5 6z"/><path d="M9.5 9.5h5v5h-5z"/><path d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"/>',
 barrel:'<path d="M7 3h10c1.6 3.5 1.6 14.5 0 18H7C5.4 17.5 5.4 6.5 7 3z"/><path d="M5.9 8h12.2M5.9 16h12.2"/>',
 dome:'<path d="M12 2v3M8 10a4 4 0 0 1 8 0M6 10h12M7 10v9M10 10v9M14 10v9M17 10v9M4 21h16"/>',
 ballot:'<path d="M4 11h16v10H4z"/><path d="M9 15h6M8 11V4h8v7"/><path d="M10 7.5l1.5 1.5L14 6"/>',
 pyramid:'<path d="M2 20L12 4l10 16z"/><path d="M12 4l3 16M6.5 13h8"/>',
 quake:'<path d="M2 12h4l2-5 3 11 3-14 2 10 2-2h4"/>',
 bowl:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M8 21h8M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
 plane:'<path d="M12 2c.9 0 1.5 1 1.5 2.5V9l7 4v2l-7-2v5l2 1.5V21L12 20l-3.5 1v-1.5l2-1.5v-5l-7 2v-2l7-4V4.5C10.5 3 11.1 2 12 2z"/>',
 planet:'<path d="M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z"/><path d="M5.5 15.5C2 18 2.5 19.5 6 18.6S16 15 19 12.4s2.6-4.5-1.3-3.2"/>',
 globe:'<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 screen:'<path d="M3 4h18v12H3z"/><path d="M8 20h8M12 16v4M10 7.5l4 2.5-4 2.5z"/>',
 cal:'<path d="M3 5h18v16H3z"/><path d="M3 10h18M8 3v4M16 3v4M7 14h2M11 14h2M15 14h2M7 17h2"/>',
 leaf:'<path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14z"/><path d="M5 19l9-9"/>',
 chair:'<path d="M7 3v10h10V3M7 13l-1 8M17 13l1 8M7 17h10"/>',
 ship:'<path d="M3 15h18l-3 5H6z"/><path d="M6 15V9h12v6M9 9V5h6v4"/>',
 crate:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
 server:'<path d="M4 3h16v7H4zM4 14h16v7H4z"/><path d="M7.5 6.5h2M7.5 17.5h2"/>',
 cloud:'<path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.4A4.2 4.2 0 0 1 17 18z"/>',
 gauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
 pct:'<path d="M5 19L19 5"/><path d="M9.5 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19.5 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/>',
 gold:'<path d="M3 20l2-5h6l2 5zM11 20l2-5h6l2 5zM7 15l2-5h6l2 5z"/>',
 up:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
 down:'<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
 bank:'<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
 scale:'<path d="M12 3v18M7 21h10M4 7h16M4 7l-2.5 6h5zM20 7l-2.5 6h5z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 burst:'<path d="M12 2l2 6 6-3-3 6 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-6 6 3z"/>',
 seats:'<path d="M3 20a9 9 0 0 1 18 0"/><path d="M6 15a1.6 1.6 0 1 1 0 .1zM12 10a1.6 1.6 0 1 1 0 .1zM18 15a1.6 1.6 0 1 1 0 .1z"/>',
 coin:'<path d="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z"/><path d="M12 7v10M14.5 9.5h-3.5a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9.5"/>',
 target:'<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z"/><path d="M12 12h.01"/>',
 spiral:'<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3 3 0 0 1 10.5 10.5 4.5 4.5 0 0 1 15 6a6 6 0 0 1 6 6 7.5 7.5 0 0 1-7.5 7.5A9 9 0 0 1 4.5 10.5"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 sigma:'<path d="M17 4H6l6 8-6 8h11"/>',
 code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
 tree:'<path d="M12 6.5V11M5 17v-4h14v4M12 11v6"/><path d="M14 4.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM7 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM14 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/>',
 book:'<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>',
 hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>',
 bars:'<path d="M4 20V10M10 20V4M16 20v-8M2 20h20"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 key:'<path d="M10 14a4 4 0 1 1-1-6.6M10 10l10 0M17 10v3M20 10v4"/>',
 atom:'<path d="M2 12c0-2.2 4.5-4 10-4s10 1.8 10 4-4.5 4-10 4-10-1.8-10-4z"/><path d="M7 3.3c1.9-1.1 5.7 1.9 8.5 6.7s3.4 9.6 1.5 10.7-5.7-1.9-8.5-6.7S5.1 4.4 7 3.3z"/>',
 heart:'<path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8 2.2C20 15.4 12 20 12 20z"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'};
/* the icon is all <path>, so every stroke can draw itself in */
const lIcon=(k,x,y,s,o)=>{o=o||{};const g=LIC[k]||LIC.globe,sw=(o.w||1.5)/s;
 return `<g transform="translate(${l1(x)} ${l1(y)}) scale(${(+s).toFixed(3)})" fill="none" stroke="${o.c||'var(--ac)'}" stroke-width="${sw.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${g.replace(/<path /g,`<path class="lnd" pathLength="1"${lD(o.d||0)} `)}</g>`};
/* which icon fits a story: its own picture name first, then its chart, then its words */
const LKEY=[[/earthquake|quake|tremor/,'quake'],[/famine|hunger|food/,'bowl'],[/airline|aircraft|plane|flight|airport/,'plane'],[/planet|orbit|space|rocket|moon landing|nasa|asteroid/,'planet'],
 [/chip|semiconductor|nvidia|broadcom|intel|amd|tsmc/,'chip'],[/crude|oil|brent|opec|barrel/,'barrel'],[/gold/,'gold'],[/fed\b|rate hike|rate cut|rate rise|rates\b|yield|interest rate|inflation/,'pct'],
 [/vix|fear gauge|volatility/,'gauge'],[/cloud|oracle|data cent|server|\bai\b/,'server'],[/video|summit|g20|g7/,'screen'],[/truce|ceasefire|peace/,'cal'],
 [/tariff|trade deal|trade talks|export|import|shipping|port\b/,'crate'],[/strait|hormuz|tanker|navy|sea\b/,'ship'],[/veto|security council|\bun\b|united nations/,'seats'],
 [/parliament|knesset|vote|election|house votes|senate|congress|shutdown|prime minister/,'ballot'],[/pharaoh|pyramid|archaeolog|tomb|ancient/,'pyramid'],
 [/prison|attack|strike|blast|bomb|killed|dead/,'burst'],[/skips|absent|empty seat/,'chair'],[/gdp|economy|economies/,'globe'],[/bank|lender/,'bank'],[/court|law|ruling|judge/,'scale'],
 [/stocks fell|fell|drop|slide|slump|plunge|lower/,'down'],[/rise|rose|jump|gain|record high|rally/,'up']];
const LSC={chip:'chip',oil:'barrel',capitol:'dome',vote:'ballot',dig:'pyramid',blast:'burst',space:'planet',climate:'leaf',deal:'link',peace:'leaf',market:'bars',dial:'gauge',
 council:'seats',bubbles:'globe',levers:'scale',bond:'pct',flows:'ship',strait:'ship',piles:'gold',bank:'bank',map:'globe'};
const LSUBJ={micro:'coin',money:'coin',game:'target',psych:'spiral',pers:'chat',ethics:'scale',math:'sigma',stat:'bars',cs:'code',ai:'chip',ml:'tree',philo:'book',veda:'book',macro:'globe',fin:'coin',wis:'book',hist:'hourglass',how:'gauge',big:'atom',story:'book',nature:'leaf',words:'chat',power:'bolt',bio:'leaf',phys:'atom',chem:'atom',envs:'globe',mnat:'leaf',anim:'tree',grit:'target'};
/* the story's short name speaks first, then the picture it was given, then the rest of its words: a close that mentions
   gold in passing keeps the market's bars (audit, 19 Dec) */
const LGEN=new Set(['map','bubbles']);
const lKey=(t,still)=>{t=String(t||'').toLowerCase();if(t)for(const [re,k] of LKEY)if((!still||k!='up'&&k!='down')&&re.test(t))return k;return ''};
function lIconFor(o){return lKey(o.kick,1)||(!LGEN.has(o.base)&&LSC[o.base])||lKey(o.words)||LSC[o.base]||LSC[(o.v||{}).k]||{news:'globe',mkt:'bars',world:'globe'}[o.k]||'globe'}

/* ---- the quiet backgrounds: each story gets one, chosen by its section and its own id ---- */
const LBG={
 grid:(t,h)=>`<defs><pattern id="aKlng" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="${LGI()}" stroke-opacity="${isLt()?'.08':'.055'}" stroke-width=".6"/></pattern></defs><rect x="0" y="${t}" width="360" height="${h}" fill="url(#aKlng)"/>`,
 dots:(t,h)=>`<defs><pattern id="aKlnd" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M1.5 1.5h.01" stroke="${LGI()}" stroke-opacity="${isLt()?'.22':'.18'}" stroke-width="1.4" stroke-linecap="round"/></pattern></defs><rect x="0" y="${t}" width="360" height="${h}" fill="url(#aKlnd)"/>`,
 rings:(t,h,s)=>{const cx=s%2?352:8,cy=t+h-6;return `<g fill="none" stroke="${LGI()}" stroke-width=".7">${[40,80,120,160,200,240,280].map((r,i)=>`<path d="${lCirc(cx,cy,r)}" stroke-opacity="${(.11-i*.012).toFixed(3)}"/>`).join('')}</g>`},
 lines:(t,h)=>{let d='';for(let y=t+12;y<t+h;y+=14)d+=`M0 ${y}H360`;return `<path d="${d}" stroke="${LGI()}" stroke-opacity="${isLt()?'.07':'.045'}" stroke-width=".6"/>`},
 contour:(t,h,s)=>{let o='';for(let i=0;i<7;i++){const y=t+h*.25+i*h*.1,a=6+i*1.5;let d=`M-10 ${l1(y)}`;for(let x=-10;x<=370;x+=30)d+=`L${x} ${l1(y+a*Math.sin((x+s*13+i*40)/60))}`;o+=`<path d="${d}" fill="none" stroke="${LGI()}" stroke-opacity="${(.055+i*.01).toFixed(3)}" stroke-width=".8"/>`}return o},
 meridian:(t,h,s)=>{const cx=s%2?300:60,cy=t+h/2,r=h*.62;let o=`<g fill="none" stroke="${LGI()}" stroke-opacity="${isLt()?'.09':'.06'}" stroke-width=".7"><path d="${lCirc(cx,cy,r)}"/>`;for(const k of [.35,.7])o+=`<path d="M${cx} ${l1(cy-r)}A${l1(r*k)} ${l1(r)} 0 0 0 ${cx} ${l1(cy+r)}A${l1(r*k)} ${l1(r)} 0 0 0 ${cx} ${l1(cy-r)}"/>`;for(const k of [-.5,0,.5])o+=`<path d="M${l1(cx-r*Math.sqrt(1-k*k))} ${l1(cy+r*k)}H${l1(cx+r*Math.sqrt(1-k*k))}"/>`;return o+'</g>'}};
const LBGS={news:['rings','lines','contour'],mkt:['grid','lines'],world:['meridian','dots'],lesson:['grid','dots'],poem:['contour','dots']};
const lBack=(o,t,h)=>{const s=hsh(o.id||o.cap||'x'),L=LBGS[o.k]||LBGS.news,b=L[s%L.length];return `<rect x="0" y="${t}" width="360" height="${h}" fill="${LBGK()}"/><rect x="0" y="${t}" width="360" height="${h}" fill="var(--ac)" fill-opacity="${isLt()?'.055':'.045'}"/>`+LBG[b](t,h,s)};

/* ---- the key fact: a label, the figure, a line under it, and a second fact below ---- */
function lFacts(F,x,y,w){if(!F||!F.length)return '';const [l,v]=F[0],vs=String(v??''),n=lNumOf(vs),sg=/^[+−-]/.test(vs.trim()),c=sg&&n?n<0?dnC():upC():'var(--fg)';
 let fs=aFs(vs,34,w,LFF,16),uw=Math.min(w,aW(vs,fs)+4),vt;
 const two=n==null&&/\s/.test(vs.trim())&&aW(vs,34,LFF)>w*1.25;
 let uy=47;if(two){let L=lWrap(vs,20,w,2);if(/\u2026|\.\.\.$/.test(L[L.length-1]||'')||L.join(' ').length<vs.trim().length-1)L=lWrap(vs,16,w,3);const f0=L.length>2?16:20;fs=Math.min(...L.map(t=>aFs(t,f0,w,LFF,12)));const lh=Math.round(fs*1.15);uw=Math.min(w,Math.max(...L.map(t=>aW(t,fs,LFF)))+4);vt=L.map((t,i)=>lT(x,y+20+fs*.2+i*lh,t,{fs,fw:800,f:c,a:'start'})).join('');uy=Math.round(y+20+fs*.2+(L.length-1)*lh+12)}
 else vt=lT(x,y+36,vs,{fs,fw:800,f:c,a:'start'});
 let s=lF(lT(x,y,String(l).toUpperCase(),{fs:9.5,fw:700,op:.6,a:'start',mw:w-12,ls:'.06em'}),.1)+lF(vt,.25)+lP(`M${x} ${two?uy:y+47}H${l1(x+uw)}`,{c:'var(--ac)',w:2,d:.35,cap:'butt'});
 const y2=two?Math.max(y+72,uy+20):y+72;if(F[1])s+=lF(lT(x,y2,String(F[1][0]),{fs:9.5,fw:600,op:.55,a:'start',mw:w})+lT(x,y2+18,String(F[1][1]),{fs:aFs(String(F[1][1]),16,w,LFF,10),fw:700,a:'start'}),.6);
 return s}
/* a kicker: small icon and a few words, top left */
const lKick=(ic,t,x,y,w)=>lIcon(ic,x,y-11,.62,{d:.05,w:1.5})+lF(lT(x+21,y+1,String(t).toUpperCase(),{fs:9.5,fw:700,f:'var(--ac)',a:'start',mw:w-21,ls:'.06em'}),.05);

/* ---- small charts, each inside a box R={x,y,w,h} ---- */
const LCH={};
LCH.bars=(v,R)=>{const I=(v.items||[]).filter(i=>lNumOf(i.v)!=null).slice(0,5);if(I.length<1)return '';const vals=I.map(i=>lNumOf(i.v)),neg=vals.some(n=>n<0)||v.k=='dbars';
 const mx=Math.max(...vals.map(Math.abs),v.lim||0)||1,rh=Math.min(28,R.h/I.length),y0=R.y+(R.h-rh*I.length)/2;let s='';
 I.forEach((it,i)=>{const n=vals[i],y=y0+i*rh,hi=it.hi,vs=lFmt(n,v,neg),vw=aW(vs,9.5)+6,c=neg?(n<0?dnC():upC()):hi?'var(--ac)':'var(--fg)';
  s+=lF(lT(R.x,y+9,it.l,{fs:9,fw:hi?700:500,op:hi?.95:.62,a:'start',mw:R.w-vw-4})+lT(R.x+R.w,y+9,vs,{fs:9.5,fw:700,f:c,a:'end'}),.1+i*.08);
  s+=lP(`M${R.x} ${l1(y+16)}H${R.x+R.w}`,{op:.08,w:4.5,cap:'butt'});
  if(neg){const cx=R.x+R.w/2,L=Math.max(1.5,R.w/2*Math.abs(n)/mx);s+=lP(`M${l1(cx)} ${l1(y+16)}H${l1(cx+(n<0?-L:L))}`,{c,op:hi?1:.8,w:4.5,cap:'butt',d:.25+i*.1})}
  else s+=lP(`M${R.x} ${l1(y+16)}H${l1(R.x+Math.max(1.5,R.w*Math.abs(n)/mx))}`,{c:hi?'var(--ac)':'var(--fg)',op:hi?1:it.f?.3:.5,w:4.5,cap:'butt',d:.25+i*.1})});
 if(neg)s+=lP(`M${l1(R.x+R.w/2)} ${l1(y0+12)}V${l1(y0+rh*I.length+2)}`,{op:.35,w:.8,d:.1});
 return s};
LCH.hbars=LCH.bars;LCH.dbars=LCH.bars;
LCH.hemi=(v,R)=>{const tot=Math.min(+v.total||(+v.a+ +v.b),400),a=+v.a||0,b=+v.b||0,cx=R.x+R.w/2,cy=R.y+R.h-36,r1=Math.min(R.w/2-4,R.h-44),r0=r1*.45,rows=Math.max(3,Math.min(7,Math.round(Math.sqrt(tot/6))));
 const P=[];let left=tot;const rs=[...Array(rows)].map((_,i)=>r0+(r1-r0)*i/(rows-1)),sum=rs.reduce((x,y)=>x+y,0);
 rs.forEach((r,i)=>{const k=i==rows-1?left:Math.round(tot*r/sum);left-=k;for(let j=0;j<k;j++){const t=Math.PI*(k==1?.5:j/(k-1));P.push([cx-r*Math.cos(t),cy-r*Math.sin(t),t])}});
 P.sort((p,q)=>p[2]-q[2]);const dr=Math.max(1.1,Math.min(2.6,(r1-r0)/rows*.36));
 const g=(pts,c,op,d)=>pts.length?lF(`<path d="${lDots(pts,dr)}" fill="${c}" fill-opacity="${op}"/>`,d):'';
 return g(P.slice(0,a),'var(--ac)',1,.2)+g(P.slice(a,a+b),'var(--fg)',.55,.45)+g(P.slice(a+b),'var(--fg)',.15,.6)+
  lF(lT(R.x,cy+20,`${a} ${v.la||''}`.trim(),{fs:10,fw:700,f:'var(--ac)',a:'start',mw:R.w/2-4})+lT(R.x+R.w,cy+20,`${b} ${v.lb||''}`.trim(),{fs:10,fw:700,op:.75,a:'end',mw:R.w/2-4}),.7)};
LCH.split=(v,R)=>{const rows=(v.rows||[]).slice(0,3);if(!rows.length)return '';const rh=R.h/rows.length;let s='';
 rows.forEach((r,i)=>{const a=+r.a||0,b=+r.b||0,t=a+b||1,y=R.y+i*rh+rh/2-8,xa=R.x+R.w*a/t;
  if(r.l&&rows.length<3)s+=lF(lT(R.x,y-12,r.l,{fs:9,fw:600,op:.6,a:'start',mw:R.w}),.1+i*.1);
  s+=lP(`M${R.x} ${l1(y)}H${l1(Math.max(R.x+1.5,xa-1))}`,{c:'var(--ac)',w:7,cap:'butt',d:.2+i*.15})+lP(`M${l1(Math.min(R.x+R.w-1.5,xa+1))} ${l1(y)}H${R.x+R.w}`,{op:.45,w:7,cap:'butt',d:.45+i*.15});
  s+=lF(lT(R.x,y+19,`${a} ${r.la||''}`.trim(),{fs:9.5,fw:700,f:'var(--ac)',a:'start',mw:R.w/2-3})+lT(R.x+R.w,y+19,`${b} ${r.lb||''}`.trim(),{fs:9.5,fw:700,op:.75,a:'end',mw:R.w/2-3}),.5+i*.15)});
 return s};
LCH.donut=(v,R)=>{const I=(v.items||[]).filter(i=>lNumOf(i.v)>0).slice(0,4);if(!I.length)return '';const tot=I.reduce((x,i)=>x+lNumOf(i.v),0),r=Math.min(R.h*.3,R.w*.3),cx=R.x+R.w/2,cy=R.y+r+6;
 let a=-Math.PI/2,s='';const gap=I.length>1?.06:0;
 I.forEach((it,i)=>{const f=lNumOf(it.v)/tot,a1=a+f*2*Math.PI;s+=lP(lArc(cx,cy,r,a+gap/2,Math.max(a+gap/2+.01,a1-gap/2)),{c:i==0?'var(--ac)':'var(--fg)',op:i==0?1:.55-i*.12,w:8,cap:'butt',d:.2+i*.25,t:1});a=a1});
 const c=v.c!=null?String(v.c):Math.round(lNumOf(I[0].v)/tot*100)+'%';s+=lF(lT(cx,cy+6,c,{fs:aFs(c,18,r*1.5,LFF,10),fw:800}),.5);
 I.slice(0,2).forEach((it,i)=>{const y=cy+r+20+i*14,pc=Math.round(lNumOf(it.v)/tot*100);s+=lF(`<path d="M${R.x} ${l1(y-3.5)}h8" stroke="${i==0?'var(--ac)':'var(--fg)'}" stroke-opacity="${i==0?1:.55}" stroke-width="3"/>`+lT(R.x+12,y,`${it.l} · ${pc}%`,{fs:9,fw:600,op:.75,a:'start',mw:R.w-12}),.6+i*.1)});
 return s};
LCH.gauge=(v,R)=>{const mx=+v.max||100,n=lNumOf(v.v)||0,f=Math.max(0,Math.min(1,n/mx)),cx=R.x+R.w/2,r=Math.min(R.w/2-6,R.h*.48),cy=R.y+r+8;
 let s=lP(lArc(cx,cy,r,Math.PI,2*Math.PI),{op:.18,w:6,cap:'butt'})+lP(lArc(cx,cy,r,Math.PI,Math.PI+Math.max(.02,f)*Math.PI),{c:'var(--ac)',w:6,cap:'butt',d:.2,t:1});
 for(let i=0;i<=10;i++){const t=Math.PI+i/10*Math.PI;s+=`<path d="M${l1(cx+(r-12)*Math.cos(t))} ${l1(cy+(r-12)*Math.sin(t))}L${l1(cx+(r-(i%5?15:19))*Math.cos(t))} ${l1(cy+(r-(i%5?15:19))*Math.sin(t))}" stroke="var(--fg)" stroke-opacity=".35" stroke-width=".8"/>`}
 if(v.t!=null){const t=Math.PI+Math.min(1,+v.t/mx)*Math.PI;s+=lP(`M${l1(cx+(r+5)*Math.cos(t))} ${l1(cy+(r+5)*Math.sin(t))}L${l1(cx+(r-5)*Math.cos(t))} ${l1(cy+(r-5)*Math.sin(t))}`,{c:dnC(),w:1.6,d:.4})}
 const t=Math.PI+f*Math.PI;s+=lP(`M${cx} ${cy}L${l1(cx+(r-22)*Math.cos(t))} ${l1(cy+(r-22)*Math.sin(t))}`,{w:1.8,d:.7});
 s+=lF(`<path d="${lCirc(cx,cy,2.6)}" fill="var(--fg)" fill-opacity=".85"/>`,.7);const vs=lFmt(n,v);s+=lF(lT(cx,cy+28,vs,{fs:20,fw:800})+lT(cx,cy+43,v.l||'',{fs:9,fw:600,op:.6,mw:R.w}),.5);
 if(v.sub&&cy+56<R.y+R.h+12)s+=lF(lT(cx,cy+56,v.sub,{fs:8.5,fw:500,op:.5,mw:R.w}),.7);return s};
LCH.stat=(v,R)=>{const n=lNumOf(v.v),vs=lFmt(n,v),cx=R.x+R.w/2,cy=R.y+R.h*.42,r=Math.min(R.w*.42,R.h*.4);let s='';
 if(v.of){const f=Math.max(0,Math.min(1,n/+v.of));s+=lP(lCirc(cx,cy,r),{op:.15,w:5})+lP(lArc(cx,cy,r,-Math.PI/2,-Math.PI/2+f*2*Math.PI*.999),{c:'var(--ac)',w:5,cap:'butt',d:.2,t:1})}
 else{s+=[1,.78,.56].map((k,i)=>lP(lArc(cx,cy,r*k,Math.PI*.8,Math.PI*2.2),{c:i?'var(--fg)':'var(--ac)',op:i?.2:.9,w:i?1:2,d:.15+i*.15})).join('')}
 s+=lF(lT(cx,cy+7,vs,{fs:aFs(vs,22,r*1.6,LFF,11),fw:800}),.45);
 lWrap(v.l||'',9,R.w,2).forEach((t,i)=>{s+=lF(lT(cx,cy+r+16+i*12,t,{fs:9,fw:600,op:.6,mw:R.w}),.6)});return s};
LCH.snapshot=(v,R)=>{const T=(v.tiles||[]).slice(0,4);if(!T.length)return '';const rh=R.h/T.length,mxc=Math.max(.01,...T.map(t=>Math.abs(lNumOf(t.c)||0)));let s='';
 T.forEach((t,i)=>{const y=R.y+i*rh+rh/2+3,c=lNumOf(t.c)||0,cc=Math.abs(c)<.005?'var(--fg)':c<0?dnC():upC(),cs=(c>0?'+':c<0?'−':'')+Math.abs(c).toFixed(2)+'%';
  if(i)s+=lP(`M${R.x} ${l1(R.y+i*rh)}H${R.x+R.w}`,{op:.12,w:.7,d:.05*i});
  s+=lF(lT(R.x,y,t.l,{fs:9.5,fw:600,op:.75,a:'start',mw:R.w*.42})+lT(R.x+R.w,y,cs,{fs:10,fw:700,f:cc,a:'end'}),.1+i*.1);
  /* the day's move as a bar from a centre line, to the scale of the biggest move on the board (no made-up trend line) */
  const cx=R.x+R.w*.57,hw=R.w*.13,L=Math.max(1.5,hw*Math.abs(c)/mxc);s+=lP(`M${l1(cx)} ${l1(y-9)}V${l1(y+3)}`,{op:.3,w:.8,d:.05})+(Math.abs(c)<.005?'':lP(`M${l1(cx)} ${l1(y-3)}H${l1(cx+(c<0?-L:L))}`,{c:cc,w:5,cap:'butt',d:.3+i*.1}))});return s};
const lTime=x=>typeof x=='number'?x:/^\d{4}$/.test(String(x))?+x:Date.parse(x)/864e5;
const lTimeLab=(x,raw)=>/^\d{4}-\d\d-\d\d/.test(String(raw))?new Date(raw+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):String(raw);
LCH.spans=(v,R)=>{const I=(v.items||[]).slice(0,4);if(!I.length)return '';const ts=I.flatMap(i=>[lTime(i.a),lTime(i.b)]).filter(x=>!isNaN(x));let t0=v.from!=null?lTime(v.from):Math.min(...ts),t1=Math.max(...ts);if(t1<=t0)t1=t0+1;
 const X=t=>R.x+R.w*(t-t0)/(t1-t0),rh=Math.min(30,(R.h-22)/I.length);let s='';
 I.forEach((it,i)=>{const y=R.y+i*rh+16,a=X(lTime(it.a)),b=Math.max(X(lTime(it.b)),a+3);
  s+=lF(lT(R.x,y-5,it.l,{fs:9,fw:it.hi?700:500,op:it.hi?.95:.6,a:'start',mw:R.w}),.1+i*.1)+lP(`M${l1(a)} ${l1(y+3)}H${l1(b)}`,{c:it.hi?'var(--ac)':'var(--fg)',op:it.hi?1:it.f?.3:.55,w:5,cap:'butt',d:.2+i*.12})});
 const by=R.y+I.length*rh+16;s+=lP(`M${R.x} ${l1(by)}H${R.x+R.w}`,{op:.3,w:.8,d:.05});
 const raw0=v.from??I[0].a,raw1=I.reduce((m,i)=>lTime(i.b)>lTime(m)?i.b:m,I[0].b);
 s+=lF(lT(R.x,by+12,lTimeLab(t0,raw0),{fs:8.5,fw:600,op:.55,a:'start'})+lT(R.x+R.w,by+12,lTimeLab(t1,raw1),{fs:8.5,fw:600,op:.55,a:'end'}),.5);return s};
LCH.council=(v,R)=>{const n=Math.min(+v.n||15,30),p=(v.p||[]).length,cx=R.x+R.w/2,cy=R.y+R.h*.62,r=Math.min(R.w/2-8,R.h*.5),P=[];
 for(let i=0;i<n;i++){const row=i<Math.ceil(n*.55)?0:1,k=row?n-Math.ceil(n*.55):Math.ceil(n*.55),j=row?i-Math.ceil(n*.55):i,rr=row?r*.62:r,t=Math.PI*(k==1?.5:j/(k-1));P.push([cx-rr*Math.cos(t),cy-rr*Math.sin(t)])}
 const pi=new Set(P.map((_,i)=>i).filter(i=>i%Math.max(1,Math.floor(n/p))==0).slice(0,p));let s='';
 P.forEach(([x,y],i)=>{s+=pi.has(i)?lF(`<path d="${lCirc(x,y,4.6)}" fill="var(--ac)"/>`,.2+i*.03):lP(lCirc(x,y,4.6),{op:.5,w:1.2,d:.1+i*.03})});
 s+=lF(lT(cx,cy+18,`${p} permanent seats can veto`,{fs:9.5,fw:700,f:'var(--ac)',mw:R.w})+lT(cx,cy+31,(v.p||[]).join(' · '),{fs:8.5,fw:500,op:.6,mw:R.w}),.6);return s};
/* several lines of one label as one text with a span per line: fewer text boxes for the browser to lay out (Tap lag) */
const lTL=(x,y,L,lh,o)=>L.length?`<text text-anchor="${o.a||'middle'}" font-weight="${o.fw||700}" fill="${o.f||'var(--fg)'}" fill-opacity="${isLt()?1:(o.op||1)}" font-family="${LFF}">${L.map((u,i)=>{u=unmk(u);return `<tspan x="${l1(x)}" y="${l1(y+i*lh)}" font-size="${aFs(u,o.fs,o.mw,LFF)}">${ae(u)}</tspan>`}).join('')}</text>`:'';
LCH.quad=(v,R)=>{const I=(v.items||[]).slice(0,4);if(!I.length)return '';const cols=v.cols||(R.w>220?Math.min(4,I.length):2),rows=Math.ceil(I.length/cols),cw=R.w/cols,ch=Math.min(R.h/rows,rows==1?96:70),oy=Math.max(0,(R.h-rows*ch)/2);let s='';
 I.forEach((it,i)=>{const x=R.x+(i%cols)*cw,y=R.y+oy+Math.floor(i/cols)*ch,w=cw-6,h=ch-6;
  s+=lP(`M${l1(x+6)} ${l1(y)}H${l1(x+w-6)}Q${l1(x+w)} ${l1(y)} ${l1(x+w)} ${l1(y+6)}V${l1(y+h-6)}Q${l1(x+w)} ${l1(y+h)} ${l1(x+w-6)} ${l1(y+h)}H${l1(x+6)}Q${l1(x)} ${l1(y+h)} ${l1(x)} ${l1(y+h-6)}V${l1(y+6)}Q${l1(x)} ${l1(y)} ${l1(x+6)} ${l1(y)}`,{op:.22,w:1,d:.1+i*.1});
  const vs=String(it.v??''),S=it.s&&h>50?lWrap(it.s,8,w-14,2):[],vy=S.length>1?y+h*.5:y+h*.6+3;
  s+=lF(lT(x+8,y+15,it.l||'',{fs:8.5,fw:700,op:.6,a:'start',mw:w-14})+lT(x+8,vy,vs,{fs:aFs(vs,h>50?17:14,w-14,LFF,9),fw:800,f:'var(--ac)',a:'start'})+lTL(x+8,y+h-7-(S.length-1)*10,S,10,{fs:8,fw:500,op:.55,a:'start',mw:w-14}),.25+i*.1)});return s};
LCH.levers=LCH.quad;
LCH.steps=(v,R)=>{const I=(v.items||[]).slice(0,5).map(x=>typeof x=='string'?x:(x.l||'')+(x.s?': '+x.s:''));if(!I.length)return '';const n=I.length,cw=R.w/n,L=Math.max(...I.map(t=>lWrap(t,9,cw-8,4).length)),y=Math.round(R.y+11+Math.max(0,(R.h-(46+(L-1)*12))/2));let s='';
 I.forEach((t,i)=>{const cx=R.x+cw*i+cw/2;s+=lP(lCirc(cx,y,11),{c:i==n-1?'var(--ac)':'var(--fg)',op:i==n-1?1:.6,w:1.4,d:.15+i*.22})+lF(lT(cx,y+4,String(i+1),{fs:11,fw:800,f:i==n-1?'var(--ac)':'var(--fg)'}),.3+i*.22);
  if(i<n-1){const x0=cx+15,x1=cx+cw-15;s+=lP(`M${l1(x0)} ${y}H${l1(x1)}M${l1(x1-4)} ${y-3.5}L${l1(x1)} ${y}L${l1(x1-4)} ${y+3.5}`,{op:.45,w:1.2,d:.3+i*.22})}
  s+=lF(lTL(cx,y+32,lWrap(t,9,cw-8,4),12,{fs:9,fw:i==n-1?700:500,op:i==n-1?.95:.7,mw:cw-6}),.35+i*.22)});return s};
/* G25 (22 Dec; plan section 4: "lessons get one drawing shaped like the idea (a triangle for the trilemma...)"): three
   shapes for ideas that are not a sequence. tri: three corners of a trade-off, any two possible (v.c names the rule in the
   middle, such as "Pick two"); cycle: 3 to 5 steps that come back to the start; balance: two sides that weigh against each
   other (v.tilt "a" or "b" says which side is heavier, v.c names the pivot). Items are text or {l, s}. */
const LSHAPE=new Set(['tri','cycle','balance']);
const lItm=x=>typeof x=='string'?{l:x,s:''}:{l:String((x&&x.l)||''),s:String((x&&x.s)||'')};
LCH.tri=(v,R)=>{const I=(v.items||[]).slice(0,3).map(lItm);if(I.length<3)return '';const th=Math.max(40,R.h-44),tw=Math.min(R.w*.64,th*2.4),cx=R.x+R.w/2,y0=R.y+6,y1=y0+th,bw=Math.max(60,Math.min(150,tw-12));
 const A=[cx,y0],B=[cx-tw/2,y1],C=[cx+tw/2,y1];let s=lP(`M${l1(A[0])} ${l1(A[1])}L${l1(B[0])} ${l1(B[1])}L${l1(C[0])} ${l1(C[1])}Z`,{op:.45,w:1.3,d:.1});
 [A,B,C].forEach((P,i)=>{s+=lP(lCirc(P[0],P[1],4.5),{c:'var(--ac)',w:1.6,d:.2+i*.15})});
 const lab=(it,x,y,a,mw,d)=>lF(lTL(x,y,lWrap(it.l,9.5,mw,2),11,{fs:9.5,fw:700,a,mw})+(it.s?lTL(x,y+(lWrap(it.l,9.5,mw,2).length)*11,lWrap(it.s,8,mw,1),10,{fs:8,fw:500,op:.6,a,mw}):''),d);
 s+=lab(I[0],A[0]+12,A[1]+8,'start',R.x+R.w-A[0]-14,.45)+lab(I[1],B[0],B[1]+16,'middle',bw,.55)+lab(I[2],C[0],C[1]+16,'middle',bw,.65);
 if(v.c)s+=lF(lT(cx,y0+th*.7,v.c,{fs:9,fw:800,f:'var(--ac)',mw:tw*.6}),.8);return s};
LCH.cycle=(v,R)=>{const I=(v.items||[]).slice(0,5).map(lItm);const n=I.length;if(n<3)return '';const cx=R.x+R.w/2,cy=R.y+R.h/2-2,rx=Math.min(R.w/2-74,96),ry=Math.max(22,R.h/2-18);
 const at=i=>-Math.PI/2+i*2*Math.PI/n,pt=a=>[cx+rx*Math.cos(a),cy+ry*Math.sin(a)];
 let s=lP(`M${l1(cx-rx)} ${l1(cy)}a${l1(rx)} ${l1(ry)} 0 1 0 ${l1(2*rx)} 0a${l1(rx)} ${l1(ry)} 0 1 0 ${l1(-2*rx)} 0`,{op:.35,w:1.2,d:.1});
 for(let i=0;i<n;i++){const a=at(i)+Math.PI/n,[x,y]=pt(a),dx=-rx*Math.sin(a),dy=ry*Math.cos(a),L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
  s+=lP(`M${l1(x-5*ux-3.5*uy)} ${l1(y-5*uy+3.5*ux)}L${l1(x)} ${l1(y)}L${l1(x-5*ux+3.5*uy)} ${l1(y-5*uy-3.5*ux)}`,{c:'var(--ac)',w:1.4,d:.3+i*.1})}
 I.forEach((it,i)=>{const a=at(i),[x,y]=pt(a);s+=lP(lCirc(x,y,4),{c:i==0?'var(--ac)':'var(--fg)',op:i==0?1:.7,w:1.5,d:.2+i*.12});
  const c=Math.cos(a),side=Math.abs(c)<.3?'middle':c>0?'start':'end',lx=x+(side=='start'?9:side=='end'?-9:0),ly=y+(side=='middle'?(Math.sin(a)<0?-9:17):4),mw=side=='middle'?120:Math.max(60,(side=='start'?R.x+R.w-lx:lx-R.x)-2);
  const W=lWrap(it.l,9,mw,3);s+=lF(lTL(lx,ly-(side=='middle'&&Math.sin(a)<0?(W.length-1)*10:side!='middle'?(W.length-1)*5:0),W,10,{fs:9,fw:700,a:side,mw}),.4+i*.12)});
 if(v.c)s+=lF(lT(cx,cy+3,v.c,{fs:9,fw:800,f:'var(--ac)',mw:rx*1.4}),.8);return s};
LCH.balance=(v,R)=>{const I=(v.items||[]).slice(0,2).map(lItm);if(I.length<2)return '';const cx=R.x+R.w/2,by=R.y+R.h*.42,hw=Math.min(R.w/2-24,130),t=v.tilt=='a'?8:v.tilt=='b'?-8:0;
 const xa=cx-hw,xb=cx+hw,ya=by+t,yb=by-t;let s=lP(`M${l1(xa)} ${l1(ya)}L${l1(xb)} ${l1(yb)}`,{w:1.8,d:.1})+lP(`M${l1(cx)} ${l1(by)}L${l1(cx-11)} ${l1(by+20)}H${l1(cx+11)}Z`,{op:.6,w:1.3,d:.2});
 s+=lP(`M${l1(xa-16)} ${l1(ya+2)}H${l1(xa+16)}`,{c:'var(--ac)',w:2,d:.3})+lP(`M${l1(xb-16)} ${l1(yb+2)}H${l1(xb+16)}`,{c:'var(--ac)',w:2,d:.35});
 const lab=(it,x,y,d)=>{const W=lWrap(it.l,9.5,hw-10,2),S=it.s?lWrap(it.s,8,hw-10,2):[];return lF(lTL(x,y-8-(W.length-1)*11,W,11,{fs:9.5,fw:700,mw:hw-10})+(S.length?lTL(x,y+16,S,10,{fs:8,fw:500,op:.6,mw:hw-10}):''),d)};
 s+=lab(I[0],xa,ya,.45)+lab(I[1],xb,yb,.55);if(v.c)s+=lF(lT(cx,by+34,v.c,{fs:9,fw:800,f:'var(--ac)',mw:R.w*.5}),.7);return s};
/* the same three shapes as a full chart (a story's chart part, viz/chartFor), drawn larger in the 360 by 300 frame */
for(const k of LSHAPE)V[k]=v=>S(LCH[k](v||{},{x:14,y:k=='balance'?70:40,w:332,h:k=='balance'?170:210}));
LCH.link=(v,R)=>{const xa=R.x+14,xb=R.x+R.w-14,y=R.y+R.h*.6,vs=lFmt(lNumOf(v.v),v);let s=lP(lCirc(xa,y,9),{w:1.4,d:.1})+lP(lCirc(xb,y,9),{w:1.4,d:.2})+lP(`M${xa+10} ${l1(y-4)}Q${l1((xa+xb)/2)} ${l1(y-R.h*.55)} ${xb-10} ${l1(y-4)}`,{c:'var(--ac)',w:1.8,d:.35});
 s+=lF(lT((xa+xb)/2,y-R.h*.3,vs,{fs:20,fw:800,f:'var(--ac)',mw:R.w-20})+lT(xa,y+24,v.a||'',{fs:9.5,fw:700,mw:R.w/2})+lT(xb,y+24,v.b||'',{fs:9.5,fw:700,mw:R.w/2})+lT(R.x+R.w/2,y+44,v.l||'',{fs:8.5,fw:500,op:.55,mw:R.w}),.55);return s};
LCH.line=(v,R)=>{const I=(v.items||v.pts||[]).map(i=>typeof i=='number'?{v:i}:i).filter(i=>lNumOf(i.v)!=null);if(I.length<2)return LCH.bars(v,R);const ns=I.map(i=>lNumOf(i.v)),mn=Math.min(...ns),mx=Math.max(...ns),k=mx-mn||1;
 const P=ns.map((n,i)=>[R.x+R.w*i/(I.length-1),R.y+R.h-22-(R.h-40)*(n-mn)/k]);let s=lP(`M${R.x} ${R.y+R.h-18}H${R.x+R.w}`,{op:.2,w:.7})+lP('M'+P.map(p=>l1(p[0])+' '+l1(p[1])).join('L'),{c:'var(--ac)',w:2,d:.2});
 const L=P[P.length-1];s+=lF(`<path d="${lCirc(L[0],L[1],3)}" fill="var(--ac)"/>`+lT(L[0],L[1]-9,lFmt(ns[ns.length-1],v),{fs:10,fw:700,a:'end'}),.9);
 if(I[0].l)s+=lF(lT(R.x,R.y+R.h-5,I[0].l,{fs:8.5,op:.55,a:'start',mw:R.w/2-4})+lT(R.x+R.w,R.y+R.h-5,I[I.length-1].l||'',{fs:8.5,op:.55,a:'end',mw:R.w/2-4}),.6);return s};
LCH.bubbles=(v,R)=>{const I=(v.items||[]).filter(i=>lNumOf(i.v)>0).slice(0,5);if(!I.length)return '';const mx=Math.max(...I.map(i=>lNumOf(i.v))),rs=I.map(i=>Math.sqrt(lNumOf(i.v)/mx)),tot=rs.reduce((a,b)=>a+2*b,0)+(I.length-1)*.12,u=Math.min(R.w/tot,R.h*.32);
 let x=R.x,s='';const cy=R.y+R.h*.42;I.forEach((it,i)=>{const r=Math.max(2.5,rs[i]*u);x+=r;s+=lP(lCirc(x,cy,r),{c:it.hi?'var(--ac)':'var(--fg)',op:it.hi?1:.5,w:1.3,d:.15+i*.12});
  if(i<3)s+=lF(lT(x,cy+Math.max(r,8)+14,it.l,{fs:8.5,fw:600,op:.7,mw:Math.max(40,2*r+10)})+(r>14?lT(x,cy+4,lFmt(lNumOf(it.v),v),{fs:Math.min(12,r*.6),fw:800,f:it.hi?'var(--ac)':'var(--fg)'}):''),.4+i*.1);x+=r+u*.12});return s};
/* a story whose chart is a single picture word (chip, oil, capitol...) shows its icon large with its number */
LCH.icon=(v,R,ic)=>{const sz=Math.min(R.w,R.h)*.5,cx=R.x+R.w/2;let s=lIcon(ic,cx-sz/2,R.y+4,sz/24,{w:1.6,d:.1});const n=lNumOf(v&&v.v);
 if(n!=null)s+=lF(lT(cx,R.y+sz+30,lFmt(n,v,/^\+/.test(v.pre||'')?0:0),{fs:20,fw:800,f:'var(--ac)',mw:R.w}),.5);if(v&&v.l)s+=lF(lT(cx,R.y+sz+(n!=null?46:28),v.l,{fs:9,fw:600,op:.6,mw:R.w}),.6);return s};
/* lessons that have a drawn chart of their own (no figures): shown as is, scaled into the card */
LCH.trolley=(v,R)=>{const x0=R.x,y=R.y+R.h*.66,fx=R.x+R.w*.34,ex=R.x+R.w-4,y1=R.y+R.h*.2;
 let s=lP(`M${x0} ${l1(y)}H${l1(ex)}`,{w:1.8,d:.1,cap:'butt'})+lP(`M${l1(fx)} ${l1(y)}L${l1(ex)} ${l1(y1)}`,{w:1.8,c:'var(--ac)',d:.5,cap:'butt'});
 s+=lP(`M${l1(fx-6)} ${l1(y+24)}L${l1(fx+8)} ${l1(y+4)}`,{w:2,c:'var(--ac)',d:.9})+lP(lCirc(fx-6,y+26,3),{w:1.4,c:'var(--ac)',d:.9});
 s+=lF(lT(ex,y-8,'5',{fs:20,fw:800,a:'end'})+lT(ex,y+16,'on this track',{fs:8.5,fw:600,op:.6,a:'end'}),.7)+lF(lT(ex,y1-8,'1',{fs:20,fw:800,f:'var(--ac)',a:'end'})+lT(ex-16,y1-10,'if you pull',{fs:8.5,fw:600,op:.6,a:'end'}),1);
 return s+lF(lT(fx,y+44,'The lever',{fs:8.5,fw:600,op:.6}),1.1)};
LCH.crowd=(v,R)=>{const c=7,r=5,g=Math.min((R.w-8)/c,(R.h-30)/5);let P=[];for(let i=0;i<5;i++)for(let j=0;j<c;j++)P.push([R.x+4+g*(j+.5),R.y+g*(i+.5)]);
 let s=lF(`<path d="${lDots(P,r*.55)}" fill="var(--fg)" opacity=".4"/>`,.1);const q=P[17];s+=lP(lCirc(q[0],q[1],r+4),{c:'var(--ac)',w:1.8,d:.6});
 return s+lF(lT(R.x+R.w/2,R.y+g*5+18,'Which one is you? You don’t know',{fs:8.5,fw:600,op:.65,mw:R.w}),.9)};
const LNOEMB=new Set(['crowd','trolley']);
const lEmbed=(v,R)=>{const k=v&&v.k;if(!k||LNOEMB.has(k)||typeof V=='undefined'||!V[k])return '';let s='';try{s=V[k](v)}catch(e){return ''}
 if(!/^<svg[^>]*>/.test(s))return '';return s.replace(/^<svg[^>]*>/,`<svg class="lemb" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid meet" overflow="hidden">`)};
const lChart=(v,R,ic)=>{v=v||{};const f=LCH[v.k];let s='';try{if(f)s=f(v,R)}catch(e){s=''}if(!s&&Array.isArray(v.items)&&v.items.length&&lNumOf(v.items[0].v)!=null)s=LCH.bars(v,R);return s||LCH.icon(v,R,ic)};

/* ---- poems: one quiet drawing in a single line ---- */
const LPOEM={
 heart:(cx,cy,r)=>lP(`M${cx} ${l1(cy+r*.9)}C${l1(cx-r*1.6)} ${l1(cy-r*.1)} ${l1(cx-r*.9)} ${l1(cy-r*1.2)} ${cx} ${l1(cy-r*.45)}C${l1(cx+r*.9)} ${l1(cy-r*1.2)} ${l1(cx+r*1.6)} ${l1(cy-r*.1)} ${cx} ${l1(cy+r*.9)}`,{c:'var(--ac)',w:1.8,t:1}),
 moon:(cx,cy,r)=>{const x=l1(cx+r*.5),y0=l1(cy-r*.866),y1=l1(cy+r*.866);return lP(`M${x} ${y0}A${r} ${r} 0 1 0 ${x} ${y1}A${l1(r*.95)} ${l1(r*.95)} 0 0 1 ${x} ${y0}z`,{c:'var(--ac)',w:1.8,t:1})},
 sun:(cx,cy,r)=>lP(lCirc(cx,cy,r*.55),{c:'var(--ac)',w:1.8})+lP([...Array(12)].map((_,i)=>{const t=i*Math.PI/6;return `M${l1(cx+r*.75*Math.cos(t))} ${l1(cy+r*.75*Math.sin(t))}L${l1(cx+r*1.05*Math.cos(t))} ${l1(cy+r*1.05*Math.sin(t))}`}).join(''),{c:'var(--ac)',w:1.4,d:.5}),
 stars:(cx,cy,r)=>{const P=[[-1,-.4],[-.45,-.8],[.1,-.35],[.7,-.7],[1,.1],[.35,.45],[-.3,.7]].map(([x,y])=>[cx+x*r,cy+y*r]);return lP('M'+P.map(p=>l1(p[0])+' '+l1(p[1])).join('L'),{op:.45,w:1,d:.2})+lF(`<path d="${lDots(P,2.4)}" fill="var(--ac)"/>`,.1)},
 phone:(cx,cy,r)=>lP(`M${l1(cx-r*.4)} ${l1(cy-r*.85)}h${l1(r*.8)}v${l1(r*1.7)}h${l1(-r*.8)}z`,{c:'var(--ac)',w:1.8})+lP([.5,.8,1.1].map(k=>`M${l1(cx+r*(.55+k*.3))} ${l1(cy-r*.6-k*r*.25)}a${l1(k*r*.6)} ${l1(k*r*.6)} 0 0 1 0 ${l1(k*r*.6)}`).join(''),{w:1.2,op:.6,d:.5}),
 cloud:(cx,cy,r)=>lP(`M${l1(cx-r*.9)} ${l1(cy)}a${l1(r*.4)} ${l1(r*.4)} 0 0 1 ${l1(r*.3)}-${l1(r*.7)}a${l1(r*.55)} ${l1(r*.55)} 0 0 1 ${l1(r*1)}-${l1(r*.1)}a${l1(r*.45)} ${l1(r*.45)} 0 0 1 ${l1(r*.5)} ${l1(r*.8)}z`,{c:'var(--ac)',w:1.8})+lP([-.5,-.1,.3].map(k=>`M${l1(cx+k*r)} ${l1(cy+r*.2)}l-${l1(r*.12)} ${l1(r*.4)}`).join(''),{w:1.2,op:.6,d:.6}),
 lamp:(cx,cy,r)=>lP(`M${l1(cx-r*.75)} ${l1(cy+r*.25)}Q${cx} ${l1(cy+r*.95)} ${l1(cx+r*.75)} ${l1(cy+r*.25)}Z`,{c:'var(--ac)',w:1.8})+lP(`M${cx} ${l1(cy+r*.2)}C${l1(cx-r*.28)} ${l1(cy-r*.15)} ${l1(cx-r*.05)} ${l1(cy-r*.6)} ${cx} ${l1(cy-r*.9)}C${l1(cx+r*.05)} ${l1(cy-r*.6)} ${l1(cx+r*.28)} ${l1(cy-r*.15)} ${cx} ${l1(cy+r*.2)}z`,{c:'var(--ac)',w:1.5,d:.5})+lP(`M${l1(cx-r*1.05)} ${l1(cy+r*.95)}H${l1(cx+r*1.05)}`,{op:.4,w:1,d:.3}),
 mirror:(cx,cy,r)=>lP(`M${l1(cx+r*.6)} ${l1(cy-r*.2)}a${l1(r*.6)} ${l1(r*.75)} 0 1 1 ${l1(-r*1.2)} 0a${l1(r*.6)} ${l1(r*.75)} 0 1 1 ${l1(r*1.2)} 0z`,{c:'var(--ac)',w:1.8})+lP(`M${cx} ${l1(cy+r*.55)}V${l1(cy+r*1.05)}M${l1(cx-r*.35)} ${l1(cy+r*1.05)}H${l1(cx+r*.35)}M${l1(cx-r*.25)} ${l1(cy-r*.45)}l${l1(r*.3)} ${l1(-r*.25)}M${l1(cx-r*.2)} ${l1(cy-r*.1)}l${l1(r*.45)} ${l1(-r*.38)}`,{w:1.2,op:.6,d:.5}),
 garden:(cx,cy,r)=>lP(`M${l1(cx-r*1.1)} ${l1(cy+r*.9)}H${l1(cx+r*1.1)}`,{op:.4,w:1})+[-.6,0,.6].map((k,i)=>lP(`M${l1(cx+k*r)} ${l1(cy+r*.9)}V${l1(cy-r*(.1+.3*(i%2)))}M${l1(cx+k*r)} ${l1(cy+r*.3)}q${l1(-r*.32)} ${l1(-r*.05)} ${l1(-r*.36)} ${l1(-r*.38)}q${l1(r*.3)} 0 ${l1(r*.36)} ${l1(r*.38)}M${l1(cx+k*r)} ${l1(cy)}q${l1(r*.32)} ${l1(-r*.05)} ${l1(r*.36)} ${l1(-r*.38)}q${l1(-r*.3)} 0 ${l1(-r*.36)} ${l1(r*.38)}`,{c:i==1?'var(--ac)':'var(--fg)',op:i==1?1:.6,w:1.5,d:.2+i*.2})).join(''),
 seasons:(cx,cy,r)=>lP(`M${cx} ${l1(cy+r)}V${l1(cy-r*.1)}M${cx} ${l1(cy+r*.35)}l${l1(-r*.45)} ${l1(-r*.45)}M${cx} ${l1(cy+r*.1)}l${l1(r*.5)} ${l1(-r*.5)}`,{w:1.6})+lP(lCirc(cx,cy-r*.45,r*.55),{c:'var(--ac)',w:1.6,d:.4})+lF(`<path d="${lDots([[cx+r*.8,cy+r*.55],[cx+r*1.05,cy+r*.9],[cx-r*.9,cy+r*.8]],2.2)}" fill="var(--ac)" fill-opacity=".7"/>`,.8),
 weight:(cx,cy,r)=>lP(`M${l1(cx-r*.75)} ${l1(cy+r*.8)}L${l1(cx-r*.5)} ${l1(cy-r*.2)}H${l1(cx+r*.5)}L${l1(cx+r*.75)} ${l1(cy+r*.8)}z`,{c:'var(--ac)',w:1.8})+lP(`M${l1(cx-r*.22)} ${l1(cy-r*.2)}a${l1(r*.22)} ${l1(r*.22)} 0 1 1 ${l1(r*.44)} 0`,{w:1.4,d:.4}),
 road:(cx,cy,r)=>lP(`M${l1(cx-r*1.1)} ${l1(cy+r)}L${l1(cx-r*.12)} ${l1(cy-r*.8)}M${l1(cx+r*1.1)} ${l1(cy+r)}L${l1(cx+r*.12)} ${l1(cy-r*.8)}`,{w:1.6})+lP(`M${cx} ${l1(cy+r*.9)}V${l1(cy+r*.5)}M${cx} ${l1(cy+r*.2)}V${l1(cy-r*.05)}M${cx} ${l1(cy-r*.3)}V${l1(cy-r*.45)}`,{c:'var(--ac)',w:1.6,d:.4,cap:'butt'})+lP(lCirc(cx,cy-r*.95,r*.12),{c:'var(--ac)',w:1.4,d:.8}),
 waves:(cx,cy,r)=>[0,1,2].map(i=>{let d=`M${l1(cx-r*1.4)} ${l1(cy+i*r*.35-r*.3)}`;for(let k=1;k<=6;k++)d+=`q${l1(r*.12)} ${l1(i%2?r*.18:-r*.18)} ${l1(r*.47)} 0`;return lP(d,{c:i?'var(--fg)':'var(--ac)',op:i?.4:1,w:1.5,d:i*.25})}).join('')};
/* DATA-SPEC 6.1 names these motifs (art.m); each draws its own image, and two older names draw a near one */
LPOEM.sunlight=LPOEM.sun;
const lPoemMotif=o=>{const m=String(o.m||'').toLowerCase(),T=(o.words||'').toLowerCase();
 return LPOEM[m]?m:/diya|deep|lamp|lau|flame|candle/.test(T)?'lamp':/sun|light|din\b|subah|morning/.test(m+' '+T)?'sun':/moon|chaand|chand/.test(m+' '+T)?'moon':/star|tare|night|raat/.test(m+' '+T)?'stars':/heart|dil|love|prem|ishq/.test(m+' '+T)?'heart':/phone|call/.test(m+' '+T)?'phone':/cloud|rain|bird|sky|baadal/.test(m+' '+T)?'cloud':'waves'};

/* ---- the picture's point (see, DATA-SPEC 6.7): what a reader takes from the picture, in one plain sentence ---- */
const lSee=(t,x,y,w,max,fs)=>{const L=lWrap(t||'',fs,w,max),lh=Math.round(fs*1.28);
 return {h:L.length*lh,s:L.length?`<text class="see" text-anchor="start" font-weight="700" fill="var(--fg)" font-family="${LFF}">${L.map((u,i)=>{u=unmk(u);return `<tspan x="${l1(x)}" y="${l1(y+i*lh)}" font-size="${aFs(u,fs,w,LFF)}">${ae(u)}</tspan>`}).join('')}</text>`:''}};
/* the see line is one still text, not a fade per line: a fading or restyled text block makes the picture lay its text out
   again, which Tap lag measured on every story open and close (the covered feed's pause rule skips .see for that reason) */

/* ---- one picture ---- */
SC.line=o=>{const hero=o.vb==HERO_VB,top=hero?-40:0,H=hero?240:200,dy=hero?-20:0,s=hsh(o.id||o.cap||'x'),flip=o.k!='lesson'&&o.k!='poem'&&s%3==1;
 let body='';const F=o.facts&&o.facts.length?o.facts:null,ic=o.ic||lIconFor(o);
 if(o.sec)body=lSec({...o,ic});
 else if(o.k=='poem'){const m=lPoemMotif(o),cx=flip?96:264,tx=flip?190:24;body=LPOEM[m](cx,100,46)+lP(`M${tx} 132H${tx+120}`,{c:'var(--ac)',w:1.6,d:.5,cap:'butt'});
  lWrap(o.title||'',15,150,3).forEach((t,i)=>{body+=lF(lT(tx,82+i*19-(lWrap(o.title||'',15,150,3).length-1)*9,t,{fs:15,fw:800,a:'start',mw:150}),.3+i*.1)});
  if(o.see){const S=lSee(o.see,tx,150,186,3,10.5,.6);body+=S.s;if(o.by)body+=lF(lT(tx,Math.min(190,156+S.h),o.by,{fs:9,fw:600,op:.5,a:'start',mw:150}),.8)}
  else if(o.by)body+=lF(lT(tx,152,o.by,{fs:9.5,fw:600,op:.55,a:'start',mw:150}),.6)}
 else if(o.k=='lesson'){const v=o.v||{},k=v.k,kick=lKick(ic,o.subj||'Lesson',22,32,200);
  /* a timeless card with no chart of its own: its see line is the picture, beside its topic's sign (DATA-SPEC 3.2) */
  if(o.see&&!k&&o.tl){const S=lSee(o.see,22,62,200,6,13.5);body=kick+S.s+lP(`M22 ${l1(62+S.h+4)}H70`,{c:'var(--ac)',w:2,d:.4,cap:'butt'})+lP('M236 40V172',{op:.12,w:.8,d:.1})+LCH.icon({},{x:248,y:58,w:96,h:96},ic)}
  else if(o.see&&(k=='steps'||k=='quad'||LSHAPE.has(k))){const S=lSee(o.see,22,54,316,3,12),y=58+S.h;body=kick+S.s+lChart(v,{x:22,y,w:316,h:Math.min(124,186-y)},ic)}
  else if(o.see&&LCH[k]){const S=lSee(o.see,22,58,150,6,12),cy=58+S.h+2,n=lNumOf(v.v);
   body=kick+S.s+lP(`M22 ${cy}H66`,{c:'var(--ac)',w:2,d:.4,cap:'butt'})+lP('M180 40V172',{op:.12,w:.8,d:.1})
    +lChart(k=='stat'&&n!=null?v:{...v},{x:194,y:40,w:144,h:134},ic)}
  else if(k=='steps'||k=='quad'||LSHAPE.has(k))body=kick+lChart(v,{x:22,y:56,w:316,h:124},ic);
  else if(!LCH[k]&&(o.emb=lEmbed(v,{x:136,y:hero?-14:10,w:216,h:hero?208:182}))){/* if the embedded chart already prints the caption, the left side carries only the short name */const cp=String(v.cap||''),L=lWrap(cp&&!o.emb.includes(cp.slice(0,18))?cp:(o.sh||''),12,104,6);
   body=kick+L.map((t,i)=>lF(lT(22,72+i*16,t,{fs:11.5,fw:600,op:.85,a:'start',mw:108}),.15+i*.06)).join('')+(L.length?lP(`M22 ${l1(72+L.length*16)}H70`,{c:'var(--ac)',w:2,d:.4,cap:'butt'}):'')+lF(o.emb,.2)}
  else{let left='';const n=lNumOf(v.v);
   if(k=='stat'&&n!=null)left=lFacts([[v.l||'',lFmt(n,v)]],22,70,150);
   else if(k=='donut'&&v.c)left=lFacts([[v.cl||v.cap||'',v.c]],22,70,150);
   else{const L=lWrap(v.cap||o.sh||'',12,150,5);left=L.map((t,i)=>lF(lT(22,72+i*17,t,{fs:12,fw:600,op:.85,a:'start',mw:150}),.15+i*.06)).join('')+lP(`M22 ${l1(72+L.length*17)}H90`,{c:'var(--ac)',w:2,d:.4,cap:'butt'})}
   body=kick+left+lP('M180 40V172',{op:.12,w:.8,d:.1})+(k=='stat'&&n!=null&&!v.of?LCH.icon({},{x:194,y:40,w:144,h:120},ic):lChart(k=='stat'?{...v,l:''}:v,{x:194,y:40,w:144,h:134},ic))}}
 else{/* news, markets, world */
  const v=o.v||{},wide=!F&&(v.k=='steps'||v.k=='quad'||v.k=='levers'||LSHAPE.has(v.k)),fx=flip?200:22,R=flip?{x:20,y:28,w:150,h:146}:{x:192,y:28,w:148,h:146};
  if(wide&&o.see){const S=lSee(o.see,46,30,292,3,11.5);body=lIcon(ic,22,17,.62,{w:1.5,d:.05})+S.s+lChart(v,{x:22,y:Math.max(52,40+S.h),w:316,h:Math.min(128,188-Math.max(52,40+S.h))},ic)}
  else if(wide)body=lKick(ic,o.kick||'',22,32,260)+lChart(v,{x:22,y:52,w:316,h:128},ic);
  else if(o.see){const S=lSee(o.see,fx,58,150,6,12),cy=58+S.h+2,C=lWrap(v.cap||'',9,140,2);
   body=lIcon(ic,fx,22,.92,{w:1.6,d:.05})+S.s+lP(`M${fx} ${cy}H${fx+44}`,{c:'var(--ac)',w:2,d:.4,cap:'butt'})
    +(cy+16+C.length*12<=184?C.map((t,i)=>lF(lT(fx,cy+18+i*12,t,{fs:9,fw:600,op:.55,a:'start',mw:140}),.5)).join(''):'')
    +lP(`M${flip?184:178} 36V170`,{op:.12,w:.8,d:.1})+lChart(v,R,ic)}
  else{/* a single-number picture already prints its number and label on the right, so the left never repeats them */const one=!F&&FAM(v)=='stat',L=one?[['','']]:F||[[v.l||v.cap||'',lFmt(lNumOf(v.v),v)||'']],W=lWrap(one?(o.kick&&o.kick!==v.l?o.kick:''):v.cap||o.kick||'',12,140,5);body=lIcon(ic,fx,22,.92,{w:1.6,d:.05})+(L[0][1]?lFacts(L,fx,70,140):W.map((t,i)=>lF(lT(fx,72+i*17,t,{fs:12,fw:600,op:.85,a:'start',mw:140}),.15+i*.06)).join(''))+lP(`M${flip?184:178} 36V170`,{op:.12,w:.8,d:.1})+lChart(v,R,ic)}}
 return lBack(o,top,H)+(dy?`<g transform="translate(0 ${dy})">${body}</g>`:body)};


/* ---- the full page's own pictures (numbers, what to watch, try it, links), same line style ---- */
function lSec(o){const ic=o.ic||'bulb';let b=lIcon(ic,22,18,.7,{w:1.5,d:.05});
 if(o.sec=='num'){const I=o.items||[],long=I.some(i=>String(i.v).length>9);
  b+=LCH.quad({items:I,cols:I.length==4||(I.length>2&&long)?2:0},{x:22,y:46,w:316,h:136})}
 else if(o.sec=='watch'){const P=(o.pts||[]).slice(0,3),gap=P.length>2?46:58,y0=100-(P.length-1)*gap/2;
  P.forEach((t,i)=>{const y=y0+i*gap,L=lWrap(t,11.5,262,2);b+=lP(lCirc(34,y,11),{c:i?'var(--fg)':'var(--ac)',op:i?.6:1,w:1.4,d:.15+i*.2})+lF(lT(34,y+4,String(i+1),{fs:11,fw:800,f:i?'var(--fg)':'var(--ac)'}),.25+i*.2)
   +L.map((w,j)=>lF(lT(56,y+4-(L.length-1)*7+j*14,w,{fs:11.5,fw:i?500:700,op:i?.8:1,a:'start',mw:276}),.3+i*.2)).join('');
   if(i<P.length-1)b+=lP(`M34 ${l1(y+14)}V${l1(y+gap-14)}`,{op:.25,w:1,d:.3+i*.2,cap:'butt'})})}
 else if(o.sec=='use'){const L=lWrap(o.tr||'',13,190,5),y0=104-L.length*9;
  b+=lP('M44 70h50v50h-50z',{c:'var(--ac)',w:1.8,d:.1})+lP('M55 96l11 11l20-24',{c:'var(--ac)',w:2.4,d:.6});
  b+=lP('M130 40V164',{op:.12,w:.8,d:.1})+lF(lT(150,y0-12,'TRY IT TODAY',{fs:9.5,fw:700,f:'var(--ac)',a:'start',ls:'.06em'}),.2)
   +L.map((t,i)=>lF(lT(150,y0+10+i*18,t,{fs:13,fw:600,a:'start',mw:196}),.3+i*.08)).join('')}
 else if(o.sec=='links'){const ls=(o.ls||[]).slice(0,3),n=ls.length,cx=78,cy=100,me=lWrap(o.me||'',10.5,120,3);
  b+=lP(lCirc(cx,cy-12,20),{c:'var(--ac)',w:1.8,d:.1})+lIcon(ic,cx-10,cy-22,20/24,{c:'var(--ac)',w:1.6,d:.2})
   +me.map((t,i)=>lF(lT(cx,cy+26+i*13,t,{fs:10.5,fw:700,mw:130}),.3)).join('');
  ls.forEach((t,i)=>{const y=n==1?100:52+i*(96/Math.max(1,n-1)),L=lWrap(t,10.5,128,2);
   b+=lP(`M${cx+22} ${cy-12}C${cx+70} ${cy-12} ${180} ${l1(y)} 206 ${l1(y)}`,{op:.45,w:1.2,d:.3+i*.15})+lP(lCirc(212,y,5),{c:'var(--ac)',w:1.6,d:.5+i*.15})
    +L.map((w,j)=>lF(lT(226,y+4-(L.length-1)*6.5+j*13,w,{fs:10.5,fw:600,op:.85,a:'start',mw:128}),.6+i*.15)).join('')})}
 return b}
function lineSec(p,kind,base,cap){if(!base||base.s!='line')return null;const dt=p.dt||{},sp={...base,id:(base.id||'')+kind};
 if(kind=='bg')return artT(base,cap,p);
 if(kind=='num'){const F=((dt.n&&dt.n.f)||p.facts||[]).filter(f=>f&&f[1]!=null).slice(0,4);if(!F.length)return null;sp.sec='num';sp.items=F.map(([l,v])=>({l,v}))}
 else if(kind=='watch'){sp.sec='watch';sp.pts=((dt.w&&dt.w.pts)||[p.why||p.take||p.t]).filter(Boolean)}
 else if(kind=='use'){const tr=String(p.try||'').split(/(?<=[.?!])\s+/)[0];if(!tr)return null;sp.sec='use';sp.tr=tr}
 else if(kind=='links'){const ls=LINKS(p).slice(0,3).map(l=>{const t=byKey[l.to];return t.sh||t.t});if(!ls.length)return null;sp.sec='links';sp.ls=ls;sp.me=p.sh||p.t}
 else return null;
 return artT(sp,cap,p)}

/* ---- which picture a post gets ---- */
const artFor0=artFor;
function lineFor(p){if(!p)return null;const g=p._k||(typeof grpOf=='function'?grpOf(p):''),a=p.art||{},words=[p.t,p.sh,a.cap,a.tag,a.l].filter(Boolean).join(' ');
 const base=SC[a.s]&&a.s!='kit'?a.s:((artFor0(p)||{}).s||'');
 if(g=='poems'){const by=String(p.by||'').split(',')[0].split('(')[0].trim();return {s:'line',k:'poem',see:p.see,m:a.m,words:words+' '+(p.lines||[]).join(' '),title:p.t,by:/^original/i.test(by)?'An original poem':by,id:p.id||p.t,cap:p.t}}
 if(g=='lessons')return {s:'line',k:'lesson',tl:p._tl?1:0,see:p.see,v:p.v||{},sh:p.sh,subj:(typeof subjOf!='undefined'&&subjOf(p))||'Lesson',ic:LSUBJ[p.tp]||'bulb',id:p.id||p.t,cap:p.t};
 const k=g=='markets'?'mkt':g=='world'?'world':'news';
 return {s:'line',k,base,see:p.see,v:p.v||{},facts:[],words,kick:p.sh||'',id:p.id||p.t,cap:p.t}}
LIC.bulb='<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>';
artFor=p=>{try{const t=lineFor(p);if(t)return t}catch(e){}return artFor0(p)};
SETTING.line='any';
