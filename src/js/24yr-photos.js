/* ---------- Photos (ph, DATA-SPEC 3.13): a real, freely licensed photo where it adds something (his ask, 19 Dec).
   News always; world, markets, timeless and the science, nature, animal and mindset lessons where a picture helps.
   On the card the photo stands where the drawn picture would (the drawing stays on the story page); on the story page
   it sits under the headline with its credit and licence linked to the photo's own page. Loaded lazily, sized before
   it arrives so nothing jumps while scrolling. ---------- */
const PHH=/^https:\/\/((upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\/|images\.unsplash\.com\/photo-|images\.pexels\.com\/photos\/|images-assets\.nasa\.gov\/image\/)/;
const PHP=/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|unsplash\.com\/photos\/|www\.pexels\.com\/photo\/|images\.nasa\.gov\/details\/)/;
const phOk=p=>!!(p&&p.ph&&typeof p.ph.u=='string'&&PHH.test(p.ph.u)&&p.ph.w>0&&p.ph.h>0);
function phB(p,pg){const f=p.ph,r=Math.max(1.25,Math.min(2,f.w/f.h)).toFixed(3),cr=`Photo: ${esc(f.by||'')}${f.lic?` · ${esc(f.lic)}`:''}`;
 return `<figure class="phf${pg?' pg':''}"><div class="phi" style="aspect-ratio:${r}"><img src="${esc(f.u)}" alt="${esc(f.alt||'')}" width="${f.w|0}" height="${f.h|0}" loading="lazy" decoding="async" fetchpriority="low" referrerpolicy="no-referrer" onload="this.classList.add('ok')" onerror="this.closest('figure').remove()"></div><figcaption>${pg&&typeof f.pg=='string'&&PHP.test(f.pg)?`<a href="${esc(f.pg)}" target="_blank" rel="noopener">${cr}</a>`:cr}</figcaption></figure>`}
{const _b=mkBody;mkBody=function(p){const h=_b(p);if(!phOk(p))return h;const ph=phB(p,0);
 if(h.includes('<div class="mdh'))return h.replace(/<div class="mdh[^"]*" data-a="1"><\/div>/,ph);
 if(p._k=='lessons'||p._tl)return h.includes('class="pl mkh"')?h+ph:h;
 return h}}
{const _p=page;page=function(p){const h=_p(p);if(!phOk(p))return h;const i=h.indexOf('</h1>');return i<0?h:h.slice(0,i+5)+phB(p,1)+h.slice(i+5)}}
