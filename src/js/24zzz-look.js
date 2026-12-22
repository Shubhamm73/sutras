/* ---------- The calm new look, the parts the stylesheet can't do (his yes on the mockup, 22 Dec; DATA-SPEC 3.28) ----------
   On a story's page, Mark read, Like, Save, Note and Share move from above the text to under it, beside the end of the
   story, so the page opens on the headline and the text and the buttons wait where he finishes. Nothing else moves. */
function lookFoot(p){if(!p||state.det!==p)return;const a=dp.querySelector('.dtop .acts.dacts');if(!a)return;
 const end=dp.querySelector('.wrth')||dp.querySelector('.dend');if(!end)return;
 const f=document.createElement('div');f.className='dfoot';const n=dp.querySelector('.dtop .dnote');f.appendChild(a);if(n)f.appendChild(n);end.parentNode.insertBefore(f,end)}
{const _o=open;open=function(p,how){_o(p,how);if(p)requestAnimationFrame(()=>lookFoot(p))}}
globalThis.DR_LOOK={foot:()=>{const p=state.det;if(p)lookFoot(p);return !!dp.querySelector('.dfoot .dacts')}};
