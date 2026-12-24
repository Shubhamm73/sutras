/* ---------- the two things a reader can do: Keep and Send ---------- */
function keepTap(p,b){const on=!kept(p.id);keepSet(p,on);buzz(on?[8,30,14]:6);
 $$('[data-id]').forEach(h=>{if(h._p&&h._p.id==p.id)$$('[data-keep]',h).forEach(k=>{k.classList.toggle('on',on);k.setAttribute('aria-pressed',on);$('span',k).textContent=on?'Kept':'Keep'})});
 if(on&&!RM.matches){$('.ic',b).animate([{transform:'scale(.7)'},{transform:'scale(1.25)',offset:.45},{transform:'none'}],{duration:340,easing:'ease-out'});const l=$('.line',b.closest('[data-id]'));if(l){l.classList.remove('lit');void l.offsetWidth;l.classList.add('lit')}}
 if(on&&!ls.get('dr_kept1',0)){ls.set('dr_kept1',1);toast('Kept in your book.')}}
/* the card: the ordinary side small, the line that stays large, on the opened picture. A grim post sends its first words and its source, nothing more */
const wrap=(x,t,w)=>{const o=[];let l='';for(const q of t.split(/\s+/)){const n=l?l+' '+q:q;if(x.measureText(n).width>w&&l){o.push(l);l=q}else l=n}if(l)o.push(l);return o};
async function flatScene(st,x,X,Y,W){/* draws an opened scene from its layers; each stands where its last keyframe leaves it */
 const host=el('flat');host.style.width=W+'px';host.style.height=Math.round(W*360/412)+'px';host.append(st);document.body.append(host);const R=host.getBoundingClientRect();
 const walk=(e,o)=>{for(const k of e.children){const s=getComputedStyle(k),a=o*+s.opacity;if(a<.01||s.display=='none')continue;if(k.tagName=='CANVAS'||k.tagName=='IMG'){const M=[];let q=k;while(q&&q!==host){M.unshift(q);q=q.offsetParent&&host.contains(q.offsetParent)?q.offsetParent:q.parentElement}
    x.save();x.globalAlpha=a;if(s.mixBlendMode=='screen')x.globalCompositeOperation='screen';let clip=null;for(const n of M){const c=getComputedStyle(n);x.translate(n.offsetLeft,n.offsetTop);const m=c.transform!='none'?new DOMMatrix(c.transform):null;if(m){const[ox,oy]=c.transformOrigin.split(' ').map(parseFloat);x.translate(ox,oy);x.transform(m.a,m.b,m.c,m.d,m.e,m.f);x.translate(-ox,-oy)}if(c.overflow=='hidden'||c.overflowX=='clip'){x.beginPath();x.rect(0,0,n.offsetWidth,n.offsetHeight);x.clip()}}
    try{if(k.tagName=='IMG'){const w=k.offsetWidth,h=k.offsetHeight,r=Math.max(w/k.naturalWidth,h/k.naturalHeight),sw=w/r,sh=h/r,[px,py]=s.objectPosition.split(' ').map(v=>parseFloat(v)/100);x.drawImage(k,(k.naturalWidth-sw)*px,(k.naturalHeight-sh)*py,sw,sh,0,0,w,h)}else x.drawImage(k,0,0,k.offsetWidth,k.offsetHeight)}catch(z){}x.restore()}else walk(k,a)}};
 x.save();x.translate(X,Y);const k=1;x.scale(k,k);x.beginPath();x.rect(0,0,W,W*360/412);x.clip();walk(host,1);x.restore();host.remove()}
async function cardFor(p){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),lt=isLt(),ink=lt?'#17130E':'#F3EFE8',mut=lt?'#6B645A':'#9A948A',bg=lt?'#fff':'#000',grim=p.mood=='grim';x.fillStyle=bg;x.fillRect(0,0,W,H);
 const serif=`"NS","Noto Serif",Georgia,serif`,dev=`"DV","Noto Serif Devanagari",serif`;try{await Promise.all([document.fonts.load(`40px NS`),document.fonts.load('40px DI'),p.verse&&document.fonts.load('40px DV','अ')])}catch(e){}
 /* a photo can't be drawn into a picture we send (its site doesn't allow it), so the scene stands in */
 let o=sceneOf(p.ph?{...p,ph:null}:p);const T=Math.round(W*360/412);try{const st=await SCN.draw(o);st.classList.add('fix');COL(st,o);await flatScene(st,x,0,96,W)}catch(e){}
 let g=x.createLinearGradient(0,96+T-240,0,96+T);g.addColorStop(0,lt?'#fff0':'#0000');g.addColorStop(1,bg);x.fillStyle=g;x.fillRect(0,96+T-240,W,240);g=x.createLinearGradient(0,96,0,220);g.addColorStop(0,bg);g.addColorStop(1,lt?'#fff0':'#0000');x.fillStyle=g;x.fillRect(0,96,W,124);
 x.textBaseline='alphabetic';x.fillStyle=ink;const small=(t,y,f)=>{x.font=f;const L=wrap(x,t,W-160);L.forEach((l,i)=>x.fillText(l,80,y+i*parseInt(f.match(/\d+/g).find(n=>+n>20))*1.36));return L.length};
 if(p.verse&&!grim){x.fillStyle=bg;x.globalAlpha=.0;x.globalAlpha=1;let y=96+T-60;const dv=/[\u0900-\u097f]/.test(p.verse.lines[0]),L=p.verse.lines;let s=L.length>2?50:58;const f=()=>`400 ${s}px ${dv?dev:serif}`;x.font=f();while(s>30&&L.some(l=>x.measureText(l).width>W-160)){s-=2;x.font=f()}x.fillStyle=ink;L.forEach((l,i)=>x.fillText(l,80,y+i*s*1.6));y+=L.length*s*1.6;x.fillStyle=mut;x.font=`400 32px DI,Inter,sans-serif`;x.fillText(p.verse.by.split(/[,(]/)[0],80,y+6)}
 else if(grim){x.fillStyle=ink;const n=small(p.top,96+T-40,`400 50px ${serif}`);x.fillStyle=mut;x.font='400 30px DI,Inter,sans-serif';if(p.s[0])x.fillText(p.s[0][0],80,96+T-40+n*68+14)}
 else{x.fillStyle=mut;x.font=`400 34px DI,Inter,sans-serif`;let L=wrap(x,p.top,W-160).slice(0,3);let s=p.line.length>80?56:p.line.length>52?62:70,B;for(;s>40;s-=2){x.font=`400 ${s}px ${serif}`;B=wrap(x,p.line||p.top,W-150);if(B.length*s*1.26+L.length*46<330)break}
  let y=H-150-(B.length-1)*s*1.26;x.fillStyle=ink;B.forEach((l,i)=>x.fillText(l,80,y+i*s*1.26));y-=s+20+(L.length-1)*46;x.fillStyle=mut;x.font=`400 34px DI,Inter,sans-serif`;L.forEach((l,i)=>x.fillText(l,80,y+i*46))}
 x.fillStyle=mut;x.font='500 30px DI,Inter,sans-serif';x.fillText('Sutras',80,H-62);x.textAlign='right';x.font='400 30px DI,Inter,sans-serif';x.fillText(location.host.replace(/^www\./,''),W-80,H-62);
 return new Promise(ok=>c.toBlob(ok,'image/jpeg',.9))}
/* the link shows the ordinary side in WhatsApp, and opens on the post, about to turn (tools/publish.mjs makes the page s/…) */
const APPURL=location.origin+location.pathname.replace(/index\.html$/,'');
const linkFor=p=>p.id.startsWith('p:')&&/^\d{4}-/.test(p.d)?APPURL+'s/'+p.d+'.'+p.key:APPURL+'?p='+encodeURIComponent((/^\d{4}-/.test(p.d)?p.d:'')+'~'+p.id);
const CARDS=new Map();
async function sendTap(p){buzz(8);const url=linkFor(p),text=p.top;let card=CARDS.get(p.id);
 sheetUp(`<div class="card"><div class="cwait"></div></div><div class="sr three"><button data-k="i">${ic('down')}<span>Save</span></button><button data-k="l">${ic('link')}<span>Copy link</span></button><button data-k="s" class="go">${ic('send')}<span>Send</span></button></div>`,b=>{let blob=null;
  Promise.resolve(card||cardFor(p)).then(x=>{blob=x;if(!x||!b.isConnected)return;CARDS.set(p.id,x);if(CARDS.size>6)CARDS.delete(CARDS.keys().next().value);const m=new Image;m.alt='The card you are sending';m.src=URL.createObjectURL(x);m.onload=()=>{URL.revokeObjectURL(m.src);const c=$('.card',b);if(c){c.replaceChildren(m);if(!RM.matches)m.animate([{opacity:0},{opacity:1}],{duration:260})}}}).catch(()=>{const c=$('.card',b);if(c)c.remove()});
  b.onclick=async e=>{const k=e.target.closest('[data-k]');if(!k)return;const w=k.dataset.k;
   if(w=='s'){const f=blob&&new File([blob],'sutras.jpg',{type:'image/jpeg'}),d=f&&navigator.canShare&&navigator.canShare({files:[f]})?{files:[f],text:text+'\n'+url}:{text,url};
    if(navigator.share){try{await navigator.share(d);act3.send(p);tally('challenge');sheetOff()}catch(x){if(x&&x.name!='AbortError')copy(text+'\n'+url)}}else copy(text+'\n'+url)}
   else if(w=='l')copy(url);else if(w=='i'&&blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sutras-'+(p.key||'card')+'.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);act3.send(p);toast('Picture saved.')}}})
 async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied. Paste it to someone.')}catch(e){prompt('Copy this',t)}act3.send(p);sheetOff()}}
