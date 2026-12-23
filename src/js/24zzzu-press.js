/* G36 (23 Dec): a short tap of feedback on Android for every press of a button, as the plan's section 4 asks; at most one
   in 120 ms, so a handler that also buzzes doesn't make it a double. No sound, no setting needed; a phone without
   vibration does nothing */
{let last=0;document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const b=e.target.closest&&e.target.closest('button,[role=button],a.lk,.wch');if(!b||b.disabled)return;
 const t=performance.now();if(t-last<120)return;last=t;buzz(4)},{passive:true,capture:true})}
