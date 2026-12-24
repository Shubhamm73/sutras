// Makes the folder that visitors are served: node tools/publish.mjs [--out dist] [--plain]
// Only the files the app needs go in it (the page, the offline worker, the manifest, icons, fonts, the day files, the timeless
// library and the privacy page). The rules, the checker, scripts, src/, mockups, labs and workflows stay in the repository.
// The page's scripts and styles and sw.js are minified (comments removed, names shortened) unless --plain is given; the
// repository keeps the readable code. Browser code can never be fully hidden; this only makes it hard to read and smaller.
// Needs esbuild (npm i --no-save esbuild) unless --plain. Used by .github/workflows/deploy.yml (Deploy to Cloudflare).
import {readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, existsSync} from 'node:fs';
import {join, dirname, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const out = join(root, arg('--out', 'dist'));
const plain = process.argv.includes('--plain');
const fail = m => { console.error('ERROR ' + m); process.exit(1); };
if (relative(root, out).startsWith('..') || out === root) fail('--out must be a folder inside the repository');

/* exactly what visitors get; anything not named here is never published */
const FILES = ['index.html', 'sw.js', 'manifest.webmanifest', 'privacy.html', 'icon.svg',
  ...readdirSync(root).filter(f => /^icon[-a-z0-9]*\.png$/.test(f))];
const FOLDERS = ['fonts', 'data', 'lib'];
for (const f of [...FILES, ...FOLDERS]) if (!existsSync(join(root, f))) fail('missing ' + f);

rmSync(out, {recursive: true, force: true}); mkdirSync(out, {recursive: true});
for (const f of FILES) cpSync(join(root, f), join(out, f));
for (const d of FOLDERS) cpSync(join(root, d), join(out, d), {recursive: true});
/* the app uses two type families since the minimal look (G24, 22 Dec): Inter and the Devanagari face. The other fonts stay in
   fonts/ for scripts/og_image.py (the shared link's picture) but are not served */
const UNSERVED_FONTS = ['anybody-latin', 'bricolage-latin', 'caveat-latin', 'cormorant-italic-latin', 'cormorant-italic-latin-ext',
  'fraunces-latin', 'fraunces-italic-latin', 'newsreader-latin', 'space-grotesk-latin'];
for (const f of UNSERVED_FONTS) rmSync(join(out, 'fonts', f + '.woff2'), {force: true});

/* fresh copies of the page, the worker and the day files on every visit, as GitHub Pages gave them (max 10 minutes there);
   the app's own offline copy (sw.js) is what makes it open without the network */
writeFileSync(join(out, '_headers'), [
  '/', '/index.html', '/sw.js', '/manifest.webmanifest', '/data/*', '/lib/*'
].map(p => p + '\n  Cache-Control: no-cache').join('\n')
  /* a post's light carries its own fingerprint in its name, so a copy is good for ever (the day's index beside it is not) */
  + '\n/data/lights/:day/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n');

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
console.log(`published folder ${relative(root, out)}: ${all.length} files, ${(bytes / 1048576).toFixed(1)} MB${plain ? ' (plain, not minified)' : ''}`);
