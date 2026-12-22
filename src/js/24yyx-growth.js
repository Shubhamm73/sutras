/* ---------- Growth he can see (G16, the 22 Dec round; DATA-SPEC 3.27) ----------
   You opens with one line on what grew this week, from what is already kept on the device: ideas read (lessons, poems,
   timeless ideas), words he looked up, and how far along his path he is. No score to chase and no streak to lose: the
   line only counts what he gained, and says nothing on a week with nothing yet. */
function growLine(){const wk=Date.now()-7*864e5;let ideas=0;
 for(const [id,ts] of Object.entries(rd||{})){if(+ts<wk)continue;const p=byId(id)||(typeof KN!='undefined'&&KN&&KN.get(id));if(p&&(p.q||p._tl||p.tp=='poem'||p._k=='lessons'||p._k=='poems'))ideas++}
 let words=0;try{const w=ls.get('dr_wseen',{});for(const v of Object.values(w||{}))if(+v>=wk)words++}catch(e){}
 const bits=[];if(ideas)bits.push(`<b>${ideas}</b> ${ideas==1?'idea':'ideas'} learned`);if(words)bits.push(`<b>${words}</b> new ${words==1?'word':'words'}`);
 try{const k=typeof pathOf=='function'&&pathOf();if(k&&k!=='off'&&typeof pathSteps=='function'){const st=pathSteps(k),dn=st.filter(p=>rd[p.id]).length;if(st.length&&dn)bits.push(`${esc(PATHS[k][0])} path <b>${dn}</b> of ${st.length}`)}}catch(e){}
 return bits.length?`<p class="ygrow"><span>This week</span>${bits.join('<i aria-hidden="true">·</i>')}</p>`:''}
{const _y=youHead;youHead=function(all){const h=_y.apply(this,arguments);const g=growLine();if(!g)return h;const i=h.indexOf('<div class="ytabs"');return i<0?h:h.slice(0,i)+g+h.slice(i)}}
globalThis.DR_GROW={line:growLine};
