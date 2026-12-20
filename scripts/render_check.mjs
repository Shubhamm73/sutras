#!/usr/bin/env node
/* Render check: opens the real app in headless Chrome and looks at every card of every day.
   Sizes: phone 390x844 and laptop 1440x900.
   For each card (in the feed, and its full story) it reports:
     - console errors and page errors
     - cut-off text: text cut with an ellipsis or clipped by its box, and picture labels that run outside the picture
     - blank pictures: a picture or chart that draws (almost) nothing
     - broken text: a bold number or word inside a sentence that is drawn as its own block (on its own line)
     - overlaps in a picture: two labels on top of each other, or two badges/markers on top of each other
     - cut shapes: a badge, marker or label box drawn over a picture that runs past the picture's edge
     - things over the tab bar: in a full story, anything that shows on top of the sticky tab bar while you scroll
     - a page wider than the screen
   and saves a screenshot of every card under the output folder.

   Usage:  node scripts/render_check.mjs [--day YYYY-MM-DD ...] [--out DIR] [--feed-only] [--size WxH ...]
   Needs:  npm i --no-save playwright-core pngjs  and Google Chrome (or set CHROME_PATH)
   Exit:   0 all clean, 1 problems found, 2 could not run */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k) => { const out = []; args.forEach((a, i) => { if (a === k && args[i + 1]) out.push(args[i + 1]); }); return out; };
const OUT = path.resolve(opt('--out')[0] || path.join(ROOT, 'render-check'));
const FEED_ONLY = args.includes('--feed-only');
const SIZES = (opt('--size').length ? opt('--size') : ['390x844', '1440x900']).map(s => s.split('x').map(Number));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/index.json'), 'utf8'));
const allDays = [...new Set([...(index.days || []).map(d => d.date || d),
  ...fs.readdirSync(path.join(ROOT, 'data')).map(f => (f.match(/^day-(\d{4}-\d{2}-\d{2})\.json$/) || [])[1]).filter(Boolean)])].sort();
const DAYS = opt('--day').length ? opt('--day') : allDays;
const NEWEST = allDays[allDays.length - 1];

let chromium, PNG;
try { ({chromium} = await import('playwright-core')); ({PNG} = await import('pngjs')); }
catch (e) { console.error('ERROR render_check needs playwright-core and pngjs: npm i --no-save playwright-core pngjs'); process.exit(2); }

/* a tiny static server for the repo */
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.css': 'text/css'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'});
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
let browser;
try { browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'}); }
catch (e) { console.error('ERROR could not start Chrome: ' + String(e.message || e).split('\n')[0]); server.close(); process.exit(2); }

const problems = [], shots = [];
const slug = s => String(s || '').normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40).toLowerCase() || 'card';

/* how much a picture shows: share of pixels that differ from its most common colour */
function inkOf(buf) {
  const png = PNG.sync.read(buf), d = png.data, n = png.width * png.height, count = new Map();
  for (let i = 0; i < d.length; i += 16) { const k = (d[i] >> 3) << 10 | (d[i + 1] >> 3) << 5 | (d[i + 2] >> 3); count.set(k, (count.get(k) || 0) + 1); }
  const top = Math.max(...count.values()), sampled = Math.ceil(n / 4);
  return {ink: 1 - top / sampled, colours: count.size};
}

/* runs inside the page: every check that needs layout */
const inspect = (root) => {
  const out = [];
  const label = (el) => (el.closest('.dsec')?.querySelector('h4')?.textContent || '').trim();
  const txt = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  for (const el of root.querySelectorAll('*')) {
    if (el instanceof SVGElement || !vis(el) || !el.textContent.trim()) continue;
    const cs = getComputedStyle(el);
    const clipsX = cs.overflowX !== 'visible' || cs.textOverflow === 'ellipsis';
    if (clipsX && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && (cs.whiteSpace.startsWith('nowrap') || cs.textOverflow === 'ellipsis') && !/auto|scroll/.test(cs.overflowX))
      out.push({type: 'cut-text', where: label(el), text: txt(el), detail: `${el.scrollWidth}px of text in ${el.clientWidth}px`});
    else if ((cs.webkitLineClamp && cs.webkitLineClamp !== 'none' || cs.overflowY === 'hidden') && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0 && !/auto|scroll/.test(cs.overflowY) && el.children.length === 0)
      out.push({type: 'cut-text', where: label(el), text: txt(el), detail: `${el.scrollHeight}px tall in ${el.clientHeight}px`});
  }
  for (const svg of root.querySelectorAll('svg')) {
    if (!vis(svg) || svg.closest('button') || svg.getBoundingClientRect().width < 60) continue;
    const box = svg.getBoundingClientRect();
    for (const t of svg.querySelectorAll('text')) {
      if (!t.textContent.trim()) continue;
      const cs = getComputedStyle(t);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const r = t.getBoundingClientRect();
      if (r.width === 0) continue;
      const over = Math.max(box.left - r.left, r.right - box.right, box.top - r.top, r.bottom - box.bottom);
      if (over > 3) out.push({type: 'cut-text', where: label(svg) || 'picture', text: t.textContent.trim().slice(0, 60), detail: `runs ${Math.round(over)}px outside the picture`});
    }
  }
  /* inline words drawn as a block: <b>, <span> and the like inside running text */
  for (const el of root.querySelectorAll('b, strong, em, i, span, a, mark, small')) {
    if (el.closest('svg, h1, h2, h3, h4, h5, h6, button') || el.classList.contains('wh') || !vis(el)) continue;
    const d = getComputedStyle(el).display;
    if (!/^(block|flex|grid|list-item|table)$/.test(d)) continue;
    const sib = [el.previousSibling, el.nextSibling].some(n => n && n.nodeType === 3 && n.textContent.trim());
    if (sib) out.push({type: 'broken-text', where: label(el), text: txt(el), detail: `is drawn as its own block (${d}) inside a sentence`});
  }
  /* inside each picture: labels on top of labels, markers on top of markers, markers cut by the edge */
  const area = (a) => Math.max(0, a.right - a.left) * Math.max(0, a.bottom - a.top);
  const inter = (a, b) => ({left: Math.max(a.left, b.left), right: Math.min(a.right, b.right), top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom)});
  for (const svg of root.querySelectorAll('svg')) {
    if (!vis(svg) || svg.closest('button') || svg.getBoundingClientRect().width < 60) continue;
    const box = svg.getBoundingClientRect();
    const T = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden' && +getComputedStyle(t).opacity !== 0 && !t.closest('[aria-hidden="true"].bgtx'))
      .map(t => ({t, r: t.getBoundingClientRect()})).filter(o => o.r.width > 0);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const a = T[i], b = T[j];
      if (a.t.parentNode === b.t.parentNode && a.t.parentNode.tagName === 'text') continue;
      const ov = area(inter(a.r, b.r)), sm = Math.min(area(a.r), area(b.r));
      if (sm > 0 && ov / sm > 0.25) out.push({type: 'overlap', where: label(svg) || 'picture', text: `${a.t.textContent.trim().slice(0, 28)} / ${b.t.textContent.trim().slice(0, 28)}`, detail: 'two labels sit on top of each other'});
    }
    const P = [...svg.querySelectorAll('g.pop')].filter(g => !g.parentNode.closest('g.pop')).map(g => ({g, r: g.getBoundingClientRect()})).filter(o => o.r.width > 0);
    for (let i = 0; i < P.length; i++) {
      const a = P[i], over = Math.max(box.left - a.r.left, a.r.right - box.right, box.top - a.r.top, a.r.bottom - box.bottom);
      if (over > 3) out.push({type: 'cut-shape', where: label(svg) || 'picture', text: txt(a.g) || 'marker', detail: `runs ${Math.round(over)}px past the picture's edge`});
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], ov = area(inter(a.r, b.r)), sm = Math.min(area(a.r), area(b.r));
        if (sm > 0 && ov / sm > 0.3) out.push({type: 'overlap', where: label(svg) || 'picture', text: `${txt(a.g).slice(0, 28) || 'marker'} / ${txt(b.g).slice(0, 28) || 'marker'}`, detail: 'two markers sit on top of each other'});
      }
    }
  }
  const pics = [...root.querySelectorAll('.mdh, figure.md, .dsec figure, .dsec .ch, .dsec svg.chart')].filter(vis);
  return {out, pics: pics.length};
};

const tagPics = (root) => {
  const pics = [...root.querySelectorAll('.mdh, .dsec figure')].filter(el => { const r = el.getBoundingClientRect(); return r.width > 60 && r.height > 30; });
  pics.forEach((el, i) => el.setAttribute('data-rc', String(i)));
  return pics.map((el, i) => ({i, where: (el.closest('.dsec')?.querySelector('h4')?.textContent || 'feed picture').trim(), shapes: el.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line,text,use,image').length}));
};

for (const [W, H] of SIZES) {
  const size = `${W}x${H}`;
  const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block', timezoneId: 'Asia/Kolkata', locale: 'en-GB'});
  /* the app thinks it is 8 AM on the newest day, so it opens there and nothing reads as stale */
  await ctx.addInitScript(`(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();
    class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D})()`);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() !== 'error') return; /* the day's spoken briefing is made a few minutes after the day is published; until then the app finds none */ if (/Failed to load resource/.test(m.text()) && /\/data\/audio\/brief-\d{4}-\d\d-\d\d\.json/.test((m.location() || {}).url || '')) return; errs.push(m.text().slice(0, 200)); });
  page.on('pageerror', e => errs.push(String(e.message || e).slice(0, 200)));
  await page.goto(BASE, {waitUntil: 'networkidle'});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('article.post', {timeout: 15000});
  if (errs.length) { errs.splice(0).forEach(e => problems.push({size, day: 'start', card: '', type: 'console-error', detail: e})); }
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 1) problems.push({size, day: 'start', card: '', type: 'too-wide', detail: `page is ${wide}px wider than the screen`});
  if (!(await page.locator('button[data-f="archive"]:visible').count())) { await page.locator('button[data-f="explore"]:visible').first().click(); await page.waitForTimeout(600); }
  await page.locator('button[data-f="archive"]:visible').first().click();
  await page.waitForSelector('.arch button[data-lib]', {timeout: 15000}).catch(() => {});
  const libs = await page.$$eval('button[data-lib]', b => b.map(x => x.dataset.lib));
  console.log(`${size}: archive shows ${libs.join(', ') || 'nothing'}`);

  for (const day of DAYS) {
    const chip = await page.$(`button[data-lib="${day}"]`);
    if (!chip) { problems.push({size, day, card: '', type: 'missing-day', detail: `no archive button for this day (title: ${await page.title()})`}); continue; }
    await chip.click();
    await page.waitForTimeout(600);
    await page.waitForFunction(d => document.querySelector(`button[data-lib="${d}"]`)?.classList.contains('on') && document.querySelectorAll('article.post').length > 0, day, {timeout: 15000}).catch(() => {});
    const ids = await page.$$eval('article.post', a => a.map(x => x.dataset.id));
    if (!ids.length) { problems.push({size, day, card: '', type: 'empty-day', detail: 'the archive shows no cards for this day'}); continue; }
    const dir = path.join(OUT, size, day); fs.mkdirSync(dir, {recursive: true});
    let n = 0;
    for (const id of ids) {
      n++;
      const sel = `article.post[data-id="${CSS_escape(id)}"]`;
      const card = await page.$(sel);
      if (!card) continue;
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      const name = await card.evaluate(a => (a.querySelector('.ph1 .tg')?.textContent || a.querySelector('.pt')?.textContent || a.dataset.id).trim());
      const tag = `${String(n).padStart(2, '0')}-${slug(name)}`;
      const at = (type, detail, where = '') => problems.push({size, day, card: name, type, detail: where ? `${where}: ${detail}` : detail});
      /* feed card */
      const res = await card.evaluate(inspect);
      res.out.forEach(p => at(p.type, `"${p.text}" ${p.detail}`, p.where));
      const pics = await card.evaluate(tagPics);
      for (const p of pics) {
        const el = await card.$(`[data-rc="${p.i}"]`); if (!el) continue;
        const ink = inkOf(await el.screenshot());
        if (p.shapes < 4 || ink.ink < 0.02 || ink.colours < 4) at('blank-picture', `draws almost nothing (${p.shapes} shapes, ${Math.round(ink.ink * 100)}% ink)`, p.where);
      }
      const shot = path.join(dir, `${tag}.png`);
      await card.screenshot({path: shot}); shots.push(shot);
      /* full story */
      if (!FEED_ONLY) {
        const btn = (await card.$('.act.dd')) || (await card.$('.av'));
        if (btn) {
          await btn.click(); const opened = Date.now();
          await page.waitForSelector('.dp.open', {timeout: 5000}).catch(() => {});
          /* the story finishes a few parts a moment after it opens (Wander on, the underlined ideas): look at it once they are in */
          await page.waitForFunction(() => !document.querySelector('.dp.open .wono'), null, {timeout: 3000}).catch(() => {});
          await page.waitForTimeout(Math.max(0, 750 - (Date.now() - opened)));
          const secs = await page.$$('.dp.open .dsec');
          for (const s of secs) {
            await s.scrollIntoViewIfNeeded(); await page.waitForTimeout(120);
            /* slide the section half under the tab bar, then compare a picture of the bar with the section shown and hidden:
               any difference means something from the section shows on top of (or through) the bar */
            const hit = [];
            for (const off of [0.25, 0.5, 0.75]) {
              const clip = await s.evaluate((sec, off) => {
                const bar = document.querySelector('.dp.open .prog');
                const sc = [...document.querySelectorAll('.dp.open *')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY));
                if (!bar || !sc) return null;
                const r = sec.getBoundingClientRect(), b = bar.getBoundingClientRect();
                sc.scrollTop += r.top - b.bottom + Math.min(r.height * off, 400);
                const b2 = bar.getBoundingClientRect();
                /* whole pixels only, inside the bar: a picture taken from half a pixel blends that pixel with what lies beside the bar */
                const x0 = Math.ceil(Math.max(0, b2.left)), y0 = Math.ceil(Math.max(0, b2.top)), x1 = Math.floor(Math.min(innerWidth, b2.right)), y1 = Math.floor(b2.bottom);
                return y1 - y0 < 4 ? null : {x: x0, y: y0, width: x1 - x0, height: y1 - y0};
              }, off);
              if (!clip) continue;
              await page.waitForTimeout(60);
              /* the bar's own section chips slide and fade to the section in view; wait until the bar is still,
                 so the two pictures differ only by the section itself */
              await page.evaluate(() => new Promise(done => {
                const bar = document.querySelector('.dp.open .prog'), t0 = performance.now();
                let last = -1, calm = 0;
                const tick = () => {
                  const busy = bar && bar.getAnimations({subtree: true}).some(a => a.playState === 'running');
                  const x = bar ? bar.scrollLeft : 0;
                  calm = !busy && x === last ? calm + 1 : 0; last = x;
                  if (calm >= 3 || performance.now() - t0 > 1500) done(); else requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
              }));
              const barNow = () => page.evaluate(() => { const b = document.querySelector('.dp.open .prog'), r = b && b.getBoundingClientRect();
                return b ? `${b.children.length} chips, scrolled ${b.scrollLeft}, ${r.left.toFixed(2)} to ${r.right.toFixed(2)}, ${document.querySelectorAll('.dp.open .dsec').length} sections, page at ${(document.querySelector('.dp.open .dbody') || {}).scrollTop}` : ''; });
              const before = await barNow();
              const a1 = PNG.sync.read(await page.screenshot({clip}));
              await s.evaluate(sec => sec.style.visibility = 'hidden');
              const a2 = PNG.sync.read(await page.screenshot({clip}));
              await s.evaluate(sec => sec.style.visibility = '');
              await page.waitForTimeout(60);
              /* the section shown again, after a repaint: a pixel counts only if it differs from the hidden picture both
                 before and after (a section that really reaches the bar does so every time; Chrome can redraw the bar's
                 last pixel column at the gutter a shade lighter on any repaint, with nothing over it) */
              const a3 = PNG.sync.read(await page.screenshot({clip}));
              const after = await barNow();
              const dif = (p, q, k) => Math.abs(p.data[k] - q.data[k]) + Math.abs(p.data[k + 1] - q.data[k + 1]) + Math.abs(p.data[k + 2] - q.data[k + 2]) > 24;
              let diff = 0, flick = 0, bx = [1e9, 1e9, -1, -1];
              for (let k = 0; k < a1.data.length; k += 4) if (dif(a1, a2, k)) {
                if (!dif(a3, a2, k)) { flick++; continue; }
                diff++; const i = k / 4, x = i % a1.width, y = Math.floor(i / a1.width); bx = [Math.min(bx[0], x), Math.min(bx[1], y), Math.max(bx[2], x), Math.max(bx[3], y)]; }
              if (flick) console.log(`render: ${size} ${day} ${name}: ${flick} bar pixels changed with a repaint alone, not counted`);
              if (diff > 12) {
                /* say where: the box of changed pixels (CSS px from the bar's top left) and what the page has at its middle */
                const sc = a1.width / clip.width, mx = clip.x + (bx[0] + bx[2]) / 2 / sc, my = clip.y + (bx[1] + bx[3]) / 2 / sc;
                const at = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).slice(0, 5).map(e => e.tagName.toLowerCase() + (e.className && typeof e.className == 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '')).join(' > '), [mx, my]);
                const tagd = `over-bar-${String(n).padStart(2, '0')}-${off}`;
                for (const [nm, a] of [['a', a1], ['b', a2]]) fs.writeFileSync(path.join(dir, `${tagd}-${nm}.png`), PNG.sync.write(a));
                hit.push(`${diff} pixels of the section (at ${Math.round(bx[0] / sc)},${Math.round(bx[1] / sc)} to ${Math.round(bx[2] / sc)},${Math.round(bx[3] / sc)} in the bar, under: ${at}; offset ${off}; bar ${before}${after !== before ? '; then ' + after : ''})`); }
            }
            const h4 = await s.evaluate(e => (e.querySelector('h4')?.textContent || '').trim());
            if (hit.length) at('over-tab-bar', `${hit[0]} show on top of or through the tab bar`, `story, ${h4}`);
          }
          const dp = await page.$('.dp.open');
          if (dp) {
            const r2 = await dp.evaluate(inspect);
            r2.out.forEach(p => at(p.type, `"${p.text}" ${p.detail}`, `story, ${p.where || 'top'}`));
            const pics2 = await dp.evaluate(tagPics);
            for (const p of pics2) {
              const el = await dp.$(`[data-rc="${p.i}"]`); if (!el) continue;
              await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(80);
              const ink = inkOf(await el.screenshot());
              if (p.shapes < 4 || ink.ink < 0.02 || ink.colours < 4) at('blank-picture', `draws almost nothing (${p.shapes} shapes, ${Math.round(ink.ink * 100)}% ink)`, `story, ${p.where}`);
            }
            await dp.evaluate(d => d.scrollTop = 0);
            const s2 = path.join(dir, `${tag}-story.png`);
            await page.screenshot({path: s2}); shots.push(s2);
          }
          await page.keyboard.press('Escape');
          await page.waitForFunction(() => !document.querySelector('.dp.open'), null, {timeout: 5000}).catch(() => {});
        }
      }
      if (errs.length) errs.splice(0).forEach(e => at('console-error', e));
    }
    const w2 = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (w2 > 1) problems.push({size, day, card: '', type: 'too-wide', detail: `page is ${w2}px wider than the screen`});
    console.log(`${size} ${day}: ${ids.length} cards`);
  }
  /* tapping a picture opens it full screen; closing it (cross, Back or Escape) must close only the picture
     and leave the feed or the open story exactly where it was */
  {
    const at = (where, detail) => problems.push({size, day: 'picture viewer', card: '', type: 'viewer', detail: `${where}: ${detail}`});
    const pos = () => page.evaluate(() => { const b = document.querySelector('.dp.open .dbody'); return b ? Math.round(b.scrollTop) : Math.round((document.scrollingElement || document.documentElement).scrollTop); });
    const ways = {cross: async () => page.click('.lbx.open .lbc'), back: async () => page.goBack().catch(() => {}), escape: async () => page.keyboard.press('Escape')};
    const tryClose = async (where, fig) => {
      for (const [how, close] of Object.entries(ways)) {
        /* a card coming near redraws its picture (the figure is swapped for a fresh one), so try the scroll again */
        for (let k = 0; k < 4; k++) { try { await fig.scrollIntoViewIfNeeded({timeout: 3000}); break; } catch (e) { await page.waitForTimeout(400); } }
        await page.waitForTimeout(400);
        const story0 = !!(await page.$('.dp.open'));
        await fig.click({position: {x: 12, y: 12}});
        const opened = await page.waitForSelector('.lbx.open', {timeout: 3000}).then(() => true).catch(() => false);
        if (!opened) { at(where, 'tapping a picture did not open it full screen'); return; }
        /* the place to keep is where the page sat while the picture was open (the tap itself may nudge a card into view) */
        await page.waitForTimeout(350); const y0 = await pos(); await close(); await page.waitForTimeout(700);
        const still = await page.$('.lbx.open'), story1 = !!(await page.$('.dp.open')), y1 = await pos();
        if (still) { at(where, `the ${how} did not close the picture`); await page.keyboard.press('Escape'); await page.waitForTimeout(400); continue; }
        if (story0 && !story1) { at(where, `closing the picture with the ${how} also closed the story`); return; }
        if (Math.abs(y1 - y0) > 2) at(where, `after closing the picture with the ${how} the page moved from ${y0} to ${y1} px`);
      }
    };
    await page.evaluate(() => (document.scrollingElement || document.documentElement).scrollTop = 0);
    /* locators, not element handles: a card far off screen has its picture rebuilt when it comes back near */
    const nF = await page.locator('article.post figure.md').count();
    /* on For you a tap on a card's picture opens its story (20 Dec night: no extra step before reading); the full-screen
       viewer is the story page's, checked below */
    if (!nF) at('feed', 'no picture found to tap');
    else { const fg = page.locator('article.post figure.md').nth(Math.min(2, nF - 1));
      for (let k = 0; k < 4; k++) { try { await fg.scrollIntoViewIfNeeded({timeout: 3000}); break; } catch (e) { await page.waitForTimeout(400); } }
      await fg.click({position: {x: 12, y: 12}}); const st = await page.waitForSelector('.dp.open', {timeout: 3000}).then(() => true).catch(() => false);
      if (!st) at('feed', 'tapping a card\'s picture did not open its story'); if (await page.$('.lbx.open')) at('feed', 'tapping a card\'s picture opened the picture viewer, not the story');
      await page.keyboard.press('Escape'); await page.waitForTimeout(500); }
    const hosts = await page.$$('article.post .act.dd, article.post.mkc .av');
    const dd = hosts[Math.min(1, hosts.length - 1)];
    if (dd) {
      await dd.scrollIntoViewIfNeeded(); await dd.click(); await page.waitForSelector('.dp.open', {timeout: 5000}).catch(() => {});
      await page.waitForTimeout(500);
      const nS = await page.locator('.dp.open figure.md').count();
      if (!nS) at('story', 'no picture found to tap'); else await tryClose('story', page.locator('.dp.open figure.md').nth(Math.min(1, nS - 1)));
      await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    }
    console.log(`${size}: picture viewer checked in the feed and in a story`);
  }
  await ctx.close();
}
await browser.close(); server.close();

function CSS_escape(s) { return String(s).replace(/["\\]/g, '\\$&'); }

fs.mkdirSync(OUT, {recursive: true});
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({days: DAYS, sizes: SIZES.map(s => s.join('x')), screenshots: shots.length, problems}, null, 1));
console.log(`screenshots: ${shots.length} in ${path.relative(process.cwd(), OUT) || OUT}`);
if (!problems.length) { console.log('PASS no console errors, cut-off or broken text, overlaps, cut shapes, things over the tab bar or blank pictures; closing a full-screen picture keeps your place'); process.exit(0); }
const by = {}; problems.forEach(p => { by[p.type] = (by[p.type] || 0) + 1; });
console.log('FAIL ' + Object.entries(by).map(([k, v]) => `${v} ${k}`).join(', '));
for (const p of problems.slice(0, 200)) console.log(`- ${p.size} ${p.day} [${p.type}] ${p.card ? p.card + ' — ' : ''}${p.detail}`);
process.exit(1);
