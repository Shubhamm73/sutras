/* ---- Memes (Shubham, 19 Dec; DATA-SPEC 3.11) ----
   A day's `memes` are the best trending and viral memes of the day: a picture, a GIF or a short clip, each shown from
   its original host (never a copy here), with our caption, why it is everywhere and a credited link to the post.
   For you mixes them in as boxes between posts (after the 3rd, 9th, 16th ... post, away from the Wait, what? boxes);
   the Memes chip lists every meme on the device, newest first. A GIF or clip plays, silent and looping, only while it
   is on screen, and never by itself under Calm motion or reduced motion (then it waits for a tap). Nothing here is a
   post: no likes, reads or ranking. */
if(!X.smile)X.smile='<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>';
const MMED={pic:/^https:\/\/(i\.redd\.it|i\.imgur\.com|media[0-9]?\.giphy\.com|i\.giphy\.com|upload\.wikimedia\.org)\/\S+\.(jpe?g|png|webp)$/i,
  gif:/^https:\/\/(i\.redd\.it|i\.imgur\.com|media[0-9]?\.giphy\.com|i\.giphy\.com)\/\S+\.(gif|webp|mp4)$/i,
  clip:/^https:\/\/(v\.redd\.it\/\S+\.mp4|i\.imgur\.com\/\S+\.mp4|media[0-9]?\.giphy\.com\/\S+\.mp4|www\.youtube\.com\/embed\/[A-Za-z0-9_-]{11})(\?\S*)?$/i};
const memeOk=m=>m&&MMED[m.k]&&MMED[m.k].test(m.m||'');
const memesOf=d=>(d&&Array.isArray(d.memes)?d.memes:[]).filter(memeOk).map((m,i)=>({...m,d:d.date,id:'meme:'+d.date+':'+i}));
const memesAll=()=>{const out=[...memesOf(state.data)];for(const d of Object.keys(state.days).sort().reverse())if(d!==state.data.date)out.push(...memesOf(state.days[d]));return out};
const mmStill=()=>RM.matches||document.documentElement.classList.contains('cm');
function memeMedia(m){const w=+m.w||480,h=+m.h||360,r=`aspect-ratio:${w}/${h}`;
  const yt=/youtube\.com\/embed\/([A-Za-z0-9_-]{11})/.exec(m.m);
  if(yt)return `<button type="button" class="mmv mmyt" style="${r}" data-yt="${esc(yt[1])}" aria-label="Play the clip"><img src="https://i.ytimg.com/vi/${esc(yt[1])}/hqdefault.jpg" alt="${esc(m.alt||'')}" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="mmp">${ic('play')}</span></button>`;
  if(/\.mp4(\?|$)/i.test(m.m))return `<div class="mmv" style="${r}"><video src="${esc(m.m)}" muted loop playsinline preload="none" aria-label="${esc(m.alt||'')}"></video><button type="button" class="mmp" aria-label="Play">${ic('play')}</button></div>`;
  return `<div class="mmv" style="${r}"><img src="${esc(m.m)}" width="${w}" height="${h}" alt="${esc(m.alt||'')}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`}
const memeB=m=>{if(HBX.has(m.id))return '';const td=state.data&&state.data.date;
  return `<div class="memc" data-mid="${esc(m.id)}"><div class="mtg">${ic('smile')}<span>Memes</span>${m.d&&m.d!==td?`<i>${esc(cyDay(m.d))}</i>`:''}</div><p class="mtx">${esc(m.t)}</p>${memeMedia(m)}${m.why?`<p class="mwy">${esc(m.why)}</p>`:''}${bxpB(m.xp,'Expert: where it comes from')}<div class="mft"><span>by ${esc(m.by||'')}</span><a href="${esc(m.s&&m.s[1]||'#')}" target="_blank" rel="noopener noreferrer">Open on ${esc(m.s&&m.s[0]||'the site')} ›</a></div>${bxActs(m.id)}</div>`};
const MMH={at:{}};
if(typeof FFS!='undefined'&&!FFS.some(f=>f[0]=='memes'))FFS.splice(FFS.findIndex(f=>f[0]=='wow')>=0?FFS.findIndex(f=>f[0]=='wow'):FFS.length,0,['memes','Memes']);
{const _c=compose;compose=function(){const r=_c.apply(this,arguments);MMH.at={};if(state.f!='all'||!r)return r;
  if(typeof FF!='undefined'&&FF=='memes'){r.list=[];const A=memesAll();r.head=(r.head||'')+(A.map(memeB).join('')||empty('No memes yet','They come with each morning’s edition.'));r.seenL=[];return r}
  if(typeof FF!='undefined'&&FF!='all')return r;
  const M=typeof TODAY_MEME!='undefined'&&TODAY_MEME?[TODAY_MEME]:[],L=r.list||[];if(M[0]){const at=L[2]||L[L.length-1];if(at)MMH.at[at.id]=M[0]}return r}}
{const _p=post;post=function(p,i){const h=_p(p,i);return p&&MMH.at[p.id]&&state.f=='all'?memeB(MMH.at[p.id])+h:h}}
/* GIFs and clips play only while on screen; a tap plays or pauses; a YouTube clip loads only when tapped */
const mmIO=typeof IntersectionObserver!='undefined'?new IntersectionObserver(es=>{for(const e of es){const v=e.target;
  if(e.isIntersecting&&e.intersectionRatio>=.6&&!mmStill()){v.preload='auto';v.play().catch(()=>{})}else if(!v.paused)v.pause()}},{threshold:[0,.6]}):null;
function mmWatch(root){if(!mmIO)return;for(const v of (root||document).querySelectorAll('.memc video:not([data-mw])')){v.dataset.mw='1';mmIO.observe(v)}}
if(typeof MutationObserver!='undefined')new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType==1&&(n.matches('.memc')||n.querySelector('.memc')))mmWatch(n)}).observe(document.body,{childList:true,subtree:true});
dev.addEventListener('click',e=>{const T=e.target;
  const y=T.closest('.mmyt');if(y){e.stopPropagation();e.preventDefault();y.outerHTML=`<div class="mmv" style="${y.getAttribute('style')}"><iframe src="https://www.youtube-nocookie.com/embed/${esc(y.dataset.yt)}?autoplay=1&mute=1&playsinline=1" title="Clip" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;return}
  const b=T.closest('.memc .mmv');if(b&&!T.closest('a')){const v=b.querySelector('video');if(!v)return;e.stopPropagation();e.preventDefault();if(v.paused){v.preload='auto';v.play().catch(()=>{})}else v.pause();b.classList.toggle('on',!v.paused);return}},true);
document.addEventListener('play',e=>{const b=e.target.closest&&e.target.closest('.mmv');if(b)b.classList.add('on')},true);
document.addEventListener('pause',e=>{const b=e.target.closest&&e.target.closest('.mmv');if(b)b.classList.remove('on')},true);
