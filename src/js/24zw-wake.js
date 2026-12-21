/* ---------- the screen stays awake while a story or the briefing is open (Shubham, 21 Dec: "it is very frustrating to
   keep moving the screen to keep it awake"; DATA-SPEC 3.23) ----------
   A Screen Wake Lock is held while a story's page (.dp.open) or the briefing (.lsh, not hidden) is open, let go when both
   are closed or the tab is hidden (the browser lets it go by itself then), and taken again when the tab comes back with
   one still open. A browser without Wake Lock gets nothing: no prompt, no hidden video. Watching two attributes costs
   nothing on a tap; the request itself is async, so the tap's frame is never held up. */
{const WK={l:null,want:false,busy:false},WL=navigator.wakeLock,can=!!(WL&&typeof WL.request=='function');
 const pg=()=>typeof dp!='undefined'&&dp?dp:document.querySelector('.dp'),ls=()=>document.querySelector('.lsh');
 const isOpen=()=>{const d=pg(),s=ls();return !!(d&&d.classList.contains('open'))||!!(s&&!s.hidden)};
 async function take(){if(!can||WK.l||WK.busy||!WK.want||document.visibilityState!=='visible')return;WK.busy=true;
  try{const l=await WL.request('screen');l.addEventListener('release',()=>{if(WK.l===l)WK.l=null});
   if(WK.want&&document.visibilityState==='visible')WK.l=l;else l.release().catch(()=>{})}catch(e){/* battery saver or a hidden tab: try again on the next change */}
  finally{WK.busy=false;if(WK.want&&!WK.l&&document.visibilityState==='visible')setTimeout(()=>{if(WK.want&&!WK.l)take()},1500)}}
 function drop(){const l=WK.l;WK.l=null;if(l)l.release().catch(()=>{})}
 function sync(){WK.want=isOpen();if(WK.want)take();else drop()}
 let qd=false;const soon=()=>{if(qd)return;qd=true;queueMicrotask(()=>{qd=false;sync()})};
 const mo=new MutationObserver(soon),watch=()=>{const d=pg(),s=ls();if(d)mo.observe(d,{attributes:true,attributeFilter:['class']});if(s)mo.observe(s,{attributes:true,attributeFilter:['hidden']})};
 watch();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});
 globalThis.DR_WAKE=()=>({can,want:WK.want,held:!!WK.l})}
