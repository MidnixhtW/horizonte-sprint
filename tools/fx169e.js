/* fx169e (s169 overhaul, package e: game feel and juice). Late step after fx168f (and after fx169a-d when they exist).
   Everything is CSS plus runtime hooks (tools/fx169e_rt.js); there are no string anchors into code other packages touch:
   the runtime extends the base game's `sfx` object, reads the wallet around each answer and chains window.HZscnPost.
   1  Web Audio SFX through the game's own AudioContext and st.sound switch: tick, confirm, back, a chime that climbs with the
      streak, a soft thud, a fanfare (the base sfx.ok / sfx.no / sfx.win are replaced in place; the 60+ call sites get them).
   2  +$N floats by the right choice only when pesos were really paid (no XP, no FP), and the right choice pulses.
   3  A micro shake (transform only) on the wrong pick. 2 and 3 and 7 are off under prefers-reduced-motion.
   4  Flow meter «Ritmo ×N»: right answers in a row heat the card's gold edge; a miss only cools it.
   5  La escalera: a short celebration when a step mark rises or the Nivel letter goes up (Nivel 1B → 1C).
   6  «Repetir fallos» at the end of every scene with misses (fights already end with fx47/fx164a's «Repetir los fallos con calma»).
      The scene's end line drops «+N XP» (XP stays hidden) and floats the pesos it paid.
   7  180 ms screen transitions.
   «¿Seguro?» audit: the only two confirms left guard real loss (Empezar de nuevo; replacing the save with a backup) and stay.
   Every anchor goes through rep() and must match exactly once (only </body> and </head> here). Refuses to apply twice.
   Exports patch(s, rt). Usage: node tools/fx169e.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169e" content="applied">';
const B = 'html body:not(#z169e):not(#y169e)';
const CSS = `<style id="fx169e">
/* 7 screen transition */
@keyframes in169e{from{opacity:.35;transform:translateY(6px)}to{opacity:1;transform:none}}
${B} #view>.in169e{animation:in169e 180ms cubic-bezier(.2,.8,.3,1)}
/* 2 pulse on the right choice, 3 shake on the wrong pick (transform only) */
@keyframes pu169e{0%{transform:scale(1)}40%{transform:scale(1.035)}100%{transform:scale(1)}}
@keyframes sh169e{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(2px)}}
${B} .pu169e{animation:pu169e 300ms cubic-bezier(.2,.8,.3,1)}
${B} .sh169e{animation:sh169e 240ms linear}
/* 2 the +$ float */
@keyframes fl169e{0%{opacity:0;transform:translate(-50%,6px)}20%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-34px)}}
.pop169e{position:fixed;z-index:95;pointer-events:none;font:700 18px var(--ui,"Chakra Petch",system-ui,sans-serif);color:var(--gold,#f0b429);text-shadow:0 1px 2px rgba(0,0,0,.7);white-space:nowrap;animation:fl169e 900ms cubic-bezier(.2,.8,.3,1) forwards}
/* 4 the flow meter */
${B} .heat169e{border-color:rgba(240,180,41,calc(.25 + .55*var(--heat169e,0)))!important;box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05)),0 0 0 1px rgba(240,180,41,calc(.35*var(--heat169e,0))),0 0 calc(22px*var(--heat169e,0)) rgba(240,180,41,calc(.3*var(--heat169e,0)))!important;transition:box-shadow 180ms ease-out,border-color 180ms ease-out}
#flow169e{position:fixed;z-index:60;display:flex;align-items:center;gap:6px;padding:2px 9px;border-radius:999px;background:var(--s2,#1c2230);border:1px solid var(--line2,rgba(255,255,255,.16));box-shadow:var(--sh,0 8px 24px rgba(0,0,0,.35));pointer-events:none;font:600 12px/1.4 var(--ui,"Chakra Petch",system-ui,sans-serif);color:var(--gold2,#ffd36b)}
#flow169e[hidden]{display:none}
#flow169e .tr169e{display:block;width:48px;height:7px;border-radius:7px;background:var(--s3,#262d3d);overflow:hidden}
#flow169e .tr169e b{display:block;height:100%;border-radius:7px;background:var(--gold,#f0b429);transition:width 180ms ease-out}
/* 5 La escalera celebration */
@keyframes ce169e{0%{opacity:0;transform:translate(-50%,-8px)}12%{opacity:1;transform:translate(-50%,0)}85%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}
.cel169e{position:fixed;left:50%;top:88px;z-index:96;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:220px;max-width:min(92vw,460px);padding:10px 18px;text-align:center;
  background:var(--glass,rgba(15,18,26,.82));border:1px solid var(--line2,rgba(255,255,255,.16));border-radius:var(--r,12px);box-shadow:var(--sh,0 8px 24px rgba(0,0,0,.35)),var(--hi,inset 0 1px 0 rgba(255,255,255,.05));
  font-family:var(--ui,"Chakra Petch",system-ui,sans-serif);color:var(--ink,#e9edf5);animation:ce169e 1400ms ease-out forwards}
.cel169e.big169e{border-color:rgba(240,180,41,.55);animation-duration:1900ms}
.cel169e b{font-size:18px;color:var(--gold2,#ffd36b)}
.cel169e.big169e b{font-size:22px}
.cel169e .es169e{font-size:14px;color:var(--ink,#e9edf5)}
.cel169e .en154{font-size:12px;color:var(--ink2,#aab3c5)}
/* 6 Repetir fallos */
${B} #rf169e .en154{display:block;font-size:12px;color:var(--ink2,#aab3c5);font-weight:400}
@media (prefers-reduced-motion: reduce){
  ${B} #view>.in169e,${B} .pu169e,${B} .sh169e{animation:none}
  .pop169e{animation:none;opacity:1;transform:translate(-50%,0)}
  .cel169e{animation:none}
  ${B} .heat169e,#flow169e .tr169e b{transition:none}
}
</style>`;
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169e: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169e: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx169e: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx169e: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx169e: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx169e_rt">') || s.includes('<style id="fx169e">')) throw new Error('fx169e already applied');
  if (!s.includes('<script id="fx168f_rt">')) throw new Error('fx169e: run after fx168f');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169e: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169e_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169e already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx169e_rt.js'), 'utf8')));
  console.log('fx169e ok');
}
