
/* ---------- search, as on X: every story already in the app (all days, the built-in lessons and poems), nothing from the web ----------
   A word also finds its related topics (oil finds crude, OPEC, Brent, petrol...). Exact matches come first and are marked one way,
   related matches next, marked another way, with a "matched" line. Phone and tablet: the search icon in the top bar opens a search
   screen over the middle column. Laptop: the box at the top of the right column; results open in the middle column. */
Object.assign(X,{clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',xx:'<path d="M7 7l10 10M17 7L7 17"/>',trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',nw:'<path d="M17 17L7 7M7 15V7h8"/>',plus:'<path d="M12 6v12M6 12h12"/>'});
/* related topics: each row is one topic; the first word is its name in Trending */
const SG=[
 ['Oil','oil','crude','opec','brent','wti','petrol','diesel','fuel','fuels','gasoline','hormuz','tanker','tankers','barrel','barrels','refinery','refineries','lng','energy','aramco','pipeline'],
 ['Trade','trade','tariff','tariffs','deal','deals','export','exports','import','imports','duty','duties','wto','customs','goyal','greer','trade deal'],
 ['Summits','g20','g7','summit','summits','doral','leaders','brics','united nations','communique','joint statement'],
 ['Rates','fed','federal reserve','rbi','ecb','rate','rates','repo','rate cut','rate hike','yield','yields','bond','bonds','treasury','central bank','central banks','inflation','cpi','powell','interest'],
 ['AI and chips','ai','artificial intelligence','chip','chips','semiconductor','semiconductors','nvidia','broadcom','tsmc','huawei','micron','oracle','openai','chatbot','chatbots','gpu','gpus','data centre','data center','data centres','data centers'],
 ['India','india','indian','modi','delhi','new delhi','mumbai','rupee','sensex','nifty','bse','nse','bharat'],
 ['Stocks','stocks','stock','shares','equities','sensex','nifty','nasdaq','dow','s&p','nikkei','ftse','hang seng','rally','selloff','sell-off','index'],
 ['Currencies','rupee','dollar','euro','yen','yuan','forex','currency','currencies'],
 ['Gold','gold','bullion','silver','precious metals'],
 ['Crypto','bitcoin','crypto','ether','ethereum','stablecoin','stablecoins','token'],
 ['Ukraine','ukraine','ukrainian','russia','russian','putin','zelensky','kyiv','moscow','truce','ceasefire','invasion','kremlin'],
 ['Middle East','iran','iranian','israel','israeli','gaza','hamas','hezbollah','houthis','yemen','lebanon','syria','netanyahu','tehran','red sea'],
 ['China','china','chinese','beijing','xi','taiwan','hong kong'],
 ['US politics','trump','congress','senate','white house','washington','republicans','democrats','republican','democrat'],
 ['Elections','election','elections','vote','votes','voting','poll','polls','ballot','parliament','coalition','seats','mp','mps'],
 ['Climate','climate','heat','heatwave','flood','floods','rain','rains','monsoon','drought','cyclone','storm','el nino','emissions','carbon','weather'],
 ['Disasters','quake','earthquake','blast','blasts','explosion','fire','famine','disaster','tsunami','crash','killed','dead'],
 ['Space','space','nasa','isro','rocket','moon','mars','satellite','voyager','planet','orbit','neptune','spacecraft'],
 ['Health','health','vaccine','virus','disease','hospital','cancer','drug','drugs','medicine','who'],
 ['Sport','cricket','ipl','football','olympics','match','world cup','tennis'],
 ['Economics','economics','economy','supply','demand','price','prices','incentive','incentives','gdp','growth','recession','budget','tax','taxes','inflation','interest rate','interest rates','central bank','rbi','fed','repo','trade','deficit','jobs','unemployment'],
 ['Finance','finance','money','invest','investing','investment','stocks','shares','bonds','mutual fund','sip','savings','saving','loan','loans','debt','credit','insurance','pension','cash flow','balance sheet','profit'],
 ['Wisdom','wisdom','book','books','novel','novels','biography','memoir','essay','author','reading','self-help','self help','life lessons'],
 ['Game theory','game theory','prisoner','dilemma','nash','equilibrium','strategy','cooperate','signal','signalling','signaling'],
 ['Psychology','psychology','bias','biases','anchoring','heuristic','heuristics','mind','brain','behaviour','behavior','habit','habits','memory'],
 ['Persuasion','persuasion','persuade','influence','framing','frame','reciprocity','scarcity','cialdini','social proof'],
 ['Philosophy','philosophy','ethics','moral','morality','trolley','virtue','stoic','stoics','kant','aristotle','plato','socrates','justice'],
 ['Math','math','maths','probability','statistics','average','mean','binary','prime','primes','odds','percent'],
 ['Computing','computing','algorithm','algorithms','code','programming','hash','network','networks','machine learning','neural','training','model','models','software'],
 ['Poetry','poem','poems','poetry','shayari','ghazal','sher','nazm','kavita','ghalib','faiz','gulzar','kabir','rumi'],
 ['Vedas','veda','vedas','vedic','rig veda','rigveda','upanishad','upanishads','gita','bhagavad gita','bhagavad','krishna','arjuna','shastra','shastras','sutra','sutras','shloka','shlokas','sanskrit','dharma','karma','yoga','atman','brahman','mantra']];
const sxN=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'');
const sxE=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* a word as a whole word; a typed word of 3 letters or more also matches longer words that start with it (tariff finds tariffs) */
const sxRe=(w,pre)=>new RegExp('(^|[^a-z0-9\\u0900-\\u097f])('+sxE(w)+(pre?'[a-z0-9]*':'s?')+')(?=$|[^a-z0-9\\u0900-\\u097f])','gi');
const SX={open:false,q:'',tab:'Top',off:{},typing:false,loading:false,all:false,idx:null,idxN:-1,days:0,recent:ls.get('dr_recent',[])};
/* every post's text, kept ready so typing stays instant; rebuilt only when a new day arrives */
function sxIndex(){const m=KN&&KN.size?KN:known();if(SX.idx&&SX.idxN===m.size)return SX.idx;
 const str=o=>{const out=[];const walk=(v,d)=>{if(d>4||v==null)return;if(typeof v=='string')out.push(v);else if(Array.isArray(v))v.forEach(x=>walk(x,d+1));else if(typeof v=='object')Object.values(v).forEach(x=>walk(x,d+1))};walk(o,0);return out.join(' ')};
 SX.idx=[...m.values()].map(p=>{prep(p);const vr=p.vr||{};
  const T=[p.t,p.sh].filter(Boolean).join(' '),B=[p.b,p.hook,(p.lines||[]).join(' '),vr.en,vr.src,p.wk?p.wk.w+' '+p.wk.a:'',noteOf(p.id),hlOf(p.id).join(' ')].filter(Boolean).join(' '),
   O=[p.why,p.take,p.by,(vr.tr||[]).join(' '),(vr.dv||[]).join(' '),SUBJ[p.tp]||'',p.amp,p.idea,p.tp=='fin'?FSN[p.fs]||'':'',(p.facts||[]).map(f=>f.join(' ')).join(' '),(p.said||[]).map(x=>x.w).join(' '),p.term?p.term.w+' '+p.term.m:'',str(p.dt)].filter(Boolean).join(' ');
  return {p,T:sxN(T),B:sxN(B),O:sxN(O),d:p.d||''}});SX.idxN=m.size;return SX.idx}
function sxExpand(q){const n=sxN(q).trim(),ws=n.split(/\s+/).filter(Boolean),ex=new Set(ws),rel=new Set();
 for(const g of SG){const terms=g.slice(1);
  if(terms.some(t=>t===n||ws.some(w=>t===w||t===w.replace(/s$/,'')||(w.length>2&&t.startsWith(w)&&!t.includes(' ')))))terms.forEach(t=>{if(!ex.has(t)&&t!==n)rel.add(t)})}
 return {n,ex:[...ex],rel:[...rel]}}
function sxRun(q){const {n,ex,rel}=sxExpand(q);if(!ex.length)return {r:[],ex,rel,on:[]};const on=rel.filter(t=>!SX.off[t]);
 const idx=sxIndex(),offK=Object.keys(SX.off).filter(k=>SX.off[k]).sort().join(','),ck=SX.idxN+'|'+n+'|'+offK;
 if(SX.lastK===ck&&SX.lastR)return SX.lastR;
 const exR=ex.map(w=>sxRe(w,w.length>2)),phR=ex.length>1?sxRe(n,false):null,rR=on.map(t=>[t,sxRe(t,false)]),r=[];
 for(const x of idx){let sc=0,why=null,hitEx=0;
  for(const R of exR){R.lastIndex=0;if(R.test(x.T)){sc+=6;hitEx++}else{R.lastIndex=0;if(R.test(x.B)){sc+=3;hitEx++}else{R.lastIndex=0;if(R.test(x.O)){sc+=1.5;hitEx++}}}}
  if(phR){phR.lastIndex=0;if(phR.test(x.T+' '+x.B))sc+=5}
  /* every typed word should be there; a story with only some of them ranks lower */
  if(hitEx&&hitEx<ex.length)sc*=.5;
  if(!hitEx)for(const [t,R] of rR){R.lastIndex=0;if(R.test(x.T)){sc+=2;why=why||t}else{R.lastIndex=0;if(R.test(x.B)){sc+=1;why=why||t}else{R.lastIndex=0;if(R.test(x.O)){sc+=.4;why=why||t}}}}
  if(sc)r.push({p:x.p,sc,ex:!!hitEx,why:hitEx?null:why,d:x.d})}
 r.sort((a,b)=>(b.ex-a.ex)||(b.sc-a.sc)||String(b.d).localeCompare(String(a.d)));
 const res={r,ex,rel,on};SX.lastK=ck;SX.lastR=res;return res}
/* marks the words in a piece of text: typed words one way, related words another */
function sxMark(s,ex,rel){s=String(s||'');const hits=[];const scan=(w,k)=>{const R=sxRe(w,k==0&&w.length>2);for(const m of s.matchAll(R)){const a=m.index+m[1].length;hits.push([a,a+m[2].length,k])}};
 ex.forEach(w=>scan(w,0));rel.forEach(w=>scan(w,1));hits.sort((a,b)=>a[0]-b[0]||a[2]-b[2]);let o='',i=0;
 for(const [a,b,k] of hits){if(a<i)continue;o+=esc(s.slice(i,a))+`<mark class="${k?'sxr':'sxe'}">${esc(s.slice(a,b))}</mark>`;i=b}return o+esc(s.slice(i))}
/* the sentence that holds the first match, so the line under the title says why it matched */
function sxSnip(p,ex,rel){const parts=[p.b,p.hook,(p.lines||[]).join(' · '),p.vr&&p.vr.en,p.why,p.take].filter(Boolean).map(String);const all=[...ex,...rel];
 for(const t of parts){const ss=sents(t).length?sents(t):[t];for(const s of ss){const n=sxN(s);if(all.some(w=>{const R=sxRe(w,ex.includes(w)&&w.length>2);return R.test(n)}))return s.length>200?s.slice(0,197)+'…':s}}
 const s=sents(parts[0]||'')[0]||parts[0]||'';return s.length>200?s.slice(0,197)+'…':s}
const SXT=[['Top',()=>1],['Latest',()=>1],['News',p=>p._k=='news'||p._k=='world'],['Markets',p=>p._k=='markets'],['Learn',p=>p._k=='lessons'||p._k=='poems']];
const sxDay=p=>p.d?(p.d===today()?'Today':p.d===addDays(today(),-1)?'Yesterday':dayName(p.d)):'Starter';
function sxRow(x,i,ex,rel){const p=prep(x.p);
 const pre=x.why?`<div class="sxr-w">${ic('link')}Related: matched <mark class="sxr">${esc(x.why)}</mark></div>`:'';
 let h=typeof mkCard=='function'?mkCard(p,'sxr-row',pre):'';
 if(h){const sn=sxMark(p.hook||sxSnip(p,ex,rel),ex,rel);h=h.replace(/<p class="pl([^"]*)">[\s\S]*?<\/p>/,(_,c)=>`<p class="pl${c}">${sn}</p>`);return h}
 const t=TOP[p._k]||TOP.news,tag=p._k=='lessons'?subjOf(p):(p.sh||''),title=p._k=='poems'&&!p.t?(p.lines||[])[0]||'':p.t;
 return `<button class="sxr-row" data-sid="${esc(p.id)}" style="${vars(t)};--i:${Math.min(i,10)}"><span class="av">${ic(t.ic)}</span><span class="sxr-b"><span class="sxr-m"><b>${esc(t.n)}</b><span>·</span><span>${esc(sxDay(p))}</span>${tag?`<span>·</span><span class="tg">${esc(tag)}</span>`:''}</span><span class="sxr-t">${sxMark(title,ex,rel)}</span><span class="sxr-s">${sxMark(sxSnip(p,ex,rel),ex,rel)}</span>${pre}</span></button>`}
/* trending: the topics with the most stories in the last three days, with how many posts each has in the app */
function sxTrend(){const idx=sxIndex();if(SX.trend&&SX.trendN===SX.idxN)return SX.trend;const since=addDays(state.data.date||today(),-2),out=[];
 for(const g of SG){const R=g.slice(1).map(t=>sxRe(t,false));let n=0,rc=0;for(const x of idx){if(R.some(r=>{r.lastIndex=0;return r.test(x.T)||(r.lastIndex=0,r.test(x.B))})){n++;if(x.d>=since)rc++}}if(n)out.push({l:g[0],n,rc})}
 SX.trend=out.sort((a,b)=>b.rc-a.rc||b.n-a.n).slice(0,8);SX.trendN=SX.idxN;return SX.trend}
const sxTrendHTML=()=>{const T=sxTrend();return T.length?`<h4 class="sxh">Trending in your stories</h4>${T.map((t,i)=>`<button class="sxtr" data-sq="${esc(t.l)}" style="--i:${i}"><small>${i+1} · Trending</small><b>${esc(t.l)}</b><small>${t.n} ${t.n==1?'post':'posts'}</small></button>`).join('')}`:''};
const sxRecentHTML=()=>SX.recent.length?`<div class="sxh2"><h4 class="sxh">Recent</h4><button class="sxclr" data-sclr="1">Clear all</button></div>${SX.recent.map((t,i)=>`<div class="sxrc" style="--i:${i}"><button class="sxrq" data-sq="${esc(t)}">${ic('clock')}<span>${esc(t)}</span></button><button class="sxrx" data-sdel="${esc(t)}" aria-label="Remove ${esc(t)}">${ic('xx')}</button></div>`).join('')}`:'';
function sxSuggest(q){const n=sxN(q).trim();if(!n)return '';const {r}=sxRun(q);
 const tops=SG.filter(g=>sxN(g[0]).startsWith(n)||g.slice(1).some(t=>t.startsWith(n))).slice(0,3);
 return `${tops.map(g=>`<button class="sxsg" data-sq="${esc(g[0])}">${ic('search')}<span>${esc(g[0])}<small>Topic</small></span>${ic('nw','nw')}</button>`).join('')}<button class="sxsg sxall" data-sq="${esc(q.trim())}">${ic('search')}<span>Search for “${esc(q.trim())}”<small>${r.length} ${r.length==1?'post':'posts'}, related topics included</small></span></button>${r.slice(0,4).map(x=>{const t=TOP[x.p._k]||TOP.news;return `<button class="sxsg sxp" data-sid="${esc(x.p.id)}" style="${vars(t)}"><span class="av">${ic(t.ic)}</span><span><b class="sxpt">${esc(x.p.t||(x.p.lines||[])[0]||'')}</b><small>${esc(t.n)} · ${esc(sxDay(x.p))}</small></span></button>`}).join('')}`}
const sxSkel=n=>`<div class="sxsk" aria-hidden="true">${Array.from({length:n},()=>'<div class="sxk"><i class="ska"></i><div><i></i><i></i><i class="s"></i></div></div>').join('')}</div>`;
/* the results screen: tabs, related chips and the list */
function sxResults(){const {r,ex,rel,on}=sxRun(SX.q),f=(SXT.find(t=>t[0]==SX.tab)||SXT[0])[1];
 let L=r.filter(x=>f(x.p));if(SX.tab=='Latest')L=[...L].sort((a,b)=>String(b.d).localeCompare(String(a.d))||b.sc-a.sc);
 const chips=rel.length?`<div class="sxrel" role="group" aria-label="Related topics included"><span>Also searching</span>${rel.slice(0,14).map(t=>`<button data-srel="${esc(t)}" class="${SX.off[t]?'':'on'}" aria-pressed="${!SX.off[t]}">${esc(t)}${ic(SX.off[t]?'plus':'xx')}</button>`).join('')}</div>`:'';
 const nd=new Set(L.map(x=>x.d)).size;
 const lim=SX.lim||8,more=L.length>lim?`<button type="button" class="sxmore" data-smore="${lim+8}">Show more results (${L.length-lim} left)</button>`:'';
 const list=L.length?`<p class="sxcount">${L.length} ${L.length==1?'post':'posts'}${nd>1?` across ${nd} days`:''}</p>`+L.slice(0,lim).map((x,i)=>sxRow(x,i,ex,on)).join('')+more:
  `<div class="sxnone"><h3>No results for “${esc(SX.q)}”</h3><p>${r.length?'Nothing in this tab. Try Top, or another tab.':'Try a shorter word or a different spelling, or pick a topic below.'}</p></div>${r.length?'':sxTrendHTML()}`;
 return chips+list+(SX.loading?sxSkel(2):'')}
/* ---- the screen ---- */
const sxEl=document.createElement('div');sxEl.className='sx';sxEl.hidden=true;sxEl.setAttribute('role','dialog');sxEl.setAttribute('aria-modal','true');sxEl.setAttribute('aria-label','Search');
sxEl.innerHTML=`<div class="sxtop"><button class="sxbk" aria-label="Back">${ic('back')}</button><label class="sxf">${ic('search')}<input type="search" enterkeyhint="search" placeholder="Search Sutras" aria-label="Search all posts" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="sxx" type="button" aria-label="Clear" hidden>${ic('xx')}</button></label><h2 class="sxq"></h2><button class="sxc">Cancel</button></div><div class="sxtabs" role="tablist" hidden>${SXT.map(([k])=>`<button role="tab" data-stab="${esc(k)}"><span>${esc(k)}</span></button>`).join('')}<i class="sxln"></i></div><div class="sxbody"></div>`;
colEl.insertBefore(sxEl,$('.bnav'));
/* the right column's box had a simple title search; it is replaced by this one (a fresh copy of the box drops the old listener) */
{const o=$('.srch input');if(o)o.replaceWith(o.cloneNode(true))}
const sxIn=sxEl.querySelector('.sxf input'),sxBody=sxEl.querySelector('.sxbody'),sxTabs=sxEl.querySelector('.sxtabs'),rIn=$('.srch input'),railRes=$('.sres');
const wide=()=>dev.dataset.v=='lp';
/* the topic chips and tabs sit at the top of the scrolling part, under the bar */
function sxLine(anim){const on=sxTabs.querySelector('button.on'),ln=sxTabs.querySelector('.sxln');if(!on||!ln)return;const s=on.querySelector('span');const x=on.offsetLeft+s.offsetLeft,w=s.offsetWidth;
 if(!anim)ln.style.transition='none';ln.style.transform=`translateX(${x}px)`;ln.style.width=w+'px';if(!anim){ln.offsetWidth;ln.style.transition=''}
 const sl=sxTabs.scrollLeft,vw=sxTabs.clientWidth;if(on.offsetLeft<sl||on.offsetLeft+on.offsetWidth>sl+vw)sxTabs.scrollTo({left:on.offsetLeft-24,behavior:beh()})}
function sxDraw(){const q=SX.q.trim(),res=!!q&&!SX.typing;sxEl.classList.toggle('res',res);sxEl.classList.toggle('typ',!!q&&SX.typing);
 sxEl.querySelector('.sxx').hidden=!SX.q;sxEl.querySelector('.sxq').textContent=q||'Search';
 sxTabs.hidden=!res;sxTabs.querySelectorAll('button').forEach(b=>{const o=b.dataset.stab==SX.tab;b.classList.toggle('on',o);b.setAttribute('aria-selected',o)});
 if(res){sxBody.innerHTML=sxResults();requestAnimationFrame(()=>sxLine(false))}
 else if(q&&!wide())sxBody.innerHTML=sxSuggest(SX.q);
 else sxBody.innerHTML=sxRecentHTML()+sxTrendHTML()+(SX.loading?sxSkel(1):'')}
/* a search reaches every day in the archive: days not yet on the device load behind the screen, and the results grow when they arrive */
let sxLoadP=null;
function sxLoadAll(){if(sxLoadP)return sxLoadP;const want=state.index.map(x=>x.date).filter(d=>d&&d!==state.data.date&&!state.days[d]);if(!want.length)return Promise.resolve();
 SX.loading=true;sxLoadP=(async()=>{for(let i=0;i<want.length;i+=4)await Promise.all(want.slice(i,i+4).map(loadDay));KN=known();SX.loading=false;sxLoadP=null;if(SX.open)sxDraw();if(!railRes.hidden&&rIn.value.trim())railIn2Draw()})();return sxLoadP}
let sxPushed=false;
function openSearch(q,how){if(state.det)closeP(true);const was=SX.open;SX.open=true;SX.tab=how&&how.tab||'Top';SX.lim=8;SX.off={};SX.q=q||'';SX.typing=!q;KN=known();sxIndex();sxLoadAll();
 sxEl.hidden=false;sxIn.value=SX.q;dev.classList.add('sxon');if(dev.dataset.v=='lp')document.documentElement.classList.add('lock');
 if(!was){sxEl.classList.remove('in');sxEl.offsetWidth;sxEl.classList.add('in');try{history.pushState({srch:1},'');sxPushed=true}catch(e){sxPushed=false}}
 sxDraw();sxBody.scrollTop=0;if(!q&&!wide())setTimeout(()=>{try{sxIn.focus({preventScroll:true})}catch(e){sxIn.focus()}},60);if(q)sxKeep(q)}
function closeSearch(silent){if(!SX.open)return;SX.open=false;sxEl.classList.add('out');dev.classList.remove('sxon');if(!state.det)document.documentElement.classList.remove('lock');
 if(sxPushed&&!silent){sxPushed=false;try{history.back()}catch(e){}}else sxPushed=false;
 try{sxIn.blur()}catch(e){}setTimeout(()=>{if(!SX.open){sxEl.hidden=true;sxEl.classList.remove('out','in');sxBody.innerHTML=''}},RM.matches?0:260);if(wide()){rIn.value='';railRes.hidden=true}}
function sxKeep(q){q=String(q).trim().slice(0,60);if(!q)return;SX.recent=[q,...SX.recent.filter(x=>x.toLowerCase()!=q.toLowerCase())].slice(0,8);ls.set('dr_recent',SX.recent)}
function sxGo(q){q=String(q||'').trim();if(!q)return;SX.q=q;SX.typing=false;SX.tab='Top';SX.lim=8;SX.off={};sxIn.value=q;sxKeep(q);if(!SX.open)openSearch(q);else{sxDraw();sxBody.scrollTop=0}try{sxIn.blur()}catch(e){}}
let sxT=0;
sxIn.addEventListener('input',()=>{SX.q=sxIn.value;SX.typing=true;clearTimeout(sxT);sxT=setTimeout(sxDraw,120)});
sxIn.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();sxGo(sxIn.value)}else if(e.key=='Escape'){e.stopPropagation();closeSearch()}});
sxIn.addEventListener('focus',()=>{if(SX.q){SX.typing=true;sxDraw()}});
sxEl.addEventListener('click',e=>{const T=e.target;e.stopPropagation();
 if(T.closest('.sxc,.sxbk')){closeSearch();return}
 if(T.closest('.sxx')){SX.q='';sxIn.value='';SX.typing=true;sxDraw();sxIn.focus();return}
 const sm=T.closest('[data-smore]');if(sm){SX.lim=+sm.dataset.smore||16;const y=sxBody.scrollTop;sxBody.innerHTML=sxResults();sxBody.scrollTop=y;return}
 const tb=T.closest('[data-stab]');if(tb){if(SX.tab==tb.dataset.stab){sxBody.scrollTo({top:0,behavior:beh()});return}SX.tab=tb.dataset.stab;SX.lim=8;buzz(8);sxTabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===tb));sxLine(true);sxBody.innerHTML=sxResults();sxBody.scrollTop=0;return}
 const rl=T.closest('[data-srel]');if(rl){const k=rl.dataset.srel;SX.off[k]=!SX.off[k];SX.lim=8;const y=sxBody.scrollTop;sxBody.innerHTML=sxResults();sxBody.scrollTop=y;sxBody.classList.add('still');setTimeout(()=>sxBody.classList.remove('still'),40);return}
 const dl=T.closest('[data-sdel]');if(dl){SX.recent=SX.recent.filter(x=>x!==dl.dataset.sdel);ls.set('dr_recent',SX.recent);sxDraw();return}
 if(T.closest('[data-sclr]')){SX.recent=[];ls.set('dr_recent',[]);sxDraw();return}
 const sq=T.closest('[data-sq]');if(sq){sxGo(sq.dataset.sq);return}
 const sid=T.closest('[data-sid]');if(sid){const p=KN.get(sid.dataset.sid)||byId(sid.dataset.sid);if(p){if(SX.typing&&SX.q.trim()){sxKeep(SX.q)}open(p)}return}});
/* the search icon in the top bar (phone and tablet) */
(()=>{const sub=$('.hdr .sub'),b=document.createElement('button');b.className='hb sxo';b.setAttribute('aria-label','Search');b.innerHTML=ic('search');sub.insertBefore(b,sub.querySelector('.hb.fs'));
 b.addEventListener('click',e=>{e.stopPropagation();openSearch('')})})();
/* the back button (and Android's back gesture) steps out of a story to the results, then out of search */
addEventListener('popstate',()=>{if(SX.open&&!state.det&&!(history.state&&history.state.srch)){sxPushed=false;closeSearch(true)}else if(SX.open&&!state.det)document.documentElement.classList.add('lock')});
{const _cp=closeP;closeP=function(s){_cp(s);if(SX.open&&dev.dataset.v=='lp')document.documentElement.classList.add('lock')}}
/* laptop: the box in the right column suggests while you type; Enter or a pick shows the results in the middle column */
rIn.setAttribute('placeholder','Search Sutras');
rIn.addEventListener('focus',()=>{KN=known();sxIndex();sxLoadAll();railIn2Draw()});
function railIn2Draw(){const q=rIn.value.trim();if(!q){railRes.innerHTML=SX.recent.length?sxRecentHTML():sxTrendHTML();railRes.hidden=!railRes.innerHTML;return}railRes.innerHTML=sxSuggest(rIn.value);railRes.hidden=false}
{let t=0;rIn.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(railIn2Draw,60)})}
rIn.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();const q=rIn.value.trim();if(q){railRes.hidden=true;sxGo(q)}}else if(e.key=='Escape'){rIn.value='';railRes.hidden=true;rIn.blur()}});
railRes.addEventListener('click',e=>{const T=e.target;e.stopPropagation();
 const dl=T.closest('[data-sdel]');if(dl){SX.recent=SX.recent.filter(x=>x!==dl.dataset.sdel);ls.set('dr_recent',SX.recent);railIn2Draw();return}
 if(T.closest('[data-sclr]')){SX.recent=[];ls.set('dr_recent',[]);railIn2Draw();return}
 const sq=T.closest('[data-sq]');if(sq){rIn.value=sq.dataset.sq;railRes.hidden=true;sxGo(sq.dataset.sq);return}
 const sid=T.closest('[data-sid]');if(sid){const p=KN.get(sid.dataset.sid)||byId(sid.dataset.sid);railRes.hidden=true;if(p)open(p)}});
document.addEventListener('pointerdown',e=>{if(!railRes.hidden&&!e.target.closest('.rail'))railRes.hidden=true},{passive:true});
/* switching between phone, tablet and laptop with search open keeps the results */
addEventListener('resize',()=>{if(SX.open)requestAnimationFrame(()=>{sxDraw();sxLine(false)})},{passive:true});
