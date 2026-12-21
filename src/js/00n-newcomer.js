/* ---------- Newcomers (the first-impression review of 21 Dec, his "all defaults"; DATA-SPEC 3.22) ----------
   Read before anything else writes to this device: a reader with no Sutras data at all is new. dr_first keeps the
   India date of their first open; the first 3 days (day 1 to day 3) are their "new reader" days, when For you is
   simpler (24zn-newcomer.js). A device that already holds Sutras data when this arrives is an existing reader
   (dr_first 2000-01-01), so the owner's own view never changes. A test browser (navigator.webdriver) counts as an
   existing reader too, so the screen checks see the app as before; ?fresh=1 shows the newcomer's app for this one
   tab only (sessionStorage), on any device, without touching what is saved there. */
const NW=(()=>{const o={day:99,fresh:false,peek:false,first:null};
 try{const d=new Date(Date.now()+(330+new Date().getTimezoneOffset())*6e4),
   td=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const q=new URLSearchParams(location.search);
  if(q.get('fresh')=='1')sessionStorage.setItem('dr_peek','1');else if(q.get('fresh')=='0')sessionStorage.removeItem('dr_peek');
  o.peek=sessionStorage.getItem('dr_peek')=='1';
  let f=null;try{f=JSON.parse(localStorage.getItem('dr_first')||'null')}catch(e){f=null}
  if(typeof f!='string'||!/^\d{4}-\d\d-\d\d$/.test(f)){
   const has=Object.keys(localStorage).some(k=>/^(dr_|dailyreels-)/.test(k));
   f=!has&&!navigator.webdriver?td:'2000-01-01';o.fresh=f===td;
   try{localStorage.setItem('dr_first',JSON.stringify(f))}catch(e){}}
  o.first=f;
  if(o.peek){o.day=1;o.fresh=true}
  else o.day=Math.max(1,Math.round((Date.parse(td+'T00:00:00Z')-Date.parse(f+'T00:00:00Z'))/864e5)+1);
 }catch(e){}
 o.on=o.day<=3;
 if(o.on)document.documentElement.classList.add('nw');
 return o})();
