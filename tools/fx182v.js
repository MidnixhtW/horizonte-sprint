/* fx182v (s153): the v182 re-recordings replace old shared-voice slices. Late build step (after fx181t).
   Lines come from audio/v182/*_manifest.json; only entries with status "ok" are used, so a failed line keeps its old clip.
     emily  E182_*.mp3  Iris My Love (ZBwnRDv8bTJaHNXcXHiA)    Emily's lines (finds, J1L, boss chat, V_fixE, V_intro, «Estoy muy orgullosa de ti.»)
     npc    C182_*.mp3  Claudia Isabel (heUagVbSyc7SphaYWFT3)  clinic, Mass, guides, J barks, rumours, doctor
     tachi  T182_01.mp3 Grandma Aurora (aYQAm4rWuigkeuRA5i92)  Tía Tachi's Pascua greeting
   Each clip is one take of exactly its text, whole file. For every ok line:
   1 a new audio tag (before F001.mp3) and its clip-loader key (the AppImage builder moves every x-hz-audio tag to audio/ by itself)
   2 the voice-map entry "text":["OLD",start,end] becomes "text":["NEW",0,null]
   3 the Oído costeño (VL47) row for the text, if any, gets the new voice id; Emily's rows carry who "emily"
     (fixes «Estoy muy orgullosa de ti.», tagged "claudia", and the two J1L rows with no speaker)
   4 the Tierras file-to-speaker map (TZ72.FV) lists the new file: E for Emily, J for the npc group (its barks are re-recorded too), T for Tachi
   5 an old file loses its tag, loader key and FV entry only when nothing else in the page names it after the repoint
     (J1L.mp3 keeps two muted lines and V_claudia1.mp3 the vecina lines, so both stay)
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s, opts). Usage: node tools/fx182v.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx182v" content="applied">';
const DIR = path.join(__dirname, '..', 'audio', 'v182');
const GROUPS = { emily: { voice: 'ZBwnRDv8bTJaHNXcXHiA', fv: 'E', who: 'emily' }, npc: { voice: 'heUagVbSyc7SphaYWFT3', fv: 'J', who: null }, tachi: { voice: 'aYQAm4rWuigkeuRA5i92', fv: 'T', who: null } };
const Q = JSON.stringify;
const TAG = f => '<script type="text/x-hz-audio" data-f="' + f + '">';
const LOAD_A = 'const VAUD=(()=>{const keys=new Set([', LOAD_B = ']),cache={};';
const FV_A = '"FV": {', FV_B = '}};';
function lines() {
  const out = [];
  for (const g of Object.keys(GROUPS)) {
    const m = JSON.parse(fs.readFileSync(path.join(DIR, g + '_manifest.json'), 'utf8'));
    for (const e of m) if (e.status === 'ok') {
      if (e.voice !== GROUPS[g].voice) throw new Error('fx182v: ' + e.file + ' voice ' + e.voice + ' is not the ' + g + ' voice');
      out.push(Object.assign({ group: g }, e));
    }
  }
  return out;
}
function cnt(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n }
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('fx182v: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function refs(s, f) {
  let n = 0, i = -1;
  while ((i = s.indexOf(f, i + 1)) >= 0) { const c = s.charCodeAt(i - 1); if (!((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95)) n++ }
  return n;
}
const num = v => v === null ? 'null' : String(v);
function block(s, a, b, fmt) {
  if (cnt(s, a) !== 1) throw new Error('fx182v: ' + a + ' matched ' + cnt(s, a) + 'x');
  const i = s.indexOf(a) + a.length, j = s.indexOf(b, i);
  if (j < 0) throw new Error('fx182v: no end for ' + a);
  const raw = s.slice(i, j), v = fmt.parse(raw);
  if (fmt.str(v) !== raw) throw new Error('fx182v: ' + a + ' has an unexpected format');
  return { i, j, v };
}
const LIST = { parse: r => JSON.parse('[' + r + ']'), str: v => Q(v).slice(1, -1) };
const FVF = { parse: r => JSON.parse('{' + r + '}'), str: v => Object.keys(v).map(k => Q(k) + ': ' + Q(v[k])).join(', ') };
const VL_A = 'const VL47=([', VL_B = ']).filter(x=>VMAP[x[0]]);';
function vlRow(s, text) {
  if (cnt(s, VL_A) !== 1 || cnt(s, VL_B) !== 1) throw new Error('fx182v: VL47 list not found');
  const i0 = s.indexOf(VL_A), j0 = s.indexOf(VL_B, i0), V = s.slice(i0, j0);
  const a = '[' + Q(text) + ',"', k = cnt(V, a);
  if (k === 0) return null;
  if (k !== 1) throw new Error('fx182v: VL47 row matched ' + k + 'x: ' + text);
  const i = V.indexOf(a), j = V.indexOf(']', i + a.length);
  const row = V.slice(i, j + 1), r = JSON.parse(row);
  if (r.length !== 3 || r[0] !== text || !/^[A-Za-z0-9]{20}$/.test(r[2])) throw new Error('fx182v: odd VL47 row: ' + row.slice(0, 90));
  return { at: i0 + i, row, r };
}
function cutTag(s, f) {
  const a = TAG(f);
  if (cnt(s, a) !== 1) throw new Error('fx182v: tag ' + f + ' matched ' + cnt(s, a) + 'x');
  const i = s.indexOf(a), j = s.indexOf('</script>', i);
  let e = j + 9; if (s[e] === '\n') e++;
  return s.slice(0, i) + s.slice(e);
}
function patch(s, opts) {
  opts = opts || {};
  if (s.includes(MARK)) throw new Error('fx182v already applied');
  const L = opts.lines || lines();
  const b64 = opts.b64 || (f => fs.readFileSync(path.join(DIR, f)).toString('base64'));
  const log = { tags: 0, vmap: 0, vl47: 0, who: 0, fv: 0, dropped: [], kept: [] };
  if (!L.length) throw new Error('fx182v: no ok lines');
  for (const e of L) {
    if (!GROUPS[e.group]) throw new Error('fx182v: unknown group ' + e.group);
    if (s.includes(TAG(e.file))) throw new Error('fx182v: ' + e.file + ' is already in the page');
    if (cnt(s, Q(e.text) + ':["') !== 1) throw new Error('fx182v: voice map has ' + cnt(s, Q(e.text) + ':["') + ' entries for ' + e.text);
  }
  const keys0 = block(s, LOAD_A, LOAD_B, LIST).v, fv0 = block(s, FV_A, FV_B, FVF).v;
  /* 1 audio tags */
  let tags = '';
  for (const e of L) {
    const d = b64(e.file);
    if (!/^[A-Za-z0-9+/]+=*$/.test(d) || d.length < 1000) throw new Error('fx182v: bad clip data ' + e.file);
    tags += TAG(e.file) + d + '</script>\n'; log.tags++;
  }
  s = rep(s, TAG('F001.mp3'), tags + TAG('F001.mp3'));
  /* 2 voice map, 3 VL47 */
  const old = [];
  for (const e of L) {
    s = rep(s, Q(e.text) + ':[' + Q(e.old_file) + ',' + num(e.old_start) + ',' + num(e.old_end) + ']', Q(e.text) + ':[' + Q(e.file) + ',0,null]');
    log.vmap++; if (old.indexOf(e.old_file) < 0) old.push(e.old_file);
    const v = vlRow(s, e.text);
    if (v) {
      const g = GROUPS[e.group], who = g.who || v.r[1];
      if (who !== v.r[1]) log.who++;
      s = s.slice(0, v.at) + Q([e.text, who, g.voice]) + s.slice(v.at + v.row.length); log.vl47++;
    }
  }
  /* 5 old files nothing else names (the page still holds the first loader list and FV map here) */
  const drop = [];
  for (const f of old) {
    const known = 1 + (keys0.indexOf(f) >= 0 ? 1 : 0) + (Object.prototype.hasOwnProperty.call(fv0, f) ? 1 : 0);
    if (refs(s, f) === known) drop.push(f); else log.kept.push(f);
  }
  for (const f of drop) { s = cutTag(s, f); log.dropped.push(f) }
  /* loader keys and 4 FV map, each rewritten once */
  const keys = keys0.filter(k => drop.indexOf(k) < 0).concat(L.map(e => e.file));
  let b = block(s, LOAD_A, LOAD_B, LIST); s = s.slice(0, b.i) + LIST.str(keys) + s.slice(b.j);
  const fv = {}; for (const k of Object.keys(fv0)) if (drop.indexOf(k) < 0) fv[k] = fv0[k];
  for (const e of L) fv[e.file] = GROUPS[e.group].fv;
  log.fv = L.length;
  b = block(s, FV_A, FV_B, FVF); s = s.slice(0, b.i) + FVF.str(fv) + s.slice(b.j);
  for (const f of drop) if (refs(s, f)) throw new Error('fx182v: ' + f + ' is still named after the drop');
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx182v: no </head>');
  s = s.slice(0, j) + MARK + '\n' + s.slice(j);
  if (opts.log) Object.assign(opts.log, log);
  return s;
}
module.exports = { patch, lines, refs, GROUPS, MARK, DIR, TAG, LOAD_A, LOAD_B, FV_A, FV_B };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8'), log = {};
  const o = patch(s, { log });
  fs.writeFileSync(f, o);
  console.log('fx182v ok: ' + log.tags + ' clips, ' + log.vmap + ' voice-map entries, ' + log.vl47 + ' VL47 rows (' + log.who + ' speaker fixes), ' + log.fv + ' FV entries; dropped ' + log.dropped.join(' ') + '; kept ' + log.kept.join(' ') + '; ' + s.length + ' -> ' + o.length);
}
