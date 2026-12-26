/* un174a (s150 un-AI pass, step a: the global chrome). Late build step: runs after dz172a, before un174b/c/d and ui134_check.
   Contract: out/briefs/un174_direction.md. A console-indie menu look (Sea of Stars / Eastward / Cassette Beasts): solid night-slate
   panels with hairline borders, one lamp-gold accent for focus and the primary action, Pixelify Sans for titles / names / big figures,
   Atkinson Hyperlegible for everything else (sentence case, no tracked caps, tabular figures).
   1  :root --un-* tokens (shared by un174b/c/d) and the older fx169a tokens (--s0..--ring, --ui, --f-*) re-pointed at them, so every
      screen already written against var(--s1) etc. follows.
   2  Slop stripped everywhere in the chrome: backdrop blur, glows and coloured shadows, gradient surfaces and gradient text, looping
      pulses on things that are not live, tracked uppercase, pills on non-chips; one radius scale (8 / 12 / 16), one easing curve.
   3  Focus: a 2px gold ring with a 2px slate gap plus a surface step (no glow, no lift). Gold primary buttons get an off-white ring.
   A tiny runtime (tools/un174a_rt.js) exposes HZun174a = {tok(name), ok} and tags the body; no timers, no chance, nothing leaves the page.
   Only CSS overrides: no older step is rewritten, no text changes. Refuses to apply twice; needs dz172a.
   Exports patch(s). Usage: node tools/un174a.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="un174a" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'un174a_rt.js'), 'utf8');
/* 10 id-negations: beats fx169a (4) and fx169b (6) and their #view descendants without touching any older rule */
const P = 'html' + 'abcdefghij'.split('').map(c => ':not(#' + c + '174a)').join('');
const B = P + ' body';
const TOKENS = {
  'un-bg': '#0f1216', 'un-s1': '#161a20', 'un-s2': '#1d222a', 'un-s3': '#262c35',
  'un-line': 'rgba(230,236,245,.08)', 'un-line2': 'rgba(230,236,245,.14)',
  'un-t1': '#ece7dc', 'un-t2': '#a9b0ba', 'un-t3': '#6f7782',
  'un-gold': '#e6b450', 'un-gold-ink': '#1a1408', 'un-good': '#7fb685', 'un-bad': '#d0796b',
  'un-r-ctl': '8px', 'un-r-card': '12px', 'un-r-panel': '16px',
  'un-ease': 'cubic-bezier(.2,.7,.2,1)', 'un-fast': '120ms', 'un-enter': '200ms',
  'un-ring': '0 0 0 2px #0f1216,0 0 0 4px #e6b450', 'un-ring-ink': '0 0 0 2px #0f1216,0 0 0 4px #ece7dc',
  'un-float': '0 8px 24px rgba(0,0,0,.35)',
  'un-ui': '"Atkinson Hyperlegible",system-ui,sans-serif', 'un-disp': '"Pixelify Sans","Atkinson Hyperlegible",sans-serif',
};
const tokCss = Object.entries(TOKENS).map(([k, v]) => '--' + k + ':' + v + '!important').join(';');
/* the fx169a token names (and their legacy aliases, which point at these) now carry the un174 values */
const REMAP = '--s0:var(--un-bg)!important;--s1:var(--un-s1)!important;--s2:var(--un-s2)!important;--s3:var(--un-s3)!important;'
  + '--line:var(--un-line2)!important;--line2:var(--un-line2)!important;--gold:var(--un-gold)!important;--gold2:var(--un-gold)!important;'
  + '--ink:var(--un-t1)!important;--ink2:var(--un-t2)!important;--ok:var(--un-good)!important;--bad:var(--un-bad)!important;'
  + '--glass:var(--un-s1)!important;--r:var(--un-r-card)!important;--r2:var(--un-r-ctl)!important;--ui:var(--un-ui)!important;'
  + '--sh:none!important;--hi:none!important;--ring:var(--un-ring)!important;--gold-ink:var(--un-gold-ink)!important;--sky:var(--un-t2)!important;'
  + '--f-head:var(--un-ui)!important;--f-body:var(--un-ui)!important;--f-disp:var(--un-disp)!important;--f-pix:var(--un-ui)!important;'
  + '--good:var(--un-good)!important;--hp:var(--un-bad)!important;--xp:var(--un-gold)!important;--muted:var(--un-t2)!important;'
  + '--shadow:none!important;--shadow-sm:none!important';
/* chrome surfaces: never a gradient, a glow, a blur */
const PANELS = '.win,.tz-card,.arena,#obj72,.deal,.prod,.s133card,.p129card,.s132shcard,.s132ptcard,.fc164';
const CTLS = '.btn,.opt,.seg button,.bet,.hz157bar .hz157p,.hz157bar .hz157n,.dpad button,.nv169b,.cr172z-card';
const CHIPS = '.chip,.ptag,.pown,.tchip,.cashpill';
const FLOAT = '.dlg,.toast,#card116,.loc,#navloc';
const CSS = `<style id="un174a">
/* un174a: global chrome (tokens, panels, controls, focus, type). See tools/un174a.js and out/briefs/un174_direction.md */
${P},${B},${B}.hd,${B}.pixmode{${tokCss};${REMAP}}
${P},${B}{background:var(--un-bg)!important;background-image:none!important;color:var(--un-t1)!important;font-family:var(--un-ui)!important;font-variant-numeric:tabular-nums}
${B}::before{background:var(--un-bg)!important;background-image:none!important}

/* 1 type: one UI face, one display face; sentence case, no tracking, no text glow */
${B},${B} :is(div,span,p,b,strong,em,i,small,label,li,td,th,a,button,h1,h2,h3,h4,h5,h6,summary,input,select,option,textarea):not(.em76):not(.px134){font-family:var(--un-ui)!important;letter-spacing:normal!important;text-transform:none!important;font-style:normal!important}
${B} :is(#view,#world,#hzTop,#stage,.toast,#card116,.dlg) *{text-shadow:none!important}
${B} :is(h1,h2,h1.pix,h2.pix,.dlg .who,#dlgWho,.crest,.score,.hz157l>b,.lv169b){font-family:var(--un-disp)!important;font-weight:600!important}
${B} #view h1,${B} #view h1.pix{font-size:26px!important;line-height:1.15!important;color:var(--un-t1)!important;-webkit-text-fill-color:currentColor!important;background:none!important}
${B} #view h2,${B} #view h2.pix{color:var(--un-t1)!important;-webkit-text-fill-color:currentColor!important;background:none!important}
${B} #view :is(h1,h2) :is(.en154,.hz-gl,small){font-family:var(--un-ui)!important;font-weight:400!important;color:var(--un-t2)!important;font-size:15px!important}
${B} .score{-webkit-text-fill-color:currentColor!important;background:none!important;color:var(--un-t1)!important}
/* English sub-lines: the secondary role, one step down, never italic, same face */
${B} :is(.en154,.hz-gl,#dlgEn,.en){color:var(--un-t2)!important;font-weight:400!important;font-family:var(--un-ui)!important;opacity:1!important}
${B} :is(.btn.gold,.btn.primary,#hudNext.gold) :is(.en154,.hz-gl,.small,.muted,small,.k72){color:var(--un-gold-ink)!important;opacity:.72!important}
${B} :is(.lbl,.muted,.small){color:var(--un-t2)!important}
${B} :is(.lbl,h2.pix,.sh,.crest,.chip,.tchip,.loc,.who){letter-spacing:normal!important;text-transform:none!important}

/* 2 panels: solid slate, hairline, no shadow; nested cards one step up */
${B} :is(${PANELS}){background:var(--un-s1)!important;background-image:none!important;border:1px solid var(--un-line)!important;border-radius:var(--un-r-panel)!important;box-shadow:none!important}
${B} :is(.win,.fc164) :is(.win,.win.alt,.s132shcard,.s132ptcard,.s133card,.p129card,.deal,.prod){background:var(--un-s2)!important;border-color:var(--un-line)!important;border-radius:var(--un-r-card)!important;box-shadow:none!important}
${B} #view{background:transparent!important;background-image:none!important;box-shadow:none!important}
${B} #world .hud.win{background:var(--un-s1)!important;border-radius:var(--un-r-panel)!important}
${B} :is(.slab,.hcard){background:var(--un-s2)!important;background-image:none!important;border:1px solid var(--un-line)!important;border-radius:var(--un-r-card)!important;box-shadow:none!important}
${B} .hcard.active{border-color:var(--un-gold)!important;box-shadow:none!important}
${B} .crest{background:var(--un-s1)!important;background-image:none!important;border:1px solid var(--un-line)!important;border-top:0!important;color:var(--un-t2)!important;box-shadow:none!important}
${B} #view .fname{background:var(--un-s1)!important;border-color:var(--un-line2)!important;box-shadow:none!important}
${B} #view .twist-note{background:var(--un-s2)!important;background-image:none!important;border:1px solid var(--un-line)!important;border-left:2px solid var(--un-gold)!important;border-radius:var(--un-r-ctl)!important;box-shadow:none!important;color:var(--un-t2)!important}
${B} #view .twist-note :is(b,strong){color:var(--un-t1)!important}
${B} #view .bt>.row #hp163a{background:var(--un-s1)!important;border:1px solid var(--un-line)!important;border-radius:var(--un-r-card)!important;box-shadow:none!important}

/* 3 controls: raised slate, hairline, 8px; hover one surface step; press 1px down */
${B} :is(${CTLS}){background:var(--un-s2)!important;background-image:none!important;border:1px solid var(--un-line2)!important;border-radius:var(--un-r-ctl)!important;box-shadow:none!important;color:var(--un-t1)!important;filter:none!important;text-shadow:none!important;
  transition:background-color var(--un-fast) var(--un-ease),border-color var(--un-fast) var(--un-ease),color var(--un-fast) var(--un-ease),box-shadow var(--un-fast) var(--un-ease),transform var(--un-fast) var(--un-ease)!important}
${B} :is(.btn,.opt,.cr172z-card):not(:disabled):hover{background:var(--un-s3)!important;border-color:rgba(230,236,245,.22)!important}
${B} :is(.btn,.opt,.cr172z-card):not(:disabled):active{transform:translateY(1px)!important}
${B} :is(.btn.gold,.btn.primary,#hudNext.gold){background:var(--un-gold)!important;background-image:none!important;border:1px solid var(--un-gold)!important;color:var(--un-gold-ink)!important;box-shadow:none!important}
${B} :is(.btn.gold,.btn.primary,#hudNext.gold):not(:disabled):hover{background:#edc26a!important;border-color:#edc26a!important}
/* small gold buttons in a row are an accent (gold label + gold hairline), not a second primary */
${B} #view .btn.sm.gold:not(.wide),${B} #view .btn.gold.q71{background:var(--un-s2)!important;border:1px solid rgba(230,180,80,.5)!important;color:var(--un-gold)!important}
${B} #view :is(.btn.sm.gold:not(.wide),.btn.gold.q71) :is(.hz-gl,.small,.muted,.en154){color:var(--un-t2)!important}
${B} :is(.btn,.opt):disabled{opacity:.45!important;filter:none!important}
${B} :is(.opt.ok,.opt.good){background:rgba(127,182,133,.14)!important;border-color:var(--un-good)!important}
${B} :is(.opt.no,.opt.bad){background:rgba(208,121,107,.12)!important;border-color:var(--un-bad)!important}
${B} :is(.orb,.opt .k){background:var(--un-s3)!important;border:1px solid var(--un-line2)!important;color:var(--un-t1)!important;box-shadow:none!important;border-radius:6px!important}
${B} :is(.locked,.lock,[aria-disabled="true"].btn,.btn.lk,.u164.lk){background:var(--un-s1)!important;background-image:none!important;border:1px solid var(--un-line)!important;box-shadow:none!important;color:var(--un-t2)!important}

/* 4 chips (true chips keep the pill), HUD, top bar */
${B} :is(${CHIPS}){background:var(--un-s2)!important;background-image:none!important;border:1px solid var(--un-line)!important;border-radius:999px!important;box-shadow:none!important;color:var(--un-t1)!important}
${B} :is(.chip.gold,.cashpill,#hzTop .tchip.gold,#hCash){color:var(--un-gold)!important;border-color:var(--un-line2)!important}
${B} .chip.good{color:var(--un-good)!important}
${B} .chip.bad{color:var(--un-bad)!important}
${B} #hzTop{background:var(--un-s1)!important;background-image:none!important;border-bottom:1px solid var(--un-line)!important;box-shadow:none!important}
${B} #hzTop #sp126{color:var(--un-t1)!important}
${B} #hRing{box-shadow:none!important}
${B} .nv169b{border-color:var(--un-line2)!important}
${B} .lv169b{color:var(--un-gold)!important}
/* La escalera: the current quest card is marked by a gold hairline only; the level strip marks "now" with a surface step + gold edge (the one gold fill is the next-mission button) */
${B} #view .mi172r.cur172r{border-color:var(--un-gold)!important;box-shadow:none!important}
${B} #view .mi172r.cur172r .tx172r>b{color:var(--un-t1)!important}
${B} #view .zt172r.now{background:var(--un-s3)!important;border-color:var(--un-gold)!important;color:var(--un-t1)!important}
/* progress tracks: squared pixel bars, no inset shadow */
${B} :is(.bar,.fbar,#hzTop .tbar,#view .bt>.row #hp163a .t163a){border-radius:2px!important;background:rgba(230,236,245,.08)!important;box-shadow:none!important}
${B} :is(.bar,.fbar,#hzTop .tbar,#hp163a .t163a)>:is(i,b,span,div){border-radius:2px!important;box-shadow:none!important;background-image:none!important}

/* 5 floating boxes over the map (dialogue, toast, tip card, place tag): solid slate, hairline, the one soft neutral shadow */
${B} :is(${FLOAT}){background:var(--un-s1)!important;background-image:none!important;border:1px solid var(--un-line2)!important;box-shadow:var(--un-float)!important;color:var(--un-t1)!important;outline:none!important}
${B} :is(.dlg,.toast,#card116){border-radius:var(--un-r-card)!important}
${B} :is(.loc,#navloc){border-radius:var(--un-r-ctl)!important;box-shadow:none!important;font-weight:500!important}
${B} .dlg .who,${B} #dlgWho{color:var(--un-gold)!important;font-size:16px!important;font-weight:600!important}
${B}:not([data-input=pad]) .dlg .nxt{color:var(--un-gold)!important}/* fix186B: with a pad un174b hides the ▼ text (0px, transparent) and draws an A keycap; this rule's weight used to win the colour */
${B} .toast{font-weight:400!important}
/* the canvas stage: frameless, a hairline edge (the vignette on the art stays) */
${B} :is(.stage,#stage){border:0!important;border-radius:var(--un-r-card)!important;box-shadow:0 0 0 1px var(--un-line)!important;background:var(--un-bg)!important}
${B} .abtn{background:var(--un-s2)!important;border:1px solid var(--un-line2)!important;color:var(--un-t1)!important;box-shadow:none!important}

/* 6 focus: gold 2px ring with a slate gap plus a surface step; no glow, no lift */
${B} :focus-visible,${B}[data-input="pad"] :focus-visible{outline:none!important;box-shadow:var(--un-ring)!important}
${B} .hz-pf:not(canvas),${B} :is(#view,#world,#stage) :is(.btn,.opt,.chip,button,.cr172z-card):is(.hz-pf,:focus-visible){outline:none!important;box-shadow:var(--un-ring)!important;transform:none!important}
${B} :is(#view,#world,#stage) :is(.btn,.opt,button,.cr172z-card):not(.btn.gold:not(.q71):not(.sm:not(.wide))):not(.primary):is(.hz-pf,:focus-visible){background:var(--un-s3)!important;border-color:rgba(230,180,80,.6)!important}
${B} :is(#view,#world,#stage) :is(.btn.gold:not(.q71):not(.sm:not(.wide)),.btn.primary):is(.hz-pf,:focus-visible){box-shadow:var(--un-ring-ink)!important}
${B} :is(#cv,canvas):is(:focus-visible,.hz-pf){box-shadow:none!important}
${B} .pr134{box-shadow:inset 0 0 0 2px var(--un-gold)!important;background:rgba(15,18,22,.2)!important}

/* 7 motion: no blur anywhere; no looping pulse on things that are not live */
${B},${B} *,${B} *::before,${B} *::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
${B} :is(#gn123chip,.p129shine,.s132shpulse,.hz-pulse,#hudNext){animation:none!important}
${B}.ob96-new #hudNext{box-shadow:none!important}
${B} .nearmiss{animation:none!important}
${B} :is(.btn,.opt):not(:disabled)::before{animation:none!important}
@media (prefers-reduced-motion:reduce){${B} :is(${CTLS}){transition:none!important}${B} :is(.btn,.opt,.cr172z-card):not(:disabled):active{transform:none!important}}
</style>`;
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('un174a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<style id="un174a">') || s.includes('<script id="un174a_rt">')) throw new Error('un174a already applied');
  if (!s.includes('<style id="dz172a">') || !s.includes('<style id="fx169a">')) throw new Error('un174a: run after fx169a and dz172a');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('un174a: no </body>');
  const js = String(rt || RT).replace(/<\/script/gi, '<\\/script');
  s = s.slice(0, i) + CSS + '\n<script id="un174a_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('un174a: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS, MARK, RT, TOKENS, P };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('un174a ok: ' + s.length + ' -> ' + o.length);
}
