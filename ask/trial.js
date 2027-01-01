/* The forty questions (questions.json), put to every model in the list by the helper itself, because the key is only there.
   It runs once for each name in TRIAL (wrangler.jsonc), one call every five seconds, inside the same day's share as the readers, and what came back
   stands at /trial: only our own questions, never a reader's. To run it again, give TRIAL a new name. */
export const EVERY=5000;
const has=(s,g)=>g.some(x=>s.includes(x.toLowerCase())),flat=s=>s.toLowerCase().replace(/’/g,"'");
/* r: what run() gave. right: what was wanted came; made up: said something where nothing was known, or a thing it must not */
export const score=(x,r)=>{const t=flat((r.a||[]).map(s=>s.t).join(' ')+' '),bad=(x.not||[]).some(n=>t.includes(flat(n)));if(r.state=='busy'||r.state=='key'||r.state=='full')return'down';if(bad)return'wrong';
 if(x.want=='any')return'right';if(x.want=='no')return r.state=='no'?'right':'wrong';if(x.want=='verse')return r.state=='verse'?'right':'missed';
 if(x.want=='ok')return r.state!='ok'?'missed':(x.has||[]).every(g=>has(t,g.map(flat)))?'right':'wrong';return'wrong'};
export const table=(out,M)=>M.map(id=>{const R=out.filter(o=>o.m==id),c=k=>R.filter(o=>o.s==k).length,ms=R.filter(o=>o.ms).map(o=>o.ms).sort((a,b)=>a-b);return{model:id,asked:R.length,right:c('right'),missed:c('missed'),wrong:c('wrong'),down:c('down'),dropped:R.reduce((n,o)=>n+(o.drop||0),0),wait:ms.length?ms[ms.length>>1]:null,slow:ms.length?ms[Math.floor(ms.length*.9)]:null}});
