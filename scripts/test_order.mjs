// The order a listener really gets: thousands of readers with tastes of their own, on every day of the new kind and on made-up ones. After a sad
// post never a light, tense or sad one, and nothing light until two have passed. It runs the app's own choice (src/js/22-choose.js).
// node scripts/test_order.mjs [DATE ...]
import {readFileSync, readdirSync} from 'node:fs';
const src = readFileSync('src/js/22-choose.js', 'utf8').split('const followed=')[0], mem = readFileSync('src/js/21-memory.js', 'utf8'), COUNT = /COUNT=\{[^}]*\}/.exec(mem + readFileSync('src/js/20-data.js', 'utf8') + src);
const hash = s => { let h = 5381; for (const c of String(s)) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h; };
const need = {hash, COUNT: {shloka: 1, shastra: 1, man: 1, shayari: 1, poem: 1, book: 1, saying: 1, people: 1, ai: 1, sport: 1, power: 1, news: 1, world: 3}, COUNT12: {}, followed: () => false};
const make = (likes, fond, ST) => new Function('hash', 'COUNT', 'COUNT12', 'followed', 'likes', 'fond', 'ST', src + ';return{choose,order}')(need.hash, need.COUNT, need.COUNT12, need.followed, likes, fond, ST);
let bad = 0, n = 0, seen = 0, rnd = (s => () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)(7);
const OLD = {thinkers: 'book', science: 'world', cricket: 'sport'}, days = readdirSync('data').filter(f => /^day-20\d\d-\d\d-\d\d\.json$/.test(f)).map(f => JSON.parse(readFileSync('data/' + f, 'utf8'))).filter(d => d.fmt == 3 && (!process.argv[2] || process.argv.slice(2).includes(d.date))).slice(-12);
const list = days.map(d => [d.date, d.posts.map(p => ({id: 'p:' + p.key, sub: OLD[p.sub] || p.sub, mood: p.mood, k15: true}))]);
if (!process.argv[2]) for (const [name, P] of [...list]) for (const sad of [1, 2]) for (let k = 0; k < 6; k++) { // a sad post anywhere, two of them, and as few gentle ones as the checker allows
  const Q = P.map(p => ({...p, mood: p.mood == 'grim' ? 'calm' : p.mood})); if (Q.length < 18) continue; for (let i = 0; i < sad; i++) Q[Math.floor(rnd() * Q.length)].mood = 'grim';
  const least = Q.length - 15 + 2 * sad; for (let i = 0; i < Q.length && Q.filter(p => /calm|warm/.test(p.mood)).length > least; i++) { const g = Q.filter(p => /calm|warm/.test(p.mood)); g[Math.floor(rnd() * g.length)].mood = 'light'; } list.push([`${name}, made up ${sad}.${k}`, Q]); }
for (const [name, P] of list) for (let r = 0; r < 60; r++) {
  const T = Object.fromEntries(P.map(p => [p.id, rnd() * 12 - 6])), F = Object.fromEntries(P.map(p => [p.sub, rnd() * 10])), ST = {taste: {n: r % 4 ? 20 : 0, w: {}, s: {}}, read: {}, days: {}};
  const L = make(p => T[p.id], s => F[s] || 0, ST).choose(P, name + r); n++; if (L.some(p => p.mood == 'grim')) seen++;
  L.forEach((p, i) => { const q = L[i - 1], z = L[i - 2]; if (q && q.mood == 'grim' && !/calm|warm/.test(p.mood) || z && z.mood == 'grim' && p.mood == 'light' || !i && p.mood == 'grim') { bad++; if (bad < 6) console.log(`${name}: ${L.map(x => x.mood).join(' ')}`); } }); }
console.log(`${n} readers, ${seen} with a sad post in their day, ${bad} meet a joke or another weight right after it`); process.exit(bad ? 1 : 0);
