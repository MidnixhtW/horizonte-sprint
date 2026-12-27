/* fx183w (s154): the v183 recordings give a voice to lines that had none. Late build step (after fx182v).
   Lines come from audio/v183/rec*_manifest.json; only entries with status "ok" are used. Each clip is one take of exactly its text,
   whole file. Voices are checked against the cast (Emily = Iris My Love, player = Empa's Voice, señorita Rina = Nubia,
   Tía Tachi = Grandma Aurora, women NPCs = Claudia Isabel, and the recorded voices of Baye, Tari, Fredo and cousins, taxi/vendor,
   elder/priest and Seño Yolanda).
   For every used line:
   1 a new audio tag (before F001.mp3) and its clip-loader key
   2 a voice-map entry "text":["FILE",0,null] (no recorded text is on any mute list, so no mute list changes)
   3 the Tierras file-to-speaker map (TZ72.FV) gets the file under its voice's letter; an Oído costeño (VL47) row with the same text
     gets the new voice id
   Not used (reported by the run): the four ñapa clips (they say the stall's item id, never shown as a line) and
   «Muy bien, gracias a Dios. ¿Y usted?» (its voice-map key is the player's V_me4 clip; Islas Tía Tachi keeps it text).
   Screens that showed a recorded line without playing it now play it:
     Confianza (gift reactions, keepsake, shared dish, perk barks, reaction after a scene reply), La vitrina de Tía Tachi,
     El taller de Maestro Lucho, the La Tienda stall greeting and the family gift reaction, the creature-fight twists (question,
     miss, telegraph) and route visitors (first line, «Otra vez»), the Tierras trait line before the first question,
     the ci2 story's re-recorded sentences, the Campaña Escucha «Tú dirías» line, the two Tu vida replies to Baye (MINE),
     the Islas lines (clip:true in the page data).
   Whole-file clips now report their length to the Tierras timing (HZvdur72), so a bark waits for the reply before it.
   Text: Don Chepe's c_tachi line follows the advisor (Tía Tachi lives in Florida).
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s, opts). Usage: node tools/fx183w.js [page.html] */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="fx183w" content="applied">';
const DIR = path.join(__dirname, '..', 'audio', 'v183');
const MANIFESTS = ['rec0_manifest.json', 'rec1_manifest.json', 'rec2_manifest.json', 'rec3_manifest.json'];
const VOICES = {
  ZBwnRDv8bTJaHNXcXHiA: { name: 'Iris My Love', fv: 'E', who: 'emily' },
  Mj3DqkaO7pGoLz6e6049: { name: "Empa's Voice", fv: null },
  lwdhRScZZDhJwqDafsVP: { name: 'Nubia', fv: 'N' },
  aYQAm4rWuigkeuRA5i92: { name: 'Grandma Aurora', fv: 'T' },
  heUagVbSyc7SphaYWFT3: { name: 'Claudia Isabel', fv: 'J' },
  XcXHoiygRdQvgfZ3z16a: { name: 'Baye voice (B)', fv: 'B' },
  LAVrBh3I6l6Gchfdid84: { name: 'Daniel (Tari)', fv: 'L' },
  MFczlrjgpEos5t8Rwlto: { name: 'Orozco (Fredo, cousins)', fv: 'O' },
  SsO7anq9lnFq4QW8bfch: { name: 'taxi/vendor (A)', fv: 'A' },
  Y4HwpMNrBWN5dFKi5Lw8: { name: 'elder/priest (K)', fv: 'K' },
  dryRqjCZ4tHBu41j2zXc: { name: 'Mechi (Seño Yolanda)', fv: null }
};
const CAST = [[/^Emily$/, 'ZBwnRDv8bTJaHNXcXHiA'], [/^player$/, 'Mj3DqkaO7pGoLz6e6049'], [/^Señorita Rina/, 'lwdhRScZZDhJwqDafsVP'],
  [/^Tía Tachi$/, 'aYQAm4rWuigkeuRA5i92'], [/^Baye$/, 'XcXHoiygRdQvgfZ3z16a'], [/^Tari/, 'LAVrBh3I6l6Gchfdid84'], [/^Fredo$/, 'MFczlrjgpEos5t8Rwlto']];
const SKIP = {
  VB398: 'ñapa: the clip says the stall item id «panela», the screen shows the ñapa sentence',
  VB399: 'ñapa: the clip says the stall item id «mojarra», the screen shows the ñapa sentence',
  VB400: 'ñapa: the clip says the stall item id «avioncito», the screen shows the ñapa sentence',
  VB401: 'ñapa: the clip says the item «mango biche» (id mangobiche), the screen shows the ñapa sentence',
  VB640: 'the voice-map key already plays the player saying it (V_me4_h.mp3) in the Campaña trees'
};
const FIX = [['¿Y Tachi qué? ¿Sigue pescando en el espigón?', '¿Y Tachi qué? ¿Allá en Florida sigue pescando?'],
  ['And Tachi? Still fishing at the jetty?', 'And Tachi? Still fishing over there in Florida?']];
const MINE_ADD = /^Tu vida · your reply to Baye/;
const ISLAS = /^Islas /;
const CI2 = [[/^Cuento ci2 «El domingo en familia», sentence 1 /, '0'], [/^Cuento ci2, sentence 5 /, '18.6']];
const Q = JSON.stringify;
const TAG = f => '<script type="text/x-hz-audio" data-f="' + f + '">';
const LOAD_A = 'const VAUD=(()=>{const keys=new Set([', LOAD_B = ']),cache={};';
const FV_A = '"FV": {', FV_B = '}};';
const VL_A = 'const VL47=([', VL_B = ']).filter(x=>VMAP[x[0]]);';
const VM_A = '});window.HZvm88=VMAP;const vEls={};';
const ISL_A = 'window.ISL175A=';
function lines() {
  const out = [], skipped = [];
  for (const mf of MANIFESTS) {
    const m = JSON.parse(fs.readFileSync(path.join(DIR, mf), 'utf8'));
    for (const e of m) {
      if (e.status !== 'ok') continue;
      const file = path.basename(String(e.file));
      if (!/^W183_\d_\d{2,3}\.mp3$/.test(file)) throw new Error('fx183w: odd file name ' + e.file);
      if (!VOICES[e.voice]) throw new Error('fx183w: ' + file + ' voice ' + e.voice + ' is not a cast voice');
      for (const [re, v] of CAST) if (re.test(e.speaker) && e.voice !== v) throw new Error('fx183w: ' + file + ' (' + e.speaker + ') is not in ' + v);
      const x = { id: e.id, text: e.text, file, voice: e.voice, speaker: e.speaker, where: e.where || '' };
      if (SKIP[e.id]) skipped.push(Object.assign({ why: SKIP[e.id] }, x)); else out.push(x);
    }
  }
  return { lines: out, skipped };
}
function cnt(s, a) { let n = 0, i = -1; while ((i = s.indexOf(a, i + 1)) >= 0) n++; return n }
function rep(s, a, b) {
  if (a instanceof RegExp) {
    const m = s.match(a), k = m ? m.length : 0;
    if (k !== 1) throw new Error('fx183w: anchor matched ' + k + 'x (want 1): ' + a.source.slice(0, 90));
    return s.replace(a, () => b.replace('$1', m[0].replace(a, '$1')));
  }
  const k = cnt(s, a);
  if (k !== 1) throw new Error('fx183w: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function block(s, a, b, fmt) {
  if (cnt(s, a) !== 1) throw new Error('fx183w: ' + a + ' matched ' + cnt(s, a) + 'x');
  const i = s.indexOf(a) + a.length, j = s.indexOf(b, i);
  if (j < 0) throw new Error('fx183w: no end for ' + a);
  const raw = s.slice(i, j), v = fmt.parse(raw);
  if (fmt.str(v) !== raw) throw new Error('fx183w: ' + a + ' has an unexpected format');
  return { i, j, v };
}
const LIST = { parse: r => JSON.parse('[' + r + ']'), str: v => Q(v).slice(1, -1) };
const FVF = { parse: r => JSON.parse('{' + r + '}'), str: v => Object.keys(v).map(k => Q(k) + ': ' + Q(v[k])).join(', ') };
const VLF = { parse: r => JSON.parse('[' + r + ']'), str: v => Q(v).slice(1, -1) };

/* screens that show a recorded line and never played it: [anchor, replacement] */
const PLAY = [
  /* Confianza (fx129f) */
  ['function sayPerk(w,extra){const k=PERK[w];',
   'function perkV183w(t){setTimeout(()=>{let d=0;try{d=Math.max(0,(window.HZvoiceUntil72||0)-performance.now())}catch(_){}setTimeout(()=>playF(t),Math.min(6000,d)+150)},60)}\nfunction sayPerk(w,extra){const k=PERK[w];perkV183w(k.say);'],
  ['Z.pick=i;const p=S().p[sc.who],first=!p.seen[sc.r];', 'Z.pick=i;playF(sc.opts[i][1]);const p=S().p[sc.who],first=!p.seen[sc.r];'],
  ['const g2=gain(w,GAIN[tier],"gift:"+k);saveF();const re=GIFT_RE[w][tier];',
   'const g2=gain(w,GAIN[tier],"gift:"+k);saveF();const re=GIFT_RE[w][tier];try{const L183w=[re[0]].concat(ks?[KEEP[w].say]:[]).filter(hasClipF);if(L183w.length&&window.HZplaySeq)HZplaySeq(L183w)}catch(_){}'],
  ['p.dish=td;gain(w,GAIN.dish,"dish");saveF();try{sfx.ok(2)}catch(_){}', 'p.dish=td;gain(w,GAIN.dish,"dish");saveF();try{sfx.ok(2)}catch(_){}playF(d.say);'],
  /* La vitrina de Tía Tachi (fx129s) */
  ['const say=VS.say||(n>=FISH.length?GIFT[15].ta:anyDon||!n?TA_IDLE:TA_DONE);',
   'const say=VS.say||(n>=FISH.length?GIFT[15].ta:anyDon||!n?TA_IDLE:TA_DONE);if(VS.hz183w!==say[0]){VS.hz183w=say[0];setTimeout(()=>playS(say[0]),250)}'],
  ['VS.say=null;try{openScreen(renderV)}catch(_){return}', 'VS.say=null;VS.hz183w=null;try{openScreen(renderV)}catch(_){return}'],
  /* El taller de Maestro Lucho (fx132pets): his lines on each render, only the ones not on screen just before */
  ['v.innerHTML=s132ptRoot(inner);s132ptFocus()}',
   'v.innerHTML=s132ptRoot(inner);s132ptFocus();s132ptHear183w(v)}\nfunction s132ptHear183w(v){try{const vm=s132ptVm()||{};const L=[...v.querySelectorAll(".s132ptsay")].map(e=>{const m=/«([^»]+)»/.exec(e.textContent||"");return m?m[1].trim():""}).filter(t=>t&&vm[t]);' +
   'const prev=S132PT.heard183w||[],nw=L.filter(t=>prev.indexOf(t)<0);S132PT.heard183w=L;if(nw.length&&window.HZplaySeq)setTimeout(()=>{try{HZplaySeq(nw)}catch(_){}},250)}catch(_){}}'],
  ['function s132ptOpenTaller(back,tab,focus){const s=s132ptS();s.visits++;', 'function s132ptOpenTaller(back,tab,focus){const s=s132ptS();s.visits++;S132PT.heard183w=null;'],
  /* La Tienda (fx132shop; Don Ruperto and Seño Toña are stalls of it): the greeting, and a family member's thanks for a gift */
  ['if(S132SH.lastStall!==k){S132SH.lastStall=k;', 'if(S132SH.lastStall!==k){S132SH.lastStall=k;S132SH.hz183w=null;'],
  ['const greet=S132SH.say[k]||(o.pick[k]&&!o.bought.includes(k)&&(s.vis[k]|0)%2===1?V.of:V.hi[((s.vis[k]|0)+1)%2]);',
   'const greet=S132SH.say[k]||(o.pick[k]&&!o.bought.includes(k)&&(s.vis[k]|0)%2===1?V.of:V.hi[((s.vis[k]|0)+1)%2]);if(!S132SH.say[k]&&S132SH.hz183w!==k+"|"+greet[0]){S132SH.hz183w=k+"|"+greet[0];setTimeout(()=>{if(S132SH.v==="stall"&&S132SH.stall===k)s132shPlay(greet[0])},250)}'],
  ['if(G.res){const R=G.res,P=S132SH_FAM[R.w];', 'if(G.res){const R=G.res,P=S132SH_FAM[R.w];if(!R.already&&!R.hz183w){R.hz183w=1;setTimeout(()=>s132shPlay(R.re[0]),250)}'],
  /* creature fights and the route (tw172a) */
  ['C.msg="";H._t.act({t:"frase",q});return}', 'C.msg="";H._t.act({t:"frase",q});say172a(q.q);return}'],
  ['else TW172a.flash=`${E172a(R.miss[0])}${gl172a(R.miss[1])}`}', 'else{TW172a.flash=`${E172a(R.miss[0])}${gl172a(R.miss[1])}`;say172a(R.miss[0])}}'],
  ['if(tele&&info&&!info.querySelector(".crtele.tw172a"))info.insertAdjacentHTML("beforeend",`<div class="crtele tw172a" role="status" data-k="${tele.k}">${tele.h}</div>`);',
   'if(tele&&info&&!info.querySelector(".crtele.tw172a"))info.insertAdjacentHTML("beforeend",`<div class="crtele tw172a" role="status" data-k="${tele.k}">${tele.h}</div>`);if(tele&&tw.tl183w!==tele.k){tw.tl183w=tele.k;const TT=tele.k==="parche"?null:(D172a.events||{})[tele.k];if(TT&&TT.tele)say172a(TT.tele[0])}'],
  ['document.body.appendChild(d);visitDraw172a(d);',
   'document.body.appendChild(d);visitDraw172a(d);try{const v0=t.visit;say172a(v0.id==="eusebio"&&(v0.talk|0)<2&&!v0.res?V.talk[v0.talk|0][0]:V.line[0])}catch(_){}'],
  ['if(a==="again"){v.res=null;v.n=(v.n|0)+1;save172a();return visitDraw172a(d)}', 'if(a==="again"){v.res=null;v.n=(v.n|0)+1;save172a();say172a(V.line[0]);return visitDraw172a(d)}'],
  /* Las Tierras: a street foe's trait line plays before the first question; whole-file clips report their length */
  [/\{toast\("No lines here yet\."\);return\}(\s*)F=base;snd\("enc"\);go\(renderFight\);nextQ\(\)\}/g,
   '{toast("No lines here yet.");return}$1F=base;snd("enc");go(renderFight);{const tl=base.trait&&base.line&&base.line[0];const ok=!!(tl&&window.HZvoiced&&HZvoiced(tl)&&window.HZplayLine&&HZplayLine(tl));const d=ok?(dur72(tl)||2.2):0;if(d>0)setTimeout(()=>{if(F===base&&!base.q)nextQ()},Math.round(d*1000)+350);else nextQ()}}'],
  ['window.HZvdur72=t=>{const e=VMAP[String(t||"").trim()];return e&&e[2]!=null?Math.max(.3,e[2]-Math.max(0,e[1])):0};',
   'window.HZvdur72=t=>{const e=VMAP[String(t||"").trim()];if(e&&e[2]!=null)return Math.max(.3,e[2]-Math.max(0,e[1]));if(!e)return 0;try{const a=vEl(e[0]);return isFinite(a.duration)&&a.duration>0?Math.max(.3,a.duration-Math.max(0,e[1])):0}catch(_){return 0}};'],
  /* the ci2 story: a re-recorded sentence plays where its old audio is jumped over */
  ['if(K)for(const [a,b] of K)if(t>=a&&t<b){ciAud.currentTime=b;return}}catch(_){}',
   'if(K)for(const [a,b] of K)if(t>=a&&t<b){ciAud.currentTime=b;try{window.HZcifill183w&&HZcifill183w(CIS.S.id,a,ciAud)}catch(_){}return}}catch(_){}'],
  /* La Campaña · Escucha: the «Tú dirías» line plays once it has a clip */
  ['wire();if(!you&&l.es&&!CP.played){CP.played=true;play([l.es])}}', 'wire();if(l.es&&!CP.played&&(!you||has(l.es))){CP.played=true;play([l.es])}}']
];
function cifill(map) {
  return '<script>\n(function(){const F183w=' + Q(map) + ';\n' +
    'window.HZcifill183w=function(id,a,au){const m=F183w[id],f=m&&m[String(a)];if(!f||!au)return;const done=au.__f183w||(au.__f183w={});if(done[a])return;done[a]=1;' +
    'try{if(st.prog.voice===false)return}catch(_){}let src=null;try{src=VAUD[f]}catch(_){}if(!src)return;' +
    'const live=()=>{try{return window.HZci172z&&HZci172z.aud===au&&!!document.querySelector("[data-cs]")}catch(_){return false}};' +
    'au.pause();const x=new Audio(src);try{x.playbackRate=au.playbackRate||1}catch(_){}let gone=false;const go=()=>{if(gone)return;gone=true;if(!live())return;try{const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch(_){}};' +
    'x.onended=go;x.onerror=go;try{const p=x.play();if(p&&p.catch)p.catch(go)}catch(_){go()}au.addEventListener("ended",()=>{au.__f183w={}},{once:true})};})();\n</script>\n';
}
function patch(s, opts) {
  opts = opts || {};
  if (s.includes(MARK)) throw new Error('fx183w already applied');
  const R = opts.lines ? { lines: opts.lines, skipped: opts.skipped || [] } : lines();
  const L = R.lines;
  const b64 = opts.b64 || (f => fs.readFileSync(path.join(DIR, f)).toString('base64'));
  const log = { tags: 0, vmap: 0, fv: 0, vl47: 0, play: 0, islas: 0, mine: 0, ci2: 0, text: 0, skipped: R.skipped.map(e => e.id + ' ' + e.why) };
  if (!L.length) throw new Error('fx183w: no ok lines');
  const seen = new Set();
  for (const e of L) {
    if (seen.has(e.text)) throw new Error('fx183w: two clips for ' + e.text); seen.add(e.text);
    if (s.includes(TAG(e.file))) throw new Error('fx183w: ' + e.file + ' is already in the page');
    if (cnt(s, Q(e.text) + ':["')) {
      const i = s.indexOf(Q(e.text) + ':["'), m = /^:\["[^"]+\.mp3",/.exec(s.slice(i + Q(e.text).length, i + Q(e.text).length + 80));
      if (m) throw new Error('fx183w: the voice map already has ' + e.text);
    }
  }
  /* text fixes first, so the voice map and the screen carry the same words */
  for (const [a, b] of FIX) { s = rep(s, Q(a), Q(b)); log.text++ }
  for (const e of L) if (!cnt(s, e.text) && !cnt(s, Q(e.text).slice(1, -1))) throw new Error('fx183w: no screen shows ' + e.text);
  const keys0 = block(s, LOAD_A, LOAD_B, LIST).v, fv0 = block(s, FV_A, FV_B, FVF).v;
  /* 1 audio tags */
  let tags = '';
  for (const e of L) {
    const d = b64(e.file);
    if (!/^[A-Za-z0-9+/]+=*$/.test(d) || d.length < 1000) throw new Error('fx183w: bad clip data ' + e.file);
    tags += TAG(e.file) + d + '</script>\n'; log.tags++;
  }
  s = rep(s, TAG('F001.mp3'), tags + TAG('F001.mp3'));
  /* 2 voice map */
  s = rep(s, VM_A, '});Object.assign(VMAP,{' + L.map(e => Q(e.text) + ':[' + Q(e.file) + ',0,null]').join(',') + VM_A);
  log.vmap = L.length;
  /* loader keys, 3 FV and VL47 */
  let b = block(s, LOAD_A, LOAD_B, LIST); s = s.slice(0, b.i) + LIST.str(keys0.concat(L.map(e => e.file))) + s.slice(b.j);
  const fv = Object.assign({}, fv0);
  for (const e of L) { const k = VOICES[e.voice].fv; if (k) { fv[e.file] = k; log.fv++ } }
  b = block(s, FV_A, FV_B, FVF); s = s.slice(0, b.i) + FVF.str(fv) + s.slice(b.j);
  b = block(s, VL_A, VL_B, VLF);
  const rows = b.v;
  for (const e of L) for (const r of rows) if (r[0] === e.text && r[2] !== e.voice) { r[2] = e.voice; if (VOICES[e.voice].who) r[1] = VOICES[e.voice].who; log.vl47++ }
  s = s.slice(0, b.i) + VLF.str(rows) + s.slice(b.j);
  /* screens */
  for (const [a, c] of PLAY) { s = rep(s, a, c); log.play++ }
  const mine = L.filter(e => MINE_ADD.test(e.where));
  if (mine.length) { s = rep(s, 'const MINE=new Set([', 'const MINE=new Set([' + mine.map(e => Q(e.text) + ',').join('')); log.mine = mine.length }
  const isl = L.filter(e => ISLAS.test(e.where));
  if (isl.length) {
    if (cnt(s, ISL_A) !== 1) throw new Error('fx183w: Islas data not found');
    const i0 = s.indexOf(ISL_A), j0 = s.indexOf(';\n', i0);
    let D = s.slice(i0, j0);
    for (const e of isl) { const a = '"es":' + Q(e.text) + ',"en":'; if (cnt(D, a) !== 1) throw new Error('fx183w: Islas line matched ' + cnt(D, a) + 'x: ' + e.text); D = D.replace(a, '"es":' + Q(e.text) + ',"clip":true,"en":'); log.islas++ }
    s = s.slice(0, i0) + D + s.slice(j0);
  }
  const fill = {};
  for (const e of L) for (const [re, at] of CI2) if (re.test(e.where)) { (fill.ci2 = fill.ci2 || {})[at] = e.file; log.ci2++ }
  if (log.ci2) {
    if (!/HZci2skip172z=\{ci2:CI2_172z\.skip\}/.test(s)) throw new Error('fx183w: ci2 skip list not found');
  }
  const j = s.indexOf('</head>'); if (j < 0) throw new Error('fx183w: no </head>');
  s = s.slice(0, j) + MARK + '\n' + (log.ci2 ? cifill(fill) : '') + s.slice(j);
  if (opts.log) Object.assign(opts.log, log);
  return s;
}
module.exports = { patch, lines, cnt, VOICES, SKIP, FIX, PLAY, MARK, DIR, TAG, LOAD_A, LOAD_B, FV_A, FV_B, VL_A, VL_B, VM_A, ISL_A };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8'), log = {};
  const o = patch(s, { log });
  fs.writeFileSync(f, o);
  console.log('fx183w ok: ' + log.tags + ' clips, ' + log.vmap + ' voice-map entries, ' + log.fv + ' FV entries, ' + log.vl47 + ' VL47 rows, ' + log.play + ' screen hooks, ' + log.islas + ' Islas lines, ' +
    log.mine + ' MINE lines, ' + log.ci2 + ' ci2 sentences, ' + log.text + ' text fixes; not used: ' + log.skipped.length + '; ' + s.length + ' -> ' + o.length);
}
