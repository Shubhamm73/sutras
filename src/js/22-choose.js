/* ---------- the reader's fifteen of the day's twenty (twelve on a day made before 25 December). Chosen once a day, kept all day (dr_day3), known only to this phone ----------
   The subject counts are respected; within a subject the posts closest to what the reader kept, sent and opened win; one of
   the twelve is always from outside that taste; a story they followed and yesterday's promise always come. */
const HEAVY={grim:3,tense:2,calm:1,warm:0,light:0};
const wantOf=P=>P.some(p=>p.k15)?15:12,cntOf=P=>wantOf(P)==15?COUNT:COUNT12;
function choose(P,seed,want=wantOf(P),cnt=cntOf(P)){const rnd=i=>(hash(seed+'|'+i)%1000)/1000,pos=new Map(P.map((p,i)=>[p.id,i])),T=ST.taste,any=(T.n||0)>=6;
 const must=p=>p.kept||(p.after&&followed(p.after))?1:0;
 const by={};for(const p of P)(by[p.sub]||(by[p.sub]=[])).push(p);
 const fit=p=>must(p)*100+(any?Math.max(-6,Math.min(6,likes(p)))*1.0:0)-pos.get(p.id)*.12+(ST.read[p.id]?-50:0);
 const out=[],rest=[];let odd=null;
 for(const s of Object.keys(by)){const L=by[s].slice().sort((a,b)=>fit(b)-fit(a)),n=Math.min(cnt[s]||0,L.length);out.push(...L.slice(0,n));rest.push(...L.slice(n))}
 /* a subject with nothing real today: another takes its place, the reader's own favourites first, never a third of a subject before the rest have two */
 rest.sort((a,b)=>fond(b.sub)*.2+fit(b)-fond(a.sub)*.2-fit(a));
 const has=k=>out.filter(p=>p.sub==k).length;
 while(out.length<want&&rest.length){let i=rest.findIndex(p=>has(p.sub)<(p.sub=='world'?4:2));if(i<0)i=0;out.push(rest.splice(i,1)[0])}
 /* the one from outside: the post least like what they read, put in for its nearest neighbour in the same subject */
 if(any&&rest.length){const S=rest.filter(p=>out.some(q=>q.sub==p.sub&&!must(q))).sort((a,b)=>likes(a)-likes(b)||rnd(a.id)-rnd(b.id));odd=S[0];if(odd){const q=out.filter(x=>x.sub==odd.sub&&!must(x)).sort((a,b)=>fit(a)-fit(b))[0];out[out.indexOf(q)]=odd}}
 return order(out.slice(0,want),pos)}
/* reading order: the file's own order as far as it goes, and: the first is never grim, no kind twice in a row, verses and shastras apart
   from each other. After a sad one the day comes back slowly: a calm one, then a calm or a warm one, and nothing light until two have
   passed (scripts/day3.py counts the same way). Two posts change places while that makes the day better */
const after=(q,p,z)=>q=='grim'?{calm:0,warm:25,tense:220}[p]??400:z=='grim'?{light:260,tense:30,grim:60}[p]||0:0;
const VERSY=/^(shloka|shastra|shayari|poem)$/;
function order(L,pos){const o=L.slice().sort((a,b)=>pos.get(a.id)-pos.get(b.id)),at=new Map(o.map((p,i)=>[p.id,i]));
 const cost=o=>{let c=0;o.forEach((p,i)=>{c+=Math.abs(i-at.get(p.id))*1.6;const q=o[i-1],z=o[i-2];if(!q){c+=p.mood=='grim'?400:HEAVY[p.mood]*3;return}if(p.sub==q.sub)c+=100;if(z&&p.sub==z.sub)c+=8;if(VERSY.test(p.sub)&&(VERSY.test(q.sub)||z&&VERSY.test(z.sub)))c+=50;c+=after(q.mood,p.mood,z&&z.mood);if(q.mood=='tense'&&HEAVY[p.mood]>=2)c+=HEAVY[p.mood]*7;if(p.mood=='grim'&&(i==o.length-1||i<4))c+=30});return c};
 let best=cost(o);for(let r=0;r<12;r++){let d=0;for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){[o[i],o[j]]=[o[j],o[i]];const c=cost(o);if(c<best-1e-6){best=c;d=1}else[o[i],o[j]]=[o[j],o[i]]}if(!d)break}
 return o}
const followed=k=>['p:'+k,'x:'+k,'t:'+k].some(i=>ST.read[i]||ST.saved[i]||ST.seen[i])||Object.keys(ST.read).some(i=>i.endsWith(':'+k));
/* the reader's day */
function dayFor(F){/* a day with a thread is read as it was written: the lessons, then the short ones */if(F.path)return F.posts.filter(p=>!ST.hid[p.id]||p.L);const d=F.date,S=ST.days;if(S.d==d&&S.v==1&&Array.isArray(S.ids)){const m=new Map(F.posts.map(p=>[p.id,p]));let L=S.ids.map(i=>m.get(i)||null);
  /* the edition was made better after this reader opened it, and some of their posts have left it: each empty place goes to a post they
     have not been shown, one of a kind the day still lacks if there is one, and never a sad one first */
  if(F.fmt==3&&L.includes(null)){const free=F.posts.filter(p=>!S.ids.includes(p.id)&&!ST.seen[p.id]&&!ST.read[p.id]);let put=0;
   for(let i=0;i<L.length;i++)if(!L[i]&&free.length){const ok=p=>i||p.mood!='grim';let k=free.findIndex(p=>ok(p)&&!L.some(q=>q&&q.sub==p.sub));if(k<0)k=Math.max(0,free.findIndex(ok));L[i]=free.splice(k,1)[0];put=1}
   if(put){L=L.filter(Boolean);S.ids=L.map(p=>p.id);ls.set('dr_day3',S)}}
  L=L.filter(Boolean);if(L.length>=Math.min(12,F.posts.length)||L.length>=10)return L}
 const L=F.fmt==3?choose(F.posts,d):choose(F.posts.filter(p=>p.kind!='meme'),d,12,{people:2,power:2,ai:1,world:2,sport:1,book:1,shastra:1,man:1,shayari:1,news:2});
 ST.days={v:1,d,ids:L.map(p=>p.id)};ls.set('dr_day3',ST.days);return L}
/* no new edition by ten in the morning: twelve the reader has not been shown, then the reserve. Never an empty page */
/* no new thread by ten in the morning: yesterday's waits until it has been read, and then a finished one from the shelf */
async function threadWithout(F,t){const L=F.posts.filter(p=>p.L),S=ST.days;if(L.some(p=>!ST.read[p.id]))return null;const T=await spares().catch(()=>[]),x=S.d==t&&S.v==3&&T.find(x=>x.posts[0].key==S.k)||T.find(x=>!x.posts.some(p=>ST.read[p.id]||ST.seen[p.id]));if(!x)return null;ST.days={v:3,d:t,k:x.posts[0].key};ls.set('dr_day3',ST.days);learnPosts(x.posts);return x}
async function dayWithout(F,t){const S=ST.days;const pool=[],have=new Set(),add=P=>{for(const p of P)if(!have.has(p.id)&&!ST.seen[p.id]&&!ST.read[p.id]&&p.sub!='news'&&!p.L){have.add(p.id);pool.push(p)}};
 const all=await index().catch(()=>[]);for(const d of [F&&F.date,...all].filter((x,i,a)=>x&&a.indexOf(x)==i).slice(0,6)){const x=d==(F&&F.date)?F:await loadDay(d);if(x&&x.fmt==3)add(x.posts)}
 const R=await reserve().catch(()=>[]);if(S.d==t&&S.v==2&&Array.isArray(S.ids)){const m=new Map([...KNOW.values(),...pool,...R].map(p=>[p.id,p]));const L=S.ids.map(i=>m.get(i)).filter(Boolean);if(L.length>8){learnPosts(L);return L}}
 add(R);if(pool.length<6)return null;const L=choose(pool,t,wantOf(pool),{...cntOf(pool),news:0,people:3,world:4});ST.days={v:2,d:t,ids:L.map(p=>p.id)};ls.set('dr_day3',ST.days);learnPosts(L);return L}
