/* ---------- Weekend tilt (Shubham, 19 Dec, his second list; DATA-SPEC 3.19) ----------
   On Saturday and Sunday (the reader's own clock) For you leans to the slower reading: after the first two news or world
   stories, timeless ideas, science and nature, history and series parts come forward; nothing is dropped, and pacing
   (24yhp-pace.js, which runs after this) still keeps hard news apart. */
const WKND=()=>{const d=new Date().getDay();return d===0||d===6};
const LEAN=c=>c&&(c._tl||c.arc||['phys','chem','envs','mnat','anim','hist','how','big','story','nature','words','philo','wis','veda'].includes(c.tp)||c._k=='poems');
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(state.f!='all'||!r||!Array.isArray(r.list)||!WKND()||(typeof FF!='undefined'&&FF!='all'))return r;
 const L=r.list,hard=c=>c&&(c._k=='news'||c._k=='world'),head=[],lean=[],rest=[],carried=[];let nh=0;
 for(const c of L){if(CY.has(c.id)){carried.push(c);continue}if(hard(c)&&nh<2){head.push(c);nh++}else if(LEAN(c))lean.push(c);else rest.push(c)}
 r.list=[...head,...lean,...rest,...carried];r.wknd=1;return r}}
