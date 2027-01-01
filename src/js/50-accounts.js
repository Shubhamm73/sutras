/* ---------- accounts (docs/ACCOUNTS.md). Google sign-in through Supabase, so likes, saves,
   notes, highlights, what was read and the mix follow a reader to every device. Plain fetch, no SDK. Open to anyone
   with the link; the app works the same signed out and keeps everything on the device.
   ACC_CFG is the project's address and its publishable key. Both are public by design (every phone needs them), and
   the table's row-level security lets each signed-in reader see and change only their own row. Empty: no sign-in shows. */
const ACC_CFG={url:'https://kilukjwmiduyismlzwmp.supabase.co',key:'sb_publishable_jJ-Cz5vbdNMiNANTE5NkvQ_6eqQX0Um'};
const acCfg=()=>ACC_CFG.url&&ACC_CFG.key?ACC_CFG:null;
const AC={s:ls.get('dr_acct',null),busy:null,last:0,err:'',dev:ls.get('dr_dev',null),devs:0,dirty:false,t:0};
if(!AC.dev){AC.dev=Math.random().toString(36).slice(2,10);ls.set('dr_dev',AC.dev)}
const acIn=()=>!!(acCfg()&&AC.s&&AC.s.at&&AC.s.id);
const acSave=()=>ls.set('dr_acct',AC.s);
function acHdr(auth){const c=acCfg();const h={apikey:c.key,'Content-Type':'application/json'};if(auth&&AC.s)h.Authorization='Bearer '+AC.s.at;return h}
async function acJSON(r){let j=null;try{j=await r.json()}catch(e){}return j}
function acTake(j){if(!j||!j.access_token)return false;AC.s={...(AC.s||{}),at:j.access_token,rt:j.refresh_token||(AC.s&&AC.s.rt),exp:Date.now()+((+j.expires_in||3600)-60)*1000};acSave();return true}
async function acUser(){const c=acCfg();const r=await fetch(c.url+'/auth/v1/user',{headers:acHdr(true)});if(!r.ok)throw new Error('user '+r.status);const u=await acJSON(r)||{},m=u.user_metadata||{};
 AC.s={...AC.s,id:u.id,email:u.email||'',name:m.full_name||m.name||''};acSave();acHaveAll()}
async function acFresh(){if(!AC.s)return false;if(AC.s.exp>Date.now())return true;if(!AC.s.rt)return false;const c=acCfg();
 const r=await fetch(c.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:acHdr(false),body:JSON.stringify({refresh_token:AC.s.rt})});
 if(r.status==400||r.status==401){AC.s=null;acSave();AC.err='Your sign-in ended. Sign in again to keep syncing.';return false}if(!r.ok)throw new Error('refresh '+r.status);return acTake(await acJSON(r))}
/* in the Android app Google refuses to sign in inside the page, so it opens in a browser tab. No token travels in a link: the tab brings back a code, and
   only this app holds the other half that makes it worth anything (PKCE). signed-in.html hands it over */
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function acSignInApp(c){const v=b64u(crypto.getRandomValues(new Uint8Array(48)));ls.set('dr_pkce',{v,t:Date.now()});const h=b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));
 APP.say('tab',{u:c.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+'/signed-in')+'&code_challenge='+h+'&code_challenge_method=s256'})}
async function acBackApp(m){const k=obj(ls.get('dr_pkce',{})),c=acCfg(),bad=()=>toast('Sign-in didn’t finish. Try again from your book, Settings.');if(!k.v||!c)return;ls.set('dr_pkce',null);if(m.error||!m.code){if(!/cancel|denied/i.test(m.error||''))bad();return}if(Date.now()-k.t>36e5)return bad();
 try{const r=await fetch(c.url+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:c.key,'Content-Type':'application/json'},body:JSON.stringify({auth_code:m.code,code_verifier:k.v})});if(!r.ok||!acTake(await acJSON(r)))throw 0;await acUser();AC.err='';acPaint();toast('Signed in. Your Sutras now syncs.');await acSync(true);acPaint()}catch(e){if(AC.s&&!AC.s.id){AC.s=null;acSave()}bad()}}
if(APP.on)APP.when('signin',acBackApp);
function acSignIn(){const c=acCfg();if(!c)return;if(APP.on){acSignInApp(c);return}location.href=c.url+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(location.origin+location.pathname)}
async function acSignOut(){const c=acCfg(),s=AC.s;AC.s=null;acSave();AC.err='';try{if(c&&s)fetch(c.url+'/auth/v1/logout',{method:'POST',headers:{apikey:c.key,Authorization:'Bearer '+s.at}}).catch(()=>{})}catch(e){}}

/* ---- what travels, and how two devices' copies are put together ----
   ids: one entry per post; the newer of an add and a removal wins (dr_sm keeps the time of each, a month for adds,
   three months for removals), so a like taken back on the phone stays taken back on the laptop.
   max: counts per day, the larger wins. prof: per-topic counts, the larger wins. walk: trails, both kept.
   whole: the newer copy wins. Settings, text size, place in the list and searches stay on each device. */
const ACK={dr_saved:'ids',dr_liked:'ids',dr_notes:'ids',dr_hl:'ids',dr_hid:'ids',dr_read:'ids',dr_seen:'ids',dr_rev:'ids',dr_lean:'ids',dr_guess:'ids',dr_words:'ids',dr_calls:'ids',dr_heard:'ids',
 dr_act:'max',dr_done:'max',dr_learn_days:'max',dr_prof:'prof',dr_walk:'walk',dr_mix:'whole',dr_verse:'whole',dr_trails:'whole',dr_taste3:'whole',dr_day3:'whole',dr_ret3:'whole',dr_way:'whole',dr_place:'whole'};
let acSM=ls.get('dr_sm',null);if(!acSM||typeof acSM!='object')acSM={m:{},w:{}};if(!acSM.m)acSM.m={};if(!acSM.w)acSM.w={};
const acHave={},acHaveAll=()=>{for(const k in ACK)if(ACK[k]=='ids'){const v=ls.get(k,{});acHave[k]=new Set(v&&typeof v=='object'?Object.keys(v):[])}};
let acSMT=0;const acSMsave=()=>{clearTimeout(acSMT);acSMT=setTimeout(()=>ls.set('dr_sm',acSM),400)};
function acPrune(){const now=Date.now(),A=30*864e5,D=90*864e5;for(const k in acSM.m){const m=acSM.m[k];for(const id in m){const [t,a]=m[id];if(now-t>(a?A:D))delete m[id]}}}
/* every save of a travelling key notes what changed, then asks for a sync a little later */
const ACRAW=ls.set.bind(ls);
/* signed out, nothing is noted (no work on each save); signing in takes the lists as they stand (acHaveAll) */
ls.set=function(k,v){ACRAW(k,v);const kind=ACK[k];if(!kind||!acIn())return;const now=Date.now();
 if(kind=='ids'&&v&&typeof v=='object'){const was=acHave[k]||new Set(),is=new Set(Object.keys(v)),m=acSM.m[k]||(acSM.m[k]={});
  for(const id of is)if(!was.has(id))m[id]=[now,1];for(const id of was)if(!is.has(id))m[id]=[now,0];acHave[k]=is}
 else acSM.w[k]=now;acSMsave();AC.dirty=true;clearTimeout(AC.t);AC.t=setTimeout(()=>acSync(),20000)};
if(acIn())acHaveAll();
function acLocal(){const v={};for(const k in ACK){const x=ls.get(k,null);if(x!=null)v[k]=x}return {v,m:acSM.m,w:acSM.w}}
function acMergeIds(a,b,ma,mb){const out={},m={},ids=new Set([...Object.keys(a||{}),...Object.keys(b||{}),...Object.keys(ma||{}),...Object.keys(mb||{})]);
 for(const id of ids){const sa=(ma||{})[id]||(a&&id in a?[0,1]:null),sb=(mb||{})[id]||(b&&id in b?[0,1]:null);
  const w=!sb||(sa&&(sa[0]>sb[0]||(sa[0]==sb[0]&&sa[1]>=sb[1])))?sa:sb;if(!w)continue;if((ma||{})[id]||(mb||{})[id])m[id]=w;
  if(w[1]){const val=w===sa?(a&&id in a?a[id]:b&&b[id]):(b&&id in b?b[id]:a&&a[id]);if(val!==undefined)out[id]=val}}return [out,m]}
function acMergeProf(a,b){if(!isObj(a))return b;if(!isObj(b))return a;const ra=+a.rs||0,rb=+b.rs||0;/* a reset (Your mix) starts the counts again everywhere */
 if(rb>ra)[a,b]=[b,a];const o=JSON.parse(JSON.stringify(a));o.t=o.t||{};
 if(ra===rb)for(const [tp,s] of Object.entries(b.t||{})){const x=o.t[tp]||(o.t[tp]={});for(const f of ['v','dw','s','dp','r','w','sk'])x[f]=Math.max(+x[f]||0,+s[f]||0)}
 for(const k of ['c','fx','miss','mast','deep']){o[k]=o[k]||{};for(const [id,val] of Object.entries(b[k]||{}))if(!(id in o[k])||((val&&val.v)||0)>((o[k][id]&&o[k][id].v)||0))o[k][id]=val}
 const ks=Object.keys(o.c);if(ks.length>500)ks.slice(0,ks.length-500).forEach(k=>delete o.c[k]);return o}
function acMerge(L,R){if(!R||!isObj(R.v))return L;const v={},m={},w={};
 for(const [k,kind] of Object.entries(ACK)){const a=L.v[k],b=R.v[k];
  if(kind=='ids'){const [o,mm]=acMergeIds(isObj(a)?a:{},isObj(b)?b:{},(L.m||{})[k],(R.m||{})[k]);v[k]=o;m[k]=mm}
  else if(kind=='max'){const o={...(isObj(a)?a:{})};for(const [d,n] of Object.entries(isObj(b)?b:{}))o[d]=Math.max(+o[d]||0,+n||0);v[k]=o}
  else if(kind=='prof')v[k]=acMergeProf(a,b);
  else if(kind=='walk'){const seenW=new Set(),o=[];for(const x of [...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])]){const s=Array.isArray(x)&&x.join('|');if(!s||seenW.has(s))continue;seenW.add(s);o.push(x)}o.sort((x,y)=>(x[2]||0)-(y[2]||0));v[k]=o.slice(-400)}
  else{const ta=(L.w||{})[k]||0,tb=(R.w||{})[k]||0;v[k]=tb>ta&&b!=null?b:a;w[k]=Math.max(ta,tb)}
  if(v[k]==null||(kind=='whole'&&v[k]===undefined))delete v[k]}
 for(const k in L.w||{})if(!(k in w))w[k]=Math.max(L.w[k]||0,(R.w||{})[k]||0);return {v,m,w}}
/* the copy on this device takes in what came from the account, and the lists on screen follow */
function acApply(M){let ch=false;for(const k in ACK){if(!(k in M.v))continue;const s=JSON.stringify(M.v[k]);if(s===JSON.stringify(ls.get(k,null)))continue;ch=true;ACRAW(k,M.v[k]);
  if(ACK[k]=='ids')acHave[k]=new Set(Object.keys(M.v[k]||{}));}
 acSM.m=M.m;acSM.w=M.w;acPrune();ACRAW('dr_sm',acSM);if(ch)loadST();return ch}
async function acPull(){const c=acCfg(),r=await fetch(c.url+'/rest/v1/sutras_state?select=data&user_id=eq.'+encodeURIComponent(AC.s.id),{headers:acHdr(true),cache:'no-store'});
 if(!r.ok)throw new Error('read '+r.status);const j=await acJSON(r);return Array.isArray(j)&&j[0]&&isObj(j[0].data)?j[0].data:null}
async function acPush(data){const c=acCfg(),r=await fetch(c.url+'/rest/v1/sutras_state?on_conflict=user_id',{method:'POST',headers:{...acHdr(true),Prefer:'resolution=merge-duplicates,return=minimal'},
 body:JSON.stringify({user_id:AC.s.id,data,updated_at:new Date().toISOString()})});if(!r.ok)throw new Error('save '+r.status)}
/* one sync: read the account's copy, put the two together, keep the result here, and save it back when it differs */
function acSync(force){if(!acIn())return Promise.resolve(false);if(AC.busy)return AC.busy;clearTimeout(AC.t);
 AC.busy=(async()=>{try{if(!(await acFresh()))return false;const R=await acPull(),L=acLocal(),M=acMerge(L,R);const ch=acApply(M);
   const now=Date.now(),dev={...((R&&R.dev)||{})};const stale=!dev[AC.dev]||now-dev[AC.dev]>6*3600e3;dev[AC.dev]=now;for(const d in dev)if(now-dev[d]>60*864e5)delete dev[d];
   AC.devs=Object.keys(dev).filter(d=>now-dev[d]<30*864e5).length;const out={ver:1,...M,dev};
   if(force||AC.dirty||stale||!R||JSON.stringify(R.v)!==JSON.stringify(M.v)){AC.dirty=false;await acPush(out)}
   AC.last=now;AC.err='';ls.set('dr_aclast',{t:now,n:AC.devs});if(ch)bookFresh();acPaint();return ch}
  catch(e){AC.err=navigator.onLine===false?'Offline. Sutras syncs when you are back online.':'Couldn’t sync just now. Sutras tries again soon.';acPaint();return false}
  finally{AC.busy=null}})();return AC.busy}
{const l=ls.get('dr_aclast',null);if(l){AC.last=l.t||0;AC.devs=l.n||0}}
async function acDelete(){const c=acCfg();if(!(await acFresh()))return false;const r=await fetch(c.url+'/rest/v1/sutras_state?user_id=eq.'+encodeURIComponent(AC.s.id),{method:'DELETE',headers:acHdr(true)});return r.ok}

/* back from Google (00b-account-return.js caught the address) */
if(AUTHX){const x=AUTHX;AUTHX=null;
 if(x.access_token&&acCfg()){acTake(x);VWF.hold=true;acUser().then(()=>{VWF.hold=false;toast('Signed in. Your Sutras now syncs.');return acSync(true)}).then(()=>{acPaint()}).catch(()=>{VWF.hold=false;AC.s=null;acSave();toast('Sign-in didn’t finish. Try again from your book, Settings.')})}
 else if(x.error)setTimeout(()=>toast(/cancel|denied|access_denied/i.test(x.error+' '+(x.error_description||''))?'Sign-in cancelled':'Sign-in didn’t finish. Try again from your book, Settings.'),1200)}
/* sync when the app opens, when it comes back to the screen, and a moment after it is put away */
if(acIn())setTimeout(()=>idle(()=>acSync()),3000);
document.addEventListener('visibilitychange',()=>{if(!acIn())return;if(document.hidden){if(AC.dirty)acSync()}else if(Date.now()-AC.last>60000)acSync()});
addEventListener('online',()=>{if(acIn())acSync()});

/* ---- the box in Settings ---- */
const acAgo=t=>{const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':Math.round(s/86400)+' d ago'};
function acBox(){if(!acCfg())return '';const err=AC.err?`<em>${esc(AC.err)}</em>`:'';
 if(!acIn())return `<div class="set acb"><div><b>The same book on every device</b><span>Signed out, everything stays on this one.</span>${err}</div><button class="acin" data-ac="in">Sign in with Google</button></div>`;
 const s=AC.s,n=AC.devs||1;return `<div class="set acb"><div><b>${esc(s.name||s.email||'Signed in')}</b><span>${s.name&&s.email?esc(s.email)+' · ':''}On ${n} ${n==1?'device':'devices'}${AC.last?' · '+acAgo(AC.last):''}</span>${err}</div><p class="acr"><button data-ac="now">Sync now</button><button data-ac="out">Sign out</button><button data-ac="del">Delete the online copy</button></p></div>`}
function acPaint(){const b=$('.acb');if(!b)return;const t=document.createElement('template');t.innerHTML=acBox();b.replaceWith(t.content)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ac]');if(!b)return;const k=b.dataset.ac;buzz(6);
 if(k=='in')acSignIn();else if(k=='now'){b.textContent='Syncing';acSync(true).then(()=>{acPaint();toast(AC.err||'Synced.')})}
 else if(k=='out'){acSignOut();acPaint();toast('Signed out. Everything stays on this device.')}
 else if(k=='del'){if(b.dataset.sure){b.textContent='Deleting';acDelete().then(ok=>{toast(ok?'The online copy is deleted. This device keeps everything.':'Couldn’t delete it just now.');if(ok)acSignOut();acPaint()}).catch(()=>{toast('Couldn’t delete it just now.');acPaint()})}
  else{b.dataset.sure='1';b.textContent='Tap again to delete it';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Delete the online copy'}},4000)}}});
