/* item 102: coming back from Google sign-in. Supabase sends the reader back to the app with the session in the
   address (#access_token=…, or #error=… when sign-in was cancelled). It is read here, before anything else looks at
   the address, and taken out of it at once so it is never saved, shared or left in the history. 24yf-accounts.js uses it. */
let AUTHX=null;
try{const h=location.hash,q=location.search;
 if(/^#(access_token|error|error_code)=/.test(h)){AUTHX=Object.fromEntries(new URLSearchParams(h.slice(1)));history.replaceState(history.state,'',location.pathname+q)}
 else if(/[?&]error_description=/.test(q)){const u=new URLSearchParams(q);AUTHX={error:u.get('error')||'error',error_description:u.get('error_description')||''};history.replaceState(history.state,'',location.pathname)}}catch(e){}
/* back from sign-in, the installed app's window can keep the zoom of the pages it passed through; setting the viewport
   again (with a moment of maximum-scale=1, then without, so pinch-zoom stays allowed) puts the page back at phone scale */
if(AUTHX){const vm=()=>{const m=document.querySelector('meta[name=viewport]');if(!m)return;const c='width=device-width,initial-scale=1,viewport-fit=cover';
 m.setAttribute('content',c+',maximum-scale=1');setTimeout(()=>m.setAttribute('content',c),300)};
 addEventListener('load',vm,{once:true});addEventListener('pageshow',vm,{once:true})}
