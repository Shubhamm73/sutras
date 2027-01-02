/* Sutras service worker: the app opens offline, and each day's news is always fetched fresh first. */
const V='dr-v21',SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon.svg','./fonts/inter-latin.woff2','./fonts/noto-serif-latin.woff2'];
/* a host that answers ./index.html with a redirect to ./ (Cloudflare does) gives a "redirected" copy, which a browser refuses
   to open as a page; clean() keeps the same page without that mark, so the offline copy always opens */
const clean=res=>res&&res.redirected?res.blob().then(b=>new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers})):Promise.resolve(res);
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'no-cache'}).then(clean).then(res=>{if(res&&res.ok)return c.put(u,res)}).catch(()=>{})))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&!k.startsWith('sutras-audio')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(name,req,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=res.clone();clean(c).then(k=>caches.open(name).then(x=>x.put(req,k))).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==location.origin)return;
 /* the spoken briefing keeps its own offline copy (the app saves it in the sutras-audio cache) */
 if(u.pathname.includes('/data/audio/'))return;
 /* the Android app's file, its version and its address check: always from the network, never a kept copy, or a phone would never see a newer one */
 if(/^\/(downloads|\.well-known)\//.test(u.pathname))return;
 /* only the app's own page counts as the app: other pages on the site (the mockup, the lab) go straight to the network and are never saved as the app */
 const base=new URL(self.registration.scope).pathname,app=u.pathname===base||u.pathname===base+'index.html';
 if(r.mode==='navigate'&&!app)return;
 /* the page, each day's data and the timeless library (lib/): newest from the network, the saved copy only when offline.
    If the page itself is gone (404: the app moved to a new address), open the saved copy, which shows the move button. */
 if(app||/\/(data|lib)\/[^/]+\.json$/.test(u.pathname)){
  const key=r.mode==='navigate'?'./index.html':u.pathname,saved=()=>caches.match(key,{ignoreSearch:true}).then(m=>m||caches.match('./',{ignoreSearch:true}));
  const net=fetch(r).then(res=>(r.mode==='navigate'&&res.status===404)?caches.match('./index.html',{ignoreSearch:true}).then(m=>m||res):put(V,key,res));
  /* on a weak signal the saved copy opens after 1.5 s at most while the network carries on and saves the newer copy for the app to pick up;
     a request that asks for the full wait (full=1) waits for the network */
  if(/[?&]full=1/.test(u.search)){e.respondWith(net.catch(saved));return}
  e.respondWith(new Promise(done=>{let over=false;const fin=x=>{if(!over&&x){over=true;done(x)}};
   const t=setTimeout(()=>saved().then(fin),1500);
   net.then(x=>{clearTimeout(t);fin(x)},()=>{clearTimeout(t);saved().then(m=>{if(m)fin(m);else{over=true;done(Response.error())}})})}));
  e.waitUntil(net.catch(()=>{}));return}
 /* icons and other files: saved copy first */
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(V,r,res))))});
/* the app asks, once it is idle, for the last week of days, the library, today's pictures and the fonts to be kept ready for offline reading */
const FONTS=['inter-latin','inter-latin-ext','noto-serif-latin','noto-serif-latin-ext','noto-serif-devanagari','literata-latin','literata-latin-ext','literata-italic-latin','literata-italic-latin-ext','figtree-latin','figtree-latin-ext','cormorant-garamond-latin','cormorant-garamond-latin-ext','tiro-devanagari-sanskrit-devanagari'].map(f=>'./fonts/'+f+'.woff2');
self.addEventListener('message',e=>{const w=e.data&&e.data.warm;if(!Array.isArray(w))return;const base=new URL(self.registration.scope).pathname;
 const days=w.filter(x=>typeof x=='string'&&/^((data|lib)\/[a-z0-9-]+\.json|art\/(p\/)?[a-z0-9-]+\.webp)$/.test(x)).slice(0,260);
 e.waitUntil(caches.open(V).then(async c=>{for(const f of FONTS){if(!(await c.match(f)))try{const r=await fetch(f);if(r.ok)await c.put(f,r)}catch(x){}}
  for(const d of days){const key=base+d;if(/day-|^art\//.test(d)&&await c.match(key,{ignoreSearch:true}))continue;try{const r=await fetch(d,/^art\//.test(d)?{}:{cache:'no-cache'});if(r.ok)await c.put(key,r)}catch(x){}}}))});
