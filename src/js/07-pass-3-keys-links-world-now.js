
/* ---------- pass 3: keys, links, World now ---------- */
DATA.updated='2026-12-13T21:30:00+05:30';DATA.note='Markets are shut for the weekend. New cards arrive with Monday’s update around 7:00 AM.';
T.world={n:'World now',bg:'#0f2a2a',bg2:'#1f5a55',bg3:'#071616',fg:'#effbf8',ac:'#5fe0c4',mu:'#7fb3aa'};
{const K=[['il-pm','Israel PM'],['fed-hike','Fed hike'],['in-ca-deal','India–Canada'],['us-iran-vote','Iran vote'],['us-shutdown','Shutdown'],['avgo-ai','Broadcom'],['sahure-tomb','Sahure']];
 K.forEach(([k,s],i)=>{if(DATA.news[i]){DATA.news[i].key=k;DATA.news[i].sh=s}});
 const M=[['mk-close','Closes'],['us-week','US week'],['oil-drop','Oil −6%'],['movers','Movers'],['sensex','Sensex'],['vix','Fear gauge']];
 M.forEach(([k,s],i)=>{if(DATA.markets[i]){DATA.markets[i].key=k;DATA.markets[i].sh=s}});
 const L={
  'il-pm':[{to:'oil-drop',r:'Traders priced in less risk after the change of government.'}],
  'fed-hike':[{to:'us-week',r:'The Fed’s hike set the tone for the stock market’s week.'},{to:'vix',r:'Rates and the 10-year yield both price the cost of money.',an:1}],
  'in-ca-deal':[{to:'w-levers',r:'Trade and energy are two of the levers countries use.',an:1},{to:'w-econ',r:'India is the No. 6 economy in the IMF’s 2026 estimate.'}],
  'us-iran-vote':[{to:'oil-drop',r:'Markets read the vote as lower risk in the Gulf.'},{to:'w-unsc',r:'War and peace is the Security Council’s job, and the US holds a veto.',an:1}],
  'us-shutdown':[{to:'us-iran-vote',r:'The funding bill left out an amendment to defund the Iran war.'}],
  'avgo-ai':[{to:'movers',r:'Broadcom’s 8.72% rise led Friday’s chip rebound.'},{to:'w-levers',r:'AI chips are the tech lever in today’s power race.',an:1}],
  'oil-drop':[{to:'sensex',r:'Cheaper crude helped lift India’s Sensex.'},{to:'movers',r:'Cheaper fuel lifted United Airlines 10.81%.'},{to:'vix',r:'Lower oil eased some inflation worries.'},{to:'w-oil',r:'See who pumps the world’s oil.'}],
  'us-week':[{to:'fed-hike',r:'The Fed raised rates again this week.'}],
  'sensex':[{to:'oil-drop',r:'Brent fell 6% to $84.77.'}],
  'vix':[{to:'fed-hike',r:'Rate worries keep the market nervous.',an:1}],
  'movers':[{to:'avgo-ai',r:'Broadcom’s AI chip sales jumped 245%.'}]};
 [...DATA.news,...DATA.markets].forEach(p=>{if(L[p.key])p.links=L[p.key]});
 const ir=DATA.news[3];if(ir)ir.v={k:'split',rows:[{l:'House',a:214,b:208,la:'Yes',lb:'No'},{l:'Senate',a:47,b:49,la:'Yes',lb:'No'}]};
 const fd=DATA.news[1];if(fd&&fd.v&&fd.v.items){fd.v.items[2].f=1;fd.v.items[3].f=1}
 const vx=DATA.markets[5];if(vx&&vx.v)vx.v.t=20;
}
DATA.world=[
 {key:'w-levers',sh:'Power levers',tp:'world',when:'Big picture · analysis',t:'The four levers of power, as seen in today’s news',
  b:'Countries push their interests through trade, energy, technology and money. Today’s cards show all four moving at once.',
  why:'Analysis: this framing is ours. Each figure comes from today’s sourced cards.',
  v:{k:'quad',items:[{l:'Trade',v:'CAD 70B',s:'India–Canada goal',go:'in-ca-deal'},{l:'Energy',v:'−6%',s:'Brent crude',go:'oil-drop'},{l:'Tech',v:'+245%',s:'Broadcom AI chips',go:'avgo-ai'},{l:'Money',v:'4.25%',s:'Fed upper rate',go:'fed-hike'}]},
  links:[{to:'fed-hike',r:'Money: the Fed sets the price of the world’s main currency.',an:1},{to:'oil-drop',r:'Energy: oil moved on Middle East politics.'}],s:[]},
 {key:'w-econ',sh:'Big economies',tp:'world',when:'Big picture · IMF, Oct 2026',t:'The US economy is about 1.5 times China’s',
  b:'In the IMF’s October 2026 estimates, the US economy is $32.6 trillion and China’s $21.5 trillion. Germany, Japan, the UK and India follow, each between $4 trillion and $5.5 trillion.',
  why:'Economic size buys influence: bigger markets, deeper capital and more say in trade rules.',
  facts:[['US','$32.6T'],['China','$21.5T'],['India','#6']],
  v:{k:'hbars',items:[{l:'United States',v:32.6,hi:1},{l:'China',v:21.5},{l:'Germany',v:5.5},{l:'Japan',v:4.3},{l:'United Kingdom',v:4.3},{l:'India',v:4.1}],unit:'T',pre:'$'},
  links:[{to:'in-ca-deal',r:'India is courting new trade partners such as Canada.'},{to:'fed-hike',r:'The Fed’s choices ripple through the biggest economy.',an:1}],
  s:[['CEOWORLD (IMF data)','https://ceoworld.biz/2026/12/08/the-worlds-10-largest-economies-in-2026-ranked-by-gdp/']]},
 {key:'w-oil',sh:'Oil power',tp:'world',when:'Big picture · EIA',t:'The US now pumps more crude than anyone',
  b:'US crude output averaged a record 13.6 million barrels a day in 2025. Saudi Arabia produced 9.6 million, and Russia about 9.9 million in 2024, little changed in 2025.',
  why:'Whoever can add or hold back barrels has leverage over prices, and over countries that import oil, like India.',
  facts:[['US 2025','13.6M b/d'],['Saudi 2025','9.6M b/d'],['Russia 2024','9.9M b/d']],
  v:{k:'bars',unit:'M',dec:1,items:[{l:'US 2025',v:13.6,hi:1},{l:'Russia 2024',v:9.9},{l:'Saudi 2025',v:9.6}],cap:'Crude oil, million barrels a day'},
  links:[{to:'oil-drop',r:'Brent fell 6% on Middle East news.'},{to:'sensex',r:'Cheaper crude eases India’s import bill.'}],
  s:[['US EIA','https://www.eia.gov/todayinenergy/detail.php?id=67844']]},
 {key:'w-unsc',sh:'Security Council',tp:'world',when:'Big picture · UN',t:'Five countries can veto the UN’s biggest decisions',
  b:'The UN Security Council has 15 members. Five are permanent: China, France, Russia, the UK and the US. The other ten are elected by the General Assembly for two-year terms.',
  why:'A single veto can block action on a war, which is why the big powers matter in every crisis.',
  facts:[['Members','15'],['Permanent','5'],['Term','2 years']],
  v:{k:'council',p:['US','China','Russia','UK','France'],n:15},
  links:[{to:'us-iran-vote',r:'The Iran war is the kind of crisis the Council handles.',an:1},{to:'il-pm',r:'Israel’s new government backs the stalled Gaza peace plan.'}],
  s:[['United Nations','https://un.org/securitycouncil/en/content/current-members']]}];
Object.assign(V,{
 quad(p){const it=(p.items||[]).slice(0,4),pos=[[24,22],[188,22],[24,154],[188,154]];
  return S(it.map((d,i)=>{const [x,y]=pos[i];return `<g class="pop nd" ${D(.12+i*.12)} ${d.go?`data-go="${esc(d.go)}" role="button" tabindex="0"`:''}><rect x="${x}" y="${y}" width="148" height="122" rx="22" fill="var(--fg)" fill-opacity=".07" stroke="var(--ac)" stroke-opacity=".45"/>
   <circle class="pulse" cx="${x+128}" cy="${y+22}" r="5" fill="var(--ac)"/><text class="ts" x="${x+16}" y="${y+30}" style="letter-spacing:.12em;font-weight:700">${esc(String(d.l||'').toUpperCase())}</text>
   <text class="tb" x="${x+16}" y="${y+74}" style="font-size:30px">${esc(d.v)}</text><text class="ts" x="${x+16}" y="${y+102}">${esc(d.s)}</text></g>`}).join('')+
   `<circle class="pulse" cx="180" cy="149" r="14" fill="none" stroke="var(--ac)"/><circle cx="180" cy="149" r="5" fill="var(--ac)"/>`)},
 council(p){const P=(p.p||[]).slice(0,5),n=Math.min(20,+p.n||15),R=104;let s='';
  for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,x=180+R*Math.cos(a),y=140+R*Math.sin(a),pm=i<P.length;
   s+=`<g class="pop" ${D(.1+i*.05)}><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${pm?17:10}" fill="${pm?'var(--ac)':'var(--fg)'}" fill-opacity="${pm?.95:.18}"/>${pm?`<text class="ts" x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" style="fill:var(--bg3);font-weight:800;font-size:9.5px">${esc(P[i])}</text>`:''}</g>`}
  return S(`<g class="spin" style="animation-duration:60s"><circle cx="180" cy="140" r="${R+24}" fill="none" stroke="var(--fg)" stroke-opacity=".15" stroke-dasharray="2 10"/></g>${s}
   <circle class="pulse" cx="180" cy="140" r="52" fill="none" stroke="var(--ac)"/><text class="tb" x="180" y="138" text-anchor="middle" style="font-size:30px" ${cnt(P.length)}>${P.length}</text><text class="ts" x="180" y="160" text-anchor="middle">vetoes of ${n}</text>
   <text class="ts" x="180" y="286" text-anchor="middle">● permanent, with veto   ○ elected, two-year terms</text>`)}
});
V.hbars=function(p){const it=(p.items||[]).slice(0,6),n=it.length||1,max=p.max||Math.max(...it.map(i=>+i.v||0))||1,step=Math.min(62,262/n),bh=Math.max(8,Math.min(22,step-26)),id='hb'+(++UID),dec=p.dec??(it.some(d=>d.v%1)?1:0),pre=p.pre||'',suf=p.unit||p.suf||'';
 return S(`<defs>${G(id,'var(--ac)','color-mix(in srgb,var(--ac) 55%,var(--fg))',1,0)}</defs>`+it.map((d,i)=>{const y=Math.round(24+i*step+(step-bh)/2+8),w=Math.max(4,d.v/max*232);
  return `<text class="ts" x="30" y="${y-7}" style="opacity:.9">${esc(d.l)}</text><rect x="30" y="${y}" width="232" height="${bh}" rx="${bh/2}" fill="var(--fg)" opacity=".07"/><rect class="gl" ${D(.15+i*.11)} x="30" y="${y}" width="${w.toFixed(1)}" height="${bh}" rx="${bh/2}" fill="${d.hi?`url(#${id})`:'var(--fg)'}" opacity="${d.hi?1:.45}"/><text class="t" x="${Math.min(36+w,300).toFixed(1)}" y="${y+bh/2+5}" ${cnt(d.v,dec,pre,suf)}>${esc(pre)}${num(d.v,dec)}${esc(suf)}</text>`}).join(''))};

/* ---------- animated illustrations that explain an idea in pictures ----------
   p.ill = {k:'flow'|'cycle'|'versus'|'stack', n:[{i:'icon',l:'label',s:'small line'}], c:'caption'}
   versus uses a:{i,l,s}, b:{i,l,s}, w:-1..1 (which side outweighs), m:'what is at stake' */
const IIC={
 dtree:'<circle cx="12" cy="4.5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="12" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 6.7V11M5 16.8V13h14v3.8M12 11v5.8"/>',
 hourglass:'<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/><path d="M9.5 18.5h5"/>',
 pen:'<path d="M5 15L15 5l3 3L8 18H5z"/><path d="M13 7l3 3"/><path d="M3 21c2-1.6 3.5-.2 5-1s3-1.4 4.5-.4 3 .2 4.5-.6"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
 anchor:'<circle cx="12" cy="5" r="2.2"/><path d="M12 7.2V21M8 11h8M4 14c0 4 3.6 7 8 7s8-3 8-7"/>',
 flagp:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 pin:'<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
 bell:'<path d="M2 20h20"/><path d="M2 19.5C7 19.5 8.4 6 12 6S17 19.5 22 19.5"/><path d="M12 6.5V20" stroke-dasharray="1.6 2"/><circle cx="4" cy="15" r="1"/><circle cx="20" cy="15" r="1"/>',
 three:'<rect x="3" y="9" width="5" height="11" rx="1"/><rect x="9.5" y="5" width="5" height="15" rx="1"/><rect x="16" y="12" width="5" height="8" rx="1"/><path d="M11 3h2"/>',
 quest:'<path d="M4 5h16v11H9l-5 4z"/><path d="M10 8.6a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.6M12 13.6v.2"/>',
 gap:'<path d="M2 17h7V9M22 17h-7V9"/><path d="M9 9h-3M15 9h3"/><path d="M10.5 13h3" stroke-dasharray="1.2 1.6"/>',
 gate:'<path d="M3 21V7M21 21V7M3 7h18"/><path d="M7 21v-8h10v8"/><path d="M10 4l2-2 2 2"/><path d="M12 13v8"/>',
 split:'<path d="M12 21v-7M12 14L5 6M12 14l7-8"/><path d="M5 6v4M5 6h4M19 6v4M19 6h-4"/>',
 person:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
 people:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 6 2 6 5.5"/>',
 factory:'<path d="M3 21V11l5 3V11l5 3V8l8 4v9z"/><path d="M7 18h2M12 18h2M17 18h2"/>',
 bank:'<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.6-2.5 1.9-2.5.9-2.5 2 1 1.8 2.5 1.8 2.5-.8 2.5-1.8"/>',
 up:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',down:'<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
 ship:'<path d="M3 16l2 4h14l2-4zM6 16V10h12v6M9 10V6h6v4"/>',oil:'<path d="M12 3c3 4.5 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.5 6-11z"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
 brain:'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 5 2V4.5A3 3 0 0 0 9 4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-5 2V4.5A3 3 0 0 1 15 4z"/>',
 house:'<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6"/>',gov:'<path d="M12 3v3M8 9a4 4 0 0 1 8 0M5 9h14M6 9v9M10 9v9M14 9v9M18 9v9M4 20h16"/>',
 shop:'<path d="M4 9l1.5-5h13L20 9M4 9h16v11H4zM4 9c0 1.7 1.8 3 4 3s4-1.3 4-3c0 1.7 1.8 3 4 3s4-1.3 4-3M10 20v-5h4v5"/>',
 phone:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',server:'<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 scale:'<path d="M12 4v16M7 20h10M4 8h16M4 8l-2.5 6a3 3 0 0 0 5 0zM20 8l-2.5 6a3 3 0 0 0 5 0z"/>',
 shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',heart:'<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',fire:'<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5.5 1 1.5 2 2 2 3.5 1-2 1-5 1-8z"/>',
 leaf:'<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15zM5 19l8-8"/>',car:'<path d="M4 16v-3l2-5h12l2 5v3zM4 16v3h3v-3M17 16v3h3v-3M7 13h10"/>',
 plane:'<path d="M2 13l8-2 4-7h2l-2 7 6 1 2-2h1l-1 4 1 4h-1l-2-2-6 1 2 7h-2l-4-7-8-2z"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 book:'<path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v14c-3-1-5-1-8 1-3-2-5-2-8-1zM12 6v14"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
 deal:'<path d="M3 12l4-4 4 2 3-2 7 5-4 4-3-2-2 2-3-1zM7 8l4 7"/>',warn:'<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',wheat:'<path d="M12 21V8M12 8c-2-1-3-3-3-5 2 1 3 3 3 5zM12 8c2-1 3-3 3-5-2 1-3 3-3 5zM12 13c-2-1-4-2-4-5 2 1 4 2 4 5zM12 13c2-1 4-2 4-5-2 1-4 2-4 5z"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',water:'<path d="M3 15c2 0 2 2 4.5 2S10 15 12 15s2 2 4.5 2 2.5-2 4.5-2M3 10c2 0 2 2 4.5 2S10 10 12 10s2 2 4.5 2S19 10 21 10"/>'
};
const ilIcon=(i,x,y,s)=>{const d=IIC[i];return d?`<g transform="translate(${x-s/2} ${y-s/2}) scale(${s/24})" class="ilico" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g>`
 :`<text class="ilch" x="${x}" y="${y+6}" text-anchor="middle">${esc(String(i||'•').slice(0,1).toUpperCase())}</text>`};
const ilWrap=(svg,c)=>`<figure class="ill"><svg viewBox="0 0 360 300" role="img" aria-label="${esc(c||'Illustration')}">${svg}</svg>${c?`<figcaption class="rv" style="--d:.25s">${esc(c)}</figcaption>`:''}</figure>`;
const ilLab=(l,s,x,y,w)=>{const lines=twoLinesI(l);return `<text class="ill-l" x="${x}" y="${y}" text-anchor="middle">${lines.map((t,j)=>`<tspan x="${x}" dy="${j?14:0}">${esc(t)}</tspan>`).join('')}</text>${s?`<text class="ill-s" x="${x}" y="${y+14*lines.length+2}" text-anchor="middle">${esc(String(s).slice(0,22))}</text>`:''}`};
function twoLinesI(s){s=String(s||'').trim();if(s.length<=14)return [s];const w=s.split(/\s+/);let best=[s],bd=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),d=Math.max(a.length,b.length);if(d<bd){bd=d;best=[a,b]}}return best.map(x=>x.length>16?x.slice(0,15)+'…':x)}
const ILK={
 flow(v){const n=(v.n||[]).slice(0,5),m=n.length;if(m<2)return '';const vert=m>3,pts=n.map((_,k)=>vert?[k%2?250:110,40+k*(220/(m-1))]:[60+k*(240/(m-1)),118]);
  let s='';for(let k=0;k<m-1;k++){const [x1,y1]=pts[k],[x2,y2]=pts[k+1],d=`M${x1} ${y1} L${x2} ${y2}`;s+=`<path class="ill-e" style="--k:${k}" d="${d}" pathLength="1"/><circle class="ill-t" r="4.5" style="--k:${k}"><animateMotion dur="1.6s" begin="0s" repeatCount="3" path="${d}"/></circle>`}
  n.forEach((q,k)=>{const [x,y]=pts[k],r=vert?24:28;s+=`<g class="ill-n" style="--k:${k}"><circle cx="${x}" cy="${y}" r="${r}" class="ill-b"/>${ilIcon(q.i,x,y,vert?24:28)}${vert?ilLab(q.l,q.s,x+(k%2?-64:64)*0+0,y+r+16,0):ilLab(q.l,q.s,x,y+r+20,0)}</g>`});return s},
 cycle(v){const n=(v.n||[]).slice(0,5),m=n.length;if(m<3)return '';const cx=180,cy=140,R=92;let s=`<circle class="ill-ring" cx="${cx}" cy="${cy}" r="${R}" pathLength="1"/><g class="ill-orb"><circle cx="${cx}" cy="${cy-R}" r="6"/></g>`;
  n.forEach((q,k)=>{const a=-Math.PI/2+k*2*Math.PI/m,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);s+=`<g class="ill-n" style="--k:${k}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="24" class="ill-b"/>${ilIcon(q.i,x,y,24)}${ilLab(q.l,'',x+(Math.cos(a)>.3?0:Math.cos(a)<-.3?0:0),y+(Math.sin(a)>-.2?40:-34),0)}</g>`});
  return s+`<text class="ill-mid" x="${cx}" y="${cy+5}" text-anchor="middle">${esc(String(v.m||'').slice(0,18))}</text>`},
 versus(v){const a=v.a||{},b=v.b||{},w=Math.max(-1,Math.min(1,+v.w||0)),deg=(w*12).toFixed(1);
  return `<g class="ill-beam" style="--deg:${deg}deg"><path class="ill-bar" d="M60 120H300"/><g class="ill-n" style="--k:0"><circle cx="70" cy="92" r="28" class="ill-b"/>${ilIcon(a.i,70,92,28)}</g><g class="ill-n" style="--k:1"><circle cx="290" cy="92" r="28" class="ill-b"/>${ilIcon(b.i,290,92,28)}</g></g>
  <path class="ill-piv" d="M180 122l-18 34h36z"/>${ilLab(a.l,a.s,80,196,0)}${ilLab(b.l,b.s,280,196,0)}<text class="ill-mid" x="180" y="250" text-anchor="middle">${esc(String(v.m||'').slice(0,30))}</text>`},
 stack(v){const n=(v.n||[]).slice(0,5),m=n.length;if(!m)return '';let s='';n.forEach((q,k)=>{const y=236-k*44,w=250-k*26;s+=`<g class="ill-n ill-blk" style="--k:${k}"><rect x="${180-w/2}" y="${y-36}" width="${w}" height="38" rx="10" class="ill-b"/>${ilIcon(q.i,180-w/2+24,y-17,20)}<text class="ill-l" x="${180-w/2+44}" y="${y-12}">${esc(String(q.l||'').slice(0,26))}</text></g>`});return s}
};
const ILL=(v,c)=>{try{const f=ILK[v&&v.k];const svg=f?f(v):'';return svg?ilWrap(svg,v.c):''}catch(e){return ''}};

/* pictures for the built-in lessons; the daily routine sends its own as p.ill */
const ILLD={
 'Everything costs what you give up':{k:'versus',a:{i:'book',l:'Study tonight',s:'what you pick'},b:{i:'people',l:'Night out',s:'what you give up'},w:-.4,m:'The cost is the road not taken',c:'The real price of a choice is the best thing you said no to.'},
 'The prisoner’s dilemma':{k:'versus',a:{i:'deal',l:'Both stay quiet',s:'1 year each'},b:{i:'warn',l:'Both betray',s:'5 years each'},w:.5,m:'Betrayal tempts, so both lose',c:'Each player is tempted to betray, so both end up worse off.'},
 'Tit for tat wins repeated games':{k:'cycle',n:[{i:'deal',l:'Start kind'},{i:'eye',l:'Copy their move'},{i:'shield',l:'Punish once'},{i:'heart',l:'Forgive fast'}],m:'Tit for tat',c:'Be nice first, hit back once, then forgive. It wins over many rounds.'},
 'Losses hurt about twice as much as gains':{k:'versus',a:{i:'coin',l:'Win ₹100',s:'feels like +1'},b:{i:'down',l:'Lose ₹100',s:'feels like −2'},w:.8,m:'The loss side weighs double',c:'Same amount, but the loss pulls the scale much harder.'},
 'Spaced reviews beat cramming':{k:'flow',n:[{i:'book',l:'Learn it',s:'day 0'},{i:'clock',l:'Review',s:'day 1'},{i:'clock',l:'Review',s:'day 3'},{i:'brain',l:'Long memory',s:'day 7+'}],c:'Each review comes just before you forget, so memory gets stronger each time.'},
 'Foot in the door':{k:'stack',n:[{i:'chat',l:'Small yes: sign a note'},{i:'deal',l:'Medium yes: put up a sign'},{i:'target',l:'Big yes: give your time'}],c:'Each small yes makes the next, bigger one easier.'},
 'The veil of ignorance':{k:'flow',n:[{i:'eye',l:'Hide your place'},{i:'gov',l:'Design the rules'},{i:'scale',l:'Rules fair to all'}],c:'If you did not know who you would be, you would choose fair rules.'},
 'Binary: counting with two digits':{k:'stack',n:[{i:'bolt',l:'1 = current on'},{i:'chip',l:'8 bits = 1 byte = 0 to 255'},{i:'server',l:'Bytes make every file'}],c:'Everything a computer stores is built from on and off.'},
 'Hash tables find things in one jump':{k:'flow',n:[{i:'chat',l:'Key: “Asha”'},{i:'gear',l:'Hash function',s:'turns it into 42'},{i:'server',l:'Slot 42',s:'found in one jump'}],c:'The key is turned into an address, so there is no searching.'},
 'Chatbots predict the next word':{k:'cycle',n:[{i:'chat',l:'Read the text'},{i:'brain',l:'Score next words'},{i:'target',l:'Pick one'},{i:'book',l:'Add it, repeat'}],m:'One word at a time',c:'A reply is this loop running hundreds of times.'},
 'Gradient descent: walking downhill':{k:'flow',n:[{i:'target',l:'Guess'},{i:'eye',l:'Measure error'},{i:'down',l:'Step downhill'},{i:'up',l:'Better guess'}],c:'Each step moves the model a little toward lower error.'},
 'Train, validate, test':{k:'stack',n:[{i:'book',l:'Train: learn from 70%'},{i:'eye',l:'Validate: tune on 15%'},{i:'lock',l:'Test: final check on 15%'}],c:'The test set stays locked until the very end, so the score is honest.'},
 'Stoicism: split what you control from what you don’t':{k:'versus',a:{i:'target',l:'Your effort',s:'in your control'},b:{i:'car',l:'The traffic',s:'not yours'},w:-.5,m:'Put your energy on the left',c:'Spend your worry only on what you can change.'}
};
/* cleans an illustration sent by the daily routine */
const SILL=v=>{if(!v||typeof v!=='object'||!ILK[v.k])return undefined;const S=(s,n)=>typeof s==='string'?s.slice(0,n):'';
 const nd=q=>q&&typeof q==='object'?{i:S(q.i,12).replace(/[^a-z]/g,''),l:S(q.l,40),s:S(q.s,30)}:{i:'',l:'',s:''};
 return {k:v.k,n:Array.isArray(v.n)?v.n.slice(0,5).map(nd):[],a:nd(v.a),b:nd(v.b),w:Math.max(-1,Math.min(1,+v.w||0)),m:S(v.m,40),c:S(v.c,170)}};

/* ---------- original illustrated art for every card and every detail frame ----------
   p.art = {s:'scene', ...params}. Each scene is our own flat illustration built from shared parts
   (people, flags, buildings, objects), drawn in the card's colours. People are shown as respectful
   figures with name tags, never caricatures, and a scene only shows what the story reports.
   ART(spec, c, crop) returns an SVG: crop '' is the wide scene, 'l' / 'r' / 'c' are close-ups of it. */
let AUID=0;
const AK={skin:['#f3cfae','#e2b08a','#c68a5e','#9a6440','#714528'],suit:{navy:'#22304e',char:'#3b404c',blue:'#2f4f86',grey:'#5d6470',olive:'#4b5136',brown:'#5b4030',cream:'#d9cdb4'}};
const ae=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---- flags, simplified ---- */
function aFlag(c,x,y,w,pole){w=w||36;const h=w*2/3,u='af'+(++AUID),r=(X,Y,W,H,f)=>`<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${f}"/>`;let b='';

 const st=(cx,cy,R,f)=>`<path d="${Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?R*.4:R;return (i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}).join('')}z" fill="${f}"/>`;
 const hz=(cs)=>cs.map((f,i)=>r(0,i*h/cs.length,w,h/cs.length+.2,f)).join(''),vt=(cs)=>cs.map((f,i)=>r(i*w/cs.length,0,w/cs.length+.2,h,f)).join('');
 switch(c){
  case 'us':b=Array.from({length:7},(_,i)=>r(0,i*h/7,w,h/7+.1,i%2?'#fff':'#c8102e')).join('')+r(0,0,w*.42,h*4/7,'#1f2d5c')+Array.from({length:6},(_,i)=>`<circle cx="${w*.06+(i%3)*w*.14}" cy="${h*.1+Math.floor(i/3)*h*.2}" r="${w*.022}" fill="#fff"/>`).join('');break;
  case 'in':b=hz(['#ff9933','#fff','#138808'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.13}" fill="none" stroke="#000080" stroke-width="${w*.025}"/>`;break;
  case 'cn':b=r(0,0,w,h,'#de2910')+`<path d="M${w*.17} ${h*.15}l${w*.035} ${h*.1} ${w*.1} 0-${w*.08} ${h*.07} ${w*.03} ${h*.11}-${w*.085}-${h*.07}-${w*.085} ${h*.07} ${w*.03}-${h*.11}-${w*.08}-${h*.07} ${w*.1} 0z" fill="#ffde00"/>`;break;
  case 'jp':b=r(0,0,w,h,'#fff')+`<circle cx="${w/2}" cy="${h/2}" r="${h*.3}" fill="#bc002d"/>`;break;
  case 'il':b=r(0,0,w,h,'#fff')+r(0,h*.1,w,h*.13,'#0038b8')+r(0,h*.77,w,h*.13,'#0038b8')+`<path d="M${w/2} ${h*.3}l${h*.17} ${h*.3}h-${h*.34}zM${w/2} ${h*.7}l${h*.17}-${h*.3}h-${h*.34}z" fill="none" stroke="#0038b8" stroke-width="${w*.02}"/>`;break;
  case 'ir':b=hz(['#239f40','#fff','#da0000']);break;
  case 'ru':b=hz(['#fff','#0039a6','#d52b1e']);break;
  case 'ua':b=hz(['#0057b7','#ffd700']);break;
  case 'rs':b=hz(['#c6363c','#0c4076','#fff']);break;
  case 'de':b=hz(['#000','#dd0000','#ffce00']);break;
  case 'fr':b=vt(['#0055a4','#fff','#ef4135']);break;
  case 'it':b=vt(['#009246','#fff','#ce2b37']);break;
  case 'be':b=vt(['#000','#fdda24','#ef3340']);break;
  case 'ca':b=vt(['#d52b1e','#fff','#d52b1e'])+r(w*.25,0,w*.5,h,'#fff')+`<path d="M${w/2} ${h*.22}l${w*.04} ${h*.14} ${w*.08}-${h*.05}-${w*.03} ${h*.2} ${w*.06} 0-${w*.15} ${h*.13}v${h*.13}h-${w*.02}v-${h*.13}l-${w*.15}-${h*.13} ${w*.06} 0-${w*.03}-${h*.2} ${w*.08} ${h*.05}z" fill="#d52b1e"/>`;break;
  case 'gb':b=r(0,0,w,h,'#012169')+`<path d="M0 0L${w} ${h}M${w} 0L0 ${h}" stroke="#fff" stroke-width="${h*.2}"/><path d="M0 0L${w} ${h}M${w} 0L0 ${h}" stroke="#c8102e" stroke-width="${h*.07}"/><path d="M${w/2} 0V${h}M0 ${h/2}H${w}" stroke="#fff" stroke-width="${h*.3}"/><path d="M${w/2} 0V${h}M0 ${h/2}H${w}" stroke="#c8102e" stroke-width="${h*.17}"/>`;break;
  case 'eu':b=r(0,0,w,h,'#003399')+Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return `<circle cx="${(w/2+Math.cos(a)*h*.32).toFixed(1)}" cy="${(h/2+Math.sin(a)*h*.32).toFixed(1)}" r="${w*.028}" fill="#ffcc00"/>`}).join('');break;
  case 'za':b=r(0,0,w,h/2,'#e03c31')+r(0,h/2,w,h/2,'#001489')+`<path d="M0 0L${w*.42} ${h/2}L0 ${h}" fill="#fff"/><path d="M0 ${h*.1}L${w*.36} ${h/2}L0 ${h*.9}" fill="#ffb612"/><path d="M0 ${h*.2}L${w*.3} ${h/2}L0 ${h*.8}" fill="#000"/>`+`<path d="M${w*.4} ${h*.36}H${w}V${h*.64}H${w*.4}z" fill="#fff"/><path d="M${w*.44} ${h*.42}H${w}V${h*.58}H${w*.44}z" fill="#007749"/>`;break;
  case 'br':b=r(0,0,w,h,'#009b3a')+`<path d="M${w/2} ${h*.1}L${w*.9} ${h/2}L${w/2} ${h*.9}L${w*.1} ${h/2}z" fill="#fedf00"/><circle cx="${w/2}" cy="${h/2}" r="${h*.22}" fill="#002776"/>`;break;
  case 'eg':b=hz(['#ce1126','#fff','#000']);break;
  case 'kr':b=r(0,0,w,h,'#fff')+`<circle cx="${w/2}" cy="${h/2}" r="${h*.22}" fill="#cd2e3a"/><path d="M${w/2-h*.22} ${h/2}a${h*.11} ${h*.11} 0 0 0 ${h*.22} 0a${h*.11} ${h*.11} 0 0 1 ${h*.22} 0a${h*.22} ${h*.22} 0 0 1-${h*.44} 0z" fill="#0047a0"/>`;break;
  case 'un':b=r(0,0,w,h,'#5b92e5')+`<circle cx="${w/2}" cy="${h/2}" r="${h*.26}" fill="none" stroke="#fff" stroke-width="${w*.03}"/><path d="M${w/2} ${h*.24}V${h*.76}M${w/2-h*.26} ${h/2}H${w/2+h*.26}" stroke="#fff" stroke-width="${w*.02}"/>`;break;
  case 'g20':b=r(0,0,w,h,'#f4f1ea')+`<text x="${w/2}" y="${h*.66}" text-anchor="middle" font-size="${h*.46}" font-weight="800" fill="#1f2d5c" font-family="'DR Inter',Inter,sans-serif">G20</text>`;break;
  /* more simple flags: stripes, plus a star or a shape where the flag has one */
  case 'sa':b=r(0,0,w,h,'#006c35')+`<path d="M${w*.24} ${h*.36}h${w*.52}M${w*.28} ${h*.46}h${w*.44}" stroke="#fff" stroke-width="${h*.05}" stroke-linecap="round"/><path d="M${w*.22} ${h*.7}H${w*.74}l${w*.06}-${h*.04}" stroke="#fff" stroke-width="${h*.05}" fill="none" stroke-linecap="round"/>`;break;
  case 'so':b=r(0,0,w,h,'#4189dd')+st(w/2,h/2,h*.28,'#fff');break;
  case 'ss':b=hz(['#000','#fff','#da121a','#fff','#078930'])+`<path d="M0 0L${w*.42} ${h/2}L0 ${h}z" fill="#0f47af"/>`+st(w*.14,h/2,h*.13,'#fcdd09');break;
  case 'ye':b=hz(['#ce1126','#fff','#000']);break;
  case 'sy':b=hz(['#007a3d','#fff','#000'])+st(w*.38,h/2,h*.1,'#ce1126')+st(w*.62,h/2,h*.1,'#ce1126');break;
  case 'iq':b=hz(['#ce1126','#fff','#000']);break;
  case 'ae':b=hz(['#00732f','#fff','#000'])+r(0,0,w*.26,h,'#ff0000');break;
  case 'qa':b=r(0,0,w,h,'#8a1538')+r(0,0,w*.3,h,'#fff');break;
  case 'tr':b=r(0,0,w,h,'#e30a17')+`<circle cx="${w*.4}" cy="${h/2}" r="${h*.25}" fill="#fff"/><circle cx="${w*.45}" cy="${h/2}" r="${h*.2}" fill="#e30a17"/>`+st(w*.6,h/2,h*.1,'#fff');break;
  case 'pk':b=r(0,0,w,h,'#01411c')+r(0,0,w*.25,h,'#fff')+`<circle cx="${w*.62}" cy="${h/2}" r="${h*.27}" fill="#fff"/><circle cx="${w*.67}" cy="${h*.45}" r="${h*.23}" fill="#01411c"/>`;break;
  case 'bd':b=r(0,0,w,h,'#006a4e')+`<circle cx="${w*.45}" cy="${h/2}" r="${h*.3}" fill="#f42a41"/>`;break;
  case 'np':b=r(0,0,w,h,'#dc143c');break;
  case 'lk':b=r(0,0,w,h,'#ffb700')+r(w*.06,h*.08,w*.88,h*.84,'#8d153a');break;
  case 'af':b=vt(['#000','#d32011','#007a36']);break;
  case 'mx':b=vt(['#006847','#fff','#ce1126'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.12}" fill="#8c6c3a"/>`;break;
  case 'ar':b=hz(['#74acdf','#fff','#74acdf'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.09}" fill="#f6b40e"/>`;break;
  case 'au':b=r(0,0,w,h,'#012169')+st(w*.25,h*.75,h*.12,'#fff')+st(w*.75,h*.3,h*.07,'#fff')+st(w*.68,h*.65,h*.07,'#fff')+st(w*.85,h*.55,h*.07,'#fff');break;
  case 'nz':b=r(0,0,w,h,'#012169')+st(w*.72,h*.3,h*.08,'#c8102e')+st(w*.82,h*.55,h*.08,'#c8102e')+st(w*.68,h*.72,h*.08,'#c8102e');break;
  case 'id':b=hz(['#ce1126','#fff']);break;
  case 'pl':b=hz(['#fff','#dc143c']);break;
  case 'nl':b=hz(['#ae1c28','#fff','#21468b']);break;
  case 'at':b=hz(['#ed2939','#fff','#ed2939']);break;
  case 'hu':b=hz(['#ce2939','#fff','#477050']);break;
  case 'bg':b=hz(['#fff','#00966e','#d62612']);break;
  case 'ee':b=hz(['#0072ce','#000','#fff']);break;
  case 'lt':b=hz(['#fdb913','#006a44','#c1272d']);break;
  case 'lv':b=hz(['#9e3039','#fff','#9e3039']);break;
  case 'th':b=hz(['#a51931','#f4f5f8','#2d2a4a','#2d2a4a','#f4f5f8','#a51931']);break;
  case 'ie':b=vt(['#169b62','#fff','#ff883e']);break;
  case 'ro':b=vt(['#002b7f','#fcd116','#ce1126']);break;
  case 'ng':b=vt(['#008751','#fff','#008751']);break;
  case 'ml':b=vt(['#14b53a','#fcd116','#ce1126']);break;
  case 'td':b=vt(['#002664','#fecb00','#c60c30']);break;
  case 'ci':b=vt(['#f77f00','#fff','#009e60']);break;
  case 'pe':b=vt(['#d91023','#fff','#d91023']);break;
  case 'es':b=hz(['#aa151b','#f1bf00','#f1bf00','#aa151b']);break;
  case 'pt':b=r(0,0,w,h,'#da291c')+r(0,0,w*.4,h,'#046a38')+`<circle cx="${w*.4}" cy="${h/2}" r="${h*.16}" fill="#ffe900"/>`;break;
  case 'ch':b=r(0,0,w,h,'#da291c')+`<path d="M${w/2} ${h*.22}V${h*.78}M${w/2-h*.28} ${h/2}H${w/2+h*.28}" stroke="#fff" stroke-width="${h*.16}"/>`;break;
  case 'se':b=r(0,0,w,h,'#006aa7')+`<path d="M${w*.36} 0V${h}M0 ${h/2}H${w}" stroke="#fecc00" stroke-width="${h*.2}"/>`;break;
  case 'no':b=r(0,0,w,h,'#ba0c2f')+`<path d="M${w*.36} 0V${h}M0 ${h/2}H${w}" stroke="#fff" stroke-width="${h*.28}"/><path d="M${w*.36} 0V${h}M0 ${h/2}H${w}" stroke="#00205b" stroke-width="${h*.14}"/>`;break;
  case 'dk':b=r(0,0,w,h,'#c8102e')+`<path d="M${w*.36} 0V${h}M0 ${h/2}H${w}" stroke="#fff" stroke-width="${h*.16}"/>`;break;
  case 'fi':b=r(0,0,w,h,'#fff')+`<path d="M${w*.36} 0V${h}M0 ${h/2}H${w}" stroke="#002f6c" stroke-width="${h*.22}"/>`;break;
  case 'gr':b=Array.from({length:9},(_,i)=>r(0,i*h/9,w,h/9+.1,i%2?'#fff':'#0d5eaf')).join('')+r(0,0,w*.38,h*5/9,'#0d5eaf')+`<path d="M${w*.19} 0V${h*5/9}M0 ${h*5/18}H${w*.38}" stroke="#fff" stroke-width="${h/9}"/>`;break;
  case 'vn':b=r(0,0,w,h,'#da251d')+st(w/2,h/2,h*.3,'#ffcd00');break;
  case 'ph':b=hz(['#0038a8','#ce1126'])+`<path d="M0 0L${w*.43} ${h/2}L0 ${h}z" fill="#fff"/><circle cx="${w*.14}" cy="${h/2}" r="${h*.09}" fill="#fcd116"/>`;break;
  case 'my':b=Array.from({length:8},(_,i)=>r(0,i*h/8,w,h/8+.1,i%2?'#fff':'#cc0001')).join('')+r(0,0,w/2,h/2,'#010066')+st(w*.32,h/4,h*.12,'#fc0');break;
  case 'sg':b=hz(['#ef3340','#fff'])+`<circle cx="${w*.2}" cy="${h/4}" r="${h*.15}" fill="#fff"/><circle cx="${w*.24}" cy="${h/4}" r="${h*.14}" fill="#ef3340"/>`;break;
  case 'tw':b=r(0,0,w,h,'#fe0000')+r(0,0,w/2,h/2,'#000095')+`<circle cx="${w/4}" cy="${h/4}" r="${h*.1}" fill="#fff"/>`;break;
  case 'kp':b=hz(['#024fa2','#ed1c27','#ed1c27','#ed1c27','#024fa2'])+`<circle cx="${w*.35}" cy="${h/2}" r="${h*.16}" fill="#fff"/>`+st(w*.35,h/2,h*.14,'#ed1c27');break;
  case 'cl':b=hz(['#fff','#d52b1e'])+r(0,0,w/3,h/2,'#0039a6')+st(w/6,h/4,h*.1,'#fff');break;
  case 'co':b=r(0,0,w,h/2,'#fcd116')+r(0,h/2,w,h/4,'#003893')+r(0,h*.75,w,h/4,'#ce1126');break;
  case 've':b=hz(['#fcd116','#00247d','#cf142b']);break;
  case 'cu':b=Array.from({length:5},(_,i)=>r(0,i*h/5,w,h/5+.1,i%2?'#fff':'#002a8f')).join('')+`<path d="M0 0L${w*.43} ${h/2}L0 ${h}z" fill="#cb1515"/>`+st(w*.14,h/2,h*.12,'#fff');break;
  case 'ke':b=hz(['#000','#bb0000','#006600'])+`<ellipse cx="${w/2}" cy="${h/2}" rx="${w*.08}" ry="${h*.32}" fill="#bb0000" stroke="#fff" stroke-width="${w*.015}"/>`;break;
  case 'et':b=hz(['#078930','#fcdd09','#da121a'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.2}" fill="#0f47af"/>`+st(w/2,h/2,h*.14,'#fcdd09');break;
  case 'sd':b=hz(['#d21034','#fff','#000'])+`<path d="M0 0L${w*.36} ${h/2}L0 ${h}z" fill="#007229"/>`;break;
  case 'ly':b=hz(['#e70013','#000','#000','#239e46'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.13}" fill="#fff"/><circle cx="${w*.53}" cy="${h/2}" r="${h*.11}" fill="#000"/>`;break;
  case 'ma':b=r(0,0,w,h,'#c1272d')+st(w/2,h/2,h*.22,'none').replace('fill="none"','fill="none" stroke="#006233" stroke-width="'+(h*.04)+'"');break;
  case 'dz':b=vt(['#006233','#fff'])+`<circle cx="${w/2}" cy="${h/2}" r="${h*.22}" fill="#d21034"/><circle cx="${w*.55}" cy="${h/2}" r="${h*.18}" fill="#fff"/>`;break;
  case 'gh':b=hz(['#ce1126','#fcd116','#006b3f'])+st(w/2,h/2,h*.14,'#000');break;
  case 'ps':b=hz(['#000','#fff','#007a3d'])+`<path d="M0 0L${w*.36} ${h/2}L0 ${h}z" fill="#ce1126"/>`;break;
  case 'jo':b=hz(['#000','#fff','#007a3d'])+`<path d="M0 0L${w*.45} ${h/2}L0 ${h}z" fill="#ce1126"/>`+st(w*.15,h/2,h*.07,'#fff');break;
  case 'lb':b=hz(['#ee161f','#fff','#fff','#ee161f'])+`<path d="M${w/2} ${h*.3}l${w*.1} ${h*.38}h-${w*.2}z" fill="#00a850"/>`;break;
  case 'kw':b=hz(['#007a3d','#fff','#ce1126'])+`<path d="M0 0L${w*.25} ${h/3}V${h*2/3}L0 ${h}z" fill="#000"/>`;break;
  case 'om':b=hz(['#fff','#db161b','#008000'])+r(0,0,w*.26,h,'#db161b');break;
  case 'bh':b=r(0,0,w,h,'#ce1126')+r(0,0,w*.28,h,'#fff');break;
  case 'az':b=hz(['#0092bc','#e4002b','#00af66']);break;
  case 'am':b=hz(['#d90012','#0033a0','#f2a800']);break;
  case 'ge':b=r(0,0,w,h,'#fff')+`<path d="M${w/2} 0V${h}M0 ${h/2}H${w}" stroke="#ff0000" stroke-width="${h*.18}"/>`;break;
  case 'by':b=hz(['#c8313e','#c8313e','#4aa657'])+r(0,0,w*.1,h,'#fff');break;
  case 'kz':b=r(0,0,w,h,'#00afca')+`<circle cx="${w/2}" cy="${h*.45}" r="${h*.17}" fill="#fec50c"/>`;break;
  case 'mm':b=hz(['#fecb00','#34b233','#ea2839'])+st(w/2,h*.55,h*.3,'#fff');break;
  case 'ht':b=hz(['#00209f','#d21034']);break;
  default:return '';
 }
 const p=pole?`<path d="M${x} ${y}V${y+pole}" stroke="#9aa3b2" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x}" cy="${y-1.5}" r="2.4" fill="#d7dbe3"/>`:'';
 return `${p}<g transform="translate(${pole?x+1:x} ${y})"><clipPath id="${u}"><rect width="${w}" height="${h}" rx="${w*.06}"/></clipPath><g clip-path="url(#${u})">${b}<rect width="${w}" height="${h}" fill="url(#aSh)"/></g><rect width="${w}" height="${h}" rx="${w*.06}" fill="none" stroke="#000" stroke-opacity=".18"/></g>`}
/* ---- a person, feet at (x, y). o: sk skin 0-4, hr hair colour, hs hair style, bd beard colour, su suit, ti tie, p pose, n name tag, f flag pin, s scale, gl glasses, w woman */
/* the story's tone, set while its picture is drawn: grim and tense stories get no smiles and no cheering */
let ATONE='steady',ABV=0;
function aPer(x,y,o){o=o||{};const sad=ATONE=='grim',tight=ATONE=='tense';if((sad||tight)&&(o.p=='cheer'||o.p=='wave'))o={...o,p:sad?'stand':'think'};const s=o.s||1,sk=AK.skin[o.sk??1],su=o.su||AK.suit.navy,ti=o.ti||'#b23a48',hr=o.hr||'#2a2320',d=o.dk||'#000';
 const arm=(x1,y1,x2,y2,cls)=>`<g${cls?` class="${cls}"`:''}><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${su}" stroke-width="8.4" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4" fill="${sk}"/></g>`;
 const P=o.p||'stand';let A='';
 if(P=='shakeR')A=arm(-13,-70,-17,-44)+arm(13,-70,29,-55);else if(P=='shakeL')A=arm(-13,-70,-29,-55)+arm(13,-70,17,-44);
 else if(P=='wave')A=arm(-13,-70,-17,-44)+arm(13,-70,24,-95,'aw');else if(P=='point')A=arm(-13,-70,-17,-44)+arm(13,-70,35,-76);
 else if(P=='cheer')A=arm(-13,-70,-24,-96,'aw')+arm(13,-70,24,-96,'aw2');else if(P=='think')A=arm(-13,-70,-17,-44)+arm(13,-70,6,-80);
 else if(P=='hold')A=arm(-13,-70,-8,-52)+arm(13,-70,8,-52);else A=arm(-13,-70,-17,-44)+arm(13,-70,17,-44);
 const hs=o.hs||'short';let H='';
 if(hs=='short')H=`<path d="M-12 -89Q-13 -104 0 -103Q13 -104 12 -89Q9 -97 0 -96.5Q-9 -97 -12 -89z" fill="${hr}"/>`;
 else if(hs=='swept')H=`<path d="M-13 -88Q-15 -107 3 -105Q16 -104 14 -91Q11 -99 -1 -98Q-8 -97 -13 -88z" fill="${hr}"/><path d="M-6 -101Q4 -106 12 -99" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`;
 else if(hs=='side')H=`<path d="M-12.5 -88Q-13 -104 1 -103.5Q13 -103 12.5 -89Q10 -96 -3 -98Q-9 -95 -12.5 -88z" fill="${hr}"/>`;
 else if(hs=='bald')H=`<path d="M-12.4 -86Q-12 -93 -9 -95M12.4 -86Q12 -93 9 -95" stroke="${hr}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
 else if(hs=='long')H=`<path d="M-13 -86Q-15 -106 0 -104Q15 -106 13 -86L14 -66Q8 -70 9 -86Q4 -96 0 -96Q-6 -95 -9 -86Q-8 -70 -14 -66z" fill="${hr}"/>`;
 else if(hs=='bun')H=`<circle cx="0" cy="-106" r="5.4" fill="${hr}"/><path d="M-12 -88Q-13 -104 0 -103Q13 -104 12 -88Q8 -97 0 -97Q-8 -97 -12 -88z" fill="${hr}"/>`;
 else if(hs=='cap')H=`<path d="M-12.6 -92Q-12 -105 0 -105Q12 -105 12.6 -92z" fill="${o.cap||'#3b5683'}"/><path d="M5 -92h13" stroke="${o.cap||'#3b5683'}" stroke-width="3.4" stroke-linecap="round"/>`;
 else if(hs=='helmet')H=`<path d="M-13.4 -90Q-13 -107 0 -107Q13 -107 13.4 -90z" fill="${o.cap||'#f2c230'}"/><rect x="-15" y="-91.5" width="30" height="3.4" rx="1.6" fill="${o.cap||'#f2c230'}"/>`;
 const bd=o.bd?`<path d="M-11 -88Q-11 -73 0 -71.5Q11 -73 11 -88Q8 -80 0 -79.6Q-8 -80 -11 -88z" fill="${o.bd}"/><path d="M-3.4 -81.6Q0 -80 3.4 -81.6" stroke="${sk}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`:'';
 const gl=o.gl?`<g fill="none" stroke="#2b2b2b" stroke-width="1.1"><circle cx="-4.4" cy="-89" r="3.2"/><circle cx="4.4" cy="-89" r="3.2"/><path d="M-1.2 -89h2.4"/></g>`:'';
 const body=o.ku?`<path d="M-16 -38L-14 -71Q0 -79 14 -71L16 -38z" fill="${su}"/><path d="M-10 -72L-10 -40M10 -72L10 -40" stroke="${o.ve||'#6b5a3e'}" stroke-width="7" opacity=".9"/><path d="M-3 -74Q0 -70 3 -74" stroke="#000" stroke-opacity=".25" fill="none"/>`:o.w?`<path d="M-15 -38L-13 -70Q0 -79 13 -70L15 -38Q0 -34 -15 -38z" fill="${su}"/>`:`<path d="M-16 -40L-14 -71Q0 -79 14 -71L16 -40z" fill="${su}"/><path d="M-5.4 -74L0 -60L5.4 -74z" fill="#f4f4f2"/><path d="M-1.8 -71H1.8L2.8 -55L0 -51L-2.8 -55z" fill="${ti}"/><path d="M-5.4 -74L-2 -64M5.4 -74L2 -64" stroke="#000" stroke-opacity=".25" stroke-width="1"/>`;
 const fp=o.f?`<g transform="translate(-11.5 -67) scale(.2)">${aFlag(o.f,0,0,30)}</g>`:'';
 const nm=o.n?`<g transform="translate(0 ${o.ny??-122})"><rect x="${-(String(o.n).length*3.3+9)}" y="-9" width="${String(o.n).length*6.6+18}" height="17" rx="8.5" fill="var(--bg3)" fill-opacity=".82" stroke="var(--ac)" stroke-opacity=".6"/><text y="3.6" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--fg)" font-family="'DR Inter',Inter,sans-serif">${ae(o.n)}</text></g>`:'';
 return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${o.c||'abr'}"><ellipse cx="0" cy="1" rx="17" ry="3.4" fill="#000" opacity=".22"/>
 <rect x="-9.6" y="-40" width="8" height="39" rx="3" fill="${d=='#000'?'#1b1f29':d}"/><rect x="1.6" y="-40" width="8" height="39" rx="3" fill="${d=='#000'?'#1b1f29':d}"/><ellipse cx="-6" cy="-1" rx="6" ry="2.8" fill="#111"/><ellipse cx="6" cy="-1" rx="6" ry="2.8" fill="#111"/>
 ${body}${A}<rect x="-4" y="-79" width="8" height="7" fill="${sk}"/><circle cx="0" cy="-89" r="12.4" fill="${sk}"/><circle cx="-12.2" cy="-88" r="2.6" fill="${sk}"/><circle cx="12.2" cy="-88" r="2.6" fill="${sk}"/>
 ${H}${bd}<g class="ab"><circle cx="-4.4" cy="-89" r="1.35" fill="#2b2420"/><circle cx="4.4" cy="-89" r="1.35" fill="#2b2420"/></g>${o.bd?'':`<path d="${sad?'M-3.4 -80.8Q0 -83 3.4 -80.8':tight?'M-3.2 -81.6H3.2':'M-3.6 -82.6Q0 -80 3.6 -82.6'}" stroke="#7a3b2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}${gl}${fp}</g>${nm}</g>`}
/* ---- shared bits ---- */
/* rough width of a line of text, so labels can shrink to fit their space instead of running off it */
const aEm=ff=>/Caveat/.test(ff||'')?.47:.6;const aW=(t,fs,ff)=>String(t).replace(/&[#a-z0-9]+;/gi,'x').length*fs*aEm(ff);
const aFs=(t,fs,mw,ff,min)=>mw?Math.max(min||7,Math.min(fs,+(mw/(aW(t,1,ff))).toFixed(2))):fs;
const aT=(x,y,t,o)=>{o=o||{};t=unmk(t);const fs=aFs(t,o.fs||11,o.mw,o.ff);return `<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${fs}" font-weight="${o.fw||700}" fill="${o.f||'var(--fg)'}" fill-opacity="${o.op||1}" font-family="${o.ff||"'DR Inter',Inter,sans-serif"}"${o.ls?` letter-spacing="${o.ls}"`:''}>${ae(t)}</text>`};
const aPill=(x,y,t,o)=>{o=o||{};const mw=Math.min(o.mw||330,2*Math.min(x,360-x)-24),fs=aFs(t,o.fs||10.5,mw),w=aW(t,fs)+18;return `<g transform="translate(${x} ${y})"><rect x="${(-w/2).toFixed(1)}" y="-10" width="${w.toFixed(1)}" height="20" rx="10" fill="${o.bg||'var(--ac)'}" fill-opacity="${o.bo??1}"/>${aT(0,3.8,t,{fs,f:o.f||'var(--bg3)',fw:800})}</g>`};
let NOTAG=false;const aTag=(t)=>t&&!NOTAG?aPill(180,34,t,{bg:'var(--bg3)',bo:.78,f:'var(--fg)'}):'';
const aSky=(o)=>{o=o||{};return `<rect width="360" height="200" fill="url(#aBg)"/><circle cx="${o.gx??280}" cy="${o.gy??46}" r="${o.gr??90}" fill="url(#aGl)" class="ag"/>${o.stars?Array.from({length:22},(_,i)=>`<circle cx="${(i*67+13)%360}" cy="${(i*37+9)%120}" r="${i%4?0.9:1.5}" fill="#fff" opacity="${.35+(i%3)*.2}" class="${i%5?'':'atw'}"/>`).join(''):''}`};
const aFloor=(y,c)=>`<path d="M0 ${y}H360V200H0z" fill="${c||'color-mix(in srgb,var(--bg3) 70%,#000)'}"/><path d="M0 ${y}H360" stroke="var(--fg)" stroke-opacity=".12"/>`;
const aSpark=(x,y,s)=>`<path class="atw" d="M${x} ${y-6*s}l${1.6*s} ${4.4*s} ${4.4*s} ${1.6*s}-${4.4*s} ${1.6*s}-${1.6*s} ${4.4*s}-${1.6*s}-${4.4*s}-${4.4*s}-${1.6*s} ${4.4*s}-${1.6*s}z" fill="var(--ac)"/>`;
const aIcon=(k,x,y,s,c)=>typeof IIC!=='undefined'&&IIC[k]?`<g transform="translate(${x-12*s} ${y-12*s}) scale(${s})" fill="none" stroke="${c||'var(--fg)'}" stroke-width="${1.7}" stroke-linecap="round" stroke-linejoin="round">${IIC[k]}</g>`:'';
const aCloud=(x,y,s,c)=>`<path d="M${x} ${y}h${46*s}a${10*s} ${10*s} 0 0 0-${6*s}-${18*s}a${14*s} ${14*s} 0 0 0-${26*s}-${4*s}a${10*s} ${10*s} 0 0 0-${14*s} ${22*s}z" fill="${c||'#fff'}" opacity=".9"/>`;
const aSmoke=(x,y)=>`<g class="asm"><circle cx="${x}" cy="${y}" r="10" fill="#8a8f99" opacity=".7"/><circle cx="${x+8}" cy="${y-14}" r="13" fill="#9aa0aa" opacity=".6"/><circle cx="${x-4}" cy="${y-30}" r="16" fill="#a9aeb7" opacity=".5"/><circle cx="${x+10}" cy="${y-48}" r="19" fill="#b9bdc4" opacity=".35"/></g>`;
const aBuild=(k,x,y,s,o)=>{o=o||{};s=s||1;const g=c=>`<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
 if(k=='bank')return g(`<path d="M-48 -62L0 -88L48 -62z" fill="#e9e4d8"/><path d="M-48 -62L0 -88L48 -62" fill="none" stroke="#b7ad98" stroke-width="2"/><rect x="-46" y="-62" width="92" height="7" fill="#d8d0bd"/>${[-36,-18,0,18,36].map(c=>`<rect x="${c-4.5}" y="-55" width="9" height="47" fill="#f2eee5"/><rect x="${c-4.5}" y="-55" width="9" height="47" fill="url(#aSh)"/>`).join('')}<rect x="-52" y="-8" width="104" height="8" rx="2" fill="#cfc6b1"/>${o.l?aT(0,-66,o.l,{fs:7.5,f:'#5b5240',fw:800,ls:'.08em'}):''}`);
 if(k=='parl')return g(`<path d="M-60 0V-40H60V0z" fill="#ece6d8"/><path d="M-26 -40Q-26 -72 0 -78Q26 -72 26 -40z" fill="#d9d1bf"/><path d="M0 -78V-90" stroke="#9aa3b2" stroke-width="2"/>${[-48,-36,-24,24,36,48].map(c=>`<rect x="${c-3.5}" y="-34" width="7" height="28" rx="1" fill="#c9bfa8"/>`).join('')}<rect x="-8" y="-24" width="16" height="24" rx="8" fill="#7c6b52"/>`);
 if(k=='capitol')return g(`<rect x="-70" y="-34" width="140" height="34" fill="#f1ede4"/><path d="M-30 -34Q-30 -74 0 -80Q30 -74 30 -34z" fill="#f6f3ec"/><rect x="-34" y="-40" width="68" height="7" fill="#e2dccd"/><path d="M0 -80V-94" stroke="#cfc8b6" stroke-width="3"/><circle cx="0" cy="-96" r="3" fill="#e2dccd"/>${Array.from({length:11},(_,i)=>`<rect x="${-62+i*12}" y="-28" width="5" height="24" fill="#ddd6c6"/>`).join('')}`);
 if(k=='factory')return g(`<path d="M-60 0V-36L-36 -52V-36L-12 -52V-36L12 -52V0z" fill="#5f6675"/><rect x="12" y="-70" width="16" height="70" fill="#4f5562"/><rect x="34" y="-50" width="28" height="50" fill="#6b7282"/>${[-50,-30,-10,40,52].map(c=>`<rect x="${c}" y="-22" width="7" height="9" rx="1" fill="#ffd27a" class="${o.lit?'atw':''}"/>`).join('')}`);
 if(k=='tower')return g(`<rect x="-14" y="-90" width="28" height="90" rx="2" fill="#3c4a66"/>${Array.from({length:12},(_,i)=>`<rect x="${-9+(i%2)*11}" y="${-84+Math.floor(i/2)*13}" width="7" height="7" fill="#9fd0ff" opacity="${.4+(i%3)*.2}"/>`).join('')}`);
 return ''};
const aShip=(x,y,s,o)=>{o=o||{};const c=o.c||'#2f3b52';return `<g transform="translate(${x} ${y}) scale(${s||1})"><g class="abob"><path d="M-40 0L-34 12H34L42 0z" fill="${c}"/><rect x="-32" y="-6" width="56" height="6" fill="${o.d||'#c0392b'}"/>${o.war?`<path d="M-10 -6V-18H10V-6z M-2 -18V-28M4 -12H22" stroke="#9aa3b2" stroke-width="2.4" fill="#5d6675"/>`:`<rect x="20" y="-22" width="12" height="16" rx="1" fill="#e9edf2"/><rect x="23" y="-18" width="6" height="3" fill="#7fb6e0"/><rect x="26" y="-30" width="3" height="8" fill="#555"/>${o.oil?`<rect x="-28" y="-12" width="10" height="6" rx="1" fill="#8e9aa8"/><rect x="-14" y="-12" width="10" height="6" rx="1" fill="#8e9aa8"/><rect x="0" y="-12" width="10" height="6" rx="1" fill="#8e9aa8"/>`:''}`}</g></g>`};
const aWave=(y,o)=>`<g class="awv"><path d="M-20 ${y}q20 -6 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V200H-20z" fill="${o||'#1d4f7a'}" opacity=".9"/></g>`;
const aChart=(x,y,w,h,dir,o)=>{o=o||{};const n=9,pts=Array.from({length:n},(_,i)=>{const t=i/(n-1),base=dir=='down'?(1-t)*.8+.1:dir=='up'?t*.8+.1:.5+Math.sin(t*6)*.2;const v=base+((i*37)%7-3)*.025;return [x+t*w,y+h-v*h]});
 const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(''),col=dir=='down'?'#ff6b6b':dir=='up'?'#4fd18b':'var(--ac)';
 return `<rect x="${x-8}" y="${y-8}" width="${w+16}" height="${h+16}" rx="10" fill="#0d1422" stroke="#ffffff" stroke-opacity=".12"/>${[.25,.5,.75].map(f=>`<path d="M${x} ${y+h*f}H${x+w}" stroke="#fff" stroke-opacity=".07"/>`).join('')}<path d="${d}L${x+w} ${y+h}L${x} ${y+h}z" fill="${col}" fill-opacity=".14"/><path class="adr" pathLength="1" d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[n-1][0]}" cy="${pts[n-1][1]}" r="3.6" fill="${col}" class="ag"/>${o.l?aT(x+4,y+10,o.l,{a:'start',fs:8.5,op:.75}):''}`};
const aCand=(x,y,n,dir)=>Array.from({length:n},(_,i)=>{const up=dir=='up'?i%4!=1:dir=='down'?i%4==1:i%2,h=10+((i*13)%14),cy=y-(dir=='up'?i*4:dir=='down'?-i*4:(i%3)*4);return `<g><path d="M${x+i*11} ${cy-h/2-5}V${cy+h/2+5}" stroke="${up?'#4fd18b':'#ff6b6b'}" stroke-width="1.2"/><rect x="${x+i*11-3.5}" y="${cy-h/2}" width="7" height="${h}" rx="1" fill="${up?'#4fd18b':'#ff6b6b'}"/></g>`}).join('');
const aArrow=(x1,y1,x2,y2,c,w)=>`<path class="adr" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}" stroke="${c||'var(--ac)'}" stroke-width="${w||4}" stroke-linecap="round"/>`+(()=>{const a=Math.atan2(y2-y1,x2-x1),L=10,p1=[x2-L*Math.cos(a-.5),y2-L*Math.sin(a-.5)],p2=[x2-L*Math.cos(a+.5),y2-L*Math.sin(a+.5)];return `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${x2} ${y2}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" fill="none" stroke="${c||'var(--ac)'}" stroke-width="${w||4}" stroke-linecap="round" stroke-linejoin="round"/>`})();
const aBarrel=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-11" y="-30" width="22" height="30" rx="4" fill="#2f3b52"/><path d="M-11 -21H11M-11 -9H11" stroke="#8a94a6" stroke-width="2"/><ellipse cx="0" cy="-30" rx="11" ry="3" fill="#465472"/><path d="M0 -24c2 3 3 4.4 3 5.6a3 3 0 0 1-6 0c0-1.2 1-2.6 3-5.6z" fill="var(--ac)"/></g>`;
const aDerrick=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><path d="M-18 0L0 -70L18 0M-12 -24H12M-7 -44H7" stroke="#9aa3b2" stroke-width="3" fill="none" stroke-linejoin="round"/><g class="apump"><path d="M-46 -30L-6 -46" stroke="#55606f" stroke-width="5" stroke-linecap="round"/><path d="M-46 -34q-6 4 0 10" stroke="#55606f" stroke-width="4" fill="none"/></g><rect x="-30" y="-6" width="12" height="6" fill="#55606f"/></g>`;
/* the chip's own label: one or two short lines that fit inside its face */
const aChipL=l=>{const w=String(l).split(' '),L=w.length>1&&aW(l,10)>36?[w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')]:[l];return L.map((t,i)=>aT(0,L.length>1?(i?11:-3):4,t,{fs:L.length>1?9:10,mw:36,f:'var(--bg3)',fw:900})).join('')};
const aChip=(x,y,s,l)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-34" y="-34" width="68" height="68" rx="10" fill="#1a2233" stroke="var(--ac)" stroke-width="2"/>${[-22,-11,0,11,22].map(c=>`<path d="M${c} -34v-9M${c} 34v9M-34 ${c}h-9M34 ${c}h9" stroke="var(--ac)" stroke-width="2.4" stroke-linecap="round"/>`).join('')}<rect x="-20" y="-20" width="40" height="40" rx="5" fill="url(#aAc)" class="ag"/>${l?aChipL(l):''}</g>`;
const aGauge=(x,y,r,v,l,col)=>{const a=Math.PI*(1-Math.max(0,Math.min(1,v))),nx=x+Math.cos(a)*r*.82,ny=y-Math.sin(a)*r*.82;return `<path d="M${x-r} ${y}A${r} ${r} 0 0 1 ${x+r} ${y}" fill="none" stroke="#ffffff" stroke-opacity=".16" stroke-width="10" stroke-linecap="round"/><path class="adr" pathLength="1" d="M${x-r} ${y}A${r} ${r} 0 0 1 ${(x+Math.cos(a)*r).toFixed(1)} ${(y-Math.sin(a)*r).toFixed(1)}" fill="none" stroke="${col||'var(--ac)'}" stroke-width="10" stroke-linecap="round"/><path d="M${x} ${y}L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="var(--fg)" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="5" fill="var(--fg)"/>${l?aT(x,y+20,l,{fs:12,fw:800}):''}`};
/* a board in one of six styles, so lessons on the same day never share a look */
const aBoard=(x,y,w,h,inner)=>{const v=ABV%6;let f;
 if(v==1)f=`<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="5" fill="#8a94a6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#1c2431"/>`;
 else if(v==2)f=`<rect x="${x-4}" y="${y-4}" width="${w+8}" height="${h+8}" rx="4" fill="#cfe0ff" fill-opacity=".85"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#123462"/>${Array.from({length:Math.floor(w/20)},(_,i)=>`<path d="M${x+10+i*20} ${y}V${y+h}" stroke="#fff" stroke-opacity=".07"/>`).join('')}${Array.from({length:Math.floor(h/20)},(_,i)=>`<path d="M${x} ${y+10+i*20}H${x+w}" stroke="#fff" stroke-opacity=".07"/>`).join('')}`;
 else if(v==3)f=`<rect x="${x-10}" y="${y-10}" width="${w+20}" height="${h+20}" rx="16" fill="#0b0d12" stroke="#3a4152" stroke-width="2"/><circle cx="${x+w/2}" cy="${y-5}" r="1.8" fill="#3a4152"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#0f1726"/>`;
 else if(v==4)f=`<path d="M${x+30} ${y+h}L${x+12} ${y+h+40}M${x+w-30} ${y+h}L${x+w-12} ${y+h+40}" stroke="#7a5537" stroke-width="5" stroke-linecap="round"/><rect x="${x-5}" y="${y-5}" width="${w+10}" height="${h+10}" rx="3" fill="#a77b4f"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#25302a"/>`;
 else if(v==5)f=`<rect x="${x-2}" y="${y-2}" width="${w+4}" height="${h+4}" rx="10" fill="none" stroke="var(--ac)" stroke-opacity=".7" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#0d1f1c" fill-opacity=".92"/>`;
 else f=`<rect x="${x-6}" y="${y-6}" width="${w+12}" height="${h+12}" rx="8" fill="#6b4a2e"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#1f3b33"/>`;
 return f+`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="url(#aSh)" opacity=".5"/>${inner}`};
const aChalk=(d,o)=>`<path class="adr" pathLength="1" d="${d}" fill="none" stroke="${(o&&o.c)||'#f3efe2'}" stroke-width="${(o&&o.w)||2.2}" stroke-linecap="round" stroke-linejoin="round"/>`;
const aCT=(x,y,t,fs,c,a,mw)=>aT(x,y,t,{fs:fs||12,f:c||'#f3efe2',fw:600,ff:"'DR Inter','Segoe Print',cursive",a,mw});
const aLaptop=(x,y,s,inner)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-70" y="-92" width="140" height="88" rx="8" fill="#20283a" stroke="#4b5872" stroke-width="2"/><rect x="-62" y="-84" width="124" height="72" rx="3" fill="#0c1220"/>${inner||''}<path d="M-84 -4H84L76 6H-76z" fill="#5d6a84"/></g>`;
const aBubble=(x,y,w,h,t,o)=>{o=o||{};return `<g transform="translate(${x} ${y})" class="${o.c||'afl'}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${Math.min(14,h/2)}" fill="${o.bg||'#fff'}" fill-opacity="${o.op||.95}"/><path d="M${o.tx||-8} ${h/2-1}l${o.tl||-6} 10 14-10" fill="${o.bg||'#fff'}" fill-opacity="${o.op||.95}"/>${t?aT(0,4,t,{fs:o.fs||11,f:o.f||'#1f2633',fw:800}):''}${o.in||''}</g>`};
const aHeart=(x,y,s,c)=>`<path transform="translate(${x} ${y}) scale(${s||1})" d="M0 6C-10 -2 -12 -10 -6 -13C-2 -15 0 -12 0 -10C0 -12 2 -15 6 -13C12 -10 10 -2 0 6z" fill="${c||'#ff6b8a'}"/>`;
const aTree=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-3" y="-26" width="6" height="26" fill="#6b4a2e"/><circle cx="0" cy="-38" r="18" fill="${c||'#3f8f5a'}"/><circle cx="-10" cy="-30" r="12" fill="${c||'#3f8f5a'}"/><circle cx="10" cy="-30" r="12" fill="${c||'#3f8f5a'}"/><circle cx="-5" cy="-44" r="8" fill="#fff" opacity=".12"/></g>`;
const aMoon=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff6d6" class="ag"/><circle cx="${x+r*.45}" cy="${y-r*.2}" r="${r*.9}" fill="url(#aBg)"/>`;
const aSun=(x,y,r)=>`<g class="arot" style="transform-origin:${x}px ${y}px">${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return `<path d="M${(x+Math.cos(a)*r*1.3).toFixed(1)} ${(y+Math.sin(a)*r*1.3).toFixed(1)}L${(x+Math.cos(a)*r*1.65).toFixed(1)} ${(y+Math.sin(a)*r*1.65).toFixed(1)}" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>`}).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd166"/>`;
const aDove=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})" class="afl"><path d="M0 0C10 -4 18 -4 24 2C18 4 12 8 4 8C-4 8 -10 4 -14 0C-8 0 -4 -2 0 0z" fill="#fff"/><path class="awg" d="M2 -2C-2 -16 6 -24 16 -26C12 -18 12 -8 8 -2z" fill="#eef2f7"/><circle cx="20" cy="0" r="1.2" fill="#333"/><path d="M24 2l5 1-5 1" fill="#f2b33d"/><path d="M26 4q6 4 4 10" stroke="#5aa864" stroke-width="2" fill="none"/></g>`;
const aMissile=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-14 -2.4H8L14 0L8 2.4H-14z" fill="#9aa3b2"/><path d="M-14 0h-10" stroke="#ff9f43" stroke-width="3" stroke-linecap="round" class="atw"/></g>`;
const aPerson=(x,y,o)=>aPer(x,y,o);
/* ---- the scenes ---- */
const SC={
 meet:o=>{const A=o.a||{},B=o.b||{};return aSky()+aFloor(170)+(o.place?aT(o.deal?40:180,188,o.place,{fs:10,op:.6,fw:600,ls:'.12em',a:o.deal?'start':'middle'}):'')+
  aFlag(A.f||o.fa,60,40,46,132)+aFlag(B.f||o.fb,252,40,46,132)+`<rect x="130" y="118" width="100" height="10" rx="3" fill="#6b4a2e" opacity="${o.table?1:0}"/>`+
  aPer(150,170,{...A,p:'shakeR',n:A.n,s:1.12})+aPer(210,170,{...B,p:'shakeL',n:B.n,s:1.12})+`<circle cx="180" cy="${170-55*1.12}" r="7" fill="var(--ac)" opacity=".25" class="ag"/>`+(o.deal?aPill(180,186,o.deal,{}):aTag(o.tag))},
 summit:o=>{const F=o.flags||[],n=F.length,sp=300/Math.max(1,n);return aSky()+aFloor(150)+`<ellipse cx="180" cy="152" rx="130" ry="26" fill="#7a5537"/><ellipse cx="180" cy="148" rx="122" ry="20" fill="#946844"/>`+
  F.map((f,i)=>{const x=30+sp*(i+.5),y=58+(i%2)*10;const empty=o.empty===f;return `<g opacity="${empty?.35:1}">${aFlag(f,x-14,y,28,60)}</g>`+(empty?`<g transform="translate(${x} 128)"><rect x="-12" y="-22" width="24" height="26" rx="5" fill="none" stroke="var(--fg)" stroke-opacity=".6" stroke-dasharray="3 3"/>${aT(0,-28,'empty seat',{fs:8.5,op:.8})}</g>`:`<circle cx="${x}" cy="124" r="7" fill="${AK.skin[(i*3)%5]}"/><path d="M${x-10} 144Q${x} 128 ${x+10} 144z" fill="${[AK.suit.navy,AK.suit.char,AK.suit.blue][i%3]}"/>`)}).join('')+aTag(o.tag)},
 vote:o=>{const a=o.a||0,b=o.b||0,t=o.total||a+b,rows=[[48,10],[62,14],[76,18],[90,22]],cap=rows.reduce((s,r)=>s+r[1],0);let k=0,dots='';const na=Math.round(a/t*cap),nb=Math.round(b/t*cap);
  rows.forEach(([r,m])=>{for(let i=0;i<m;i++){const ang=Math.PI*(1-(i+.5)/m),x=180+Math.cos(ang)*r*1.35,y=150-Math.sin(ang)*r*1.15;const c=k<na?'var(--ac)':k>=cap-nb?'#7f8aa3':'#ffffff';dots+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.4" fill="${c}" fill-opacity="${k<na||k>=cap-nb?1:.18}"/>`;k++}});
  return aSky()+aFloor(152)+(o.flag?aFlag(o.flag,20,20,40,0):'')+dots+`<rect x="168" y="132" width="24" height="20" rx="3" fill="#6b4a2e"/>`+aPer(180,140,{s:.42,su:AK.suit.char,hs:'bald',hr:'#8b8b8b',sk:1})+aT(70,180,`${o.la||'For'} ${a}`,{fs:12,fw:800,f:'var(--ac)'})+aT(290,180,`${o.lb||'Against'} ${b}`,{fs:12,fw:800,f:'#aab3c5'})+aTag(o.tag)},
 capitol:o=>aSky({gx:180,gy:120,gr:120})+aFloor(160)+aBuild('capitol',180,160,1.25)+(o.flag?aFlag(o.flag,300,40,40,110):'')+(o.cal?`<g transform="translate(56 70)" class="afl"><rect x="-28" y="-30" width="56" height="58" rx="8" fill="#fff"/><rect x="-28" y="-30" width="56" height="16" rx="8" fill="#d9434b"/><rect x="-28" y="-20" width="56" height="6" fill="#d9434b"/>${aT(0,-18,o.cal[0],{fs:9,f:'#fff',fw:800})}${aT(0,14,o.cal[1],{fs:22,f:'#1f2633',fw:900})}</g>`:'')+(o.split?`<path d="M180 70l-6 20 8 6-6 22" stroke="#ff6b6b" stroke-width="3" fill="none" class="adr" pathLength="1"/>`:'')+aTag(o.tag),
 strait:o=>{const ships=(o.ships||3);return `<rect width="360" height="200" fill="#123a5c"/>`+aWave(120,'#174a72')+`<path d="M0 0H360V46Q300 70 240 52Q180 34 120 56Q60 78 0 60z" fill="#c9a46b"/><path d="M0 200V150Q70 132 140 150Q220 172 280 146Q320 130 360 140V200z" fill="#b8925a"/>`+aT(60,26,o.top||'Iran',{fs:12,f:'#3b2a14',fw:800})+aT(300,186,o.bot||'Oman and the UAE',{fs:11,f:'#3b2a14',fw:800})+
  aShip(90,112,.7,{oil:1})+(ships>1?aShip(200,96,.62,{oil:1,d:'#2e86c1'}):'')+(ships>2?aShip(290,120,.66,{oil:1,d:'#16a085'}):'')+(o.war?aShip(150,140,.6,{war:1,c:'#4a5568'}):'')+
  (o.mines?[[130,92],[240,128],[60,140]].map(([x,y])=>`<g class="abob"><circle cx="${x}" cy="${y}" r="7" fill="#2b2f36"/>${[0,1,2,3].map(i=>{const a=i*Math.PI/2+.78;return `<path d="M${x+Math.cos(a)*7} ${y+Math.sin(a)*7}l${Math.cos(a)*4} ${Math.sin(a)*4}" stroke="#2b2f36" stroke-width="2"/>`}).join('')}<circle cx="${x+10}" cy="${y-12}" r="7" fill="#ffd166"/>${aT(x+10,y-8.4,'?',{fs:10,f:'#1f2633',fw:900})}</g>`).join(''):'')+
  (o.share?`<g transform="translate(300 60)">${aPill(0,0,o.share,{})}</g>`:'')+aTag(o.tag)},
 blast:o=>aSky({gx:110,gy:90,gr:110})+aFloor(165)+aSmoke(110,92)+`<g class="ag"><path d="M92 118Q100 96 110 110Q118 92 128 116Q134 104 138 122z" fill="#ff8c42"/><path d="M100 120Q106 108 112 116Q118 104 124 120z" fill="#ffd166"/></g>`+aBuild('factory',120,165,1.1)+
  `<g transform="translate(262 160)"><rect x="-34" y="-28" width="68" height="26" rx="5" fill="#f4f6f9"/><rect x="-34" y="-12" width="68" height="5" fill="#e74c3c"/><path d="M-4 -24h8v6h6v8h-6v6h-8v-6h-6v-8h6z" fill="#e74c3c" transform="translate(-14 4) scale(.7)"/><circle cx="-20" cy="0" r="6" fill="#222"/><circle cx="20" cy="0" r="6" fill="#222"/><rect x="-8" y="-34" width="16" height="6" rx="2" fill="#3fa9f5" class="atw"/></g>`+
  (o.flag?aFlag(o.flag,300,34,40,0):'')+aTag(o.tag),
 bank:o=>{const F=o.flags||[];const n=F.length||1;return aSky()+aFloor(160)+F.map((f,i)=>{const x=n==1?180:70+i*(220/(n-1||1));return aBuild('bank',x,160,n==1?1.3:.86,{l:(o.ls||[])[i]||''})+aFlag(f,x-14,n==1?40:58,28,0)+(o.dir?`<g transform="translate(${x+(n==1?70:38)} ${n==1?80:92})">${aArrow(0,o.dir=='up'?16:-16,0,o.dir=='up'?-16:16,o.dir=='up'?'#ff6b6b':'#4fd18b',3.4)}</g>`:'')}).join('')+aTag(o.tag)},
 market:o=>{const dir=o.dir||'mixed';return aSky({gx:90,gy:40})+`<rect x="0" y="156" width="360" height="44" fill="#0d1422"/>`+aChart(36,52,170,84,dir,{l:o.l||''})+
  `<g transform="translate(222 44)"><rect width="112" height="100" rx="10" fill="#0d1422" stroke="#fff" stroke-opacity=".12"/>${aCand(14,56,9,dir)}</g>`+
  (()=>{const T=(o.tick||[]).slice(0,3),sw=336/Math.max(1,T.length);return T.map((t,i)=>{const up=String(t[1]).trim()[0]!='-'&&String(t[1]).trim()[0]!='−',fs=aFs(t[0]+' '+t[1],11,sw-10);return `<text x="${(12+sw*i+sw/2).toFixed(1)}" y="183" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="'DR Inter',Inter,sans-serif" fill="var(--fg)">${ae(t[0])} <tspan fill="${up?'#4fd18b':'#ff6b6b'}">${ae(t[1])}</tspan></text>`}).join('')})()+aTag(o.tag)},
 oil:o=>aSky({gx:300,gy:60})+aFloor(160,'#4b3a2a')+aDerrick(90,160,1.2)+aBarrel(176,160,1)+aBarrel(200,160,1)+aBarrel(188,134,1)+aWave(172,'#174a72')+aShip(290,168,.62,{oil:1})+
  (()=>{const t=o.price||'',w=Math.max(56,t.length*8.4+26),L=-w/2-6;return `<g transform="translate(246 78)" class="afl lb"><path d="M${L} -18H${w/2-8}L${w/2+6} 0L${w/2-8} 18H${L}z" fill="#fff"/><circle cx="${L+9}" cy="0" r="3.5" fill="var(--bg3)"/>${aT(4,5,t,{fs:14,f:'#1f2633',fw:900})}</g>`})()+(o.dir?`<g transform="translate(320 70)">${aArrow(0,o.dir=='down'?-18:18,0,o.dir=='down'?18:-18,o.dir=='down'?'#ff6b6b':'#4fd18b',3.4)}</g>`:'')+(o.flag?aFlag(o.flag,26,26,38,0):'')+aTag(o.tag),
 factory:o=>aSky({gx:250,gy:70})+aFloor(160)+aBuild('factory',120,160,1.2,{lit:1})+aSmoke(146,74)+`<g transform="translate(272 120)"><rect x="-56" y="-60" width="112" height="78" rx="14" fill="#0d1422" stroke="#fff" stroke-opacity=".12"/>${aGauge(0,0,40,o.g??.7,o.gl||'',o.gc)}</g>`+(o.flag?aFlag(o.flag,22,24,40,0):'')+aTag(o.tag),
 flows:o=>aSky()+aFloor(166)+aBuild('tower',70,166,1)+aBuild('tower',290,166,1)+aT(70,186,o.a||'',{fs:10.5,fw:800})+aT(290,186,o.b||'',{fs:10.5,fw:800})+
  `<path d="M90 96Q180 40 270 96" fill="none" stroke="#ff6b6b" stroke-width="3" stroke-dasharray="6 6" class="adash"/><path d="M270 120Q180 170 90 120" fill="none" stroke="#4fd18b" stroke-width="5" stroke-dasharray="8 6" class="adash r"/>`+
  aT(180,60,o.ta||'',{fs:11,f:'#ff9b9b',fw:800})+aT(180,150,o.tb||'',{fs:11,f:'#7fe0a8',fw:800})+(o.flag?aFlag(o.flag,164,90,32,0):'')+aTag(o.tag),
 chip:o=>aSky({stars:1})+`<rect x="0" y="150" width="360" height="50" fill="#0d1422"/>`+[40,80,280,320].map(x=>`<g transform="translate(${x} 150)"><rect x="-16" y="-96" width="32" height="96" rx="3" fill="#202a3d"/>${Array.from({length:8},(_,i)=>`<rect x="-12" y="${-90+i*11}" width="24" height="7" rx="1.4" fill="#2c3a55"/><circle cx="8" cy="${-86.5+i*11}" r="1.4" fill="${i%3?'#4fd18b':'var(--ac)'}" class="${i%2?'atw':''}"/>`).join('')}</g>`).join('')+aChip(180,96,1.05,o.l||'AI')+(o.flag?aFlag(o.flag,162,150,36,0):'')+(o.n?aPill(180,176,o.n,{}):'')+aTag(o.tag),
 climate:o=>`<rect width="360" height="200" fill="#0f3b5e"/>`+aSun(296,46,20)+aWave(110,'#1d6fa5')+`<path d="M0 110Q90 96 180 110T360 110V200H0z" fill="url(#aWarm)" opacity=".85" class="ag"/>`+`<g transform="translate(70 100)"><rect x="-6" y="-60" width="12" height="70" rx="6" fill="#fff"/><circle cx="0" cy="14" r="11" fill="#fff"/><rect x="-3" y="-40" width="6" height="50" rx="3" fill="#e74c3c" class="agrow"/><circle cx="0" cy="14" r="8" fill="#e74c3c"/></g>`+(o.x?aPill(200,64,o.x,{}):'')+aT(220,150,o.sea||'Pacific Ocean',{fs:11,op:.7,ls:'.12em'})+aTag(o.tag),
 space:o=>aSky({stars:1,gx:60,gy:150,gr:60})+`<circle cx="40" cy="170" r="34" fill="#2e7bd6"/><path d="M22 156q12-8 22 2t20 4" stroke="#4fd18b" stroke-width="7" fill="none" stroke-linecap="round"/>`+
  `<g transform="translate(272 70) rotate(-18)"><circle cx="0" cy="0" r="18" fill="none" stroke="#d7dbe3" stroke-width="3"/><path d="M-18 0A18 18 0 0 1 18 0" fill="#d7dbe3" fill-opacity=".35"/><rect x="-7" y="10" width="14" height="12" rx="2" fill="#c9a24b"/><path d="M7 16L48 26M-7 16L-34 36M0 22V48" stroke="#aab3c5" stroke-width="1.8"/></g>`+
  [0,1,2].map(i=>`<path class="asig" style="animation-delay:${i*.6}s" d="M${240-i*0} ${86}q-60 30 -150 60" fill="none" stroke="var(--ac)" stroke-width="2" stroke-dasharray="4 8" opacity=".8"/>`).join('')+(o.x?aPill(160,40,o.x,{}):'')+aTag(o.tag),
 dig:o=>aSky({gx:300,gy:40})+`<path d="M0 150H360V200H0z" fill="#c9a46b"/><path d="M70 150L150 60L230 150z" fill="#e0c08a"/><path d="M150 60L230 150H190z" fill="#c9a46b"/>${Array.from({length:6},(_,i)=>`<path d="M${84+i*4} ${150-i*14}H${216-i*4}" stroke="#b8925a" stroke-opacity=".5"/>`).join('')}<rect x="140" y="120" width="20" height="30" fill="#5a4026"/>`+
  `<g transform="translate(270 168)"><rect x="-40" y="-26" width="80" height="26" rx="4" fill="#3b2a14"/><rect x="-30" y="-20" width="60" height="12" rx="6" fill="#d4af37" class="ag"/>${aT(0,-11,'𓂀',{fs:9,f:'#3b2a14'})}</g>`+aPer(250,150,{s:.62,hs:'helmet',su:AK.suit.olive,sk:2})+aSun(48,40,14)+aTag(o.tag),
 bond:o=>aSky()+aFloor(166)+`<g transform="translate(110 110) rotate(-6)" class="afl"><rect x="-70" y="-46" width="140" height="92" rx="6" fill="#f6f1e2"/><rect x="-62" y="-38" width="124" height="76" rx="4" fill="none" stroke="#b7a06a" stroke-width="2"/>${aT(0,-14,o.l||'US TREASURY',{fs:10,f:'#5b4a24',fw:900,ls:'.1em'})}${aT(0,10,'10-YEAR NOTE',{fs:9,f:'#5b4a24',fw:700})}<circle cx="44" cy="22" r="11" fill="#d4af37"/></g>`+
  `<g transform="translate(270 100)"><rect x="-62" y="-56" width="124" height="112" rx="12" fill="#0d1422" stroke="#fff" stroke-opacity=".12"/>${aT(0,-30,'yield',{fs:10,op:.7})}${aT(0,-6,o.from||'',{fs:15,f:'#aab3c5',fw:800})}${aArrow(0,4,0,24,'#4fd18b',3)}${aT(0,46,o.to||'',{fs:20,f:'var(--ac)',fw:900})}</g>`+aTag(o.tag),
 bubbles:o=>{const I=o.items||[],mx=Math.max(...I.map(x=>x[1]||1));return aSky()+I.map((x,i)=>{const r=10+Math.sqrt((x[1]||1)/mx)*52,cx=[96,214,300,310,244,168][i],cy=[104,92,50,120,172,172][i];return `<g class="afl" style="animation-delay:${i*.3}s"><circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="${i?'#ffffff':'var(--ac)'}" fill-opacity="${i?.12:.9}" stroke="var(--fg)" stroke-opacity=".3"/>${x[2]?aFlag(x[2],cx-11,cy-(r>30?24:20),22,0):''}${aT(cx,cy+(r>30?10:12),x[0],{fs:r>30?13:9,fw:800,f:i?'var(--fg)':'var(--bg3)'})}</g>`}).join('')+aTag(o.tag)},
 council:o=>aSky()+aFloor(160)+`<path d="M60 160A120 60 0 0 1 300 160" fill="none" stroke="#e9e4d8" stroke-width="16" stroke-opacity=".9"/>`+(o.flags||[]).map((f,i,a)=>{const ang=Math.PI*(1-(i+.5)/a.length),x=180+Math.cos(ang)*120,y=158-Math.sin(ang)*60;return aFlag(f,x-14,y-46,28,0)+`<circle cx="${x}" cy="${y-6}" r="6" fill="${AK.skin[(i*2)%5]}"/>`}).join('')+`<g transform="translate(180 128)" class="apop lb"><rect x="-38" y="-16" width="76" height="32" rx="6" fill="none" stroke="#e74c3c" stroke-width="3" transform="rotate(-8)"/>${aT(0,6,o.stamp||'VETO',{fs:16,f:'#e74c3c',fw:900})}</g>`+aFlag('un',164,34,32,0)+aTag(o.tag),
 levers:o=>aSky()+[['gov','Military'],['coin','Money'],['oil','Energy'],['people','Alliances']].map(([k,l],i)=>{const x=56+i*82;return `<g transform="translate(${x} 104)" class="afl" style="animation-delay:${i*.25}s"><circle r="30" fill="var(--ac)" fill-opacity="${.85-i*.12}"/>${aIcon(k,0,0,1.6,'var(--bg3)')}${aT(0,50,(o.ls||[])[i]||l,{fs:10.5,fw:800})}</g>`}).join('')+`<path d="M56 60H302" stroke="var(--fg)" stroke-opacity=".25" stroke-width="2"/>`+aTag(o.tag),
 peace:o=>aSky({gx:180,gy:70})+aFloor(160)+aFlag(o.fa||'eu',40,30,42,120)+aFlag(o.fb||'ua',280,30,42,120)+aDove(170,70,1.6)+(o.strikes?aMissile(250,120,-20)+aMissile(300,140,-24):'')+`<g transform="translate(180 150)" class="lb"><rect x="-44" y="-18" width="88" height="22" rx="6" fill="#fff" fill-opacity=".9"/>${aT(0,-3,o.sign||'',{fs:10,f:'#1f2633',fw:800})}</g>`+aTag(o.tag),
 /* lessons */
 board:o=>aSky()+aFloor(176,'#3a2a1e')+(o.who!==false?`<g transform="translate(-12 4) scale(.92)">${aBoard(40,32,280,130,o.draw||'')}</g>`:aBoard(40,32,280,130,o.draw||''))+(o.who!==false?aPer(318,176,{s:.7,p:'point',su:o.su||AK.suit.blue,hs:o.hs||'short',sk:o.sk??2,hr:o.hr||'#2a2320',w:o.w}):''),
 duo:o=>aSky()+aFloor(166)+aPer(110,166,{s:.95,p:o.pa||'think',su:AK.suit.blue,sk:1,hs:'short',n:o.na,w:o.wa,hr:o.wa?'#5a3825':undefined})+aPer(250,166,{s:.95,p:o.pb||'think',su:AK.suit.char,sk:3,hs:o.wb?'long':'side',n:o.nb,w:o.wb,hr:'#2a2320'})+(o.mid||'')+aBubble(70,40,o.ba?Math.max(54,o.ba.length*6.2+16):54,26,o.ba||'?',{tx:10,tl:8})+aBubble(290,40,o.bb?Math.max(54,o.bb.length*6.2+16):54,26,o.bb||'?',{tx:-8,tl:-6})+aTag(o.tag),
 mind:o=>aSky()+`<g transform="translate(120 190)"><path d="M-70 0C-70 -40 -78 -60 -66 -96C-54 -132 -14 -150 26 -140C64 -132 84 -100 80 -66C78 -50 90 -40 84 -32L74 -28C76 -14 70 -6 56 -8L40 -10V0z" fill="#e2b08a"/><path d="M-60 -96C-48 -126 -12 -140 22 -132" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/></g>`+(o.inner||'')+aTag(o.tag),
 scene:o=>aSky(o.sky||{})+(o.floor===false?'':aFloor(o.fy||166))+(o.inner||'')+aTag(o.tag),
 code:o=>aSky({stars:1})+aFloor(176,'#141a26')+aLaptop(180,170,1.15,o.inner||'')+aTag(o.tag),
 poem:o=>(SP[o.m]||SP.moon)(o)
};
/* poem moods: landscapes and quiet scenes */
const SP={
 moon:o=>aSky({stars:1,gx:270,gy:56,gr:70})+aMoon(270,56,22)+`<path d="M0 200V150Q60 120 130 146T260 136T360 150V200z" fill="#0e1424"/>`+`<g transform="translate(96 150)"><rect x="-26" y="-50" width="52" height="50" fill="#1b2236"/><rect x="-14" y="-38" width="12" height="14" fill="#ffd27a" class="ag"/><rect x="2" y="-38" width="12" height="14" fill="#ffd27a" opacity=".6"/><path d="M-32 -50L0 -72L32 -50z" fill="#141a2c"/></g>`+(o.t?aT(250,170,o.t,{fs:12,ff:"Georgia,'Noto Serif',serif",fw:600,op:.85}):''),
 weight:o=>aSky({gx:180,gy:90})+aFloor(160)+aPer(180,160,{s:1.05,su:AK.suit.char,sk:2,hs:'short',p:'stand'})+`<g transform="translate(180 ${160-104})"><path d="M-30 -6Q0 -30 30 -6" fill="none" stroke="var(--fg)" stroke-opacity=".25" stroke-width="2"/></g><g transform="translate(220 92)" class="afl"><rect x="-18" y="-14" width="36" height="28" rx="6" fill="#4b5363"/>${aT(0,5,'kg',{fs:10,f:'#cfd5e0'})}</g>`+aBubble(110,50,86,26,'I’m fine',{tx:14,tl:8,fs:11}),
 heart:o=>aSky({gx:180,gy:100})+`<g transform="translate(180 108)" class="abeat">${aHeart(0,0,4.6,'#ff6b8a')}</g>`+[[90,60],[270,60],[120,150],[250,150]].map(([x,y],i)=>`<g class="afl" style="animation-delay:${i*.4}s">${aHeart(x,y,1.2,'#ffb3c4')}</g>`).join(''),
 garden:o=>aSky({gx:300,gy:40})+aFloor(150,'#2f5a3a')+aSun(300,42,16)+[50,110,170,230,290].map((x,i)=>`<g transform="translate(${x} 150)" class="asway" style="animation-delay:${i*.3}s"><path d="M0 0V-36" stroke="#3f8f5a" stroke-width="3"/>${[0,72,144,216,288].map(a=>`<ellipse cx="${Math.cos(a*Math.PI/180)*7}" cy="${-40+Math.sin(a*Math.PI/180)*7}" rx="6" ry="4" transform="rotate(${a} ${Math.cos(a*Math.PI/180)*7} ${-40+Math.sin(a*Math.PI/180)*7})" fill="${['#ff8fb1','#ffd166','#ff9f7a','#c79bff','#7fd3ff'][i]}"/>`).join('')}<circle cx="0" cy="-40" r="4" fill="#ffd166"/></g>`).join('')+`<g class="afl">${aHeart(210,80,1.2,'#ff6b8a')}</g>`,
 mirror:o=>aSky()+aFloor(166)+`<g transform="translate(220 110)"><ellipse cx="0" cy="0" rx="44" ry="58" fill="#cfd8e6"/><ellipse cx="0" cy="0" rx="38" ry="52" fill="#9fb3cc"/><path d="M-20 -30q14-12 30 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/>${aPer(0,46,{s:.58,su:AK.suit.blue,sk:2})}</g>`+aPer(110,166,{s:1,su:AK.suit.blue,sk:2,p:'point'}),
 seasons:o=>aSky({gx:290,gy:50})+aFloor(160,'#4a3626')+aSun(290,48,14)+[[60,.5,'#9ccf8a'],[150,.8,'#5aa864'],[250,1.15,'#3f8f5a']].map(([x,s,c])=>aTree(x,160,s,c)).join('')+`<path d="M40 176H320" stroke="var(--fg)" stroke-opacity=".2" stroke-dasharray="2 6"/><g class="adrip"><path d="M318 96c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill="#7fd3ff"/></g>`,
 stars:o=>aSky({stars:1,gx:60,gy:156,gr:80})+`<circle cx="60" cy="160" r="24" fill="#ff9f43" opacity=".85" class="ag"/><path d="M0 200V160Q90 140 180 160T360 156V200z" fill="#0e1424"/>`+aPer(130,166,{s:.7,su:AK.suit.char,sk:2,p:'stand'})+[[230,40],[280,70],[320,36],[200,86]].map(([x,y],i)=>aSpark(x,y,1.2+(i%2)*.4)).join(''),
 phone:o=>aSky({stars:1})+`<path d="M60 150Q180 40 300 150" fill="none" stroke="var(--ac)" stroke-width="3" stroke-dasharray="6 8" class="adash"/>`+`<g transform="translate(60 150)"><rect x="-14" y="-26" width="28" height="48" rx="6" fill="#1f2633" stroke="#aab3c5"/><rect x="-10" y="-20" width="20" height="34" rx="2" fill="#7fd3ff" class="ag"/></g><g transform="translate(300 150)"><rect x="-14" y="-26" width="28" height="48" rx="6" fill="#1f2633" stroke="#aab3c5"/><rect x="-10" y="-20" width="20" height="34" rx="2" fill="#7fd3ff" class="ag"/></g>`+`<g transform="translate(180 66)" class="afl">${aHeart(0,0,1.6,'#ff6b8a')}</g>`+aT(60,190,o.a||'home',{fs:10,op:.75})+aT(300,190,o.b||'far away',{fs:10,op:.75}),
 sunlight:o=>`<rect width="360" height="200" fill="#2a2440"/><path d="M220 0L360 0L360 200L120 200z" fill="#ffd166" opacity=".16" class="ag"/>`+`<rect x="210" y="20" width="110" height="90" rx="4" fill="#ffe7a3" opacity=".75"/><path d="M265 20V110M210 65H320" stroke="#2a2440" stroke-width="6"/>`+aFloor(166,'#3a3050')+`<path d="M150 166L240 110H330L250 166z" fill="#ffd166" opacity=".35"/>`+aPer(110,166,{s:.9,su:'#7c5a9e',sk:2,hs:'bun',w:1,hr:'#2a2320'})+`<g transform="translate(70 150)"><path d="M-10 16h20l-3-16h-14z" fill="#b5651d"/><path d="M0 0v-22" stroke="#3f8f5a" stroke-width="3"/><ellipse cx="-6" cy="-20" rx="7" ry="4" fill="#5aa864" class="asway"/><ellipse cx="6" cy="-26" rx="7" ry="4" fill="#5aa864" class="asway"/></g>`
};
/* a group that both sits somewhere (transform) and moves (an animation class) is split in two, so the motion never replaces the placement */
function aSplit(h){const re=/<g( transform="[^"]*")((?: class="[^"]*"| style="[^"]*")+)>/g;if(!re.test(h))return h;re.lastIndex=0;let out='',i=0,m;
 while((m=re.exec(h))){if(!/class="/.test(m[2])){continue}out+=h.slice(i,m.index)+`<g${m[1]}><g${m[2]}>`;i=re.lastIndex;
  let d=1,j=i,tg=/<g[\s>]|<\/g>/g;tg.lastIndex=i;let t;while((t=tg.exec(h))){if(t[0]=='</g>'){if(--d==0){j=t.index;break}}else if(h[tg.lastIndex-1]!='/'||true){const close=h.indexOf('>',t.index);if(h[close-1]!='/')d++}}
  h=h.slice(0,j)+'</g></g>'+h.slice(j+4);re.lastIndex=i}
 return out+h.slice(i)}
/* the full scene, or a close-up crop of it for the smaller frames */
const ACC={code:1,dial:1,levers:1,council:1,bubbles:1,chip:1,bank:1,vote:1};
function ART(spec,c,crop,cap){if(!spec||!SC[spec.s])return '';const id='a'+(++AUID);
 if(crop&&crop.length<2&&ACC[spec.s])crop='c';
 const vb=crop&&crop.includes(' ')?crop:crop=='l'?'0 10 200 180':crop=='r'?'160 10 200 180':crop=='c'?'90 10 180 180':'0 0 360 200';
 const defs=`<defs><linearGradient id="aBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--bg2)"/><stop offset="1" stop-color="var(--bg3)"/></linearGradient><radialGradient id="aGl"><stop offset="0" stop-color="var(--ac)" stop-opacity=".42"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></radialGradient><linearGradient id="aSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient><linearGradient id="aAc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--ac)"/><stop offset="1" stop-color="var(--fg)" stop-opacity=".6"/></linearGradient><linearGradient id="aWarm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1d6fa5" stop-opacity="0"/><stop offset=".6" stop-color="#ff9f43"/><stop offset="1" stop-color="#e74c3c"/></linearGradient></defs>`;
 let body='';try{body=aSplit(SC[spec.s](spec))}catch(e){return ''}
 /* each picture keeps its own gradient names, so many can share one page */
 const out=(defs+body).replace(/id="(a(?:Bg|Gl|Sh|Ac|Warm|K\w+))"/g,`id="$1${id}"`).replace(/url\(#(a(?:Bg|Gl|Sh|Ac|Warm|K\w+))\)/g,`url(#$1${id})`);
 return `<svg class="art${crop&&crop.length<2?' crop':''}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${ae(cap||spec.cap||'')}">${out}</svg>`}
/* ---- more scenes ---- */
const aCal=(x,y,m,d,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><rect x="-26" y="-28" width="52" height="54" rx="8" fill="#fff"/><path d="M-26 -20a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v6h-52z" fill="#d9434b"/>${aT(0,-17,m,{fs:9,f:'#fff',fw:800})}${aT(0,15,d,{fs:d.length>3?12:20,f:'#1f2633',fw:900})}</g>`;
const aCar=(x,y,s,c,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})"><path d="M-30 -8V-18Q-28 -24 -20 -24L-12 -34H12L20 -24H28Q32 -22 32 -16V-8z" fill="${c}"/><path d="M-9 -31H-1V-24H-15zM2 -31H10L16 -24H2z" fill="#bfe3ff"/><circle cx="-18" cy="-7" r="7" fill="#222"/><circle cx="18" cy="-7" r="7" fill="#222"/><circle cx="-18" cy="-7" r="2.6" fill="#aaa"/><circle cx="18" cy="-7" r="2.6" fill="#aaa"/><path d="M30 -18h4" stroke="#ffd166" stroke-width="3"/></g>`;
const aLock=(x,y,s,open)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><path d="M-14 -6V${open?-22:-18}a14 14 0 0 1 28 0V${open?-26:-6}" fill="none" stroke="#c9ced8" stroke-width="6" stroke-linecap="round" ${open?'transform="translate(10 -6)"':''}/><rect x="-22" y="-8" width="44" height="36" rx="7" fill="#f2c230"/><circle cx="0" cy="6" r="5" fill="#6b4a12"/><rect x="-2" y="8" width="4" height="9" rx="1" fill="#6b4a12"/></g>`;
const aKey=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><circle cx="0" cy="0" r="9" fill="none" stroke="${c}" stroke-width="5"/><path d="M9 0H34M26 0V7M32 0V6" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`;
const aCoins=(x,y,n,c,l)=>{let g='';for(let i=0;i<n;i++)g+=`<ellipse cx="${x}" cy="${y-i*7}" rx="20" ry="6" fill="${c}"/><ellipse cx="${x}" cy="${y-i*7-1.6}" rx="20" ry="6" fill="${c}" stroke="#000" stroke-opacity=".2"/>`;return `<g class="agrowy" style="transform-origin:${x}px ${y}px">${g}</g>`+(l?aT(x,y+22,l,{fs:10.5,fw:800}):'')};
Object.assign(SC,{
 deal:o=>aSky({gx:180,gy:80})+aFloor(168)+aFlag(o.fa,44,36,50,132)+aFlag(o.fb,266,36,50,132)+`<g transform="translate(180 104) rotate(-3)" class="afl"><rect x="-50" y="-58" width="100" height="116" rx="6" fill="#fbf8f0"/>${[-34,-24,-14,-4].map(y=>`<path d="M-36 ${y}H36" stroke="#c9bfa8" stroke-width="3" stroke-linecap="round"/>`).join('')}${aT(0,-44,o.doc||'AGREEMENT',{fs:8.5,f:'#5b4a24',fw:900,ls:'.12em'})}<path d="M-30 24q8-12 16 0t16 0" stroke="#2f4f86" stroke-width="2.2" fill="none"/><path d="M8 24q8-12 16 0" stroke="#b23a48" stroke-width="2.2" fill="none"/><circle cx="30" cy="42" r="12" fill="#4fd18b" class="apop"/><path d="M24 42l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`+aT(70,186,o.la||'',{fs:10.5,fw:800})+aT(290,186,o.lb||'',{fs:10.5,fw:800})+(o.goal?aPill(180,182,o.goal,{}):'')+aTag(o.tag),
 /* a dial: g is where the needle points (0 to 1), or a short name like VIX, in which case v sets the needle on a min..max scale */
 dial:o=>{const lab=typeof o.g=='string'?o.g:'',n=typeof o.v=='number'?o.v:(String(o.v||'').match(/-?\d+(?:\.\d+)?/)||[])[0],vix=/vix/i.test(lab+' '+o.v),
  lo=o.min??(vix?10:0),hi=o.max??(vix?45:100),g=typeof o.g=='number'?o.g:n!=null?(+n-lo)/(hi-lo):.5;
  return aSky({gx:180,gy:150})+`<g transform="translate(180 128)"><rect x="-120" y="-92" width="240" height="140" rx="22" fill="#0d1422" stroke="#fff" stroke-opacity=".12"/>${aGauge(0,0,74,Math.max(0,Math.min(1,g)),'',o.gc)}${aT(0,34,(lab&&!String(o.v).includes(lab)?lab+' ':'')+(o.v??''),{fs:20,fw:900,mw:120})}${aT(-74,22,o.lo||'calm',{fs:9.5,op:.7})}${aT(74,22,o.hi||'panic',{fs:9.5,op:.7})}</g>`+aTag(o.tag)},
 piles:o=>{const it=o.items||[],mx=Math.max(1,...it.map(x=>+x[1]||0)),k=mx>14?14/mx:1;/* a pile is the real amount scaled to at most 14 coins, so heights stay honest and in frame */
  return aSky()+aFloor(160)+it.map((x,i,a)=>{const X=a.length==2?[110,250][i]:60+i*120,n=Math.max(1,Math.round((+x[1]||0)*k));return aCoins(X,150,n,x[2]||'#ffd166',x[0])+(x[3]?aT(X,150-n*7-14,x[3],{fs:12,fw:900,f:x[2]}):'')}).join('')+(o.flag?aFlag(o.flag,22,22,40,0):'')+aTag(o.tag)},
 road:o=>aSky({gx:180,gy:110})+`<path d="M0 150H360V200H0z" fill="#3b404c"/><path d="M0 172H360" stroke="#ffd166" stroke-width="3" stroke-dasharray="16 12"/>`+`<g class="adriveR">${aCar(80,168,1,'#e74c3c')}</g><g class="adriveL">${aCar(280,168,1,'#3fa9f5',1)}</g>`+`<g class="atw">${aT(180,128,'!',{fs:34,fw:900,f:'var(--ac)'})}</g>`+aTag(o.tag),
 lock:o=>aSky({stars:1})+aFloor(166)+aLock(180,120,1.6)+aKey(60,140,1.1,'#4fd18b')+aT(70,170,'public key: locks',{fs:10,fw:800})+aKey(260,140,1.1,'#ff9f43')+aT(286,170,'private key: opens',{fs:10,fw:800})+aTag(o.tag),
 ship:o=>`<rect width="360" height="200" fill="url(#aBg)"/>`+aSun(300,40,14)+aWave(140,'#1d4f7a')+`<g transform="translate(180 132) scale(2)" class="abob"><path d="M-46 0L-38 14H38L48 0z" fill="#7a5537"/>${[-36,-24,-12,0,12,24,36].map((x,i)=>`<rect x="${x-5}" y="0" width="11" height="10" fill="${i%3==1?'#d9a066':'#8b6240'}" stroke="#5a3d25" stroke-width=".6"/>`).join('')}<path d="M0 0V-56" stroke="#5a3d25" stroke-width="3"/><path d="M2 -54Q30 -36 2 -12z" fill="#f4efe2"/><path d="M-2 -50Q-26 -34 -2 -14z" fill="#efe6d1"/></g>`+aT(180,190,o.l||'',{fs:10.5,fw:800})+aTag(o.tag)
});
/* extra options on existing scenes */
const _sum=SC.summit;SC.summit=o=>_sum(o)+(o.video?(()=>{const F=o.flags,i=F.indexOf(o.video),sp=300/F.length,x=30+sp*(i+.5);return `<g transform="translate(${x} 118)"><rect x="-15" y="-16" width="30" height="22" rx="3" fill="#1f2633" stroke="#aab3c5"/><rect x="-12" y="-13" width="24" height="16" fill="#7fd3ff" class="ag"/><path d="M-4 6v5h8v-5" fill="#aab3c5"/>${aT(0,-24,'by video',{fs:8.5,op:.85})}</g>`})():'');
const _cap=SC.capitol;SC.capitol=o=>o.bld=='parl'?aSky({gx:180,gy:120,gr:120})+aFloor(160)+aBuild('parl',180,160,1.4)+(o.flag?aFlag(o.flag,290,40,40,110):'')+(o.split?`<path class="adr" pathLength="1" d="M182 46l-8 22 10 8-8 26 8 14" stroke="#ff6b6b" stroke-width="3.4" fill="none"/>`:'')+(o.coin?`<g transform="translate(60 110)" class="afl"><circle r="24" fill="#ffd166"/>${aT(0,6,o.coin,{fs:13,f:'#5b4a12',fw:900})}</g>`:'')+aTag(o.tag):_cap(o);
const _chip=SC.chip;SC.chip=o=>_chip(o)+(o.cal?o.cal.map((c,i)=>aCal(i?318:42,70,c[0],c[1],.9)).join(''):'');
/* chalk sketches for lessons, drawn on the board (40..320 x 32..162) */
const CH={
 cross:()=>aChalk('M80 48V146H290')+aChalk('M100 62L270 136',{c:'#ffb3c4'})+aChalk('M100 136L270 62',{c:'#9fe3c0'})+`<circle cx="185" cy="99" r="6" fill="#ffd166" class="ag"/>`+aCT(276,58,'S',14,'#9fe3c0')+aCT(276,146,'D',14,'#ffb3c4')+aCT(70,56,'₹',13)+aCT(292,160,'qty',11),
 elastic:()=>aChalk('M70 48V146H290')+aChalk('M120 54Q126 100 134 140',{c:'#ffb3c4'})+aChalk('M150 80Q210 92 286 100',{c:'#9fe3c0'})+aCT(146,64,'needs',12,'#ffb3c4','start')+aCT(232,82,'wants',12,'#9fe3c0'),
 fork:()=>aChalk('M180 150V112L120 60M180 112L240 60')+aCT(110,52,'this',13)+aCT(252,52,'that',13)+aChalk('M228 46l24 24M252 46l-24 24',{c:'#ffb3c4'})+aCT(180,160,'the cost = what you give up',11),
 matrix:(f)=>aChalk('M110 50H290V150H110zM200 50V150M110 100H290')+aCT(155,44,'quiet',10)+aCT(245,44,'talk',10)+aCT(92,80,'quiet',10)+aCT(92,130,'talk',10)+(f||['🙂🙂','😣😀','😀😣','😐😐']).map((t,i)=>aT(155+(i%2)*90,82+Math.floor(i/2)*50,t,{fs:18})).join(''),
 nash:()=>aChalk('M110 50H290V150H110zM200 50V150M110 100H290')+aChalk('M150 75L235 120M245 75L245 112M150 125L232 125',{c:'#9fe3c0'})+aSpark(245,125,2.2),
 tit:()=>['C C D C C','C C C D C'].map((r,i)=>aCT(70,78+i*44,i?'Me:':'You:',13,'#f3efe2','start')+r.split(' ').map((x,k)=>`<circle cx="${140+k*34}" cy="${73+i*44}" r="13" fill="none" stroke="${x=='C'?'#9fe3c0':'#ffb3c4'}" stroke-width="2.4"/>`+aCT(140+k*34,78+i*44,x,12,x=='C'?'#9fe3c0':'#ffb3c4')).join('')).join('')+aChalk('M140 90L174 112M174 90L208 112M208 90L242 112',{c:'#ffd166',w:1.4}),
 loss:()=>aChalk('M70 98H290M180 46V152')+aChalk('M180 98Q220 70 286 58',{c:'#9fe3c0'})+aChalk('M180 98Q160 130 104 150',{c:'#ffb3c4'})+aCT(270,76,'gain',12,'#9fe3c0')+aCT(98,136,'loss',12,'#ffb3c4')+aCT(240,140,'loss hurts ~2x',11),
 anchor:()=>aChalk('M180 54V140M160 66H200M130 112Q180 168 230 112M126 104l4 10 10-2M234 104l-4 10-10-2')+`<circle cx="180" cy="48" r="8" fill="none" stroke="#f3efe2" stroke-width="2.2"/>`+aCT(80,70,'first',12)+aCT(80,90,'number',12)+aCT(280,80,'sticks',13,'#ffd166'),
 spaced:()=>aChalk('M70 48V146H290')+aChalk('M72 52Q90 120 120 132M120 60Q150 110 180 118M180 62Q220 96 250 104M250 64Q270 80 288 84',{c:'#9fe3c0'})+[120,180,250].map(x=>`<circle cx="${x}" cy="60" r="4" fill="#ffd166"/>`).join('')+aCT(180,160,'review just before you forget',11),
 peak:()=>aChalk('M70 140H290')+aChalk('M76 120L110 110L140 60L170 112L210 104L250 116L282 82',{c:'#9fe3c0'})+`<circle cx="140" cy="60" r="6" fill="#ffd166" class="ag"/><circle cx="282" cy="82" r="6" fill="#ffd166" class="ag"/>`+aCT(140,48,'peak',12,'#ffd166')+aCT(282,70,'end',12,'#ffd166'),
 six:()=>['give back','commit','others do','experts','liking','scarce'].map((t,i)=>{const x=95+(i%3)*85,y=74+Math.floor(i/3)*52;return `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="${['#9fe3c0','#ffd166','#ffb3c4','#9fd0ff','#c79bff','#ff9f7a'][i]}" stroke-width="2.4"/>`+aCT(x,y+4,t,10)}).join(''),
 frame:()=>`<g transform="translate(120 98)"><rect x="-56" y="-34" width="112" height="68" rx="10" fill="#9fe3c0" fill-opacity=".14" stroke="#9fe3c0" stroke-width="2"/>${aCT(0,4,'90% fat-free',13,'#9fe3c0')}</g><g transform="translate(250 98)"><rect x="-56" y="-34" width="112" height="68" rx="10" fill="#ffb3c4" fill-opacity=".14" stroke="#ffb3c4" stroke-width="2"/>${aCT(0,4,'10% fat',13,'#ffb3c4')}</g>`+aCT(185,152,'same facts',12),
 trolley:()=>aChalk('M50 130H160L290 70M160 130H300')+`<rect x="70" y="112" width="34" height="16" rx="3" fill="none" stroke="#ffd166" stroke-width="2.4"/><circle cx="78" cy="130" r="3" fill="#ffd166"/><circle cx="96" cy="130" r="3" fill="#ffd166"/>`+aChalk('M160 132L170 150M166 152h8')+aCT(180,160,'lever',10,'#f3efe2','start')+[0,1,2,3,4].map(i=>`<circle cx="${250+i*9}" cy="122" r="3.4" fill="#f3efe2"/>`).join('')+`<circle cx="270" cy="70" r="3.4" fill="#f3efe2"/>`,
 veil:()=>`<path d="M90 46Q180 30 270 46V152Q180 140 90 152z" fill="#f3efe2" fill-opacity=".1" stroke="#f3efe2" stroke-width="2"/>`+[0,1,2,3,4,5].map(i=>`<path d="M${110+i*30} 50V148" stroke="#f3efe2" stroke-opacity=".25"/>`).join('')+aCT(180,90,'rich? poor?',14,'#ffd166')+aCT(180,118,'who will you be?',12),
 mean:()=>aChalk('M60 110H300')+[[70,'too little'],[180,'just right'],[290,'too much']].map(([x,t],i)=>`<circle cx="${x}" cy="110" r="${i==1?9:5}" fill="${i==1?'#9fe3c0':'#ffb3c4'}"/>`+aCT(x,140,t,11,i==1?'#9fe3c0':'#ffb3c4')).join('')+aCT(180,72,'courage',15,'#ffd166'),
 luck:()=>aChalk('M60 80H300M60 130H300',{w:1.4})+`<g>${aCar(120,80,.8,'#e74c3c')}</g><g>${aCar(120,130,.8,'#e74c3c')}</g>`+aCT(250,74,'all clear',12,'#9fe3c0')+aCT(250,124,'a crash',12,'#ffb3c4'),
 bayes:()=>Array.from({length:60},(_,i)=>`<circle cx="${84+(i%15)*14}" cy="${56+Math.floor(i/15)*18}" r="4.4" fill="${i==7?'#ff6b6b':i%13==4?'#ffd166':'#f3efe2'}" fill-opacity="${i==7||i%13==4?1:.45}"/>`).join('')+aCT(180,148,'few positives are truly sick',11),
 dbl:()=>aChalk('M70 48V146H290')+aChalk('M72 144L286 100',{c:'#9fd0ff'})+aChalk('M72 144Q220 140 270 52',{c:'#ffd166'})+aCT(286,92,'+2',13,'#9fd0ff')+aCT(256,52,'×2',14,'#ffd166'),
 sine:()=>`<circle cx="110" cy="98" r="40" fill="none" stroke="#f3efe2" stroke-width="2"/><g class="arot" style="transform-origin:110px 98px"><path d="M110 98L150 98" stroke="#ffd166" stroke-width="2"/><circle cx="150" cy="98" r="5" fill="#ffd166"/></g>`+aChalk('M160 98Q180 58 200 98T240 98T280 98T300 98',{c:'#9fe3c0'}),
 ev:()=>aChalk('M80 98L150 66M80 98L150 130')+`<circle cx="70" cy="98" r="10" fill="#ffd166"/>`+aCT(158,70,'50% → win',12,'#9fe3c0','start')+aCT(158,134,'50% → lose',12,'#ffb3c4','start')+aCT(250,104,'= average',13,'#ffd166'),
 grad:()=>aChalk('M60 60Q140 160 200 140T300 70')+`<circle cx="110" cy="104" r="9" fill="#ffd166" class="aroll"/>`+aChalk('M124 112l20 12',{c:'#ffd166'})+aCT(200,160,'lowest error',11,'#9fe3c0'),
 over:()=>[[80,120],[105,100],[130,112],[155,84],[180,96],[205,70],[230,80],[255,60],[280,72]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#f3efe2"/>`).join('')+aChalk('M76 126L104 96L130 116L154 80L182 100L204 66L232 84L256 56L284 76',{c:'#ffb3c4'})+aChalk('M76 122L284 62',{c:'#9fe3c0'})+aCT(100,56,'memorised',11,'#ffb3c4')+aCT(250,146,'learned',11,'#9fe3c0'),
 tvt:()=>`<rect x="70" y="80" width="150" height="34" rx="6" fill="#9fe3c0" fill-opacity=".35"/><rect x="222" y="80" width="34" height="34" rx="6" fill="#ffd166" fill-opacity=".45"/><rect x="258" y="80" width="34" height="34" rx="6" fill="#ffb3c4" fill-opacity=".45"/>`+aCT(145,102,'train',13)+aCT(239,136,'check',10)+aCT(275,136,'test',10)+aCT(180,62,'never peek at the test',11,'#ffd166'),
 pr:()=>`<circle cx="180" cy="98" r="54" fill="none" stroke="#f3efe2" stroke-width="2" stroke-dasharray="5 5"/>`+[[160,80,1],[190,90,1],[175,110,1],[205,112,0],[150,104,1],[110,70,1],[250,130,1],[90,130,0],[270,60,0]].map(([x,y,s])=>s?`<circle cx="${x}" cy="${y}" r="5" fill="#9fe3c0"/>`:`<path d="M${x-5} ${y-5}l10 10M${x+5} ${y-5}l-10 10" stroke="#ffb3c4" stroke-width="2.4"/>`).join('')+aCT(180,160,'caught vs missed',11),
 knn:()=>[[90,70],[110,92],[84,108],[120,62]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#9fe3c0"/>`).join('')+[[250,120],[270,96],[236,140],[284,130]].map(([x,y])=>`<rect x="${x-5}" y="${y-5}" width="10" height="10" fill="#ffb3c4"/>`).join('')+`<circle cx="140" cy="94" r="40" fill="none" stroke="#ffd166" stroke-dasharray="4 4" stroke-width="2"/><circle cx="140" cy="94" r="7" fill="#ffd166" class="ag"/>`+aCT(140,98,'?',10,'#1f3b33'),
 stoic:()=>`<circle cx="180" cy="98" r="58" fill="none" stroke="#f3efe2" stroke-width="2"/><circle cx="180" cy="98" r="26" fill="#9fe3c0" fill-opacity=".25" stroke="#9fe3c0" stroke-width="2"/>`+aCT(180,102,'you',12,'#9fe3c0')+aCT(180,58,'weather, others, luck',10,'#ffb3c4')+aCT(180,148,'effort, choices',10,'#9fe3c0'),
 socrat:()=>['Why?','Why?','Why?'].map((t,i)=>aCT(90+i*90,70+i*22,t,16,'#ffd166')).join('')+aChalk('M110 74Q140 70 166 88M200 96Q230 92 256 110',{c:'#f3efe2',w:1.6})+aCT(180,150,'until the answer holds',12,'#9fe3c0'),
 exist:()=>[0,1,2,3,4,5].map(i=>`<ellipse cx="${80+i*40}" cy="${140-i*14}" rx="7" ry="4" fill="#f3efe2" transform="rotate(-20 ${80+i*40} ${140-i*14})"/>`).join('')+aCT(260,58,'you make',13,'#ffd166')+aCT(260,76,'the path',13,'#ffd166'),
 occam:()=>aCT(110,62,'A: 1 guess',13,'#9fe3c0')+aCT(240,62,'B: 5 guesses',13,'#ffb3c4')+aChalk('M240 74V120M240 120L210 140M240 120L270 140M240 100L214 110M240 100L266 110',{c:'#ffb3c4',w:1.6})+aChalk('M110 74V140',{c:'#9fe3c0'})+`<circle cx="110" cy="146" r="7" fill="#9fe3c0"/>`
};
const CODE={
 bin:()=>['1','0','1','1'].map((d,i)=>`<rect x="${-50+i*26}" y="-70" width="22" height="30" rx="4" fill="${d=='1'?'var(--ac)':'#2a3450'}"/>`+aT(-39+i*26,-49,d,{fs:15,fw:800,f:d=='1'?'#0c1220':'#8a94a6',ff:'monospace'})+aT(-39+i*26,-28,[8,4,2,1][i],{fs:9,op:.6,ff:'monospace'})).join('')+aT(0,-14,'8 + 2 + 1 = 11',{fs:11,fw:800,f:'#9fe3c0',ff:'monospace'}),
 bigo:()=>`<path d="M-54 -18H54M-54 -18V-80" stroke="#556" />`+`<path class="adr" pathLength="1" d="M-54 -18L50 -40" stroke="#9fe3c0" stroke-width="2" fill="none"/><path class="adr" pathLength="1" d="M-54 -18Q20 -20 40 -80" stroke="#ff6b6b" stroke-width="2" fill="none"/><path class="adr" pathLength="1" d="M-54 -18Q-40 -30 54 -32" stroke="#ffd166" stroke-width="2" fill="none"/>`+aT(40,-68,'n²',{fs:10,f:'#ff6b6b',ff:'monospace'})+aT(56,-44,'n',{fs:10,f:'#9fe3c0',ff:'monospace'}),
 hash:()=>aT(-40,-56,'"mango"',{fs:10,f:'#ffd166',ff:'monospace'})+`<path d="M-14 -60H6" stroke="#ffd166" stroke-width="2"/>`+[0,1,2,3,4].map(i=>`<rect x="14" y="${-80+i*13}" width="40" height="11" rx="2" fill="${i==2?'var(--ac)':'#2a3450'}"/>`).join('')+`<path d="M6 -60L14 -54" stroke="#ffd166" stroke-width="2"/>`+aT(0,-14,'one jump',{fs:9,op:.7}),
 rec:()=>[0,1,2,3].map(i=>`<rect x="${-56+i*12}" y="${-80+i*9}" width="${112-i*24}" height="${60-i*18}" rx="4" fill="none" stroke="${['#9fd0ff','#9fe3c0','#ffd166','#ffb3c4'][i]}" stroke-width="1.6"/>`).join('')+aT(0,-34,'f(n−1)',{fs:9,f:'#ffb3c4',ff:'monospace'}),
 nn:()=>{const L=[[-48,[-66,-48,-30]],[0,[-74,-58,-42,-26]],[48,[-58,-40]]];let s='';L.slice(0,-1).forEach(([x,ys],li)=>ys.forEach(y=>L[li+1][1].forEach(y2=>s+=`<path d="M${x} ${y}L${L[li+1][0]} ${y2}" stroke="#9fd0ff" stroke-opacity=".4"/>`)));L.forEach(([x,ys])=>ys.forEach(y=>s+=`<circle cx="${x}" cy="${y}" r="6" fill="var(--ac)" class="ag"/>`));return s},
 attn:()=>['the','cat','sat','on','it'].map((w,i)=>aT(-48+i*24,-24,w,{fs:9.5,f:i==4?'#ffd166':'#cfd5e0',ff:'monospace'})).join('')+[0,1,2,3].map(i=>`<path d="M${48} -34Q${(48+(-48+i*24))/2} ${-70+i*6} ${-48+i*24} -34" fill="none" stroke="#ffd166" stroke-opacity="${[.3,.95,.4,.2][i]}" stroke-width="${[1,3,1.4,1][i]}"/>`).join(''),
 next:()=>aT(-52,-56,'The cat sat on the',{fs:9.5,a:'start',f:'#cfd5e0',ff:'monospace'})+[['mat','62%'],['sofa','21%'],['roof','9%']].map((x,i)=>`<rect x="-52" y="${-44+i*12}" width="${[62,21,9][i]*1.3}" height="9" rx="2" fill="var(--ac)" fill-opacity="${1-i*.3}"/>`+aT(36,-37+i*12,x[0],{fs:8.5,a:'start',f:'#cfd5e0',ff:'monospace'})).join(''),
 tok:()=>['un','believ','able'].map((t,i)=>`<rect x="${-56+[0,30,82][i]}" y="-62" width="${[26,48,34][i]}" height="22" rx="4" fill="${['#9fd0ff','#ffd166','#9fe3c0'][i]}"/>`+aT(-56+[13,54,99][i],-47,t,{fs:10,fw:800,f:'#0c1220',ff:'monospace'})).join('')+aT(0,-22,'3 tokens, 1 word',{fs:9,op:.75})
};

/* a chalkboard with a drawn icon and short handwritten lines: any lesson can have its own */
SC.chalk=o=>{const L=(o.lines||[]).slice(0,3),ic=o.i&&typeof IIC!=='undefined'&&IIC[o.i]?`<g transform="translate(70 62) scale(3)" fill="none" stroke="#ffd166" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" class="afl">${IIC[o.i]}</g>`:'';
 return SC.board({...o,draw:ic+L.map((t,k)=>aCT(ic?226:180,(L.length==1?102:L.length==2?86:72)+k*30,t,k?13:16,k?'#f3efe2':'#9fe3c0',0,ic?176:250)).join('')+aChalk(`M${ic?160:90} ${L.length==1?114:150}H${ic?300:270}`,{c:'#f3efe2',w:1.2})})};
const _bd=SC.board;SC.board=o=>_bd(o.sk&&CH[o.sk]?{...o,draw:CH[o.sk]()}:o);
const LS=(d,o)=>({s:'board',draw:CH[d](),...(o||{})}),LC=(d,o)=>({s:'code',inner:CODE[d](),...(o||{})});
const MAN={sk:1,hs:'short',su:AK.suit.blue};
/* who is who: respectful, simple likenesses with name tags */
const PPL={
 Modi:{n:'Modi',f:'in',sk:2,hs:'bald',hr:'#e9e9e9',bd:'#ececec',su:'#e9dfc8',ku:1,ve:'#8b6b3e'},
 Trump:{n:'Trump',f:'us',sk:0,hs:'swept',hr:'#e8c27a',su:AK.suit.navy,ti:'#c8102e'},
 Carney:{n:'Carney',f:'ca',sk:0,hs:'side',hr:'#9a9a9a',su:AK.suit.char,ti:'#2f4f86'},
 Eisenkot:{n:'Eisenkot',f:'il',sk:0,hs:'bald',hr:'#8b8b8b',su:AK.suit.navy,ti:'#2f4f86'}
};
const ARTD={
 /* news */
 "Eisenkot replaces Netanyahu as Israel’s prime minister":{s:'vote',a:58,b:50,total:120,la:'For',lb:'Against',flag:'il',tag:'Knesset vote: 58 to 50',cap:'The Knesset votes in a new prime minister'},
 "The Fed raised rates again and expects two more hikes in 2027":{s:'bank',flags:['us'],ls:['FEDERAL RESERVE'],dir:'up',tag:'Up a quarter point',cap:'The Federal Reserve raises rates'},
 "India and Canada finish talks on a trade deal":{s:'deal',fa:'in',fb:'ca',la:'India',lb:'Canada',doc:'TRADE DEAL',goal:'CAD 70B goal by 2030',cap:'India and Canada conclude trade talks'},
 "US House votes again to end the war with Iran":{s:'vote',a:214,b:208,total:422,la:'Yes',lb:'No',flag:'us',tag:'House vote: 214 to 208',cap:'The US House votes on Iran'},
 "Congress avoids a US shutdown until March 19":{s:'capitol',cal:['MAR','19'],flag:'us',tag:'Funded until March 19',cap:'The US Capitol, funded to March 19'},
 "Broadcom’s AI chip sales more than tripled":{s:'chip',l:'AI',n:'AI chip sales +245%',cap:'An AI chip in a data centre'},
 "Archaeologists find a pharaoh’s real burial chamber":{s:'dig',tag:'Abusir, Egypt',cap:'A pyramid dig at Abusir'},
 "G20 leaders meet at Trump’s Doral resort, with gaps at the table":{s:'summit',flags:['us','cn','in','jp','eu','gb','ru','br','za'],empty:'za',video:'ru',tag:'G20 · Doral, Miami',cap:'G20 leaders around the table, one seat empty, one on video'},
 "Iran says five tankers hit mines in Hormuz; the US says none were hit":{s:'strait',mines:1,war:1,tag:'Iran says 5 hit, the US says 0',cap:'Tankers in the Strait of Hormuz, with disputed mines'},
 "Blasts at a Serbian explosives plant kill 13 and injure nearly 1,800":{s:'blast',flag:'rs',tag:'Barič, Serbia',cap:'Smoke over a damaged plant, an ambulance arrives'},
 "Modi meets Trump in Miami as the India–US trade deal nears the line":{s:'meet',a:PPL.Modi,b:PPL.Trump,place:'MIAMI',deal:'$500B trade goal',cap:'Modi and Trump shake hands in Miami'},
 "Climate change made this El Niño about six times as likely, a study finds":{s:'climate',x:'~6x as likely',cap:'A warming Pacific Ocean'},
 "EU backs holiday truces in Ukraine as Russian strikes go on":{s:'peace',fa:'eu',fb:'ua',strikes:1,sign:'Holiday truces',cap:'A dove between the EU and Ukraine, while strikes go on'},
 "South Africa is left out of the G20 summit after a rift with the US":{s:'summit',flags:['us','gb','in','za','cn','jp'],empty:'za',tag:'No South African at the table',cap:'An empty South African seat at the G20'},
 "Huawei says it shipped over a million Ascend AI chips this year":{s:'chip',l:'Ascend',flag:'cn',n:'1M+ shipped in 2026',cap:'Huawei’s Ascend AI chips'},
 "Belgium’s government falls over a budget it could not agree":{s:'capitol',bld:'parl',flag:'be',split:1,coin:'€10B',tag:'Coalition split on the budget',cap:'Belgium’s parliament, split over the budget'},
 "Voyager 1 is sending data again after 24 days of silence":{s:'space',x:'Back after 24 days',cap:'Voyager 1 signals Earth again'},
 /* markets */
 "Where markets closed on Friday":{s:'market',dir:'mixed',tick:[['S&P 500','+0.28%'],['Dow','-0.31%'],['Nasdaq','+1.09%'],['Sensex','+0.91%'],['Brent','-6.0%']],cap:'A trading screen with Friday’s closes'},
 "US stocks fell about 3% for the week":{s:'market',dir:'down',tick:[['Dow','-3.48%'],['S&P 500','-3.16%'],['Nasdaq','-2.48%']],l:'US stocks, week',cap:'US stock charts falling over the week'},
 "Oil had its biggest drop in months":{s:'oil',price:'$84.77',dir:'down',cap:'Oil barrels and a falling price'},
 "Friday’s biggest movers in US stocks":{s:'market',dir:'mixed',tick:[['United','+10.81%'],['Broadcom','+8.72%'],['GameStop','-17.56%'],['Dell','-8.85%']],cap:'The day’s biggest gainers and losers'},
 "Sensex jumped 765 points as oil got cheaper":{s:'market',dir:'up',tick:[['Sensex','+0.91%'],['Nifty 50','+0.79%']],l:'Sensex',cap:'Indian stocks rising'},
 "Wall Street’s fear gauge eased on Friday":{s:'dial',g:23.25/50,v:'VIX 23.25',gc:'#ffd166',tag:'Down 11% on Friday',cap:'The fear gauge pointer easing'},
 "Where markets stand before a week of three central bank decisions":{s:'market',dir:'mixed',tick:[['S&P 500','+0.28%'],['Dow','-0.31%'],['Nasdaq','+1.09%'],['Sensex','+0.91%']],cap:'A trading screen before a busy week'},
 "Japan’s big factories are the most upbeat since 1991, and the Nikkei jumped 2%":{s:'factory',flag:'jp',g:.77,gl:'mood +27',gc:'#4fd18b',tag:'Most upbeat since 1991',cap:'A Japanese factory with a rising mood gauge'},
 "Oil steadies near $85 after Friday’s 6% plunge":{s:'oil',price:'~$85',cap:'Oil barrels with a steady price tag'},
 "The US 10-year yield fell to 4.88%, from 5.08% a week before":{s:'bond',from:'5.08%',to:'4.88%',cap:'A US Treasury note and its falling yield'},
 "Three central banks decide this week, with Japan expected to hike":{s:'bank',flags:['gb','eu','jp'],ls:['BoE','ECB','BoJ'],tag:'Decisions Thu and Fri',cap:'Three central banks side by side'},
 "Foreign funds kept selling Indian stocks; local funds bought 14 times as much":{s:'piles',flag:'in',items:[['Foreign funds',1,'#ff6b6b','−₹1,593 cr'],['Local funds',12,'#4fd18b','+₹22,786 cr']],cap:'A small red pile for foreign selling, a tall green pile for local buying'},
 "Oracle reports tonight and Micron on Thursday, two tests for AI spending":{s:'chip',l:'AI',cal:[['MON','Oracle'],['THU','Micron']],cap:'Server racks with two results dates'},
 /* world */
 "The four levers of power, as seen in today’s news":{s:'levers',ls:['Trade','Energy','Tech','Money'],cap:'Four levers of power'},
 "The US economy is about 1.5 times China’s":{s:'bubbles',fromv:1,items:[['US',32.6,'us'],['China',21.5,'cn'],['Germany',5.5,'de'],['Japan',4.3,'jp'],['UK',4.3,'gb'],['India',4.1,'in']],cap:'Economies drawn as bubbles by size'},
 "The US now pumps more crude than anyone":{s:'oil',flag:'us',price:'13.6M b/d',dir:'up',cap:'A US oil derrick, record output'},
 "Five countries can veto the UN’s biggest decisions":{s:'council',flags:['us','cn','ru','gb','fr'],stamp:'VETO',cap:'The five permanent members of the Security Council'},
 "A fifth of the world’s oil use passes through one narrow strait":{s:'strait',share:'~20% of world oil',cap:'Tankers through the Strait of Hormuz'},
 /* lessons */
 "A price is where two lines cross":LS('cross',{cap:'Supply and demand lines crossing'}),
 "Elasticity: who can say no to a price rise":LS('elastic',{cap:'A steep line for needs, a flat one for wants'}),
 "Everything costs what you give up":LS('fork',{cap:'A fork in the road'}),
 "Trade pays even when one side is better at everything":{s:'duo',pa:'hold',pb:'hold',ba:'I bake',bb:'I fix',mid:aArrow(150,110,210,110,'var(--ac)',3)+aArrow(210,126,150,126,'var(--ac)',3),cap:'Two people swap what they each do best'},
 "The prisoner’s dilemma":LS('matrix',{cap:'A two-by-two table of choices'}),
 "Nash equilibrium: nobody wants to move alone":LS('nash',{cap:'Arrows settle in one box'}),
 "Tit for tat wins repeated games":LS('tit',{cap:'Copying the other player’s last move'}),
 "Brinkmanship: winning by looking willing to crash":{s:'road',tag:'Who swerves first?',cap:'Two cars heading at each other'},
 "Losses hurt about twice as much as gains":LS('loss',{cap:'A curve steeper for losses'}),
 "Anchoring: the first number sticks":LS('anchor',{cap:'An anchor on the first number'}),
 "Spaced reviews beat cramming":LS('spaced',{cap:'Memory curves topped up by reviews'}),
 "We remember the peak and the end, not the whole":LS('peak',{cap:'A line with its peak and end marked'}),
 "Availability: what is easy to recall feels more likely":{s:'mind',inner:aBubble(250,70,120,60,'',{in:`<rect x="-34" y="-20" width="68" height="40" rx="6" fill="#1f2633"/><rect x="-28" y="-15" width="56" height="28" fill="#ff6b6b" class="ag"/>${aT(0,4,'BREAKING',{fs:9,f:'#fff',fw:900})}`})+aT(268,150,'vivid feels common',{fs:11,fw:800}),cap:'A head filled with a vivid news clip'},
 "Six levers of persuasion":LS('six',{cap:'Six ways people are persuaded'}),
 "The same facts, framed two ways":LS('frame',{cap:'The same fact on two labels'}),
 "Foot in the door":{s:'scene',inner:`<rect x="130" y="40" width="100" height="126" rx="4" fill="#6b4a2e"/><path d="M230 40L270 52V158L230 166z" fill="#8b6240"/><circle cx="258" cy="104" r="4" fill="#ffd166"/><path d="M226 152h30q8 0 8 8v6h-38z" fill="#1b1f29"/>`+aT(130,30,'a small yes first',{fs:11,fw:800,a:'start'}),cap:'A foot keeping a door open'},
 "Give a reason, even a thin one, and people say yes":{s:'duo',pa:'point',pb:'stand',ba:'…because I’m in a rush',bb:'Sure',cap:'One person asks with a reason, the other agrees'},
 "Door in the face: ask big, then settle for what you wanted":{s:'duo',pa:'point',pb:'stand',ba:'All week? …One hour?',bb:'No… OK',cap:'A big ask, then a small one'},
 "The trolley problem":LS('trolley',{cap:'A trolley at a fork with a lever'}),
 "The veil of ignorance":LS('veil',{cap:'A veil hiding who you will be'}),
 "Virtue is the middle path":LS('mean',{cap:'Courage between too little and too much'}),
 "Moral luck: same choice, different outcome, different blame":LS('luck',{cap:'Two identical drives, two outcomes'}),
 "Why a positive test may still be good news":LS('bayes',{cap:'A grid of people, few truly sick'}),
 "Doubling beats adding, fast":LS('dbl',{cap:'A doubling curve passing a straight line'}),
 "Sine is a point going round a circle":LS('sine',{cap:'A point on a circle drawing a wave'}),
 "Expected value: weigh each outcome by its odds":LS('ev',{cap:'Two outcomes weighed by their odds'}),
 "Binary: counting with two digits":LC('bin',{cap:'Binary digits on a laptop'}),
 "Big-O: how work grows with data":LC('bigo',{cap:'Growth curves on a laptop'}),
 "Hash tables find things in one jump":LC('hash',{cap:'A key jumping straight to its slot'}),
 "Recursion: solve a problem by solving a smaller copy":LC('rec',{cap:'Boxes inside boxes'}),
 "Public-key encryption: a lock anyone can close, only you can open":{s:'lock',cap:'A padlock with a public and a private key'},
 "A neural network is layers of weighted sums":LC('nn',{cap:'Layers of connected nodes'}),
 "Attention: every word looks at every other":LC('attn',{cap:'Words linked by attention arcs'}),
 "Chatbots predict the next word":LC('next',{cap:'Next-word guesses with their odds'}),
 "AI models read tokens, not words":LC('tok',{cap:'A word split into tokens'}),
 "Gradient descent: walking downhill":LS('grad',{cap:'A ball rolling down to the lowest point'}),
 "Overfitting: memorising instead of learning":LS('over',{cap:'A wiggly line versus a smooth one'}),
 "Train, validate, test":LS('tvt',{cap:'Data split into three parts'}),
 "Precision and recall: two ways a filter can fail":LS('pr',{cap:'Catches and misses inside a net'}),
 "Nearest neighbours: label something by what sits closest to it":LS('knn',{cap:'A new point and its nearest neighbours'}),
 "Stoicism: split what you control from what you don’t":LS('stoic',{cap:'A small circle of what you control'}),
 "Socratic questioning: ask why until it holds":LS('socrat',{cap:'A chain of whys'}),
 "Existentialism: you become what you choose":LS('exist',{cap:'Footsteps making a path'}),
 "The ship of Theseus: are you still you if every part changes?":{s:'ship',l:'every plank replaced, one by one',cap:'A ship with new planks among old ones'},
 "Occam’s razor: prefer the explanation with fewer guesses":LS('occam',{cap:'A short explanation beside a long one'}),
 /* poems */
 "A thousand desires":{s:'poem',m:'stars'},"The unspoken weight":{s:'poem',m:'weight'},"Foolish heart":{s:'poem',m:'heart'},
 "The whole garden knows":{s:'poem',m:'garden'},"Looking for the bad":{s:'poem',m:'mirror'},"Slowly, O mind":{s:'poem',m:'seasons'},
 "Tears for the sun":{s:'poem',m:'stars'},"A bridge made of phone calls":{s:'poem',m:'phone'},"My share of sunlight":{s:'poem',m:'sunlight'}
};
/* new cards each day: the art spec the daily run writes (p.art), else a scene picked from the title */
const AFL={rbi:'in',repo:'in',india:'in','indian':'in',modi:'in',sensex:'in',nifty:'in',rupee:'in',us:'us','u.s':'us',american:'us',america:'us',trump:'us',fed:'us','wall street':'us',china:'cn',chinese:'cn',xi:'cn',japan:'jp',japanese:'jp',nikkei:'jp',israel:'il',israeli:'il',iran:'ir',iranian:'ir',russia:'ru',russian:'ru',putin:'ru',ukraine:'ua',ukrainian:'ua',uk:'gb',britain:'gb',british:'gb',eu:'eu',europe:'eu',european:'eu',ecb:'eu',serbia:'rs',serbian:'rs','south africa':'za',belgium:'be',canada:'ca',canadian:'ca',france:'fr',french:'fr',germany:'de',german:'de',italy:'it',brazil:'br',egypt:'eg',korea:'kr',korean:'kr',un:'un',saudi:'sa',riyadh:'sa',somalia:'so',somali:'so',mogadishu:'so','south sudan':'ss',yemen:'ye',houthi:'ye',houthis:'ye',syria:'sy',iraq:'iq',uae:'ae',qatar:'qa',turkey:'tr','türkiye':'tr',pakistan:'pk',bangladesh:'bd',mexico:'mx',argentina:'ar',australia:'au',indonesia:'id',poland:'pl',netherlands:'nl',dutch:'nl',spain:'es',spanish:'es',switzerland:'ch',swiss:'ch',sweden:'se',norway:'no',denmark:'dk',finland:'fi',greece:'gr',vietnam:'vn',philippines:'ph',malaysia:'my',singapore:'sg',taiwan:'tw','north korea':'kp',nigeria:'ng',kenya:'ke',ethiopia:'et',ghana:'gh',venezuela:'ve',colombia:'co',chile:'cl',cuba:'cu',hungary:'hu',romania:'ro',ireland:'ie',irish:'ie',portugal:'pt',austria:'at',thailand:'th',afghanistan:'af',lebanon:'lb',jordan:'jo',kuwait:'kw',oman:'om',libya:'ly',morocco:'ma',algeria:'dz',armenia:'am',azerbaijan:'az',belarus:'by',kazakhstan:'kz',myanmar:'mm',haiti:'ht',palestinian:'ps',gaza:'ps'};
function flagsIn(t){const s=' '+String(t).toLowerCase().replace(/[’']s\b/g,'').replace(/[^a-z. ]/g,' ')+' ',out=[];for(const k in AFL)if(s.includes(' '+k+' ')&&!out.includes(AFL[k]))out.push(AFL[k]);return out}
function artFor(p){if(!p)return null;let a=p.art&&SC[p.art.s]?p.art:ARTD[p.t];
 if(a&&a.fromv&&p.v&&p.v.items){const NF={'united states':'us',china:'cn',germany:'de',japan:'jp','united kingdom':'gb',india:'in',france:'fr',italy:'it',canada:'ca',brazil:'br',russia:'ru'};a={...a,items:p.v.items.slice(0,6).map(x=>[String(x.l).replace('United States','US').replace('United Kingdom','UK'),+x.v||1,NF[String(x.l).toLowerCase()]])}}
 if(a)return a;
 const t=String(p.t||''),L=t.toLowerCase(),F=flagsIn(t),tp=p.tp;
 if(tp=='poem'){const m=/moon|night|star|wish|desire/.test(L)?'stars':/heart|love/.test(L)?'heart':/garden|flower|spring/.test(L)?'garden':/sun|light|morning/.test(L)?'sunlight':/slow|patien|season|wait/.test(L)?'seasons':/mirror|self|bad/.test(L)?'mirror':/call|phone|far|home|miss/.test(L)?'phone':/weight|heavy|silent|unspoken/.test(L)?'weight':'moon';return {s:'poem',m}}
 if(['micro','game','psych','pers','ethics','math','ml','philo','cs','ai'].includes(tp)){const ci=t.indexOf(': '),hasH=ci>0&&ci<=30,wrap=(s,W)=>{const o=[];let c='';for(const w of s.split(' ').filter(Boolean)){if(c&&(c+' '+w).length>W){o.push(c);c=w}else c=c?c+' '+w:w}if(c)o.push(c);return o};
  /* every word is kept: wrap wider (the board shrinks the writing to fit) until it fits in three lines */
  let W=22,l2;do{l2=wrap(hasH?t.slice(ci+2):t,W);W+=2}while(l2.length>(hasH?2:3)&&W<60);
  const head=hasH?t.slice(0,ci):l2.shift();
  const IC={micro:'coin',game:'target',psych:'brain',pers:'chat',ethics:'scale',math:'target',cs:'server',ai:'chip',ml:'gear',philo:'book'};
  return {s:'chalk',i:p.ic&&IIC[p.ic]?p.ic:typeof pico=='function'?(PICO.find(([re])=>re.test(t))||[0,IC[tp]])[1]:IC[tp],lines:[head,...l2.slice(0,2)],cap:t}}
 const tag=F.length?'':'';
 if(/strait|tanker|hormuz|shipping|red sea/.test(L))return {s:'strait',mines:/mine/.test(L)?1:0};
 if(/oil|crude|brent|opec/.test(L))return {s:'oil',flag:F[0],dir:/fall|drop|slide|plunge|lower|down/.test(L)?'down':/rise|jump|climb|higher|up/.test(L)?'up':''};
 if(/yield|treasury|bond/.test(L))return {s:'bond',l:'GOVERNMENT BOND'};
 if(/rate|central bank|fed\b|reserve bank|rbi|ecb|boj|boe/.test(L))return {s:'bank',flags:F.length?F.slice(0,3):['us'],dir:/hike|rais|lift/.test(L)?'up':/cut|lower/.test(L)?'down':''};
 if(/chip|semiconductor|nvidia|ai\b|data cent/.test(L))return {s:'chip',l:'AI',flag:F[0]};
 if(/vote|elect|parliament|congress|senate|house|knesset|lok sabha|ballot/.test(L))return {s:'vote',a:6,b:4,total:10,la:'For',lb:'Against',flag:F[0]};
 if(/budget|shutdown|government (falls|collapses)|coalition|resign/.test(L))return {s:'capitol',bld:F[0]&&F[0]!='us'?'parl':'',flag:F[0],split:/fall|collapse|split|resign/.test(L)?1:0};
 if(/stock|shares|market|index|sensex|nifty|nasdaq|dow|s&p|rally|sell-off/.test(L))return {s:'market',dir:/fall|drop|slide|plunge|lower|down|sell/.test(L)?'down':/rise|jump|climb|gain|higher|rall/.test(L)?'up':'mixed'};
 if(/truce|ceasefire|peace|talks/.test(L)&&F.length>=2)return {s:'peace',fa:F[0],fb:F[1]};
 if(/trade (deal|pact|agreement)|agreement|deal/.test(L)&&F.length>=2)return {s:'deal',fa:F[0],fb:F[1],la:'',lb:''};
 if(/meet|summit|visit|talks/.test(L)){if(F.length>=3||/summit|g20|g7|brics/.test(L))return {s:'summit',flags:F.length?F:['un','eu','us','in','cn']};if(F.length>=2)return {s:'deal',fa:F[0],fb:F[1],doc:'TALKS'}}
 if(/climate|el ni|heat|warming|flood|drought|storm/.test(L))return {s:'climate'};
 if(/nasa|space|rocket|moon|mars|voyager|satellite|orbit/.test(L))return {s:'space'};
 if(/blast|explos|fire|attack|strike|crash|quake/.test(L))return {s:'blast',flag:F[0]};
 if(/archaeolog|ancient|tomb|fossil|pharaoh/.test(L))return {s:'dig'};
 if(/factory|manufactur|pmi|output|industr/.test(L))return {s:'factory',flag:F[0],g:.6};
 if(tp=='world')return {s:'levers'};
 return F.length>=2?{s:'deal',fa:F[0],fb:F[1],doc:'NEWS'}:F.length?{s:'capitol',bld:'parl',flag:F[0]}:{s:'levers'}}
