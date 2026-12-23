/* ---------- My take, one line after a story (G40, the plan of 22 Dec, build item 15: "a one-line 'my take' after a story,
   kept on You"; his "complete all the pending", 23 Dec) ----------
   At the end of a story's text, above its buttons, one quiet line asks for his take in a sentence. It is his note on the
   card (the same store as Note under ⋯, dr_notes), so it shows under You, Notes, and comes back as You wrote this. Kept on
   this device; nothing is sent. A take already written shows as his line, with Change. A poem, a verse and markets
   get no prompt: there the card is the point, not a view on it. */
const TKX=p=>!p||p._k=='markets'||p._k=='poems'||p.tp=='veda'||p.tp=='poem';
const takeBox=p=>{const t=noteOf(p.id);
 return t?`<div class="mytk on" data-tk="${esc(p.id)}"><small>Your take</small><p>${esc(t)}</p><button type="button" class="mytke">Change</button></div>`
  :`<form class="mytk" data-tk="${esc(p.id)}"><label for="mytk-i">Your take, in one line</label><div class="mytkr"><input id="mytk-i" name="t" maxlength="140" autocomplete="off" enterkeyhint="done" placeholder="What you think, or what you'd tell a friend"><button type="submit">Keep</button></div></form>`};
{const _pg=page;page=function(p){const h=_pg(p);if(TKX(p)||typeof h!='string')return h;
 let i=h.lastIndexOf('<div class="dfoot">');if(i<0)i=h.lastIndexOf('<div class="dend">');if(i<0)return h;
 return h.slice(0,i)+takeBox(p)+h.slice(i)}}
dp.addEventListener('submit',e=>{const f=e.target.closest('form.mytk');if(!f)return;e.preventDefault();e.stopPropagation();
 const p=state.det;if(!p)return;const v=f.querySelector('input').value;const t=setNote(p,v);
 const nb=dp.querySelector('.act.nt');if(nb){nb.classList.toggle('on',!!t);const s=nb.querySelector('span');if(s)s.textContent=t?'Edit note':'Note'}
 f.outerHTML=takeBox(p);if(t)toast('Your take is kept on this device, under You');if(typeof buzz=='function')buzz(4)},true);
dp.addEventListener('click',e=>{const b=e.target.closest('.mytke');if(!b)return;e.stopPropagation();const box=b.closest('.mytk'),p=state.det;if(!box||!p)return;
 const t=noteOf(p.id);box.outerHTML=`<form class="mytk" data-tk="${esc(p.id)}"><label for="mytk-i">Your take, in one line</label><div class="mytkr"><input id="mytk-i" name="t" maxlength="140" autocomplete="off" enterkeyhint="done" value="${esc(t)}"><button type="submit">Keep</button></div></form>`;
 const inp=dp.querySelector('form.mytk input');if(inp)inp.focus({preventScroll:true})},true);
globalThis.DR_TAKE={on:()=>!!dp.querySelector('.mytk')};
