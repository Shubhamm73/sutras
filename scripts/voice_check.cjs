// Every post of every published day, and the timeless library, gets a first line, a line under it and a story's messages from the
// app itself (src/js/24zzzz2-voice.js), whatever its age. Usage: node scripts/voice_check.cjs [DATE ...] [--show N]   (needs jsdom)
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs'),path=require('path');const root=path.join(__dirname,'..');
const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'https://x.test/sutras/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:new VirtualConsole(),beforeParse(w){
 w.fetch=async()=>({ok:false,status:404,json:async()=>null});w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};w.ResizeObserver=w.IntersectionObserver;w.PerformanceObserver=class{observe(){}};
 w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{}}});
const V=dom.window.DR_VOICE;if(!V){console.error('no DR_VOICE: run node tools/build.mjs');process.exit(1)}
const a=process.argv.slice(2),show=a.includes('--show')?+a[a.indexOf('--show')+1]:0,days=a.filter(x=>/^\d{4}-\d\d-\d\d$/.test(x));
const rd=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8'));
const L=(days.length?days:fs.readdirSync(path.join(root,'data')).filter(f=>/^day-/.test(f)).map(f=>f.slice(4,14))).map(d=>[d,V.day(rd(`data/day-${d}.json`))]);
if(!days.length){const lib=rd('lib/timeless.json').cards;for(let i=0;i<lib.length;i+=12)L.push(['library '+(i/12+1),V.day({date:'2026-12-01',news:[],markets:[],timeless:lib.slice(i,i+12)})])}
let bad=0;const W=t=>String(t||'').split(/\s+/).filter(Boolean).length;
for(const [d,P] of L){let bare=0,own=0,n=0,long=0,msgs=0;const B=[];
 for(const p of P){const v=V.of(p);n++;own+=v.own?1:0;const top=v.f||v.qt||(v.ln&&v.ln[0])||(v.dv&&v.dv[0]);
  if(!top)B.push([p.id,'no first line']);if(!v.b.length&&!['meme','wow'].includes(p.tp))B.push([p.id,'nothing under the first line']);if(!v.m.length)bare++;
  if(v.f.length>170)long++;msgs+=v.m.length;for(const x of [...v.b,...v.m])if(W(typeof x=='string'?x:x.a)>75)B.push([p.id,'a message over 75 words']);
  if(JSON.stringify(v).includes('undefined'))B.push([p.id,'undefined in its words'])}
 bad+=B.length;console.log(`${d}: ${n} posts, ${own} in their own voice, ${(msgs/Math.max(1,n)).toFixed(1)} messages a story, ${long} long first lines${bare?`, ${bare} with nothing more to open`:''}${B.length?'\n  '+B.map(x=>x.join(': ')).join('\n  '):''}`);
 for(const p of P.slice(0,show)){const v=V.of(p);console.log(`\n  [${V.sections[v.w][1]} · ${v.kind}] ${v.f||v.qt||v.ln}\n   ${v.b.join('\n   ')}\n   · ${v.m.map(x=>typeof x=='string'?x:x.q+' -> '+x.a).join('\n   · ')}${v.g?'\n   ? '+v.g.q+' '+v.g.o.join(' / '):''}`)}}
console.log(bad?`${bad} problems`:'every post has its words');process.exit(bad?1:0);
