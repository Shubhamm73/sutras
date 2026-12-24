#!/usr/bin/env node
/* The light of every post, in real headless Chrome: takes the newest drawn day (data/lights/DATE.json), stands all its scenes in one
   long column built by the app's own code (DR_LIGHT), and checks at phone, tablet landscape and laptop size that
     1 every scene opens (its layers are on screen, none missing), and keeps its height from the start: nothing jumps;
     2 its layers really move with the scroll, and stand still under reduced motion;
     3 scrolling stays smooth with the processor slowed (4 times on the phone, 2 times on the others).
   Usage:  node scripts/lights_check.mjs [DATE] [--out DIR]     pictures of the column go to DIR
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH).   Exit 1 when anything fails. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : '';
const DAY = args.find(a => /^\d{4}-\d\d-\d\d$/.test(a)) || fs.readdirSync(path.join(ROOT, 'data/lights')).filter(f => /^\d{4}.*\.json$/.test(f)).sort().pop().slice(0, 10);
const IX = JSON.parse(fs.readFileSync(path.join(ROOT, `data/lights/${DAY}.json`), 'utf8')).c, KEYS = Object.keys(IX);
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json'};
const server = http.createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
  s.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(s); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URLB = `http://127.0.0.1:${server.address().port}/`;
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'});
let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + m); };
if (OUT) fs.mkdirSync(OUT, {recursive: true});
/* the page: the app loads (its code and styles), then its feed is replaced by one column of every scene with a few lines around it */
const build = ({DAY, KEYS, W}) => { document.body.innerHTML = '<main id="lab" style="width:' + Math.min(W, 600) + 'px;margin:0 auto;--side:16px;padding:40px 0 400px;overflow:clip"></main>'; document.documentElement.style.overflow = 'auto'; document.body.style.cssText = 'display:block;overflow:visible;height:auto;background:#000';
  document.getElementById('lab').innerHTML = KEYS.map(k => `<section data-k="${k}" style="isolation:isolate;position:relative;padding:0 16px;margin:0 0 44px;color:#f3f1ec;font-size:17px;line-height:1.47"><p style="font-size:22px;margin:0">First line of the post ${k}</p>${DR_LIGHT.box({key: k, d: DAY})}<p style="margin:0">The words that follow it stand on the fading foot of the scene, as they do on Home, for two or three lines at most.</p></section>`).join('');
  scrollTo(0, 0); DR_LIGHT.watch(document.getElementById('lab')); };
async function size(name, W, H, rate, o = {}) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: W < 600 ? 3 : 2, hasTouch: W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata', reducedMotion: o.still ? 'reduce' : 'no-preference'});
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await page.goto(URLB, {waitUntil: 'networkidle'}); await page.waitForFunction(() => globalThis.DR_LIGHT); await page.waitForTimeout(500);
  await page.evaluate(build, {DAY, KEYS, W}); await page.waitForTimeout(900);
  if (o.still) { const m = await page.evaluate(async () => { const s = [...document.querySelectorAll('.sc.on')].slice(0, 6), t = () => s.map(x => [...x.querySelectorAll('.l')].map(l => getComputedStyle(l).transform).join()).join('|'); const a = t(); scrollBy(0, 150); await new Promise(r => setTimeout(r, 300)); return {n: s.length, same: a == t()}; }); say(m.n > 1 && m.same, `${name}: scenes stand still under reduced motion`); await ctx.close(); return; }
  const h0 = await page.evaluate(() => document.documentElement.scrollHeight), seen = {}; let moved = 0, shot = 0;
  for (let y = 0; y < h0; y += H * .8) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(160);
    const r = await page.evaluate(() => [...document.querySelectorAll('#lab section')].filter(s => { const b = s.getBoundingClientRect(); return b.bottom > 60 && b.top < innerHeight - 60 }).map(s => ({k: s.dataset.k, on: !!s.querySelector('.sc.on'), n: s.querySelectorAll('.sc .l img').length, ok: [...s.querySelectorAll('.sc .l img')].every(i => i.complete && i.naturalWidth), lab: s.querySelectorAll('.scl span').length, out: document.documentElement.scrollWidth > innerWidth + 1})));
    r.forEach(x => { if (!seen[x.k] || x.on) seen[x.k] = x; });
    if (OUT && !o.quiet && shot < (W < 600 ? 40 : 6)) await page.screenshot({path: path.join(OUT, `${name}-${String(shot++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 72, scale: 'css'}); }
  const miss = KEYS.filter(k => !seen[k] || !seen[k].on || !seen[k].ok || !seen[k].n); say(!miss.length, `${name}: ${KEYS.length - miss.length} of ${KEYS.length} scenes open${miss.length ? ', missing ' + miss.slice(0, 6).join(', ') : ''}`);
  const nov = KEYS.filter(k => IX[k].v && !(seen[k] && seen[k].lab >= IX[k].v.length)); say(!nov.length, `${name}: every figure scene has its words${nov.length ? ', not ' + nov.join(', ') : ''}`);
  say(Object.values(seen).every(x => !x.out), `${name}: nothing sticks out sideways`);
  say(await page.evaluate(() => document.documentElement.scrollHeight) === h0, `${name}: the column kept its height (nothing jumped)`);
  const mv = await page.evaluate(async () => { const out = []; for (const s of [...document.querySelectorAll('#lab section')]) { s.scrollIntoView({block: 'end'}); await new Promise(r => setTimeout(r, 140)); const sc = s.querySelector('.sc'), t = () => [...sc.querySelectorAll('.l')].map(l => getComputedStyle(l).transform + getComputedStyle(l).opacity).join(); const a = t(); scrollBy(0, 220); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); if (a == t()) out.push(s.dataset.k); } return out; });
  say(!mv.length, `${name}: every scene moves with the scroll${mv.length ? ', not ' + mv.slice(0, 6).join(', ') : ''}`);
  const cdp = await ctx.newCDPSession(page); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(500); await cdp.send('Emulation.setCPUThrottlingRate', {rate});
  await page.mouse.move(W / 2, H / 2); await page.evaluate(() => { window.__f = []; let l = performance.now(); window.__g = 1; const t = n => { __f.push(n - l); l = n; if (__g) requestAnimationFrame(t) }; requestAnimationFrame(t) });
  const t0 = Date.now(); while (Date.now() - t0 < 5000) { await page.mouse.wheel(0, 90); await page.waitForTimeout(16); }
  const f = (await page.evaluate(() => { __g = 0; return __f.slice(2) })).sort((a, b) => a - b), q = p => f[Math.floor(f.length * p)], slow = f.filter(x => x > 25).length / f.length;
  say(slow < .05, `${name}: scrolling, processor ${rate} times slower: ${f.length} frames, middle ${q(.5).toFixed(1)} ms, 95% under ${q(.95).toFixed(1)} ms, late ${(slow * 100).toFixed(1)}%, longest ${f[f.length - 1].toFixed(0)} ms`);
  say(!errs.length, `${name}: no script error${errs.length ? ': ' + errs[0] : ''}`); await ctx.close(); }
console.log(`The light of ${DAY}: ${KEYS.length} posts`);
await size('phone', 384, 824, 4); await size('tablet', 1024, 768, 2, {quiet: true}); await size('laptop', 1440, 900, 2); await size('phone, reduced motion', 384, 824, 1, {still: 1, quiet: true});
await browser.close(); server.close(); console.log(bad ? `${bad} failed` : 'all good'); process.exit(bad ? 1 : 0);
