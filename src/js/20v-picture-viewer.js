/* ---------- tap a picture: see it full screen, as on X ---------- */
let lbx=null,lbPushed=false,lbAfter=null,lbSkip=false;
const lbOpen=()=>!!(lbx&&lbx.classList.contains('open'));
function openLB(fig,p){if(!fig)return;
 if(!lbx){lbx=document.createElement('div');lbx.className='lbx';lbx.setAttribute('role','dialog');lbx.setAttribute('aria-modal','true');document.body.appendChild(lbx)}
 /* the copy gets its own ids, so its gradients still work if the feed lets go of the original */
 let h=fig.outerHTML;const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 for(const id of new Set(ids)){const e=id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');h=h.replace(new RegExp(`(\\sid=")${e}(")`,'g'),`$1${id}_lb$2`).replace(new RegExp(`(url\\(#)${e}(\\))`,'g'),`$1${id}_lb$2`).replace(new RegExp(`(href="#)${e}(")`,'g'),`$1${id}_lb$2`)}
 const inStory=!!fig.closest('.dp'),t=p?(p.t||p.sh||''):'',sec=fig.closest('.dsec'),cap=sec&&sec.querySelector('h4')?sec.querySelector('h4').textContent.replace(/^\d+\s*/,''):'';
 lbx.innerHTML=`<button class="lbc" aria-label="Close picture">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'}</button><div class="lbin">${h}</div><div class="lbt">${t?`<p>${esc(t)}</p>`:''}${cap?`<small>${esc(cap)}</small>`:''}${p&&!inStory?`<button class="lbgo" data-lbgo="${esc(p.id)}">Read the story</button>`:''}</div>`;
 const host=fig.closest('[data-id],.dp');lbx.style.cssText=(host&&host.getAttribute('style')||'')+';'+(fig.getAttribute('style')||'');
 lbx.querySelectorAll('[data-r],[data-a]').forEach(x=>{x.removeAttribute('data-r');x.removeAttribute('data-a')});
 const r0=fig.getBoundingClientRect();
 lbx.classList.add('open','zm');document.documentElement.classList.add('lock');
 const tf=lbx.querySelector('.lbin figure')||lbx.querySelector('.lbin');
 if(tf&&!RM.matches&&r0.width){const r1=tf.getBoundingClientRect();if(r1.width){const k=r0.width/r1.width,dx=(r0.left+r0.width/2)-(r1.left+r1.width/2),dy=(r0.top+r0.height/2)-(r1.top+r1.height/2);try{tf.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(e){}}}
 smil(lbx,1);
 try{history.pushState({dr:1,lb:1},'',location.href);lbPushed=true}catch(e){lbPushed=false}
 setTimeout(()=>{const c=lbx.querySelector('.lbc');c&&c.focus({preventScroll:true})},30)}
function closeLB(fromPop){if(!lbOpen())return;lbx.classList.remove('open','zm');
 if(!state.det)document.documentElement.classList.remove('lock');
 if(lbPushed&&!fromPop){lbPushed=false;lbSkip=true;try{history.back()}catch(e){lbSkip=false}}else lbPushed=false;
 setTimeout(()=>{if(!lbOpen())lbx.innerHTML=''},260)}
document.addEventListener('click',e=>{const T=e.target;if(!lbOpen()||!T.closest('.lbx'))return;
 const go=T.closest('[data-lbgo]');if(go){const q=byId(go.dataset.lbgo);if(q&&lbPushed){lbAfter=q;closeLB()}else{closeLB();if(q)open(q)}return}
 if(T.closest('.lbc')||!T.closest('.lbin figure,.lbt p,.lbt small'))closeLB()});
/* Back closes the picture first; a waiting story opens once the picture's own step is gone */
function lbPop(){if(lbAfter){const q=lbAfter;lbAfter=null;lbSkip=false;closeLB(true);open(q);return true}if(lbSkip){lbSkip=false;return true}if(lbOpen()){closeLB(true);return true}return false}

/* swipe the full-screen picture up or down to close it; only the picture closes, the story or feed stays where it was */
/* the picture follows the finger while it is dragged (transform and opacity only), closes past 90 px or on a quick flick,
   and springs back otherwise (audit, 19 Dec) */
(()=>{let x0=0,y0=0,t0=0,on=false,drag=false;const inn=()=>lbx&&lbx.querySelector('.lbin');
 const reset=()=>{const i=inn();if(i){i.style.transform='';i.style.transition=''}if(lbx){lbx.style.opacity='';lbx.style.transition=''}};
 document.addEventListener('touchstart',e=>{on=lbOpen()&&!!e.target.closest('.lbx')&&e.touches.length==1;drag=false;if(!on)return;const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=performance.now()},{passive:true});
 document.addEventListener('touchmove',e=>{if(!on||RM.matches)return;const t=e.touches[0],dx=t.clientX-x0,dy=t.clientY-y0;
  if(!drag){if(Math.abs(dy)<8||Math.abs(dx)>Math.abs(dy)*.8)return;drag=true}const i=inn();if(!i)return;
  i.style.transition='none';i.style.transform=`translate3d(0,${dy.toFixed(1)}px,0) scale(${(1-Math.min(.12,Math.abs(dy)/1600)).toFixed(3)})`;lbx.style.transition='none';lbx.style.opacity=(1-Math.min(.6,Math.abs(dy)/320)).toFixed(3)},{passive:true});
 document.addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0,v=Math.abs(dy)/Math.max(1,performance.now()-t0);
  const close=Math.abs(dx)<Math.abs(dy)*.6&&(Math.abs(dy)>90||drag&&v>.6&&Math.abs(dy)>30);
  if(close){closeLB();setTimeout(reset,260);return}
  if(drag){const i=inn();if(i){i.style.transition='transform .24s cubic-bezier(.2,.8,.2,1)';i.style.transform=''}lbx.style.transition='opacity .24s';lbx.style.opacity='';setTimeout(reset,260)}drag=false},{passive:true})})();
