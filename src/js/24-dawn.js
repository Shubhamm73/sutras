/* ---------- the first light. On the day's first opening the page is words and thread only; the thread runs from सूत्र down to the thing in
   the first picture, touches it, and the light opens from that point. The words never wait for it. A scroll or a tap brings the light at
   once, and later the same day the picture is simply there ---------- */
const DAWN=(()=>{let V=null,run=0,t0=0,T=0;
 /* put over the first picture before it is drawn. Not on a sad post, not under a post someone sent, not for readers who want no movement */
 const veil=a=>{stop();home.classList.remove('dawning');if(!a||RM.matches||SENT||FAKE&&!Q.has('dawn')||a._p&&a._p.mood=='grim'||ls.get('dr_lit','')===today()||scrollY>40)return;const s=$('.stage',a);if(!s)return;V=el('dawn','<i class="ir"></i><i class="sh"></i><i class="gl"></i>');V._s=s;s.append(V);home.classList.add('dawning');t0=performance.now();
  clearTimeout(T);T=setTimeout(()=>open(),3600)};
 const stop=()=>{run++;clearTimeout(T);if(V){V.remove();V=null}};/* the thread keeps its quicker step until the next page: a change now would throw it back */
 const on=()=>{const b=V&&$('.box',V._s);return b&&b._on};
 /* the thread is laid: watch its end until it reaches the foot of the thing (or half its way, where there is no thing) */
 const go=(S,d,foot)=>{if(!V||V._o)return;const me=++run,tl=$('.tl',S),P=YARN.flat(d).P;let k=P.length>>1;if(foot){let b=1e9;P.some((q,i)=>{const e=Math.hypot(q[0]-foot[0],q[1]-foot[1]);if(e<b){b=e;k=i}return b<5&&e>b+12})}const at=k/(P.length-1),p=P[k];V._p=p;
  const f=()=>{if(me!==run||!V||V._o)return;const u=1-parseFloat(getComputedStyle(tl).strokeDashoffset);if(u>=at-.01&&on()){open(p);return}requestAnimationFrame(f)};requestAnimationFrame(f)};
 const open=p=>{if(!V||V._o)return;const v=V,s=v._s,w=s.clientWidth;p=p||v._p||[w/2,s.clientHeight*.6];v._o=1;clearTimeout(T);ls.set('dr_lit',today());buzz(5);const[ir,sh,gl]=v.children,R=Math.max(w,s.clientHeight)*1.25;
  ir.style.cssText=`left:${p[0]-R}px;top:${p[1]-R}px;width:${2*R}px;height:${2*R}px`;gl.style.cssText=`left:${p[0]-w*.24}px;top:${p[1]-w*.24}px;width:${w*.48}px;height:${w*.48}px`;
  sh.animate([{opacity:1},{opacity:0}],{duration:150,fill:'both'});gl.animate([{opacity:0,transform:'scale(.2)'},{opacity:.95,transform:'scale(.8)',offset:.15},{opacity:0,transform:'scale(2.1)'}],{duration:900,easing:'ease-out',fill:'both'});
  ir.animate([{transform:'scale(1)',opacity:1},{transform:'scale(5)',opacity:1,offset:.42},{transform:'scale(14)',opacity:0}],{duration:1200,easing:'cubic-bezier(.3,.1,.3,1)',fill:'both'}).onfinish=()=>{if(V===v)stop();else v.remove()}};
 /* the reader goes on: the light is there at once */
 const quick=()=>{if(!V||V._q)return;const v=V;v._q=1;v._o=1;clearTimeout(T);ls.set('dr_lit',today());v.animate([{opacity:1},{opacity:0}],{duration:220,fill:'both'}).onfinish=()=>{if(V===v)stop()}};
 addEventListener('scroll',()=>{if(V&&scrollY>24)quick()},{passive:true});addEventListener('pointerdown',()=>{if(V&&!V._o&&performance.now()-t0>250)quick()},{passive:true});
 return{veil,go}})();
