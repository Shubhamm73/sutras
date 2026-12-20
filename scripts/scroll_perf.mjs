#!/usr/bin/env node
/* Scroll check: how smooth the feed and a full story scroll, on a slow phone and a laptop.
   Opens the real app in headless Chrome, slows the CPU (4x for the phone size, 2x for the laptop size),
   scrolls with real wheel input for a few seconds, and times every frame.
   Prints, for each run: median frame, 95th percentile frame, share of frames over 20 ms (a visible hitch)
   and the longest main-thread task.

   Usage:  node scripts/scroll_perf.mjs [--budget]      (with --budget it exits 1 when a run misses the budget)
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH) */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUDGET = process.argv.includes('--budget');
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/index.json'), 'utf8'));
const NEWEST = [...(index.days || []).map(d => d.date || d)].sort().pop();
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'});

/* start timing frames and long tasks inside the page */
const startTiming = () => {
  window.__fr = []; window.__lt = 0; let last = performance.now();
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt = Math.max(window.__lt, e.duration); }).observe({type: 'longtask'}); } catch (e) {}
  const tick = (t) => { window.__fr.push(t - last); last = t; if (window.__go) requestAnimationFrame(tick); };
  window.__go = true; requestAnimationFrame(tick);
};
const stopTiming = () => { window.__go = false; const f = window.__fr.slice(2).sort((a, b) => a - b); const q = (p) => f[Math.min(f.length - 1, Math.floor(f.length * p))] || 0;
  return {frames: f.length, p50: q(.5), p95: q(.95), slow: f.filter(x => x > 20).length / Math.max(1, f.length), longest: window.__lt}; };

const results = [];
/* a thumb: repeated swipes up the screen (touch start, a move every 16 ms, lift), like flicking through a feed */
async function finger(cdp, ms, W, H) { const t = Date.now(); const x = Math.round(W / 2);
  while (Date.now() - t < ms) { let y = Math.round(H * 0.8); await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
    for (let i = 0; i < 14; i++) { y -= 36; await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x, y}]}); await new Promise(r => setTimeout(r, 16)); }
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); await new Promise(r => setTimeout(r, 120)); } }
async function wheel(page, ms, dy) { const t = Date.now(); while (Date.now() - t < ms) { await page.mouse.wheel(0, dy); await page.waitForTimeout(16); } }

for (const [W, H, rate, name] of [[390, 844, 4, 'phone'], [1440, 900, 2, 'laptop']]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: W < 600 ? 3 : 2, hasTouch: W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D})()`);
  const page = await ctx.newPage();
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1500);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', {rate});
  await page.mouse.move(W / 2, H / 2);
  const pos = () => page.evaluate(() => { const b = document.querySelector('.dp.open .dbody'); return b ? b.scrollTop : (document.scrollingElement || document.documentElement).scrollTop; });
  const run = async (what, fn) => { const y0 = await pos(); await page.evaluate(startTiming); await fn(); const r = await page.evaluate(stopTiming); const moved = Math.abs((await pos()) - y0); results.push({size: name, cpu: `${rate}x slower`, what, moved, ...r}); };
  /* while scrolling down, record where the main thread spends its time, so a slow run says why */
  const ev = []; cdp.on('Tracing.dataCollected', d => ev.push(...d.value));
  const done = new Promise(r => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', {traceConfig: {includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink']}, transferMode: 'ReportEvents'});
  await run('feed, down', () => wheel(page, 4000, 120));
  await cdp.send('Tracing.end'); await done;
  const mains = new Set(ev.filter(e => e.ph === 'M' && e.name === 'thread_name' && e.args && e.args.name === 'CrRendererMain').map(e => e.pid + ':' + e.tid));
  const tot = {}; for (const e of ev) if (e.ph === 'X' && e.dur && mains.has(e.pid + ':' + e.tid) && !/^(RunTask|ThreadControllerImpl|ProxyMain|TimerBase)/.test(e.name)) tot[e.name] = (tot[e.name] || 0) + e.dur / 1000;
  results.push({where: `${name} feed down, main thread ms: ` + Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ')});
  await run('feed, back up', () => wheel(page, 2500, -160));
  /* a phone is scrolled by a finger, not a wheel: the same swipe as a real thumb, with no pointer resting on the cards */
  if (name === 'phone') await run('feed, down by finger', () => finger(cdp, 4000, W, H));
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1});
  const btn = await page.$('article.post .act.dd, article.post.mkc .av'); if (btn) { await btn.click(); await page.waitForTimeout(900); }
  await cdp.send('Emulation.setCPUThrottlingRate', {rate});
  if (btn) await run('full story, down', () => wheel(page, 3000, 120));
  await ctx.close();
}
await browser.close(); server.close();
let miss = 0;
for (const r of results) {
  if (r.where) { console.log('WHERE ' + r.where); continue; }
  const still = r.moved < 300, bad = still || r.p95 > 34 || r.slow > 0.15; if (bad) miss++;
  console.log(`${still ? 'STUCK' : bad ? 'SLOW' : 'OK  '} ${r.size} (CPU ${r.cpu}) ${r.what}: moved ${Math.round(r.moved)} px, ${r.frames} frames, median ${r.p50.toFixed(1)} ms, 95% under ${r.p95.toFixed(1)} ms, ${(r.slow * 100).toFixed(0)}% over 20 ms, longest task ${Math.round(r.longest)} ms`);
}
process.exit(BUDGET && miss ? 1 : 0);
