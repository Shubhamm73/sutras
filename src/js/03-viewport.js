/* ---------- A phone always gets the phone layout (his report, 21 Dec, and 19 Dec before it; DATA-SPEC 3.25) ----------
   Coming back from Google sign-in, Chrome on his phone laid Sutras out about 980px wide: the width Chrome gives a page when
   the page's "fit the phone" setting (the viewport tag) is not in effect, as in Chrome's Desktop site mode. The app trusted
   that width, chose the tablet layout, and Chrome shrank the whole page to fit the phone. The 19 Dec fix read the same width
   from a second place, so it believed it too.
   Now the width the page is laid out at is compared with the width the phone really shows: the visible area times its zoom
   (visualViewport.width x visualViewport.scale), which stays the phone's own width however the page was laid out. A layout
   more than 1.3 times wider than that is never believed:
   1. the viewport tag is put in again, as a new tag, which makes Chrome apply it again;
   2. if the page is still too wide, it is opened again once, a fresh load that is no longer the end of the sign-in's
      redirects (never while a sign-in is still being saved, at most once a minute);
   3. if it is still too wide (Chrome's Desktop site is switched on for this site), the layout follows the phone's width
      anyway, and a short note says how to switch Desktop site off, with a button to try again.
   The styles choose the wide layout from the class html.wide, which wideCheck() below sets from VWF.width(). scripts/layout_check.mjs loads the published
   page in each of these states and fails if a phone is ever given the tablet or laptop layout. */
const VWF=(()=>{
 const o={hold:false,step:0};
 const shown=()=>{const v=window.visualViewport;return v&&v.width>0&&v.scale>0?v.width*v.scale:0};
 const laid=()=>Math.min(innerWidth||1e4,document.documentElement.clientWidth||1e4);
 o.wide=()=>{const d=shown(),l=laid();return d>0&&l>d*1.3};
 o.width=()=>o.wide()?Math.round(shown()):laid();
 const VP='width=device-width,initial-scale=1,viewport-fit=cover';
 function retag(){document.querySelectorAll('meta[name=viewport]').forEach(m=>m.remove());const m=document.createElement('meta');m.name='viewport';m.content=VP;document.head.appendChild(m)}
 function note(){if(document.querySelector('.vwfix')||!document.body)return;const desk=!/Mobile|Android|iPhone|iPad/.test(navigator.userAgent||'');
  const n=document.createElement('div');n.className='vwfix';n.setAttribute('role','status');
  n.innerHTML='<p>'+(desk?'Chrome is showing Sutras as a desktop page. To fix it, open Chrome’s ⋮ menu and untick <b>Desktop site</b>.':'Sutras opened at the wrong size for this screen.')+'</p><button type="button">Try again</button>';
  n.querySelector('button').onclick=()=>{try{sessionStorage.removeItem('dr_vwre')}catch(e){}location.replace(location.pathname+location.search)};
  document.body.appendChild(n)}
 o.check=()=>{if(!o.wide()){const n=document.querySelector('.vwfix');if(n)n.remove();return}
  if(o.step===0){o.step=1;retag();setTimeout(o.check,400);return}
  if(o.step===1){o.step=2;let last=0;try{last=+sessionStorage.getItem('dr_vwre')||0}catch(e){}
   if(Date.now()-last>60000){const t0=Date.now(),go=()=>{if(o.hold&&Date.now()-t0<10000)return setTimeout(go,300);if(!o.wide())return;
     try{sessionStorage.setItem('dr_vwre',String(Date.now()))}catch(e){}location.replace(location.pathname+location.search)};
    setTimeout(go,300);return}}
  note()};
 addEventListener('DOMContentLoaded',()=>setTimeout(o.check,60),{once:true});
 addEventListener('pageshow',()=>setTimeout(o.check,120));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(o.check,120)});
 if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(o.step<2||document.querySelector('.vwfix'))setTimeout(o.check,120)},{passive:true});
 return o})();
/* html.wide: two columns and the side menu, from 1000 px (a phone never gets it, however Chrome lays the page out) */
const wideCheck=()=>document.documentElement.classList.toggle('wide',VWF.width()>=1000);
wideCheck();addEventListener('resize',wideCheck,{passive:true});
