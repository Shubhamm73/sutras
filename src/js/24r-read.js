
/* ---------- read posts leave For you; the rest are shuffled (Shubham, 18 Dec) ----------
   A post is read when it is opened and its last part has been on screen (with the story open for at least 2.5 s),
   or when its check button is tapped. Read posts never come back to For you, on that day or any other; History
   keeps them by day (and under its Read chip). The unread posts on For you come in a new order each time the app
   is opened (a new session), and again on coming back after 30 minutes away while near the top of the list.
   The order holds while the app stays open, so nothing jumps under the reader's thumb. */
const READ_MS=2500;
function rdBtns(p){dev.querySelectorAll('.act.rd').forEach(x=>{const host=x.closest('[data-id]');if(host&&host.dataset.id===p.id||x.closest('.dp')&&state.det===p){const on=!!rd[p.id];x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);x.setAttribute('aria-label',on?'Mark as unread':'Mark as read');const s=x.querySelector('span');if(s)s.textContent=x.closest('.mka')?(on?'Done':'Mark read'):(on?'Read':'Mark read')}});if(typeof renderOutline=='function')renderOutline()}
/* the card folds away: it fades first (on the compositor), then its space closes; the list never jumps */
function dropCard(p){if(state.f!=='all')return;const el=fin.querySelector(`.post[data-id="${CSS.escape(p.id)}"]`),bs=fin.querySelector(`.mkbs[data-sid="${CSS.escape(p.id)}"]`);
 LIST=LIST.filter(x=>x.id!==p.id);state.posts=state.posts.filter(x=>x.id!==p.id);if(!el){bs&&bs.remove();return}
 const done=()=>{if(!el.isConnected)return;visIO.unobserve(el);nearIO.unobserve(el);farIO.unobserve(el);vis.delete(el);if(curEl===el){curEl=null;curP=null}el.remove();bs&&bs.isConnected&&bs.remove();if(typeof refreshEod=='function')refreshEod();if(!LIST.length)render(true);else pickCur()};
 if(RM.matches){done();return}
 el.style.height=el.offsetHeight+'px';el.classList.add('rdgo');if(bs){bs.style.height=bs.offsetHeight+'px';bs.classList.add('rdgo')}
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('rdgo2');bs&&bs.classList.add('rdgo2');setTimeout(done,460)}))}
function toggleRead(p,b){const on=!rd[p.id];markRead(p,on);rdBtns(p);hdrStats();
 b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');
 if(on&&!b.closest('.dp')&&state.f==='all'){dropCard(p);toast('Marked as read. It stays in History.',()=>{markRead(p,false);render(true)})}
 else toast(on?'Marked as read':'Marked as unread')}
/* read means he got it (22 Dec, his item 3): the end of a story is its last part that teaches, not the links after it
   (Wander on, The series). A lesson's question now comes first (G8), so answering it alone doesn't make it read. */
const NOTEACH=/^(wander on|next|related|the series|sources)$/i;
function teachLast(){const S=[...dp.querySelectorAll('.dsec')];for(let i=S.length-1;i>=0;i--){const h=S[i].querySelector('h4');const t=h?h.textContent.replace(/^\d+/,'').trim():'';if(!NOTEACH.test(t))return S[i]}return S[S.length-1]||null}
function teachEndY(b){const l=teachLast();if(!l)return b.scrollHeight;return l.getBoundingClientRect().bottom-b.getBoundingClientRect().top+b.scrollTop}
/* reading to the end of the full story */
let rdIO=null,rdT=0;
/* the watch starts after the slide-in, so opening a story does no extra work in the frames that move it */
{const _o=open;open=function(p,how){_o(p,how);rdIO&&rdIO.disconnect();rdIO=null;clearTimeout(rdT);if(!p||rd[p.id])return;const t0=performance.now();
 const mark=()=>{if(state.det!==p||rd[p.id])return;markRead(p);rdBtns(p);rdIO&&rdIO.disconnect()};
 rdT=setTimeout(()=>{if(state.det!==p||rd[p.id])return;const body=dp.querySelector('.dbody'),last=teachLast();if(!body||!last)return;
  rdIO=new IntersectionObserver(es=>{const e=es[es.length-1];clearTimeout(rdT);if(!e.isIntersecting)return;const left=READ_MS-(performance.now()-t0);if(left<=0)mark();else rdT=setTimeout(mark,left)},{root:body,threshold:.5});rdIO.observe(last)},700)}}
{const _c=closeP;closeP=function(silent){const p=state.det;rdIO&&rdIO.disconnect();clearTimeout(rdT);_c(silent);if(p&&rd[p.id]&&state.f==='all'&&LIST.some(x=>x.id===p.id))setTimeout(()=>{if(!state.det)dropCard(p)},420)}}
/* R5: feed holds still for the day — no reshuffle/redraw on visibility return */
