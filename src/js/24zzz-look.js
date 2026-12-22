/* ---------- The calm new look, the parts the stylesheet can't do (his yes on the mockup, 22 Dec; DATA-SPEC 3.28) ----------
   On a story's page, Mark read, Like, Save, Note and Share sit under the text, beside the end of the story, so the page opens
   on the headline and the text and the buttons wait where he finishes. They are placed there when the page is written
   (Tap lag, 22 Dec: moving them after the page opened cost a frame in the slide-in). Nothing else moves. */
{const _pg=page;page=function(p){const h=_pg(p);if(!p||typeof h!='string')return h;
 const a=h.indexOf('<div class="acts dacts">');if(a<0)return h;let b=h.indexOf('</div>',a);if(b<0)return h;b+=6;
 let c=b;if(h.startsWith('<div class="dnote">',b)){const e=h.indexOf('</form></div>',b);if(e<0)return h;c=e+13}
 const blk=h.slice(a,c),rest=h.slice(0,a)+h.slice(c),d=rest.lastIndexOf('<div class="dend">');if(d<0)return h;
 return rest.slice(0,d)+`<div class="dfoot">${blk}</div>`+rest.slice(d)}}
globalThis.DR_LOOK={foot:()=>!!dp.querySelector('.dfoot .dacts')};
/* the book serif is fetched and readied while the app is idle, so the first story's headline doesn't wait for it */
idle(()=>{try{document.fonts&&document.fonts.load('500 26px "DR Newsreader"')}catch(e){}});
