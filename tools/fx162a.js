/* fx162a (s148, engagement package A «Sentir el acierto»: answer feel and fiero; audit «Engagement audit (s148)», items A1–A3).
   A1 graded feedback on right answers (gold «¡De memoria!» / small «✔ Bien» / nothing), A2 «Hoy: N de memoria», A3 a full-width fiero banner
   for a «Sin red» boss win and a Parche rank-up. Runtime only (tools/fx162a_rt.js): it listens to HZbus "answer", "p122boss" and "p122" and
   reads st.p122 read-only. No string edits to the game, so no anchors. Refuses to apply twice. Exports patch(s, rt) for the test.
   Run after fx161b. CLI: node tools/fx162a.js [file]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx162a" content="applied">';
const B = 'html body:not(#z162a)';
const CSS = `<style id="fx162a">
${B} #st162a{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:8000;pointer-events:none;isolation:isolate}
${B} #st162a[hidden]{display:none!important}
${B} #st162a .in162a{display:flex;flex-direction:column;align-items:center;gap:2px;background:#2a1d14;color:#f3e6cc;border:3px solid #5a3d28;outline:1px solid rgba(233,178,60,.55);outline-offset:-6px;border-radius:var(--r-sm,4px);padding:8px 18px;box-shadow:0 6px 18px rgba(0,0,0,.45);opacity:0;transform:translateY(-6px) scale(.96);transition:opacity 160ms ease-out,transform 160ms ease-out}
${B} #st162a.on162a .in162a{opacity:1;transform:none}
${B} #st162a.g162a .in162a{border-color:#e9b23c;outline-color:#f5c542;padding:10px 22px}
${B} #st162a.g162a.on162a .in162a{animation:pop162a 260ms cubic-bezier(.2,1.4,.4,1)}
${B} #st162a .h162a{font-size:15px;letter-spacing:0;line-height:1.2}
${B} #st162a.g162a .h162a{font-size:20px;color:#f5c542}
${B} #st162a .n162a{font-size:14px;font-weight:700}
${B} #st162a .en154{font-size:12px;opacity:.85;display:block}
${B} #st162a.calm162a .in162a{transition:none;animation:none!important;transform:none}
${B} #fl162a{position:fixed;inset:0;z-index:7990;pointer-events:none;opacity:0;box-shadow:inset 0 0 0 6px rgba(245,197,66,.85)}
${B} #fl162a.on162a{animation:fl162a 180ms ease-out 1}
${B} .fi162a{position:fixed;inset:0;z-index:8500;display:grid;place-items:center;background:rgba(10,6,2,.72);isolation:isolate}
${B} .fi162a .bd162a{width:100%;max-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:14px;padding:26px 24px;background:#2a1d14;color:#f3e6cc;border-top:4px solid #e9b23c;border-bottom:4px solid #e9b23c;box-shadow:0 0 0 1px #5a3d28,0 14px 40px rgba(0,0,0,.6);text-align:center;animation:in162a 320ms cubic-bezier(.2,1.2,.4,1)}
${B} .fi162a .b162a{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:760px}
${B} .fi162a .kk162a{font-size:14px;font-weight:800;color:#e9b23c;letter-spacing:0}
${B} .fi162a .t162a{font-size:24px;line-height:1.3;margin:4px 0 0;color:#f5c542}
${B} .fi162a .r162a{font-size:19px;margin-top:8px}
${B} .fi162a .s162a{font-size:16px}
${B} .fi162a .en154{font-size:13px;opacity:.8;display:block}
${B} .fi162a #fi162aOk{min-width:240px;min-height:52px;font-size:18px!important;outline:3px solid #f5c542;outline-offset:3px}
${B} .fi162a .pa162a{display:inline-grid;place-items:center;width:24px;height:24px;margin-left:8px;border-radius:50%;background:#1f7a3a;color:#fff;font-size:13px;font-weight:800;vertical-align:middle}
${B} .fi162a.calm162a .bd162a{animation:none}
html body.ts1:not(#z162a) .fi162a .t162a,html body.ts2:not(#z162a) .fi162a .t162a{font-size:22px}
html body.ts1:not(#z162a) .fi162a .bd162a,html body.ts2:not(#z162a) .fi162a .bd162a{gap:8px;padding:16px 20px}
@keyframes pop162a{0%{transform:scale(.8)}60%{transform:scale(1.08)}100%{transform:scale(1)}}
@keyframes fl162a{0%{opacity:0}30%{opacity:1}100%{opacity:0}}
@keyframes in162a{0%{transform:scaleY(.2);opacity:0}100%{transform:none;opacity:1}}
html body.rm147:not(#z162a) #fl162a{display:none!important}
html body:not(#z162a):has(#fi162a) #toast126,html body:not(#z162a):has(#fi162a) .toast{visibility:hidden!important}
</style>`;
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx162a: runtime must not use chance');
  new Function(rt);
  if (s.includes('<style id="fx162a">')) throw new Error('fx162a already applied');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx162a: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx162a_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx162a already applied');
  if (!s.includes('<meta name="fx161b"')) throw new Error('fx162a: run after fx161b');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx162a_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx162a ok');
}
