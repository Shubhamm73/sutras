/* ---------- the fuller story, one tap away. It opens where the post stopped: the picture already opened, then everything there is to say ---------- */
const terms=t=>esc(t).replace(/\{([^{}|]{1,80})\|([^{}]{1,400})\}/g,(m,w,x)=>`<button class="tm" data-m="${x}">${w}</button>`);
const chartHTML=c=>{if(!c)return '';const cap=c.t?`<h3>${esc(c.t)}</h3>`:'';if(c.steps)return cap+`<ol class="steps">${c.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
 if(c.bars){const m=Math.max(...c.bars.map(b=>Math.abs(b[1])),1e-9);return cap+`<div class="bars">${c.bars.map(b=>`<div><span>${esc(b[0])}</span><b>${esc(b[2])}</b><i style="transform:scaleX(${Math.max(.012,Math.abs(b[1])/m).toFixed(3)})" class="${b[1]<0?'neg':''}${b[3]?' hi':''}"></i></div>`).join('')}</div>`}
 if(c.rows)return cap+`<table>${c.cols?`<tr>${c.cols.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>`:''}${c.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table>`;return ''};
const moreHTML=M=>M.map(m=>typeof m=='string'?`<p>${terms(m)}</p>`:m.q?`<div class="qa"><button class="q">${esc(m.q)}</button><p class="a" hidden>${terms(m.a)}</p></div>`:m.chart?chartHTML(m.chart):(m.h?`<h3>${esc(m.h)}</h3>`:'')+(m.li?`<ul>${m.li.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:Array.isArray(m.t)?m.t.map(x=>`<p>${esc(x)}</p>`).join(''):`<p class="${m.lead?'lead':m.v?'pre':''}">${esc(m.t)}</p>`)).join('');
const quizHTML=(p)=>{const q=p.q;if(!q)return '';const g=ST.guess[p.id];if(!q.o)return `<div class="qa"><button class="q">${esc(q.q)}</button><p class="a" hidden>${esc(q.w)}</p></div>`;
 return `<div class="quiz${g?' done':''}" data-quiz="${esc(p.id)}"><p class="qq">${esc(q.q)}</p>${q.o.map((o,i)=>`<button data-o="${i}" class="${g?(i==q.a?'ok':i==g.p?'no':''):''}">${esc(o)}</button>`).join('')}<p class="w"${g?'':' hidden'}>${esc(q.w)}</p></div>`};
const credit=h=>h?`<p class="cr">Photo: ${h.pg?`<a href="${esc(h.pg)}" target="_blank" rel="noopener noreferrer">${esc(h.by||'source')}</a>`:esc(h.by||'')}${h.lic?', '+esc(h.lic):''}</p>`:'';
function storyBody(p){if(p.L)return lessonBody(p);const n=ST.notes[p.id]&&ST.notes[p.id]._note,hl=ST.hl[p.id]&&Array.isArray(ST.hl[p.id]._hl)?ST.hl[p.id]._hl.map(h=>typeof h=='string'?h:h&&(h.t||h.x)||'').filter(Boolean):[];
 const fl=floorsOn(p),s2=MORE.second&&!fl?p.second:null,f=faceOf(p),W=wordsFor(p),more=`<div class="more">${moreHTML(p.more)}${quizHTML(p)}</div>`;const w=[p.who,p.work].filter(Boolean).join(', '),when=p.old?[p.when,TP[p.tp]&&TP[p.tp][0],/^\d{4}/.test(p.d)?dlong(p.d):''].filter(Boolean).join(' · '):'';
 return `<div class="stage"><div class="box"></div></div><div class="txt">${f?secHTML(f,1)+'<h3 class="hs1">The story you heard</h3>':''}<h2 class="top${f?'':big(p.top)}">${esc(p.top)}</h2>${when?`<p class="by">${esc(when)}</p>`:''}${movedHTML(p)}${W.length&&wordVerse(p.verse,W)||verseHTML(p.verse)}<div class="turn">${paras(p.turn)}</div>${p.verse&&p.verse.roman.length?`<div class="rom">${p.verse.roman.map(l=>`<span>${esc(l)}</span>`).join('')}</div>`:''}${p.verse&&p.verse.en?`<p class="en">${esc(p.verse.en)}${p.verse.tr?` <span>${esc(p.verse.tr)}</span>`:''}</p>`:''}
 ${s2&&!f?'':more}${p.line?`<p class="line${lineCls(p.line)}">${esc(p.line)}</p>`:''}${doHTML(p)}${s2&&!f?secHTML(s2)+(p.more.length?'<h3 class="hs1">And a little more</h3>'+more:''):''}${tryHTML(p.tr)}${realHTML(p.real)}${fl?'':looseHTML(p,1)}${n?`<button class="mynote" data-note>${esc(n)}</button>`:''}${hl.map(h=>`<p class="myhl">${esc(h)}</p>`).join('')}${actsHTML(p)}
 ${p.after?`<button class="aft" data-openid="p:${esc(p.after)}" data-after="${esc(p.after)}">Where this story was before</button>`:''}
 <div class="src">${w?`<p>${esc(w)}</p>`:''}${p.s.map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${esc(s[0])}</a>`).join('')}${credit(p.ph)}</div>${askHTML(p)}</div>`}
let opening=0;
/* ---- into the picture. A post tapped where its picture can be seen keeps it: the same drawn scene is carried over to the opened post, goes
   to its place there while what is left of its turn plays, and the words come in beside it. A finger to the right carries it back the same way,
   as far as the finger goes. It is never drawn twice and never off the screen, so there is no empty frame ---- */
function stepInto(host,p,sc){const box=host&&$('.box',host),st=box&&box.firstElementChild;if(RM.matches||!box||!box._on||box._busy||!st||!st.classList.contains('st')||st.classList.contains('w-none')||!st.getAnimations)return null;
 const r=box.getBoundingClientRect(),see=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);if(see<r.height*.4)return null;
 const turns=()=>st.getAnimations({subtree:true}).filter(x=>x instanceof CSSAnimation),P=turns().map(x=>x.effect&&x.effect.getComputedTiming().progress).filter(x=>x!=null),p0=P.length?Math.max(...P):1,o0=box._o;let e,b2,bg,bk,gone=0,M=null,Z=null,A=[],G=null;
 const tr=(a,b,k)=>`translate3d(${a.toFixed(2)}px,${b.toFixed(2)}px,0) scale(${k.toFixed(4)})`,W=()=>innerWidth,free=()=>box.isConnected&&box._on&&box._o===o0&&!box.firstElementChild;
 /* x: 0 open, a screen's width closed. The picture's own turn goes with it */
 const turn=x=>{const q=(p0-1)*clamp1(x/W());for(const a of A)try{a.currentTime=q*1000}catch(z){}},run=()=>{if(!M||!M.live)return;turn(M.now()[0]);requestAnimationFrame(run)};
 const geo=h=>{const q=b2.getBoundingClientRect();G={x:h.left-q.left,y:h.top-q.top,k:h.width/q.width,near:h.width>0&&q.bottom>30&&free()}};
 const parts=()=>{const w=W(),far=WIDE()&&matchMedia('(hover:hover)').matches?.3:1,g=G,words=x=>({transform:x?`translate3d(${(x*far).toFixed(2)}px,0,0)`:'none',opacity:(1-clamp1(x/w*1.5)).toFixed(3)}),L=[[bg,x=>({opacity:(1-clamp1(x/w*1.35)).toFixed(3)})]];
  for(const t of[$('.txt',e),...$$('.flo',e)]){const q=t.getBoundingClientRect();if(q.bottom>-40&&q.top<innerHeight+40)L.push([t,words])}
  L.push([b2,g.near?x=>{const q=clamp1(x/w);return{transform:q?tr(g.x*q,g.y*q,1+(g.k-1)*q):'none'}}:words]);if(bk)L.push([bk,x=>({opacity:(1-clamp1(x/w*2.2)).toFixed(3)})]);return L};
 const S={x:0,m:()=>M,open:l=>{e=l;b2=$('.box',e);bk=$('.bk',e);bg=el('bgk');e.prepend(bg);b2._p=p;b2._o=sc;b2._on=1;b2.style.transformOrigin='0 0';box.replaceChildren();b2.append(st);A=turns();A.forEach(a=>a.pause());geo(r);G.near=true;S.x=W();turn(S.x);S.go(0,0)},
  take:()=>{if(M&&M.live){S.x=M.stop()[0];turn(S.x)}return S.x},
  drag:x=>{S.x=x;if(!Z){geo(box.getBoundingClientRect());Z=parts()}for(const[q,f]of Z)Object.assign(q.style,f(x));turn(x)},
  go:(out,v=0)=>{const x=S.take();if(!Z){if(!x)geo(box.getBoundingClientRect());Z=parts()}S.x=out?W():0;M=SPRING(x,out?W()*1.12:0,v,out?16:17,Z,{lo:0,hi:W()});if(!out)M.f=()=>{Z=null;turn(0);if(bk)bk.style.opacity=''};run();return M},
  close:(fast,focus)=>{if(gone)return;gone=1;e.classList.add('go');const back1=free();
   const put=()=>{if(back1&&free()){/* taken away for a moment, so that the scroll moves it again and not this hand */st.style.display='none';st.offsetWidth;box.append(st);st.offsetWidth;st.style.display='';if(host._v!=null){const v=host._v;host._an0=null;host._v=undefined;turned(host,v)}}},fin=()=>{if(M)M.live=0;put();e.remove()};try{const b=focus();b&&b.isConnected&&b.focus({preventScroll:true})}catch(z){}
   if(fast){fin();return}
   if(!(M&&M.live&&M.to>0))S.go(1);
   /* read down past it: its own place has it back already, under the black that lifts */
   if(!G.near)put();M.f=fin;setTimeout(()=>{if(e.isConnected)fin()},1e3)}};
 return S}
function storyOpen(p,o={}){if(!p||performance.now()-opening<420)return;opening=performance.now();learnPosts([p]);if(p.L&&placeN(p))o={...o,from:null};if(!o.quiet)act3.open(p);buzz(6);const a=el('story m-'+p.mood+(p.L?' les v-'+p.L.voice:''));a.dataset.id=p.id;a._p=p;const sc=faceScene(p);COL(a,sc);a.innerHTML=storyBody(p);
 const S=stepInto(o.from,p,sc),e=layer('st0'+(S?' step':''),a,{label:p.top,quiet:o.next,...(S?{anim:0,step:S}:{}),...(p.L?{close:()=>lessonShut(e,p)}:{})});e.append(el('bk',ic('back'),'button'));$('.bk',e).setAttribute('aria-label','Back');$('.bk',e).onclick=back;
 floorsInto(e,p);const b=$('.box',a);b._p=p;/* the picture Home already drew is the same one: drawn again here once the page has come in, so opening costs nothing */
 if(S)S.open(e);else setTimeout(()=>fill(b,sc),RM.matches?0:120);if(p.L){e._from=S&&o.from;lessonIn(e,a,p,o);return e}const done=()=>a.getBoundingClientRect().bottom<innerHeight+160;let py=0;e._s.addEventListener('scroll',()=>{const s=e._s,y=s.scrollTop,bk=$('.bk',e);if(y<120||y<py-3)bk.classList.remove('off');else if(y>py+3)bk.classList.add('off');py=y;if(done())markRead(p)},{passive:true});setTimeout(()=>{if(e.isConnected&&done())markRead(p)},6000);return e}
/* one listener for everything that can be tapped */
document.addEventListener('click',async e=>{const T=e.target;if(T.closest('#nav,#sheet,#player,#toast'))return;
 const host=T.closest('[data-id]'),p=host&&host._p;let b;
 if(b=T.closest('[data-keep]'))return void(p&&keepTap(p,b));
 if(T.closest('[data-send]'))return void(p&&sendTap(p,T.closest('[data-send]')));
 if(T.closest('[data-older]'))return olderOpen();
 if(T.closest('[data-again]'))return location.reload();
 if(b=T.closest('.tm')){termTap(b);return}
 if(b=T.closest('.qa .q')){const a=b.nextElementSibling,on=a.hidden;a.hidden=!on;b.classList.toggle('on',on);if(on&&!RM.matches)a.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});buzz(5);return}
 if(b=T.closest('.quiz button')){quizTap(b);return}
 if(T.closest('[data-note]'))return void(p&&noteSheet(p));
 if(b=T.closest('[data-openid]')){const k=b.dataset.after,q=k?await byKey(k):await byId(b.dataset.openid,b.dataset.d);if(q)storyOpen(q);else toast('That one isn’t on this phone yet. Try again when you’re online.');return}
 if(T.closest('a,button,input,textarea,label'))return;
 const post=T.closest('article.post');if(post&&!pressed){const sel=String(getSelection()||'');if(sel.length>2)return;storyOpen(post._p,{from:post})}});
async function byKey(k){for(const i of['p:','x:','t:'])if(KNOW.has(i+k))return KNOW.get(i+k);for(const p of KNOW.values())if(p.key==k)return p;for(const d of (await index()).slice(0,40)){const x=await loadDay(d);if(!x)continue;learnPosts(x.posts);const p=x.posts.find(q=>q.key==k);if(p)return p}return (await library()).find(q=>q.key==k)||null}
/* a word explained where it stands */
function termTap(b){const o=b.nextElementSibling&&b.nextElementSibling.classList.contains('tmx')?b.nextElementSibling:null;$$('.tmx',b.closest('.txt')).forEach(x=>x.remove());$$('.tm.on').forEach(x=>x.classList.remove('on'));if(o)return;b.classList.add('on');const x=el('tmx',esc(b.dataset.m),'span');b.after(x);if(!RM.matches)x.animate([{opacity:0},{opacity:1}],{duration:200});buzz(4)}
async function quizTap(b){const z=b.closest('.quiz');if(z.classList.contains('done'))return;const p=await byId(z.dataset.quiz);if(!p||!p.q)return;const i=+b.dataset.o,ok=i==p.q.a;z.classList.add('done');$$('button',z).forEach((x,k)=>{if(k==p.q.a)x.classList.add('ok');else if(k==i)x.classList.add('no')});const w=$('.w',z);w.hidden=false;if(!RM.matches)w.animate([{opacity:0},{opacity:1}],{duration:260});ST.guess[p.id]={p:i,ok:ok?1:0,at:Date.now()};saveST('guess');const d=obj(ls.get('dr_done',{}));if(ok){d[today()]=(d[today()]||0)+1;ls.set('dr_done',d)}buzz(ok?[8,40,8]:12)}
/* ---- press and hold a post: a note, or not for me ---- */
let pressed=false;{let t=0,x=0,y=0;const off=()=>{clearTimeout(t);t=0};
 document.addEventListener('pointerdown',e=>{pressed=false;const a=e.target.closest('article.post');if(!a||e.button||e.target.closest('button,a'))return;x=e.clientX;y=e.clientY;t=setTimeout(()=>{t=0;pressed=true;buzz(14);holdSheet(a)},480)},{passive:true});
 document.addEventListener('pointermove',e=>{if(t&&(Math.abs(e.clientX-x)>9||Math.abs(e.clientY-y)>9))off()},{passive:true});for(const k of['pointerup','pointercancel','scroll'])document.addEventListener(k,off,{passive:true,capture:true});
 document.addEventListener('contextmenu',e=>{const a=e.target.closest('article.post');if(a&&!e.target.closest('a')){e.preventDefault();if(!pressed&&!sheetOn()){pressed=true;holdSheet(a)}setTimeout(()=>pressed=false,60)}})}
function holdSheet(a){const p=a._p,n=ST.notes[p.id];sheetUp(`<p class="sq">${esc(p.top)}</p><button class="so" data-k="n">${ic('note')}<span>${n?'Change your note':'Write a note'}</span></button><button class="so" data-k="x">${ic('nope')}<span>Not for me</span></button>`,b=>{b.onclick=e=>{const k=e.target.closest('[data-k]');if(!k)return;pressed=false;if(k.dataset.k=='n'){sheetClose(1);history.back();setTimeout(()=>noteSheet(p),30)}else{sheetOff();notForMe(a)}}})}
function notForMe(a){const p=a._p;ST.hid[p.id]=Date.now();saveST('hid');act3.nope(p);buzz(8);
 const h=a.offsetHeight,y=a.getBoundingClientRect().top;const gone=()=>{a.style.display='none';if(y<0)scrollBy(0,-Math.min(h,-y))};
 if(RM.matches)gone();else{const k=a.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'});k.onfinish=()=>{gone();k.cancel()}}
 toast('Fewer like this one.','Undo',()=>{a.style.display='';delete ST.hid[p.id];saveST('hid');learn(p,5)})}
function noteSheet(p){const n=ST.notes[p.id];sheetUp(`<p class="sq">${esc(p.line||p.top)}</p><textarea maxlength="600" rows="4" placeholder="What does it make you think of?" aria-label="Your note">${esc(n&&n._note||'')}</textarea><div class="sr">${n?'<button data-k="d">Remove</button>':''}<button data-k="s" class="go">Save</button></div>`,b=>{const t=$('textarea',b);setTimeout(()=>{t.focus();t.setSelectionRange(t.value.length,t.value.length)},RM.matches?0:290);
  b.onclick=e=>{const k=e.target.closest('[data-k]');if(!k)return;const v=t.value.trim();if(k.dataset.k=='s'&&v)ST.notes[p.id]={...slim(p),id:p.id,_note:v.slice(0,600),_at:Date.now()};else delete ST.notes[p.id];saveST('notes');sheetOff();learn(p,k.dataset.k=='s'&&v?2:0);toast(k.dataset.k=='s'&&v?'It’s in your book.':'Note removed.');
   $$('.story').forEach(s=>{if(s._p.id==p.id){const m=$('.mynote',s),q=ST.notes[p.id];if(m&&q)m.textContent=q._note;else if(m)m.remove();else if(q)$('.acts',s).before(Object.assign(el('mynote',esc(q._note),'button'),{}));const z=$('.mynote',s);if(z)z.dataset.note=''}})}})}
