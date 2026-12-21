/* ---------- Reading carried over from the old address (the move to Cloudflare, his ask of 21 Dec; DATA-SPEC 3.23) ----------
   Saved reading lives in each browser under one address. The page left at the old address (tools/old-address/index.html)
   packs this device's Sutras data into the link it opens here: #carry=v1.<base64url of a JSON object of key: saved text>.
   Runs before 00n-newcomer.js, so a carried reader is never shown the welcome screen again. Only keys that start dr_ are
   taken, only those this address does not hold yet (nothing here is overwritten, so pressing the button twice is harmless),
   and never the sign-in (dr_acct). The fragment never reaches any server; it is removed from the address straight away. */
const CARRY=(()=>{const o={n:0};
 try{const m=/^#carry=v1\.([A-Za-z0-9_-]+)$/.exec(location.hash);if(!m)return o;
  history.replaceState(null,'',location.pathname+location.search);
  const b=atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  const d=JSON.parse(new TextDecoder().decode(u));if(!d||typeof d!='object'||Array.isArray(d))return o;
  for(const k of Object.keys(d).slice(0,400)){
   if(!/^dr_[a-z0-9_]{1,40}$/.test(k)||k=='dr_acct'||typeof d[k]!='string'||d[k].length>2e6)continue;
   const h=localStorage.getItem(k);
   /* the first-open date keeps the earlier of the two, so a reader who opened this address before carrying is not new again */
   if(k=='dr_first'&&h!==null&&/^"\d{4}-\d\d-\d\d"$/.test(d[k])&&d[k]<h){try{localStorage.setItem(k,d[k]);o.n++}catch(e){}continue}
   if(h!==null)continue;
   try{localStorage.setItem(k,d[k]);o.n++}catch(e){}}
  /* the theme was chosen before this ran (src/head.html): follow the carried choice on this first open too */
  if(o.n){let lt=false;try{lt=!!(JSON.parse(localStorage.getItem('dr_set')||'{}')||{}).lt}catch(e){}
   document.documentElement.classList.toggle('lt',lt);const s=document.getElementById('ltcss');if(s)s.media=lt?'all':'not all'}
 }catch(e){}
 /* one quiet line once the app is up, so the reader knows their reading came along */
 if(o.n)addEventListener('load',()=>setTimeout(()=>{try{toast('Your reading came with you')}catch(e){}},1200),{once:true});
 return o})();
