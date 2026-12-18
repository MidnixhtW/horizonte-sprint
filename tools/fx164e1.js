/* fx164e1 (s164 «Hubs, daily flow, one score»): late step, runtime only (tools/fx164e1_rt.js) plus its CSS. No source anchors: every change
   is a wrapper or a post-render pass, so the other s164 packages' anchors stay untouched.
   See the runtime header for what it does. Refuses to apply twice. Exports patch(html, rt) for the test.
   Usage: node tools/fx164e1.js [page.html]   (default cur/emp.html). Runs after fx164d, before fx164e2. */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx164e1" content="applied">';
const B = 'html body:not(#z164e1)';
const CSS = `<style id="fx164e1">
${B} .x164e1,${B} #view .p122 .x164e1,${B} #view .p122.z159hub .opts>.opt.x164e1,${B} #view .p122 .opts>button.x164e1{display:none!important}
${B} #view #o164{display:none!important}
${B} #m164{gap:10px}
${B} #m164 .p164{display:none}
${B} #m164 .p164.on{display:flex;flex-direction:column;gap:10px}
${B} #m164 .ph164{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
${B} #m164 .ph164 h1{margin:0;font-size:18px;display:flex;flex-direction:column;gap:2px}
${B} #m164 .ph164 #hd162c{flex:1;min-width:240px}
${B} #m164 .bk164{display:flex;flex-direction:column;align-items:flex-start}
${B} #m164 .en154{display:block;font-size:12px;font-weight:500;opacity:.8}
${B} #m164 #cont72.c164{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;min-height:64px;padding:10px 16px}
${B} #m164 #cont72 .k72{font-size:13px;opacity:.85}
${B} #m164 #cont72 .s72{font-size:18px;font-weight:700}
${B} #m164 .sr164{display:flex;gap:8px;flex-wrap:wrap}
${B} #m164 .st164{font-size:13px;padding:4px 10px;border:1px solid rgba(233,178,60,.45);border-radius:4px}
${B} #m164 .st164.ok164{background:rgba(120,170,80,.22);border-color:rgba(120,170,80,.6)}
${B} #m164 .st164.sk164{opacity:.6}
${B} #m164 .g164{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
${B} #m164 .t164{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;min-height:84px;text-align:left;padding:10px 12px;text-transform:none}
${B} #m164 .t164 .s164{font-size:17px;font-weight:700}
${B} #m164 .t164::before{content:attr(data-gl);display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 4px;border:2px solid #5a3d28;border-radius:4px;background:#e9b23c;color:#2a1a0c;font-weight:700;font-size:14px;line-height:1;margin-bottom:2px}
${B} #m164 .t164::after{content:attr(data-en);font-size:12px;font-weight:500;opacity:.8}
${B} #m164 .gl164,${B} #view .p122 .gl164{display:inline-grid;place-items:center;min-width:28px;height:28px;padding:0 4px;border:2px solid #5a3d28;border-radius:4px;background:#e9b23c;color:#2a1a0c;font-weight:700;font-size:14px;line-height:1}
${B} #m164 .b164{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:start}
${B} #m164 .b164.bw164{grid-template-columns:1fr}
${B} #m164 .b164>button{margin:0;width:100%;display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-height:52px;text-transform:none}
${B} #m164 .b164>#fc164{grid-column:1/-1}
${B} #m164 .b164>button.u164:not(.hz157off){display:flex!important}
${B} #m164 .b164>button.u164.gx164{display:none!important}
${B} #m164 .b164>.lk164{grid-column:1/-1}
${B} #m164 .b164 .hz48c:not(.hz157off),${B} #m164 .b164 #hzsec0:not(.hz157off),${B} #m164 .b164 #hzsec1:not(.hz157off),${B} #m164 .b164 #hzsec3:not(.hz157off){display:flex!important;flex-direction:column}
${B} #m164 .fc164{display:flex;flex-direction:column;gap:6px;padding:10px 12px}
${B} #m164 .fh164{display:flex;gap:10px;align-items:baseline}
${B} #m164 .fr164{display:flex;gap:10px;align-items:center}
${B} #m164 .fr164 .ft164{flex:1;display:flex;flex-direction:column;min-width:0}
${B} #m164 .fr164 .fn164{display:inline-grid;place-items:center;min-width:26px;height:26px;border:2px solid #5a3d28;border-radius:50%;font-weight:700;font-size:13px}
${B} #m164 .fr164.ok164 .fn164{background:rgba(120,170,80,.35)}
${B} #m164 .fr164.now164 .ft164>span:first-child{font-weight:700}
${B} #m164 .lk164{opacity:.7}
${B} #view .p122 .lk164{display:flex;flex-direction:column;gap:4px;margin-top:6px}
${B} #view .p122 .lk164 .lkr164{font-size:13px;line-height:1.35;opacity:.85}
/* s165: at Larger text fx159b hides every pager bar on the hub, but its own module pager still pages: the ONE pager must show */
${B}:not(#z165c) #view .stack.p122.z159hub .z159mods .hz157bar{display:flex!important}
/* with the locked tiles listed once (not as tiles), the open modules fit in two rows of four at Larger text: no pager needed */
${B}:not(#z165c) #view .stack.p122.z159hub .z159mods>.opts{grid-template-columns:repeat(4,minmax(0,1fr))!important}
${B}:not(#z165c) #view .stack.p122.z159hub .z159mods>.opts>button{width:auto!important;min-width:0!important;max-width:100%!important}
${B} #view .cpn164{padding:6px 10px;margin:4px 0;border:1px dashed rgba(233,178,60,.5);border-radius:4px}
${B} #hudNext .s164{display:block}
${B} #hudNext .hn164{max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${B}.ts2 #m164 .g164{grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
${B}.ts2 #m164 .t164{min-height:70px;padding:8px 10px}
${B}.ts2 #m164 .b164{grid-template-columns:repeat(2,minmax(0,1fr))}
${B}.ts2 #m164 .b164.bw164{grid-template-columns:1fr}
</style>`;
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx164e1: runtime must not use chance');
  if (/<\/script/i.test(rt)) throw new Error('fx164e1: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes('<style id="fx164e1">') || s.includes(MARK)) throw new Error('fx164e1 already applied');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx164e1: no </body>');
  return s.slice(0, i) + CSS + '\n<script id="fx164e1_rt">\n' + rt + '\n</script>\n' + s.slice(i);
}
module.exports = { patch, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  let s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx164e1 already applied');
  if (!s.includes('<meta name="fx163c"')) throw new Error('fx164e1: run after fx163c');
  s = patch(s, fs.readFileSync(path.join(__dirname, 'fx164e1_rt.js'), 'utf8'));
  s = s.replace('</head>', MARK + '\n</head>');
  fs.writeFileSync(f, s); console.log('fx164e1 ok');
}
