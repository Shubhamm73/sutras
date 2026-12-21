/* What the app can draw, read by scripts/vocab.cjs so the day checker always matches the app. */
globalThis.DR_VOCAB=()=>({cardFields:Object.keys(san({})),scenes:Object.keys(SC).filter(k=>k!='line'),poemScenes:Object.keys(SP),kitSets:Object.keys(KSET),kitSkies:Object.keys(KSKY),kitParts:Object.keys(KP),charts:Object.keys(V),chartForms:Object.keys(CF),ty:Object.keys(TY),headlineFx:HDS.slice(),props:PROPS.slice(),icons:Object.keys(IIC),tones:Object.keys(TPAL),poemMotifs:Object.keys(LPOEM),lineCharts:Object.keys(LCH).filter(k=>!['icon','trolley','crowd'].includes(k)),storyIcons:Object.keys(MSIC).filter(k=>LIC[MSIC[k]])});
/* one card's timeline picture as SVG, for scripts/picture_sheet.cjs (no browser needed) */
globalThis.DR_PICTURE=p=>{prep(p);return mainArt(p)};
/* For you's order as paced (24yhp-pace.js), for the feel check and local tests: [id, hard news, sombre, carried] */
/* DR_QUOTE(n): shuffle today's For you n times, pace it and keep quotes apart; counts the times the Wisdom card still sits next to a poem or verse, or three hard-news cards end up in a row */
globalThis.DR_QUOTE=n=>{const T=(LIST||[]).filter(p=>!CY.has(p.id)),R=(LIST||[]).filter(p=>CY.has(p.id));let near=0,run=0,wis=T.some(qWis),id=(T.find(qWis)||{}).id||'';for(let t=0;t<(n||200);t++){const S=T.slice();for(let a=S.length-1;a>0;a--){const b=Math.floor(Math.random()*(a+1));[S[a],S[b]]=[S[b],S[a]]}const L=[...S,...R];paceList(L);quoteApart(L);const i=L.findIndex(qWis);if(i>=0&&(qLook(L[i-1])&&!qWis(L[i-1])||qLook(L[i+1])&&!qWis(L[i+1])))near++;for(let k=2;k<T.length;k++)if(paceHard(L[k])&&paceHard(L[k-1])&&paceHard(L[k-2])){run++;break}}return {wis,id,near,run,n:n||200}};
globalThis.DR_PACE=()=>(LIST||[]).map(p=>[p.id,paceHard(p),paceHeavy(p),CY.has(p.id)]);
/* Card look names on For you (24ym-mockup.js), for checking no two adjacent cards share a look */
globalThis.DR_LOOKS=()=>[...document.querySelectorAll('.feedin > article.post.mkc')].map(e=>e.dataset.look||'');
/* Share-card image generator metadata (N10), so feel_check can assert <300 KB without triggering a download */
globalThis.DR_SHAREPIC=async p=>{if(typeof buildShareBlob!='function')return null;const x=await buildShareBlob(p||state.posts[0]);return x?{size:x.size,type:x.type,width:x.width,height:x.height}:null};
/* Today in 3 (24zn-newcomer.js, DATA-SPEC 3.22): its size and shape, so feel_check can assert under 300 KB and 9:16 without a download */
globalThis.DR_TODAY3=async()=>{if(typeof today3Blob!='function')return null;const x=await today3Blob();if(!x)return null;const im=await createImageBitmap(x.blob);return {size:x.size,type:x.blob.type,width:im.width,height:im.height}};
/* mark one post read by id, as the Mark read button does, so feel_check can watch the reading line move */
globalThis.DR_MARKREAD=id=>{const p=byId(id);return p?markRead(p,true):false};
