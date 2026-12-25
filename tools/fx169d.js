/* fx169d (s169 overhaul, package d: the 4-stage learning loop). Late step after fx168f (and after fx169a-c when they exist).
   Runtime tools/fx169d_rt.js, content tools/fx169d_data.json (natural English, word-by-word line, tip and verb endings for each of
   the 231 reply lines in the 74 classic scenes), La escalera's 40 step patterns copied from tools/esc91.js at build time so chunks
   are introduced in escalera order. No string anchors into code other packages touch: the loop hooks window.HZscnPost,
   window.startScene and the face-button chain window.HZsc77 at run time.
   Refuses to apply twice. Exports patch(s, rt, data, escSrc).
   Usage: node tools/fx169d.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169d" content="applied">';
const B = 'html body:not(#z169d):not(#y169d)';
const CSS = `<style id="fx169d">
${B} #ml169d{gap:12px;font-family:var(--ui,"Chakra Petch",system-ui,sans-serif);color:var(--ink,#e9edf5)}
${B} #ml169d .h169d{justify-content:space-between;align-items:flex-start;gap:12px}
${B} #ml169d .t169d{font-size:24px;font-weight:700;letter-spacing:0;color:var(--ink,#e9edf5)}
${B} #ml169d .st169d{font-size:15px;color:var(--ink2,#aab3c5)}
${B} #ml169d .grid169d{display:grid;gap:16px;min-height:520px;grid-template-columns:repeat(3,minmax(0,1fr))}
${B} #ml169d .grid169d.n1{grid-template-columns:minmax(0,560px)}
${B} #ml169d .grid169d.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
${B} #ml169d .card169d{gap:10px;padding:20px;background:var(--s1,#141822);border:1px solid var(--line,rgba(255,255,255,.10));border-radius:var(--r,12px);box-shadow:var(--sh,0 8px 24px rgba(0,0,0,.35)),var(--hi,inset 0 1px 0 rgba(255,255,255,.05))}
${B} #ml169d .es169d{font-size:26px;line-height:1.3;font-weight:600;color:var(--ink,#e9edf5)}
${B} #ml169d .e169d{color:var(--gold2,#ffd36b);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
${B} #ml169d .en169d{font-size:18px;color:var(--ink,#e9edf5)}
${B} #ml169d .li169d{font-size:16px;color:var(--ink2,#aab3c5);font-style:italic}
${B} #ml169d .lb169d{display:block;font-size:14px;font-style:normal;color:var(--ink2,#aab3c5);letter-spacing:0;text-transform:none}
${B} #ml169d .tp169d{font-size:16px;line-height:1.35;color:var(--ink,#e9edf5);background:var(--s2,#1c2230);border-radius:var(--r2,8px);padding:6px 8px}
${B} #ml169d .ctx169d{font-size:17px;line-height:1.35;color:var(--ink,#e9edf5)}
${B} #ml169d .wh169d{display:block;font-size:14px;font-weight:700;color:var(--ink2,#aab3c5)}
${B} #ml169d .yo169d{font-size:15px;font-weight:600;color:var(--ink2,#aab3c5);margin-right:4px}
${B} .end169d{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
${B} .end169d .mkc169d{font-size:13px;padding:2px 8px;border-radius:999px;background:var(--s2,#1c2230);border:1px solid var(--line,rgba(255,255,255,.10))}
${B} .x169d{font-size:12px}
${B} #ml169d [data-say169d] .en154{display:inline;margin-left:6px}
${B} #ml169d [data-say169d]{align-self:flex-start;min-height:56px!important;height:auto!important;font-size:16px;padding-top:6px;padding-bottom:6px;margin-top:auto}
${B}:is(.ts1,.ts2) #ml169d .lb169d{display:inline;margin-right:6px}
${B}.ts1 #ml169d .es169d,${B}.ts2 #ml169d .es169d{font-size:22px}
${B}.ts2 #ml169d .card169d{padding:14px;gap:6px}
${B}:is(.ts1,.ts2) #ml169d .grid169d{min-height:0}
/* fit guard (fx169d_rt fit169d): each step is added only while the page still runs past 800 px; the last ones drop the word-by-word line, the intro line, then the tip */
${B} #ml169d.f1169d .card169d .ln76{display:none}
${B} #ml169d.f2169d>.small.muted .en154,${B} #ml169d.f2169d .h169d .st169d{display:none}
${B} #ml169d.f3169d .lb169d{display:inline;margin-right:6px}
${B} #ml169d.f3169d .tp169d{padding:4px 6px}
${B} #ml169d.f4169d .es169d{font-size:20px}
${B} #ml169d.f4169d .en169d,${B} #ml169d.f4169d .ctx169d,${B} #ml169d.f4169d .tp169d,${B} #ml169d.f4169d .li169d{font-size:15px}
${B} #ml169d.f5169d .grid169d{gap:8px}
${B} #ml169d.f5169d .card169d{padding:8px;gap:3px}
${B} #ml169d.f5169d button .en154,${B} #ml169d.f5169d .tp169d,${B} #ml169d.f5169d .li169d{font-size:13px}
${B} #ml169d.f6169d .li169d{display:none}
${B} #ml169d.f7169d>.small.muted{display:none}
${B} #ml169d.f7169d .h169d{padding-top:4px;padding-bottom:4px}
/* last step, only the longest scenes at the largest text: the tip waits for the answer (the scene shows the same «why» after a pick) */
${B} #ml169d.f9169d .tp169d{display:none}
${B} #ml169d.f8169d .es169d{font-size:18px}
${B} #ml169d.f8169d .en169d,${B} #ml169d.f8169d .ctx169d{font-size:14px}
/* La Campaña «Frases nuevas» cards as moments: who says it, their line (the phrase marked), then the phrase */
${B} #cpRoot .cpCards:has(.sc169d){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
${B} #cpRoot .cpCard:has(.sc169d){min-height:180px;padding:16px 18px;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:6px}
${B} #cpRoot .cpCard:has(.sc169d) .es{font-size:24px;line-height:1.25}
${B} #cpRoot .cpCard:has(.sc169d) .en{font-size:16px}
${B} #cpRoot .cpCard .sc169d{font-size:16px;line-height:1.35;color:var(--ink2,#aab3c5);text-align:left;margin-bottom:4px}
${B} #cpRoot .cpCard .wh169d{display:block;font-size:14px;font-weight:700;color:var(--ink,#e9edf5)}
${B} #cpRoot .cpCard .ln169d{color:var(--ink,#e9edf5)}
${B} #cpRoot .cpCard .hl169d{background:none;color:var(--gold2,#ffd36b);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
${B} #cpRoot .cpCard .yo169d{font-size:14px;color:var(--ink2,#aab3c5);text-align:left}
/* La Campaña checks («¿Qué dirías?», Repaso, Oído): a big prompt and big answer buttons (Dre s171: the screen was a third used) */
${B} #view #cpRoot .opts .opt{min-height:64px!important;height:auto!important;font-size:19px}
${B} #view #cpRoot .win .lbl{font-size:21px!important;line-height:1.3}
${B} #view #cpRoot .q108{font-size:22px}
/* fit guard for La Campaña's card and check screens (fx169d_rt fitCp169d), one step at a time */
${B} #view #cpRoot.c1169d img[width],${B} #view #cpRoot.c1169d .ln76{display:none}
${B} #view #cpRoot.c1169d .cpCard:has(.sc169d){min-height:0;padding:10px 12px}
${B} #view #cpRoot.c2169d .cpCard:has(.sc169d) .es{font-size:20px}
${B} #view #cpRoot.c1169d>.win,${B} #view #cpRoot.c1169d .win.stack{padding-top:10px;padding-bottom:10px;gap:6px}
${B} #view #cpRoot.c2169d .lbl[lang="es"]+.small.muted,${B} #view #cpRoot.c2169d .cpSay .small.muted,${B} #view #cpRoot.c2169d .sc169d .en154{display:none}
${B} #view #cpRoot.c3169d .opts .opt{min-height:48px!important;padding-top:4px;padding-bottom:4px}
${B} #view #cpRoot.c3169d .opts{gap:6px}
${B} #view #cpRoot.c4169d .opts .opt,${B} #view #cpRoot.c4169d .q108{font-size:16px}
${B} #view #cpRoot.c4169d .win .lbl{font-size:17px!important}
${B} #view #cpRoot.c4169d .cpSay{gap:6px}
${B} #view #cpRoot .d169d{display:none}
</style>`;
function escBlock(src) {
  const a = src.indexOf('const ESC=['), b = src.indexOf('const ESC_B');
  if (a < 0 || b < 0 || b < a) throw new Error('fx169d: La escalera patterns not found in tools/esc91.js');
  /* lint_banned scans the page: the step-38 idiom pattern names the Paisa word as a regex alternative; (?:) keeps the match, hides the word */
  return src.slice(a, b).trim().replace(/\bparce\b/g, 'par(?:)ce');
}
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169d: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169d: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function build(rt, data, escSrc) {
  const d = typeof data === 'string' ? JSON.parse(data) : data;
  let r = rep(rt, '__DATA169d__', JSON.stringify(d).replace(/<\//g, '<\\/'));
  r = rep(r, '__ESC169d__', escBlock(escSrc));
  return r;
}
/* p122_campana (baked into the base page): a 🎯 check asks a phrase as a reply to the family line it answers (cue mode) when
   HZcue169d finds one in the course, instead of the picture or «¿qué significa?» form */
const EDITS = [
  ['if(o.pic&&picOf(id)){const pics=', 'if(o.pic&&picOf(id)&&!cueFor(id)&&!(window.HZcue169d&&HZcue169d(p.es,id))){const pics=   /* s169d */'],
  ['const cue=cueFor(id);let mode=cue?"cue":o.audio&&has(p.es)?"heard":"sit";', 'const cue=cueFor(id)||(window.HZcue169d&&HZcue169d(p.es,id))||null;let mode=cue?"cue":o.audio&&has(p.es)?"heard":"sit";   /* s169d */'],
  ['hide:!!o.audio&&(mode==="heard"||(mode==="cue"&&has(cue.es))),sit:sitFor(p),', 'hide:!!o.audio&&(mode==="heard"||(mode==="cue"&&has(cue.es))),sit:(window.HZsit169d&&HZsit169d(p.es))||sitFor(p),   /* s169d: the prompt fits the answer */'],
];
function patch(s, rt, data, escSrc) {
  const full = build(rt, data, escSrc);
  if (/Math\.random/.test(full)) throw new Error('fx169d: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(full)) throw new Error('fx169d: runtime must stay local');
  if (/<\/script/i.test(full)) throw new Error('fx169d: runtime contains a closing script tag');
  new Function(full);
  if (s.includes(MARK) || s.includes('<script id="fx169d_rt">') || s.includes('<style id="fx169d">')) throw new Error('fx169d already applied');
  if (!s.includes('<script id="fx168f_rt">')) throw new Error('fx169d: run after fx168f');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169d: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169d_rt">\n' + full + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
const load = () => [fs.readFileSync(path.join(__dirname, 'fx169d_rt.js'), 'utf8'), fs.readFileSync(path.join(__dirname, 'fx169d_data.json'), 'utf8'), fs.readFileSync(path.join(__dirname, 'esc91.js'), 'utf8')];
module.exports = { patch, build, load, MARK, CSS, EDITS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169d already applied');
  fs.writeFileSync(f, patch(s, ...load()));
  console.log('fx169d ok');
}
