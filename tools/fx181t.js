/* fx181t (s152): Tía Tachi's Pascua greeting comes back with new words and a new clip. Late build step (after fx177h).
   The old words «¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?» played in señorita Rina's voice, so
   tools/p122_boss.js MUTE122b drops that voice-map key at load and tools/fx93.js removes its Oído costeño row. Both stay as they are:
   the old text and its N2.mp3 slice never play again.
   New words (Costeño advisor approved), speaker Tía Tachi:
     «¡Al-Masih qam! Así decimos en el Líbano. ¿Y ustedes allá cómo lo dicen?»
     "Christ is risen! That's how we say it in Lebanon. How do you say it?"
   Clip: audio/v181/T_tachi1.mp3, one take of exactly that text, Iris My Love (ZBwnRDv8bTJaHNXcXHiA, eleven_v4), whole file.
   1 new audio tag data-f="T_tachi1.mp3" and its loader key (the AppImage builder moves every x-hz-audio tag to audio/ by itself)
   2 voice-map entry for the new text, next to the muted old one
   3 Oído costeño (VL47) row: new text, who "tachi" (the drill shows «🎧 Tachi»), voice ZBwnRDv8bTJaHNXcXHiA
   4 f_pascua (Pascua en la familia), already labelled Tía Tachi, shows the new words and English sub-line, so the clip plays there
   5 the fx159a also-correct rule for the Paschal reply still knows the question in its new words
   Anchors (each exactly once) through rep(). Refuses to apply twice. Exports patch(s). Usage: node tools/fx181t.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx181t" content="applied">';
const CLIP = 'T_tachi1.mp3';
const VOICE = 'ZBwnRDv8bTJaHNXcXHiA';
const OLD = '¡Al-Masih qam! Así decimos en el Líbano. ¿Cómo lo dicen ustedes?';
const NEW = '¡Al-Masih qam! Así decimos en el Líbano. ¿Y ustedes allá cómo lo dicen?';
const OLD_EN = "Christ is risen! That's how we say it in Lebanon. How do you all say it?";
const NEW_EN = "Christ is risen! That's how we say it in Lebanon. How do you say it?";
const MP3 = path.join(__dirname, '..', 'audio', 'v181', 'T_tachi1.mp3');
const Q = JSON.stringify;
function rep(s, a, b) {
  const k = s.split(a).length - 1;
  if (k !== 1) throw new Error('fx181t: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function swaps(b64) {
  return [
    ['<script type="text/x-hz-audio" data-f="F001.mp3">',
     '<script type="text/x-hz-audio" data-f="' + CLIP + '">' + b64 + '</script>\n<script type="text/x-hz-audio" data-f="F001.mp3">'],
    ['"ci36.mp3"]),cache={};', '"ci36.mp3",' + Q(CLIP) + ']),cache={};'],
    [Q(OLD) + ':["N2.mp3",21.33,25.7],', Q(OLD) + ':["N2.mp3",21.33,25.7],' + Q(NEW) + ':[' + Q(CLIP) + ',0,null],'],
    ['"BkyWsgIYNaGfKkrc5JgH"]]).filter(x=>VMAP[x[0]]);', '"BkyWsgIYNaGfKkrc5JgH"],' + Q([NEW, 'tachi', VOICE]) + ']).filter(x=>VMAP[x[0]]);'],
    ['R("Tía Tachi",' + Q(OLD) + ',' + Q(OLD_EN) + ',', 'R("Tía Tachi",' + Q(NEW) + ',' + Q(NEW_EN) + ','],
    ['{q:/cristo ha resucitado|qu[eé] se responde|c[oó]mo lo dicen ustedes/i', '{q:/cristo ha resucitado|qu[eé] se responde|c[oó]mo lo dicen\\b/i']
  ];
}
function patch(s, b64) {
  if (s.includes(MARK)) throw new Error('fx181t already applied');
  if (s.includes('data-f="' + CLIP + '"')) throw new Error('fx181t: ' + CLIP + ' is already in the page');
  if (b64 == null) b64 = fs.readFileSync(MP3).toString('base64');
  if (!/^[A-Za-z0-9+/]+=*$/.test(b64) || b64.length < 1000) throw new Error('fx181t: bad clip data');
  for (const [a, b] of swaps(b64)) s = rep(s, a, b);
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx181t: no </head>');
  return s.slice(0, j) + MARK + '\n' + s.slice(j);
}
module.exports = { patch, swaps, MARK, CLIP, VOICE, OLD, NEW, OLD_EN, NEW_EN, MP3 };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx181t ok: ' + swaps('').length + ' anchors; ' + s.length + ' -> ' + o.length);
}
