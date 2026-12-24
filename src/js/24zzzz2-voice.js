/* ---------- What a post says (24 Dec; DATA-SPEC 3.29) ----------
   The new posts talk: a first line that gives the news, a line or two under it, and a story told in short messages. From 25 Dec the
   edition writes these words itself (`vo`). Every earlier day, the timeless library and any post without `vo` gets the same shape
   from the fields it already has, so old editions open in the new look with nothing rewritten and nothing dropped:
     voiceOf(p) -> {w: section, kind, f: first line, b: [lines], m: [message | {q, a}], g: {q, o, a, r}|null, n: big number, ln, by, qt, dy, k, own}
   kind: line (words), verse, quote, number, markets. Text keeps *key words*; the drawing code marks them (hl). */
const VOS={duniya:['दु','Duniya','the world'],paisa:['पै','Paisa','money'],kaise:['कै','Kaise','how things work'],sher:['शे','Sher','poetry'],soch:['सो','Soch','ideas']};
const VOT={news:'duniya',world:'duniya',markets:'paisa',micro:'paisa',macro:'paisa',money:'paisa',fin:'paisa',math:'kaise',stat:'kaise',cs:'kaise',ai:'kaise',ml:'kaise',phys:'kaise',chem:'kaise',envs:'kaise',mnat:'kaise',anim:'kaise',bio:'kaise',how:'kaise',nature:'kaise',poem:'sher',veda:'sher',meme:'soch',wow:'kaise'};
const voSec=p=>(p&&p.vo&&p.vo.w)||VOT[p&&p.tp]||'soch';
const voT=s=>String(s||'').replace(/\u2024/g,'.').replace(/\s+/g,' ').trim(),voDot=s=>{const t=voT(s);return t&&!/[.!?…”"’)]$/.test(t)?t+'.':t};
/* long text falls into short messages at sentence ends, about 40 words each */
const voSplit=(t,n=40)=>{const o=[];let c='';for(const s of sents(t).map(voT)){const w=(c+' '+s).split(' ').length;if(c&&w>n){o.push(c);c=s}else c=c?c+' '+s:s}if(c)o.push(c);return o};
const voW=t=>new Set((voT(t).toLowerCase().match(/[a-zऀ-ॿ0-9]{4,}/g)||[]).map(w=>w.replace(/(ing|ed|es|s)$/,'')));
const voSame=(a,S)=>{const A=voW(a);if(A.size<4)return false;return S.some(s=>{const B=voW(s);let n=0;for(const w of A)if(B.has(w))n++;return n/A.size>.72})};
const VOC=new Map();
function voiceOf(p){if(!p)return null;const lv=typeof lvOf=='function'?lvOf(p):'m',ck=(p.id||p.key)+'|'+lv;if(VOC.has(ck))return VOC.get(ck);const r=voMake(p,lv);if(VOC.size>500)VOC.clear();VOC.set(ck,r);return r}
function voGuess(p){const q=p.q&&p.q.o?{q:p.q.q,o:p.q.o,a:p.q.a,w:p.q.w}:p.ask&&p.ask.o?{q:p.ask.q,o:p.ask.o,a:p.ask.i,w:p.ask.a}:null;if(!q)return null;
 const R=p.vo&&p.vo.r,rep=o=>{const x=R&&R.find(z=>z[0]==o);return x?x[1]:''};return {q:voT(q.q),o:q.o,a:q.a,w:voT(q.w),r:q.o.map(rep)}}
function voMake(p,lv){const own=!!(p.vo&&lv!='x'),v=p.vo||{},dt=p.dt||{},isN=['news','world','markets'].includes(p.tp),grim=toneOf(p)=='grim',o={w:voSec(p),own,kind:'line',f:'',b:[],m:[],g:null,n:'',k:voT(v.k||p.see||p.take||''),dy:''};
 if(p.lines&&p.lines.length){o.kind='verse';o.ln=p.lines.map(voT);o.by=voT(p.by)}
 else if(p.vr&&p.vr.dv&&p.vr.dv.length){o.kind='verse';o.dv=p.vr.dv;o.ln=p.vr.tr||[];o.by=voT(p.vr.src||p.vr.by)}
 else if(p.qt&&p.qt.q){o.kind='quote';o.qt=voT(p.qt.q);o.by=[p.qt.by||(p.wk&&p.wk.a),p.wk&&p.wk.w].filter(Boolean).join(', ')}
 const body=typeof bOf=='function'?bOf(p):p.b,S=sents(body).map(voT);
 if(own){o.f=voT(v.f);o.b=v.b.map(voT);o.m=v.m.map(x=>typeof x=='string'?voT(x):{q:voT(x.q),a:voT(x.a)})}
 else{
  if(o.kind=='line'&&!S.length)o.f=voDot(p.t);                       /* a meme or a Wait, what? fact: its own line */
  else if(o.kind=='line'){o.f=S.shift()||voDot(p.t);
   if(o.f.split(' ').length<5&&S.length)o.f+=' '+S.shift()}          /* "Nobody buys." is no opening on its own */
  const say=S.join(' ');o.b=voSplit(say||(p.why&&!isN?p.why:''),46).slice(0,2);if(p.tp=='poem'&&p.en)o.b=[voT(p.en),...o.b].slice(0,2);
  if(o.kind=='verse'&&p.vr&&p.vr.en)o.b=[voT(p.vr.en),...o.b].slice(0,2);
  const rest=voSplit(say,46).slice(o.b.length);const said=[o.f,...o.b],add=t=>{for(const x of voSplit(t))if(x&&!voSame(x,said)){said.push(x);o.m.push(x)}};
  rest.forEach(add);
  if(dt.d){add(dt.d.p);if((dt.d.pts||[]).length)add(dt.d.pts.map(voDot).join(' '))}
  if(p.frames)add(p.frames.map(voDot).join(' '));
  if(dt.e)add(dt.e.p);if(dt.n)add(dt.n.p);if(dt.m)add(dt.m.p);
  if(isN&&p.why)add(p.why);if(p.you)add(p.you);
  if(dt.w&&(dt.w.pts||[]).length)add(dt.w.pts.map(voDot).join(' '));
  if(p.out)add(p.out.r);if(p.tv)add([p.tv.v,p.tv.c].filter(Boolean).join(' '));
  if(p.try)add(p.try);if(!o.m.length&&p.xp)add(p.xp.how||p.xp.past)}
 /* a guess never sits on a grim story, a verse or a quote; voAsks() says which posts of a list open with theirs */
 const g=grim||o.kind!='line'?null:voGuess(p);if(g)o.g=g;
 if(o.kind=='line'&&!grim&&!own&&p.big&&p.facts&&p.facts[0]&&typeof figLike=='function'&&figLike(p.facts[0][1],p.facts[0][0])){o.kind='number';o.n=voT(p.facts[0][1]);o.nc=voT(p.big)}
 if(!o.b.length&&o.m.length&&typeof o.m[0]=='string')o.b=[o.m.shift()];
 if(p.v&&p.v.k=='snapshot')o.kind='markets';
 if(p.fu)o.dy=p.fu.d;
 return o}
/* at most three posts of a run open with their question, never two within three posts of each other, so asking stays a surprise;
   on every other post the question waits inside the story */
function voAsks(L){const S=new Set();let last=-9;L.forEach((p,i)=>{if(S.size>2||i<1||i-last<4)return;const v=voiceOf(p);if(v&&v.g&&v.kind=='line'){S.add(p.id);last=i}});return S}
/* every post of a raw day file as the app would hold it, for scripts/voice_check.cjs */
const voDay=d=>{const c=clean(d);return c?[...dayPosts(c),...(c.memes||[]).map(m=>({...m,tp:'meme',d:c.date,id:'meme:'+c.date+':'+m.key})),...(c.wow||[]).map((w,i)=>({...w,tp:'wow',d:c.date,id:'wow:'+c.date+':'+i}))].map(prep):[]};
globalThis.DR_VOICE={of:voiceOf,asks:voAsks,day:voDay,sec:voSec,sections:VOS};
