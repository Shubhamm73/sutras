/* ---- unread posts from earlier days stay on For you (his ask, 18 Dec; DATA-SPEC 3.4) ----
   compose (18) puts every unread lesson, verse and poem from an earlier edition after today's posts and marks it in CY;
   the card says "From 17 Dec" (whenOf in 16) and a quiet line opens the run. Read one and it leaves For you for good;
   it stays in History under its own day. News, markets and world stories never carry over. */
let CYF=null;
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);CYF=null;
  if(state.f=='all'&&r&&r.list){const f=r.list.find(p=>p&&CY.has(p.id));if(f)CYF=f.id}return r}}
{const _p=post;post=function(p,i){const h=_p(p,i);if(!p||p.id!==CYF)return h;
  return `<div class="cyhd" role="separator"><b>Back for review</b><span>A few ideas from earlier days.</span></div>`+h}}
{const _m=markRead;markRead=function(p,on=true){const r=_m(p,on);if(r&&!on&&p&&p.d&&CDONE[p.d]){delete CDONE[p.d];ls.set('dr_cdone',CDONE)}return r}}
