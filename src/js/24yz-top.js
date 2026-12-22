/* ---------- The top of For you: the first post within the first screen (his ask, 20 Dec night: "now there is a whole pile
   of things, then the post started. It is just ruining the whole hook") ----------
   Above the first post sit only the briefing row and the Morning stories strip (and, after 10 pm, the one-line calm note).
   The filter chips and "How long have you got?" fold into two small buttons on the briefing row; everything else that the
   upgrades of 20 Dec put on top moves between the posts, each in a fixed place:
     before post 1  the day's Wait, what? fact (placed by the plan, 24yyz-plan.js), so the day opens on a surprise
     after post 1   Pick up where you left off
     after post 3   One thing to understand today (G22, 22 Dec: the newcomer start for everyone; before, One thing came
                    first and opened the day heavy), then You wrote this (a highlight or note from a week or more ago, 24yyw)
     after post 5   the Sunday card (short: biggest story, 3 ideas to keep, one line)
     after post 7   Daily recall
     after post 9   Make a call (and a resolved call)
   A list shorter than that puts what is left after its last post. Only For you on "All" is arranged; a filter keeps its own
   page. This runs after every other For you wrapper (24yz sorts after 24yy), so it sees the whole top. DATA-SPEC 3.4 and 8. */
const FTOP={chips:false,tsel:false,slots:null};
const FT_SLOT=[['.onec',2],['.half',0],['.ywc',2],['.wkd-card',4],['.drec',6],['.callres',8],['.callc',8]];
const FT_KEEP=['section.lcard','.mstor','.calm','.ffc','.tsel'];
const ftIco={flt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
 clk:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 8v4l3 2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'};
/* G27: tomorrow's question under the date, the same one the end of the day shows (teasePick, 24y-more.js), so the day
   opens with a question it will answer tomorrow; it appears once the library of timeless cards has loaded */
const ftTmr=()=>{try{const q=typeof teasePick=='function'?teasePick():null;return q&&q.ask&&q.ask.q?q.ask.q:''}catch(e){return ''}};
function ftTmrIn(lc){const m=lc.querySelector('.lmeta');if(!m||m.querySelector('.ltm'))return false;const t=ftTmr();if(!t)return false;
 m.insertAdjacentHTML('beforeend',`<span class="ltm"><b>Tomorrow:</b> ${esc(t)}</span>`);return true}
{const _r=render;render=function(){const x=_r.apply(this,arguments);if(state.f==='all'){let n=0;const go=()=>{const lc=fin.querySelector(':scope > section.lcard');if(!lc||lc.querySelector('.ltm'))return;if(!ftTmrIn(lc)&&++n<8)setTimeout(go,900)};go()}return x}}
const ftLim=()=>{const l=typeof tlimGet=='function'?+tlimGet()||0:0;return l?l+' min':'No limit'};
function ftTools(){return `<span class="ltools"><button type="button" class="ltb${FTOP.tsel?' on':''}" data-ftog="tsel" aria-expanded="${FTOP.tsel}" aria-label="How long have you got? ${ftLim()}">${ftIco.clk}${typeof tlimGet=='function'&&+tlimGet()?`<span>${ftLim()}</span>`:''}</button><button type="button" class="ltb${FTOP.chips?' on':''}" data-ftog="chips" aria-expanded="${FTOP.chips}" aria-label="Show only">${ftIco.flt}</button></span>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);FTOP.slots=null;
 if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||typeof r.head!='string')return r;
 const box=document.createElement('div');box.innerHTML=r.head;const slots={};
 for(const [sel,at] of FT_SLOT)box.querySelectorAll(':scope > '+sel).forEach(el=>{(slots[at]=slots[at]||[]).push(el.outerHTML);el.remove()});
 const lc=box.querySelector(':scope > section.lcard');if(lc&&!lc.querySelector('.ltools'))lc.insertAdjacentHTML('beforeend',ftTools());
 if(lc)ftTmrIn(lc);
 const ch=box.querySelector(':scope > .ffc'),ts=box.querySelector(':scope > .tsel');
 if(ch){ch.classList.toggle('ftc',true);ch.hidden=!FTOP.chips}if(ts){ts.classList.toggle('ftc',true);ts.hidden=!FTOP.tsel}
 /* order: briefing row, the folded chips and time chooser right under it, Morning stories, the night note */
 const ord=['section.lcard','.ffc','.tsel','.mstor','.calm'];let h='';
 for(const s of ord){const el=box.querySelector(':scope > '+s);if(el){h+=el.outerHTML;el.remove()}}
 /* anything else a wrapper put on top stays, after the strip */
 for(const el of [...box.children])h+=el.outerHTML;
 r.head=h;FTOP.slots=Object.keys(slots).length?slots:null;return r}}
{const _p=post;post=function(p,i){const h=_p(p,i);const S=FTOP.slots;if(!S||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||!p)return h;
 const at=LIST.indexOf(p);if(at<0)return h;const take=k=>{const v=S[k];if(!v)return '';delete S[k];return v.join('')};
 let pre=at===0?take(-1):'',post2=take(at);
 if(at===LIST.length-1)for(const k of Object.keys(S).map(Number).sort((a,b)=>a-b))post2+=take(k);
 return pre+h+post2}}
/* the two small buttons: open the chips or the time chooser in place, no redraw, with a soft open */
dev.addEventListener('click',e=>{const b=e.target.closest('[data-ftog]');if(!b)return;e.stopPropagation();e.preventDefault();
 const k=b.dataset.ftog,on=!FTOP[k];FTOP[k]=on;b.classList.toggle('on',on);b.setAttribute('aria-expanded',on);
 const el=fin.querySelector(k=='chips'?'.ffc.ftc':'.tsel.ftc');if(!el)return;el.hidden=!on;
 if(on&&!RM.matches)try{el.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(x){}
 if(typeof buzz=='function')buzz(4)},true);
dev.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('[data-ftog]'))e.stopPropagation()},true);
