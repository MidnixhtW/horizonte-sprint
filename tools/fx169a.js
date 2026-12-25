/* fx169a (s169 overhaul, package a: visual system). Late step after fx168f; packages b, c, d, e run after it and use its tokens.
   The paste's sections 1 and 3 (focus ring): the warm wood-panel look becomes one dark slate look on every screen.
   1  Shared tokens on :root (--s0..--s3, --line, --line2, --gold, --gold2, --ink, --ink2, --ok, --bad, --glass, --r, --r2, --ui, --sh, --hi,
      --ring). Every legacy palette token (hz-ui, palette58, pal72, fx101 wood, fx164f line, visual-polish shadows) is remapped onto them,
      so old rules that read var(--panel) etc. turn slate without being touched.
   2  Components: 1px translucent borders, soft ambient shadows and an inner top highlight replace the stacked double borders
      (3px frame + «0 0 0 3px / 0 0 0 5px» rings) and the fx101 wood bevels on .win, .btn, .opt, .chip, .dlg, .slab, .hcard, .crest, .toast,
      pagers, HUD chips and the overlays. Chrome type (.lbl, .chip, .dlg .who, .loc, buttons, headings) is Chakra Petch; reading text keeps
      Atkinson Hyperlegible. Progress bars are 7px rounded tracks. Locked things are slate glass. The canvas sits in a rounded stage with a
      vignette. :focus-visible is var(--ring) with a 1px lift (no lift under reduced motion).
   3  Head clean-up: the <meta name="claude:viewport-fit-sides"> and the default light-mode style reset (#fff body, color-scheme:light) go.
   Only colours, borders, shadows, radii and fonts change: no display, size or padding rule, so the fit work of s143-s168 stays.
   Specificity: rules use the prefix P = «html body» + four :not(#…169a). A later package that wants to win on the same element uses five
   :not(#…) ids, or the same four after this step (source order). Runtime: tools/fx169a_rt.js (HZtok169a token reader).
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx169a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169a" content="applied">';
const P = 'html body:not(#z169a):not(#y169a):not(#x169a):not(#w169a)';
const R = 'html:root:not(#z169a):not(#y169a):not(#x169a):not(#w169a)';
/* the shared tokens (ov169.md): packages b to e read these, never hard-coded colours */
const TOKENS = {
  s0: '#0c0e14', s1: '#141822', s2: '#1c2230', s3: '#262d3d',
  line: 'rgba(255,255,255,.10)', line2: 'rgba(255,255,255,.16)',
  gold: '#f0b429', gold2: '#ffd36b', ink: '#e9edf5', ink2: '#aab3c5', ok: '#3ecf8e', bad: '#ff6b6b',
  glass: 'rgba(15,18,26,.82)', r: '12px', r2: '8px', ui: '"Chakra Petch",system-ui,sans-serif',
  sh: '0 8px 24px rgba(0,0,0,.35)', hi: 'inset 0 1px 0 rgba(255,255,255,.05)',
  ring: '0 0 0 2px var(--s0),0 0 0 4px var(--gold),0 0 18px rgba(240,180,41,.35)',
};
const tok = Object.entries(TOKENS).map(([k, v]) => `--${k}:${v}!important`).join(';');
/* legacy palette names -> tokens (hz-ui, palette58, pal72, fx101, fx104, fx164f, visual-polish, fx134ui fonts) */
const LEGACY = [
  '--bg:var(--s0)', '--panel:var(--s1)', '--panel2:var(--s2)', '--muted:var(--ink2)', '--frame:var(--line2)',
  /* s172t: --sky stays the warm sand fx126 gave it (#e9c98a); #8cc4ff put light blue back on battle notes («Vuelve luego»), shield / pause popups and body.hd rules */
  '--gold-ink:#1a1405', '--sky:#e9c98a','--good:var(--ok)', '--hp:var(--bad)', '--xp:var(--gold2)',
  '--sig:var(--gold)', '--ochre:var(--gold)', '--terra:var(--s3)', '--wood:var(--s2)', '--line72:var(--line2)', '--line71:var(--line)',
  '--focus:var(--gold)', '--wood0:var(--s0)', '--wood1:var(--s1)', '--wood2:var(--s2)', '--wood3:var(--s3)', '--rim:var(--line2)',
  '--rimd:var(--s0)', '--rim-lt:var(--gold2)', '--gold101:var(--gold)', '--slate:var(--s0)', '--rc:var(--gold)',
  '--bg-gradient:none', '--shadow:var(--sh)', '--shadow-sm:0 4px 12px rgba(0,0,0,.3)',
  '--f-head:var(--ui)', '--f-disp:var(--ui)', '--f-pix:var(--ui)', '--f-body:"Atkinson Hyperlegible",system-ui,sans-serif',
].map(x => x + '!important').join(';');
/* surfaces */
const WIN = 'background:var(--s1)!important;background-image:none!important;border:1px solid var(--line)!important;border-radius:var(--r)!important;box-shadow:var(--sh),var(--hi)!important';
const INNER = 'background:rgba(255,255,255,.025)!important;background-image:none!important;border:1px solid var(--line)!important;border-radius:var(--r2)!important;box-shadow:var(--hi)!important';
const BTN = 'background:var(--s2)!important;background-image:none!important;border:1px solid var(--line2)!important;border-radius:var(--r2)!important;box-shadow:var(--hi)!important;color:var(--ink)!important;font-family:var(--ui)!important;filter:none!important';
const GOLD = 'background:var(--gold)!important;background-image:none!important;border:1px solid var(--gold2)!important;color:#17130a!important;box-shadow:0 4px 12px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.25)!important';
const GLASS = 'background:var(--glass)!important;background-image:none!important;border:1px solid var(--line2)!important;box-shadow:var(--sh),var(--hi)!important;color:var(--ink)!important';
const CHIP = 'background:var(--s2)!important;background-image:none!important;border:1px solid var(--line)!important;border-radius:999px!important;box-shadow:none!important;font-family:var(--ui)!important';
const TRACK = 'height:7px!important;min-height:0!important;padding:0!important;border:0!important;border-radius:999px!important;background:rgba(255,255,255,.08)!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.35)!important;overflow:hidden!important';
const CSS = `<style id="fx169a">
/* 1 tokens + legacy palette remap (vars set on html and body so every old :root / body / body.hd / body.pixmode declaration loses) */
${R},${P},${P}.hd,${P}.pixmode{${tok};${LEGACY};color-scheme:dark}
${R},${P},${P}.hd,${P}.pixmode{--line:rgba(255,255,255,.10)!important}
html:not(#z169a),${P}{background:radial-gradient(120% 90% at 50% 0%,#151a26 0%,var(--s0) 62%) fixed var(--s0)!important;color:var(--ink)!important}
${P}::before{background:var(--s0)!important}
/* 2 windows and inner cards */
${P} :is(.win,.win.alt,.tz-card,.arena,#obj72,#card116,.deal,.prod,.s133card,.p129card){${WIN}}
${P} .win :is(.win,.win.alt){${INNER}}
${P} #view{background:transparent!important;background-image:none!important;border-radius:var(--r)!important;box-shadow:none!important}
${P} #world .hud.win{background:rgba(20,24,34,.92)!important}
/* buttons and answer options */
${P} :is(.btn,.opt,.seg button,.bet,.hz157bar .hz157p,.hz157bar .hz157n,.dpad button){${BTN}}
${P} :is(.btn,.opt):not(:disabled):hover{background:var(--s3)!important;border-color:rgba(255,255,255,.22)!important}
${P} :is(.btn,.opt):not(:disabled):active{transform:translateY(1px)!important}
${P} :is(.btn,.opt,.chip,.hz157p,.hz157n){transition:background-color .15s ease,border-color .15s ease,box-shadow .15s ease,transform .15s ease!important}
${P} :is(.btn.gold,.btn.primary,#hudNext.gold){${GOLD}}
${P} :is(.btn.gold,.btn.primary,#hudNext.gold):not(:disabled):hover{background:var(--gold2)!important}
${P} :is(.btn.gold,.btn.primary,#hudNext.gold) :is(.hz-gl,.small,.muted,.en154,.k72,small){color:#3a2c05!important;opacity:1!important}
/* small gold buttons in a row read as accents, not as a second primary */
${P} #view .btn.sm.gold:not(.wide),${P} #view .btn.gold.q71{background:var(--s2)!important;border:1px solid rgba(240,180,41,.55)!important;color:var(--gold2)!important;box-shadow:var(--hi)!important}
${P} #view :is(.btn.sm.gold:not(.wide),.btn.gold.q71) :is(.hz-gl,.small,.muted,.en154){color:var(--ink2)!important}
${P} .btn:disabled,${P} .opt:disabled{filter:none!important;opacity:.5}
${P} .opt.ok,${P} .opt.good{background:rgba(62,207,142,.14)!important;border-color:var(--ok)!important}
${P} .opt.no,${P} .opt.bad{background:rgba(255,107,107,.12)!important;border-color:var(--bad)!important}
${P} :is(.orb,.opt .k){background:rgba(255,255,255,.06)!important;border:1px solid var(--line2)!important;color:var(--gold2)!important;font-family:var(--ui)!important;box-shadow:none!important}
/* chips, labels, speaker names, place tags: Chakra Petch, no pixel font, no tracked caps */
${P} :is(.chip,.ptag,.pown,.tchip){${CHIP}}
${P} .chip.gold,${P} #hzTop .tchip.gold{color:var(--gold2)!important;border-color:rgba(240,180,41,.45)!important}
${P} #cp124chip.pri125{${GOLD}}
${P} .cashpill{background:var(--s2)!important;background-image:none!important;color:var(--gold2)!important;border:1px solid rgba(240,180,41,.45)!important;border-radius:999px!important;box-shadow:var(--hi)!important;font-family:var(--ui)!important}
/* Las Tierras keeps its own map, but its type and gold follow the tokens (no Cinzel, no glowing titles) */
${P} #tz-root{--tzg:var(--gold)!important;--tzg2:var(--gold2)!important;--tzd:var(--s0)!important;--tzf:var(--ui)!important}
${P} #tz-root :is(h1,h2,h3,.tz-title,.tz-sub){text-shadow:none!important}
${P} .chip.good{color:var(--ok)!important;border-color:rgba(62,207,142,.45)!important}
${P} .chip.bad{color:var(--bad)!important;border-color:rgba(255,107,107,.45)!important}
${P} :is(.lbl,.chip,.dlg .who,.loc,.btn,.opt,.tchip,.crest,.score,.cashpill,h1.pix,h2.pix,.sh,.a99n){font-family:var(--ui)!important}
${P} :is(.lbl,h2.pix,.sh,.crest){letter-spacing:.02em!important;text-transform:none!important}
${P} #view h1.pix{letter-spacing:.01em!important;-webkit-text-fill-color:currentColor!important;background:none!important;color:var(--ink)!important;text-shadow:none!important}
${P} .lbl{color:var(--ink2)!important}
${P} .score{text-shadow:none!important}
/* button glyph badges (A, B, X, Y keep their pad colours; the rest are slate keys) */
${P} .hz-b.sh,${P} .hz-b:not(.a):not(.b):not(.x):not(.y){background:var(--s3)!important;border-color:var(--line2)!important;color:var(--ink)!important}
/* dialogue, place tag, toast: slate glass */
${P} .dlg{${GLASS};border-radius:var(--r)!important}
${P} .dlg .who{color:var(--gold2)!important}
${P} .dlg .nxt{color:var(--gold2)!important}
${P} :is(.loc,#navloc){${GLASS};border-radius:999px!important}
${P} .toast{${GLASS};border-radius:var(--r)!important}
/* question slab, battle cards, crest, HP plate */
${P} .slab{background:var(--s2)!important;background-image:none!important;border:1px solid var(--line)!important;border-radius:var(--r2)!important;box-shadow:var(--hi)!important;color:var(--ink)!important}
${P} .hcard{background:var(--s2)!important;background-image:none!important;border:1px solid var(--line2)!important;border-radius:var(--r2)!important;box-shadow:0 4px 12px rgba(0,0,0,.35)!important}
${P} .hcard.active{border-color:var(--gold)!important;box-shadow:0 0 0 1px var(--gold),0 6px 18px rgba(240,180,41,.18)!important}
${P} .crest{background:var(--s1)!important;border:1px solid var(--line2)!important;border-top:0!important;color:var(--gold2)!important;box-shadow:var(--sh)!important}
${P} #view .bt>.row #hp163a{background:var(--s2)!important;border:1px solid var(--line2)!important;border-radius:var(--r2)!important;box-shadow:var(--hi)!important;color:var(--ink)!important}
${P} #view .fname{background:var(--s1)!important;border-color:var(--line2)!important}
/* top bar */
${P} #hzTop{background:rgba(12,14,20,.92)!important;border-bottom:1px solid var(--line)!important;box-shadow:0 4px 16px rgba(0,0,0,.25)!important}
${P} #hzTop .tchip{border:1px solid var(--line2)!important;background:var(--s2)!important}
/* progress bars: 7px rounded tracks */
${P} :is(.bar,.fbar,#hzTop .tbar,#view .bt>.row #hp163a .t163a){${TRACK}}
${P} :is(.bar,.fbar,#hzTop .tbar,#hp163a .t163a)>:is(i,b,span,div){border-radius:999px!important;height:100%!important}
${P} .bar>i{background:var(--ok)}
${P} .bar.gold>i,${P} .bar.xp>i{background:var(--gold)!important}
${P} .bar.hp>i,${P} .bar.low>i{background:var(--bad)!important}
/* locked things: slate glass with a 1px line, never a flat brown box or a yellow outline */
${P} :is(.locked,.lock,[aria-disabled="true"].btn,.btn.lk,.u164.lk){background:var(--glass)!important;background-image:none!important;border:1px solid var(--line)!important;box-shadow:none!important;color:var(--ink2)!important}
/* the canvas stage: rounded, no white frame, soft vignette under the dialogue box */
${P} :is(.stage,#stage){border:0!important;border-radius:var(--r)!important;overflow:hidden!important;background:var(--s0)!important;box-shadow:0 0 0 1px var(--line),var(--sh)!important}
${P} #cv{border-radius:0!important}
${P} :is(.stage,#stage)::after{display:none!important}
${P} :is(.stage,#stage)::before{display:block!important;content:""!important;position:absolute!important;inset:0!important;pointer-events:none!important;z-index:auto!important;border-radius:inherit!important;background:radial-gradient(ellipse at center,transparent 58%,rgba(0,0,0,.42) 100%)!important;background-size:100% 100%!important}
/* the touch A button: slate glass with a gold key, not a pink orb */
${P} .abtn{background:var(--s2)!important;border:1px solid var(--line2)!important;color:var(--gold2)!important;box-shadow:var(--sh),var(--hi)!important}
/* focus: one glow ring with a 1px lift (controller first) */
${P} :focus-visible,${P}[data-input="pad"] :focus-visible{outline:none!important;box-shadow:var(--ring)!important}
${P} :is(.btn,.opt,.chip,button.loc):focus-visible{transform:translateY(-1px)!important}
${P} #cv:focus-visible,${P} canvas:focus-visible{box-shadow:none!important}
${P} .hz-pf:not(canvas),${P} :is(#view,#world,#stage) :is(.btn,.opt,.chip,button):is(.hz-pf,:focus-visible):not(.z169a):not(.y169a):not(.x169a):not(.w169a){outline:none!important;box-shadow:var(--ring)!important}
/* XP stays hidden: the reward table's «XP» row (tagged x169a by the runtime) is not shown; +$ and the rest stay */
${P} table.br tr.x169a{display:none!important}
@media (prefers-reduced-motion:reduce){${P} :is(.btn,.opt,.chip,button.loc):focus-visible,${P} :is(.btn,.opt):not(:disabled):active{transform:none!important}${P} :is(.btn,.opt,.chip,.hz157p,.hz157n){transition:none!important}}
</style>`;
/* [old, new] : each old must occur exactly once */
const EDITS = [
  ['<title>Horizonte Sprint</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n', '<title>Horizonte Sprint</title>\n'],
  ['<style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style>',
   '<style>:root{color-scheme:dark;box-sizing:border-box}body{margin:0;padding:0;background:#0c0e14;color:#e9edf5}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style>'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169a: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169a: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx169a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx169a: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx169a: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx169a_rt">') || s.includes('<style id="fx169a">')) throw new Error('fx169a already applied');
  if (!s.includes('<script id="fx168f_rt">')) throw new Error('fx169a: run after fx168f');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, EDITS, TOKENS, P };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169a already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx169a_rt.js'), 'utf8')));
  console.log('fx169a ok');
}
