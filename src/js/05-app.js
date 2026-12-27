/* ---------- the Android app (android/, docs/ANDROID.md). It shows this same page and hands it two things, which it gives to no other address:
   window.SutrasApp, what is known before the first line runs, and window.SutrasNative, a way to talk. In a browser neither exists, APP.on is
   false and nothing below or in 35 and 52 does anything ---------- */
const APP=(()=>{const n=window.SutrasNative,i=window.SutrasApp;if(!n||!i||typeof n.postMessage!='function')return{on:false,go:''};
 const H={},late={},W=new Map();let k=0;
 const o={on:true,build:+i.build||0,version:String(i.version||''),go:String(i.go||''),day:i.day||null,kb:0,say:(t,x)=>{try{n.postMessage(JSON.stringify({...x,t}))}catch(e){}},
  /* a question that gets an answer */
  ask:(t,x)=>new Promise(y=>{const id=++k;W.set(id,y);o.say(t,{...x,id})}),
  when:(t,f)=>{H[t]=f;(late[t]||[]).forEach(f);delete late[t]}};
 n.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.t=='re'){const f=W.get(m.id);W.delete(m.id);if(f)f(m)}else if(H[m.t])H[m.t](m);else(late[m.t]||(late[m.t]=[])).push(m)};
 const S=document.documentElement;S.classList.add('app');
 o.when('bars',m=>{S.style.setProperty('--sat',m.top+'px');S.style.setProperty('--sab',m.bot+'px')});
 /* the page keeps its size when the keyboard comes; what stands at the foot moves up by itself, once, as the keyboard starts */
 o.when('keys',m=>{o.kb=m.h;S.style.setProperty('--kb',m.h+'px');S.classList.toggle('kbd',m.h>0)});
 o.bars=lt=>o.say('bars',{light:!!lt});o.bars(S.classList.contains('lt'));
 if(o.build>=2)window.APP2=n=>o.say('feel',{p:Array.isArray(n)?n:[n]});
 return o})();
const dataUrl=b=>new Promise((y,n)=>{const r=new FileReader;r.onload=()=>y(r.result);r.onerror=n;r.readAsDataURL(b)});
