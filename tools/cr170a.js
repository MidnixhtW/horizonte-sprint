/* cr170a (s170, creature core phase 1). Late step: runs after fx169g (chain165 + fx169a..g).
   Brief: out/briefs/creature170.md. Plain version: reports/Creature core design (s170).md. Formulas: out/briefs/oss170.md.
   1  Injects data/creatures170.json as window.CR170DATA and tools/cr170a_rt.js (El monte de La Popa: starters Tucán / Cangrejo / Tití,
      Falso Amigo, Tilde Perdida, Trancón; Invitar with the odds shown before the throw; a team of 3 with Relevo; Cadena and Mismo
      parche; evolution by level AND the escalera mark; El Pelao on fight 5; Seño Yolanda's Reto), plus its dark-slate CSS.
   2  fx129p's ¿Hablamos?: two misses no longer swipe pesos (the creature just leaves). Built into the base page, so fixed here.
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt, data).
   Usage: node tools/cr170a.js [page.html]   (default out/cr170.html; never cur/emp.html from this package) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="cr170a" content="applied">';
const R = '#cr170root';
const CSS = `<style id="cr170a">
${R}{display:flex;flex-direction:column;gap:8px;width:100%;max-width:1100px;margin:0 auto;font-family:var(--ui);color:var(--ink)}
${R} h1{font-size:18px;margin:0;line-height:1.2}
${R} .crhd{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:44px}
${R} .cren,#cr170hub .cren,.cr170evo .cren{display:block;font-size:12px;line-height:1.25;color:var(--ink2);font-weight:400}
${R} .btn{min-height:44px}
${R} .crk,.cr170evo .crk{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 4px;border-radius:6px;background:var(--s3);border:1px solid var(--line2);font-size:12px;font-weight:700;color:var(--ink);margin-right:4px;vertical-align:middle}
${R} .crp,${R} .crsm{font-size:13px;line-height:1.3;color:var(--ink2);margin:0}
${R} .crlbl{font-size:13px;font-weight:700;color:var(--ink)}
${R} .crbox{background:var(--s1);border:1px solid var(--line);border-radius:var(--r);padding:12px;gap:8px;display:flex;flex-direction:column;box-shadow:var(--hi)}
${R} .crrow2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
${R} .crstart{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
${R} .btn.crpick{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px;text-align:center;white-space:normal}
${R} .crpick canvas{width:96px;height:96px;image-rendering:pixelated}
${R} .crbig{font-size:18px}
${R} .crq{font-size:14px}
${R} .crln{display:flex;flex-wrap:wrap;align-items:center;gap:4px;font-size:12px;color:var(--ink2)}
${R} .crty{font-size:12px;padding:1px 6px;border-radius:6px;border:1px solid var(--line2);background:var(--s2);color:var(--ink)}
${R} .crmk{font-size:12px;min-width:18px;text-align:center;border-radius:6px;background:var(--s3);padding:0 4px;color:var(--ink)}
${R} .crleaf{font-size:12px;color:var(--ok)}
${R} .crstrip{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
${R} .crstrip.crbt{grid-template-columns:repeat(4,1fr)}
${R} .crcard,${R} .btn.crcard{display:flex;align-items:center;gap:8px;padding:6px 8px;background:var(--s2);border:1px solid var(--line);border-radius:var(--r2);text-align:left;min-height:52px;white-space:normal}
${R} .crcard canvas{width:40px;height:40px;image-rendering:pixelated;flex:none}
${R} .crcard.lead{border-color:var(--gold)}
${R} .crcard.empty{justify-content:center}
${R} .crcard.you{flex-direction:column;align-items:stretch;justify-content:center}
${R} .crcn{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:13px}
${R} .crgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
${R} .crgrid .sil{filter:brightness(0) opacity(.55)}
${R} .crtabs{display:flex;gap:8px}
${R} .crtab.on{box-shadow:var(--ring)}
${R} .crpips,${R} .crfp{display:flex;gap:6px;align-items:center}
${R} .crpips i{width:22px;height:10px;border-radius:5px;background:var(--s3);border:1px solid var(--line2)}
${R} .crpips i.on{background:var(--ok)}
${R} .crpips i.boss{width:32px}
${R} .crpips.big i{width:34px;height:14px;border-radius:7px}
${R} .crarena{position:relative;display:grid;grid-template-columns:1fr minmax(160px,300px) 1fr;align-items:center;gap:8px;height:150px;padding:8px 16px;background:var(--s1);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--hi);isolation:isolate}
${R} .crme,${R} .crfoe{display:flex;align-items:center;gap:10px;min-width:0}
${R} .crfoe{justify-content:flex-end;text-align:right}
${R} .crfoe .crln,${R} .crfoe .crfp{justify-content:flex-end}
${R} .crarena canvas{width:112px;height:112px;image-rendering:pixelated;flex:none}
${R} .crarena.down #crFoe{opacity:.35}
${R}[data-ph=ask] .crarena{height:112px}
${R}[data-ph=ask] .crarena canvas{width:88px;height:88px}
html body.ts2 ${R}[data-ph=ask] .crstrip.crbt{grid-template-columns:repeat(4,1fr)}
html body.ts2 ${R}[data-ph=ask] .crstrip.crbt .crcard:not(.you):not(.lead){display:none}
${R} .crmid{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center}
${R} .crfit{font-size:13px;font-weight:700;padding:2px 8px;border-radius:6px;background:var(--s3);color:var(--ink)}
${R} .crfit.f2{color:var(--s0);background:var(--gold)}
${R} .crfit.f05{color:var(--ink2)}
${R} .crfit.f2 .cren{color:var(--s0)}
${R} .crtele{font-size:13px;color:var(--ink);background:var(--s3);border:1px solid var(--line2);border-radius:var(--r2);padding:4px 8px}
${R} .crbar{display:block;width:100%;max-width:180px;height:7px;border-radius:4px;background:var(--s3);overflow:hidden}
${R} .crfoe .crbar{margin-left:auto}
${R} .crbar i{display:block;height:100%;background:var(--ok);transition:width .2s ease-out}
${R} .crbar.foe i{background:var(--bad)}
${R} .crbar.od i{background:var(--ink2)}
${R} .crfp i{width:10px;height:10px;border-radius:50%;background:var(--s3);border:1px solid var(--line2)}
${R} .crfp i.on{background:var(--bad)}
${R} .crfp i.cur{outline:2px solid var(--ink);outline-offset:1px}
${R} .crpanel{display:flex;flex-direction:column;gap:8px;background:var(--s1);border:1px solid var(--line);border-radius:var(--r);padding:10px;box-shadow:var(--hi)}
${R} .cracts{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
${R} .cracts.four{grid-template-columns:repeat(4,minmax(0,1fr))}
${R} .cracts .btn{white-space:normal}
${R} .crslab{font-size:16px;line-height:1.35;background:var(--s2);border-radius:var(--r2);padding:10px 12px}
${R} .cropts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
${R} .cropts .btn.crop{min-height:48px;text-align:left;font-size:15px;white-space:normal}
${R} .cropts .btn.crop.gone{opacity:.35;text-decoration:line-through}
${R} .crmsg{font-size:14px;line-height:1.35}
${R} .crmsg.ok>b:first-child{color:var(--ok)}
${R} .crcombo{font-weight:700;color:var(--ink);background:var(--s3);padding:1px 6px;border-radius:6px}
${R} .crodds{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
${R} .crodds b{font-size:18px}
#cr170hub{padding:8px}#cr170hub .crhub2{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#cr170hub .btn{min-height:44px}
${R} .crarena.hs170 canvas{animation-play-state:paused!important}
${R} .crflash{animation:crfl170a 80ms steps(1)}
@keyframes crfl170a{0%{filter:brightness(4)}100%{filter:none}}
${R} .crshake{animation:crsh170a 150ms linear}
@keyframes crsh170a{0%,100%{transform:translate(0,0)}25%{transform:translate(4px,0)}50%{transform:translate(-4px,0)}75%{transform:translate(2px,0)}}
${R} .crwob{animation:crwb170a 450ms ease-in-out}
@keyframes crwb170a{0%,100%{transform:rotate(0)}30%{transform:rotate(-12deg)}70%{transform:rotate(10deg)}}
${R} .crslide{animation:crsl170a 600ms ease-out}
@keyframes crsl170a{from{transform:translateX(60px);opacity:0}to{transform:none;opacity:1}}
.cr170evo{display:grid;place-items:center;background:var(--glass)}
.cr170evo.cr170evoA{animation:crev170a 2s ease-out}
@keyframes crev170a{0%{background:var(--ink)}100%{background:var(--glass)}}
.cr170evo .crevo{display:flex;flex-direction:column;align-items:center;gap:10px;background:var(--s1);border:1px solid var(--line2);border-radius:var(--r);padding:24px 32px;box-shadow:var(--sh);color:var(--ink);font-size:15px;text-align:center;max-width:520px}
.cr170evo canvas{width:128px;height:128px;image-rendering:pixelated}
.cr170evo .crevn{font-size:28px}
.cr170evo .btn{min-height:44px}
@media (prefers-reduced-motion:reduce){${R} .crflash,${R} .crshake,${R} .crwob,${R} .crslide,.cr170evo.cr170evoA{animation:none}${R} .crbar i{transition:none}}
</style>`;
/* [old, new]: each old must occur exactly once in the built page */
const EDITS = [
  /* 2  fx129p: no peso theft. Two misses: the creature leaves; nothing is taken. */
  ['T.steal=p129steal(st.cash,T.sp,lv,T.guard);st.cash=Math.max(0,(st.cash|0)-T.steal);s.talks.run++;',
   'T.steal=0;s.talks.run++;   /* cr170a: no peso theft (a miss never costs pesos) */'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('cr170a: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('cr170a: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
/* clips: {file.mp3: "data:audio/mpeg;base64,..."} from audio/v170 (optional). Goes in <head> as window.CR170CLIPS (big embeds stay out of <body>). */
function patch(s, rt, data, clips) {
  if (/Math\.random/.test(rt)) throw new Error('cr170a: runtime must not use Math.random (seeded rng only)');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('cr170a: runtime must stay local');
  if (/<\/script/i.test(rt) || /<\/script/i.test(data)) throw new Error('cr170a: runtime or data contains a closing script tag');
  new Function(rt);
  const D = JSON.parse(data);
  if (D.v !== 1 || !Array.isArray(D.species) || D.types.length !== 6 || !D.routes.monte_popa || !D.trainers.yolanda) throw new Error('cr170a: data/creatures170.json is not v1');
  if (s.includes(MARK) || s.includes('<script id="cr170a_rt">') || s.includes('<style id="cr170a">')) throw new Error('cr170a already applied');
  if (!s.includes('<style id="fx169g">')) throw new Error('cr170a: run after fx169g');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('cr170a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="cr170a_rt">\nwindow.CR170DATA=' + JSON.stringify(D) + ';\n' + rt + '\n</script>\n' + s.slice(i);
  const cl = clips && Object.keys(clips).length ? '<script id="cr170a_clips">window.CR170CLIPS=' + JSON.stringify(clips) + ';</script>\n' : '';
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('cr170a: no </head>');
  return s.slice(0, h) + MARK + '\n' + cl + s.slice(h);
}
/* the v170 clips the data's voice map names, read from audio/v170 (a missing file is skipped with a note) */
function readClips(data) { const D = JSON.parse(data), dir = path.join(__dirname, '..', 'audio', 'v170'), out = {};
  for (const [k, f] of Object.entries(D.v170 || {})) { if (k[0] === '_' || out[f]) continue; const p = path.join(dir, f);
    if (!fs.existsSync(p)) { console.log('cr170a: no clip ' + f + ' (stays text or the audio/v170 path)'); continue }
    out[f] = 'data:audio/mpeg;base64,' + fs.readFileSync(p).toString('base64') }
  return out }
module.exports = { patch, MARK, CSS, EDITS, rep, readClips };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  /* s171: guard removed; cr170a is wired into build79 */
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('cr170a already applied');
  const data = fs.readFileSync(path.join(__dirname, '..', 'data', 'creatures170.json'), 'utf8');
  const out = patch(s, fs.readFileSync(path.join(__dirname, 'cr170a_rt.js'), 'utf8'), data, readClips(data));
  fs.writeFileSync(f, out);
  console.log('cr170a ok: ' + s.length + ' -> ' + out.length);
}
