#!/usr/bin/env node
/* Tap lag: how long a tap on a post takes to show the story, how smooth the story slides in and out,
   how smooth the feed scrolls, and how the Lessons tabs switch, in real headless Chrome with the CPU
   slowed down. It names the code behind every slow frame (long animation frames, with the function
   they ran), so a lag can be traced to its cause rather than guessed.
   Sizes: phone 390x844 touch, tablet landscape 1024x768 touch, laptop 1280x800 mouse.
   Usage:  node scripts/tap_lag.mjs [--out DIR] [--cpu N]   (N slows the phone CPU, default 6)
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH)
   Exit:   0 within budget, 1 when a tap, a slide or a tab switch missed it */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d;
const OUT = path.resolve(arg('--out', path.join(ROOT, 'tap-lag')));
const PCPU = +arg('--cpu', 6);
fs.mkdirSync(OUT, {recursive: true});
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4'};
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
/* the app's code is one inline script: map a character position in it back to the function around it */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const SRC = scripts.sort((a, b) => b.length - a.length)[0] || '';
const where = (pos) => { if (!(pos >= 0)) return '?'; const s = SRC.slice(Math.max(0, pos - 4000), pos + 1);
  const ms = [...s.matchAll(/(?:function\s+([\w$]+)|([\w$.]+)\s*=\s*function|const\s+([\w$]+)\s*=\s*(?:\([^)]*\)|[\w$]+)\s*=>|addEventListener\('([\w-]+)')/g)];
  const m = ms.pop(); const line = SRC.slice(0, pos).split('\n').length;
  return (m ? (m[1] || m[2] || m[3] || ('on ' + m[4])) : 'anon') + ' @line ' + line + ' «' + SRC.slice(pos, pos + 60).replace(/\s+/g, ' ') + '»'; };
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'});
const wait = ms => new Promise(r => setTimeout(r, ms));
const lines = [], problems = [];
const log = s => { lines.push(s); console.log(s); };
const BUDGET = {tap: 120, slow: .12, switch: 120};
/* --size phone,laptop runs only those screens (a part run while fixing); with no --size every screen runs */
const ONLY = arg('--size', '').split(',').map(x => x.trim()).filter(Boolean);

/* phone-grow-test is the same phone with the picture-grow transition forced on (it is off on phone-sized screens), to keep comparing the two; phone-light is light mode */
for (const [W, H, rate, name, touch, q] of [[390, 844, PCPU, 'phone', true], [390, 844, PCPU, 'phone-grow-test', true, '?perf=grow'], [390, 844, PCPU, 'phone-light', true, '?theme=light'], [1024, 768, 4, 'tablet-landscape', true], [1280, 800, 3, 'laptop', false]]) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: touch ? (W < 600 ? 3 : 2) : 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  /* the same order of posts on every run: For you shuffles per app session (dr_shuf), so a fixed seed keeps runs comparable */
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}
   window.__loaf=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__loaf.push({t:e.startTime,d:e.duration,b:e.blockingDuration,r:e.renderStart?e.startTime+e.duration-e.renderStart:0,sl:e.styleAndLayoutStart?e.startTime+e.duration-e.styleAndLayoutStart:0,s:(e.scripts||[]).map(s=>({d:s.duration,f:s.forcedStyleAndLayoutDuration,inv:s.invoker,fn:s.sourceFunctionName,p:s.sourceCharPosition}))})}).observe({type:'long-animation-frame',buffered:true})}catch(e){}
   window.__ev=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__ev.push({n:e.name,t:e.startTime,d:e.duration,pd:e.processingEnd-e.processingStart})}).observe({type:'event',durationThreshold:16,buffered:true})}catch(e){}})()`);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() !== 'error') return; /* the day's spoken briefing is made a few minutes after the day is published; until then the app finds none and shows no briefing card */ if (/Failed to load resource/.test(m.text()) && /\/data\/audio\/brief-\d{4}-\d\d-\d\d\.json/.test((m.location() || {}).url || '')) return; errs.push('console: ' + m.text()); });
  await page.goto(BASE + (q || ''), {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2500);
  const cdp = await ctx.newCDPSession(page);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts});
  const E = (f, a) => page.evaluate(f, a);
  const cpu = r => cdp.send('Emulation.setCPUThrottlingRate', {rate: r});
  const frames = () => E(() => { window.__fr = []; window.__go = true; let last = performance.now(); const tick = t => { window.__fr.push([t, t - last]); last = t; if (window.__go) requestAnimationFrame(tick); }; requestAnimationFrame(tick); window.__loaf.length = 0; window.__ev.length = 0; });
  const stop = () => E(() => { window.__go = false; return {fr: window.__fr, loaf: window.__loaf.slice(), ev: window.__ev.slice()}; });
  const sum = (what, r, t0) => { const f = r.fr.slice(1).map(x => x[1]).sort((a, b) => a - b); const q = p => f[Math.min(f.length - 1, Math.floor(f.length * p))] || 0; const slow = f.filter(x => x > 20).length / Math.max(1, f.length);
    log(`${name.padEnd(17)} cpu ${String(rate).padEnd(2)} ${what.padEnd(28)} frames ${String(f.length).padStart(4)}  p50 ${q(.5).toFixed(1).padStart(5)}  p95 ${q(.95).toFixed(1).padStart(6)}  worst ${(f[f.length - 1] || 0).toFixed(0).padStart(4)}  slow ${(slow * 100).toFixed(0).padStart(3)}%`);
    for (const l of r.loaf.sort((a, b) => b.d - a.d).slice(0, 4)) { log(`      long frame ${l.d.toFixed(0)}ms (render ${l.r.toFixed(0)}, style+layout ${l.sl.toFixed(0)})`); for (const s of l.s.sort((a, b) => b.d - a.d).slice(0, 3)) log(`         ${s.d.toFixed(0)}ms (forced layout ${s.f.toFixed(0)}) ${s.inv} -> ${s.fn || ''} ${where(s.p)}`); }
    for (const e of r.ev.sort((a, b) => b.d - a.d).slice(0, 3)) log(`      input ${e.n} ${e.d.toFixed(0)}ms to next paint (handlers ${e.pd.toFixed(0)}ms)`);
    return {slow, worst: f[f.length - 1] || 0}; };
  const box = sel => E(s => { const el = [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width && r.top > 70 && r.bottom < innerHeight - 70; }); if (!el) return null; const r = el.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 60)}; }, sel);
  /* the i-th post that has a picture (the kind that grows into its story; the big-number, quote and verse looks have none),
     every other one so the five taps are on five different stories; it is scrolled to the middle of the screen and marked */
  await E(() => { window.postInView = i => { document.querySelectorAll('article.post[data-tap]').forEach(e => e.removeAttribute('data-tap'));
    const all = [...document.querySelectorAll('#feed article.post, article.post')].filter((e, k, a) => a.indexOf(e) == k);
    /* a post whose picture can grow: a drawn picture or a photo, the same test the app uses (vtFig in 24p-feel.js; 23 Dec: the first
       post shows its photo, so the early posts with a drawing were fewer) */
    const pic = all.filter(e => e.querySelector(':scope figure.phf, :scope figure.md:not([data-r])') && e.offsetHeight < innerHeight - 160);
    const el = pic[i * 2] || pic[i] || all[i]; if (!el) return false; el.setAttribute('data-tap', '');
    /* a post off screen has only its estimated height; once drawn it can be taller, so it is aimed again a moment later (23 Dec:
       a news card with Story so far had its title pushed under the top bar), and a title is never aimed above the bar */
    const aim = () => { const P = document.scrollingElement, room = (innerHeight - el.offsetHeight) / 2; P.scrollTop = Math.max(0, P.scrollTop + el.getBoundingClientRect().top - Math.max(100, room)); };
    aim(); setTimeout(aim, 250); return true; }; });
  const tapAt = async (x, y) => { if (touch) { await T('touchStart', [{x, y}]); await wait(50); await T('touchEnd', []); } else await page.mouse.click(x, y); };
  const drag = async (x0, y0, x1, y1, ms = 300) => { await T('touchStart', [{x: x0, y: y0}]); const n = Math.max(4, Math.round(ms / 16)); for (let i = 1; i <= n; i++) { await T('touchMove', [{x: Math.round(x0 + (x1 - x0) * i / n), y: Math.round(y0 + (y1 - y0) * i / n)}]); await wait(16); } await T('touchEnd', []); };
  /* time from the finger lifting (or the click) to the first frame where the story page has started to move in (or out) */
  const watchDp = (open) => E((open) => new Promise(res => { const t0 = performance.now(); const dp = document.querySelector('.dp');
    const f = () => { const x = new DOMMatrix(getComputedStyle(dp).transform).m41, w = dp.offsetWidth || innerWidth, vis = getComputedStyle(dp).visibility != 'hidden';
      const op = +getComputedStyle(dp).opacity, g = document.querySelector('.growc'), gm = !!g && getComputedStyle(g).transform != 'none';
      const moved = open ? (dp.classList.contains('open') && vis && (x < w * .97 || (dp.classList.contains('grow') && (op > .02 || gm)))) : (!dp.classList.contains('open') && (x > 2 || !vis || op < .98 || gm));
      if (moved) res(performance.now() - t0); else if (performance.now() - t0 > 3000) res(-1); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), open);

  /* 1. tap a post, the story slides in; back, it slides out. Five different posts. */
  const taps = [], backs = [];
  for (let i = 0; i < 5; i++) {
    await E(i => postInView(i), i); await wait(500);
    const b = await box('article.post[data-tap] .pt, article.post[data-tap] h3, article.post[data-tap] .ph1'); if (!b) { const why = await E(() => [...document.querySelectorAll('article.post')].slice(0, 6).map(e => { const r = e.getBoundingClientRect(); return `${e.dataset.id || '?'}:${Math.round(r.top)}..${Math.round(r.bottom)}${e.querySelector('.pt,h3,.ph1') ? '' : ' (no title)'}${e.querySelector(':scope figure.md') ? ' pic' : ''}`; }).join(', ')); problems.push(`${name}: no post to tap (first posts: ${why})`); break; }
    await cpu(rate); await frames();
    let w; if (touch) { await T('touchStart', [{x: b.x, y: b.y}]); await wait(50); w = watchDp(true); await T('touchEnd', []); } else { w = watchDp(true); await page.mouse.click(b.x, b.y); } const dt = await w; await wait(900);
    const r = await stop(); await cpu(1); taps.push(dt);
    const s = sum(`open story #${i + 1} (tap->move ${dt.toFixed(0)}ms)`, r);
    if (dt < 0) problems.push(`${name}: story did not open`);
    if (s.slow > BUDGET.slow) problems.push(`${name}: story slide-in ${(s.slow * 100).toFixed(0)}% slow frames`);
    if (i == 0) await page.screenshot({path: path.join(OUT, `${name}-story.jpg`), type: 'jpeg', quality: 60, scale: 'css'});
    await cpu(rate); await frames();
    let w2;
    if (touch) { const bk = await E(() => { const b = document.querySelector('.dp .back'); if (!b) return null; const r = b.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2}; }); if (bk) { await T('touchStart', [{x: bk.x, y: bk.y}]); await wait(50); w2 = watchDp(false); await T('touchEnd', []); } else w2 = watchDp(false); } else { w2 = watchDp(false); await E(() => document.querySelector('.dp .back').click()); }
    const dt2 = await w2; await wait(900); const r2 = await stop(); await cpu(1); backs.push(dt2);
    const s2 = sum(`close story #${i + 1} (tap->move ${dt2.toFixed(0)}ms)`, r2);
    if (dt2 < 0) problems.push(`${name}: story did not close`);
    if (s2.slow > BUDGET.slow) problems.push(`${name}: story slide-out ${(s2.slow * 100).toFixed(0)}% slow frames`);
  }
  /* 2. scroll the feed by finger or wheel */
  await E(() => { document.scrollingElement.scrollTop = 0; }); await wait(400);
  await cpu(rate); await frames();
  { const t = Date.now(); if (touch) while (Date.now() - t < 4000) await drag(W / 2, H * .8, W / 2, H * .3, 200); else while (Date.now() - t < 4000) { await page.mouse.wheel(0, 100); await wait(16); } }
  await wait(300); { const r = await stop(); await cpu(1); const s = sum('feed scroll', r); if (s.slow > BUDGET.slow) problems.push(`${name}: feed scroll ${(s.slow * 100).toFixed(0)}% slow frames`); }
  /* 1b. one more open and close, not timed: a picture halfway through the grow each way, and how many opens grew */
  { await E(() => postInView(0)); await wait(500); const b = await box('article.post[data-tap] .pt, article.post[data-tap] h3, article.post[data-tap] .ph1');
    if (b) { await tapAt(b.x, b.y); await wait(150); await page.screenshot({path: path.join(OUT, `${name}-grow-open-mid.jpg`), type: 'jpeg', quality: 60, scale: 'css'}); await wait(110); await page.screenshot({path: path.join(OUT, `${name}-grow-open-late.jpg`), type: 'jpeg', quality: 60, scale: 'css'}); await wait(600);
      await E(() => { const k = document.querySelector('.dp .back'); k && k.click(); }); await wait(150); await page.screenshot({path: path.join(OUT, `${name}-grow-close-mid.jpg`), type: 'jpeg', quality: 60, scale: 'css'}); await wait(700); }
    const g = await E(() => +document.querySelector('.dp').dataset.g || 0); log(`      picture grew on ${g} of the opens and closes`); if (!g && (W >= 700 || /perf=grow/.test(q || ''))) problems.push(`${name}: the picture never grew into the story`); }
  /* 3. Lessons: switch tabs both ways, by tap and (touch) by swipe; the list must not be rebuilt */
  await E(() => { if (![...document.querySelectorAll('[data-f="lessons"]')].some(b => b.offsetParent)) { const x = [...document.querySelectorAll('[data-f="explore"]')].find(b => b.offsetParent); x && x.click(); } }); await wait(700);
  await E(() => { const b = [...document.querySelectorAll('[data-f="lessons"]')].find(b => b.offsetParent); b && b.click(); }); await wait(1200);
  await E(() => { window.__mut = 0; window.__mo = new MutationObserver(m => { for (const x of m) window.__mut += x.addedNodes.length; }); window.__mo.observe(document.querySelector('.feedin'), {childList: true}); window.__first = document.querySelector('.feedin .post'); });
  for (const [k, how] of [[1, 'tap'], [0, 'tap'], [1, touch ? 'swipe' : 'tap'], [0, touch ? 'swipe' : 'tap']]) {
    await cpu(rate); await frames();
    const t0 = await E(() => performance.now());
    let under = ''; if (how == 'tap') { const b = await E(k => { const r = document.querySelector(`.htabs [data-lt="${k}"]`).getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2, u = document.elementFromPoint(x, y); return {x, y, u: u ? (u.outerHTML.slice(0, 160) + ' in ' + (u.parentElement && u.parentElement.className)) : 'nothing'}; }, k); under = b.u; await tapAt(b.x, b.y); }
    else { const f = await E(() => { const r = document.querySelector('.feedin').getBoundingClientRect(); return {l: r.left, w: r.width}; }); await drag(f.l + f.w * (k ? .85 : .15), H * .55, f.l + f.w * (k ? .15 : .85), H * .55, 260); }
    await wait(900); const r = await stop(); await cpu(1);
    const s = sum(`lessons ${how} to ${k ? 'Shastras and Vedas' : 'Lessons'}`, r);
    if (s.slow > BUDGET.slow) problems.push(`${name}: lessons ${how} ${(s.slow * 100).toFixed(0)}% slow frames`);
    const on = await E(k => document.querySelector(`.htabs [data-lt="${k}"]`).classList.contains('on'), k);
    if (!on) problems.push(`${name}: lessons ${how} to ${k} did not switch (under the finger: ${under})`);
    if (k == 1 && how == 'tap') await page.screenshot({path: path.join(OUT, `${name}-veda.jpg`), type: 'jpeg', quality: 60, scale: 'css'});
  }
  { const m = await E(() => ({mut: window.__mut, same: window.__first === document.querySelector('.feedin .post')})); log(`      lessons switches added ${m.mut} nodes to the list, first post kept: ${m.same}`); if (!m.same) problems.push(`${name}: lessons list was rebuilt on a tab switch`); }
  /* 4. search: the drop-down while typing, and the results, for a look at the pictures */
  await E(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(b => b.offsetParent); b && b.click(); }); await wait(700);
  if (W >= 1000) { await page.click('.srch input'); await page.keyboard.type('g20', {delay: 60}); } else { await E(() => openSearch('', {})); await wait(500); await page.keyboard.type('g20', {delay: 60}); }
  await wait(700); await page.screenshot({path: path.join(OUT, `${name}-search-typing.jpg`), type: 'jpeg', quality: 60, scale: 'css'});
  { const bad = await E(() => [...document.querySelectorAll('.sx .av, .sxp .av, .sxr-row .av, .srail .av')].filter(a => a.offsetWidth).map(a => [a.offsetWidth, a.offsetHeight]).filter(([w, h]) => Math.abs(w - h) > 2)); if (bad.length) problems.push(`${name}: ${bad.length} search pictures not round (${JSON.stringify(bad.slice(0, 3))})`);  const rr = await E(() => { const r = document.querySelector('.rail .sres'); return r && !r.hidden && r.offsetParent ? r.offsetHeight : -1; }); if (W >= 1000 && rr < 120) problems.push(`${name}: search drop-down under the box is ${rr}px tall`); }
  await page.keyboard.press('Enter'); await wait(900); await page.screenshot({path: path.join(OUT, `${name}-search-results.jpg`), type: 'jpeg', quality: 60, scale: 'css'});
  { const bad = await E(() => [...document.querySelectorAll('.sx .av')].filter(a => a.offsetWidth).map(a => [a.offsetWidth, a.offsetHeight]).filter(([w, h]) => Math.abs(w - h) > 2)); if (bad.length) problems.push(`${name}: ${bad.length} search result pictures not round`); }
  if (errs.length) problems.push(...errs.map(e => `${name}: ${e}`));
  { const med = a => { const b = a.filter(x => x >= 0).sort((x, y) => x - y); return b[Math.floor(b.length / 2)] || 0; }, lim = BUDGET.tap * rate / 6 + 40;
    /* the budget scales with how much the CPU is slowed: about 20 ms on an unslowed phone, plus one frame of waiting */
    if (med(taps) > lim) problems.push(`${name}: tap to story, middle of five ${med(taps).toFixed(0)}ms (budget ${lim.toFixed(0)}ms at cpu ${rate})`);
    if (med(backs) > lim) problems.push(`${name}: back to close, middle of five ${med(backs).toFixed(0)}ms (budget ${lim.toFixed(0)}ms at cpu ${rate})`); }
  log(`${name}: tap->story ${taps.map(x => x.toFixed(0)).join(' ')} ms; back->close ${backs.map(x => x.toFixed(0)).join(' ')} ms`);
  await ctx.close();
}
await browser.close(); server.close();
log(problems.length ? 'PROBLEMS:\n' + problems.map(p => '  PROBLEM ' + p).join('\n') : 'OK: every tap, slide and switch within budget');
fs.writeFileSync(path.join(OUT, 'report.txt'), lines.join('\n') + '\n');
process.exit(problems.length ? 1 : 0);
