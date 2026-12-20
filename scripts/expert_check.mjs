#!/usr/bin/env node
/* Expert check (Shubham, 19 Dec: "check for all the experts now for all the posts and make sure this should never happen
   again"): opens the real app in headless Chrome and reads what a person actually sees.
   For every story of a day (news, markets, world, lessons, timeless, poems) it opens the story page twice, once at
   Standard and once at Expert, and fails when:
     - a part of the card's expert layer (xp: how, the numbers, what came before, what is uncertain, key terms, sources)
       is in the data but not on the screen at Expert;
     - Expert does not add clearly more than Standard (EXTRA_MIN characters of new text);
     - the page shows the same long passage twice at Expert (the expert telling and the expert layer repeating);
     - the page throws an error.
   For every meme and Wait, what? fact it checks the expert box on the card shows its layer.
   It saves a phone-size picture of every story at Expert under the output folder.

   Usage:  node scripts/expert_check.mjs [--day YYYY-MM-DD ... | --all] [--out DIR] [--size WxH]   (default: the newest day)
   Exit:   0 all clean, 1 problems found, 2 could not run */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = k => { const out = []; args.forEach((a, i) => { if (a === k && args[i + 1]) out.push(args[i + 1]); }); return out; };
const OUT = path.resolve(opt('--out')[0] || path.join(ROOT, 'expert-check'));
const [W, H] = (opt('--size')[0] || '390x844').split('x').map(Number);
const allDays = fs.readdirSync(path.join(ROOT, 'data')).map(f => (f.match(/^day-(\d{4}-\d{2}-\d{2})\.json$/) || [])[1]).filter(Boolean).sort();
const NEWEST = allDays[allDays.length - 1];
const DAYS = args.includes('--all') ? allDays : opt('--day').length ? opt('--day') : [NEWEST];
const EXTRA_MIN = 300;      /* Expert adds at least this many characters a reader did not see at Standard */
const REPEAT_MIN = 90;      /* a passage this long shown twice at Expert is a repeat */

let chromium;
try { ({chromium} = await import('playwright-core')); }
catch (e) { console.error('ERROR expert_check needs playwright-core: npm i --no-save playwright-core'); process.exit(2); }
fs.mkdirSync(OUT, {recursive: true});

const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.mp3': 'audio/mpeg'};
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

const problems = [];
let LOADS = 0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const norm = s => String(s || '').replace(/\*/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const head = s => norm(s).slice(0, 48);
const slug = s => String(s || '').normalize('NFKD').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 40).toLowerCase() || 'card';

/* the ids the app gives each story (12-overlays dayPosts) */
function storiesOf(d) {
  const dt = d.date, out = [];
  (d.news || []).forEach((p, i) => out.push(['news', p, 'n:' + dt + ':' + (p.key || i)]));
  (d.markets || []).forEach((p, i) => out.push(['markets', p, 'm:' + dt + ':' + (p.key || i)]));
  (d.world || []).forEach((p, i) => out.push(['world', p, 'w:' + (p.key || dt + i) + ':' + (p.rev || 1)]));
  (d.lessons || []).forEach((p, i) => out.push(['lessons', p, 'x:' + (p.key || dt + ':' + i)]));
  (d.poems || []).forEach((p, i) => out.push(['poems', p, 'x:' + (p.key || dt + ':' + i)]));
  (d.timeless || []).forEach((p, i) => out.push(['timeless', p, 't:' + (p.key || dt + ':' + i)]));
  return out;
}
/* what a reader must see of the expert layer: a few words from the start of each part */
function partsOf(x) {
  const P = [];
  if (!x || typeof x !== 'object') return P;
  for (const f of ['how', 'past', 'unk']) if (typeof x[f] === 'string' && x[f].trim()) P.push([`xp.${f}`, head(x[f])]);
  const d = x.data;
  if (d && Array.isArray(d.rows)) { if (d.cap) P.push(['xp.data caption', head(d.cap)]); d.rows.forEach((r, i) => Array.isArray(r) && r[0] && P.push([`xp.data row ${i + 1}`, head(r[0])])); }
  (x.terms || []).forEach(t => Array.isArray(t) && t[0] && P.push([`xp.terms "${t[0]}"`, head(t[0])]));
  (x.src || []).forEach(s => Array.isArray(s) && s[0] && P.push([`xp.src "${s[0]}"`, head(s[0])]));
  return P;
}
/* long passages that appear twice in one text */
function repeats(t) {
  const s = norm(t).replace(/[^a-z0-9 ]/g, ' ').replace(/ +/g, ' '), seen = new Map(), out = new Set();
  const w = s.split(' '), n = 16;
  for (let i = 0; i + n <= w.length; i++) { const g = w.slice(i, i + n).join(' '); if (g.length < REPEAT_MIN) continue;
    if (seen.has(g) && i - seen.get(g) > n) out.add(g.slice(0, 80)); else if (!seen.has(g)) seen.set(g, i); }
  return [...out];
}

const init = (lvl, day) => `(()=>{const R=Date,off=new R('${day}T08:00:00+05:30').getTime()-R.now();class D extends R{constructor(...a){super(...(a.length?a:[R.now()+off]))}static now(){return R.now()+off}}window.Date=D;try{localStorage.setItem('dr_kn',JSON.stringify(['x']));localStorage.setItem('dr_lvl',JSON.stringify('${lvl}'));localStorage.removeItem('dr_lvc')}catch(e){}})()`;

for (const day of DAYS) {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', `day-${day}.json`), 'utf8'));
  const views = {};
  for (const lvl of ['m', 'x']) {
    const ctx = await browser.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: W < 600, serviceWorkers: 'block', timezoneId: 'Asia/Kolkata', locale: 'en-GB', reducedMotion: 'reduce'});
    await ctx.addInitScript(init(lvl, day));
    /* only the app's own files: outside pictures and fonts would make every load wait */
    await ctx.route(u => !String(u).startsWith(BASE), r => r.abort());
    /* an older day is seen as it was on its own morning: that day is the newest file, and no later day exists yet */
    const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'index.json'), 'utf8'));
    const asOf = {...idx, days: (idx.days || []).filter(x => String(x.date || x) <= day)};
    await ctx.route(u => String(u).startsWith(BASE + 'data/latest.json'), r => r.fulfill({path: path.join(ROOT, 'data', `day-${day}.json`), contentType: 'application/json'}));
    await ctx.route(u => String(u).startsWith(BASE + 'data/index.json'), r => r.fulfill({body: JSON.stringify(asOf), contentType: 'application/json'}));
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    for (const [kind, p, id] of storiesOf(d)) {
      if (!p.rl && !p.xp) continue;
      /* a new query each time: a change of the #p= part alone would not reload the app */
      await page.goto(BASE + '?ec=' + (++LOADS) + '#p=' + encodeURIComponent(id), {waitUntil: 'domcontentloaded'});
      try { await page.waitForSelector('.dp.open', {timeout: 8000}); } catch (e) { problems.push(`${day} ${kind} ${p.key}: the story page did not open from its link`); console.log(`  ${day} ${lvl} ${kind} ${p.key}: did not open`); continue; }
      if (process.env.EXPERT_LOG) console.log(`  ${day} ${lvl} ${kind} ${p.key}`);
      await wait(900);
      const t = await page.evaluate(() => { const dp = document.querySelector('.dp.open'); return dp ? dp.innerText : ''; });
      if (lvl === 'x') { const r = repeats(t)[0];
        if (r) { const probe = r.split(' ').slice(0, 6).join(' ');
          const at = await page.evaluate(pr => { const n = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/ +/g, ' ');
            return [...document.querySelectorAll('.dp.open *')].filter(e => n(e.innerText || '').includes(pr) && ![...e.children].some(c => n(c.innerText || '').includes(pr)))
              .map(e => { const P = []; for (let x = e; x && !x.classList.contains('dp') && P.length < 5; x = x.parentElement) P.push(x.tagName.toLowerCase() + (x.className && typeof x.className == 'string' ? '.' + x.className.trim().split(/\s+/).join('.') : '')); return P.join(' < '); }); }, probe);
          views[id].where = at; } }
      views[id] = views[id] || {kind, p}; views[id][lvl] = t;
      if (lvl === 'x') { await page.evaluate(() => { const x = document.querySelector('.dp.open .lvx') || document.querySelector('.dp.open .lvt'); x && x.scrollIntoView({block: 'start'}); }); await wait(300);
        await page.screenshot({path: path.join(OUT, `${day}-${kind}-${slug(p.key || p.t)}-expert.png`)});
        if (args.includes('--full')) { await page.evaluate(() => { const d = document.querySelector('.dp.open'); if (d) d.scrollTop = 0; scrollTo(0, 0); }); await wait(300); await page.screenshot({path: path.join(OUT, `${day}-${kind}-${slug(p.key || p.t)}-expert-top.png`)}); } }
      else if (args.includes('--full')) { await page.evaluate(() => { const d = document.querySelector('.dp.open'); if (d) d.scrollTop = 0; scrollTo(0, 0); }); await wait(300); await page.screenshot({path: path.join(OUT, `${day}-${kind}-${slug(p.key || p.t)}-standard-top.png`)});
        await page.evaluate(() => { const x = document.querySelector('.dp.open .lvt'); x && x.scrollIntoView({block: 'start'}); }); await wait(300); await page.screenshot({path: path.join(OUT, `${day}-${kind}-${slug(p.key || p.t)}-standard.png`)}); }
    }
    /* memes and Wait, what? facts: the expert box on the card */
    if (lvl === 'x') {
      await page.goto(BASE, {waitUntil: 'domcontentloaded'}); await page.waitForSelector('article.post', {timeout: 15000}).catch(() => {}); await wait(1200);
      for (const [kind, sel, ff, attr] of [['memes', '.memc', 'memes', 'mid'], ['wow', '.wowc', 'wow', 'wid']]) {
        await page.evaluate(f => { const b = document.querySelector(`[data-ff="${f}"]`); b && b.click(); }, ff); await wait(900);
        const seen = await page.evaluate(([s, a]) => [...document.querySelectorAll(s)].map(e => ({id: e.dataset[a], t: e.textContent, open: !!e.querySelector('details.bxp[open]')})), [sel, attr]);
        (d[kind] || []).forEach((m, i) => { if (!m.xp) return; const id = (kind === 'memes' ? 'meme:' : 'wow:') + day + ':' + i, c = seen.find(s => s.id === id);
          if (!c) { problems.push(`${day} ${kind}[${i}]: the card is not on the page`); return; }
          if (!c.open) problems.push(`${day} ${kind}[${i}]: at Expert its expert box is closed`);
          for (const [nm, h] of partsOf({how: m.xp.how, past: m.xp.past})) if (!norm(c.t).includes(h)) problems.push(`${day} ${kind}[${i}]: ${nm} is in the data but not on the card`); });
      }
    }
    for (const e of errs) problems.push(`${day} ${lvl == 'x' ? 'Expert' : 'Standard'}: page error: ${e}`);
    await ctx.close();
  }
  for (const [id, v] of Object.entries(views)) {
    const {kind, p} = v, where = `${day} ${kind} ${p.key}`;
    if (v.x === undefined || v.m === undefined) continue;
    const X = norm(v.x), M = norm(v.m);
    for (const [nm, h] of partsOf(p.xp)) if (!X.includes(h)) problems.push(`${where}: ${nm} is in the data but not on the screen at Expert`);
    if (p.rl && p.rl.x && !X.includes(head(p.rl.x))) problems.push(`${where}: the expert telling rl.x is not on the screen at Expert`);
    const mw = new Set(M.split(' ')), extra = X.split(' ').filter(w => !mw.has(w)).join(' ').length;
    if (p.xp && extra < EXTRA_MIN) problems.push(`${where}: Expert adds only ${extra} characters of new text over Standard; it must add at least ${EXTRA_MIN}`);
    const rp = repeats(v.x);
    if (rp.length) problems.push(`${where}: at Expert the page says the same thing twice: "${rp[0]}…"` + (v.where ? ` (in: ${v.where.join(' | ')})` : ''));
  }
}
await browser.close(); server.close();
fs.writeFileSync(path.join(OUT, 'report.txt'), (problems.length ? problems.join('\n') : 'OK') + '\n');
if (problems.length) { console.log(`FAIL expert check: ${problems.length} problem(s)`); problems.forEach((p, i) => console.log(`  ${i + 1}. ${p}`)); process.exit(1); }
console.log(`OK expert check: every story shows its whole expert layer at Expert (${DAYS.join(', ')})`);
