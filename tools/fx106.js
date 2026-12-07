/* fx106 (2026-12-07): new voices, all recorded on eleven_v4.
   Emily's lines now use the Luna voice (V_intro, V_boss_emily, V_fixE, and her four lines that sat in J1 move to J1L).
   Every other line on the old voice (doctor, guide, priest, npc72 barks) now uses Iris My Love (J1, V_doc1, V72_J1..J3).
   All of the player's lines are re-recorded in Empa's Voice on v4 (30 new _h files) and the old player clips are removed.
   Each clip was recorded as one take with long pauses and cut at the silences, checked against the text length. */
const fs = require('fs');
const path = require('path');
const F = 'cur/emp.html';
const T = __dirname;
const A = path.join(T, '..', 'audio', 'v106');
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx106-applied')) throw new Error('fx106 already applied');
const cnt = a => s.split(a).length - 1;
const segs = JSON.parse(fs.readFileSync(path.join(T, 'segs106.json'), 'utf8'));
const me = JSON.parse(fs.readFileSync(path.join(T, 'mejobs106.json'), 'utf8'));
const li = JSON.parse(fs.readFileSync(path.join(T, 'lijobs106.json'), 'utf8'));
const jobs = li.concat(me);
const b64 = n => fs.readFileSync(path.join(A, n + '.mp3')).toString('base64');
const tagRe = f => new RegExp('<script type="text/x-hz-audio" data-f="' + f.replace(/\./g, '\\.') + '">[^<]*</script>\\n?', 'g');

/* 1. replace audio of files that keep their name */
const KEEP = ['V_intro', 'V_boss_emily', 'V_fixE', 'J1', 'V_doc1', 'V72_J1', 'V72_J2', 'V72_J3'];
for (const n of KEEP) {
  const re = tagRe(n + '.mp3'); const m = s.match(re);
  if (!m || m.length !== 1) throw new Error('fx106: tag ' + n + ' found ' + (m ? m.length : 0));
  s = s.replace(re, '<script type="text/x-hz-audio" data-f="' + n + '.mp3">' + b64(n) + '</script>\n');
}

/* 2. remap every line to its new clip; remember which old files the player lines came from */
const oldFiles = new Set();
let changed = 0;
for (const [name, lines] of jobs) {
  const sg = segs[name];
  if (!sg || sg.length !== lines.length) throw new Error('fx106: segs for ' + name);
  lines.forEach((t, i) => {
    const k = JSON.stringify(t);
    const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ':\\["([^"]+)",([\\d.]+),(null|[\\d.]+)\\]', 'g');
    let hit = 0;
    s = s.replace(re, (all, f) => { hit++; if (name.endsWith('_h') || /_h[ab]$/.test(name)) oldFiles.add(f); return k + ':["' + name + '.mp3",' + sg[i][0] + ',' + sg[i][1] + ']'; });
    if (!hit) throw new Error('fx106: no VMAP entry for ' + t);
    changed += hit;
  });
}

/* 3. new audio tags and loader keys */
const NEW = ['J1L'].concat(me.map(j => j[0]));
const first = s.indexOf('<script type="text/x-hz-audio"');
if (first < 0) throw new Error('fx106: no audio tags');
s = s.slice(0, first) + NEW.map(n => '<script type="text/x-hz-audio" data-f="' + n + '.mp3">' + b64(n) + '</script>\n').join('') + s.slice(first);
if (cnt('const keys=new Set([') !== 1) throw new Error('fx106: keys set');
s = s.replace('const keys=new Set([', 'const keys=new Set([' + NEW.map(n => JSON.stringify(n + '.mp3')).join(',') + ',');

/* 4. speaker letters for the Tierras barks: Luna gets her own letter, Iris keeps J (the J barks are hers now) */
for (const n of ['V_intro', 'V_boss_emily', 'V_fixE']) {
  const a = '"' + n + '.mp3": "J"'; if (cnt(a) !== 1) throw new Error('fx106: FV ' + n);
  s = s.replace(a, '"' + n + '.mp3": "E"' + (n === 'V_intro' ? ', "J1L.mp3": "E"' : ''));
}

/* 5. drop the old player clips once nothing points at them */
const dropped = [];
for (const f of oldFiles) {
  if (cnt('"' + f + '"') !== 2) { console.log('fx106: keeping', f, cnt('"' + f + '"')); continue; }
  const re = tagRe(f); const m = s.match(re);
  if (!m || m.length !== 1) throw new Error('fx106: old tag ' + f);
  s = s.replace(re, '');
  const k1 = '"' + f + '",', k2 = ',"' + f + '"';
  if (cnt(k1) === 1) s = s.replace(k1, ''); else if (cnt(k2) === 1) s = s.replace(k2, ''); else throw new Error('fx106: key ' + f);
  if (cnt('"' + f + '"') !== 0) throw new Error('fx106: still refs ' + f);
  dropped.push(f);
}
s = s.replace('</head>', '<meta name="fx106-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx106 ok: remapped', changed, 'entries; new', NEW.length, 'clips; dropped', dropped.length, dropped.join(' '));
