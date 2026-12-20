
/* ---------- standalone web app: daily data from JSON files beside the page, your progress kept on this device ---------- */
if(!window.claude||!window.claude.use){(function(){const LS='dailyreels-profile',no={exists:false,data:()=>null};
 const get=async p=>{const id=String(p).replace(/^feed\//,'');
  if(id==='profile'){let v=null;try{v=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}return v?{exists:true,data:()=>v}:no}
  if(!/^[a-z0-9-]+$/.test(id))return no;
  try{const r=await fetch('data/'+id+'.json',{cache:'no-cache'});if(!r.ok)return no;const j=await r.json();return{exists:true,data:()=>j}}catch(e){return no}};
 const db={doc:p=>({get:()=>get(p),set:async v=>{if(p==='feed/profile')try{localStorage.setItem(LS,JSON.stringify(v))}catch(e){}}})};
 window.claude={use:async k=>k==='db'?db:null};
 /* today's file first, never a cached copy; the last good copy is kept on this device for offline opens */
 const LK='dailyreels-latest';
 /* the network copy is kept as its own promise too: when the phone opened today's saved copy first, a corrected or redone
    edition of the same day (a later `updated`) still replaces it once it arrives (25-start) */
 window.__drNet=fetch('data/latest.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)
   /* no latest.json: fall back to the newest day listed in the index */
   .then(j=>j||fetch('data/index.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(ix=>{const ds=((ix&&ix.days)||[]).map(x=>x&&x.date).filter(x=>/^\d{4}-\d\d-\d\d$/.test(x||'')).sort();
     return ds.length?fetch('data/day-'+ds[ds.length-1]+'.json',{cache:'no-store'}).then(r=>r.ok?r.json():null):null}).catch(()=>null))
   .then(j=>{if(j)try{localStorage.setItem(LK,JSON.stringify(j))}catch(e){}return j});
 window.__drBoot=Promise.race([window.__drNet,
  new Promise(r=>setTimeout(()=>r(undefined),2500)),
  /* offline first: today's edition already on this phone opens at once; the network copy is checked behind it */
  new Promise(r=>{try{const j=JSON.parse(localStorage.getItem(LK)||'null'),d=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4);
   const iso=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(j&&j.date===iso){window.__drCached=true;r(j)}}catch(e){}})
 ]).catch(()=>undefined).then(j=>{if(j)return j;try{return JSON.parse(localStorage.getItem(LK)||'null')}catch(e){return null}})})()}
