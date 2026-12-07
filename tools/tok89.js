/* tok89: design-system cleanup (follow-up to the s88 design-system audit).
   Colors: literals left over from the old blue themes become the semantic tokens of the live theme
     (bg, panel, panel2, good, bad, gold, ink, muted); exact token matches become that token. #fff, #000 and one-off
     accents stay. Only plain CSS declarations in <style> blocks and a few quoted JS literals (check borders) change;
     custom-property definitions are left alone so skins (th-neon) still override.
   Radii: one scale (--r-*). Literal px radii on the scale become tokens; var(--radius*) uses move to the --r-* step with
     the same live value, and the old names stay as aliases.
   Font sizes: exact matches only (10,12,14,16,18,20,24,28,34 px) become --fs-*; off-scale sizes stay so no text reflows. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('tok89-applied')) throw new Error('tok89 already applied');
const MAP = {
  bg: ['#090d1e', '#050711', '#070b14'], panel: ['#151d36', '#111827'], panel2: ['#1c2747', '#162036'],
  good: ['#4ad991', '#34d399', '#10b981', '#2ee66b', '#4ade80'], bad: ['#ff6b6b', '#f87171', '#f43f5e', '#fb7185', '#ff3864'],
  gold: ['#ffc93c', '#fbbf24', '#f5b942', '#ffd166', '#f59e0b', '#f5c542', '#ffd23f'], ink: ['#f1f5f9', '#f8fafc', '#f4f1ea'],
  muted: ['#94a3b8', '#a6b0cc', '#8ea4d2', '#9aa7c8'],
  slate: ['#0f172a'], tzg2: ['#f4dc8f'], 'rim-lt': ['#fce09b'], tzd: ['#0b0d14'], tzg: ['#d9b45a']
};
const HEX = {}; for (const k in MAP) for (const h of MAP[k]) HEX[h] = 'var(--' + k + ')';
const RAD = { '4px': 'r-sm', '6px': 'r-md', '8px': 'r-lg', '12px': 'r-xl', '16px': 'r-2xl', '20px': 'r-3xl', '999px': 'r-pill' };
const RVAR = { 'var(--radius-sm)': 'var(--r-sm)', 'var(--radius-md)': 'var(--r-sm)', 'var(--radius-lg)': 'var(--r-sm)', 'var(--radius)': 'var(--r-xl)' };
const FSZ = { '10px': 'fs-xs', '12px': 'fs-sm', '14px': 'fs-md', '16px': 'fs-base', '18px': 'fs-lg', '20px': 'fs-xl', '24px': 'fs-2xl', '28px': 'fs-3xl', '34px': 'fs-4xl' };
const n = { color: 0, radius: 0, font: 0, js: 0 };
function decl(prop, val) {
  if (prop.startsWith('--')) return val;
  if (prop === 'border-radius') {
    for (const k in RVAR) if (val.includes(k)) { val = val.split(k).join(RVAR[k]); n.radius++; }
    return val.replace(/(^|\s)(\d+px)(?=\s|!|$)/g, (m, a, px) => RAD[px] ? (n.radius++, a + 'var(--' + RAD[px] + ')') : m);
  }
  if (prop === 'font-size') return val.replace(/^(\s*)(\d+px)(?=\s|!|$)/, (m, a, px) => FSZ[px] ? (n.font++, a + 'var(--' + FSZ[px] + ')') : m);
  return val.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, h => HEX[h.toLowerCase()] ? (n.color++, HEX[h.toLowerCase()]) : h);
}
// every style block; data URLs (fonts, svg) pass through untouched
s = s.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (all, a, body, z) =>
  a + body.replace(/(url\([^)]*\))|([\w-]+)(\s*:\s*)([^;{}]+)/g, (m, url, p, c, v) => url ? url : p + c + decl(p, v)) + z);
// quoted JS literals used for check borders
for (const [h, t] of [['"#4ad991"', '"var(--good)"'], ['"#ff6b6b"', '"var(--bad)"'], ['"#f5c542"', '"var(--gold)"']]) {
  const c = s.split(h).length - 1; n.js += c; s = s.split(h).join(t);
}
const ALIAS = '<style id="tok89">:root{--radius-sm:var(--r-sm);--radius-md:var(--r-sm);--radius-lg:var(--r-sm);--radius:var(--r-xl)}</style><meta name="tok89-applied" content="1">';
const i = s.lastIndexOf('</head>'); if (i < 0) throw new Error('no head');
s = s.slice(0, i) + ALIAS + s.slice(i);
fs.writeFileSync(F, s);
console.log('tok89 applied', JSON.stringify(n));
