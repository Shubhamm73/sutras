/* ---------- twelve of the day's twenty, for this reader. Chosen once a day, kept all day (dr_day3), known only to this phone ----------
   The subject counts are respected; within a subject the posts closest to what the reader kept, sent and opened win; one of
   the twelve is always from outside that taste; a story they followed and yesterday's promise always come. */
const HEAVY={grim:3,tense:2,calm:1,warm:0,light:0};
function choose(P,seed,want=12,cnt=COUNT){const rnd=i=>(hash(seed+'|'+i)%1000)/1000,pos=new Map(P.map((p,i)=>[p.id,i])),T=ST.taste,any=(T.n||0)>=6;
 const must=p=>p.kept||(p.after&&followed(p.after))?1:0;
 const by={};for(const p of P)(by[p.sub]||(by[p.sub]=[])).push(p);
 const fit=p=>must(p)*100+(any?Math.max(-6,Math.min(6,likes(p)))*1.0:0)-pos.get(p.id)*.12+(ST.read[p.id]?-50:0);
 const out=[],rest=[];let odd=null;
 for(const s of Object.keys(by)){const L=by[s].slice().sort((a,b)=>fit(b)-fit(a)),n=Math.min(cnt[s]||0,L.length);out.push(...L.slice(0,n));rest.push(...L.slice(n))}
 /* a subject with nothing real today: another takes its place, the reader's own favourites first, never a third of a subject before the rest have two */
 rest.sort((a,b)=>(T.s[b.sub]||0)*.2+fit(b)-(T.s[a.sub]||0)*.2-fit(a));
 while(out.length<want&&rest.length)out.push(rest.shift());
 /* the one from outside: the post least like what they read, put in for its nearest neighbour in the same subject */
 if(any&&rest.length){const S=rest.filter(p=>out.some(q=>q.sub==p.sub&&!must(q))).sort((a,b)=>likes(a)-likes(b)||rnd(a.id)-rnd(b.id));odd=S[0];if(odd){const q=out.filter(x=>x.sub==odd.sub&&!must(x)).sort((a,b)=>fit(a)-fit(b))[0];out[out.indexOf(q)]=odd}}
 return order(out.slice(0,want),pos)}
/* reading order: the file's own order as far as it goes, then: the first is never grim, no subject twice in a row, a light one after a heavy one */
function order(L,pos){const left=L.slice().sort((a,b)=>pos.get(a.id)-pos.get(b.id)),o=[];
 const cost=(p,i)=>{const q=o[o.length-1];let c=i;if(!q)return c+(p.mood=='grim'?100:0)+HEAVY[p.mood]*4;if(p.sub==q.sub)c+=60;if(HEAVY[q.mood]>=2&&HEAVY[p.mood]>=1)c+=HEAVY[p.mood]*9;if(p.mood=='grim'&&left.length==1)c+=30;
  /* don't leave three of a kind for the end */const same=left.filter(x=>x.sub==p.sub).length;return c-(same*2>left.length?12:0)};
 while(left.length){let b=0,bc=1e9;left.forEach((p,i)=>{const c=cost(p,i);if(c<bc){bc=c;b=i}});o.push(left.splice(b,1)[0])}
 for(let k=1;k<o.length;k++)if(o[k].sub==o[k-1].sub)for(let j=0;j<o.length;j++){const c=o.slice();[c[k],c[j]]=[c[j],c[k]];if(c[0].mood!='grim'&&c.every((p,i)=>!i||p.sub!=c[i-1].sub)){o.splice(0,o.length,...c);break}}
 return o}
const followed=k=>['p:'+k,'x:'+k,'t:'+k].some(i=>ST.read[i]||ST.saved[i]||ST.seen[i])||Object.keys(ST.read).some(i=>i.endsWith(':'+k));
/* the reader's day */
function dayFor(F){const d=F.date,S=ST.days;if(S.d==d&&S.v==1&&Array.isArray(S.ids)){const m=new Map(F.posts.map(p=>[p.id,p])),L=S.ids.map(i=>m.get(i)).filter(Boolean);
  if(L.length>=Math.min(12,F.posts.length)||L.length>=10)return L}
 const L=F.fmt==3?choose(F.posts,d):choose(F.posts.filter(p=>p.kind!='meme'),d,12,{people:2,power:2,ai:1,science:2,cricket:1,thinkers:2,shayari:1,news:2});
 ST.days={v:1,d,ids:L.map(p=>p.id)};ls.set('dr_day3',ST.days);return L}
/* no new edition by ten in the morning: twelve the reader has not been shown, then the reserve. Never an empty page */
async function dayWithout(F,t){const S=ST.days;const pool=[],have=new Set(),add=P=>{for(const p of P)if(!have.has(p.id)&&!ST.seen[p.id]&&!ST.read[p.id]&&p.sub!='news'){have.add(p.id);pool.push(p)}};
 const all=await index().catch(()=>[]);for(const d of [F&&F.date,...all].filter((x,i,a)=>x&&a.indexOf(x)==i).slice(0,6)){const x=d==(F&&F.date)?F:await loadDay(d);if(x&&x.fmt==3)add(x.posts)}
 const R=await reserve().catch(()=>[]);if(S.d==t&&S.v==2&&Array.isArray(S.ids)){const m=new Map([...KNOW.values(),...pool,...R].map(p=>[p.id,p]));const L=S.ids.map(i=>m.get(i)).filter(Boolean);if(L.length>8){learnPosts(L);return L}}
 add(R);if(pool.length<6)return null;const L=choose(pool,t,12,{...COUNT,news:0,people:3,science:3});ST.days={v:2,d:t,ids:L.map(p=>p.id)};ls.set('dr_day3',ST.days);learnPosts(L);return L}
