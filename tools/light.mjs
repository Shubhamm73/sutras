// Light mode, made from the dark styles at build time, so it can never fall behind them.
// Every rule that sets a colour gets a twin under html.lt with that colour turned into its light-mode partner:
// black surfaces become white, light text becomes near-black ink (the X light palette), white glows become soft
// grey shades, and bright accents are darkened just enough to read on white. Rules without colours are left alone.
// Text on a fixed bright fill (a yellow pill, a blue chip) keeps its dark-mode colour, white or black, because the fill stays.
import {readFileSync} from 'node:fs';
// the colour partners live in the app itself (src/js/00t-theme.js), so the page and this build use one rule
const here = new URL('../src/js/00t-theme.js', import.meta.url);
export const swap = new Function(readFileSync(here, 'utf8') + ';return themeSwap')();
const COL = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{4}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g;
const useOf = prop => /shadow/.test(prop) ? 'sh' : /^(color|fill|stroke|caret-color|outline|text-decoration|-webkit-text-fill-color|column-rule|text-emphasis)/.test(prop) ? 'fg' : /^border/.test(prop) ? 'bd' : 'bg';
function decls(body) { // split a declaration block on ; outside brackets
  const out = []; let d = 0, cur = '';
  for (const ch of body) { if (ch == '(') d++; if (ch == ')') d--; if (ch == ';' && !d) { out.push(cur); cur = '' } else cur += ch }
  if (cur.trim()) out.push(cur); return out;
}
function scope(sel) {
  return sel.split(/,(?![^()]*\))/).map(s => { s = s.trim(); if (!s) return s;
    if (/^:root\b/.test(s)) return s.replace(/^:root/, 'html.lt');
    if (/^html\b/.test(s) && !/\s/.test(s.trim())) return s.replace(/^html/, 'html.lt');
    if (/^html\b/.test(s)) return s.replace(/^html/, 'html.lt');
    if (/^body\b/.test(s) && !/\s/.test(s.trim())) return 'html.lt ' + s;
    return 'html.lt ' + s }).join(',');
}
// walk the stylesheet; @media and @supports blocks are kept, @keyframes are given light twins under a new name
function hsl(c) { c = c.trim().toLowerCase(); let r, g, b, a = 1, m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(x => x + x).join(''); [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); if (h.length == 8) a = parseInt(h.slice(6), 16) / 255 }
  else if ((m = c.match(/^rgba?\(([^)]*)\)$/))) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); [r, g, b] = p; if (p.length > 3) a = p[3] } else return null;
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, s = d ? (l > .5 ? d / (2 - mx - mn) : d / (mx + mn)) : 0; return [0, s, l, a] }
export function light(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0, out = '';
  const kf = new Map();
  const rules = []; const coll = (stop, wrap) => {
    while (i < css.length) {
      const j = css.indexOf('{', i), k = css.indexOf('}', i);
      if (k >= 0 && (j < 0 || k < j)) { i = k + 1; return }
      if (j < 0) { i = css.length; return }
      const head = css.slice(i, j).trim(); i = j + 1;
      if (/^@(media|supports|container|layer)/.test(head)) { coll(true, [...wrap, head]); continue }
      if (/^@(-webkit-)?keyframes/.test(head) || head.startsWith('@')) { let d = 1; const s = i; while (i < css.length && d) { if (css[i] == '{') d++; if (css[i] == '}') d--; i++ }
        if (/keyframes/.test(head)) { const body = css.slice(s, i - 1); const name = head.split(/\s+/)[1]; if (/#[0-9a-f]{3}|rgba?\(/i.test(body))
          kf.set(name, head.replace(name, name + '-lt') + '{' + body.replace(/([^{}]*)\{([^{}]*)\}/g, (_, at, b) => at + '{' + decls(b).map(x => { const m = x.match(/^\s*([\w-]+)\s*:(.*)$/s); return m ? m[1] + ':' + m[2].replace(COL, c => swap(c, useOf(m[1]))) : x }).join(';') + '}') + '}') }
        continue }
      const k2 = css.indexOf('}', i), body = css.slice(i, k2); i = k2 + 1; rules.push({ head, body, wrap });
    }
  };
  coll(false, []);
  // a later rule for the same selector that sets the same property (even to a value with no colour, like none) wins in the dark
  // styles, so only the last one gets a light twin; otherwise an old colour would come back in light mode
  const fam = p => /^background/.test(p) ? 'background' : /^border(-(top|right|bottom|left))?(-color)?$/.test(p) ? 'border' : p;
  const parts = h => h.split(/,(?![^()]*\))/).map(x => x.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const last = new Map();
  rules.forEach(({ head, body, wrap }, i) => { const ps = parts(head); for (const x of decls(body)) { const m = x.match(/^\s*(--[\w-]+|[\w-]+)\s*:/); if (m) for (const q of ps) last.set(wrap.join('@') + '|' + q + '|' + fam(m[1]), i) } });
  rules.forEach(({ head, body, wrap }, ri) => {
    if (/html\.lt\b/.test(head)) return; // rules written for light mode by hand are already light
    for (const part of parts(head)) {
    const got = [];
    const fills = decls(body).map(x => x.match(/^\s*(background(-color)?)\s*:(.*)$/s)).filter(Boolean).flatMap(m => m[3].match(COL) || []);
    const fixed = !decls(body).some(x => /^\s*background(-color)?\s*:.*var\(/s.test(x)); // a fill set by a variable can change in light mode
    const onColour = fills.some(c => { const h = hsl(c); return h && h[3] > .5 && h[1] > .35 && h[2] > .25 && h[2] < .7 });
    for (const x of decls(body)) { const m = x.match(/^\s*(--[\w-]+|[\w-]+)\s*:(.*)$/s); if (!m) continue; const [, prop, val0] = m; const val = val0.trim();
      if (/^animation(-name)?$/.test(prop)) { if (last.get(wrap.join('@') + '|' + part + '|' + fam(prop)) !== ri) continue; let hit = false; const v = val.replace(/[\w-]+/g, w => kf.has(w) ? (hit = true, w + '-lt') : w); if (hit) got.push(prop + ':' + v); continue }
      COL.lastIndex = 0; if (!COL.test(val)) continue; COL.lastIndex = 0;
      const use = prop.startsWith('--') ? (/^--(fg|tx|mu|ac|up|dn|ink|text|txt|sub|dim|hlx|rlx|t\d|c\d)\b/.test(prop) ? 'fg' : 'bg') : useOf(prop);
      if (last.get(wrap.join('@') + '|' + part + '|' + fam(prop)) !== ri) continue;
      got.push(prop + ':' + val.replace(COL, c => { const h = hsl(c); return onColour && use == 'fg' && h && (h[2] > .9 || (h[2] < .1 && fixed)) ? c : swap(c, use) })) }
    const sc = scope(part);
    if (got.length && sc.trim()) { let r = sc + '{' + got.join(';') + '}'; for (const w of [...wrap].reverse()) r = w + '{' + r + '}'; out += r }
  } });
  return out + [...kf.values()].join('');
}
