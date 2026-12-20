/* ---------- N5 Words I learned (gloss) and N9 How it works in 4 frames (frames) ---------- */
let words=ls.get('dr_words',{});if(!words||typeof words!='object')words={};
function glossMapOf(p){const m=new Map();if(!p)return m;
 if(Array.isArray(p.gloss))for(const g of p.gloss)if(Array.isArray(g)&&g[0]&&g[1])m.set(String(g[0]).trim().toLowerCase(),[String(g[0]).trim(),String(g[1]).trim(),String(g[2]||'').trim()]);
 if(p.term&&p.term.w&&p.term.m&&!m.has(p.term.w.toLowerCase()))m.set(p.term.w.toLowerCase(),[p.term.w,p.term.m,'']);
 if(p.xp&&Array.isArray(p.xp.terms))for(const t of p.xp.terms)if(Array.isArray(t)&&t[0]&&t[1]&&!m.has(String(t[0]).toLowerCase()))m.set(String(t[0]).toLowerCase(),[String(t[0]),String(t[1]),'']);
 return m}
function wireGloss(p){if(!p||state.det!==p)return;const M=glossMapOf(p);if(!M.size)return;
 dp.querySelectorAll('.dbody mark.ky').forEach(mk=>{const tx=mk.textContent.trim().toLowerCase();const g=M.get(tx);if(!g)return;
  mk.classList.add('ky-gl');mk.setAttribute('role','button');mk.tabIndex=0;mk.dataset.glt=g[0];mk.dataset.glm=g[1];mk.dataset.gle=g[2];mk.dataset.glf=p.id;mk.setAttribute('aria-label','Definition of '+g[0])})}
function ipkShowGloss(el){const term=el.dataset.glt,mean=el.dataset.glm,ex=el.dataset.gle,fid=el.dataset.glf||'',k=slug(term);
 const kept=!!words[k];
 ipk.style.cssText=vars(TOP[(state.det&&state.det._k)||'lessons']||TOP.lessons);
 ipk.innerHTML=`<div class="ipm"><span class="av">${ic('bulb')}</span><small>Word note</small></div><b>${esc(term)}</b><p>${esc(mean)}</p>${ex?`<p class="ipex">${esc(ex)}</p>`:''}<button type="button" class="ipg ipkeep${kept?' on':''}" data-wkeep="${esc(k)}" data-wt="${esc(term)}" data-wm="${esc(mean)}" data-we="${esc(ex)}" data-wf="${esc(fid)}">${kept?'Kept in You':'Keep word'}</button>`;
 ipk.hidden=false;ipkAt=el;el.classList.add('on');buzz(6);
 const r=el.getBoundingClientRect(),W=Math.min(340,innerWidth-24),h=ipk.offsetHeight,x=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2)),below=r.bottom+10+h<innerHeight-12;
 ipk.style.width=W+'px';ipk.style.left=x+'px';ipk.style.top=(below?r.bottom+10:Math.max(12,r.top-10-h))+'px';
 requestAnimationFrame(()=>ipk.classList.add('on'));if(typeof ovPush=='function')ovPush('ipk')}
dp.addEventListener('click',e=>{const mk=e.target.closest('mark.ky-gl');if(!mk)return;e.stopPropagation();e.preventDefault();if(ipkAt===mk){ipkHide();return}ipkHide();ipkShowGloss(mk)},true);
dp.addEventListener('keydown',e=>{const mk=e.target.closest&&e.target.closest('mark.ky-gl');if(mk&&(e.key=='Enter'||e.key==' ')){e.preventDefault();ipkHide();ipkShowGloss(mk)}});
ipk.addEventListener('click',e=>{const b=e.target.closest('[data-wkeep]');if(!b)return;e.stopPropagation();
 const k=b.dataset.wkeep;
 if(words[k]){delete words[k];b.classList.remove('on');b.textContent='Keep word';toast('Removed from Words you learned')}
 else{words[k]={t:b.dataset.wt,m:b.dataset.wm,e:b.dataset.we,from:b.dataset.wf,at:Date.now()};b.classList.add('on');b.textContent='Kept in You';toast('Saved under You · Words you learned')}
 ls.set('dr_words',words);buzz(6)},true);
{const _o=open;open=function(p,how){_o(p,how);if(p)setTimeout(()=>idle(()=>wireGloss(p)),360)}}
dp.addEventListener('click',e=>{if(e.target.closest('.lvb button[data-lvl]')&&state.det){const p=state.det;setTimeout(()=>wireGloss(p),60)}});

/* N9: How it works in 4 frames — reuses 15t-line-kit.js icon/drawing primitives, still under Calm motion */
function frameSVG(p,i,cap){const icName=(typeof LSUBJ!='undefined'&&LSUBJ[p.tp])||'bulb';
 const prog=[0,1,2,3].map(k=>`<path d="${lCirc(100+k*53,26,9)}" fill="${k===i?'var(--ac)':'none'}" stroke="${k<=i?'var(--ac)':'var(--fg)'}" stroke-opacity="${k<=i?1:.35}" stroke-width="1.5"/>`+lT(100+k*53,30,String(k+1),{fs:10,fw:800,f:k===i?(isLt()?'#fefefe':'#0a0b0d'):'var(--fg)',op:k<=i?1:.7})+(k<3?`<path d="M${112+k*53} 26H${141+k*53}" stroke="${k<i?'var(--ac)':'var(--fg)'}" stroke-opacity="${k<i?1:.25}" stroke-width="1.4"/>`:'')).join('');
 const body=lBack({id:(p.id||'f')+i,k:'lesson'},0,148)+prog+lIcon(icName,30,62,2,{d:0,w:1.6})+lTL(102,82,lWrap(cap,13.5,232,4),18,{fs:13.5,fw:700,a:'start',mw:232});
 return `<svg class="art fexps" viewBox="0 0 360 148" role="img" aria-label="Frame ${i+1} of 4: ${esc(cap)}">${body}</svg>`}
function framesHTML(p){const F=p.frames;if(!Array.isArray(F)||F.length!==4)return '';
 const data=JSON.stringify(F);
 return `<div class="fexp" data-fi="0" data-fid="${esc(p.id)}" data-fcaps="${esc(data)}" style="${vars(TOP[p._k]||TOP.lessons)}"><div class="fexpg" role="button" tabindex="0" aria-label="Advance to next frame">${frameSVG(p,0,F[0])}</div><div class="fexpc"><div class="fexpd" role="tablist" aria-label="Frames">${[0,1,2,3].map(k=>`<button type="button" role="tab" aria-selected="${k===0}" data-fgo="${k}" class="${k===0?'on':''}">${k+1}</button>`).join('')}</div><button type="button" class="fexpn" data-fnext="1">Next frame ›</button></div></div>`}
function fxGo(box,i){let F=[];try{F=JSON.parse(box.dataset.fcaps||'[]')}catch(e){return}if(F.length!==4)return;
 i=((i|0)%4+4)%4;box.dataset.fi=String(i);const p=byId(box.dataset.fid)||state.det||{tp:'how',id:'f'};
 const g=box.querySelector('.fexpg');if(g)g.innerHTML=frameSVG(p,i,F[i]);
 box.querySelectorAll('[data-fgo]').forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',String(k===i))});buzz(4)}
dp.addEventListener('click',e=>{const box=e.target.closest('.fexp');if(!box)return;
 const go=e.target.closest('[data-fgo]');if(go){e.stopPropagation();fxGo(box,+go.dataset.fgo);return}
 if(e.target.closest('[data-fnext]')||e.target.closest('.fexpg')){e.stopPropagation();fxGo(box,(+box.dataset.fi|0)+1)}},true);
