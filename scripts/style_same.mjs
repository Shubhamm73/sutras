#!/usr/bin/env node
/* Nothing on screen changed: opens the app built from an older index.html (BASE) and the current one side by side in real
   headless Chrome, takes the same steps in both (For you, a story at its top and end, Markets, Lessons, Poems, You,
   Settings, History) in pure black and light mode at phone 390x844, tablet landscape 1024x768 and laptop 1280x800, and
   compares the computed style of every element on each screen. For a cleanup of the style files that must change nothing:
   any element whose style differs is listed with the properties that differ. Run once against BASE itself first, so that
   the app's own changes between two loads (noise) are known and left out.
   Usage:  git show origin/main:index.html > /tmp/base.html && node scripts/style_same.mjs /tmp/base.html
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH)
   Exit:   0 the same everywhere, 1 something differs */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASEFILE = process.argv[2];
if (!BASEFILE || !fs.existsSync(BASEFILE)) { console.error('usage: node scripts/style_same.mjs BASE_INDEX.html'); process.exit(2); }
const BASEHTML = fs.readFileSync(BASEFILE);
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.mp3': 'audio/mpeg'};
/* the older page is served at /_base.html beside index.html, so both read the same data files */
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  if (p === '/_base.html') { res.writeHead(200, {'content-type': MIME['.html']}); res.end(BASEHTML); return; }
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URLB = `http://127.0.0.1:${server.address().port}/`;
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/index.json'), 'utf8'));
const NEWEST = [...(index.days || []).map(d => d.date || d)].sort().pop();
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'});
const wait = ms => new Promise(r => setTimeout(r, ms));
/* a fixed clock and a fixed Math.random, so both pages draw the same posts in the same order */
const init = lt => `(()=>{const R=Date,t0=new R('${NEWEST}T08:00:00+05:30').getTime(),s0=R.now();class D extends R{constructor(...a){super(...(a.length?a:[t0+Math.floor((R.now()-s0)/60000)*0]))}static now(){return t0}}window.Date=D;
let s=12345;Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']));localStorage.setItem('dr_set',JSON.stringify({lt:${lt}}))}catch(e){}})()`;
/* every element's computed style, as one short hash each (the full list is read only where hashes differ) */
/* sizes and positions worked out from the layout are left out: one real change shows as the style it changed, not as the
   height of everything around it */
const dump = () => { document.getAnimations().forEach(a => { try { a.finish() } catch (e) { a.cancel() } });
  const SKIP = /^(--.*|width|height|block-size|inline-size|perspective-origin|transform-origin|top|left|right|bottom|inset.*|x|y|cx|cy|r|rx|ry|d)$/;
  const h = s => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) } return (x >>> 0).toString(36) };
  return [...document.querySelectorAll('body *')].map(e => { const cs = getComputedStyle(e); let s = ''; for (let i = 0; i < cs.length; i++) if (!SKIP.test(cs[i])) s += cs[i] + ':' + cs.getPropertyValue(cs[i]) + ';';
    return (e.tagName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\s+/).slice(0, 2).join('.') : '')) + '|' + h(s) }) };
const detail = idx => { const e = [...document.querySelectorAll('body *')][idx]; if (!e) return {}; const cs = getComputedStyle(e), o = {}; for (let i = 0; i < cs.length; i++) o[cs[i]] = cs.getPropertyValue(cs[i]);
  const path = []; for (let x = e; x && x !== document.body && path.length < 5; x = x.parentElement) path.unshift(x.tagName.toLowerCase() + (typeof x.className === 'string' && x.className.trim() ? '.' + x.className.trim().split(/\s+/).slice(0, 3).join('.') : ''));
  o[' path'] = path.join(' > '); return o };
const steps = [
  ['feed', async E => {}],
  ['feed-down', async E => { await E(() => scrollTo(0, innerHeight * 2)) }],
  ['story', async E => { await E(() => scrollTo(0, 0)); await wait(300); await E(() => { const c = [...document.querySelectorAll('article.post .ph1')].find(x => x.getBoundingClientRect().top > 60); c && c.click() }) }],
  ['story-end', async E => { await E(() => { const d = document.querySelector('.dp .dbody') || document.querySelector('.dp'); d.scrollTop = d.scrollHeight }) }],
  ['markets', async (E, pg) => { await pg.keyboard.press('Escape'); await wait(600); await go(E, 'markets') }],
  ['lessons', async E => { await go(E, 'lessons') }],
  ['poems', async E => { await go(E, 'poems') }],
  ['you', async E => { await go(E, 'you') }],
  ['settings', async E => { await E(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click() }) }],
  ['history', async E => { await go(E, 'archive') }],
];
async function go(E, f) { await E(f => { const b = [...document.querySelectorAll(`[data-f="${f}"]`)].find(b => b.offsetParent); if (b) b.click(); else if (typeof setF === 'function') setF(f) }, f); await wait(600); await E(() => scrollTo(0, 0)) }
const problems = []; let compared = 0, noisy = 0;
for (const mode of ['dark', 'light']) for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
  const open = async file => { const ctx = await browser.newContext({viewport: {width: W, height: H}, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata', reducedMotion: 'reduce'});
    await ctx.addInitScript(init(mode === 'light')); const pg = await ctx.newPage(); await pg.goto(URLB + file, {waitUntil: 'networkidle'}); await pg.waitForSelector('article.post'); await wait(1500); return {ctx, pg, E: (f, a) => pg.evaluate(f, a)} };
  /* base, base again (noise) and the current page take each step together */
  const P = [await open('_base.html'), await open('_base.html'), await open('index.html')];
  for (const [k, act] of steps) {
    try { for (const p of P) await act(p.E, p.pg); await wait(1200);
      const [a, b, c] = await Promise.all(P.map(p => p.E(dump)));
      const noise = new Set(a.map((x, i) => x !== b[i] ? i : -1).filter(i => i >= 0)); noisy += noise.size;
      if (a.length !== c.length) { problems.push(`${mode} ${name} ${k}: ${a.length} elements before, ${c.length} now`); continue }
      compared += a.length;
      let diff = a.map((x, i) => x !== c[i] && !noise.has(i) ? i : -1).filter(i => i >= 0);
      /* a difference counts only if it is still there after the screens settle (read again three times, a second apart) */
      for (let t = 0; t < 3 && diff.length; t++) { await wait(1000); const [a2, c2] = await Promise.all([P[0].E(dump), P[2].E(dump)]); diff = diff.filter(i => a2[i] !== c2[i]) }
      for (const i of diff.slice(0, 12)) { const [da, dc] = await Promise.all([P[0].E(detail, i), P[2].E(detail, i)]);
        const props = Object.keys({...da, ...dc}).filter(p => p !== ' path' && da[p] !== dc[p]).slice(0, 6).map(p => `${p}: ${da[p]} → ${dc[p]}`);
        problems.push(`${mode} ${name} ${k}: ${dc[' path'] || a[i].split('|')[0]}: ${props.join('; ') || '(differed while the screen settled)'}`) }
      if (diff.length > 12) problems.push(`${mode} ${name} ${k}: and ${diff.length - 12} more elements differ`);
    } catch (e) { problems.push(`${mode} ${name} ${k}: ${e.message.split('\n')[0]}`) }
  }
  for (const p of P) await p.ctx.close();
}
await browser.close(); server.close();
console.log(`${compared} element styles compared, ${noisy} left out as noise (they change between two loads of the same page)`);
console.log(problems.length ? problems.join('\n') : 'OK: every element on every screen has the same style as before');
process.exit(problems.length ? 1 : 0);
