/* fx169c (s169 overhaul, package c: hub and menus). Late step after fx169b (runs on any build with fx164e1 + fx168f).
   1  Root shell: the root (html) is locked to the window (100vw x 100vh, overflow hidden: menus page, they never scroll; the pad's focus
      still brings a focused control into view). The old 560 px .wrap column is gone (the shell is 1140 px, as deckwide had it).
   2  The ☰ menu's top pane is a two-column, no-scroll dashboard (tools/fx169c_rt.js): left the Nivel meter (HZnivel: «Nivel 1A», level
      name, the seven proofs), the tabs Aprender / Probar / Repasar fallos (role=tab: LB / RB, keys [ and ]) and La escalera's 4 Etapas as
      tracks; right a live preview of the selected Etapa (10 steps with · 👀 ✓ ★, a mastery ring), the tab's lesson card and ONE primary
      CTA (fx164e1's #cont72, HZnext). fx164e1's 8 doors stay (same buttons) in one row below. #hd162c (rank · FP) is hidden on this pane:
      the Nivel meter is its headline.
   Runtime only plus CSS, no string anchors into code other packages touch. Refuses to apply twice. Exports patch(s, rt).
   Usage: node tools/fx169c.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx169c" content="applied">';
/* the 40 step names of La escalera, as tools/esc91.js has them (labels only: marks and levels are read live from the ladder) */
function steps() {
  const src = fs.readFileSync(path.join(__dirname, 'esc91.js'), 'utf8');
  const a = src.indexOf('const ESC=['), b = src.indexOf('const ESC_B=');
  if (a < 0 || b < 0) throw new Error('fx169c: esc91 ladder not found');
  const L = [...src.slice(a, b).matchAll(/^\["([^"]+)","([^"]+)",/gm)].map(m => [m[1], m[2]]);
  if (L.length !== 40) throw new Error('fx169c: expected 40 ladder steps, found ' + L.length);
  return L;
}
const B = 'html body:not(#z169c):not(#y169c)';
const T = `${B} #m164 .p164.t169c`;
const CSS = `<style id="fx169c">
/* 1 root shell */
/* the root (html) is the viewport: it never scrolls. body is not clipped, so pagers still measure the page height (scrollHeight) and page */
html:has(body:not(#z169c)){width:100vw;height:100vh;overflow:hidden!important;overscroll-behavior:none}
${B} .wrap{max-width:1140px}
/* 2 the dashboard */
${T}{gap:10px}
${T}>.ph164{gap:10px;flex-wrap:nowrap}
${T}>.ph164 h1{font-family:var(--ui,"Chakra Petch",system-ui,sans-serif);font-size:20px;letter-spacing:0}
${T} #hd162c{display:none!important}
${T}>.d169c{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:12px;align-items:stretch}
${T} .l169c,${T} .r169c{display:flex;flex-direction:column;gap:8px;min-width:0}
${T} .en154{display:block;font-size:12px;font-weight:500;color:var(--ink2,#aab3c5);opacity:1;line-height:1.3}
${T} .mt169c,${T} .tr169c,${T} .tab169c{font:inherit;font-family:var(--ui,"Chakra Petch",system-ui,sans-serif);color:var(--ink,#e9edf5)!important;text-align:left;cursor:pointer;
  background:var(--s1,#141822)!important;background-image:none!important;border:1px solid var(--line,rgba(255,255,255,.10))!important;border-radius:var(--r,12px)!important;box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05))!important;
  transition:background-color .15s ease,border-color .15s ease,transform .15s ease,box-shadow .15s ease;text-transform:none;margin:0;font-weight:500}
${T} .mt169c:hover,${T} .tr169c:hover,${T} .tab169c:hover{background:var(--s2,#1c2230)!important;border-color:var(--line2,rgba(255,255,255,.16))!important}
${T} .mt169c:focus-visible,${T} .tr169c:focus-visible,${T} .tab169c:focus-visible,${T} .ca169c:focus-visible{outline:none!important;box-shadow:var(--ring,0 0 0 2px #0c0e14,0 0 0 4px #f0b429,0 0 18px rgba(240,180,41,.35))!important;transform:translateY(-1px)}
${T} #cont72 .en154{color:inherit;opacity:.85}
/* meter */
${T} .mt169c{display:flex;flex-direction:column;gap:8px;padding:10px 12px}
${T} .mh169c{display:flex;align-items:center;gap:12px;width:100%}
${T} .nv169c{font-size:24px;font-weight:700;color:var(--gold,#f0b429);line-height:1;white-space:nowrap}
${T} .nn169c{display:flex;flex-direction:column;font-size:15px;font-weight:600;min-width:0}
${T} .go169c{margin-left:auto;font-size:12px;font-weight:600;padding:3px 8px;border:1px solid var(--line2,rgba(255,255,255,.16));border-radius:var(--r2,8px);color:var(--ink2,#aab3c5);white-space:nowrap}
${T} .pf169c{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px 6px;width:100%}
${T} .p169c{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--ink2,#aab3c5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${T} .p169c i{font-style:normal;display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1px solid var(--line2,rgba(255,255,255,.16));font-size:12px;line-height:1;flex:none}
${T} .p169c.ok169c{color:var(--ink,#e9edf5);font-weight:600}
${T} .p169c.ok169c i{border-color:var(--ok,#3ecf8e);color:var(--ok,#3ecf8e)}
${T} .nx169c{font-size:13px;color:var(--ink,#e9edf5)}
/* tabs */
${T} .tb169c{display:flex;align-items:stretch;gap:6px}
${T} .tab169c{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:44px;padding:6px 10px;border-radius:var(--r2,8px)!important}
${T} .tab169c .s164{font-size:14px;font-weight:600}
${T} .tab169c.on{background:var(--s3,#262d3d)!important;border-color:var(--gold,#f0b429)!important;box-shadow:inset 0 -3px 0 var(--gold,#f0b429)!important}
${T} .tab169c.on:focus-visible{box-shadow:inset 0 -3px 0 var(--gold,#f0b429),var(--ring,0 0 0 2px #0c0e14,0 0 0 4px #f0b429,0 0 18px rgba(240,180,41,.35))!important}
${T} .tab169c.on .s164{font-weight:700}
/* tracks: the 4 Etapas */
${T} .tk169c{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;flex:1;align-content:start}
${T} .tr169c{display:flex;flex-direction:column;gap:3px;padding:8px 10px;min-height:76px}
${T} .tr169c.on{background:var(--s2,#1c2230)!important;border-color:var(--gold,#f0b429)!important;box-shadow:inset 3px 0 0 var(--gold,#f0b429)!important}
${T} .tr169c.on:focus-visible{box-shadow:inset 3px 0 0 var(--gold,#f0b429),var(--ring,0 0 0 2px #0c0e14,0 0 0 4px #f0b429,0 0 18px rgba(240,180,41,.35))!important}
${T} .tn169c{font-size:15px;font-weight:700;display:flex;align-items:center;gap:6px}
${T} .hr169c{font-size:12px;font-weight:600;padding:1px 6px;border-radius:6px;background:rgba(240,180,41,.14);color:var(--gold2,#ffd36b)}
${T} .ts169c{font-size:13px;color:var(--ink,#e9edf5)}
${T} .tp169c{display:flex;align-items:center;gap:8px;font-size:12px;width:100%}
${T} .br169c{flex:1;height:7px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
${T} .br169c i{display:block;height:100%;border-radius:4px;background:var(--gold,#f0b429)}
/* preview */
${T} .pv169c{background:var(--s1,#141822);border:1px solid var(--line,rgba(255,255,255,.10));border-radius:var(--r,12px);box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05));padding:10px 12px;display:flex;flex-direction:column;gap:6px}
${T} .ph169c{display:flex;align-items:center;gap:12px}
${T} .rw169c{position:relative;width:56px;height:56px;flex:none}
${T} .rg169c{width:56px;height:56px;transform:rotate(-90deg)}
${T} .rg169c circle{fill:none;stroke-width:6;stroke-linecap:round}
${T} .rg169c .r0169c{stroke:rgba(255,255,255,.08)}
${T} .rg169c .r1169c{stroke:var(--gold,#f0b429)}
${T} .rg169c .r2169c{stroke:var(--ok,#3ecf8e)}
${T} .rn169c{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;font-size:12px;color:var(--ink2,#aab3c5)}
${T} .rn169c b{font-size:16px;color:var(--ink,#e9edf5)}
${T} .pt169c{display:flex;flex-direction:column;min-width:0;font-size:16px}
${T} .sl169c{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(5,auto);gap:2px 12px}
${T} .si169c{display:flex;align-items:center;gap:6px;font-size:13px;line-height:1.3;padding:2px 6px;border-radius:6px;min-width:0;border:1px solid transparent}
${T} .si169c .mk169c{flex:none;width:20px;text-align:center}
${T} .si169c .sn169c{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
${T} .si169c.m0169c{color:var(--ink2,#aab3c5)}
${T} .si169c.m2169c .mk169c{color:var(--gold,#f0b429)}
${T} .si169c.m3169c .mk169c{color:var(--ok,#3ecf8e)}
${T} .si169c.nx169c{border-color:rgba(240,180,41,.55);background:rgba(240,180,41,.08);color:var(--ink,#e9edf5)}
${T} .si169c.nx169c .sn169c{font-weight:700}
${T} .cp169c{font-size:12px;padding:0 4px;border:1px solid var(--line2,rgba(255,255,255,.16));border-radius:4px;color:var(--ink2,#aab3c5);font-weight:500}
${T} .lg169c{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--ink2,#aab3c5)}
/* lesson card */
${T} .lc169c{display:flex;align-items:center;gap:12px;background:var(--s2,#1c2230);border:1px solid var(--line2,rgba(255,255,255,.16));border-radius:var(--r,12px);box-shadow:var(--hi,inset 0 1px 0 rgba(255,255,255,.05));padding:10px 12px}
${T} .cx169c{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}
${T} .ck169c{font-size:12px;font-weight:600;color:var(--ink2,#aab3c5)}
${T} .cn169c{font-size:17px;font-weight:700}
${T} .cm169c{font-size:13px;font-weight:600;color:var(--ink,#e9edf5)}
${T} .ca169c{flex:none;display:flex;flex-direction:column;align-items:flex-start;text-align:left;min-height:48px;max-width:46%;margin:0;text-transform:none}
${T} .ca169c .s164{font-size:15px;font-weight:700}
/* the one primary CTA (#cont72) and today's strip */
${T} #cont72.c164{min-height:0;padding:8px 16px;margin:0;width:100%}
${T} #cont72 .s72{font-size:17px}
${T} #sr164{gap:6px}
${T} #sr164 .st164{font-size:12px;padding:3px 8px;border-radius:var(--r2,8px);border:1px solid var(--line2,rgba(255,255,255,.16))}
${T} #sr164 .st164.ok164{border-color:var(--ok,#3ecf8e)}
/* fx164e1's 8 doors, one row */
${T}>.g164{grid-template-columns:repeat(8,minmax(0,1fr));gap:8px}
${T}>.g164>.t164{min-height:64px;padding:8px 10px;gap:1px}
${T}>.g164>.t164 .s164{font-size:14px;line-height:1.2}
${T}>.g164>.t164::before{min-width:24px;height:22px;font-size:12px;margin-bottom:2px}
${T}>.g164>.t164::after{font-size:12px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
/* larger text sizes (#view is zoomed 1.12 / 1.25): the same layout, tighter */
${B}.ts2 #m164 .p164.t169c{gap:6px}
${B}.ts2 #m164 .p164.t169c>.d169c{gap:8px}
${B}.ts2 #m164 .p164.t169c .l169c,${B}.ts2 #m164 .p164.t169c .r169c{gap:6px}
${B}.ts2 #m164 .p164.t169c .tr169c{min-height:0;padding:6px 8px}
${B}.ts2 #m164 .p164.t169c .tr169c .ts169c .en154,${B}.ts2 #m164 .p164.t169c .tab169c .en154,${B}.ts2 #m164 .p164.t169c .nx169c .en154{display:none}
${B}.ts2 #m164 .p164.t169c .lg169c{display:none}
${B}.ts2 #m164 .p164.t169c .pv169c,${B}.ts2 #m164 .p164.t169c .lc169c,${B}.ts2 #m164 .p164.t169c .mt169c{padding:6px 10px}
${B}.ts2 #m164 .p164.t169c .mt169c{gap:5px}
${B}.ts2 #m164 .p164.t169c #cont72 .en154{display:none}
${B}.ts2 #m164 .p164.t169c>.g164>.t164{min-height:52px;padding:6px 8px}
${B}.ts2 #m164 .p164.t169c>.g164>.t164::after{display:none}
${B}.ts1 #m164 .p164.t169c .lg169c{display:none}
@media (prefers-reduced-motion:reduce){${T} .mt169c,${T} .tr169c,${T} .tab169c{transition:none}${T} .mt169c:focus-visible,${T} .tr169c:focus-visible,${T} .tab169c:focus-visible,${T} .ca169c:focus-visible{transform:none}}
</style>`;
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx169c: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx169c: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function build(rt) { return rt.replace('__STEPS169c__', JSON.stringify(steps())) }
function patch(s, rt) {
  if (/Math\.random/.test(rt)) throw new Error('fx169c: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx169c: runtime must stay local');
  if (/<\/script/i.test(rt)) throw new Error('fx169c: runtime contains a closing script tag');
  if (rt.includes('__STEPS169c__')) rt = build(rt);
  new Function(rt);
  if (s.includes(MARK) || s.includes('<script id="fx169c_rt">') || s.includes('<style id="fx169c">')) throw new Error('fx169c already applied');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx169c: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx169c_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return rep(s, '</head>', MARK + '\n</head>');
}
module.exports = { patch, MARK, CSS, steps, build };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx169c already applied');
  if (!s.includes('<script id="fx164e1_rt">')) throw new Error('fx169c: run after fx164e1');
  if (!s.includes('<meta name="fx168f" content="applied">')) throw new Error('fx169c: run after fx168f');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx169c_rt.js'), 'utf8')));
  console.log('fx169c ok');
}
