/* ---------- The calm new look, the parts the stylesheet can't do (his yes on the mockup, 22 Dec; DATA-SPEC 3.28) ----------
   On a story's page, Mark read, Like, Save, Note and Share sit under the text, beside the end of the story, so the page opens
   on the headline and the text and the buttons wait where he finishes. They are placed there when the page is written
   (Tap lag, 22 Dec: moving them after the page opened cost a frame in the slide-in). Nothing else moves. */
{const _pg=page;page=function(p){const h=_pg(p);if(!p||typeof h!='string')return h;
 const a=h.indexOf('<div class="acts dacts">');if(a<0)return h;let b=h.indexOf('</div>',a);if(b<0)return h;b+=6;
 let c=b;if(h.startsWith('<div class="dnote">',b)){const e=h.indexOf('</form></div>',b);if(e<0)return h;c=e+13}
 let blk=h.slice(a,c);const rest=h.slice(0,a)+h.slice(c),d=rest.lastIndexOf('<div class="dend">');if(d<0)return h;
 blk=blk.replace('<div class="acts dacts">','<div class="acts dacts lkd">');{const e=blk.indexOf('</div>');if(e>0)blk=blk.slice(0,e)+LKMO+blk.slice(e)}
 return rest.slice(0,d)+`<div class="dfoot">${blk}</div>`+rest.slice(d)}}
globalThis.DR_LOOK={foot:()=>!!dp.querySelector('.dfoot .dacts')};
/* The minimal look, option B (his pick, 22 Dec 6:17 PM IST, on the before-and-after; G24): under a story, Mark read, Save,
   Share and ⋯ (with Guess first on a lesson). Like and Note sit one tap away: ⋯ opens them in place, in the same row, and
   closes them again. Nothing else moves, and a liked story or a note keeps its state. */
const LKMO=`<button class="act dmo" type="button" data-dmo="1" aria-expanded="false" aria-label="More: Like and Note"><span aria-hidden="true">\u22ef</span></button>`;
dp.addEventListener('click',e=>{const b=e.target.closest('[data-dmo]');if(!b)return;e.stopPropagation();e.preventDefault();
 const a=b.closest('.dacts');if(!a)return;const on=!a.classList.contains('more');a.classList.toggle('more',on);b.setAttribute('aria-expanded',on);
 if(on&&!RM.matches)a.querySelectorAll('.act.lv,.act.nt').forEach(x=>{try{x.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:160,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(err){}});
 if(typeof buzz=='function')buzz(4)},true);
