
/* ---------- shell: icons, topics, colours ---------- */
const X={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',share:'<path d="M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M12 3v12M7 8l5-5 5 5"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',mark:'<path d="M6 3h12v18l-6-4-6 4z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
 heartf:'<path d="M12 20s-7-4.4-9-8.6C1.6 8.4 3.4 5 6.8 5c2 0 3.4 1.2 5.2 3 1.8-1.8 3.2-3 5.2-3 3.4 0 5.2 3.4 3.8 6.4C19 15.6 12 20 12 20z"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',arch:'<path d="M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',upa:'<path d="M12 19V5M6 11l6-6 6 6"/>',chk:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 dl:'<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',share2:'<path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',dots:'<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
 wander:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h5a3 3 0 0 0 3-3V9a3 3 0 0 1 3-3"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',headph:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>',refresh:'<path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/>',
 logo:'<path d="M4.9 5.5H19.1M15.9 5.5V14.1M10.8 5.5V7.7C10.8 9.3 9.7 10.2 8 10.2H15.9M6.3 8L10.9 14"/><path stroke="#1d9bf0" d="M15.9 14.1C15.9 15.5 14.9 16.1 13.9 16.6C12.8 17.2 12.9 18.4 14 18.3C15.5 18.1 16.5 16.6 18.1 17.1C18.9 17.3 19.3 18 19.4 18.7"/>'};
const ic=(k,c)=>`<svg class="i${c?' '+c:''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${X[k]||IIC[k]||IIC.target}</svg>`;
const TOP={news:{n:'World news',h:'news',ac:'#7c9cff',bg2:'#1b2340',bg3:'#121933',ic:'globe'},markets:{n:'Markets',h:'markets',ac:'#3ddc97',bg2:'#13302a',bg3:'#0e211d',ic:'up'},
 world:{n:'World now',h:'worldnow',ac:'#4fd1e8',bg2:'#123038',bg3:'#0c2128',ic:'eye'},lessons:{n:'Lessons',h:'lessons',ac:'#ffc857',bg2:'#33280f',bg3:'#221a0a',ic:'bulb'},poems:{n:'Poetry & shayari',h:'poetry',ac:'#ff7aa8',bg2:'#351a2a',bg3:'#22101b',ic:'heart'}};
const SUBJ={micro:'Economics',game:'Game theory',psych:'Psychology',pers:'Persuasion',ethics:'Ethics',math:'Math',ml:'Machine learning',philo:'Philosophy',veda:'Shastras and Vedas',macro:'The economy',fin:'Finance',wis:'Wisdom',cs:'Computing',ai:'AI',power:'Power',hist:'History',how:'How things work',big:'Big ideas',story:'True stories',nature:'Nature',words:'Words',money:'Money',stat:'Statistics',bio:'Biology',phys:'Physics',chem:'Everyday chemistry',envs:'Environmental science',mnat:'Mother nature',anim:'Animal kingdom',grit:'Manhood and mental toughness'};
/* the menu on every size: For you, Explore (every section and past days), Listen (the spoken briefing) and You. The phone's bottom bar and the tablet and laptop side menu show the same four (his ask, 19 Dec: no section list on the side, topics live in For you's chips) */
const NAV=[['all','For you','home'],['explore','Explore','compass'],['listen','Listen','headph'],['you','You','user']];
const TITLE={all:'For you',news:'News',markets:'Markets',world:'News',lessons:'Lessons',poems:'Poetry',saved:'Saved',you:'You',archive:'Archive',explore:'Explore'};
const vars=t=>`--ac:${tc(t.ac)};--bg2:${tc(t.bg2,'bg')};--bg3:${tc(t.bg3,'bg')};--fg:${tc('#eef2f8')};--mu:${tc('#8b98a5')};--up:${tc('#00ba7c')};--dn:${tc('#f4212e')}`;
/* headline lettering: each card names its style (p.ty), else the story's kind and mood choose one; body text stays in one readable face.
   [face, weight, tracking, size, italic, width, variable-font settings, line height, motion length, stagger, easing] */
const TY={
 report:["'DR Inter',Inter,system-ui,sans-serif",760,'-.024em',1.06,'normal','100%','"opsz" 32',1.24,'.5s','.03s','cubic-bezier(.2,.7,.2,1)'],
 elegy:["'DR Newsreader',Georgia,'Times New Roman',serif",500,'-.004em',1.14,'normal','100%','normal',1.24,'1.1s','.08s','cubic-bezier(.25,.1,.25,1)'],
 alarm:["'DR Anybody','Arial Narrow',sans-serif",820,'.006em',1.16,'normal','66%','normal',1.12,'.36s','.03s','cubic-bezier(.2,1.5,.4,1)'],
 warm:["'DR Fraunces',Georgia,serif",620,'-.012em',1.1,'normal','100%','"SOFT" 100,"WONK" 0,"opsz" 72',1.2,'.8s','.06s','cubic-bezier(.2,.8,.2,1)'],
 bright:["'DR Bricolage','DR Inter',system-ui,sans-serif",780,'-.022em',1.1,'normal','100%','normal',1.16,'.55s','.045s','cubic-bezier(.3,1.6,.5,1)'],
 ledger:["'DR Space Grotesk','DR Inter',system-ui,sans-serif",640,'-.022em',1.06,'normal','100%','normal',1.22,'.5s','.03s','cubic-bezier(.2,.7,.2,1)'],
 essay:["'DR Fraunces',Georgia,serif",540,'-.006em',1.12,'italic','100%','"opsz" 72',1.2,'.9s','.07s','cubic-bezier(.2,.6,.3,1)'],
 lab:["'DR Space Grotesk','DR Inter',system-ui,sans-serif",620,'-.026em',1.06,'normal','100%','normal',1.22,'.5s','.03s','cubic-bezier(.2,.7,.2,1)'],
 play:["'DR Bricolage','DR Inter',system-ui,sans-serif",740,'-.016em',1.08,'normal','86%','normal',1.16,'.55s','.045s','cubic-bezier(.3,1.6,.5,1)'],
 ink:["'DR Cormorant',Georgia,serif",620,'0em',1.3,'italic','100%','normal',1.18,'1.2s','.09s','ease'],
 atlas:["'DR Anybody','DR Inter',system-ui,sans-serif",720,'-.012em',1.04,'normal','118%','normal',1.18,'.7s','.05s','cubic-bezier(.16,1,.3,1)']};
/* Lessons tabs (24l): which topics each tab holds, and what it says when it is empty */
const LTABS=[['Lessons'],['Economics',['micro','macro','money']],['Finance',['fin']],['Wisdom',['wis']],['Shastras and Vedas',['veda']],['Science and nature',['phys','chem','envs','mnat','anim']],['Mindset',['grit']],['Timeless',['hist','how','big','story','nature','words']]];
const ltOf=tp=>{for(let i=1;i<LTABS.length;i++)if(LTABS[i][1].includes(tp))return i;return 0};
const LTEMPTY=n=>[['All caught up here','New lessons arrive every morning.'],['No economics lessons yet','How the whole economy works, one idea each morning.'],['No finance lessons yet','World, country, business and personal finance, one idea each morning.'],['No Wisdom yet','One great book, novel, life story or essay each morning, credited and explained.'],['No verses yet','Shastras and Vedas posts arrive with each morning’s lessons.'],['No science and nature yet','Physics, everyday chemistry, the environment, mother nature and animals, one idea each morning.'],['No mindset lessons yet','Discipline, courage and calm under pressure, from real lives and good evidence.'],['No timeless cards yet','History, how things work, big ideas, true stories, nature and words.']][n]||['All caught up here','New posts arrive every morning.'];
/* a finance lesson names its side; a Wisdom card its kind of work */
const FSN={world:'World finance',country:'Country finance',business:'Business finance',personal:'Personal finance'};
const WKN={book:'Book',novel:'Novel',biography:'Biography',autobiography:'Autobiography',memoir:'Memoir',essay:'Essay',article:'Article',speech:'Speech',letter:'Letter',poem:'Poem',play:'Play',story:'Story',note:'Note',talk:'Talk',diary:'Diary'};
const subjOf=p=>(p.tp=='fin'&&FSN[p.fs])||(p.tp=='wis'&&p.wk&&WKN[p.wk.k]?'Wisdom · '+WKN[p.wk.k]:'')||SUBJ[p.tp]||'Lesson';
const tyOf=p=>{if(!p)return 'report';if(TY[p.ty])return p.ty;const k=p._k||grpOf(p);if(k=='poems')return 'ink';
 if(k=='lessons')return ['philo','veda','ethics','hist','wis'].includes(p.tp)?'essay':['math','cs','ml','ai','stat','phys','chem','envs'].includes(p.tp)?'lab':'play';
 if(k=='world')return 'atlas';const tn=toneOf(p);
 if(k=='markets')return tn=='grim'||tn=='tense'?'alarm':'ledger';
 return {grim:'elegy',tense:'alarm',hopeful:'warm',upbeat:'bright'}[tn]||'report'};
const fontKey=tyOf;
const fontVars=p=>{const f=TY[tyOf(p)];return `--hf:${f[0]};--hw:${f[1]};--hl:${f[2]};--hs:${f[3]};--hi:${f[4]};--hx:${f[5]};--hv:${f[6]};--hlh:${f[7]};--kd:${f[8]};--ks:${f[9]};--ke:${f[10]}`};
/* kinetic headline: each word moves in once, the way the card's fx asks (its third part); sombre cards and poems only move softly */
const HDS=['rise','blur','slide','scale','drop','skew','flip'];
const hdOf=p=>{const ty=tyOf(p),tn=toneOf(p);let h=String(p&&p.fx||'').split('/')[2];if(!HDS.includes(h))h=HDS[hsh(String(p&&(p.key||p.t)||''))%HDS.length];
 if(ty=='ink'||ty=='elegy'||ty=='essay'||tn=='grim')return ['rise','blur','slide'].includes(h)?h:'blur';return h};
const kin=(p,t)=>{const w=String(t||'').split(/\s+/).filter(Boolean);return `<span class="kin k-${hdOf(p)}">${w.map((x,i)=>`<span class="kw" style="--i:${Math.min(i,12)}">${esc(x)}</span>`).join(' ')}</span>`};
const TNAME={grim:'Sombre',tense:'Tense',steady:'Steady',hopeful:'Hopeful',upbeat:'Good news'};
/* every post gets its group and, for starter lessons, its detail pages */
const prep=p=>{if(!p||p._k)return p;p._k=grpOf(p);p._id=p.id;if(!p.dt&&typeof DTL!='undefined'&&DTL[p.t])p.dt=DTL[p.t];return p};
let byKey={},KN=new Map();
const byId=id=>KN.get(id)||state.posts.find(p=>p.id===id);
