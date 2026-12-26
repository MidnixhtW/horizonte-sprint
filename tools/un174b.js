/* un174b: pixel icons and pad keycaps. Late build step after un174a, before un174c/un174d.
   1  One hand-made pixel icon set (16x16, one colour, currentColor, crisp) replaces the emoji and glyphs used as chrome icons
      (menu, HUD, chips, buttons, headers, toasts); garnish emoji go. Content pictures (creatures, people, picture cues, quiz
      options, Spanish lines, the dialogue box) are never touched. Runtime: tools/un174b_rt.js.
   2  Signature: pad prompts drawn as small slate keycaps with a light glyph (every .hz-b glyph, and A/B/X/Y/LB/RB written in
      chrome text become <kbd class="key174b">). Only the screen's primary prompt (the floating A chip) is lamp gold.
   3  The menu door letter tiles become pixel icons.
   No build anchors are edited (CSS + runtime appended before </body>); refuses to apply twice.
   Exports patch(s). Usage: node tools/un174b.js [page.html]   (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="un174b" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'un174b_rt.js'), 'utf8');
/* the check icon as a CSS mask (for #sr164, which re-renders itself and is left out of the runtime walker) */
const CHECK = (RT.match(/check: (\[[^\]]+\])/) || [])[1];
const MASK = (() => { const rows = CHECK ? JSON.parse(CHECK.replace(/'/g, '"')) : []; let d = ''; rows.forEach((r, y) => { let x = 0; while (x < 16) { if (r[x] === '#') { let e = x; while (e < 16 && r[e] === '#') e++; d += 'M' + x + ' ' + y + 'h' + (e - x) + 'v1h' + (x - e) + 'z'; x = e } else x++ } });
  return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="' + d + '"/></svg>') + '")' })();
const P = 'html body:not(#u174b):not(#v174b):not(#w174b):not(#x174b):not(#y174b):not(#z174b):not(#q174b)';
const CSS = `<style id="un174b">
/* pixel icons */
${P} .ico174b{display:inline-block;width:16px;height:16px;flex:none;vertical-align:-3px;margin:0 4px 0 0;color:inherit;font-style:normal;line-height:0}
${P} .ico174b:last-child{margin-right:0}
${P} .ico174b svg{display:block;width:100%;height:100%}
${P} .ico174b.x2{width:32px;height:32px;vertical-align:middle}
${P} .kp174b,${P} .gone174b{display:none!important}
/* hit pips in chrome text: the dots La escalera draws */
${P} .pp174b{display:inline-flex;gap:3px;align-items:center;vertical-align:-1px;line-height:0}
${P} .pp174b i{display:block;width:12px;height:12px;border-radius:50%;background:var(--un-s3,#262c35);border:1px solid var(--un-line2,rgba(230,236,245,.14));box-sizing:border-box}
${P} .pp174b i.on{background:var(--un-gold,#e6b450);border-color:var(--un-gold,#e6b450)}
/* menu door tiles: the icon replaces the letter badge */
${P} .btn.t164.tile174b::before{content:none!important;display:none!important}
${P} .btn.t164.tile174b>.ico174b.x2{display:block;width:32px;height:32px;margin:0 0 8px;color:var(--un-t2,#a9b0ba)}
${P} .btn.t164.tile174b:is(:hover,:focus-visible,.hz-pf)>.ico174b.x2{color:var(--un-gold,#e6b450)}
/* pad prompts as keycaps */
${P} .hz-b,${P} .hz-b.a,${P} .hz-b.b,${P} .hz-b.x,${P} .hz-b.y,${P} .hz-b.sh,${P} .hz-b:not(.a):not(.b):not(.x):not(.y),${P} kbd.key174b{align-items:center;justify-content:center;box-sizing:border-box;min-width:18px!important;width:auto!important;height:18px!important;padding:0 5px!important;margin:0 2px;border-radius:4px!important;background:var(--un-s3,#262c35)!important;background-image:none!important;border:1px solid var(--un-line2,rgba(230,236,245,.14))!important;border-bottom-width:2px!important;color:var(--un-t1,#ece7dc)!important;font:600 12px/1 "Chakra Petch",system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;text-shadow:none!important;box-shadow:none!important;vertical-align:1px;white-space:nowrap;font-variant-numeric:tabular-nums}
${P} kbd.key174b{display:inline-flex;vertical-align:baseline;position:relative;top:-1px}
${P} .hz-b>.ico174b,${P} kbd.key174b>.ico174b{width:12px;height:12px;margin:0;vertical-align:0}
${P} .hz-chip{filter:none!important;text-shadow:none!important}
${P} .hz-chip .hz-b{height:20px!important;min-width:20px!important;font-size:13px!important}
/* the one primary prompt: the floating A chip next to the focused control */
${P} .hz-chip .hz-b.a{background:var(--un-gold,#e6b450)!important;color:var(--un-gold-ink,#1a1408)!important;border-color:var(--un-bg,#0f1216)!important;border-bottom-width:1px!important}
/* a keycap sitting on a gold button keeps the slate cap (gold stays the button's) */
${P} .btn.gold kbd.key174b,${P} .btn.gold .hz-b{background:var(--un-gold-ink,#1a1408)!important;color:var(--un-gold,#e6b450)!important;border-color:rgba(26,20,8,.6)!important}
/* #sr164 «✓ ¿Te acuerdas?»: the glyph (first letter) is hidden, the pixel check is drawn in its place */
${P} #sr164 .st164.ok164{display:inline-block!important;position:relative;padding-left:28px!important}
${P} #sr164 .st164.ok164::first-letter{font-size:0!important;color:transparent!important}
${P} #sr164 .st164.ok164::before{content:"";position:absolute;left:8px;top:50%;width:16px;height:16px;margin-top:-8px;background:currentColor;-webkit-mask:${MASK} center/16px 16px no-repeat;mask:${MASK} center/16px 16px no-repeat}
/* the map's one prompt (X = next step) and the dialogue's advance mark as keycaps */
${P} #obj72 .g72{display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-width:20px!important;width:auto!important;height:20px!important;padding:0 5px!important;border-radius:4px!important;background:var(--un-gold,#e6b450)!important;background-image:none!important;border:1px solid var(--un-bg,#0f1216)!important;color:var(--un-gold-ink,#1a1408)!important;font:600 13px/1 "Chakra Petch",system-ui,sans-serif!important;box-shadow:none!important;text-shadow:none!important}
${P}[data-input=pad] #dlg .nxt{font-size:0!important;color:transparent!important;animation:none!important}
${P}[data-input=pad] #dlg .nxt::after{content:"A";display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:18px;height:18px;padding:0 5px;border-radius:4px;background:var(--un-s3,#262c35);border:1px solid var(--un-line2,rgba(230,236,245,.14));border-bottom-width:2px;color:var(--un-t1,#ece7dc);font:600 12px/1 "Chakra Petch",system-ui,sans-serif}
</style>`;
function patch(s, rt) {
  if (s.includes(MARK) || s.includes('<script id="un174b_rt">')) throw new Error('un174b already applied');
  if (!s.includes('class="hz-b') && !s.includes('hz-b ${')) throw new Error('un174b: no pad glyphs (.hz-b) in this page');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('un174b: no </body>');
  const js = String(rt || RT).replace(/<\/script/gi, '<\\/script');
  s = s.slice(0, i) + CSS + '\n<script id="un174b_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('un174b: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, CSS, MARK, RT };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('un174b ok: ' + s.length + ' -> ' + o.length);
}
