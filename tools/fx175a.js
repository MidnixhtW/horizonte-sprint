/* fx175a (s175 «Islas» and «Frases marco», 2026-12-25). Late step after un174d.
   The user's ask: shrink the target (top few hundred words; memorised «language islands» for the talks he will have again and again:
   introducing himself, why he learns Spanish, what he likes, basic questions) and learn in chunks (high-frequency sentence frames with a
   swappable slot, comprehensible input first).
   A  Islas: 4 scripted talks (señorita Rina, Tari, Fredo, Tía Tachi), each Escucha -> Ensayo (pick from 3, a miss costs nothing) -> Dilo
      (line hidden, say it aloud, self-rate 1-3). Small peso reward once per day per island; «Isla dominada» after good runs on 2 days.
   B  Frases marco: 10 frames, D-pad Left/Right swaps the slot filler (120 ms feedback), then a 3-question «¿Qué dice?» check.
   C  A 9th door tile «Islas» on the ☰ menu; B backs out one level.
   D  Answers go to HZbr90.ans honestly (pick-from-3 = "recent"/3; Dilo = "prod"/0, line hidden), each item at most once per day;
      only the first finished run of a day counts toward «Isla dominada»; audio only for lines the data marks clip:true.
   All lines live in data/fx175a_islas.json (a Costeño-advisor fix is a data edit). Runtime: tools/fx175a_rt.js.
   No source anchors: the runtime and CSS go in before </body>, the marker before </head>. Refuses to apply twice; needs un174d.
   Exports patch(s, rt, data). Usage: node tools/fx175a.js [page.html]   (default cur/emp.html) */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx175a" content="applied">';
/* 11 id-nots: one more than un174a's 10, so the few overrides here (disabled answer buttons) win without touching anything outside #isl175a */
const B = 'html' + ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'].map(x => ':not(#' + x + '175a)').join('') + ' body';
const UI = 'var(--un-ui,"Atkinson Hyperlegible",system-ui,sans-serif)';
const DISP = 'var(--un-disp,"Pixelify Sans","Atkinson Hyperlegible",sans-serif)';
const R = `${B} #isl175a`;
const CSS = `<style id="fx175a">
/* the ☰ menu: a 9th door */
${B} #m164 .g164.g9175a{grid-template-columns:repeat(9,minmax(0,1fr))!important}
${B} #m164 .g164 .tl175a .te175a{display:block;font:500 12px/15px ${UI};color:var(--un-t2,#a7afbd);margin-top:2px}
/* Islas screens: dark slate, one gold action */
${R}{max-width:1090px;margin:0 auto;gap:10px!important;font-family:${UI};color:var(--un-t1,#e9edf5)}
${R} .en154{display:block;font:400 13px/17px ${UI};color:var(--un-t2,#a7afbd)}
${R} .hd175a{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
${R} .ht175a h1{margin:0;font:400 30px/36px ${DISP};color:var(--un-t1,#e9edf5)}
${R} .bk175a{flex:none;text-align:left}
${R} .lead175a{margin:0;font:400 16px/22px ${UI};color:var(--un-t1,#e9edf5)}
${R} h2.sc175a{margin:4px 0 0;font:400 18px/22px ${DISP};color:var(--un-t1,#e9edf5)}
${R} h2.sc175a .en154{display:inline;margin-left:8px}
${R} .ig175a{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1fr;gap:12px}
${R} .fg175a{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:1fr;gap:12px}
/* the list fills the screen: islands take 3 parts of the spare height, frames 2 (one min-height per text size, since #view is zoomed) */
${R}[data-scr=hub]{display:flex!important;flex-direction:column;min-height:686px;gap:12px!important}
${R}[data-scr=hub] .ig175a{flex:3 1 auto}
${R}[data-scr=hub] .fg175a{flex:2 1 auto}
${R}[data-scr=hub] h2.sc175a{margin-top:6px}
${R} .ic175a,${R} .fc175a{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;text-align:left;gap:4px;background:var(--un-s1,#161a21)!important;border:1px solid var(--un-line,#2a313c)!important;border-radius:8px;box-shadow:none!important;background-image:none!important;height:auto!important}
${R} .ic175a{min-height:140px!important;padding:16px 18px!important}
${R} .fc175a{min-height:72px!important;padding:12px 16px!important}
${R} .in175a,${R} .fn175a{font:700 18px/24px ${UI};color:var(--un-t1,#e9edf5)}
${R}[data-scr=hub] .fc175a{justify-content:center}
${R} .iw175a{font:600 14px/18px ${UI};color:var(--un-t1,#e9edf5)}
${R} .iw175a .en154{display:inline}
${R} .ps175a{margin-top:8px;font:600 13px/17px ${UI};color:var(--un-t3,#7d8696)}
${R} .nl175a{margin-top:auto;padding-top:10px;font:600 13px/17px ${UI};color:var(--un-t2,#a7afbd)}
${R} .nl175a .en154{display:inline}
${R} .mk175a{display:inline-flex;align-items:center;gap:5px;margin-top:6px;padding:2px 8px;border:1px solid var(--un-line2,#3a4250);border-radius:4px;font:600 12px/16px ${UI};color:var(--un-t2,#a7afbd)}
${R} .mk175a.dm175a{color:var(--un-gold,#e6b450);border-color:var(--un-gold,#e6b450)}
${R} .mk175a svg,${R} .fk175a svg,${R} .rw175a svg{width:12px;height:12px}
${R} .fk175a{position:absolute;top:8px;right:8px;color:var(--un-good,#7fc28a)}
${R} .br175a{display:flex;align-items:center;gap:14px}
${R} ol.ph175a{display:flex;gap:6px;margin:0;padding:0;list-style:none}
${R} ol.ph175a li{padding:4px 10px;border:1px solid var(--un-line,#2a313c);border-radius:4px;font:600 14px/18px ${UI};color:var(--un-t3,#7d8696)}
${R} ol.ph175a li .en154{display:inline;font-size:12px;color:inherit}
${R} ol.ph175a li.on{color:var(--un-t1,#e9edf5);border-color:var(--un-t2,#a7afbd);background:var(--un-s2,#1d222b)}
${R} ol.ph175a li.dn{color:var(--un-t2,#a7afbd)}
${R} .ct175a{font:400 16px/20px ${DISP};color:var(--un-t2,#a7afbd)}
${R} .wo175a{margin-left:auto;white-space:nowrap;font:600 14px/18px ${UI};color:var(--un-t1,#e9edf5)}
${R} .wo175a .en154{display:inline}
${R} .stg175a{display:flex;flex-direction:column;gap:8px;padding:14px 16px;background:var(--un-s1,#161a21);border:1px solid var(--un-line,#2a313c);border-radius:8px}
${R} .lg175a{display:flex;flex-direction:column;gap:2px;min-height:0}
${R} .pv175a{margin:0;font:400 14px/19px ${UI};color:var(--un-t3,#7d8696);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
${R} .pv175a b{color:var(--un-t2,#a7afbd);font-weight:600}
${R} .lc175a{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border-left:3px solid var(--un-line2,#3a4250);background:var(--un-s2,#1d222b);border-radius:4px}
${R} .lc175a.me175a{border-left-color:var(--un-t2,#a7afbd)}
${R} .lc175a.ok175a{border-left-color:var(--un-good,#7fc28a)}
${R} .lc175a.fx175a{border-left-color:var(--un-gold,#e6b450)}
${R} .lc175a.hid175a{border-left-style:dashed}
${R} .wh175a{font:400 15px/19px ${DISP};color:var(--un-gold,#e6b450)}
${R} .me175a .wh175a{color:var(--un-t2,#a7afbd)}
${R} .ln175a{margin:0;font:700 24px/31px ${UI};color:var(--un-t1,#e9edf5)}
${R} .big175a .ln175a{font-size:32px;line-height:40px}
${R}[data-ph=rehearse] .ln175a{font-size:21px;line-height:27px}
${R}[data-ph=rehearse] .lc175a{padding:8px 14px}
${R}[data-ph=rehearse] .stg175a{padding:10px 14px;gap:6px}
${R} .le175a{margin:0;font:400 14px/19px ${UI};color:var(--un-t2,#a7afbd)}
${R} .cue175a{margin:0;font:600 20px/26px ${UI};color:var(--un-t1,#e9edf5)}
${R} .ask175a{margin:2px 0 0;font:700 20px/26px ${UI};color:var(--un-t1,#e9edf5)}
${R} .ac175a{display:flex;flex-direction:column;gap:8px}
${R} .ops175a,${R} .rt175a{display:flex;flex-direction:column;gap:6px}
${R} .rt175a{flex-direction:row}
${R} .rt175a .rb175a{flex:1}
${R} .op175a{display:flex;align-items:center;gap:12px;justify-content:flex-start;text-align:left;min-height:48px;padding:6px 14px!important;font:600 19px/24px ${UI}!important;background:var(--un-s1,#161a21)!important;background-image:none!important;border:1px solid var(--un-line2,#3a4250)!important;box-shadow:none!important;color:var(--un-t1,#e9edf5)!important}
${R} .ox175a{flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:4px;background:var(--un-s3,#262c35);font:400 14px/1 ${DISP};color:var(--un-t2,#a7afbd)}
${R} .op175a.ok175a{border-color:var(--un-good,#7fc28a)!important;opacity:1!important}
${R} .op175a.no175a{border-color:var(--un-bad,#d9776b)!important;opacity:.75!important;text-decoration:line-through}
${R} .op175a[disabled]{opacity:1!important;cursor:default}
${R} .op175a.dim175a[disabled]{opacity:.45!important}
${R} .op175a.no175a[disabled]{opacity:.8!important}
${R} .pr175a{min-height:52px}
${R} .pr175a .s164{font-weight:700}
${R} .en175a .rw175a{margin:6px 0 0;font:600 16px/21px ${UI};color:var(--un-t1,#e9edf5)}
${R} .en175a .rw175a b{color:var(--un-gold,#e6b450)}
${R} .fs175a{padding:22px 20px}
${R} .fr175a{margin:0;font:700 40px/50px ${UI};color:var(--un-t1,#e9edf5)}
${R} .sl175a{display:inline-block;margin:0 2px 0 6px;padding:0 10px;border-bottom:3px solid var(--un-gold,#e6b450);background:var(--un-s2,#1d222b);border-radius:4px 4px 0 0;color:var(--un-gold,#e6b450)}
${R} .fe175a{font-size:17px;line-height:23px}
${R} .ch175a{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
${R} .cp175a{display:inline-flex;flex-direction:column;padding:5px 10px;border:1px solid var(--un-line,#2a313c);border-radius:4px;font:600 15px/19px ${UI};color:var(--un-t2,#a7afbd);cursor:pointer;transition:border-color .12s,color .12s}
${R} .cp175a i{font:400 12px/15px ${UI};font-style:normal;color:var(--un-t3,#7d8696)}
${R} .cp175a.on{border-color:var(--un-gold,#e6b450);color:var(--un-t1,#e9edf5)}
${R} .hn175a{margin:4px 0 0;font:600 14px/19px ${UI};color:var(--un-t2,#a7afbd)}
${R} .hn175a .en154{display:inline;margin-left:6px;font-size:12px}
${R} .hn175a kbd{display:inline-flex;align-items:center;justify-content:center;margin-right:4px}
${R} .hn175a kbd svg{width:12px;height:12px}
/* larger text sizes: a little bigger, still one screen */
${B}.ts1 #isl175a .ln175a{font-size:25px;line-height:32px}${B}.ts2 #isl175a .ln175a{font-size:26px;line-height:33px}
${B}.ts1 #isl175a .big175a .ln175a,${B}.ts2 #isl175a .big175a .ln175a{font-size:33px;line-height:41px}
${B}.ts1 #isl175a .op175a{font-size:20px!important;line-height:25px!important}${B}.ts2 #isl175a .op175a{font-size:20px!important;line-height:25px!important}
${B}.ts1 #isl175a .en154,${B}.ts2 #isl175a .en154,${B}.ts1 #isl175a .le175a,${B}.ts2 #isl175a .le175a{font-size:14px;line-height:18px}
${B}.ts1 #isl175a .in175a,${B}.ts1 #isl175a .fn175a,${B}.ts2 #isl175a .in175a,${B}.ts2 #isl175a .fn175a{font-size:16px;line-height:21px}
${B}.ts1 #isl175a[data-scr=hub]{min-height:604px}${B}.ts2 #isl175a[data-scr=hub]{min-height:528px}
${B}.ts2 #isl175a .ic175a{min-height:120px!important;padding:12px 14px!important}
${B}.ts2 #isl175a[data-scr=hub]{gap:8px!important}${B}.ts2 #isl175a .ig175a,${B}.ts2 #isl175a .fg175a{gap:8px}
${B}.ts2 #isl175a .fc175a{min-height:0!important;padding:8px 12px!important}
${B}.ts2 #isl175a .ps175a{margin-top:2px}${B}.ts2 #isl175a .nl175a{padding-top:4px}${B}.ts2 #isl175a[data-scr=hub] h2.sc175a{margin-top:2px}
${B}.ts1 #isl175a[data-ph=rehearse] .ln175a,${B}.ts2 #isl175a[data-ph=rehearse] .ln175a{font-size:22px;line-height:28px}
${B}.ts2 #isl175a[data-ph=rehearse]{gap:8px!important}
${B}.ts2 #isl175a[data-ph=rehearse] .op175a{min-height:40px;padding:4px 14px!important}
${B}.ts2 #isl175a[data-ph=rehearse] .ac175a,${B}.ts2 #isl175a[data-ph=rehearse] .ops175a{gap:5px}
${B}.ts2 #isl175a[data-ph=rehearse] .pr175a{min-height:46px}
${B}.ts2 #isl175a .hd175a .ht175a h1{font-size:28px;line-height:32px}
</style>`;
function patch(s, rt, data) {
  if (/Math\.random/.test(rt)) throw new Error('fx175a: runtime must not use chance');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(rt)) throw new Error('fx175a: runtime must stay local');
  if (/speechSynthesis|SpeechRecognition|getUserMedia|<input|<textarea|contenteditable/i.test(rt)) throw new Error('fx175a: no device voice, microphone or typing');
  if (/<\/script/i.test(rt)) throw new Error('fx175a: runtime contains a closing script tag');
  new Function(rt);
  const D = typeof data === 'string' ? JSON.parse(data) : data;
  if (!D || !Array.isArray(D.islands) || D.islands.length !== 4 || !Array.isArray(D.frames) || D.frames.length < 8) throw new Error('fx175a: bad data');
  D.islands.forEach(I => { if (I.lines.length < 6 || I.lines.length > 8) throw new Error('fx175a: island ' + I.id + ' needs 6-8 lines');
    I.lines.forEach((l, j) => { if (l.p && (!Array.isArray(l.wrong) || l.wrong.length !== 2 || j === 0)) throw new Error('fx175a: player line needs 2 wrong options and a line before it: ' + l.es) }) });
  D.frames.forEach(F => { if (F.es.split('___').length !== 2 || F.fill.length < 4 || F.fill.length > 6) throw new Error('fx175a: bad frame ' + F.id) });
  if (s.includes(MARK) || s.includes('<script id="fx175a_rt">') || s.includes('<style id="fx175a">')) throw new Error('fx175a already applied');
  if (!s.includes('<script id="un174d_rt">')) throw new Error('fx175a: run after un174d');
  const js = ('window.ISL175A=' + JSON.stringify(D, (k, v) => k[0] === '_' ? undefined : v) + ';\n' + rt).replace(/<\/script/gi, '<\\/script');
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx175a: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx175a_rt">\n' + js + '\n</script>\n' + s.slice(i);
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx175a: no </head>');
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, MARK, CSS };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx175a already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx175a_rt.js'), 'utf8'), fs.readFileSync(path.join(__dirname, '..', 'data', 'fx175a_islas.json'), 'utf8')));
  console.log('fx175a ok');
}
