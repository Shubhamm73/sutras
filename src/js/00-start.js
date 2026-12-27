{
/* ---------- small tools ---------- */
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const ls={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const isObj=x=>!!x&&typeof x=='object'&&!Array.isArray(x);
const obj=x=>isObj(x)?x:{};
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,60);
const buzz=n=>{/* the Android app has finer touches than a browser's hum */if(self.APP2){APP2(n);return}try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* the day is India's day, wherever the phone is */
const IST=t=>new Date((t||Date.now())+(330+new Date().getTimezoneOffset())*6e4);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
/* ?day=YYYY-MM-DD&hour=N opens the app as on that day (the checks use it) */
const Q=new URLSearchParams(location.search),FAKE=/^\d{4}-\d\d-\d\d$/.test(Q.get('day')||'')?Q.get('day'):null;
const today=()=>FAKE||iso(IST()),hourNow=()=>Q.has('hour')?+Q.get('hour'):IST().getHours();
const dnum=d=>Date.parse(d+'T00:00:00Z')/864e5,ddiff=(a,b)=>Math.round(dnum(a)-dnum(b));
const MONS=['January','February','March','April','May','June','July','August','September','October','November','December'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const wday=d=>DAYS[new Date(d+'T00:00:00Z').getUTCDay()],dlong=d=>+d.slice(8)+' '+MONS[+d.slice(5,7)-1],dshort=d=>+d.slice(8)+' '+MONS[+d.slice(5,7)-1].slice(0,3);
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const okU=u=>typeof u=='string'&&/^https:\/\/[^\s"'<>]+$/.test(u);
const str=(v,n)=>typeof v=='string'?v.trim().slice(0,n):'';
const el=(cls,html,tag='div')=>{const e=document.createElement(tag);e.className=cls;if(html!=null)e.innerHTML=html;return e};
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const IC={link:'<path d="M10 13.500a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10.500a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',home:'<path d="M4 11.2 12 4.5l8 6.700V19a1 1 0 0 1-1 1h-4.500v-5.500h-5V20H5a1 1 0 0 1-1-1z"/>',look:'<circle cx="12" cy="12" r="8.500"/><path d="m15.300 8.700-2 4.600-4.600 2 2-4.600z"/>',ear:'<path d="M4.500 14.500V12a7.500 7.500 0 0 1 15 0v2.500"/><path d="M4.500 14.500a2 2 0 0 1 2-2H8v6.500H6.500a2 2 0 0 1-2-2zM19.500 14.500a2 2 0 0 0-2-2H16v6.500h1.500a2 2 0 0 0 2-2z"/>',book:'<path d="M12 6.500C10 5 7.300 4.500 4 4.800v13.400c3.300-.3 6 .2 8 1.700 2-1.500 4.700-2 8-1.700V4.800c-3.300-.3-6 .2-8 1.700zM12 6.500v13.400"/>',keep:'<path d="M6.500 4.500h11a.5.5 0 0 1 .5.5v15l-6-4.200L6 20V5a.5.5 0 0 1 .5-.5z"/>',send:'<path d="M20.500 3.500 3.800 9.600a.4.4 0 0 0 0 .75l6.700 2.700a1 1 0 0 1 .55.55l2.700 6.600a.4.4 0 0 0 .75 0z"/><path d="m10.800 13.200 4.700-4.700"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',cog:'<path d="M4 7.500h9M17.500 7.500H20M4 16.500h2.500M11 16.500h9"/><circle cx="15.200" cy="7.500" r="2.300"/><circle cx="8.800" cy="16.500" r="2.300"/>',back:'<path d="M14.500 5 7.500 12l7 7"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',play:'<path d="M8 5.200v13.600l11-6.800z" fill="currentColor"/>',pause:'<path d="M8 5.500v13M16 5.500v13" stroke-width="3.200"/>',next:'<path d="m9 5 7 7-7 7"/>',note:'<path d="M5 19l1-4L16.500 4.500l3 3L9 18z"/>',nope:'<circle cx="12" cy="12" r="8.500"/><path d="M6 6l12 12"/>',down:'<path d="M12 4v11M7 10.500l5 5 5-5M5 20h14"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
let toastT;const toast=(t,act,fn)=>{const b=$('#toast');b.innerHTML=`<span>${esc(t)}</span>${act?`<button>${esc(act)}</button>`:''}`;b.classList.add('on');if(act)b.querySelector('button').onclick=()=>{b.classList.remove('on');fn()};clearTimeout(toastT);toastT=setTimeout(()=>b.classList.remove('on'),act?5200:2600)};
const isLt=()=>document.documentElement.classList.contains('lt');
