/* Design-system pass (review item 7), run on the built page before the audio is added.
   1 The page's own <style> blocks in <body> become one stylesheet (same order, so the cascade is unchanged).
   2 Font sizes, corner radii and layer (z-index) values snap to one small scale each.
   3 Near-duplicate CSS colors (closer than 10 RGB units) collapse to the most used one.
   4 Shared tokens on :root, one strong focus ring for the controller, and a short pop on a right answer. */
const FS = { '7': 8, '9': 10, '10.5': 10, '11': 12, '11.5': 12, '12.5': 12, '17': 18, '17.5': 18, '19': 20, '21': 20, '22': 24, '23': 24, '26': 28, '30': 28 };
const RAD = { '2': 4, '3': 4, '10': 8, '14': 12, '18': 16, '22': 20, '24': 20 };
const Z = { '9000': 900, '9500': 950, '99990': 990, '99995': 995, '99999': 999 };
const TOKENS = `
:root{--fs-xs:10px;--fs-sm:12px;--fs-md:14px;--fs-base:16px;--fs-lg:18px;--fs-xl:20px;--fs-2xl:24px;--fs-3xl:28px;--fs-4xl:34px;
 --r-sm:4px;--r-md:6px;--r-lg:8px;--r-xl:12px;--r-2xl:16px;--r-3xl:20px;--r-pill:999px;
 --sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-4:16px;--sp-6:24px;--sp-8:32px;
 --z-hud:60;--z-overlay:900;--z-toast:950;--z-top:999;--focus:var(--gold,#f5c542);--dur-fast:120ms;--dur:200ms}
/* one focus ring everywhere, thick enough to read from the couch on the Deck */
body :is(.btn,.opt,.prod,.chip,button,a,[tabindex]):focus-visible{outline:3px solid var(--focus)!important;outline-offset:3px!important}
/* a right answer pops once; a wrong one gives a short nudge */
@keyframes hz45pop{0%{transform:scale(1)}45%{transform:scale(1.045)}100%{transform:scale(1)}}
@keyframes hz45nudge{0%,100%{transform:translateX(0)}30%{transform:translateX(-4px)}60%{transform:translateX(3px)}}
.opts .opt.ok{animation:hz45pop var(--dur) ease-out 1}
.opts .opt.no{animation:hz45nudge var(--dur) ease-out 1}
@media (prefers-reduced-motion:reduce){.opts .opt.ok,.opts .opt.no{animation:none}}
`;
function stats(s) { const u = re => new Set((s.match(re) || []).map(x => x.replace(/\s/g, ''))).size; return { font: u(/font-size:\s*\d+(\.\d+)?px/g), radius: u(/border-radius:\s*\d+px/g), z: u(/z-index:\s*\d+/g), blocks: (s.match(/<style/g) || []).length }; }
const hexRGB = h => { h = h.slice(1); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
function post(s) {
  const parts = s.split(/(data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]+)/);
  let t = parts.filter((p, i) => i % 2 === 0).join('\u0000');
  const before = stats(t);
  /* 1 merge the DOM style blocks in <body> (they all sit before the first script) */
  const headEnd = t.indexOf('</head>'), firstScript = t.indexOf('<script', headEnd);
  const re = /<style[^>]*>([^]*?)<\/style>/g; let m; const dom = [];
  while ((m = re.exec(t)) && m.index < firstScript) if (m.index > headEnd) dom.push({ i: m.index, len: m[0].length, css: m[1] });
  if (dom.length < 2) throw new Error('styles: expected several body style blocks, found ' + dom.length);
  const merged = '<style id="hz-ui">' + dom.map(d => d.css).join('\n') + TOKENS + '</style>';
  for (let k = dom.length - 1; k >= 0; k--) t = t.slice(0, dom[k].i) + (k === 0 ? merged : '') + t.slice(dom[k].i + dom[k].len);
  /* 2 snap sizes, radii and layers */
  t = t.replace(/font-size:(\s*)(\d+(?:\.\d+)?)px/g, (a, sp, n) => FS[n] != null ? 'font-size:' + sp + FS[n] + 'px' : a);
  t = t.replace(/border-radius:(\s*)(\d+)px/g, (a, sp, n) => RAD[n] != null ? 'border-radius:' + sp + RAD[n] + 'px' : a);
  t = t.replace(/z-index:(\s*)(\d+)/g, (a, sp, n) => Z[n] != null ? 'z-index:' + sp + Z[n] : a);
  /* 3 collapse near-duplicate colors inside style blocks */
  const blocks = []; const re2 = /<style[^>]*>([^]*?)<\/style>/g; while ((m = re2.exec(t))) blocks.push(m[1]);
  /* only colors inside declarations (property: value; or }), never id selectors */
  const DECL = /([\w-]+\s*:)([^;{}]*)(?=[;}])/g, HEX = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;
  const cnt = {}; blocks.join('\n').replace(DECL, (a, p, v) => { v.replace(HEX, h => { h = h.toLowerCase(); cnt[h] = (cnt[h] || 0) + 1; }); return a; });
  const reps = [], map = {};
  Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).forEach(h => { const c = hexRGB(h); const r = reps.find(x => Math.hypot(c[0] - x.c[0], c[1] - x.c[1], c[2] - x.c[2]) < 10); if (r) { if (r.h !== h) map[h] = r.h; } else reps.push({ h, c }); });
  const hexBefore = Object.keys(cnt).length;
  t = t.replace(/<style([^>]*)>([^]*?)<\/style>/g, (a, at, css) => '<style' + at + '>' + css.replace(DECL, (d, p, v) => p + v.replace(HEX, h => map[h.toLowerCase()] || h)) + '</style>');
  const after = stats(t);
  console.log('styles: blocks', before.blocks, '->', after.blocks, '| font sizes', before.font, '->', after.font, '| radii', before.radius, '->', after.radius, '| z', before.z, '->', after.z, '| css colors', hexBefore, '->', reps.length);
  const back = t.split('\u0000'); return parts.map((p, i) => i % 2 ? p : back[i / 2]).join('');
}
module.exports = { post };
