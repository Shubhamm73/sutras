// Draws the picture a chat shows for a sent post (the ordinary side only) next to each s/ page of the last week's posts:
//   node tools/share_pictures.mjs [--dir dist] [--days 7]      after node tools/publish.mjs
// The app itself draws them, so they always match it. A post without a picture shows data/og.png. Needs playwright-core and Chrome
// (or CHROME_PATH). A picture that fails is skipped with a warning: it never stops the app from being published.
import http from 'node:http';
import {readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync} from 'node:fs';
import {join, extname, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', arg('--dir', 'dist')), N = +arg('--days', 7);
const T = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml'};
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split(/[?#]/)[0]); if (u === '/') u = '/index.html';
  try { const b = readFileSync(join(dir, u)); r.setHeader('content-type', T[extname(u)] || 'application/octet-stream'); r.end(b); } catch (e) { r.statusCode = 404; r.end(); } });
await new Promise(k => server.listen(0, k));
const url = 'http://localhost:' + server.address().port + '/';
const days = readdirSync(join(dir, 'data')).filter(f => /^day-[0-9-]+\.json$/.test(f)).sort().reverse()
  .map(f => JSON.parse(readFileSync(join(dir, 'data', f), 'utf8'))).filter(d => d.fmt === 3).slice(0, N);
const jobs = days.flatMap(d => d.posts.map(p => [d.date, p.key])).filter(([d, k]) => existsSync(join(dir, 's', d + '.' + k + '.html')));
let done = 0, bad = 0;
if (jobs.length) {
  const b = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH, args: ['--no-sandbox']} : {channel: 'chrome'});
  const one = async () => { const p = await b.newPage(); await p.goto(url); await p.waitForSelector('html.ready', {timeout: 20000});
    for (let j; (j = jobs.shift());) { const [d, k] = j, name = join(dir, 's', d + '.' + k);
      try { const u = await p.evaluate(([i, d]) => window.SUTRAS.side(i, d), ['p:' + k, d]); if (!u) throw new Error('no picture');
        writeFileSync(name + '.jpg', Buffer.from(u.split(',')[1], 'base64'));
        writeFileSync(name + '.html', readFileSync(name + '.html', 'utf8').replace('data/og.png', () => 's/' + d + '.' + k + '.jpg')); done++; }
      catch (e) { bad++; console.log('WARNING no picture for ' + d + ' ' + k + ': ' + e.message.split('\n')[0]); } }
    await p.close(); };
  await Promise.all([one(), one(), one()]);
  /* and for the Android app: the ordinary side of each of today's posts, without words, for its widget and its notifications (the first one twice more
     for the widget, on black .w and on white .l: there the wall melts into the page), and which pictures the day's scenes need, so a phone can bring them before it is opened. data/today.json then says what is there */
  try { const f = join(dir, 'data/today.json'), t = JSON.parse(readFileSync(f, 'utf8')); mkdirSync(join(dir, 'data/pic'), {recursive: true}); let n = 0;
    const L = t.posts.flatMap((p, i) => p.mood === 'grim' ? [] : i ? [[p, '']] : [[p, ''], [p, '.w'], [p, '.l']]), two = async () => { const p = await b.newPage(); await p.goto(url); await p.waitForSelector('html.ready', {timeout: 20000});
      for (let j; (j = L.shift());) { const [q, lt] = j; try { const u = await p.evaluate(([i, d, l]) => window.SUTRAS.shut(i, d, l == '.l', l), ['p:' + q.key, t.date, lt]); if (!u) throw new Error('no picture');
        writeFileSync(join(dir, 'data/pic', t.date + '.' + q.key + lt + '.webp'), Buffer.from(u.split(',')[1], 'base64')); if (!lt) q.pic = true; n++; } catch (e) { console.log('WARNING no plain picture for ' + q.key + ': ' + e.message.split('\n')[0]); } }
      if (!t.art) { t.art = []; t.art = (await p.evaluate(([i, d]) => window.SUTRAS.art(i, d), [t.posts.map(q => 'p:' + q.key), t.date])).filter(x => existsSync(join(dir, 'art', x))); } await p.close(); };
    await Promise.all([two(), two(), two()]); writeFileSync(f, JSON.stringify(t) + '\n'); console.log(`pictures for the Android app: ${n}, and ${t.art.length} for its scenes`); }
  catch (e) { console.log('WARNING the Android app gets no pictures today: ' + e.message.split('\n')[0]); }
  await b.close();
}
server.close(); console.log(`pictures for sent links: ${done} drawn${bad ? ', ' + bad + ' skipped' : ''}`);
