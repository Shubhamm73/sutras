#!/usr/bin/env node
/* Theme shots: every main screen of the app in light mode and in pure black, at phone 390x844, tablet landscape
   1024x768 and laptop 1280x800, in real headless Chrome, plus the switch itself. It changes nothing; it saves
   screenshots (theme-<mode>-<size>-<screen>.jpg) and lists console errors and any text drawn in nearly the same
   colour as what is behind it (unreadable in that theme).
   Usage:  node scripts/theme_shots.mjs [--out DIR]
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH)
   Exit:   0 clean, 1 errors or unreadable text */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : path.join(ROOT, 'theme-shots'));
fs.mkdirSync(OUT, {recursive: true});
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.mp3': 'audio/mpeg'};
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
const wait = ms => new Promise(r => setTimeout(r, ms));
const problems = [];
/* text whose colour is too close to the colour behind it (contrast under 2.2 : 1), looked for on screen */
const lowContrast = () => {
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).map(parseFloat); return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1}; };
  const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = el => { let base = {r: 0, g: 0, b: 0}, layers = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= .99) { base = c; layers.pop(); break; } } if (getComputedStyle(e).backgroundImage !== 'none' && e !== el) return null; }
    if (!layers.length && base.r === 0 && base.g === 0 && base.b === 0) base = rgb(getComputedStyle(document.body).backgroundColor) || base;
    for (const c of layers.reverse()) base = {r: base.r * (1 - c.a) + c.r * c.a, g: base.g * (1 - c.a) + c.g * c.a, b: base.b * (1 - c.a) + c.b * c.a}; return base; };
  const out = [], seen = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const t = n.textContent.trim(); if (t.length < 2) continue; const el = n.parentElement; if (!el || el.closest('svg,[hidden],[aria-hidden="true"]')) continue;
    const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue; const fg = rgb(cs.color); if (!fg || fg.a < .3) continue; const bg = bgOf(el); if (!bg) continue;
    const a = L(fg), b = L(bg), cr = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (cr < 2.2) { const k = el.className + '|' + t.slice(0, 24); if (!seen.has(k)) { seen.add(k); out.push(`${t.slice(0, 40)} (${typeof el.className === 'string' ? el.className.split(' ')[0] : el.tagName}, contrast ${cr.toFixed(1)})`); } } }
  return out.slice(0, 12);
};
/* R12: in light mode, pictures, open story page, and story mode must be light (lum > 0.5) with SVG text contrast >= 4.5 */
const lightSurfacesCheck = () => {
  const rgb = s => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[\s,/]+/).map(parseFloat); return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1}; };
  const L = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const blend = (fg, bg) => ({r: bg.r * (1 - fg.a) + fg.r * fg.a, g: bg.g * (1 - fg.a) + fg.g * fg.a, b: bg.b * (1 - fg.a) + fg.b * fg.a, a: 1});
  const bgOf = el => { let base = {r: 255, g: 255, b: 255, a: 1}, layers = []; for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a >= .99) { base = c; layers.pop(); break; } } } for (const c of layers.reverse()) base = blend(c, base); return base; };
  const bad = [], seen = new Set();
  for (const sel of ['figure.md', '.dp.open', '.cine:not([hidden])']) {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const bg = bgOf(el); const l = L(bg);
      if (l <= 0.5) { const k = sel + '|' + el.className; if (!seen.has(k)) { seen.add(k); bad.push(`dark surface ${sel} (lum ${l.toFixed(2)})`); } }
    }
  }
  for (const fig of document.querySelectorAll('figure.md svg, .viz svg')) {
    const r = fig.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
    const host = fig.closest('figure.md, .viz'); if (!host || getComputedStyle(host).visibility === 'hidden') continue;
    const bg = bgOf(host);
    for (const tx of fig.querySelectorAll('text, tspan')) {
      const txt = [...tx.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
      if (txt.length < 2) continue;
      const tr = tx.getBoundingClientRect(); if (!tr.width || !tr.height || tr.bottom < 0 || tr.top > innerHeight) continue;
      const cs = getComputedStyle(tx); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const op = (+cs.opacity || 1) * (+cs.fillOpacity || 1);
      const fg0 = rgb(cs.fill); if (!fg0) continue;
      const fg = blend({...fg0, a: Math.min(1, fg0.a * op)}, bg);
      const a = L(fg), b = L(bg), cr = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      if (cr < 4.5) { const k = txt.slice(0, 20); if (!seen.has(k)) { seen.add(k); bad.push(`svg text "${k}" contrast ${cr.toFixed(2)} < 4.5`); } }
    }
  }
  return bad.slice(0, 10);
};
for (const mode of ['light', 'dark']) for (const [W, H, name, touch] of [[390, 844, 'phone', true], [1024, 768, 'tablet-landscape', true], [1280, 800, 'laptop', false]]) {
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: touch, isMobile: touch && W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  /* the same order of posts on every run: For you shuffles per app session (dr_shuf), so a fixed seed keeps runs comparable */
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']));localStorage.setItem('dr_set',JSON.stringify({lt:${mode === 'light'}}))}catch(e){}})()`);
  /* the sample lessons in the 17 Dec format (scripts/fixtures/deep-lessons.json) are added to the newest day as served
     here, so the new Economics, Finance and Wisdom tabs and the new parts of a lesson are shot too; nothing is written */
  const FIX = path.join(ROOT, 'scripts/fixtures/deep-lessons.json');
  if (fs.existsSync(FIX)) await ctx.route(new RegExp(`/data/(latest|day-${NEWEST})\\.json`), async r => {
    const d = JSON.parse(fs.readFileSync(path.join(ROOT, `data/day-${NEWEST}.json`), 'utf8'));
    d.lessons = [...(d.lessons || []), ...JSON.parse(fs.readFileSync(FIX, 'utf8')).lessons];
    await r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify(d)}); });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/brief-|audio|404/.test(m.text())) errs.push(m.text()); });
  await page.goto(BASE, {waitUntil: 'networkidle'}); await page.waitForSelector('article.post'); await wait(1800);
  const E = (f, a) => page.evaluate(f, a);
  const tag = `${mode}-${name}`;
  const shot = async k => { await wait(500); await page.screenshot({path: path.join(OUT, `theme-${tag}-${k}.jpg`), type: 'jpeg', quality: 60, scale: 'css'});
    if (mode === 'light') { const bad = await E(lowContrast); for (const b of bad) problems.push(`${tag} ${k}: hard to read: ${b}`); const sbad = await E(lightSurfacesCheck); for (const b of sbad) problems.push(`${tag} ${k}: ${b}`); } };
  const go = async f => { await E(f => { const b = [...document.querySelectorAll(`[data-f="${f}"]`)].find(b => b.offsetParent); if (b) b.click(); else if (typeof setF === 'function') setF(f); }, f); await wait(900); await E(() => scrollTo(0, 0)); };
  try {
    await shot('01-feed');
    await E(() => scrollTo(0, innerHeight * 1.6)); await shot('02-feed-down');
    await E(() => scrollTo(0, innerHeight * 4)); await shot('03-feed-further');
    await E(() => scrollTo(0, 0)); await wait(300);
    await E(() => { const c = [...document.querySelectorAll('article.post .ph1')].find(x => x.getBoundingClientRect().top > 60); c && c.click(); }); await wait(1200); await shot('04-story');
    await E(() => { const d = document.querySelector('.dp .dbody') || document.querySelector('.dp'); d.scrollTop = d.scrollHeight * .45; }); await shot('05-story-middle');
    await E(() => { const d = document.querySelector('.dp .dbody') || document.querySelector('.dp'); d.scrollTop = d.scrollHeight; }); await shot('06-story-end');
    await E(() => { const q = document.querySelector('.dp .act.qz'); q && q.click(); }); await wait(700); await shot('07-quiz-or-story');
    await page.keyboard.press('Escape'); await wait(500); await page.keyboard.press('Escape'); await wait(700);
    await go('markets'); await shot('08-markets');
    await go('lessons'); await shot('10-lessons');
    for (const [n, k] of [[1, '11a-economics'], [2, '11b-finance'], [3, '11c-wisdom'], [4, '11d-shastras-vedas']]) {
      await E(n => { const b = document.querySelector(`.htabs [data-lt="${n}"]`); b && b.click(); }, n); await wait(800); await shot(k); }
    /* the Wisdom card's own page: the credit, what it strengthens, and the new parts */
    await E(() => { const b = document.querySelector('.htabs [data-lt="3"]'); b && b.click(); }); await wait(700);
    await E(() => { const c = document.querySelector('article.post .ph1'); c && c.click(); }); await wait(1200); await shot('11e-wisdom-story');
    await E(() => { const d = document.querySelector('.dp .dbody') || document.querySelector('.dp'); d.scrollTop = d.scrollHeight * .5; }); await shot('11f-wisdom-story-middle');
    await page.keyboard.press('Escape'); await wait(700);
    await E(() => { const b = document.querySelector('.htabs [data-lt="1"]'); b && b.click(); }); await wait(700);
    await E(() => { const c = [...document.querySelectorAll('article.post')].find(e => /The economy/.test(e.textContent)); c && c.querySelector('.ph1').click(); }); await wait(1200);
    await E(() => { const d = document.querySelector('.dp .dbody') || document.querySelector('.dp'); d.scrollTop = d.scrollHeight * .55; }); await shot('11g-economy-lesson-middle');
    await page.keyboard.press('Escape'); await wait(700);
    await E(() => { const b = document.querySelector('.htabs [data-lt="0"]'); b && b.click(); }); await wait(600);
    await go('poems'); await shot('12-poems');
    await go('you'); await shot('13-you');
    await E(() => { const b = document.querySelector('[data-yt="set"]'); b && b.click(); }); await wait(500); await shot('13b-you-settings');
    await go('archive'); await shot('14-archive');
    await go('all');
    await E(w => { const b = w >= 1000 ? document.querySelector('.srch input') : document.querySelector('.hb.sxo'); if (b) (b.focus(), b.click()); }, W); await wait(700);
    await page.keyboard.type('crude oil', {delay: 40}); await page.keyboard.press('Enter'); await wait(1000); await shot('15-search');
    await page.keyboard.press('Escape'); await wait(500); await E(() => { const c = document.querySelector('.sxc,.sxbk'); if (document.querySelector('.sx.in') && c) c.click(); }); await wait(500);
    if (mode === 'dark' && name === 'phone') { /* the switch itself: pure black to light, in one cross-fade */
      await go('you'); await E(() => { const t = document.querySelector('[data-yt="set"]'); t && t.click(); }); await wait(400); await E(() => { const b = document.querySelector('[data-set="lt"]'); b && b.scrollIntoView({block: 'center'}); }); await wait(300);
      await E(() => document.querySelector('[data-set="lt"]').click()); await wait(120); await shot('16-switching');
      await wait(700); await shot('17-switched-to-light');
      const on = await E(() => document.documentElement.classList.contains('lt') && JSON.parse(localStorage.getItem('dr_set')).lt === true);
      if (!on) problems.push('the light mode switch did not turn light mode on and keep it');
      await E(() => document.querySelector('[data-set="lt"]').click()); await wait(900);
      if (await E(() => document.documentElement.classList.contains('lt'))) problems.push('the light mode switch did not turn back to pure black');
    }
  } catch (e) { problems.push(`${tag}: ${e.message}`); }
  for (const e of errs) problems.push(`${tag}: ${e}`);
  await ctx.close();
}
await browser.close(); server.close();
fs.writeFileSync(path.join(OUT, 'report.txt'), problems.length ? problems.join('\n') + '\n' : 'OK: both themes render with no errors and no hard-to-read text\n');
console.log(problems.length ? problems.join('\n') : 'OK: both themes render with no errors and no hard-to-read text');
process.exit(problems.length ? 1 : 0);
