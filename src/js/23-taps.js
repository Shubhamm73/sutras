
/* ---------- taps ---------- */
dev.addEventListener('click',e=>{const T=e.target;
 if(r6tap(T,e))return;
 if(wTap(T))return;
 const f=T.closest('[data-f]');if(f){setF(f.dataset.f);return}
 if(T.closest('.mmgo,.mm')){const m=fin.querySelector('.smap');if(m)scrollTo({top:m.getBoundingClientRect().top+PG.scrollTop-(hdr.offsetHeight||56)-8,behavior:beh()});return}
 if(T.closest('.inst')){install();return}
 if(T.closest('.newp')){takePending();return}
 if(T.closest('.fs')){const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else d.requestFullscreen&&d.requestFullscreen().catch(()=>{});return}
 const yt=T.closest('[data-yt]');if(yt){state.yt=yt.dataset.yt;render(true);return}
 const lb=T.closest('[data-lib]');if(lb){const k=lb.dataset.lib;state.lib=k;if(/^\d{4}-/.test(k)&&k!==state.data.date&&!state.days[k]){render(true);loadDay(k).then(()=>{if(state.f=='archive'&&state.lib===k)render(true)})}else render(true);return}
 const vb=T.closest('.vzb,.dp .vz');if(vb){const b=vb.classList.contains('vzb')?vb:vb.nextElementSibling;const t=b&&b.classList.contains('vzb')?b.nextElementSibling:null;if(t){const o=t.hidden;t.hidden=!o;b.setAttribute('aria-expanded',String(o));b.querySelector('span').textContent=o?'Hide the exact figures':'Show the exact figures'}return}
 if(T.closest('.back')){closeP();return}
 const host=T.closest('[data-id]'),p=host&&host.dataset.id!=='cover'?byId(host.dataset.id):null;
 const rb=T.closest('.act.rd');if(rb){const q=T.closest('.dp')?state.det:p;if(q)toggleRead(q,rb);return}
 const lv=T.closest('.act.lv');if(lv){const q=T.closest(".dp")?state.det:p;if(q)toggleLike(q,lv);return}
 const sv=T.closest('.act.sv');if(sv){const q=T.closest('.dp')?state.det:p;if(q)toggleSave(q,sv);return}
 const sh=T.closest('.act.sh');if(sh){const q=T.closest('.dp')?state.det:p;if(q)(typeof sharePic=='function'?sharePic(q):share(q));return}
 const qb=T.closest('.quiz button');if(qb){answer(qb);return}
 if(T.closest('.dp .act.qz')){jumpTo(dp.querySelector('#qz'));return}
 const ch=T.closest('.prog button');if(ch){jumpTo(dp.querySelector(`.dsec[data-s="${ch.dataset.s}"]`));return}
 const ms=T.closest('[data-msel]');if(ms){mapSelect(ms.dataset.msel);return}
 if(T.closest('[data-mall]')){mapSelect(null);return}
 const mg=T.closest('[data-mgo]');if(mg){const q=byKey[mg.dataset.mgo];if(q)open(KN.get(q.id)||q);return}
 const go=T.closest('[data-go]');if(go){const q=byId(go.dataset.go);if(q){dp.classList.add('swap');setTimeout(()=>{dp.classList.remove('swap');open(q)},200)}return}
 const fg=T.closest('figure.md,figure.phf');if(fg&&!fg.closest('.lbx,.box')&&!T.closest('a,button,[data-msel],[data-mall],[data-mgo],[data-go],.vzb')&&(T.closest('.dp')||p&&!T.closest('.post.mkc'))){openLB(fg,T.closest('.dp')?state.det:p);return}
 if(T.closest('a'))return;
 const tod=T.closest('[data-tod]');if(tod){const id=tod.dataset.tod,k=tod.dataset.todk;if(k=='wow'||k=='meme'){const go=()=>{const sel=k=='wow'?`.wowc[data-wid="${CSS.escape(id)}"]`:`.memc[data-mid="${CSS.escape(id)}"],.memc`;const el=fin.querySelector(sel);if(el)el.scrollIntoView({block:'center',behavior:beh()})};if(state.f!='all'){setF('all');setTimeout(go,80)}else go();return}const q=byId(id)||KN.get(id);if(q)open(q);return}
 if(T.closest('.sres [data-id],.rail [data-id]')&&p){open(p);$('.sres').hidden=true;return}
 if(p&&!T.closest('.dp'))open(p,T.closest('.qz')?'quiz':T.closest('.nb')?'num':'')});
dev.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.dataset&&e.target.dataset.msel){e.preventDefault();mapSelect(e.target.dataset.msel);return}if(e.key=='Enter'&&e.target.classList&&e.target.classList.contains('post')){const p=byId(e.target.dataset.id);if(p)open(p)}});
addEventListener('keydown',e=>{if(e.key=='Escape'){if(lbOpen())closeLB();else if(state.det)closeP()}});
/* swipe back from the left edge lives in 24p-feel.js: the page follows the finger */
