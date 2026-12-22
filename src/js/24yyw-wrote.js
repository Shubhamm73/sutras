/* ---------- You wrote this (G15, the 22 Dec round; DATA-SPEC 3.27) ----------
   What he marks and writes is the part of Sutras that is most his (the IKEA effect), and a line seen again a week later is
   kept far better than one never seen again (spacing). So once a day, between the posts (after the third, through FT_SLOT
   in 24yz), one of his own highlights or notes from 6 to 30 days ago comes back, oldest first, each one once: "You wrote
   this" or "You marked this", the post it came from, and Open. Nothing new is kept; it reads dr_hl and dr_notes, and
   remembers which lines came back (dr_ywt) so none comes twice. Share and Hide work as on the other boxes. */
let ywt=ls.get('dr_ywt',{});if(!ywt||typeof ywt!='object'||Array.isArray(ywt))ywt={};
function ywPick(){const td=today();for(const [k,v] of Object.entries(ywt))if(v===td)return k;
 const now=Date.now(),lo=now-30*864e5,hi=now-6*864e5,c=[];
 for(const [id,n] of Object.entries(notes||{}))if(n&&n._note&&n._at>=lo&&n._at<=hi&&!ywt['n:'+id])c.push(['n:'+id,n._at]);
 for(const [id,h] of Object.entries(hls||{}))if(h&&Array.isArray(h._hl)&&h._hl.length&&h._at>=lo&&h._at<=hi&&!ywt['h:'+id])c.push(['h:'+id,h._at]);
 if(!c.length)return null;c.sort((a,b)=>a[1]-b[1]);const k=c[0][0];ywt[k]=td;const ks=Object.keys(ywt);if(ks.length>800)ks.slice(0,ks.length-800).forEach(x=>delete ywt[x]);ls.set('dr_ywt',ywt);return k}
function ywB(){const k=ywPick();if(!k||(typeof HBX!='undefined'&&HBX.has('yw:'+k)))return '';const id=k.slice(2),isN=k[0]=='n',src=isN?notes[id]:hls[id];if(!src)return '';
 const line=isN?src._note:String(src._hl[0]||''),t=TOP[src._k]||TOP.lessons;if(!line)return '';const when=dayName(ymd(new Date(src._at)));
 return `<div class="ywc" style="${vars(t)}"><div class="av">${ic(isN?'note':'bulb')}</div><div class="pb"><div class="btg"><span>${isN?'You wrote this':'You marked this'} · ${esc(when)}</span></div><p class="ywl">${esc(String(line).slice(0,240))}</p><button type="button" class="lk ywo" data-hopen="${esc(id)}"><span><small>From</small><b>${esc(String(src.t||'').replace(/\*/g,'').slice(0,90))}</b></span></button>${typeof bxActs=='function'?bxActs('yw:'+k):''}</div></div>`}
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);if(!r||state.f!=='all'||(typeof FF!='undefined'&&FF!=='all')||typeof r.head!='string')return r;
 if(typeof NW!='undefined'&&NW.on)return r;const b=ywB();if(b)r.head+=b;return r}}
globalThis.DR_WROTE={pick:ywPick};
