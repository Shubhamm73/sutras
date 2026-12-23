#!/usr/bin/env node
/* Feel check: every new tap, swipe and screen of the search and feel pass, in real headless Chrome,
   at phone 390x844 (touch), tablet landscape 1024x768 (touch) and laptop 1280x800 (mouse).
   For each size it saves screenshots of each screen and times every frame of each gesture
   (CPU slowed 4x on phone, 3x on tablet, 2x on laptop), and reports console and page errors.
   Usage:  node scripts/feel_check.mjs [--out DIR]
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH)
   Exit:   0 clean, 1 errors or a gesture that missed the budget */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : path.join(ROOT, 'feel-check'));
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
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'});
const startTiming = () => {
  window.__fr = []; window.__lt = 0; let last = performance.now();
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lt = Math.max(window.__lt, e.duration); }).observe({type: 'longtask'}); } catch (e) {}
  const tick = (t) => { window.__fr.push(t - last); last = t; if (window.__go) requestAnimationFrame(tick); };
  window.__go = true; requestAnimationFrame(tick);
};
const stopTiming = () => { window.__go = false; const f = window.__fr.slice(2).sort((a, b) => a - b); const q = (p) => f[Math.min(f.length - 1, Math.floor(f.length * p))] || 0;
  return {frames: f.length, p50: q(.5), p95: q(.95), max: f[f.length - 1] || 0, slow: f.filter(x => x > 20).length / Math.max(1, f.length), longest: window.__lt}; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [], problems = [];
for (const [W, H, rate, name, touch] of [[390, 844, 4, 'phone', true], [1024, 768, 3, 'tablet-landscape', true], [1280, 800, 2, 'laptop', false]]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: touch ? (W < 600 ? 3 : 2) : 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  /* the same order of posts on every run: For you shuffles per app session (dr_shuf), so a fixed seed keeps runs comparable */
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}})()`);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() !== 'error') return; /* the day's spoken briefing is made a few minutes after the day is published; until then the app finds none and shows no briefing card */ if (/Failed to load resource/.test(m.text()) && /\/data\/audio\/brief-\d{4}-\d\d-\d\d\.json/.test((m.location() || {}).url || '')) return; errs.push('console: ' + m.text()); });
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1800);
  const cdp = await ctx.newCDPSession(page);
  const shot = async (k) => { await page.waitForTimeout(450); await page.screenshot({path: path.join(OUT, `${name}-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); };
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: pts});
  /* one finger drag from a to b over ms, a move every 16 ms */
  const drag = async (x0, y0, x1, y1, ms = 320, hold = 0) => { await T('touchStart', [{x: x0, y: y0}]); if (hold) await wait(hold); const n = Math.max(4, Math.round(ms / 16));
    for (let i = 1; i <= n; i++) { await T('touchMove', [{x: Math.round(x0 + (x1 - x0) * i / n), y: Math.round(y0 + (y1 - y0) * i / n)}]); await wait(16); } await T('touchEnd', []); };
  const tap = async (sel) => { const b = await page.$(sel); if (!b) { problems.push(`${name}: no ${sel}`); return false; } await b.evaluate(el => { const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 90) el.scrollIntoView({block: 'center'}); }); await wait(350); /* the first line box, so a link that wraps onto two lines is tapped on its words, not in the gap between them */ const r = await b.evaluate(el => { const c = el.getClientRects()[0] || el.getBoundingClientRect(); return {x: c.left, y: c.top, width: c.width, height: c.height}; }); if (touch) { await T('touchStart', [{x: r.x + r.width / 2, y: r.y + r.height / 2}]); await wait(40); await T('touchEnd', []); } else await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); return true; };
  const run = async (what, fn) => { await cdp.send('Emulation.setCPUThrottlingRate', {rate}); await page.evaluate(startTiming); try { await fn(); } catch (e) { problems.push(`${name} ${what}: ${e.message}`); } const r = await page.evaluate(stopTiming); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); results.push({size: name, cpu: rate, what, ...r}); };
  const E = (f, a) => page.evaluate(f, a);
  const pg = () => E(() => (document.scrollingElement || document.documentElement).scrollTop);

  await shot('01-feed');
  /* scroll the feed */
  await run('feed scroll', async () => { if (touch) { const t = Date.now(); while (Date.now() - t < 3500) await drag(W / 2, H * .8, W / 2, H * .3, 220); } else { const t = Date.now(); while (Date.now() - t < 3500) { await page.mouse.wheel(0, 120); await wait(16); } } });
  await shot('02-feed-scrolled-header');
  /* back to the top once the last swipe has run out: its glide goes on after a scrollTo and carried the heart from under the tap (23 Dec) */
  for (let k = 0, y = -1; k < 25; k++) { const n = await pg(); if (n === y) break; y = n; await wait(150); }
  await E(() => scrollTo(0, 0)); await wait(400);
  /* like with the heart button (a tap on the card itself opens the story at once, so there is no double-tap) */
  const card = await page.$('article.post .ph1');
  if (card && touch) { let r = await card.boundingBox(); let x = r.x + r.width / 2, y = r.y + Math.min(30, r.height / 2);
    await run('like', async () => { await tap('article.post .act.lv'); await wait(200); await page.screenshot({path: path.join(OUT, `${name}-03-like.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); await wait(700); });
    const liked = await E(() => Object.keys(JSON.parse(localStorage.getItem('dr_liked') || '{}')).length); if (!liked) problems.push(`${name}: like did not register`);
    await shot('04-toast-undo');
    await tap('.toast .tu'); await wait(300);
    /* long-press peek (measure again: the heart tap may have scrolled the page) */
    await card.evaluate(el => { const q = el.getBoundingClientRect(); if (q.top < 70 || q.top > innerHeight - 160) el.scrollIntoView({block: 'center'}); }); await wait(350); r = await card.boundingBox(); x = r.x + r.width / 2; y = r.y + Math.min(30, r.height / 2);
    await T('touchStart', [{x, y}]); await wait(700); await page.screenshot({path: path.join(OUT, `${name}-05-peek.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); if (!(await E(() => !!document.querySelector('.peek.on')))) problems.push(`${name}: long-press peek did not open`); await T('touchEnd', []); await wait(400);
    if (await E(() => !!document.querySelector('.peek.on'))) problems.push(`${name}: peek stayed open after letting go`);
    if (await E(() => !!document.querySelector('.dp.open'))) { problems.push(`${name}: letting go of peek opened the story`); await E(() => history.back()); await wait(600); }
    /* pull to refresh */
    await run('pull to refresh', async () => { await T('touchStart', [{x: W / 2, y: 140}]); for (let i = 1; i <= 16; i++) { await T('touchMove', [{x: W / 2, y: 140 + i * 13}]); await wait(16); } await page.screenshot({path: path.join(OUT, `${name}-06-pull.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); await T('touchEnd', []); await wait(1200); });
  }
  /* open a story with a tap on the card, close it with an edge swipe (touch) or Back (mouse) */
  await E(() => scrollTo(0, 0)); await wait(300);
  await run('open story', async () => { await tap('article.post .ph1'); await wait(1100); });
  if (!(await E(() => !!document.querySelector('.dp.open')))) problems.push(`${name}: tapping a card did not open the story`);
  /* the screen stays awake while a story is open (DATA-SPEC 3.23): the app asks for a wake lock (headless Chrome may refuse it) */
  { const wk = await E(() => globalThis.DR_WAKE ? DR_WAKE() : null);
    if (!wk) problems.push(`${name}: the hook DR_WAKE is missing`);
    else { if (!wk.want) problems.push(`${name}: an open story did not ask to keep the screen awake`); console.log(`NOTE ${name} wake lock: supported ${wk.can}, held ${wk.held}`); } }
  await shot('07-story');
  /* nothing runs past the screen sideways: the page, the story, and the story's row of buttons */
  const side = async (what) => { const o = await E(() => { const d = document.querySelector('.dp.open .dbody'), a = d && d.querySelector('.dacts'), vw = innerWidth, sc = document.scrollingElement;
      const r = a ? Math.max(...[...a.children].map(b => b.getBoundingClientRect().right)) - d.getBoundingClientRect().right : 0;
      return {page: Math.max(sc.scrollWidth - vw, document.body.scrollWidth - vw), story: d ? d.scrollWidth - d.clientWidth : 0, row: r}; });
    if (o.page > 1 || o.story > 1 || o.row > 1) problems.push(`${name} ${what}: runs past the screen sideways (page ${o.page}px, story ${o.story}px, buttons ${Math.round(o.row)}px)`); };
  await side('a news story');
  await run('story mode', async () => { await tap('.dp .cgo'); await wait(2600); });
  await shot('08-story-mode');
  if (!(await E(() => !!document.querySelector('.cine.on')))) problems.push(`${name}: story mode did not open`);
  await page.keyboard.press('Escape'); await wait(500);
  await run('close story', async () => { if (touch) await drag(6, H / 2, W * .7, H / 2, 260); else { await page.keyboard.press('Escape'); } await wait(900); });
  if (await E(() => !!document.querySelector('.dp.open'))) { problems.push(`${name}: story did not close`); await page.keyboard.press('Escape'); await wait(600); }
  { const wk = await E(() => globalThis.DR_WAKE ? DR_WAKE() : null); if (wk && (wk.want || wk.held)) problems.push(`${name}: the screen was still kept awake after the story closed`); }
  /* a lesson story has the most buttons (Show me, Mark read, Like, Save, Note, Share): all of them fit the width */
  if (await E(() => { const a = [...document.querySelectorAll('article.post')].find(x => x.querySelector('.act.qz') && x.querySelector('h3')); if (!a) return false; a.setAttribute('data-fc', '1'); return true; })) {
    await tap('article.post[data-fc="1"] h3'); await wait(1100);
    if (await E(() => !!document.querySelector('.dp.open'))) { await E(() => { const a = document.querySelector('.dp.open .dacts'); a && a.scrollIntoView({block: 'center'}); }); await wait(300); await side('a lesson story'); await shot('07c-lesson-buttons'); await E(() => history.back()); await wait(900); }
    else problems.push(`${name}: tapping a lesson card did not open its story`); }
  /* search */
  await run('open search', async () => { if (W >= 1000) await page.click('.srch input'); else await tap('.hb.sxo'); await wait(700); });
  await shot('09-search-start');
  await run('type in search', async () => { if (W >= 1000) await page.type('.srch input', 'crude oil', {delay: 110}); else await page.type('.sx .sxf input', 'crude oil', {delay: 110}); await wait(300); await page.keyboard.press('Enter'); await wait(900); });
  await shot('10-search-results');
  const nres = await E(() => document.querySelectorAll('.sxr-row').length); if (!nres) problems.push(`${name}: search for crude oil found nothing`);
  await run('search tabs', async () => { for (const k of ['News', 'Markets', 'Top']) { await E(k => { const b = [...document.querySelectorAll('.sxtabs button')].find(b => b.textContent.trim().startsWith(k)); b && b.click(); }, k); await wait(500); } });
  await shot('11-search-tab');
  await E(() => { const b = document.querySelector('.sxr-row'); b && b.click(); }); await wait(1000); await shot('12-search-opened-story');
  /* Back closes the story opened from search; with no story open, Back would leave the app, so say so instead */
  if (await E(() => !!document.querySelector('.dp.open'))) { await E(() => history.back()); await wait(700); } else problems.push(`${name}: a search result opened no story`);
  await E(() => { if (typeof closeSearch === 'function') closeSearch(); }); await page.keyboard.press('Escape'); await wait(400);
  await E(() => { const c = document.querySelector('.sxc,.sxbk'); if (document.querySelector('.sx.in') && c) c.click(); }); await wait(500);
  /* rabbit holes: a Wander chip opens an idea; inside the story, Wander on keeps a trail and back steps along it */
  await run('wander', async () => {
    await E(() => { const c = document.querySelector('.feedin .wch'); if (c) { c.scrollIntoView({block: 'center'}); } }); await wait(500);
    const has = await E(() => !!document.querySelector('.feedin .wch')); if (!has) { problems.push(`${name}: no Wander chips under the cards`); return; }
    /* the first chips' ideas in turn, until one whose story has its own Wander on (an idea can have none to offer) */
    for (let c = 0; c < 3; c++) {
      await E(c => { const w = document.querySelectorAll('.feedin .wch')[c]; if (w) { w.scrollIntoView({block: 'center'}); w.click(); } }, c); await wait(1200);
      if (!(await E(() => document.querySelector('.dp').classList.contains('open')))) { problems.push(`${name}: a Wander chip did not open its idea`); return; }
      /* Wander on fills in just after the story opens (24w wanSec), out of sight at its end; wait for it, and say how long it took */
      const t0 = Date.now(); const ok = await page.waitForSelector('.dp .wlk', {timeout: 6000}).then(() => true, () => false); console.log(`NOTE ${name} wander: Wander on ${ok ? `filled in ${Date.now() - t0} ms after the story was up` : 'did not fill in within 6 s'}`);
      if (ok) break; if (c < 2) { await E(() => history.back()); await wait(900); }
    }
    await E(() => { const w = document.querySelector('.dp .wlk'); if (w) w.scrollIntoView({block: 'center'}); }); await wait(600); await shot('12a-wander-on');
    const id0 = await E(() => document.querySelector('.dp').dataset.id);
    await E(() => { const w = document.querySelector('.dp .wlk'); w && w.click(); }); await wait(1300); await shot('12b-wander-trail');
    const tr = await E(() => ({id: document.querySelector('.dp').dataset.id, trail: !!document.querySelector('.dp .wtr')}));
    if (tr.id === id0 || !tr.trail) problems.push(`${name}: Wander on did not move along with a trail (moved ${tr.id !== id0}, trail ${tr.trail})`);
    await E(() => history.back()); await wait(900);
    const bk = await E(() => ({open: document.querySelector('.dp').classList.contains('open'), id: document.querySelector('.dp').dataset.id}));
    if (!bk.open || bk.id !== id0) problems.push(`${name}: back did not step back along the trail`);
    /* with the story already shut, Back would leave the app and end the check, so only step back while it is open */
    if (bk.open) { await E(() => history.back()); await wait(900); }
    if (await E(() => document.querySelector('.dp').classList.contains('open'))) problems.push(`${name}: back at the start of the trail did not close the story`);
  });
  /* item 105: the ⋯ sheet, Not for me with Undo, and a peek on an idea inside a story */
  await E(() => scrollTo(0, 0)); await wait(500);
  await run('open ⋯ sheet', async () => { await tap('article.post .pmo'); await wait(550); });
  if (!(await E(() => !!document.querySelector('.msh.on')))) problems.push(`${name}: the ⋯ on a card did not open its sheet`);
  if (await E(() => !!document.querySelector('.dp.open'))) { problems.push(`${name}: the ⋯ on a card opened the story`); await page.keyboard.press('Escape'); await wait(600); }
  await shot('12d-more-sheet');
  await run('close ⋯ sheet', async () => { if (touch) await tap('.msh .mcl'); else await page.keyboard.press('Escape'); await wait(450); });
  if (await E(() => !!document.querySelector('.msh.on'))) problems.push(`${name}: the ⋯ sheet did not close`);
  { const id = await E(() => document.querySelector('article.post').dataset.id);
    await tap('article.post .pmo'); await wait(500);
    await run('not for me', async () => { await tap('.msh [data-mo="hide"]'); await wait(800); });
    const h = await E(id => ({gone: !document.querySelector(`article.post[data-id="${CSS.escape(id)}"]`), kept: !!JSON.parse(localStorage.getItem('dr_hid') || '{}')[id]}), id);
    if (!h.gone || !h.kept) problems.push(`${name}: Not for me did not hide the card (gone ${h.gone}, kept ${h.kept})`);
    await shot('12e-not-for-me'); await tap('.toast .tu'); await wait(600);
    if (!(await E(id => !!document.querySelector(`article.post[data-id="${CSS.escape(id)}"]`) && !JSON.parse(localStorage.getItem('dr_hid') || '{}')[id], id))) problems.push(`${name}: Undo did not bring the hidden card back`); }
  { let found = false; const ids = await E(() => [...document.querySelectorAll('.feedin > article.post')].slice(0, 8).map(e => e.dataset.id));
    for (const id of ids) { if (!(await tap(`article.post[data-id="${id}"] .ph1`))) continue; await wait(1500);
      if (await E(() => !!document.querySelector('.dp.open .go[data-ik]'))) { found = true;
        await run('idea peek', async () => { await tap('.dp .go[data-ik]'); await wait(450); });
        if (!(await E(() => !!document.querySelector('.ipk.on')))) problems.push(`${name}: tapping an underlined idea did not show its peek`);
        await shot('12f-idea-peek');
        const id0 = await E(() => document.querySelector('.dp').dataset.id);
        await run('idea go deeper', async () => { await tap('.ipk .ipg'); await wait(1300); });
        if (await E(id0 => document.querySelector('.dp').dataset.id === id0, id0)) problems.push(`${name}: Go deeper in an idea peek did not open the idea`);
        await E(() => history.back()); await wait(900); }
      await page.keyboard.press('Escape'); await wait(700); if (await E(() => document.querySelector('.dp').classList.contains('open'))) { await E(() => history.back()); await wait(800); }
      if (found) break; }
    if (!found) console.log(`NOTE ${name}: none of the first cards had an underlined idea in its story`); }
  /* the menu: the same four on every size (his ask, 19 Dec): For you, Explore, Listen, You, and no section list or Archive on the side, no second You in the top bar */
  { const m = await E(() => { const vis = el => !!(el && el.offsetParent); const side = document.querySelector('.side'), bn = document.querySelector('.bnav'); const box = vis(side) ? side : bn; const fs = box ? [...box.querySelectorAll('[data-f]')].filter(b => vis(b) && !b.classList.contains('mark')).map(b => b.dataset.f) : []; return {fs, you2: vis(side) && vis(document.querySelector('.hdr .hb.you'))}; });
    if (m.fs.join(',') !== 'all,explore,listen,you') problems.push(`${name}: the menu should hold For you, Explore, Listen and You, and holds ${m.fs.join(', ') || 'nothing'}`);
    if (m.you2) problems.push(`${name}: the top bar shows a second You button beside the side menu's`); }
  /* Explore on the phone; the side menu on tablet and laptop */
  await E(() => { const x = [...document.querySelectorAll('[data-f="explore"]')].find(b => b.offsetParent); x && x.click(); }); await wait(900); await shot('12c-explore');
  /* lessons tabs */
  await E(() => { if (![...document.querySelectorAll('[data-f="lessons"]')].some(b => b.offsetParent)) { const x = [...document.querySelectorAll('[data-f="explore"]')].find(b => b.offsetParent); x && x.click(); } }); await wait(700);
  await E(() => { const b = [...document.querySelectorAll('[data-f="lessons"]')].find(b => b.offsetParent); b && b.click(); }); await wait(900);
  await shot('13-lessons');
  /* the swipe runs across the feed column: from 1000 wide a tablet in landscape has the right column beside it (DATA-SPEC 3.25) */
  const fc = await E(() => { const r = document.querySelector('.col').getBoundingClientRect(); return {l: r.left, w: r.width}; });
  await run('lessons tab swipe', async () => { if (touch) { await drag(fc.l + fc.w * .8, H * .55, fc.l + fc.w * .2, H * .55, 300); await wait(700); } else { await page.click('.htabs [data-lt="1"]'); await wait(700); } });
  await shot('14-shastras-vedas');
  const lt = await E(() => document.querySelector('.htabs [data-lt="1"]').classList.contains('on')); if (!lt) problems.push(`${name}: Shastras and Vedas tab did not open`);
  if (touch) { await drag(fc.l + fc.w * .2, H * .55, fc.l + fc.w * .8, H * .55, 300); await wait(700); } else { await page.click('.htabs [data-lt="0"]'); await wait(700); }
  /* You page with the two switches */
  await E(() => { const b = [...document.querySelectorAll('[data-f="you"]')].find(b => b.offsetParent); b && b.click(); }); await wait(900);
  await shot('15-you-switches');
  /* the app rows: Fresh install asks for a second tap first (the reload itself is not run here) */
  /* Settings is its own tab on You, drawn as a cog; the lists start right under the tabs */
  if (!(await E(() => { const t = document.querySelector('.ytabs [data-yt="set"]'); if (!t || !t.querySelector('svg')) return false; const r = t.getBoundingClientRect(), p = t.parentElement.getBoundingClientRect(); return r.right <= p.right + 1 && r.left >= p.left - 1 && !document.querySelector('.you .setr'); }))) problems.push(`${name}: You has no cog tab in view at the end of its tabs, or settings still sit above the lists`);
  /* every tab on You shows whole, with no sideways scroll in the tab row (his ask, 18 Dec night) */
  { const yt = await E(() => { const r = document.querySelector('.ytabs'); if (!r) return null; const R = r.getBoundingClientRect(); return {over: r.scrollWidth - r.clientWidth, cut: [...r.children].filter(b => { const x = b.getBoundingClientRect(); return x.left < R.left - 1 || x.right > R.right + 1 || b.scrollWidth > b.clientWidth + 1; }).map(b => b.textContent.trim() || b.dataset.yt)}; });
    if (yt && (yt.over > 1 || yt.cut.length)) problems.push(`${name}: You's tabs scroll sideways or cut ${yt.cut.join(', ') || 'a label'} short`); }
  await E(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click(); }); await wait(700); await shot('15a-you-settings');
  if (!(await E(() => !!document.querySelector('.yset [data-set="lt"]')))) problems.push(`${name}: the cog tab on You does not show the settings`);
  { const r = await E(() => { const b = document.querySelector('[data-app="fresh"]'); if (!b) return null; b.scrollIntoView({block: 'center'}); const t0 = b.querySelector('small').textContent; b.click(); return {t0, t1: b.querySelector('small').textContent, inst: !!document.querySelector('[data-app="inst"]')}; });
    if (!r) problems.push(`${name}: no Fresh install row on the You page`); else if (r.t0 === r.t1) problems.push(`${name}: Fresh install did not ask for a second tap`);
    await wait(200); await shot('15b-you-app-rows'); await wait(4300); }
  /* the end of For you */
  await E(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(b => b.offsetParent); b && b.click(); }); await wait(900);
  await E(() => { const c = document.querySelector('.cup'); if (c) c.scrollIntoView({block: 'center'}); }); await wait(900); await shot('16-caught-up');
  /* offline note */
  await ctx.setOffline(true); await E(() => dispatchEvent(new Event('offline'))); await shot('17-offline'); await ctx.setOffline(false); await E(() => dispatchEvent(new Event('online')));
  for (const e of errs) problems.push(`${name}: ${e}`);
  await ctx.close();
}
/* item 105: after 10 pm For you is calmer and the screen warmer (phone only); a card read on an earlier day may come back */
{ const lib = JSON.parse(fs.readFileSync(path.join(ROOT, 'lib/timeless.json'), 'utf8')).cards || [];
  const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  const old = {}; for (const c of lib) old['t:' + c.key] = Date.parse(`${NEWEST}T08:00:00+05:30`) - 864e5;
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T23:10:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']));if(!localStorage.getItem('dr_read'))localStorage.setItem('dr_read',${JSON.stringify(JSON.stringify(old))})}catch(e){}})()`);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(4500);
  const st = await page.evaluate(() => ({late: document.documentElement.classList.contains('late'), calm: !!document.querySelector('.calm'), mk: document.querySelectorAll('article.post.ar-mkt').length, recall: !!document.querySelector('.rcl')}));
  if (!st.late) problems.push('late phone: the screen did not turn warmer after 10 pm');
  if (st.mk) problems.push(`late phone: For you still shows ${st.mk} market posts after 10 pm`);
  console.log(`NOTE late phone: calm note ${st.calm ? 'shown' : 'not needed (nothing to hold back)'}, Remember this? ${st.recall ? 'shown' : 'not shown'}`);
  await page.screenshot({path: path.join(OUT, 'phone-18-late.jpg'), type: 'jpeg', quality: 62, scale: 'css'});
  if (st.recall) { await page.evaluate(() => document.querySelector('.rcl').scrollIntoView({block: 'center'})); await wait(500); await page.evaluate(() => document.querySelector('.rcl .rcq').click()); await wait(400); await page.screenshot({path: path.join(OUT, 'phone-19-remember.jpg'), type: 'jpeg', quality: 62, scale: 'css'}); }
  if (st.calm) { await page.evaluate(() => document.querySelector('.calm .cmb').click()); await wait(700); if (await page.evaluate(() => !!document.querySelector('.calm'))) problems.push('late phone: Show everything tonight did not bring the posts back'); }
  for (const e of errs) problems.push('late phone: ' + e);
  await ctx.close(); }
/* item 106: Both sides and a series part, on a copy of the newest day with sides and arc added (no published day has them yet) */
{ const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}})()`);
  await ctx.route(/\/data\/(day-[\d-]+|latest)\.json/, async route => { const r = await route.fetch(); let j; try { j = await r.json(); } catch (e) { return route.fulfill({response: r}); }
    if (j && j.date === NEWEST && Array.isArray(j.news) && j.news[0]) {
      j.news[0].sides = {q: 'Should a hard question like this one be settled by the facts alone?', yes: {l: 'Yes, facts first', pts: ['The facts on the card are the firmest ground anyone has, and they rule out the wildest claims.', 'Waiting for more facts keeps a decision from resting on a hunch or a slogan alone.']}, no: {l: 'No, values too', pts: ['Two people can share every fact and still weigh the costs and the gains quite differently.', 'Some choices cannot wait for every fact, so judgement fills the gap that data leaves.']}};
      const l = (j.lessons || [])[0]; if (l) l.arc = {k: 'feel-check-series', n: 'A test series', i: 1, of: 3, next: 'The second part of the test series'}; }
    route.fulfill({response: r, json: j}); });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1500);
  const has = await page.evaluate(() => { const b = document.querySelector('.bsr'); if (!b) return false; b.scrollIntoView({block: 'center'}); return true; });
  if (!has) problems.push('both sides: no Both sides box on a card in For you');
  else { await wait(500); await page.screenshot({path: path.join(OUT, 'phone-20-both-sides-card.jpg'), type: 'jpeg', quality: 62, scale: 'css'});
    const t0 = Date.now(); await page.evaluate(() => document.querySelector('.bsr').click()); await page.waitForSelector('.dp.open .bsq', {timeout: 3000}).catch(() => {}); await wait(900);
    if (!(await page.evaluate(() => !!document.querySelector('.dp.open .bsq')))) problems.push('both sides: tapping the box did not open the story at Both sides');
    else { await page.screenshot({path: path.join(OUT, 'phone-21-both-sides.jpg'), type: 'jpeg', quality: 62, scale: 'css'}); console.log(`NOTE both sides: story opened in ${Date.now() - t0} ms`);
      await page.evaluate(() => document.querySelector('.dp [data-lean="n"]').click()); await wait(300);
      const l = await page.evaluate(() => ({on: document.querySelector('.dp [data-lean="n"]').getAttribute('aria-checked'), kept: Object.values(JSON.parse(localStorage.getItem('dr_lean') || '{}'))[0]}));
      if (l.on !== 'true' || l.kept !== 'n') problems.push(`both sides: I lean no did not stick (checked ${l.on}, kept ${l.kept})`); }
    await page.keyboard.press('Escape'); await wait(700); }
  const arc = await page.evaluate(() => { const t = document.querySelector('.srt'); if (!t) return false; t.scrollIntoView({block: 'center'}); return true; });
  if (!arc) console.log('NOTE series: no lesson in For you showed its series line (the lesson may sit under Lessons)');
  else { await wait(500); await page.screenshot({path: path.join(OUT, 'phone-22-series-card.jpg'), type: 'jpeg', quality: 62, scale: 'css'});
    await page.evaluate(() => document.querySelector('.srt').closest('article.post').querySelector('.ph1').click()); await wait(1300);
    if (!(await page.evaluate(() => !!document.querySelector('.dp.open .srl')))) problems.push('series: the story page has no part "The series"');
    else { await page.evaluate(() => document.querySelector('.dp .srl').closest('.dsec').scrollIntoView({block: 'center'})); await wait(600); await page.screenshot({path: path.join(OUT, 'phone-23-series.jpg'), type: 'jpeg', quality: 62, scale: 'css'}); } }
  /* share as a picture from the ⋯ sheet, then the map of what was read (two cards marked read first) */
  /* two cards marked read from their stories (opened by tapping the card; For you's Mark as read is tapped further down) */
  for (let i = 0; i < 2; i++) { await page.evaluate(i => { const b = document.querySelectorAll('.feedin > article.post .av')[i]; if (b) b.click(); }, i); await wait(1000);
    await page.evaluate(() => { const b = document.querySelector('.dp.open .act.rd'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }); await wait(300); await page.keyboard.press('Escape'); await wait(800); }
  await page.evaluate(() => { const b = document.querySelector('article.post .pmo'); b.scrollIntoView({block: 'center'}); b.click(); }); await wait(500);
  if (!(await page.evaluate(() => !!document.querySelector('.msh [data-mo="pic"]')))) problems.push('share as a picture: no row in the ⋯ sheet');
  else { const dl = page.waitForEvent('download', {timeout: 6000}).catch(() => null); const t0 = Date.now(); await page.evaluate(() => document.querySelector('.msh [data-mo="pic"]').click()); const d = await dl;
    if (!d) problems.push('share as a picture: no picture was made'); else { await d.saveAs(path.join(OUT, 'phone-24-share-picture.png')); console.log(`NOTE share as a picture: drawn in ${Date.now() - t0} ms`); } }
  await wait(600);
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-f="you"]')].find(b => b.offsetParent); b && b.click(); }); await wait(800);
  await page.evaluate(() => { const b = document.querySelector('[data-yt="map"]'); b && b.click(); }); await wait(800);
  const km = await page.evaluate(() => ({svg: !!document.querySelector('.kmap'), dots: document.querySelectorAll('.kmap [data-km]').length}));
  if (!km.svg) problems.push('map: You, Map shows no map'); else if (km.dots < 2) problems.push(`map: ${km.dots} dots after reading 2 cards`);
  else { await page.evaluate(() => document.querySelector('.kmap').scrollIntoView({block: 'center'})); await wait(400); await page.screenshot({path: path.join(OUT, 'phone-25-map.jpg'), type: 'jpeg', quality: 62, scale: 'css'});
    /* the first tap shows the dot's card and lights its links; the second tap opens its story */
    await page.evaluate(() => document.querySelector('.kmap [data-km]').dispatchEvent(new MouseEvent('click', {bubbles: true}))); await wait(500);
    const pv = await page.evaluate(() => { const v = document.querySelector('.kmpv'); return {shown: !!v && !v.hidden && !!v.querySelector('.kmgo'), on: !!document.querySelector('.kmap .kmd.on'), open: document.querySelector('.dp').classList.contains('open')}; });
    if (pv.open) problems.push('map: the first tap on a dot opened its story instead of showing what it is');
    if (!pv.shown || !pv.on) problems.push('map: the first tap on a dot showed no card for it');
    await page.evaluate(() => document.querySelector('.kmap .kmd.on').dispatchEvent(new MouseEvent('click', {bubbles: true}))); await wait(1000);
    if (!(await page.evaluate(() => document.querySelector('.dp').classList.contains('open')))) problems.push('map: tapping a dot a second time did not open its story'); }
  for (const e of errs) problems.push('both sides: ' + e);
  await ctx.close(); }
/* item 108: Back closes the ⋯ sheet before anything under it and never leaves the app; a sheet closed by a tap leaves
   no dead step; text size Larger grows the posts and is kept */
{ const ctx = await browser.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, hasTouch: true, isMobile: true, serviceWorkers: 'block'});
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1200);
  const sheet = () => page.evaluate(() => document.querySelector('.msh').classList.contains('on'));
  const openSheet = () => page.evaluate(() => { const b = document.querySelector('article.post .pmo'); b.scrollIntoView({block: 'center'}); b.click(); });
  await openSheet(); await wait(500);
  if (!(await sheet())) problems.push('back: the ⋯ sheet did not open');
  else { await page.goBack().catch(() => {}); await wait(700);
    const st = await page.evaluate(() => ({on: document.querySelector('.msh').classList.contains('on'), app: !!document.querySelector('article.post'), url: location.href}));
    if (st.on) problems.push('back: Back did not close the ⋯ sheet');
    if (!st.app || !st.url.startsWith(BASE)) problems.push('back: Back with the ⋯ sheet open left the app'); }
  await openSheet(); await wait(500); await page.evaluate(() => document.querySelector('.msh').dispatchEvent(new MouseEvent('click', {bubbles: true}))); await wait(700);
  const dead = await page.evaluate(() => !!(history.state && history.state.ov));
  if (dead) problems.push('back: a ⋯ sheet closed by a tap left its step in the history');
  await page.evaluate(() => document.querySelector('article.post .ph1').click()); await wait(1000);
  if (await page.evaluate(() => document.querySelector('.dp').classList.contains('open'))) { await page.goBack().catch(() => {}); await wait(800);
    if (await page.evaluate(() => document.querySelector('.dp').classList.contains('open'))) problems.push('back: Back after a tapped-shut ⋯ sheet did not close the story'); }
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-f="you"]')].find(b => b.offsetParent); b && b.click(); }); await wait(800);
  await page.evaluate(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click(); }); await wait(700);
  const tz = await page.evaluate(() => { const b = document.querySelector('[data-tsz="l"]'); if (!b) return null; b.scrollIntoView({block: 'center'}); b.click(); return {cls: document.documentElement.classList.contains('tsl'), kept: localStorage.getItem('dr_tsz')}; });
  if (!tz) problems.push('text size: no Text size choice in Settings');
  else { if (!tz.cls || !String(tz.kept).includes('l')) problems.push(`text size: Larger did not take (class ${tz.cls}, kept ${tz.kept})`);
    await wait(500); await page.screenshot({path: path.join(OUT, 'phone-26-text-size.jpg'), type: 'jpeg', quality: 62, scale: 'css'});
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(b => b.offsetParent); b && b.click(); }); await wait(900);
    const w = await page.evaluate(() => { const pb = document.querySelector('article.post .pb'); if (!pb) return null; const r = pb.getBoundingClientRect(); return {right: r.right, vw: innerWidth}; });
    if (w && w.right > w.vw + 1) problems.push(`text size: a post at Larger runs past the screen (${w.right.toFixed(0)} of ${w.vw})`);
    await page.screenshot({path: path.join(OUT, 'phone-27-text-larger.jpg'), type: 'jpeg', quality: 62, scale: 'css'}); }
  for (const e of errs) problems.push('back and size: ' + e);
  await ctx.close(); }
/* item 102: Your mix, the time chooser, a For you line, the ⋯ More, Less and Off rows, and sign-in and sync, at phone,
   tablet landscape and laptop. Supabase is answered by a stand-in (no account, key or network), and the newest day
   gets a `mine` line on its first news card (no published day has one yet) */
{ const SB = 'https://kilukjwmiduyismlzwmp.supabase.co';
  const clickMs = (page, sel) => page.evaluate(sel => new Promise(res => { const b = [...document.querySelectorAll(sel)].find(b => b.offsetParent) || document.querySelector(sel); if (!b) return res(-1); b.scrollIntoView({block: 'center'}); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t0))); }), sel);
  for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
    const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
    await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}})()`);
    await ctx.route(/\/data\/(day-[\d-]+|latest)\.json/, async route => { const r = await route.fetch(); let j; try { j = await r.json(); } catch (e) { return route.fulfill({response: r}); }
      if (j && j.date === NEWEST && Array.isArray(j.news) && j.news[0]) j.news[0].mine = {money: 'A test line: what this story means for your savings, shown only to readers who picked money.'};
      route.fulfill({response: r, json: j}); });
    const calls = []; let row = null;
    await ctx.route(u => String(u).startsWith(SB), route => { const r = route.request(), u = new URL(r.url()); calls.push(`${r.method()} ${u.pathname}`);
      if (u.pathname === '/auth/v1/user') return route.fulfill({json: {id: '00000000-0000-4000-8000-000000000001', email: 'a.very.long.reader.address.for.testing.wrap@example-mail-provider.com', user_metadata: {full_name: 'Test Reader'}}});
      if (u.pathname === '/auth/v1/logout') return route.fulfill({status: 204, body: ''});
      if (u.pathname === '/auth/v1/authorize') return route.fulfill({status: 200, contentType: 'text/html', body: '<p>sign-in stand-in</p>'});
      if (u.pathname === '/rest/v1/sutras_state') { const m = r.method();
        if (m === 'GET') return route.fulfill({json: row ? [{data: row}] : []});
        if (m === 'POST') { try { row = JSON.parse(r.postData()).data; } catch (e) {} return route.fulfill({status: 201, body: ''}); }
        if (m === 'DELETE') { row = null; return route.fulfill({status: 204, body: ''}); } }
      route.fulfill({status: 404, body: ''}); });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
    const S = k => page.screenshot({path: path.join(OUT, `${name}-40-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'});
    const E = (f, a) => page.evaluate(f, a), mixNow = () => E(() => JSON.parse(localStorage.getItem('dr_mix') || '{}'));
    const go = f => E(f => { const b = [...document.querySelectorAll(`[data-f="${f}"]`)].find(b => b.offsetParent); b && b.click(); }, f);
    const slow = (what, ms) => { console.log(`NOTE ${name} ${what}: next frame ${ms.toFixed(0)} ms after the tap`); if (ms > 250) problems.push(`${name} ${what}: ${ms.toFixed(0)} ms from tap to the next frame (over 250)`); };
    await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1500);
    /* How long have you got? 2 minutes trims For you and ends on "That's your 2 minutes"; Keep going lifts it */
    const n0 = await E(() => document.querySelectorAll('.feedin > article.post').length);
    if (!(await E(() => !!document.querySelector('.tsel [data-tlim="2"]')))) problems.push(`${name}: no "How long have you got?" choice above For you`);
    else { await E(() => scrollTo(0, 0)); await wait(300);
      /* the time chooser folds out of the clock button on the briefing row (20 Dec night) */
      if (await E(() => !!document.querySelector('.feedin .lcard [data-ftog="tsel"]'))) { await page.click('.feedin .lcard [data-ftog="tsel"]'); await wait(300); }
      else problems.push(`${name}: no clock button on the briefing row to open "How long have you got?"`);
      await S('time-chooser');
      slow('time chooser', await clickMs(page, '.tsel [data-tlim="2"]')); await wait(700);
      const t = await E(() => ({n: document.querySelectorAll('.feedin > article.post').length, end: !!document.querySelector('.tgo'), b: (document.querySelector('.cup b') || {}).textContent || ''}));
      if (!(t.n < n0)) problems.push(`${name}: 2 minutes left ${t.n} of ${n0} posts in For you`);
      if (!t.end || !/2 minutes/.test(t.b)) problems.push(`${name}: a timed For you did not end on "That's your 2 minutes" with Keep going (${t.b})`);
      else { await E(() => document.querySelector('.tgo').scrollIntoView({block: 'center'})); await wait(400); await S('time-up');
        slow('keep going', await clickMs(page, '.tgo')); await wait(700);
        const k = await E(() => ({n: document.querySelectorAll('.feedin > article.post').length, end: !!document.querySelector('.tgo')}));
        if (k.n < n0 || k.end) problems.push(`${name}: Keep going did not bring the rest back (${k.n} of ${n0})`); } }
    /* the ⋯ sheet: More, Less and Not interested rows; Not interested takes the card's topic out, Undo puts it back */
    await E(() => scrollTo(0, 0)); await wait(300);
    const pid = await E(() => { const a = document.querySelector('.feedin > article.post'); a.querySelector('.pmo').click(); return a.dataset.id; }); await wait(550);
    const rows = await E(() => ['mxmore', 'mxless', 'mxoff'].filter(k => document.querySelector(`.msh [data-mo="${k}"]`)));
    if (rows.length < 3) { problems.push(`${name}: the ⋯ sheet has only ${rows.join(', ') || 'none'} of More like this, Less like this and Not interested`); await page.keyboard.press('Escape'); await wait(500); }
    else { await S('more-sheet'); await E(() => document.querySelector('.msh [data-mo="mxoff"]').click()); await wait(900);
      const o = await E(id => ({gone: !document.querySelector(`.feedin > article.post[data-id="${CSS.escape(id)}"]`), off: Object.values(JSON.parse(localStorage.getItem('dr_mix') || '{}').t || {}).includes('off')}), pid);
      if (!o.off || !o.gone) problems.push(`${name}: Not interested did not take the topic out of For you (kept ${o.off}, gone ${o.gone})`);
      await E(() => { const u = document.querySelector('.toast .tu'); u && u.click(); }); await wait(800);
      if (Object.values((await mixNow()).t || {}).includes('off')) problems.push(`${name}: Undo did not turn the topic back on`); }
    /* You, Your mix: a life chip, More on a topic and the stretch range are kept */
    await go('you'); await wait(800); await E(() => { const b = document.querySelector('[data-yt="mix"]'); b && b.click(); }); await wait(800);
    if (!(await E(() => !!document.querySelector('.mixb .mxt')))) problems.push(`${name}: You, Your mix shows no topics`);
    else { await S('your-mix');
      slow('life chip', await clickMs(page, '.mixb [data-life="money"]'));
      slow('topic More', await clickMs(page, '.mixb .mxt [data-o="more"]'));
      await E(() => { const r = document.querySelector('.mixb [data-mxst]'); r.value = '4'; r.dispatchEvent(new Event('input', {bubbles: true})); r.dispatchEvent(new Event('change', {bubbles: true})); }); await wait(300);
      const m = await mixNow(), on = await E(() => ({more: document.querySelector('.mixb .mxt [data-o="more"]').getAttribute('aria-checked'), st: (document.querySelector('.mxsv b') || {}).textContent}));
      if (!(m.life || []).includes('money')) problems.push(`${name}: the money chip was not kept`);
      if (!Object.values(m.t || {}).includes('more') || on.more !== 'true') problems.push(`${name}: More on a topic did not take`);
      if (m.st !== 4 || !/1 card in 2/.test(on.st || '')) problems.push(`${name}: the stretch range did not take (${m.st}, ${on.st})`);
      await S('your-mix-set'); }
    /* the For you line for money shows on the first news card */
    await go('all'); await wait(900);
    if (!(await E(() => { const m = document.querySelector('.feedin .mine'); if (!m) return false; m.scrollIntoView({block: 'center'}); return true; }))) problems.push(`${name}: no "For you · Savings and investing" line after picking money`);
    else { await wait(400); await S('for-you-line'); }
    /* signed out: the box on You offers Google sign-in */
    await go('you'); await wait(800); await E(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click(); }); await wait(700);
    if (!(await E(() => !!document.querySelector('.acb [data-ac="in"]')))) problems.push(`${name}: no Sign in with Google on the You page`);
    else { await E(() => document.querySelector('.acb').scrollIntoView({block: 'center'})); await wait(300); await S('signed-out'); }
    /* back from Google: the address is cleaned at once, the reader is signed in and the first sync saves the mix */
    await go('all'); await wait(500); /* the app reopens on the section it was left on */
    await page.goto(`${BASE}?signin=1#access_token=test-token&refresh_token=test-refresh&expires_in=3600&token_type=bearer`, {waitUntil: 'networkidle'});
    if (!(await page.waitForSelector('article.post', {timeout: 15000}).then(() => true, () => false))) {
      const seen = await E(() => ({url: location.href, f: (document.querySelector('.feedin') || document.body).innerText.slice(0, 300)})).catch(e => ({url: '?', f: e.message}));
      problems.push(`${name}: after coming back from Google the app showed no posts (${seen.url}; ${seen.f.replace(/\s+/g, ' ')}; errors: ${errs.join(' | ') || 'none'}; calls: ${calls.join(', ')})`);
      await ctx.close(); continue; }
    await page.waitForTimeout(2500);
    if (/access_token|refresh_token/.test(page.url())) problems.push(`${name}: the sign-in token stayed in the address`);
    /* back from sign-in the page keeps its own size: the phone layout on a phone, nothing wider than the screen (his report, 19 Dec) */
    const fit = await E(() => ({v: document.documentElement.dataset.v, w: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth, vw: document.documentElement.clientWidth}));
    if (fit.vw < 700 && fit.v !== 'ph') problems.push(`${name}: after Google sign-in the page switched to the ${fit.v} layout on a ${fit.vw}px screen`);
    if (fit.w > 1) problems.push(`${name}: after Google sign-in the page is ${fit.w}px wider than the screen`);
    const acct = await E(() => JSON.parse(localStorage.getItem('dr_acct') || 'null'));
    if (!acct || !acct.id) problems.push(`${name}: coming back from Google did not sign in`);
    if (!calls.some(c => c === 'POST /rest/v1/sutras_state') || !row) problems.push(`${name}: the first sync saved nothing (${calls.join(', ')})`);
    else if (!((row.v || {}).dr_mix && ((row.v.dr_mix.life) || []).includes('money'))) problems.push(`${name}: the synced copy lacks Your mix`);
    await go('you'); await wait(900); await E(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click(); }); await wait(700);
    const box = await E(() => { const b = document.querySelector('.acb.on'); if (!b) return null; b.scrollIntoView({block: 'center'}); return b.textContent; });
    { const ov = await E(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - document.documentElement.clientWidth); if (ov > 1) problems.push(`${name}: the signed-in box with a long e-mail makes the page ${ov}px wider than the screen`); }
    if (!box || !/Test Reader/.test(box)) problems.push(`${name}: the You page does not show the signed-in box`);
    else { await wait(300); await S('signed-in');
      const n = calls.length; await E(() => document.querySelector('.acb [data-ac="now"]').click()); await wait(1500);
      if (!calls.slice(n).includes('GET /rest/v1/sutras_state')) problems.push(`${name}: Sync now did not sync`);
      await E(() => document.querySelector('.acb [data-ac="out"]').click()); await wait(800);
      const out = await E(() => ({btn: !!document.querySelector('.acb [data-ac="in"]'), acct: localStorage.getItem('dr_acct')}));
      if (!out.btn || (out.acct && out.acct !== 'null')) problems.push(`${name}: Sign out did not sign out`);
      if (!calls.includes('POST /auth/v1/logout')) problems.push(`${name}: Sign out did not end the session on the server`);
      /* Sign in with Google goes to Supabase's Google sign-in and asks to come back to the app */
      await E(() => document.querySelector('.acb [data-ac="in"]').click()).catch(() => {}); await page.waitForURL(u => String(u).startsWith(SB), {timeout: 5000}).catch(() => {});
      const u = new URL(page.url());
      if (u.origin !== SB || u.searchParams.get('provider') !== 'google' || u.searchParams.get('redirect_to') !== BASE) problems.push(`${name}: Sign in with Google went to ${u.origin}${u.pathname} (redirect ${u.searchParams.get('redirect_to')})`); }
    for (const e of errs) problems.push(`mix ${name}: ${e}`);
    await ctx.close(); } }
/* unread lessons, verses and poems from earlier days return by review (at most 3 a day) under "Back for review" with no count,
   each marked "From 17 Dec"; no news, markets or world story carries over; one read in its story is gone after a reload */
for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}})()`);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const E = (f, a) => page.evaluate(f, a);
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2500);
  const c = await E(newest => { const feed = document.querySelector('.feedin'), hd = feed && feed.querySelector('.cyhd'), A = [...(feed ? feed.querySelectorAll(':scope > article.post') : [])];
    const old = A.filter(a => { const m = /^[nm]:(\d{4}-\d\d-\d\d):/.exec(a.dataset.id); return m && m[1] !== newest; }).map(a => a.dataset.id);
    if (!hd) return {hd: false, old}; const after = A.filter(a => hd.compareDocumentPosition(a) & 4), car = after.filter(a => /^From /.test((a.querySelector('.wh') || {}).textContent || ''));
    return {hd: true, hdText: hd.textContent.trim(), old, n: car.length, first: car[0] && car[0].dataset.id, when: car[0] && car[0].querySelector('.wh').textContent, news: car.filter(a => /^[nmw]:/.test(a.dataset.id)).map(a => a.dataset.id)}; }, NEWEST);
  if (c.old.length) problems.push(`carry ${name}: news or markets from an earlier day shows on For you (${c.old.slice(0, 3).join(', ')})`);
  if (!c.hd) problems.push(`carry ${name}: For you has no "Back for review" run, though earlier editions have unread lessons`);
  else { if (!c.n) problems.push(`carry ${name}: no card under "Back for review" says which day it is from`);
    if (c.n > 3) problems.push(`carry ${name}: For you showed ${c.n} review/carried cards (R2 cap is 3)`);
    if (!/Back for review/.test(c.hdText) || /\d/.test(c.hdText)) problems.push(`carry ${name}: carry heading reads "${c.hdText}", expected "Back for review" with no count`);
    if (c.news.length) problems.push(`carry ${name}: a news, markets or world story carried over (${c.news.slice(0, 3).join(', ')})`);
    if (c.when && !/^From \d{1,2} [A-Z][a-z]{2}$/.test(c.when)) problems.push(`carry ${name}: the day label reads "${c.when}", not like "From 17 Dec"`);
    await E(() => document.querySelector('.cyhd').scrollIntoView({block: 'start'})); await wait(500);
    await page.screenshot({path: path.join(OUT, `${name}-45-carried.jpg`), type: 'jpeg', quality: 62, scale: 'css'});
    if (c.first) { await E(id => { const a = document.querySelector(`.feedin article.post[data-id="${CSS.escape(id)}"]`); (a.querySelector('h3') || a.querySelector('.ptx') || a.querySelector('p') || a).click(); }, c.first); await wait(900);
      if (!(await E(() => !!document.querySelector('.dp.open .act.rd')))) problems.push(`carry ${name}: a carried post's story has no Read button`);
      else { await E(() => { const b = document.querySelector('.dp.open .act.rd'); if (b.getAttribute('aria-pressed') !== 'true') b.click(); }); await wait(400); await E(() => history.back()); await wait(700);
        await page.reload({waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2500);
        const st = await E(id => ({on: !!document.querySelector(`.feedin article.post[data-id="${CSS.escape(id)}"]`), rd: id in JSON.parse(localStorage.getItem('dr_read') || '{}')}), c.first);
        if (!st.rd) problems.push(`carry ${name}: Read on a carried post did not mark it read`);
        else if (st.on) problems.push(`carry ${name}: a carried post marked read still shows on For you`); } } }
  for (const e of errs) problems.push(`carry ${name}: ${e}`);
  await ctx.close(); }
/* For you as the mockup showed it: filter chips, a Wait, what? fact (a stand-in on the newest day, which has none yet),
   The thread, Back again (a liked card from an earlier day, already read), a question card's Show me in place and a
   verse's tappable words, at phone, tablet landscape and laptop; nothing may scroll sideways */
{ const prev = [...(index.days || []).map(d => d.date || d)].sort().filter(d => d < NEWEST).pop();
  let likedId = null, likedT = '';
  let wisQt = false; try { const nd = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${NEWEST}.json`), 'utf8')); wisQt = (nd.lessons || []).some(l => l.tp === 'wis' && l.qt && typeof l.qt.q === 'string' && l.qt.q.trim()); } catch (e) {}
  try { const pd = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${prev}.json`), 'utf8')); const L = (pd.lessons || []).find(l => l.key); if (L) { likedId = 'x:' + L.key; likedT = L.t; } } catch (e) {}
  for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
    const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
    await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']));${likedId ? `if(!localStorage.getItem('dr_liked'))localStorage.setItem('dr_liked',JSON.stringify({${JSON.stringify(likedId)}:{t:${JSON.stringify(likedT)},take:'A test line for Back again.',tp:'psych',d:'${prev}',_at:Date.now()-4*864e5}}));if(!localStorage.getItem('dr_read'))localStorage.setItem('dr_read',JSON.stringify({${JSON.stringify(likedId)}:Date.now()-4*864e5}));` : ''}}catch(e){}})()`);
    await ctx.route(/\/data\/(day-[\d-]+|latest)\.json/, async route => { const r = await route.fetch(); let j; try { j = await r.json(); } catch (e) { return route.fulfill({response: r}); }
      if (j && j.date === NEWEST && !j.wow) j.wow = [{t: 'A test fact for the feel check: octopuses have three hearts, and two of them stop while they swim.', why: 'The third heart keeps blood moving to the body, so swimming tires them fast.', s: ['Smithsonian Ocean', 'https://ocean.si.edu/ocean-life/invertebrates/octopuses']}];
      route.fulfill({response: r, json: j}); });
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    const E = (f, a) => page.evaluate(f, a), S = k => page.screenshot({path: path.join(OUT, `${name}-46-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'});
    await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2500);
    const wide = async what => { const o = await E(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) problems.push(`home ${name} ${what}: the page runs ${o}px past the screen sideways`); };
    const chips = await E(() => [...document.querySelectorAll('.ffc [data-ff]')].map(b => b.dataset.ff));
    for (const k of ['all', 'news', 'markets', 'ideas', 'verses', 'timeless', 'wow']) if (!chips.includes(k)) problems.push(`home ${name}: no "${k}" filter chip at the top of For you`);
    await S('chips'); await wide('with the chips');
    /* the cards look as the mockup drew them (his ask, 19 Dec): no headline on a card, Read, Like, Save, Share and More under
       each, the top a single row with the briefing and the date, no cover list or verse box, questions with Show me */
    const mk = await E(() => { const A = [...document.querySelectorAll('.feedin > article.post')];
      return {n: A.length, h3: A.filter(a => a.querySelector('h3')).length, read: A.filter(a => a.querySelector('.acts .act.rd')).length, more: A.filter(a => a.querySelector('.acts .pmo')).length,
        top: !!document.querySelector('.feedin .lcard.mkt'), cover: !!document.querySelector('.feedin .brief, .feedin .vkeep'), q: document.querySelectorAll('.feedin .mkq').length, qt: document.querySelectorAll('.feedin .mkqt').length,
        twin: A.some((a, i) => i && a.querySelector('.mkq') && A[i - 1].querySelector('.mkq') && a.previousElementSibling === A[i - 1]), ring: (() => { const r = document.querySelector('.hdr .rit'); return r ? getComputedStyle(r).display : 'none'; })()}; });
    if (mk.h3) problems.push(`home ${name}: ${mk.h3} cards on For you lead with a headline; the mockup leads with the interesting part`);
    if (mk.read < mk.n || mk.more < mk.n) problems.push(`home ${name}: not every card on For you has Mark as read and More (${mk.read} and ${mk.more} of ${mk.n})`);
    if (!mk.top) problems.push(`home ${name}: For you does not open with the briefing row (play, date, new today)`);
    if (mk.cover) problems.push(`home ${name}: For you still shows the cover list or the verse box the mockup dropped`);
    if (!mk.q) problems.push(`home ${name}: no question card with Show me on For you`);
    if (mk.twin) problems.push(`home ${name}: two question cards sit next to each other`);
    /* The top of For you (his ask, 20 Dec night: "a whole pile of things, then the post started"): only the briefing row and
       Morning stories (and the night note) above the first card; the chips and the time chooser fold into the briefing row;
       the first card (the day's Wait, what? fact, or a post) starts in the first screen. Every card has Read, which opens the story, and a tap on a card's photo opens
       the story too; no card shows the same Wander chip twice. DATA-SPEC 3.4 and 8. */
    /* G22 (22 Dec): the day's Wait, what? fact is the first card for everyone, then a post; One thing comes after post 3,
       never above the first post; tomorrow's question sits under the date (G27) once the library has loaded */
    const g22 = await E(() => { const kids = [...document.querySelectorAll('.feedin > *')].filter(k => !k.hidden && getComputedStyle(k).display !== 'none');
      const iPost = kids.findIndex(k => k.matches('article.post')), iWow = kids.findIndex(k => k.matches('.wowc')), iOne = kids.findIndex(k => k.matches('.onec'));
      const posts = kids.filter(k => k.matches('article.post')), iP3 = posts[2] ? kids.indexOf(posts[2]) : -1;
      return {wow: iWow, post: iPost, one: iOne, p3: iP3}; });
    if (g22.wow >= 0 && g22.wow > g22.post) problems.push(`home ${name}: the Wait, what? fact is not the first card (G22)`);
    if (g22.one >= 0 && g22.p3 >= 0 && g22.one < g22.p3) problems.push(`home ${name}: One thing sits before the third post (G22)`);
    { let tm = false; for (let k = 0; k < 12 && !tm; k++) { tm = await E(() => !!document.querySelector('.feedin .lcard .ltm')); if (!tm) await new Promise(r => setTimeout(r, 400)); }
      if (!tm) console.log(`NOTE home ${name}: no tomorrow line under the date (no timeless question today)`); }
    const tp = await E(() => { const f = document.querySelector('.feedin'); const kids = [...f.children]; const i = kids.findIndex(k => k.matches('article.post, section.onec, .wowc'));
      const above = kids.slice(0, i < 0 ? kids.length : i).filter(k => !k.hidden && getComputedStyle(k).display !== 'none').map(k => k.className.split(' ')[0]);
      const first = kids[i]; const top = first ? first.getBoundingClientRect().top : 1e9;
      const dup = [...document.querySelectorAll('.feedin .wan')].some(w => { const L = [...w.querySelectorAll('.wch')].map(b => b.textContent.trim().toLowerCase()); return new Set(L).size < L.length; });
      const reads = [...document.querySelectorAll('.feedin > article.post.mkc')].filter(a => a.querySelector('.acts .act.dd')).length, n = document.querySelectorAll('.feedin > article.post.mkc').length;
      return {above, top, vh: innerHeight, dup, reads, n}; });
    { const bad = tp.above.filter(c => !['lcard', 'mstor', 'calm'].includes(c));
      if (bad.length) problems.push(`home ${name}: above the first post sits more than the briefing row and Morning stories (${bad.join(', ')})`);
      if (tp.top > tp.vh * 0.75) problems.push(`home ${name}: the first post starts ${Math.round(tp.top)} px down, past the first screen (${tp.vh} px)`);
      if (tp.dup) problems.push(`home ${name}: a card shows the same Wander chip twice`);
      if (tp.reads < tp.n) problems.push(`home ${name}: ${tp.n - tp.reads} of ${tp.n} cards on For you have no Read button`); }
    const ftg = await E(async () => { const b = document.querySelector('.feedin .lcard [data-ftog="chips"]'), c = document.querySelector('.feedin .ffc');
      if (!b || !c) return {err: 'no filter button on the briefing row'}; const h0 = c.hidden; b.click(); await new Promise(r => setTimeout(r, 250)); const h1 = c.hidden; b.click(); return {h0, h1, story: !!document.querySelector('.dp.open')}; });
    if (ftg.err) problems.push(`home ${name}: ${ftg.err}`); else { if (!ftg.h0 || ftg.h1) problems.push(`home ${name}: the filter button does not fold the chips in and out`); if (ftg.story) problems.push(`home ${name}: the filter button opened the briefing or a story`); }
    const ro = await E(async () => { const a = [...document.querySelectorAll('.feedin > article.post.mkc')].find(x => x.querySelector('.acts .act.dd')); if (!a) return {err: 1};
      a.querySelector('.acts .act.dd').click(); await new Promise(r => setTimeout(r, 900)); const open = !!document.querySelector('.dp.open'); history.back(); await new Promise(r => setTimeout(r, 700));
      const ph = [...document.querySelectorAll('.feedin > article.post.mkc figure.phf, .feedin > article.post.mkc figure.md')][0]; let po = null;
      if (ph) { ph.dispatchEvent(new MouseEvent('click', {bubbles: true})); await new Promise(r => setTimeout(r, 900)); po = {story: !!document.querySelector('.dp.open'), lb: !!document.querySelector('.lbx.open')}; history.back(); await new Promise(r => setTimeout(r, 700)); }
      return {open, po}; });
    if (ro.err) problems.push(`home ${name}: no card with a Read button`);
    else { if (!ro.open) problems.push(`home ${name}: Read on a card did not open the story`); if (ro.po && (!ro.po.story || ro.po.lb)) problems.push(`home ${name}: a tap on a card's photo did not open the story`); }
    await S('top-of-for-you');
    /* Mark as read on a For you card (his ask, 20 Dec): one tap marks it read and the card leaves For you at once, no opening */
    const mr = await E(async () => { const a = document.querySelector('.feedin > article.post.mkc'); const b = a && a.querySelector('.acts .act.rd'); if (!b) return {err: 'no Mark as read button'};
      const id = a.dataset.id, label = b.textContent.trim(); b.click(); await new Promise(r => setTimeout(r, 2600));
      const rd = JSON.parse(localStorage.getItem('dr_read') || '{}');
      return {label, read: !!rd[id], gone: !document.querySelector(`.feedin > article.post[data-id="${CSS.escape(id)}"]`), story: !!document.querySelector('.dp.open')}; });
    if (mr.err) problems.push(`home ${name}: ${mr.err} on a For you card`);
    else { if (mr.label !== 'Mark read') problems.push(`home ${name}: the card's button reads "${mr.label}", not "Mark read"`);
      if (!mr.read || !mr.gone) problems.push(`home ${name}: Mark as read did not ${!mr.read ? 'mark the post read' : 'take the card off For you'}`);
      if (mr.story) problems.push(`home ${name}: Mark as read opened the story`); }
    await S('mark-as-read');
    if (!mk.qt && wisQt) problems.push(`home ${name}: the day's Wisdom quote does not show as a quote card`);
    if (mk.ring !== 'none') problems.push(`home ${name}: the reading ring shows on For you`);
    { const ww = await E(() => { const w = document.querySelector('.feedin > .wowc'); if (!w) return null; const y = w.querySelector('.wwy'); const before = y ? getComputedStyle(y).display : ''; w.click(); const after = y ? getComputedStyle(y).display : ''; w.click(); return {before, after}; });
      if (ww && ww.before !== 'none') problems.push(`home ${name}: a Wait, what? fact shows its why before the tap`);
      if (ww && ww.after === 'none') problems.push(`home ${name}: tapping a Wait, what? fact did not show why`); }
    const pick = async k => { const t0 = await E(k => new Promise(res => { const b = document.querySelector(`.ffc [data-ff="${k}"]`); if (!b) return res(-1); const t = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t))); }), k); await wait(400); if (t0 > 250) problems.push(`home ${name}: the ${k} chip took ${t0.toFixed(0)} ms to show its list (over 250)`); return t0; };
    if (chips.includes('news')) { await pick('news'); const ids = await E(() => [...document.querySelectorAll('.feedin > article.post')].map(a => a.dataset.id));
      if (!ids.length) problems.push(`home ${name}: the News chip shows nothing`); else if (ids.some(id => !/^[nw]:/.test(id))) problems.push(`home ${name}: the News chip shows a post that is not news (${ids.find(id => !/^[nw]:/.test(id))})`);
      await S('news-chip'); await wide('on the News chip'); }
    if (chips.includes('wow')) { await pick('wow'); if (!(await E(() => document.querySelectorAll('.feedin .wowc').length))) problems.push(`home ${name}: the Wait, what? chip shows no fact`); await S('wow-chip'); }
    if (chips.includes('all')) { await pick('all'); const an = await E(() => document.querySelectorAll('.feedin > article.post').length); if (an < 10 || an > 15) problems.push(`home ${name}: All showed ${an} posts (expected 10-15 for finite Today)`); }
    if (!(await E(() => !!document.querySelector('.feedin > .wowc')))) problems.push(`home ${name}: today's Wait, what? fact does not show on For you`);
    const th = await E(() => { const b = document.querySelector('.feedin > .brc'); if (!b) return null; b.scrollIntoView({block: 'center'}); return b.querySelectorAll('[data-hopen]').length; });
    if (th === null) console.log(`NOTE home ${name}: no The thread box (no news card of the day links to a lesson)`);
    else { await wait(300); await S('thread'); if (th !== 2) problems.push(`home ${name}: The thread box should open the story and the idea (found ${th} buttons)`); }
    if (likedId) { const bk = await E(() => { const b = document.querySelector('.feedin > .bkc'); if (!b) return false; b.scrollIntoView({block: 'center'}); return true; });
      if (!bk) problems.push(`home ${name}: no Back again card for a card liked four days ago`);
      else { await wait(300); await S('back-again'); await E(() => document.querySelector('.feedin > .bkc').click()); await wait(900);
        if (!(await E(() => !!document.querySelector('.dp.open')))) problems.push(`home ${name}: tapping Back again opened nothing`); else { await E(() => history.back()); await wait(700); } } }
    const qc = await E(() => { const c = document.querySelector('.feedin > article .qcard'); if (!c) return null; c.scrollIntoView({block: 'center'}); const ar = c.closest('article'); return {dup: ar ? ar.querySelectorAll('.act.qz').length : 0, hasGf: !!c.querySelector('.gfo[data-gf]')}; });
    if (qc === null) console.log(`NOTE home ${name}: no question card`);
    else { if (qc.dup) problems.push(`home ${name}: a question card has two Show me buttons`); await wait(300);
      if (qc.hasGf) {
        const gfId = await E(() => { const b = document.querySelector('.feedin > article .qcard .gfo[data-gf]'); const id = b.dataset.gf; b.click(); return id; }); await wait(400);
        const st = await E(id => { const c = document.querySelector(`.feedin > article .qcard[data-gfid="${CSS.escape(id)}"]`); return {shown: !!c && !!c.querySelector('.aa:not([hidden])'), gfk: !!c && !!c.querySelector('.gfk [data-gk]'), open: !!document.querySelector('.dp.open'), saved: !!JSON.parse(localStorage.getItem('dr_guess') || '{}')[id]}; }, gfId);
        if (!st.shown) problems.push(`home ${name}: Guess first choice did not reveal the answer`);
        if (!st.gfk) problems.push(`home ${name}: Guess first answer did not show I knew it / Not yet`);
        if (!st.saved) problems.push(`home ${name}: Guess first choice was not saved in dr_guess`);
        if (st.open) { problems.push(`home ${name}: Guess first choice opened the story`); await E(() => history.back()); await wait(600); }
        await S('question-card');
        await E(id => { const b = document.querySelector(`.feedin > article .qcard[data-gfid="${CSS.escape(id)}"] .gfk [data-gk="0"]`); if (b) b.click(); }, gfId); await wait(250);
        const revOk = await E(id => !!JSON.parse(localStorage.getItem('dr_rev') || '{}')[id], gfId);
        if (!revOk) problems.push(`home ${name}: Not yet on Guess first did not schedule review in dr_rev`);
        await page.reload({waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1800);
        const persisted = await E(id => !!JSON.parse(localStorage.getItem('dr_guess') || '{}')[id], gfId);
        if (!persisted) problems.push(`home ${name}: Guess first choice did not persist after reload`);
      } else {
        await E(() => document.querySelector('.feedin > article .qcard .showme').click()); await wait(400);
        const st = await E(() => ({shown: !document.querySelector('.feedin > article .qcard .aa[hidden]') || !!document.querySelector('.feedin > article .qcard .aa:not([hidden])'), open: !!document.querySelector('.dp.open')}));
        if (!st.shown) problems.push(`home ${name}: Show me on a question card did not show the answer`); if (st.open) { problems.push(`home ${name}: Show me on a question card opened the story`); await E(() => history.back()); await wait(600); }
        await S('question-card'); } }
    const gl = await E(() => { const w = document.querySelector('.feedin .glw'); if (!w) return null; w.scrollIntoView({block: 'center'}); w.click(); return 1; });
    if (gl === null) console.log(`NOTE home ${name}: no verse with tappable words today`);
    else { await wait(400); const st = await E(() => ({b: (document.querySelector('.feedin .glb') || {}).textContent || '', open: !!document.querySelector('.dp.open')}));
      if (!st.b) problems.push(`home ${name}: tapping a verse word showed no meaning`); if (st.open) { problems.push(`home ${name}: tapping a verse word opened the story`); await E(() => history.back()); await wait(600); }
      await S('verse-word'); }
    if (!(await E(() => document.querySelectorAll('.feedin .bign').length))) console.log(`NOTE home ${name}: no big-number card today`);
    await wide('after all of it');
    for (const e of errs) problems.push(`home ${name}: ${e}`);
    await ctx.close(); } }
/* The last mockup promises (18 Dec night): pacing on For you, Calm motion, the reading line on a long story, Start a rabbit
   hole and Ideas map on Explore, and saved trails, at phone, tablet landscape and laptop; nothing may scroll sideways */
const halfId = (() => { try { const prev = [...(index.days || []).map(d => d.date || d)].sort().filter(d => d < NEWEST).pop(); const L = (JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${prev}.json`), 'utf8')).lessons || []).find(l => l.key); return L ? 'x:' + L.key : null; } catch (e) { return null; } })();
for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}${halfId ? `try{if(!localStorage.getItem('dr_half'))localStorage.setItem('dr_half',JSON.stringify({'${halfId}':{f:0.5,dsa:{i:2,dy:0},at:R.now()+off-3600e3}}))}catch(e){}` : ''}})()`);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const E = (f, a) => page.evaluate(f, a), S = k => page.screenshot({path: path.join(OUT, `${name}-47-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'});
  const wide = async what => { const o = await E(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) problems.push(`finish ${name} ${what}: the page runs ${o}px past the screen sideways`); };
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2500);
  const pc = await E(() => { const P = window.DR_PACE ? window.DR_PACE() : null; if (!P) return null; const e = P.findIndex(x => x[3]), L = P.slice(0, e < 0 ? P.length : e); let r = 0, g = 0, l = 0;
    for (let i = 0; i < L.length; i++) { if (!L[i][1]) l++; if (i >= 2 && L[i][1] && L[i - 1][1] && L[i - 2][1]) r++; if (i >= 1 && L[i - 1][2] && L[i][1]) g++; } return {r, g, l}; });
  if (!pc) problems.push(`finish ${name}: the pacing hook DR_PACE is missing`);
  else if (pc.l >= 2) { if (pc.r) problems.push(`finish ${name}: For you shows three hard-news cards in a row ${pc.r} time(s)`); if (pc.g) problems.push(`finish ${name}: hard news follows a sombre story ${pc.g} time(s)`); }
  /* the Wisdom card is always a quote (his pick, 21 Dec): over 500 shuffles it never sits beside the poem or a verse,
     the pacing still holds, and on screen it is drawn as a quote */
  { const qa = await E(() => window.DR_QUOTE ? window.DR_QUOTE(500) : null);
    if (!qa) problems.push(`finish ${name}: the hook DR_QUOTE is missing`);
    else if (qa.wis) { if (qa.near) problems.push(`finish ${name}: the Wisdom card sat beside the poem or a verse in ${qa.near} of ${qa.n} shuffles`); if (qa.run) problems.push(`finish ${name}: keeping quotes apart left three hard-news cards in a row in ${qa.run} of ${qa.n} shuffles`); }
    if (qa && qa.wis && !(await E(id => !!document.querySelector(`.feedin article.post[data-id="${CSS.escape(id)}"] .mkqt`), qa.id))) problems.push(`finish ${name}: the Wisdom card is not drawn as a quote on For you`); }
  { const fc = await E(async () => { const t = document.querySelector('.feedin .lcard [data-ftog="chips"]'); const r0 = document.querySelector('.ffc'); if (t && r0 && r0.hidden) { t.click(); await new Promise(z => setTimeout(z, 250)); } const r = document.querySelector('.ffc'); if (!r) return null; const R = r.getBoundingClientRect(); return {over: r.scrollWidth - r.clientWidth, cut: [...r.children].filter(b => { const x = b.getBoundingClientRect(); return x.left < R.left - 1 || x.right > R.right + 1; }).map(b => b.textContent)}; });
    if (fc && (fc.over > 1 || fc.cut.length)) problems.push(`finish ${name}: the For you chips scroll sideways or cut ${fc.cut.join(', ') || 'a chip'} short`); }
  /* tablet and laptop: the side menu stays put while the feed scrolls (his ask, 20 Dec night), and fits the screen */
  { const sd = await E(async () => { const s = document.querySelector('.side'); if (!s || getComputedStyle(s).display === 'none' || !s.offsetWidth) return null;
      const y0 = scrollY; scrollTo(0, 2400); await new Promise(r => setTimeout(r, 400)); const R = s.getBoundingClientRect(), moved = scrollY - y0;
      const out = {top: Math.round(R.top), bottom: Math.round(R.bottom), vh: innerHeight, moved}; scrollTo(0, y0); await new Promise(r => setTimeout(r, 300)); return out; });
    if (sd && sd.moved > 200) { if (Math.abs(sd.top) > 1) problems.push(`finish ${name}: the side menu scrolled with the feed (its top at ${sd.top} px after scrolling down)`);
      if (sd.bottom > sd.vh + 1) problems.push(`finish ${name}: the side menu runs past the bottom of the screen (${sd.bottom} of ${sd.vh} px)`); }
    else if (sd) console.log(`NOTE ${name}: the feed was too short to test the side menu while scrolling`); }
  if (!(await E(() => !!document.querySelector('.feedin .half [data-half]')))) problems.push(`finish ${name}: a story left half-read does not come back under Pick up where you left off`);
  else { await S('pick-up'); await E(() => document.querySelector('.feedin .half [data-half]').click()); await wait(900);
    const hs = await E(() => ({open: (document.querySelector('.dp.open') || {}).dataset?.id || '', y: (document.querySelector('.dp.open .dbody') || {}).scrollTop || 0}));
    if (!hs.open) problems.push(`finish ${name}: Pick up where you left off opened nothing`); else { if (hs.y < 50) problems.push(`finish ${name}: Pick up where you left off opened the story at the top, not where it was left`); await E(() => history.back()); await wait(700); } }
  const why = await E(() => new Promise(res => { const b = document.querySelector('.feedin article.post .pmo'); if (!b) return res(null); b.click(); setTimeout(() => { const w = document.querySelector('.mwhy'); const t = w ? w.textContent : ''; const c = document.querySelector('[data-mo="close"]'); if (c) c.click(); res(t); }, 400); }));
  if (why === '') problems.push(`finish ${name}: the ⋯ sheet does not say why the card is on For you`); await wait(400);
  await E(() => document.querySelector('[data-f="explore"]').click()); await wait(600);
  const xs = await E(() => ({n: document.querySelectorAll('.xrh .lk[data-hopen]').length, map: !!document.querySelector('.xmap')}));
  if (!xs.n) problems.push(`finish ${name}: Explore has no Start a rabbit hole ideas`); if (!xs.map) problems.push(`finish ${name}: Explore has no Ideas map`);
  await E(() => { const x = document.querySelector('.xrh'); if (x) x.scrollIntoView({block: 'center'}); }); await wait(300); await S('explore'); await wide('on Explore');
  if (xs.n) { await E(() => document.querySelector('.xrh .lk').click()); await wait(900);
    if (!(await E(() => !!document.querySelector('.dp.open .dhd .rdl')))) problems.push(`finish ${name}: a story has no reading line`);
    const rl = await E(() => new Promise(res => { const b = document.querySelector('.dp.open .dbody'); if (!b) return res(null); const long = b.scrollHeight > b.clientHeight * 2.5; b.scrollTop = (b.scrollHeight - b.clientHeight) / 2;
      setTimeout(() => { const l = document.querySelector('.dp .rdl'); res({long, on: document.querySelector('.dp').classList.contains('rlong'), t: l ? getComputedStyle(l).transform : ''}); }, 400); }));
    if (rl && rl.long && !rl.on) problems.push(`finish ${name}: the reading line does not show on a long story`);
    if (rl && rl.long && !/matrix\(0\.[3-7]/.test(rl.t)) problems.push(`finish ${name}: halfway down a long story the reading line reads ${rl.t}`);
    const lw = await E(() => { const p = document.querySelector('.dp.open .dbody .lvt'); if (!p) return 0; const fs = parseFloat(getComputedStyle(p).fontSize); return p.getBoundingClientRect().width / (fs * 0.5); });
    if (W >= 1024 && lw > 80) problems.push(`finish ${name}: story lines are about ${Math.round(lw)} letters wide, more than about 65`);
    await S('reading-line'); await wide('in a story');
    const wk = await E(() => { const w = document.querySelector('.dp.open .wlk[data-wk]'); if (!w) return 0; w.click(); return 1; });
    if (!wk) console.log(`NOTE finish ${name}: the opened idea has no Wander on`);
    else { await wait(1200); const sv = await E(() => { const b = document.querySelector('.dp.open .wts'); if (!b) return null; b.click(); return JSON.parse(localStorage.getItem('dr_trails') || '[]').length; });
      if (sv === null) problems.push(`finish ${name}: the trail bar has no Save trail`); else if (sv !== 1) problems.push(`finish ${name}: Save trail kept ${sv} trails, not 1`);
      await S('trail'); await wide('with the trail bar');
      await E(() => history.back()); await wait(500); await E(() => history.back()); await wait(700); } }
  await E(() => { const m = document.querySelector('.xmap'); if (m) m.click(); }); await wait(600);
  if (!(await E(() => { const t = document.querySelector('.ytabs [data-yt="map"]'); return !!t && (t.getAttribute('aria-selected') == 'true' || !!document.querySelector('.kmb')); }))) problems.push(`finish ${name}: Ideas map did not open You, Map`);
  await E(() => document.querySelector('.ytabs [data-yt="saved"]').click()); await wait(500);
  if (await E(() => JSON.parse(localStorage.getItem('dr_trails') || '[]').length)) {
    if (!(await E(() => document.querySelectorAll('.trls .trlw').length))) problems.push(`finish ${name}: You, Saved does not list the saved trail`);
    else { await S('trails'); await wide('on Saved with a trail'); const t0 = await E(() => new Promise(res => { const t = performance.now(); document.querySelector('.trlw').click(); requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t))); }));
      if (t0 > 250) problems.push(`finish ${name}: opening a saved trail took ${Math.round(t0)} ms`); await wait(800);
      if (!(await E(() => document.querySelectorAll('.dp.open .wtr [data-wt]').length))) problems.push(`finish ${name}: a saved trail opened without its trail bar`);
      await E(() => history.back()); await wait(500); await E(() => history.back()); await wait(700); } }
  await E(() => document.querySelector('.ytabs [data-yt="set"]').click()); await wait(500);
  const cm = await E(() => { const b = document.querySelector('[data-set="cm"]'); if (!b) return null; b.click(); return {on: document.documentElement.classList.contains('cm'), kept: !!(JSON.parse(localStorage.getItem('dr_set') || '{}').cm)}; });
  if (!cm) problems.push(`finish ${name}: Settings has no Calm motion switch`); else if (!cm.on || !cm.kept) problems.push(`finish ${name}: Calm motion did not switch on and stay on`);
  else { await page.reload({waitUntil: 'networkidle'}); await wait(1500); if (!(await E(() => document.documentElement.classList.contains('cm')))) problems.push(`finish ${name}: Calm motion was off again after a reload`); }
  await S('calm'); await wide('after all of it');
  if (!touch) { /* the app shortcuts in the manifest: ?go=saved opens You, Saved; ?go=search opens Search; the address is tidied */
    const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
    if (!(mf.shortcuts || []).some(x => x.url === './?go=saved')) problems.push(`finish ${name}: the manifest has no Saved shortcut`);
    await page.goto(BASE + '?go=saved', {waitUntil: 'networkidle'}); await wait(1800);
    const gs = await E(() => ({saved: (document.querySelector('.ytabs [data-yt="saved"]') || {getAttribute: () => ''}).getAttribute('aria-selected') == 'true', q: location.search}));
    if (!gs.saved) problems.push(`finish ${name}: the Saved shortcut did not open You, Saved`); if (/go=/.test(gs.q)) problems.push(`finish ${name}: the Saved shortcut left ?go= in the address`);
    await page.goto(BASE + '?go=search', {waitUntil: 'networkidle'}); await wait(1800);
    if (!(await E(() => { const x = document.querySelector('.sx'); return !!x && !x.hidden; }))) problems.push(`finish ${name}: the Search shortcut did not open Search`);
    await S('shortcut-search'); }
  for (const e of errs) problems.push(`finish ${name}: ${e}`);
  console.log(`DONE finish ${name}: pacing, pick up, why this card${touch ? '' : ', shortcuts'}, Explore, reading line, trails, Calm motion`);
  await ctx.close(); }
/* 25 upgrades verification block (R1-R15, N1-N10): runs across phone (390x844), tablet landscape (1024x768), and laptop (1440x900) */
{
  const prevDays = [...(index.days || []).map(d => d.date || d)].sort().filter(d => d < NEWEST);
  const d1 = prevDays[prevDays.length - 1] || NEWEST;
  const d3 = prevDays[Math.max(0, prevDays.length - 3)] || d1;
  let oldLessonId = null, oldLessonId2 = null;
  try {
    const j1 = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${d1}.json`), 'utf8'));
    if ((j1.lessons || [])[0]) oldLessonId = 'x:' + j1.lessons[0].key;
    const j3 = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${d3}.json`), 'utf8'));
    if ((j3.lessons || [])[0]) oldLessonId2 = 'x:' + j3.lessons[0].key;
  } catch (e) {}
  let latestDay = {};
  try { latestDay = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${NEWEST}.json`), 'utf8')); } catch (e) {}
  const callKey = (latestDay.call && latestDay.call.key) || 'chinakuri-panel-army-divers';
  const callBy = (latestDay.call && latestDay.call.by) || '2027-01-04';
  const callQ = (latestDay.call && latestDay.call.q) || 'Will the test inquiry report arrive on time?';
  const fuCard = (latestDay.news || []).find(n => n.fu) || null;
  const youCard = (latestDay.news || []).find(n => n.you) || null;
  const frCard = (latestDay.timeless || []).find(t => Array.isArray(t.frames) && t.frames.length === 4)
    || (latestDay.lessons || []).find(l => Array.isArray(l.frames) && l.frames.length === 4) || null;
  const subjNames = new Set(['News', 'Markets', 'World', 'Lessons', 'Poems', 'Wisdom', 'Vedas', 'Shastras', 'Timeless', 'Economics', 'Finance', 'Game theory', 'Psychology', 'Persuasion', 'Ethics', 'Maths', 'Computer science', 'AI', 'Machine learning', 'Philosophy', 'Physics', 'Chemistry', 'Environment', 'Earth & nature', 'Animals', 'Mind & grit', 'Science', 'Mind', 'Money', 'Microeconomics', 'Macroeconomics', 'Statistics', 'How things work', 'Poetry']);

  for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1440, 900, 'laptop', false]]) {
    const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
    await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T09:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}
      ${oldLessonId ? `try{localStorage.setItem('dr_seen',JSON.stringify({${JSON.stringify(oldLessonId)}:D.now()-864e5${oldLessonId2 && oldLessonId2 !== oldLessonId ? `,${JSON.stringify(oldLessonId2)}:D.now()-3*864e5` : ''}}))}catch(e){}` : ''}
      ${oldLessonId ? `try{localStorage.setItem('dr_read',JSON.stringify({${JSON.stringify(oldLessonId)}:D.now()-864e5${oldLessonId2 && oldLessonId2 !== oldLessonId ? `,${JSON.stringify(oldLessonId2)}:D.now()-3*864e5` : ''}}))}catch(e){}` : ''}
      try{localStorage.setItem('dr_calls',JSON.stringify({${JSON.stringify(NEWEST+'|'+callKey)}:{pick:'yes',q:${JSON.stringify(callQ)},by:${JSON.stringify(callBy)},d:'${NEWEST}'}}))}catch(e){}
    })()`);
    await ctx.route(/\/data\/(day-[\d-]+|latest)\.json/, async route => {
      const r = await route.fetch(); let j; try { j = await r.json(); } catch (e) { return route.fulfill({response: r}); }
      if (j && j.date === NEWEST) {
        if (!j.call) j.call = {key: callKey, q: callQ, by: callBy};
        j.call.res = [{d: NEWEST, key: callKey, outcome: 'yes', note: 'Test resolution confirmed.'}];
      }
      route.fulfill({response: r, json: j});
    });
    const page = await ctx.newPage(); const errs = [];
    page.on('pageerror', e => errs.push('pageerror: ' + e.message));
    const E = (f, a) => page.evaluate(f, a), S = k => page.screenshot({path: path.join(OUT, `${name}-50-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'});
    const wide = async what => { const o = await E(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) problems.push(`up ${name} ${what}: page runs ${o}px sideways`); };

    await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(2200);
    await wide('initial');

    /* R4: no unread counts anywhere, no reading ring on any tab */
    const r4 = await E(() => ({
      unread: (document.body.innerText.match(/\b\d+\s+unread\b/gi) || []).slice(0, 5),
      ring: (() => { const r = document.querySelector('.hdr .rit'); return r ? getComputedStyle(r).display : 'none'; })(),
    }));
    if (r4.unread.length) problems.push(`up ${name} R4: unread count shown on For you: ${r4.unread.join(', ')}`);
    if (r4.ring !== 'none') problems.push(`up ${name} R4: reading ring visible on For you`);

    /* R7: no two adjacent For you cards share a look */
    const looks = await E(() => window.DR_LOOKS ? window.DR_LOOKS() : null);
    if (!looks || !looks.length) problems.push(`up ${name} R7: DR_LOOKS missing or empty`);
    else {
      for (let i = 1; i < looks.length; i++) {
        if (looks[i] && looks[i] === looks[i - 1]) problems.push(`up ${name} R7: adjacent cards ${i - 1} and ${i} share look "${looks[i]}"`);
      }
    }

    /* N2: One thing to understand today renders on For you (after the third post since G22) with SVG */
    const n2 = await E(() => {
      const o = document.querySelector('.feedin .onec');
      if (!o) return null;
      return {hasSvg: !!o.querySelector('svg'), go: !!o.querySelector('.onego[data-hopen]')};
    });
    if (!n2) problems.push(`up ${name} N2: .onec One thing to understand today missing on For you`);
    else if (!n2.hasSvg) problems.push(`up ${name} N2: .onec has no diagram SVG`);

    /* N3: Daily recall shows once a day with <= 3 items, skippable */
    const n3 = await E(() => {
      const d = document.querySelector('.feedin .drec');
      if (!d) return null;
      return {n: d.querySelectorAll('.drecq, .drecw').length, skip: !!d.querySelector('[data-drskip]')};
    });
    if (!n3) problems.push(`up ${name} N3: .drec Daily recall missing with seeded earlier reads`);
    else {
      if (n3.n < 1 || n3.n > 3) problems.push(`up ${name} N3: .drec has ${n3.n} items (expected 1-3)`);
      if (!n3.skip) problems.push(`up ${name} N3: .drec has no skip button`);
    }

    /* N6: Make a call shows resolved outcome when call.res matches dr_calls */
    const n6 = await E(() => {
      const r = document.querySelector('.feedin .callres');
      return {callc: !!document.querySelector('.feedin .callc'), res: r ? r.textContent.trim() : ''};
    });
    if (!n6.callc) problems.push(`up ${name} N6: .callc Make a call card missing`);
    if (!/You said yes\. It happened\./i.test(n6.res)) problems.push(`up ${name} N6: resolved call banner mismatch (${n6.res})`);

    /* R14: Sunday card (2026-12-20 is Sunday) fixed, topic names only, 3 ideas, 3 recall */
    const r14 = await E(() => {
      const w = document.querySelector('.wkd-card');
      if (!w) return null;
      const topLine = (w.textContent.match(/Most of your reading:\s*([^.]+)\./) || [])[1] || '';
      return {
        ideas: w.querySelectorAll('.wkis li').length,
        qs: w.querySelectorAll('.wkrq').length,
        topLine,
        text: w.innerText.replace(/\s+/g, ' ').slice(0, 400),
      };
    });
    if (r14) {
      if (r14.ideas !== 3) problems.push(`up ${name} R14: Sunday card shows ${r14.ideas} ideas (expected 3)`);
      /* on For you the Sunday card is the short one (20 Dec night): no recall questions there, The whole week opens the rest */
      if (r14.qs !== 0) problems.push(`up ${name} R14: For you's Sunday card shows ${r14.qs} recall questions (the short card has none; they are in This week)`);
      if (!(await E(() => !!document.querySelector('.wkd-card [data-wkfull]')))) problems.push(`up ${name} R14: For you's Sunday card has no "The whole week" button`);
    }

    /* N10: Share takeaway generates 1080x1350 image < 300 KB */
    const n10 = await E(async () => window.DR_SHAREPIC ? await window.DR_SHAREPIC() : null);
    if (!n10) problems.push(`up ${name} N10: DR_SHAREPIC returned null`);
    else if (n10.width !== 1080 || n10.height !== 1350 || !n10.size || n10.size >= 300 * 1024) {
      problems.push(`up ${name} N10: share picture invalid (${JSON.stringify(n10)})`);
    }

    /* R13: Laptop 1440x900 5-index Markets now + left-margin Today's outline */
    if (W >= 1400) {
      const r13 = await E(() => ({
        mkt: [...document.querySelectorAll('.rbox .mk.idx span')].map(s => s.textContent.trim()),
        tout: document.querySelectorAll('.tout [data-tod]').length,
      }));
      if (r13.mkt.length !== 5) problems.push(`up ${name} R13: Markets now shows ${r13.mkt.length} index rows (expected 5: ${r13.mkt.join(', ')})`);
      if (r13.tout < 8 || r13.tout > 12) problems.push(`up ${name} R13: Today outline shows ${r13.tout} items (expected 8-12)`);
      await S('laptop-columns');
      await wide('laptop-columns');
    }

    /* Phone-only checks: R5 (60s hold still), N1 (Morning stories), R6 (first screen + no .stp) */
    if (name === 'phone') {
      /* N1: Morning stories open < 100 ms, <= 12w line, dims viewed, Back closes */
      /* Morning stories row (his ask, 21 Dec): every circle has a photo or an icon, fresh ones (ring) sit left of seen ones */
      const row0 = await E(() => [...document.querySelectorAll('.mstor .mstb[data-ms]')].map(b => ({ id: b.dataset.ms, seen: b.classList.contains('seen'), pic: !!b.querySelector('.msth img, .msth .mstic svg path'), ring: getComputedStyle(b.querySelector('.msth')).backgroundImage })));
      if (!row0.length) problems.push('up phone stories: no Morning stories row on For you');
      row0.forEach(r => { if (!r.pic) problems.push(`up phone stories: ${r.id} has no photo or icon`); if (!r.seen && !/gradient/.test(r.ring)) problems.push(`up phone stories: ${r.id} is new but has no ring`); });
      { const fs = row0.findIndex(r => r.seen); if (fs >= 0 && row0.slice(fs).some(r => !r.seen)) problems.push('up phone stories: a new story sits right of a seen one'); }
      const n1 = await E(() => new Promise(res => {
        const b = document.querySelector('.mstb[data-msi]');
        if (!b) return res(null);
        const id = b.dataset.ms, t0 = performance.now();
        b.click();
        const dt = performance.now() - t0;
        const ov = document.querySelector('.mstov:not([hidden])');
        const ln = ov && ov.querySelector('.mstln') ? ov.querySelector('.mstln').textContent.trim() : '';
        res({openMs: dt, shown: !!ov, wc: ln ? ln.split(/\s+/).length : 0, ln, hasPic: !!(ov && ov.querySelector('.mstpic svg, .mstpic img')), readMore: !!(ov && ov.querySelector('.mstm')), seen: b.classList.contains('seen') || (JSON.stringify(localStorage.getItem('dr_mseen') || '').includes(id))});
      }));
      if (!n1) problems.push('up phone N1: no .mstb Morning stories button');
      else {
        if (!n1.shown) problems.push('up phone N1: tapping .mstb did not open .mstov');
        if (n1.openMs > 100) problems.push(`up phone N1: Morning stories opened in ${n1.openMs.toFixed(1)} ms (> 100 ms)`);
        if (n1.wc < 1 || n1.wc > 12) problems.push(`up phone N1: frame line has ${n1.wc} words (expected 1-12): "${n1.ln}"`);
        if (!n1.hasPic) problems.push('up phone N1: Morning story frame has no picture');
        if (!n1.readMore) problems.push('up phone N1: Morning story frame has no Read more button');
        await S('stories');
        const firstId = row0.length ? row0[0].id : '';
        const gaps = await E(() => new Promise(res => { const g = []; let last = performance.now(), n = 0; history.back(); const f = t => { g.push(t - last); last = t; if (++n < 40) requestAnimationFrame(f); else res(g); }; requestAnimationFrame(f); }));
        await wait(300);
        if (await E(() => !!document.querySelector('.mstov:not([hidden])'))) problems.push('up phone N1: Back did not close Morning stories');
        const worst = Math.max(...gaps.slice(1));
        if (worst > 50) problems.push(`up phone stories: a frame took ${worst.toFixed(0)} ms while seen stories moved right`);
        const row1 = await E(() => [...document.querySelectorAll('.mstor .mstb[data-ms]')].map(b => ({ id: b.dataset.ms, seen: b.classList.contains('seen'), i: +b.dataset.msi, tf: b.style.transform })));
        if (row1.length > 1 && firstId) {
          const at = row1.findIndex(r => r.id === firstId);
          if (at < 0 || !row1[at].seen) problems.push('up phone stories: the watched story did not turn grey');
          else if (row1.slice(at).some(r => !r.seen)) problems.push('up phone stories: the watched story did not move right of the new ones');
          if (row1.some((r, k) => r.i !== k)) problems.push('up phone stories: tap order no longer matches the row after the move');
          if (row1.some(r => r.tf)) problems.push('up phone stories: a circle was left part-way through its move');
        }
      }

      /* R5: 60-second feed stability check */
      await E(() => scrollTo(0, 0)); await wait(300);
      const snap = () => E(() => ({
        y: window.scrollY,
        ids: [...document.querySelectorAll('.feedin > article.post')].map(a => a.dataset.id),
        txt: [...document.querySelectorAll('.feedin > article.post .ptx, .feedin > article.post .aq, .feedin > article.post .bgn')].map(el => el.textContent.trim().slice(0, 80)),
        chips: [...document.querySelectorAll('.ffc [data-ff]')].map(b => b.textContent.trim()),
        wk: (document.querySelector('.wkd-card') || {}).innerText || '',
      }));
      const s0 = await snap();
      await wait(60000);
      const s1 = await snap();
      if (JSON.stringify(s0) !== JSON.stringify(s1)) {
        problems.push(`up phone R5: For you mutated during 60s idle (y ${s0.y}->${s1.y}, ids ${s0.ids.length}->${s1.ids.length})`);
      } else console.log('OK phone R5: For you held completely still for 60s');
    }

    /* N3 skip persistence check */
    if (n3 && n3.skip) {
      await E(() => { const b = document.querySelector('.feedin [data-drskip]'); if (b) b.click(); }); await wait(250);
      if (await E(() => !!document.querySelector('.feedin .drec'))) problems.push(`up ${name} N3: skip did not remove .drec`);
    }

    /* R15: Explore has no "World now" tile; R4: no unread counts on Explore; R10: .post.mkc */
    await E(() => { const b = [...document.querySelectorAll('[data-f="explore"]')].find(x => x.offsetParent); b && b.click(); }); await wait(600);
    const ex = await E(() => ({
      worldTile: [...document.querySelectorAll('.shelves button, .xsh b, .xsh h4, h3, h4, b')].some(el => /^World now$/i.test(el.textContent.trim())),
      unread: (document.body.innerText.match(/\b\d+\s+unread\b/gi) || []).slice(0, 3),
      ring: (() => { const r = document.querySelector('.hdr .rit'); return r ? getComputedStyle(r).display : 'none'; })(),
      legacy: document.querySelectorAll('.feedin .post:not(.mkc) .act.qz').length,
      mkc: document.querySelectorAll('.feedin .post.mkc').length,
    }));
    if (ex.worldTile) problems.push(`up ${name} R15: Explore still shows "World now" tile`);
    if (ex.unread.length) problems.push(`up ${name} R4: Explore shows unread count: ${ex.unread.join(', ')}`);
    if (ex.ring !== 'none') problems.push(`up ${name} R4: Explore shows reading ring`);
    if (ex.legacy) problems.push(`up ${name} R10: Explore has ${ex.legacy} legacy cards`);

    /* R10: Search uses unified .post.mkc */
    const sr = await E(() => {
      const i = document.querySelector('.sxi, input[type="search"]');
      if (!i) return null;
      const b = document.querySelector('.hdr .hsb, [aria-label="Search"]');
      if (b && !i.offsetParent) b.click();
      return true;
    });
    if (sr) {
      await wait(300);
      await E(() => {
        const i = document.querySelector('.sxi, input[type="search"]');
        if (i) { i.value = 'rupee'; i.dispatchEvent(new Event('input', {bubbles: true})); }
      }); await wait(400);
      const sres = await E(() => ({mkc: document.querySelectorAll('.sx .post.mkc, .sres .post.mkc').length, legacy: document.querySelectorAll('.sx .post:not(.mkc), .sres .post:not(.mkc)').length}));
      if (sres.legacy) problems.push(`up ${name} R10: Search renders ${sres.legacy} non-mkc cards`);
      await E(() => { const x = document.querySelector('.sx .sxx, .sxb'); if (x) x.click(); else history.back(); }); await wait(300);
    }

    /* R6, N4, N5, N8: Open a 20 Dec story (fu + you + gloss) */
    const openKey = (fuCard && fuCard.key) || (youCard && youCard.key) || null;
    if (openKey) {
      await E(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(x => x.offsetParent); b && b.click(); }); await wait(500);
      const opened = await E(id => {
        const a = document.querySelector(`.feedin article.post[data-id="${CSS.escape(id)}"]`);
        if (a) { a.click(); return true; }
        const o = document.querySelector(`[data-hopen="${CSS.escape(id)}"]`);
        if (o) { o.click(); return true; }
        return false;
      }, 'n:' + NEWEST + ':' + openKey);
      if (opened) {
        await wait(900);
        const st = await E(() => {
          const lvt = document.querySelector('.dp.open .dbody .lvt');
          const fig = document.querySelector('.dp.open .dbody .dph, .dp.open .dbody .md');
          return {
            open: !!document.querySelector('.dp.open'),
            lvtTop: lvt ? lvt.getBoundingClientRect().top : 9999,
            vh: innerHeight,
            figH: fig ? fig.getBoundingClientRect().height : 0,
            lvc: !!document.querySelector('.dp.open .lvb.lvb-c'),
            stp: document.querySelectorAll('.dp.open .stp').length,
            ssfar: !!document.querySelector('.dp.open .ssfar'),
            youb: !!document.querySelector('.dp.open .youb'),
            gl: !!document.querySelector('.dp.open mark.ky-gl'),
          };
        });
        if (st.open) {
          if (name === 'phone' && st.lvtTop >= st.vh) problems.push(`up phone R6: first sentence below fold (top ${Math.round(st.lvtTop)} >= ${st.vh})`);
          if (name === 'phone' && st.figH > st.vh * 0.45) problems.push(`up phone R6: hero figure height ${Math.round(st.figH)} > 45% of ${st.vh}`);
          if (st.stp) problems.push(`up ${name} R6: duplicate .stp step walker rendered (${st.stp})`);
          if (!st.lvc) problems.push(`up ${name} R6: compact .lvb-c level switch missing`);
          if (fuCard && !st.ssfar) problems.push(`up ${name} N4: .ssfar Story so far strip missing on ${fuCard.key}`);
          if (youCard && !st.youb) problems.push(`up ${name} N8: .youb Why this matters missing on ${openKey}`);
          if (st.gl) {
            await E(() => document.querySelector('.dp.open mark.ky-gl').click()); await wait(300);
            const gp = await E(() => {
              const p = document.querySelector('.ipk');
              const k = p && p.querySelector('[data-wkeep]');
              if (k) k.click();
              return {shown: !!(p && !p.hidden && getComputedStyle(p).display !== 'none'), kept: Object.keys(JSON.parse(localStorage.getItem('dr_words') || '{}')).length};
            });
            if (!gp.shown) problems.push(`up ${name} N5: tapping mark.ky-gl did not open .ipk gloss`);
            if (!gp.kept) problems.push(`up ${name} N5: Keep word did not save to dr_words`);
            await E(() => history.back()); await wait(300);
            if (!(await E(() => !!document.querySelector('.dp.open')))) problems.push(`up ${name} N5: Back closed story instead of .ipk first`);
          }
          await E(() => history.back()); await wait(500);
        }
      }
    }

    /* N9: 4-frame explainer advances on tap */
    if (frCard) {
      const fid = ((latestDay.timeless || []).includes(frCard) ? 't:' : 'x:') + frCard.key;
      await E(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(x => x.offsetParent); b && b.click(); }); await wait(400);
      const okF = await E(id => {
        const a = document.querySelector(`[data-id="${CSS.escape(id)}"], [data-hopen="${CSS.escape(id)}"]`);
        if (a) { a.click(); return true; }
        return false;
      }, fid);
      if (okF) {
        await wait(800);
        const fx = await E(() => {
          const box = document.querySelector('.dp.open .fexp');
          if (!box) return null;
          const b0 = box.dataset.fi;
          const nx = box.querySelector('[data-fnext]');
          if (nx) nx.click();
          return {b0, b1: box.dataset.fi};
        });
        if (!fx) problems.push(`up ${name} N9: .fexp 4-frame explainer missing on ${fid}`);
        else if (fx.b0 === fx.b1) problems.push(`up ${name} N9: tapping Next frame did not advance (${fx.b0} -> ${fx.b1})`);
        await E(() => history.back()); await wait(500);
      }
    }

    /* R11: You opens on "What you understand" with topic rows and no reading ring */
    await E(() => { const b = [...document.querySelectorAll('[data-f="you"]')].find(x => x.offsetParent); b && b.click(); }); await wait(600);
    const y = await E(() => ({
      yund: !!document.querySelector('.yund'),
      ring: (() => { const r = document.querySelector('.hdr .rit'); return r ? getComputedStyle(r).display : 'none'; })(),
      unread: (document.body.innerText.match(/\b\d+\s+unread\b/gi) || []).slice(0, 3),
    }));
    if (!y.yund) problems.push(`up ${name} R11: You page missing .yund "What you understand"`);
    if (y.ring !== 'none') problems.push(`up ${name} R4: You header shows reading ring`);
    if (y.unread.length) problems.push(`up ${name} R4: You shows unread count: ${y.unread.join(', ')}`);
    await S('you-understand');

    /* N7: End-of-day check appears in .cup after reading a card with a question today */
    if (name === 'phone') {
      await E(() => { const b = [...document.querySelectorAll('[data-f="all"]')].find(x => x.offsetParent); b && b.click(); }); await wait(500);
      await E(() => {
        const qa = [...document.querySelectorAll('.feedin > article.post.mkc')].find(a => a.querySelector('.qcard') || /^[xt]:/.test(a.dataset.id || ''));
        const rd = qa && qa.querySelector('.acts .act.rd');
        if (rd) rd.click();
      }); await wait(2000);
      const eod = await E(() => {
        const c = document.querySelector('.feedin .cup .eodc');
        return {cup: !!document.querySelector('.feedin .cup'), eod: !!c, streak: /streak/i.test((document.querySelector('.feedin') || {}).innerText || '')};
      });
      if (eod.cup && !eod.eod) problems.push('up phone N7: .cup End-of-day check .eodc missing after marking card read today');
      if (eod.streak) problems.push('up phone N7: streak text appeared on For you');
    }

    for (const e of errs) problems.push(`up ${name}: ${e}`);
    await ctx.close();
  }
}
/* New readers (DATA-SPEC 3.22, QUALITY-RULES 14): ?fresh=1 shows the new reader's app in one tab. At each size: the welcome
   screen, a pick, Start, the calmer first day, the reading line, nothing sideways, a guess with Challenge a friend, a
   challenge link, Today in 3 under 300 KB and 9:16, and the end card. */
for (const [W, H, rate, name, touch] of [[390, 844, 4, 'phone', true], [1024, 768, 3, 'tablet-landscape', true], [1280, 800, 2, 'laptop', false]]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: touch ? (W < 600 ? 3 : 2) : 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}})()`);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const cdp = await ctx.newCDPSession(page); const E = (f, a) => page.evaluate(f, a); const nm = 'new ' + name;
  const S = async k => { await page.waitForTimeout(400); await page.screenshot({path: path.join(OUT, `${name}-new-${k}.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); };
  const tapEl = async sel => { const r = await E(s => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); if (b.top < 60 || b.bottom > innerHeight - 80) { el.scrollIntoView({block: 'center'}); } const c = el.getBoundingClientRect(); return {x: c.left + c.width / 2, y: c.top + c.height / 2}; }, sel); if (!r) { problems.push(`${nm}: no ${sel}`); return false; } await wait(250);
    const r2 = await E(s => { const c = document.querySelector(s).getBoundingClientRect(); return {x: c.left + c.width / 2, y: c.top + c.height / 2}; }, sel);
    if (touch) { await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [r2]}); await wait(40); await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); } else await page.mouse.click(r2.x, r2.y); return true; };
  const timed = async (what, fn) => { await cdp.send('Emulation.setCPUThrottlingRate', {rate}); await E(startTiming); try { await fn(); } catch (e) { problems.push(`${nm} ${what}: ${e.message}`); } const r = await E(stopTiming); await cdp.send('Emulation.setCPUThrottlingRate', {rate: 1}); results.push({size: name, cpu: rate, what: 'new reader: ' + what, ...r}); };
  await page.goto(BASE + '?fresh=1', {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await page.waitForTimeout(1500);
  const w0 = await E(() => { const w = document.querySelector('.welc'); return {on: !!w && !w.hidden, h1: (w && w.querySelector('h1') || {}).textContent || '', chips: w ? w.querySelectorAll('[data-wint]').length : 0, side: document.documentElement.scrollWidth > innerWidth + 1}; });
  if (!w0.on) problems.push(`${nm}: the welcome screen did not show on a first open`);
  if (!/10 minutes a day/.test(w0.h1)) problems.push(`${nm}: the welcome screen has no promise line`);
  if (w0.chips !== 6) problems.push(`${nm}: the welcome screen shows ${w0.chips} interests, not 6`);
  const wfit = await E(() => { const b = document.querySelector('.welc .welgo'); if (!b) return null; const r = b.getBoundingClientRect(); return {bottom: r.bottom, h: innerHeight, wide: document.querySelector('.welin').scrollWidth > document.querySelector('.welin').clientWidth + 1}; });
  if (wfit && wfit.wide) problems.push(`${nm}: the welcome screen scrolls sideways`);
  if (wfit && wfit.bottom > wfit.h) console.log(`NOTE ${nm}: Start sits ${Math.round(wfit.bottom - wfit.h)} px below the first screen (the welcome screen scrolls)`);
  await S('01-welcome');
  await timed('pick Markets & money', async () => { await tapEl('.welc [data-wint="money"]'); await wait(500); });
  if (!(await E(() => document.querySelector('.welc [data-wint="money"]').getAttribute('aria-pressed') === 'true'))) problems.push(`${nm}: tapping Markets & money did not pick it`);
  await timed('Start', async () => { await tapEl('.welc .welgo'); await wait(900); });
  const f = await E(() => { const kids = [...document.querySelectorAll('.feedin > *')]; const iFirst = kids.findIndex(e => e.matches('article.post')), iWow = kids.findIndex(e => e.matches('.wowc')), iOne = kids.findIndex(e => e.matches('.onec'));
    const first = kids[iFirst]; const vis = el => !!el && getComputedStyle(el).display !== 'none';
    return {gone: document.querySelector('.welc').hidden, nw: document.documentElement.classList.contains('nw'), firstId: first && first.dataset.id || '', wowFirst: iWow >= 0 && iWow < iFirst, oneAfter: iOne < 0 || iOne > iFirst,
      cy: !!document.querySelector('.cyhd'), drec: !!document.querySelector('.drec'), pg: !!document.querySelector('.lcard .nwpg'), mk: document.querySelectorAll('.feedin > article.post[data-id^="m:"]').length,
      extra: [...document.querySelectorAll('.feedin article.post .acts.mka')].some(a => vis(a.querySelector('.act.rd')) || vis(a.querySelector('.act.lv')) || vis(a.querySelector('.pmo'))),
      wan: [...document.querySelectorAll('.feedin article.post .wan')].some(vis), side: document.documentElement.scrollWidth > innerWidth + 1, kept: sessionStorage.getItem('dr_int_p'), saved: localStorage.getItem('dr_int')}; });
  if (!f.gone) problems.push(`${nm}: Start did not close the welcome screen`);
  if (!f.nw) problems.push(`${nm}: the new reader's look is not on`);
  if (!/^n:/.test(f.firstId)) problems.push(`${nm}: the first post is ${f.firstId || 'missing'}, not a news story`);
  if (!f.wowFirst) problems.push(`${nm}: the Wait, what? fact is not above the first post`);
  if (!f.oneAfter) problems.push(`${nm}: One thing sits above the first post for a new reader`);
  if (f.cy || f.drec) problems.push(`${nm}: Back for review or Daily recall shows on a new reader's first day`);
  if (!f.pg) problems.push(`${nm}: no reading line on the briefing row`);
  if (!f.mk) problems.push(`${nm}: Markets & money was picked but no markets post shows`);
  if (f.extra) problems.push(`${nm}: a card shows Mark read, Like or ⋯ to a new reader`);
  if (f.wan) problems.push(`${nm}: a card shows Wander chips to a new reader`);
  if (f.side) problems.push(`${nm}: the page scrolls sideways`);
  if (f.saved) problems.push(`${nm}: ?fresh=1 saved interests on the device`);
  await S('02-feed');
  /* a guess, then Challenge a friend */
  const gid = await E(() => { const b = [...document.querySelectorAll('.feedin .gfw:not(.gfdone)')].find(x => x.querySelector('[data-gf]')); return b ? b.dataset.gfid : null; });
  if (gid) { await timed('a guess', async () => { await tapEl(`.gfw[data-gfid="${gid}"] [data-gi="0"]`); await wait(700); });
    const ch = await E(id => !!document.querySelector(`.gfw[data-gfid="${CSS.escape(id)}"] .chb [data-chs]`), gid);
    if (!ch) problems.push(`${nm}: no Challenge a friend after a guess`); await S('03-guess'); }
  else console.log(`NOTE ${nm}: no Guess first card on For you to try`);
  /* Today in 3 */
  const t3 = await E(() => globalThis.DR_TODAY3 ? DR_TODAY3() : null);
  if (!t3) problems.push(`${nm}: Today in 3 drew no picture`);
  else { if (t3.size >= 300 * 1024) problems.push(`${nm}: Today in 3 is ${Math.round(t3.size / 1024)} KB, over 300 KB`); if (t3.width !== 1080 || t3.height !== 1920) problems.push(`${nm}: Today in 3 is ${t3.width}x${t3.height}, not 1080x1920`); }
  /* reading a post moves the reading line */
  const before = await E(() => +document.querySelector('.lcard .nwpg').getAttribute('aria-valuenow'));
  await E(() => { const a = document.querySelector('.feedin > article.post'); const p = a && a.dataset.id; if (p && globalThis.DR_MARKREAD) DR_MARKREAD(p); });
  await wait(300);
  const after = await E(() => +document.querySelector('.lcard .nwpg').getAttribute('aria-valuenow'));
  if (!(after > before)) problems.push(`${nm}: reading a post did not move the reading line (${before} to ${after})`);
  /* the end card: how many read and Share today in 3 */
  await E(() => { const c = document.querySelector('.cup'); if (c) c.scrollIntoView({block: 'center'}); }); await wait(1200);
  const end = await E(() => ({cup: !!document.querySelector('.feedin .cup'), n: !!document.querySelector('.feedin .cup .eodn'), t3: !!document.querySelector('.feedin .cup [data-t3]')}));
  if (end.cup && (!end.n || !end.t3)) problems.push(`${nm}: the end card lacks how many were read or Share today in 3`);
  await S('04-end');
  /* a challenge link puts its card first, under the friend's line */
  if (gid) { const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push('challenge pageerror: ' + e.message));
    await p2.goto(BASE + '?fresh=1&c=' + encodeURIComponent(gid) + '&a=1', {waitUntil: 'networkidle'}); await p2.waitForSelector('article.post'); await p2.waitForTimeout(1200);
    const c = await p2.evaluate(id => { const kids = [...document.querySelectorAll('.feedin > *')]; const i = kids.findIndex(e => e.matches('article.post')); return {hd: !!document.querySelector('.chhd'), first: kids[i] && kids[i].dataset.id, welc: !document.querySelector('.welc').hidden, url: location.search}; }, gid);
    if (!c.hd || c.first !== gid) problems.push(`${nm}: a challenge link did not put its card first under the friend's line`);
    if (c.welc) problems.push(`${nm}: a challenge link showed the welcome screen first`);
    if (/c=/.test(c.url)) problems.push(`${nm}: the challenge stayed in the address`);
    await p2.screenshot({path: path.join(OUT, `${name}-new-05-challenge.jpg`), type: 'jpeg', quality: 62, scale: 'css'}); await p2.close(); }
  for (const e of errs) problems.push(`${nm}: ${e}`);
  await ctx.close();
}
await browser.close(); server.close();
let miss = 0;
for (const r of results) { const bad = r.p95 > 34 || r.slow > 0.15; if (bad) miss++;
  console.log(`${bad ? 'SLOW' : 'OK  '} ${r.size} (CPU ${r.cpu}x slower) ${r.what}: ${r.frames} frames, median ${r.p50.toFixed(1)} ms, 95% under ${r.p95.toFixed(1)} ms, worst ${r.max.toFixed(0)} ms, ${(r.slow * 100).toFixed(0)}% over 20 ms, longest task ${Math.round(r.longest)} ms`); }
for (const p of problems) console.log('PROBLEM ' + p);
fs.writeFileSync(path.join(OUT, 'report.txt'), results.map(r => JSON.stringify(r)).join('\n') + '\n' + problems.join('\n'));
process.exit(problems.length || miss ? 1 : 0);
