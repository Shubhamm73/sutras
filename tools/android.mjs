// Makes the next version of the Android app: node tools/android.mjs "What's new, in one line" [--build N] [--out FOLDER]
// Builds on this Mac (never in GitHub Actions), signs with the Sutras key, which lives outside the repository, raises the build number, checks that
// the key is the one of the last release and of .well-known/assetlinks.json, and writes downloads/sutras-android.apk and .json. docs/ANDROID.md.
import {readFileSync, writeFileSync, existsSync, copyFileSync, mkdirSync, statSync, readdirSync} from 'node:fs';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join, dirname, relative} from 'node:path';
import {homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = m => { console.error('ERROR ' + m); process.exit(1); };
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const news = process.argv[2]; if (!news || news.startsWith('--') || news.length > 120) fail('say what is new in one line of at most 120 letters: node tools/android.mjs "…"');
const out = arg('--out') || join(root, 'downloads'), APK = join(out, 'sutras-android.apk'), JSN = join(out, 'sutras-android.json');
const first = (...a) => a.find(x => x && existsSync(x));
const SDK = first(process.env.ANDROID_HOME, '/opt/homebrew/share/android-commandlinetools', join(homedir(), 'Library/Android/sdk')) || fail('no Android SDK: set ANDROID_HOME');
const JAVA = first(process.env.JAVA_HOME, '/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home') || fail('no Java 17: set JAVA_HOME');
const KEY = process.env.SUTRAS_KEY_DIR || join(homedir(), 'Sutras-signing-key');
if (!existsSync(join(KEY, 'sutras-release.jks'))) fail('the signing key is not in ' + KEY + '. Never make a new one: bring back the copy, or no phone can take the update');
if (!relative(root, KEY).startsWith('..')) fail('the key must stay outside the repository');
const last = existsSync(JSN) ? JSON.parse(readFileSync(JSN, 'utf8')) : null, was = last ? +last.build : 0;
const build = arg('--build') ? +arg('--build') : was + 1;
if (!(Number.isInteger(build) && build > was)) fail(`build ${arg('--build')} is not higher than the last one, ${was}: phones would refuse it`);
const version = '1.' + (build - 1), env = {...process.env, ANDROID_HOME: SDK, JAVA_HOME: JAVA, SUTRAS_KEY_DIR: KEY, SUTRAS_BUILD: String(build), SUTRAS_VERSION: version};
const tools = join(SDK, 'build-tools', readdirSync(join(SDK, 'build-tools')).sort().pop());
const print = f => /certificate SHA-256 digest: ([0-9a-f]{64})/.exec(execFileSync(join(tools, 'apksigner'), ['verify', '--print-certs', f], {env, encoding: 'utf8'}))?.[1] || fail('not signed: ' + f);

console.log(`building Sutras ${version} (build ${build})`);
const g = spawnSync(process.env.SUTRAS_GRADLE || join(root, 'android/gradlew'), ['--no-daemon', '-q', 'assembleRelease'], {cwd: join(root, 'android'), env, encoding: 'utf8', maxBuffer: 1 << 28});
if (g.status !== 0) { console.error(g.stdout + g.stderr); fail('the build stopped'); }
const made = join(root, 'android/app/build/outputs/apk/release/app-release.apk');
const what = execFileSync(join(tools, 'aapt2'), ['dump', 'badging', made], {encoding: 'utf8'}).split('\n')[0];
if (!what.includes("name='app.sutras.shell'") || !what.includes(`versionCode='${build}'`)) fail('this is not the build that was asked for: ' + what);
const cert = print(made);
if (existsSync(APK) && print(APK) !== cert) fail('the last release was signed with another key. No phone would take this update');
const links = JSON.parse(readFileSync(join(root, '.well-known/assetlinks.json'), 'utf8'))[0].target.sha256_cert_fingerprints.map(x => x.replace(/:/g, '').toLowerCase());
if (!links.includes(cert)) fail('.well-known/assetlinks.json names another key: ' + links);
mkdirSync(out, {recursive: true}); copyFileSync(made, APK);
const o = {build, version, sha256: createHash('sha256').update(readFileSync(APK)).digest('hex'), size: statSync(APK).size, new: news};
writeFileSync(JSN, JSON.stringify(o) + '\n');
console.log(`ready: ${relative(root, APK)}, ${(o.size / 1e6).toFixed(1)} MB, sha256 ${o.sha256}, the same key as before`);
