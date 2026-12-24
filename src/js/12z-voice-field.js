/* the voice a post is told in (`vo`, 24 Dec; DATA-SPEC 3.29), kept by san(): the section that speaks, the first line, one or two
   lines under it, the opened story's messages (a string, or {q, a}: a question the reader may tap and its reply), the reply to each
   guess kept beside the option it answers (options are moved about on the phone), and one line to keep */
const VOW=['duniya','paisa','kaise','sher','soch'];
const SVO=p=>{const v=p&&p.vo;if(!v||typeof v!='object'||typeof v.f!='string'||!v.f.trim()||!Array.isArray(v.b)||!Array.isArray(v.m))return undefined;
 const S=(x,n)=>String(typeof x=='string'?x:'').trim().slice(0,n),op=(p.q&&p.q.o)||(p.ask&&p.ask.o)||(p.gs&&p.gs.o)||[];
 return {w:VOW.includes(v.w)?v.w:undefined,f:S(v.f,170),b:v.b.map(x=>S(x,420)).filter(Boolean).slice(0,2),
  m:v.m.slice(0,6).map(x=>x&&typeof x=='object'?(typeof x.q=='string'&&typeof x.a=='string'&&x.q.trim()&&x.a.trim()?{q:S(x.q,110),a:S(x.a,420)}:''):S(x,420)).filter(Boolean),
  r:Array.isArray(v.r)&&v.r.length==op.length&&op.length?v.r.map((x,i)=>[S(op[i],80),S(x,120)]):undefined,k:S(v.k,130)||undefined}};
