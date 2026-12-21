/* What the app can draw, read by scripts/vocab.cjs so the day checker always matches the app. */
globalThis.DR_VOCAB=()=>({cardFields:Object.keys(san({})),scenes:Object.keys(SC).filter(k=>k!='line'),poemScenes:Object.keys(SP),kitSets:Object.keys(KSET),kitSkies:Object.keys(KSKY),kitParts:Object.keys(KP),charts:Object.keys(V),chartForms:Object.keys(CF),ty:Object.keys(TY),headlineFx:HDS.slice(),props:PROPS.slice(),icons:Object.keys(IIC),tones:Object.keys(TPAL),poemMotifs:Object.keys(LPOEM),lineCharts:Object.keys(LCH).filter(k=>!['icon','trolley','crowd'].includes(k)),storyIcons:Object.keys(MSIC).filter(k=>LIC[MSIC[k]])});
/* one card's timeline picture as SVG, for scripts/picture_sheet.cjs (no browser needed) */
globalThis.DR_PICTURE=p=>{prep(p);return mainArt(p)};
/* For you's order as paced (24yhp-pace.js), for the feel check and local tests: [id, hard news, sombre, carried] */
globalThis.DR_PACE=()=>(LIST||[]).map(p=>[p.id,paceHard(p),paceHeavy(p),CY.has(p.id)]);
/* Card look names on For you (24ym-mockup.js), for checking no two adjacent cards share a look */
globalThis.DR_LOOKS=()=>[...document.querySelectorAll('.feedin > article.post.mkc')].map(e=>e.dataset.look||'');
/* Share-card image generator metadata (N10), so feel_check can assert <300 KB without triggering a download */
globalThis.DR_SHAREPIC=async p=>{if(typeof buildShareBlob!='function')return null;const x=await buildShareBlob(p||state.posts[0]);return x?{size:x.size,type:x.type,width:x.width,height:x.height}:null};
