/* ---------- light mode: each dark colour's light partner (the build uses the same rule for the styles) ---------- */
const themeSwap=(()=>{
const X = [ // dark lightness -> light lightness, X palette in mind (#000->#fff, #16181c->#f7f9f9, #2f3336->#eff3f4, #71767b->#536471, #e7e9ea->#0f1419)
  [0, 1], [.05, .985], [.1, .965], [.14, .945], [.2, .93], [.27, .86], [.35, .55], [.45, .38], [.55, .37], [.7, .32], [.82, .2], [.9, .09], [1, .07]];
const lerp = (t, x) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) } return t[t.length - 1][1] };
function parse(c) {
  c = c.trim().toLowerCase();
  let m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map(x => x + x).join(''); const n = i => parseInt(h.slice(i, i + 2), 16); return [n(0), n(2), n(4), h.length == 8 ? n(6) / 255 : 1] }
  m = c.match(/^rgba?\(([^)]*)\)$/);
  if (m) { const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); if (p.length < 3 || p.some(isNaN)) return null; return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1] }
  return null;
}
const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx != mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx == r ? (g - b) / d + (g < b ? 6 : 0) : mx == g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6 } return [h, s, l] };
const toRgb = (h, s, l) => { if (!s) return [l, l, l].map(x => Math.round(x * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(x => Math.round(x * 255)) };
const lum = (r, g, b) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b) };
const fmt = (r, g, b, a) => a >= .999 ? '#' + [r, g, b].map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('') : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${+a.toFixed(3)})`;
// how a colour is used decides its partner: fg = text, lines and icons; bg = fills and surfaces; sh = shadows
function themeSwap(c, use) {
  const p = parse(c); if (!p) return c; const [r, g, b, a] = p, [h, s, l] = toHsl(r, g, b);
  if (use == 'sh') return fmt(15, 20, 25, Math.min(.18, a * .3)); // shadows: soft and light
  if (s < .14 || l > .93 || l < .2) { // neutrals, the dark tinted surfaces, and dark ink set on light chips
    if (a < .999) { // see-through neutrals
      if (l > .5) return fmt(15, 20, 25, Math.min(.12, a * .75)); // white glows and hairlines -> soft ink shades
      return use == 'bg' && a >= .6 ? fmt(255, 255, 255, a) : fmt(15, 20, 25, a * .45); // black bars stay frosted, but white; scrims and shades lighten
    }
    const L = lerp(X, l), [r2, g2, b2] = toRgb(.57, l > .5 ? .2 : .1, L); return fmt(r2, g2, b2, 1); // a hint of X's blue-grey
  }
  // colours: keep hue; foreground colours get dark enough to read at >=4.5:1 even on light tinted panels
  if (use == 'bg' && a < .5) return c; // tints stay as they are
  let L = l; if (use == 'fg') { let k = 0; while (k++ < 50 && L > .04) { const [x, y, z] = toRgb(h, s, L); if ((1.05) / (lum(x, y, z) + .05) >= 5.2) break; L = Math.max(.04, L - .02) } }
  else if (use == 'bd') { let k = 0; while (k++ < 40 && L > .06) { const [x, y, z] = toRgb(h, s, L); if ((1.05) / (lum(x, y, z) + .05) >= 3.2) break; L = Math.max(.06, L - .02) } }
  else if (use == 'bg' && l > .75) L = Math.min(l, .72);
  const [x, y, z] = toRgb(h, Math.min(1, s * (L < l ? 1.05 : 1)), L); return fmt(x, y, z, a);
}
return themeSwap})();
/* the app's own colours set from code (topic colours, picture palettes) go through this when light mode is on */
const isLt=()=>document.documentElement.classList.contains('lt');
const TCM=new Map();/* each colour's partner is worked out once, then remembered */
const tc=(c,use)=>{if(!isLt())return c;const k=c+'|'+(use||'fg');let v=TCM.get(k);if(v===undefined){v=themeSwap(c,use||'fg');TCM.set(k,v)}return v};
