// Makes the folder that visitors are served: node tools/publish.mjs [--out dist] [--plain]
// Only the files the app needs go in it (the page, the offline worker, the manifest, icons, fonts, the day files, the timeless
// library, the pictures scenes are made of and the privacy page), and one small page per post for a sent link (s/). The rules, the checker, scripts, src/, mockups, labs and workflows stay in the repository.
// The page's scripts and styles and sw.js are minified (comments removed, names shortened) unless --plain is given; the
// repository keeps the readable code. Browser code can never be fully hidden; this only makes it hard to read and smaller.
// Needs esbuild (npm i --no-save esbuild) unless --plain. Used by .github/workflows/deploy.yml (Deploy to Cloudflare).
import {readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync} from 'node:fs';
import {join, dirname, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = join(root, arg('--out', 'dist'));
const plain = process.argv.includes('--plain');
const fail = m => { console.error('ERROR ' + m); process.exit(1); };
if (relative(root, out).startsWith('..') || out === root) fail('--out must be a folder inside the repository');

/* exactly what visitors get; anything not named here is never published */
const FILES = ['index.html', 'sw.js', 'manifest.webmanifest', 'privacy.html', 'signed-in.html', 'icon.svg',
  ...readdirSync(root).filter(f => /^icon[-a-z0-9]*\.png$/.test(f))];
const FOLDERS = ['fonts', 'data', 'lib', 'art', 'downloads', '.well-known'];
for (const f of [...FILES, ...FOLDERS]) if (!existsSync(join(root, f))) fail('missing ' + f);

rmSync(out, {recursive: true, force: true}); mkdirSync(out, {recursive: true});
for (const f of FILES) cpSync(join(root, f), join(out, f));
for (const d of FOLDERS) cpSync(join(root, d), join(out, d), {recursive: true});
/* the app uses Inter, Noto Serif and the Devanagari face. The other fonts stay in
   fonts/ for scripts/og_image.py (the shared link's picture) but are not served */
const UNSERVED_FONTS = ['anybody-latin', 'bricolage-latin', 'caveat-latin', 'cormorant-italic-latin', 'cormorant-italic-latin-ext',
  'fraunces-latin', 'fraunces-italic-latin', 'newsreader-latin', 'space-grotesk-latin'];
for (const f of UNSERVED_FONTS) rmSync(join(out, 'fonts', f + '.woff2'), {force: true});

/* a sent link: s/DATE.KEY shows the ordinary side of that post in a chat, then opens the app on it. tools/share_pictures.mjs draws the
   pictures of the last week's posts next to these pages afterwards; a page asks for its picture only once it is there (--pictures) */
const SITE = 'https://sutras.singh-shubhamm73.workers.dev/';
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
let sent = 0;
for (const f of readdirSync(join(root, 'data')).filter(f => /^day-\d{4}-\d\d-\d\d\.json$/.test(f))) {
  const day = JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
  if (day.fmt !== 3) continue;
  mkdirSync(join(out, 's'), {recursive: true});
  for (const p of day.posts || []) {
    if (!/^[a-z0-9-]+$/.test(p.key || '')) continue;
    const name = day.date + '.' + p.key, title = esc(p.top.replace(/\s+/g, ' ')), go = '../?p=' + name;
    writeFileSync(join(out, 's', name + '.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#000000"><title>${title}</title><meta property="og:type" content="article"><meta property="og:site_name" content="Sutras"><meta property="og:title" content="${title}"><meta property="og:description" content="See what’s underneath."><meta property="og:url" content="${SITE}s/${name}"><meta property="og:image" content="${SITE}data/og.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><script>location.replace(${JSON.stringify(go)})</script><noscript><meta http-equiv="refresh" content="0;url=${go}"></noscript><style>body{background:#000;color:#f3efe8;font:400 22px/1.4 Georgia,serif;margin:20vh 24px}a{color:#ffa63d}</style></head><body><p>${title}</p><p><a href="${go}">See what’s underneath</a></p></body></html>\n`);
    sent++;
  }
}

/* the words of every post for the helper behind Ask Sutras (ask/worker.js): it is sent keys, and reads the posts here itself */
mkdirSync(join(out, 'ask'), {recursive: true});
for (const f of readdirSync(join(root, 'data')).filter(f => /^day-\d{4}-\d\d-\d\d\.json$/.test(f))) {
  const day = JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
  if (day.fmt === 3) for (const p of day.posts || []) if (/^[a-z0-9-]{3,80}$/.test(p.key || '')) {
    const {key, top, turn, line, proof, second, floors, when} = p, v = p.verse, n = b => typeof b === 'string' ? b : b.h || (b.lines ? `${b.who}, ${b.at}: ${b.en}` : b.q ? `${b.who}: “${b.q}” (${b.by || ''})` : b.t ? `${b.say}: ${b.t}` : b.pick || b.cap || '');
    const more = p.sub === 'lesson' ? [...(p.body || []).map(n).filter(Boolean), p.ask] : p.more;
    writeFileSync(join(out, 'ask', key + '.json'), JSON.stringify({key, top, turn, line, more, proof, second, floors, when, verse: v && {by: v.by, at: v.at, en: v.en}, date: day.date}));
  }
}

/* which app this is: scripts/last_look.py asks the site for it before the next change */
{ let sha = process.env.APP_SHA || ''; if (!sha) try { sha = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim(); } catch (e) {} if (/^[0-9a-f]{40}$/.test(sha)) writeFileSync(join(out, 'app.txt'), sha + '\n'); }

/* what the Android app reads to know whether today's edition is in, and which lines it may show in a notification (android/, Daily.kt). `at` is
   when this copy of the day was made. The app writes down which day it has told, so a corrected day never tells twice */
{
  const f = readdirSync(join(root, 'data')).filter(f => /^day-\d{4}-\d\d-\d\d\.json$/.test(f)).sort().pop(), day = f && JSON.parse(readFileSync(join(root, 'data', f), 'utf8'));
  if (day && day.fmt === 3) {
    const P = (day.posts || []).filter(p => /^[a-z0-9-]+$/.test(p.key || '') && p.top), brief = join(root, 'data/audio/brief-' + day.date), rec = existsSync(brief + '.mp3') && existsSync(brief + '.json');
    writeFileSync(join(out, 'data/today.json'), JSON.stringify({date: day.date, at: day.made && day.made.at || day.updated || '', rec, top: P[0] ? P[0].top : '', posts: P.map(p => ({key: p.key, top: p.top, mood: p.mood || ''}))}) + '\n');
  }
}

/* fresh copies of the page, the worker and the day files on every visit, as GitHub Pages gave them (max 10 minutes there);
   the app's own offline copy (sw.js) is what makes it open without the network */
writeFileSync(join(out, '_headers'), [
  '/', '/index.html', '/app.txt', '/sw.js', '/manifest.webmanifest', '/data/*', '/lib/*', '/s/*', '/signed-in'
].map(p => p + '\n  Cache-Control: no-cache').join('\n') + '\n/downloads/*\n  Cache-Control: no-store\n/downloads/sutras-android.apk\n  Content-Type: application/vnd.android.package-archive\n/.well-known/*\n  Cache-Control: no-store\n/art/*\n  Cache-Control: public, max-age=604800\n/fonts/*\n  Cache-Control: public, max-age=2592000\n');

if (!plain) {
  let esbuild;
  try { esbuild = await import('esbuild'); } catch (e) { fail('tools/publish.mjs needs esbuild: npm i --no-save esbuild (or pass --plain)'); }
  const js = code => esbuild.transformSync(code, {loader: 'js', minify: true, legalComments: 'none', charset: 'utf8', target: 'esnext'}).code.trim();
  const css = code => esbuild.transformSync(code, {loader: 'css', minify: true, legalComments: 'none', charset: 'utf8'}).code.trim();
  const page = readFileSync(join(root, 'index.html'), 'utf8');
  let n = 0;
  let html = page
    .replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi, (m, at = '', body) => {
      if (/\ssrc=/i.test(at) || !body.trim()) return m;
      const c = js(body); n++;
      if (/<\/script/i.test(c)) fail('a minified script holds </script');
      return '<script' + at + '>' + c + '</script>';
    })
    .replace(/<style(\s[^>]*)?>([\s\S]*?)<\/style>/gi, (m, at = '', body) => {
      const c = css(body); n++;
      if (/<\/style/i.test(c)) fail('a minified style holds </style');
      return '<style' + at + '>' + c + '</style>';
    })
    .replace(/<!--(?!\[)[\s\S]*?-->/g, '');
  writeFileSync(join(out, 'index.html'), html);
  writeFileSync(join(out, 'sw.js'), js(readFileSync(join(root, 'sw.js'), 'utf8')) + '\n');
  /* the readable comments must not survive anywhere in what is served */
  if (/\/\*[^*]|\n\s*\/\/ /.test(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ''))) fail('comments left in the page outside its scripts');
  console.log(`minified ${n} scripts and styles: index.html ${page.length} -> ${html.length} bytes`);
}

const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const all = walk(out), bytes = all.reduce((s, f) => s + statSync(f).size, 0);
if (all.length > 20000) fail(`${all.length} files: more than Cloudflare's 20,000 for one Worker`);
const big = all.find(f => statSync(f).size > 25 * 1024 * 1024); if (big) fail(relative(root, big) + ' is over 25 MiB');
console.log(`published folder ${relative(root, out)}: ${all.length} files, ${(bytes / 1048576).toFixed(1)} MB, ${sent} pages for sent links${plain ? ' (plain, not minified)' : ''}`);
