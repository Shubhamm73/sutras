#!/usr/bin/env node
/* Layout check (his report, 21 Dec; DATA-SPEC 3.25): the published page (dist/, made by node tools/publish.mjs, minified as
   visitors get it) at phone, tablet and laptop sizes, in real headless Chrome.
   It fails when:
     - a phone is given anything but the phone layout: on a normal open, on the return from Google sign-in
       (#access_token=…), when the viewport tag was not in effect on the first load (it must be put right with no reload),
       and when Chrome keeps the page at a desktop width (Desktop site): then the phone layout and the note must show,
       after at most one fresh load;
     - the page is wider than the screen at any size;
     - the menu, the feed or the right column is not the width DATA-SPEC 3.25 gives for that window width, the two outer
       margins differ, or a column runs off the screen;
     - anything in the menu or the right column is cut off by its column (Today's outline included), or the names in the menu
       are missing where they belong (laptops from 1240 wide);
     - a story opened on a tablet or laptop does not sit exactly over the feed.
   It saves a screenshot of every case under the output folder.
   Usage:  node scripts/layout_check.mjs [--root dist] [--out layout-check]
   Needs:  npm i --no-save playwright-core  and Google Chrome (or set CHROME_PATH); run node tools/publish.mjs first
   Exit:   0 all clean, 1 problems found, 2 could not run */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const ROOT = path.resolve(REPO, opt('--root', 'dist'));
const OUT = path.resolve(REPO, opt('--out', 'layout-check'));
if (!fs.existsSync(path.join(ROOT, 'index.html'))) { console.error(`ERROR no ${path.relative(REPO, ROOT)}/index.html: run node tools/publish.mjs first`); process.exit(2); }
fs.mkdirSync(OUT, {recursive: true});
let chromium;
try { ({chromium} = await import('playwright-core')); } catch (e) { console.error('ERROR layout_check needs playwright-core: npm i --no-save playwright-core'); process.exit(2); }

const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.mp3': 'audio/mpeg'};
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'}); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/index.json'), 'utf8'));
const NEWEST = [...(index.days || []).map(d => d.date || d)].sort().pop();
const exe = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => fs.existsSync(p));
let browser;
try { browser = await chromium.launch(exe ? {executablePath: exe} : {channel: 'chrome'}); }
catch (e) { console.error('ERROR could not start Chrome: ' + String(e.message || e).split('\n')[0]); server.close(); process.exit(2); }

/* the widths DATA-SPEC 3.25 gives (src/css/30y-wide.css): [from width, menu, right column, most the feed may take] */
const PLAN = {tb: [[700, 72, 0, 720]], lp: [[1000, 76, 320, 640], [1240, 248, 340, 660], [1400, 276, 360, 700], [1600, 300, 380, 720]]};
const planFor = (v, W) => { const rows = PLAN[v] || []; let r = null; for (const x of rows) if (W >= x[0]) r = x; return r; };

const UA_PHONE = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const UA_TAB = 'Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const UA_DESK = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
/* the day shown is the newest edition, whatever today's date is; the same order of posts each run */
const SHIM = `(()=>{const R=Date,off=new R('${NEWEST}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{sessionStorage.setItem('dr_shuf','checks')}catch(e){}try{localStorage.setItem('dr_kn',JSON.stringify(['x']))}catch(e){}})()`;
/* Chrome without the page's viewport tag in effect: 'first' spoils only the tag the page arrived with (a stale viewport, put
   right by putting the tag in again); 'all' spoils every tag, also new ones and after a reload (Chrome's Desktop site mode) */
const SPOIL = mode => `(()=>{const once=${mode === 'first'};let n=0;const bad=m=>{if(once&&n++)return;m.setAttribute('content','width=980');if(!once)new MutationObserver(()=>{if(m.getAttribute('content')!=='width=980')m.setAttribute('content','width=980')}).observe(m,{attributes:true})};
 const mo=new MutationObserver(rs=>{for(const r of rs)for(const x of r.addedNodes)if(x.nodeName==='META'&&x.name==='viewport')bad(x)});mo.observe(document,{childList:true,subtree:true})})()`;

const problems = [];
const wait = ms => new Promise(r => setTimeout(r, ms));

/* runs in the page: everything the rules need */
const measure = () => {
  const vis = el => { if (!el) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display === 'none' || cs.visibility === 'hidden' || r.width < 1 ? null : {l: r.left, r: r.right, w: r.width, t: r.top, b: r.bottom}; };
  const de = document.documentElement, side = document.querySelector('.side'), col = document.querySelector('.col'), rail = document.querySelector('.rail');
  const cut = [];
  for (const box of [side, rail]) {
    const b = vis(box); if (!b) continue;
    if (box.scrollWidth > box.clientWidth + 1) cut.push(`${box.className.split(' ')[0]} is ${box.scrollWidth}px of content in ${box.clientWidth}px`);
    for (const el of box.querySelectorAll('.it, .mark, .tot, .tout, .box, .srch, .mk, .lsn')) {
      const r = vis(el); if (!r) continue;
      if (r.l < b.l - 1 || r.r > b.r + 1) cut.push(`${(el.className.baseVal ?? el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 30)}" runs past its column (${Math.round(r.l)} to ${Math.round(r.r)} in ${Math.round(b.l)} to ${Math.round(b.r)})`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible') cut.push(`${(el.className.baseVal ?? el.className).split(' ')[0]} "${(el.textContent || '').trim().slice(0, 30)}" is cut off`);
    }
    for (const el of box.querySelectorAll('.tot span, .it span')) {
      const cs = getComputedStyle(el); if (cs.display === 'none') continue;
      if (el.scrollWidth > el.clientWidth + 1 && (cs.textOverflow === 'ellipsis' || cs.whiteSpace.startsWith('nowrap'))) cut.push(`"${el.textContent.trim().slice(0, 30)}" is cut to one line`);
    }
  }
  /* one left edge on every card of For you (his first item of 21 Dec, alignment; 23 Dec: the saffron Read pill sat 6px left of
     the text above it): the grey line, the hook and the first button of the button row start at the same x */
  const align = [];
  for (const card of document.querySelectorAll('.feedin > article.post.mkc')) {
    const mEl = card.querySelector('.ph1.mkm'), meta = vis(mEl); if (!meta) continue;
    /* only the hook that sits beside the grey line; a question inside its own box is meant to be inset */
    const pl = vis([...mEl.parentElement.children].find(e => e.matches('.pl'))), row = card.querySelector('.acts.mka');
    const first = row ? [...row.children].map(vis).find(Boolean) : null;
    for (const [what, r] of [['hook', pl], ['first button', first]]) if (r && Math.abs(r.l - meta.l) > 1)
      align.push(`the ${what} of "${(card.querySelector('.pl') || card).textContent.trim().slice(0, 30)}" starts at ${Math.round(r.l)}, the card's text at ${Math.round(meta.l)}`);
  }
  /* every menu button keeps a full tap size, however short the window (a squeezed menu was part of his 21 Dec report) */
  const short = side ? [...side.querySelectorAll('.it')].filter(b => b.offsetWidth > 0 && b.getBoundingClientRect().height < 40).length : 0;
  const named = side ? [...side.querySelectorAll('.it span')].filter(s => s.offsetWidth > 0 && getComputedStyle(s).opacity !== '0').length : 0;
  const app = document.querySelector('.app'), ar = app ? app.getBoundingClientRect() : {left: 0, right: de.clientWidth};
  return {v: de.dataset.v, cw: de.clientWidth, al: ar.left, ar: ar.right, aw: ar.right - ar.left, over: Math.max(de.scrollWidth, document.body.scrollWidth) - de.clientWidth,
    side: vis(side), col: vis(col), rail: vis(rail), cut, align, short, named, tout: !!vis(side && side.querySelector('.tout')),
    note: !!vis(document.querySelector('.vwfix')), bnav: !!vis(document.querySelector('.bnav')), scale: visualViewport ? visualViewport.scale : 1};
};

async function open(c) {
  const ctx = await browser.newContext({viewport: {width: c.W, height: c.H}, deviceScaleFactor: c.dpr || 1, hasTouch: !!c.touch, isMobile: !!c.mobile,
    userAgent: c.ua, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata'});
  await ctx.addInitScript(SHIM);
  if (c.spoil) await ctx.addInitScript(SPOIL(c.spoil));
  /* sign-in: the account service answers as if the sign-in worked, so nothing leaves the machine */
  await ctx.route(/supabase\.co\//, r => { const u = r.request().url();
    if (/\/auth\/v1\/user/.test(u)) return r.fulfill({status: 200, contentType: 'application/json', body: JSON.stringify({id: 'layout-check', email: 'reader@example.com', user_metadata: {full_name: 'Layout Check'}})});
    return r.fulfill({status: 200, contentType: 'application/json', body: '[]'}); });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  let loads = 0; page.on('load', () => loads++);
  await page.goto(BASE + (c.path || ''), {waitUntil: 'load'});
  await page.waitForSelector('article.post', {timeout: 20000}).catch(() => {});
  await page.waitForTimeout(c.settle || 1800);
  await page.waitForSelector('article.post', {timeout: 20000}).catch(() => problems.push(`${c.name}: no post showed`));
  await page.waitForTimeout(600);
  return {ctx, page, errs, loads: () => loads};
}

const cases = [
  {name: 'phone-412', W: 412, H: 915, dpr: 2.625, touch: true, mobile: true, ua: UA_PHONE, expect: 'ph'},
  {name: 'phone-360', W: 360, H: 780, dpr: 3, touch: true, mobile: true, ua: UA_PHONE, expect: 'ph'},
  {name: 'phone-412-signin-return', W: 412, H: 915, dpr: 2.625, touch: true, mobile: true, ua: UA_PHONE, expect: 'ph',
    path: '#access_token=layout-check&refresh_token=layout-check&expires_in=3600&token_type=bearer'},
  {name: 'phone-412-signin-stale-viewport', W: 412, H: 915, dpr: 2.625, touch: true, mobile: true, ua: UA_PHONE, expect: 'ph', spoil: 'first', maxLoads: 1,
    path: '#access_token=layout-check&refresh_token=layout-check&expires_in=3600&token_type=bearer'},
  {name: 'phone-412-desktop-site', W: 412, H: 915, dpr: 2.625, touch: true, mobile: true, ua: UA_DESK, expect: 'ph', spoil: 'all', maxLoads: 2, note: true, settle: 4000},
  {name: 'phone-landscape-915', W: 915, H: 412, dpr: 2.625, touch: true, mobile: true, ua: UA_PHONE, expect: 'tb'},
  {name: 'tablet-portrait-768', W: 768, H: 1024, dpr: 2, touch: true, mobile: true, ua: UA_TAB, expect: 'tb'},
  {name: 'tablet-portrait-820', W: 820, H: 1180, dpr: 2, touch: true, mobile: true, ua: UA_TAB, expect: 'tb'},
  {name: 'tablet-landscape-1024', W: 1024, H: 768, dpr: 2, touch: true, mobile: true, ua: UA_TAB, expect: 'lp'},
  {name: 'tablet-landscape-1180', W: 1180, H: 820, dpr: 2, touch: true, mobile: true, ua: UA_TAB, expect: 'lp'},
  {name: 'tablet-landscape-1280', W: 1280, H: 800, dpr: 2, touch: true, mobile: true, ua: UA_TAB, expect: 'lp'},
  {name: 'laptop-1280', W: 1280, H: 800, dpr: 2, expect: 'lp'},
  {name: 'laptop-1366', W: 1366, H: 768, dpr: 1, expect: 'lp'},
  {name: 'laptop-1440-short', W: 1440, H: 700, dpr: 2, expect: 'lp'},
  {name: 'macbook-1456', W: 1456, H: 860, dpr: 2, expect: 'lp'},
  {name: 'macbook-1512', W: 1512, H: 945, dpr: 2, expect: 'lp'},
  {name: 'laptop-1728', W: 1728, H: 1000, dpr: 2, expect: 'lp'},
  {name: 'desktop-1920', W: 1920, H: 1080, dpr: 1, expect: 'lp'},
];

for (const c of cases) {
  const bad = m => problems.push(`${c.name}: ${m}`);
  let o;
  try { o = await open(c); } catch (e) { bad('could not open: ' + String(e.message || e).split('\n')[0]); continue; }
  const {ctx, page, errs} = o;
  const m = await page.evaluate(measure);
  await page.screenshot({path: path.join(OUT, `${c.name}.jpg`), type: 'jpeg', quality: 70});
  if (m.v !== c.expect) bad(`the ${({ph: 'phone', tb: 'tablet', lp: 'laptop'})[m.v] || m.v} layout showed, not the ${({ph: 'phone', tb: 'tablet', lp: 'laptop'})[c.expect]} one`);
  if (m.over > 1) bad(`the page is ${m.over}px wider than the screen`);
  if (c.expect === 'ph' && !c.note && Math.abs(m.cw - c.W) > 1) bad(`the page is laid out ${m.cw}px wide on a ${c.W}px phone`);
  if (c.expect === 'ph' && !m.bnav) bad('the bottom menu is missing');
  if (c.note && !m.note) bad('the note about Chrome\'s Desktop site did not show');
  if (!c.note && m.note) bad('the Desktop site note showed on a page that fits');
  for (const x of m.align.slice(0, 4)) bad(x);
  if (c.maxLoads && o.loads() > c.maxLoads) bad(`the page loaded ${o.loads()} times (at most ${c.maxLoads})`);
  if (c.expect !== 'ph') {
    const p = planFor(c.expect, c.W);
    const s = m.side, cl = m.col, r = m.rail;
    if (!s || !cl) bad('the menu or the feed is missing');
    else if (p) {
      const [, sw, rw, cx] = p, want = Math.min(cx, Math.round(m.aw) - sw - rw);
      if (Math.abs(s.w - sw) > 1) bad(`the menu is ${Math.round(s.w)}px wide, not ${sw}`);
      if (Math.abs(cl.w - want) > 1) bad(`the feed is ${Math.round(cl.w)}px wide, not ${want}`);
      if (rw) { if (!r) bad('the right column is missing'); else if (Math.abs(r.w - rw) > 1) bad(`the right column is ${Math.round(r.w)}px wide, not ${rw}`); }
      else if (r) bad('a right column shows on a tablet');
      const right = rw && r ? r.r : cl.r, ml = s.l - m.al, mr = m.ar - right; /* inside the page's own box: a laptop's scrollbar keeps its place */
      if (m.al < -1 || m.ar > m.cw + 1) bad(`the page runs off the screen (${Math.round(m.al)} to ${Math.round(m.ar)} in ${m.cw})`);
      if (ml < -1 || mr < -1) bad(`a column runs off the screen (margins ${Math.round(ml)} and ${Math.round(mr)})`);
      if (Math.abs(ml - mr) > 2) bad(`the outer margins differ: ${Math.round(ml)}px left, ${Math.round(mr)}px right`);
      if (Math.abs(s.r - cl.l) > 1 || (rw && r && Math.abs(cl.r - r.l) > 1)) bad('there is a gap between the columns');
      const names = c.expect === 'lp' && c.W >= 1240;
      if (names && m.named < 4) bad(`only ${m.named} names show in the menu`);
      if (!names && m.named) bad(`${m.named} names show in an icon menu`);
      if (names && !m.tout) bad('Today\'s outline is missing from the menu');
    }
    if (m.short) bad(`${m.short} menu buttons are squeezed under 40px tall`);
    for (const x of m.cut) bad(x);
    /* a story sits exactly over the feed */
    const card = await page.$('article.post');
    if (card) {
      await card.evaluate(el => el.scrollIntoView({block: 'center'})); await wait(300);
      await page.evaluate(() => { const b = document.querySelector('article.post .ph1') || document.querySelector('article.post'); b.click(); });
      await page.waitForSelector('.dp.open', {timeout: 4000}).catch(() => {});
      await wait(900);
      const d = await page.evaluate(() => { const a = document.querySelector('.dp.open'), c = document.querySelector('.col'); if (!a) return null; const x = a.getBoundingClientRect(), y = c.getBoundingClientRect(); return {dl: x.left, dw: x.width, cl: y.left, cw: y.width}; });
      /* one left edge on the story page too: the headline, the first paragraph, each part's subhead and the words in the take
         box line up with the headline; the take box, like the expert box, may reach past the text on wider screens, so either
         its edge or its words start there (G39, 23 Dec) */
      const al = await page.evaluate(() => { const a = document.querySelector('.dp.open'); if (!a) return []; const h = a.querySelector('.dtop h1, h1'); if (!h) return [];
        const L = h.getBoundingClientRect().left, out = [];
        { const bx = a.querySelector('.mytk'), w = a.querySelector('.mytk label, .mytk small');
          if (bx && w) { const l1 = bx.getBoundingClientRect().left, l2 = w.getBoundingClientRect().left; if (Math.abs(l1 - L) > 1 && Math.abs(l2 - L) > 1) out.push(`on the story page the take box starts at ${Math.round(l1)} and its words at ${Math.round(l2)}, the headline at ${Math.round(L)}`); } }
        for (const [what, el] of [['first paragraph', a.querySelector('.dtop > p, .dbody .dtop p')], ['a part subhead', a.querySelector('.dsec h4')]]) {
          if (!el) continue; const r = el.getBoundingClientRect(); if (r.width < 1) continue; if (Math.abs(r.left - L) > 1) out.push(`on the story page ${what} starts at ${Math.round(r.left)}, the headline at ${Math.round(L)}`); }
        return out; });
      for (const x of al) bad(x);
      if (!d) bad('a story did not open');
      else if (Math.abs(d.dl - d.cl) > 2 || Math.abs(d.dw - d.cw) > 2) bad(`the story sits at ${Math.round(d.dl)}, ${Math.round(d.dw)}px wide, not over the feed at ${Math.round(d.cl)}, ${Math.round(d.cw)}px`);
      await page.screenshot({path: path.join(OUT, `${c.name}-story.jpg`), type: 'jpeg', quality: 70});
    }
  }
  for (const e of errs) bad('page error: ' + e);
  console.log(`${c.name}: ${m.v}, laid out ${m.cw}px` + (m.side ? `, menu ${Math.round(m.side.w)}` : '') + (m.col ? `, feed ${Math.round(m.col.w)}` : '') + (m.rail ? `, right ${Math.round(m.rail.w)}` : '') + (m.note ? ', note shown' : '') + `, loads ${o.loads()}`);
  await ctx.close();
}
await browser.close(); server.close();
if (problems.length) { console.log(`\n${problems.length} layout problems:`); for (const p of problems) console.log('  - ' + p); process.exit(1); }
console.log('\nLayout check: every size shows the right layout at the right widths, nothing cut off.');
