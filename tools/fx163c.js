/* fx163c (s149 one warm theme): fold the stacked look layers into one warm Cartagena wood-panel theme.
   The old <style id="hz-ui"> carried seven competing layers (retro handheld base, tactical glass, neon arcade, RPG arena,
   sleek, 16-bit handheld, HD modern pixel) plus a «Modern Tactical Sci-Fi» body.hd layer (Orbitron, cyan glass), and three
   small blocks right after it (polish-override, shop-art, vector-css) re-declared a navy body.hd palette. This step:
   1. drops the neon arcade layer and every body.th-neon rule (and the JS toggle that set the class),
   2. drops the Orbitron / cyan sci-fi body.hd layer and the PFE-BOY ADVANCE bezel label,
   3. renames the Air Force arena backdrops to Colombian ones (classes only: save keys stay, a small map ar163 turns
      st.arena keys into the new class names) and repaints them: Bocagrande, Tatacoa, Nevado, Bodega, Murallas, Muelle, Cocora,
   4. turns every remaining blue/cyan tint in the theme into its warm twin (red and blue channels swapped for blue-dominant
      colours; arena sky backdrops keep their own colours), and makes body.hd use the wood palette,
   5. merges polish-override + shop-art + vector-css into the end of hz-ui (adjacent, same order), visual-polish + ux-polish,
      and tz72 + tz-onehp + tz-feel, drops ui71's dead navy palette, and the unused Orbitron and Rajdhani font faces.
   Every anchor must match exactly once. Refuses to apply twice. Usage: node tools/fx163c.js [page.html] (default cur/emp.html). */
const fs = require('fs');
const MARK = '<meta name="fx163c" content="applied">';
function cnt(s, a) { return s.split(a).length - 1 }
function rep(s, a, b, n) { const k = cnt(s, a); if (k !== (n || 1)) throw new Error('fx163c: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + String(a).slice(0, 80)); return s.split(a).join(b) }
function reOnce(s, re, b) { const m = s.match(new RegExp(re.source, re.flags.replace('g', '') + 'g')) || []; if (m.length !== 1) throw new Error('fx163c: regex matched ' + m.length + 'x: ' + re.source.slice(0, 80)); return s.replace(re, b) }
function block(s, id) {   /* [start, end) of <style id="id">…</style>, exactly once */
  const open = '<style id="' + id + '">'; if (cnt(s, open) !== 1) throw new Error('fx163c: style #' + id + ' found ' + cnt(s, open) + 'x');
  const a = s.indexOf(open), b = s.indexOf('</style>', a) + 8; return { a, b, open, body: s.slice(a + open.length, b - 8) } }
/* blue-dominant colour -> warm twin (swap red and blue); greens and neutrals stay */
function warmHex(h) { let x = h.slice(1); if (x.length === 3) x = x.split('').map(c => c + c).join(''); if (x.length !== 6) return h;
  const r = parseInt(x.slice(0, 2), 16), g = parseInt(x.slice(2, 4), 16), b = parseInt(x.slice(4, 6), 16);
  if (!(b >= g && b > r + 20)) return h; const t = v => v.toString(16).padStart(2, '0'); return '#' + t(b) + t(g) + t(r) }
function warmCss(css) {
  return css.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, (m, r, g, b) => { r = +r; g = +g; b = +b; return (b >= g && b > r + 20) ? m.replace(/\(\s*\d+\s*,\s*\d+\s*,\s*\d+/, '(' + b + ',' + g + ',' + r) : m })
    .replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, warmHex) }
/* rule-level pass: drop th-neon rules, warm every rule except arena sky backdrops */
function themePass(css) {
  return css.replace(/([^{}]*)\{([^{}]*)\}/g, (m, sel, decl) => {
    const S = sel.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (/th-neon/.test(S)) return '';
    if (/^\.arena(\.[\w-]+)*(\s|\{|$|,)/.test(S) && !/^\.arena\.amini/.test(S)) return m;
    return sel + '{' + warmCss(decl) + '}' }) }
const AR = {   /* new Colombian backdrops (old military class -> new class + art) */
  flightline: ['bocagrande', 'radial-gradient(circle at 74% 30%,#ffd88a 0 7%,rgba(255,216,138,.35) 8%,transparent 20%),linear-gradient(90deg,transparent 0 6%,#3b2416 6% 11%,transparent 11% 15%,#4a2c1a 15% 19%,transparent 19% 81%,#3b2416 81% 86%,transparent 86% 90%,#4a2c1a 90% 95%,transparent 95%) 0 22%/100% 36% no-repeat,linear-gradient(180deg,#f59e4b 0%,#e0703a 30%,#b4532a 50%,#2f6f86 58%,#1d4e63 74%,#e8c98a 82%,#c9a46a 100%)'],
  fob: ['tatacoa', 'radial-gradient(ellipse at 50% 76%,rgba(255,220,170,.32),transparent 58%),radial-gradient(ellipse at 20% 62%,#9a3412 0 9%,transparent 10%),radial-gradient(ellipse at 82% 60%,#7c2d12 0 8%,transparent 9%),linear-gradient(180deg,#fcd9a0 0%,#f2a65a 30%,#c2410c 56%,#9a3412 78%,#5a1d0a 100%)'],
  thule: ['nevado', 'radial-gradient(ellipse at 50% 18%,#ffffff 0 10%,transparent 22%),linear-gradient(160deg,transparent 40%,#e7ecef 40% 52%,transparent 52%) 0 18%/100% 40% no-repeat,linear-gradient(180deg,#9cc3dc 0%,#cfe0ea 38%,#7f8f6a 62%,#4d5a3a 82%,#2f3a24 100%)'],
  hangar: ['bodega', 'radial-gradient(ellipse at 30% -6%,rgba(255,200,120,.55),transparent 40%),radial-gradient(ellipse at 72% -6%,rgba(255,200,120,.45),transparent 40%),repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 3px,transparent 3px 46px),linear-gradient(180deg,#4a2c1a 0%,#3a2216 55%,#6b3a24 82%,#2a170f 100%)'],
  bunker: ['murallas', 'repeating-linear-gradient(0deg,rgba(60,40,25,.35) 0 2px,transparent 2px 22px),repeating-linear-gradient(90deg,rgba(60,40,25,.28) 0 2px,transparent 2px 44px),radial-gradient(ellipse at 50% 76%,rgba(255,214,150,.3),transparent 58%),linear-gradient(180deg,#e6b980 0%,#c99a62 40%,#a87a48 72%,#6b4a2a 100%)'],
  carrier: ['muelle', 'repeating-linear-gradient(90deg,#7a4a2a 0 30px,#5e3820 30px 33px) 0 100%/100% 30% no-repeat,linear-gradient(180deg,#f7c27a 0%,#f2a65a 26%,#3f8fa6 46%,#2a6f86 64%,#1d4e63 100%)'],
  nellis: ['cocora', 'linear-gradient(90deg,transparent 0 18%,#5b3a22 18% 19%,transparent 19% 70%,#5b3a22 70% 71%,transparent 71%) 0 8%/100% 50% no-repeat,radial-gradient(ellipse at 30% 70%,#3f7a3a 0 30%,transparent 31%),radial-gradient(ellipse at 78% 74%,#2f6a32 0 28%,transparent 29%),linear-gradient(180deg,#bcd9e6 0%,#e9e2c4 40%,#6f9a4a 60%,#3f6a2a 100%)'],
};
const POLISH_VARS = /body\.hd \{\s*--f-disp:[\s\S]*?background: radial-gradient\(900px 500px at 50% -10%, #1e293b 0%, var\(--bg\) 70%\) !important;\s*\}/;
const POLISH_NEW = 'body.hd{--f-disp:"Chakra Petch",system-ui,sans-serif;--f-head:"Chakra Petch",system-ui,sans-serif;--f-body:"Chakra Petch",system-ui,sans-serif;--gold-ink:#1a1100}';
/* padrt.js (injected at run time into <head>) draws the shoulder / menu chips in cool slate and its help card in navy: warm them.
   The face-button colours (A green, B red, X blue, Y yellow) stay: they match the controller. Tierras map at Large text ran
   5 px past 800 (the view's 24 px bottom padding under a 752 px map): 12 px there is enough at all three sizes. */
const ZB = 'html body:not(#z163c)';
const EXTRA = `/* fx163c: warm pad chips and help card; Tierras fits 800 px */
${ZB} .hz-b.sh,${ZB} .hz-b:not(.a):not(.b):not(.x):not(.y){background:#4A3222!important;border-color:rgba(255,224,138,.6)!important;color:#F6EEDF!important}
${ZB} .hz-help{background:rgba(18,11,7,.82)!important}
${ZB} .hz-help .card{background:#2A1F1A!important;color:#F6EEDF!important}
${ZB} .hz-help h4{color:#E9B23C!important}
${ZB}:has(#view>#tz-root) #view{padding-bottom:12px!important}
/* Repaso, missed answer at Large text: «Así se dice» + picture + «Esta te la vuelvo a preguntar…» ran 21 px past 800 under the
   top HUD (fx160c only fitted the right-answer state); tighter gaps there */
html body.ts2:not(#z163c) #view>.stack:has(>#chk51):has(#cf48>.win){gap:4px!important}
html body.ts2:not(#z163c) #view>.stack:has(>#chk51) #cf48>.win:has(.small){padding-top:4px!important;padding-bottom:4px!important}
`;
function patch(s) {
  if (s.includes(MARK)) throw new Error('fx163c already applied');
  /* ---------- hz-ui: drop the neon and sci-fi layers, the PFE-BOY label, rename the backdrops ---------- */
  const H = block(s, 'hz-ui'); let T = H.body;
  const cut = (a, b) => { if (cnt(T, a) !== 1 || cnt(T, b) !== 1) throw new Error('fx163c: section anchors ' + a.slice(0, 40)); const i = T.indexOf(a), j = T.indexOf(b); if (j < i) throw new Error('fx163c: section order'); T = T.slice(0, i) + T.slice(j) };
  cut('/* Neon Arcade Cabinet menu theme.', '/* RPG battle arena:');
  /* the body.hd layer keeps its geometry (sizes, padding, radii: later fx steps were tuned on top of them) but loses Orbitron,
     the cyan glass and the backdrop blur; themePass below turns its blue tints warm */
  {
    const a = '/* Modern Tactical Sci-Fi RPG Video Game UI (active in HD mode, default) */', b = ':root{--fs-xs:10px';
    if (cnt(T, a) !== 1 || cnt(T, b) !== 1) throw new Error('fx163c: body.hd layer anchors');
    const i = T.indexOf(a), j = T.indexOf(b); let L = T.slice(i, j);
    L = rep(L, a, '/* HD look (default): warm wood handheld. Geometry only; colours come from the wood palette */');
    L = rep(L, '--f-disp: "Orbitron", "Chakra Petch", system-ui, sans-serif;', '--f-disp: "Chakra Petch", system-ui, sans-serif;');
    L = rep(L, '--f-pix: "Orbitron", "Chakra Petch", system-ui, sans-serif;', '--f-pix: "Chakra Petch", system-ui, sans-serif;');
    L = rep(L, '--f-head: "Orbitron", "Chakra Petch", system-ui, sans-serif;', '--f-head: "Chakra Petch", system-ui, sans-serif;');
    L = rep(L, '--f-body: "Chakra Petch", "Rajdhani", system-ui, sans-serif;', '--f-body: "Chakra Petch", system-ui, sans-serif;');
    L = rep(L, '/* Glassmorphic Tactical HUD Windows */', '/* Windows */');
    L = rep(L, '/* Top Telemetry Bar */', '/* Top bar */');
    L = rep(L, '/* Glowing Modern Video Game Gauges */', '/* Gauges */');
    L = rep(L, '/* Tactical Game Buttons */', '/* Buttons */');
    L = rep(L, '/* Overworld Viewport & Modern Pro-Controller Deck */', '/* Map and controller deck */');
    L = rep(L, '/* Battle Arena & Combat Choice Orbs */', '/* Battle arena and answer orbs */');
    /* the grid lines and glow pools on body.hd: pal72 always paints the body background, so they never showed */
    L = reOnce(L, /\n  background-image:\n    linear-gradient\(rgba\(56, 189, 248, 0\.03\)[\s\S]*?background-attachment: fixed !important;/, '');
    L = L.replace(/\n\s*(-webkit-)?backdrop-filter:[^;]*;/g, '');
    T = T.slice(0, i) + L + T.slice(j);
  }
  T = reOnce(T, /\.pad::before\{content:"[^"]*PFE-BOY ADVANCE"[^}]*\}/, '');
  T = rep(T, 'Arena backdrops sold in the BX Style aisle. Boss, Clinic, and Golden fights tint them', 'Arena backdrops from Cartagena and the rest of Colombia. Boss, Clinic, and Golden fights tint them');
  T = rep(T, 'edge-lit panels, BX storefront cards.', 'edge-lit panels, storefront cards.');
  T = rep(T, '/* BX storefront */', '/* Storefront */');
  T = rep(T, 'Single committed night-blue look.', 'One warm wood-panel look (Cartagena).');
  T = rep(T, 'Visual layer: tactical glass HUD over the retro arcade base.', 'Visual layer: warm panels over the retro base.');
  T = rep(T, 'a 16-bit tactical handheld.', 'a 16-bit handheld.');
  for (const [old, [nu, art]] of Object.entries(AR)) {
    T = reOnce(T, new RegExp('\\.arena\\.ar-' + old + '\\{background:[^}]*\\}'), '.arena.ar-' + nu + '{background:' + art + '}');
    T = T.split('.ar-' + old + ' ').join('.ar-' + nu + ' ');   /* e.g. .arena.ar-thule .arena-floor */
    if (cnt(T, 'ar-' + old)) throw new Error('fx163c: ar-' + old + ' still in hz-ui') }
  T = themePass(T);
  /* backdrop blurs: the handheld layer already forces backdrop-filter:none on every element, so these never drew */
  if (!T.includes('*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}')) throw new Error('fx163c: global blur kill missing');
  T = T.replace(/(-webkit-)?backdrop-filter:\s*blur\([^;}]*;?/g, '');
  /* ---------- polish-override + shop-art + vector-css: warm body.hd, then fold into hz-ui ---------- */
  const P = block(s, 'polish-override'), SA = block(s, 'shop-art'), V = block(s, 'vector-css');
  if (!(P.b <= SA.a && SA.b <= V.a && /^\s*$/.test(s.slice(P.b, SA.a)) && /^\s*$/.test(s.slice(SA.b, V.a)))) throw new Error('fx163c: polish-override/shop-art/vector-css no longer adjacent');
  /* nothing may style the page between hz-ui and polish-override, so appending keeps the cascade order */
  if (/<style\b|<link\b/i.test(s.slice(H.b, P.a))) throw new Error('fx163c: a stylesheet sits between hz-ui and polish-override');
  let PB = reOnce(P.body, POLISH_VARS, POLISH_NEW);
  PB = rep(PB, '/* 1. Kill expensive multi-layer backdrop blurs & Orbitron AI-dashboard styling */', '/* warm panels: no backdrop blur, one wood palette (the colours come from pal72) */');
  PB = warmCss(PB);
  T = T.replace(/\s*$/, '\n') + '/* ===== folded in by fx163c: polish-override ===== */' + PB + '\n/* shop-art */' + warmCss(SA.body) + '\n/* vector-css */' + warmCss(V.body) + '\n' + EXTRA;
  s = s.slice(0, P.a) + s.slice(V.b);
  const H2 = block(s, 'hz-ui'); s = s.slice(0, H2.a) + H2.open + T + '</style>' + s.slice(H2.b);
  /* ---------- visual-polish + ux-polish ---------- */
  const VP = block(s, 'visual-polish'), UP = block(s, 'ux-polish');
  if (!(VP.b <= UP.a && /^\s*$/.test(s.slice(VP.b, UP.a)))) throw new Error('fx163c: visual-polish/ux-polish not adjacent');
  s = s.slice(0, VP.a) + VP.open + warmCss(VP.body) + '\n/* ux-polish */' + warmCss(UP.body) + '</style>' + s.slice(UP.b);
  /* ---------- tz72 + tz-onehp + tz-feel ---------- */
  const Z1 = block(s, 'tz72'), Z2 = block(s, 'tz-onehp'), Z3 = block(s, 'tz-feel');
  if (!(Z1.b <= Z2.a && Z2.b <= Z3.a && /^\s*$/.test(s.slice(Z1.b, Z2.a) + s.slice(Z2.b, Z3.a)))) throw new Error('fx163c: tz72 group not adjacent');
  s = s.slice(0, Z1.a) + Z1.open + Z1.body + '\n/* tz-onehp */' + Z2.body + '\n/* tz-feel */' + Z3.body + '</style>' + s.slice(Z3.b);
  /* ---------- ui71: its navy palette and background are always overridden by pal72 ---------- */
  s = reOnce(s, /(<style id="ui71">\s*):root\{--bg:#070B14;[^}]*\}\s*html body\{background:radial-gradient\(ellipse at 50% -10%,#14203d 0%,var\(--bg\) 60%\) fixed!important;color:var\(--ink\)\}/, '$1html body{color:var(--ink)}');
  /* ---------- fonts: Orbitron and Rajdhani faces are unused now ---------- */
  for (const f of ['Orbitron', 'Rajdhani']) {
    const re = new RegExp('@font-face\\{font-family:"' + f + '";src:url\\(data:font/ttf;base64,[A-Za-z0-9+/=]+\\) format\\("truetype"\\);font-weight:[^;]+;font-display:block\\}\\s*', 'g');
    const k = (s.match(re) || []).length; if (k !== 2) throw new Error('fx163c: ' + f + ' faces ' + k + 'x');
    s = s.replace(re, '');
    if (cnt(s, f)) throw new Error('fx163c: ' + f + ' still referenced') }
  /* ---------- JS: th-neon class gone; arena keys -> Colombian class names ---------- */
  s = rep(s, 'document.body.classList.toggle("th-neon",st.theme.ui==="neon"&&!!st.retro);', '');
  s = rep(s, 'body.classList.remove("th-neon");', '');
  s = rep(s, 'const ARENAS={classic:', 'const AR163={flightline:"bocagrande",fob:"tatacoa",thule:"nevado",hangar:"bodega",carrier:"muelle",nellis:"cocora",bunker:"murallas"},ar163=k=>"ar-"+(AR163[k]||k);\nconst ARENAS={classic:');
  s = rep(s, '"ar-"+st.arena+(b.golden', 'ar163(st.arena)+(b.golden');
  s = rep(s, '${k==="classic"?"":"ar-"+k}', '${k==="classic"?"":ar163(k)}');
  s = rep(s, '"tint-boss ar-bunker":"ar-"+(["flightline","fob","jungle","canyon","storm","hangar","moon","volcano"][sp.f%8])', '"tint-boss ar-murallas":"ar-"+(["bocagrande","tatacoa","jungle","canyon","storm","bodega","moon","volcano"][sp.f%8])');
  const i = s.indexOf('</head>'); if (i < 0) throw new Error('fx163c: no </head>');
  return s.slice(0, i) + MARK + '\n' + s.slice(i);
}
module.exports = { patch, warmCss, AR };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (!s.includes('<meta name="fx162c"')) throw new Error('fx163c: run after fx162c');
  const o = patch(s); fs.writeFileSync(f, o);
  console.log('fx163c ok: ' + s.length + ' -> ' + o.length + ' bytes (' + (s.length - o.length) + ' removed)');
}
