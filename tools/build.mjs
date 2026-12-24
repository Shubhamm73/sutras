// Builds index.html from src/. Run: node tools/build.mjs   (add --check to verify index.html is up to date)
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {light} from './light.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),src=join(root,'src');
const rd=p=>readFileSync(join(src,p),'utf8');
const cat=(dir,ok=()=>true)=>readdirSync(join(src,dir)).filter(f=>!f.startsWith('.')&&ok(f)).sort().map(f=>rd(join(dir,f))).join('');
/* the styles before the light-and-colour look (24 Dec) sit in one cascade layer, in the same order as ever, so they win and lose
   among themselves exactly as before; the new look's files (src/css/n*.css) sit outside it, so any rule of theirs beats any of
   the old ones with no !important and no longer selector. An old !important still wins: take it out of the old file instead. */
const isNew=f=>f.startsWith('n');
const old=cat('css',f=>!isNew(f)),fresh=cat('css',isNew);
/* light mode: a twin of every colour rule of the old styles, made here from the dark ones (tools/light.mjs). The new look's files
   use named colours only (src/css/n0-tokens.css) and give each its light value there, so they need no twin */
/* the light styles sit in their own sheet that is switched off (media "not all") unless light mode is on, so pure black mode
   never pays for matching them; the line after it switches the sheet on before first paint when light mode was chosen */
const html=rd('head.html')+'<style>@layer old{'+old+'}'+fresh+'</style><style id="ltcss" media="not all">@layer old{'+light(old)+'}</style><script>if(document.documentElement.classList.contains(\'lt\'))document.getElementById(\'ltcss\').media=\'all\'</script>'+rd('body.html')+'<script>'+cat('js')+'</script>'+rd('tail.html');
const out=join(root,'index.html');
if(process.argv.includes('--check')){const cur=readFileSync(out,'utf8');if(cur!==html){console.error('index.html is out of date: run node tools/build.mjs');process.exit(1)}console.log('index.html is up to date');}
else{writeFileSync(out,html);console.log('built index.html',Buffer.byteLength(html),'bytes');}
