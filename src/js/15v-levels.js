/* ---------- reading levels: Simple, Standard and Expert on every card (his pick, 18 Dec; DATA-SPEC 3.3) ----------
   A card from 19 Dec carries rl {s, x}: a simple and an expert telling of b, written by the daily run and never made up
   on the phone. Standard is b itself. The default level lives in Settings; a card can be switched on its own page, and
   that choice is kept for that card. A card without rl (older days, built-in lessons) reads as Standard and shows no switch. */
const LVN={s:'Simple',m:'Standard',x:'Expert'};
function lvDef(){const v=ls.get('dr_lvl','m');return LVN[v]?v:'m'}
function lvMap(){const m=ls.get('dr_lvc',null);return m&&typeof m=='object'?m:{}}
/* Standard first, Expert by topic (his item 6, 22 Dec: "The default view ... needed to be 'Standard' ... User and reader should
   opt for expert toggle on interested topics"). Once on each device every saved level goes back to Standard (dr_lvreset; never in a test browser, which sets its own level);
   after that, Expert chosen on any card stays on for that card's topic (dr_lvt), Simple stays a choice for that one card,
   and Standard on a card of an Expert topic turns Expert off for the topic. */
(()=>{try{if(!navigator.webdriver&&ls.get('dr_lvreset','')!=='2026-12-22'){ls.set('dr_lvl','m');ls.set('dr_lvc',{});ls.set('dr_lvt',{});ls.set('dr_lvreset','2026-12-22')}}catch(e){}})();
function lvTop(){const m=ls.get('dr_lvt',null);return m&&typeof m=='object'?m:{}}
function lvOf(p){if(!p||!p.rl)return 'm';const c=lvMap()[p.key||p.id];if(LVN[c])return c;const t=p.tp&&lvTop()[p.tp];return t=='x'?'x':lvDef()}
/* the body text at the reader's level */
function bOf(p){const l=lvOf(p);return l=='s'&&p.rl?p.rl.s:l=='x'&&p.rl?p.rl.x:(p&&p.b)||''}
function lvBar(p){if(!p||!p.rl)return '';const l=lvOf(p);
 return `<div class="lvb" role="radiogroup" aria-label="Reading level">${Object.keys(LVN).map(k=>`<button type="button" role="radio" data-lvl="${k}" aria-checked="${l==k}" class="${l==k?'on':''}">${LVN[k]}</button>`).join('')}</div>`}
/* a choice on one card; the same as the default drops back to following the default */
function lvSet(p,l){const m=lvMap(),k=p.key||p.id;if(p.tp){const T=lvTop();if(l=='x')T[p.tp]='x';else delete T[p.tp];ls.set('dr_lvt',T)}if(l==lvDef()||l=='x')delete m[k];else m[k]=l;const ks=Object.keys(m);if(ks.length>400)ks.slice(0,ks.length-400).forEach(x=>delete m[x]);ls.set('dr_lvc',m)}
