/* ---------- Harder questions where he is ready, and missed ideas back in a new form (G12, the 22 Dec round; DATA-SPEC 3.27) ----------
   Recall beats recognition (retrieval practice): picking from three choices is easier than bringing the answer up
   yourself. So a question shows its choices only after a tap ("Show the choices") when
     - the topic is one he knows: 4 or more right answers in it and at least 80% of his answers right (prof.t r and w), or
     - the card is a review (an idea he missed or saw 1, 3, 7 or 21 days ago, 18 and 21-save-share-quiz.js): it comes back
       as a fresh question to answer from memory, not as the card he already answered.
   A new reader and an unknown topic see the choices at once, as before. Nothing here needs a new field in a day file. */
/* right twice in a row on a topic also counts as ready (the plan of 22 Dec: "right twice in a row: the topic's next cards
   start at Simple, the quiz gets harder"; G33, 23 Dec): dr_rstk keeps each topic's run of right answers, and a wrong
   answer sets it back to 0 */
let rstk=ls.get('dr_rstk',{});if(!rstk||typeof rstk!='object'||Array.isArray(rstk))rstk={};
{const _u=revUpdate;revUpdate=function(id,ok){_u(id,ok);try{const p=byId(id);if(p&&p.tp){rstk[p.tp]=ok?(rstk[p.tp]|0)+1:0;ls.set('dr_rstk',rstk)}}catch(e){}}}
const rcKnown=tp=>{if(tp&&(rstk[tp]|0)>=2)return true;const s=tp&&prof.t[tp];if(!s)return false;const r=s.r||0,w=s.w||0;return r>=4&&r/(r+w)>=.8};
const rcOn=p=>!!p&&((p._rev&&!(typeof NW!='undefined'&&NW.on))||rcKnown(p.tp));
{const _g=guessHTML;guessHTML=function(p,opts){if(!rcOn(p))return _g.apply(this,arguments);const id=p&&p.id,old=id&&guesses[id];
 /* a review asks again: yesterday's answer is set aside for the drawing (it stays saved until he answers again) */
 const again=p._rev&&old&&old.at&&new Date(old.at).toDateString()!==new Date().toDateString();if(again)delete guesses[id];
 let h;try{h=_g.apply(this,arguments)}finally{if(again)guesses[id]=old}
 if(/gfdone/.test(h.slice(0,200))||!/class="gfos"/.test(h))return h;
 const lab=p._rev?'Back again · from memory':'Recall first';
 return h.replace('<small class="gft">Guess first</small>',()=>`<small class="gft">${lab}</small>`)
  .replace('<div class="gfos" role="group" aria-label="Guess first">',()=>`<button type="button" class="gfrc">Think first, then show the choices</button><div class="gfos" role="group" aria-label="Guess first" hidden>`)}}
dev.addEventListener('click',e=>{const b=e.target.closest('.gfrc');if(!b)return;e.stopPropagation();e.preventDefault();const o=b.nextElementSibling;if(o)o.hidden=false;b.remove();
 if(o&&!RM.matches)try{o.animate([{opacity:0,transform:'translateY(-4px)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.2,.8,.2,1)'})}catch(x){}
 if(typeof buzz=='function')buzz(4)},true);
dp.addEventListener('click',e=>{const b=e.target.closest('.gfrc');if(!b)return;e.stopPropagation();e.preventDefault();const o=b.nextElementSibling;if(o)o.hidden=false;b.remove()},true);
globalThis.DR_RECALL={known:rcKnown,on:p=>rcOn(p),streak:tp=>rstk[tp]|0};
/* and shorter where he is ready: a post in a topic he knows opens at Simple, the gist, when his default is Standard and he
   hasn't chosen a level for that post or Expert for that topic (the plan of 22 Dec: "right twice in a row: the topic's next
   cards start at Simple, the quiz gets harder"). The level switch is still on the page. */
{const _l=lvOf;lvOf=function(p){const v=_l(p);if(v!=='m'||!p||!p.rl||!p.rl.s||!rcKnown(p.tp))return v;
 if(LVN[lvMap()[p.key||p.id]])return v;return lvDef()==='m'?'s':v}}
/* each time an idea comes back it asks in another way (the plan of 22 Dec: "each time in a different format ... never the
   same card twice"): the first return is the question again, from memory; later returns (or an idea he only saw, never
   answered) ask him to put the idea in one line himself, then Show me gives the card's own one line (take). */
/* G32 (23 Dec), the plan's order of forms: the question, then the card's big number, then the idea in one line, then
   "explain it to a friend"; a form the card can't give falls through to the next one */
{const _q=qDataOf;qDataOf=function(p){const Q=_q(p);if(!p||!p._rev||!p.take)return Q;const r=rev&&rev[p.id],n=r?r.n|0:0;
 if(Q&&n<2)return Q;const nm=String(p.idea||p.sh||p.t||'').replace(/\*/g,'').slice(0,70);
 const fx=Array.isArray(p.facts)&&Array.isArray(p.facts[0])?p.facts[0]:null;
 if(n==2&&fx&&typeof figLike=='function'&&figLike(String(fx[1]),fx[0]))
  return {q:`From “${nm}”: what was the figure for ${String(fx[0]).toLowerCase()}? Say it before you look.`,o:null,a:0,ans:`${fx[1]}. ${p.take}`};
 if(n>=3)return {q:`Explain “${nm}” to a friend in one line, out loud or in your head.`,o:null,a:0,ans:p.take};
 return {q:`In one line, what is the idea of “${nm}”?`,o:null,a:0,ans:p.take}}}
