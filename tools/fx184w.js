/* fx184w (s155): the v184 recordings. Late build step (after fx183w, before zz179base).
   Lines come from audio/v184/rec*_manifest.json; only entries with status "ok" are used. Each clip is one take of exactly its text,
   whole file. Voices are checked against the cast (Emily = Iris My Love, player = Empa's Voice, Tía Tachi = Grandma Aurora,
   Fredo and cousin Camilo = Orozco, women NPCs = Claudia Isabel, Padre Juan / Tío Jairo / Don Chepe / Don Gustavo = K,
   the other men = A, Diácono Esteban = M).
   For every used line: an audio tag, its clip-loader key, a voice-map entry "text":["FILE",0,null] and its letter in TZ72.FV.
   «Muy bien, gracias a Dios. ¿Y usted?» is the player's reply in the family talk with Tachi (V_me4_h.mp3) and stays so. Tía Tachi says the same
   words in the Islas: her clip has its own voice-map key (TACHI_KEY, not enumerable, so no text search finds it) and only her
   Islas line points at it ("vk").
   One voice at a time (window.HZv184w): busy() = a recorded line is sounding, chain() = lines one after the other, each waits for the
   end of the one before and the rest is dropped when another line starts, later() = a line that waits for silence.
   Screens:
     map NPC talk        the dialogue box already plays a line that has a clip
     Amigos page         the neighbour's line plays once when their page opens, after the line they were saying
     picó crowd          the screen already plays a shout that has a clip
     dominó              each line Jairo says is heard once, and he finishes it before his next move
     El Director barks   heard on the map when nothing else sounds; the voice is a woman's, so the bubble goes to a woman nearby and
                         a man on his own keeps it text
     twists, visitors    the right reply is heard in the player's voice, then the answer to it; Emily's cheer waits for another hit
     La Tienda           the ñapa line is heard after the vendor's reply
   Text: Señora Inés asks about «la familia de Emily».
   Anchors through rep() exactly once. Refuses to apply twice. Exports patch(s, opts). Usage: node tools/fx184w.js [page.html] */
const fs = require('fs'), path = require('path');
const W = require('./fx183w.js');
const MARK = '<meta name="fx184w" content="applied">';
const DIR = path.join(__dirname, '..', 'audio', 'v184');
const MANIFESTS = ['rec0_manifest.json', 'rec1_manifest.json'];
const VOICES = Object.assign({}, W.VOICES, { BkyWsgIYNaGfKkrc5JgH: { name: 'Orthodox priest (M)', fv: 'M' } });
const K = 'Y4HwpMNrBWN5dFKi5Lw8', A = 'SsO7anq9lnFq4QW8bfch', J = 'heUagVbSyc7SphaYWFT3';
const CAST = [[/^Emily$/, 'ZBwnRDv8bTJaHNXcXHiA'], [/^player$/, 'Mj3DqkaO7pGoLz6e6049'], [/^Tía Tachi$/, 'aYQAm4rWuigkeuRA5i92'],
  [/^(Fredo|Primo Camilo)$/, 'MFczlrjgpEos5t8Rwlto'], [/^Diácono Esteban$/, 'BkyWsgIYNaGfKkrc5JgH'],
  [/^(Padre Juan|Tío Jairo|Don Chepe|Don Gustavo)$/, K], [/^(Andrés|Yeison|Celador Ríos|Ingeniero Ortega|Don Álvaro|Piloto Mejía|Profe Diego|Chef Ortiz|Felipe|barrio crowd.*)$/, A],
  [/^(Seño Nelly|Seño Dionisia|Doña|Dra\.|Doctora|Abuela|Valentina|Señora Inés|Laura|Enfermera|Entrenadora|Hermana|barrio NPC)/, J]];
const TACHI_ID = 'VB640', TACHI_ES = 'Muy bien, gracias a Dios. ¿Y usted?', TACHI_KEY = TACHI_ES + ' · Tía Tachi';
const TAG = W.TAG, LOAD_A = W.LOAD_A, LOAD_B = W.LOAD_B, FV_A = W.FV_A, FV_B = W.FV_B, VL_A = W.VL_A, VL_B = W.VL_B, VM_A = W.VM_A, ISL_A = W.ISL_A;
const Q = JSON.stringify, cnt = W.cnt;
const OLD = '¿Ya conoció a los papás de Emily? ¡Qué emoción!', NEW = '¿Ya conoció a la familia de Emily? ¡Qué emoción!';
/* the English lookup first (it holds the old text as its key), then the line itself */
const FIX = [[Q(OLD) + ':' + Q("Have you met Emily's parents yet? How exciting!"), Q(NEW) + ':' + Q("Have you met Emily's family yet? How exciting!")], [Q(OLD), Q(NEW)]];

const VOICE_JS = `/* one recorded voice at a time */
const v184w={k:0,t:-1e9,n:0,on:0};
const vHas184w=t=>!!VMAP[String(t||"").trim()];
const vBusy184w=()=>performance.now()-v184w.t<500||Object.values(vEls).some(a=>!a.paused&&!a.ended);
window.HZv184w={busy:vBusy184w,chaining:()=>!!v184w.on,
  own(t){const e=VMAP[String(t||"").trim()];return !!(e&&/^W184_/.test(e[0]))},
  who(t){const e=VMAP[String(t||"").trim()];try{return e&&window.TZ72&&TZ72.FV[e[0]]||""}catch(_){return ""}},
  chain(L,live){L=(L||[]).filter(vHas184w);if(!L.length||st.prog.voice===false)return false;const id=++v184w.n;v184w.on=id;let i=0,k=0,t0=0;
    const end=()=>{if(v184w.on===id)v184w.on=0};
    const step=()=>{if(v184w.on!==id)return;if(i){if(v184w.k!==k)return end();if(vBusy184w()&&performance.now()-t0<12000)return void setTimeout(step,100)}
      if(i>=L.length||(live&&!live()))return end();playLine(L[i++]);k=v184w.k;t0=performance.now();setTimeout(step,250)};
    step();return true},
  later(t,live){if(!vHas184w(t)||st.prog.voice===false)return false;const t0=performance.now();
    const go=()=>{if(live&&!live())return;if(vBusy184w())return performance.now()-t0<9000?void setTimeout(go,120):undefined;playLine(t)};setTimeout(go,60);return true}};
`;
const BARK_JS = `function barkVoice184w(n){try{const H=window.HZv184w,t=BARK&&BARK.t&&BARK.t[0];
  if(!H||!H.own(t)||st.prog.voice===false||H.busy()||typeof mode==="undefined"||mode!=="world"||(typeof dlgOpen!=="undefined"&&dlgOpen))return;
  /* the recording is a woman's voice: a man passes the line to a woman close by, or it stays text */
  const her=x=>!!x&&x.id!=="boone"&&(typeof npcHere!=="function"||npcHere(x))&&(x.lines||[]).some(l=>H.who(l)==="J");
  if(!her(n)){const w=NPCS.find(x=>x&&x.x!=null&&her(x)&&Math.max(Math.abs(x.x-P.x),Math.abs(x.y-P.y))<=4);if(!w)return;BARK.id=w.id}
  if(HZplayLine(t))BARK.until=Date.now()+5200}catch(_){}}
`;
const FRIEND_JS = `/* the neighbour's line, once per visit to their page */
  let on184w="";
  function hear184w(id,t){try{if(on184w===id&&document.querySelector("#view .fr161q"))return;on184w=id;
    if(window.HZv184w)HZv184w.later(t,()=>on184w===id&&!!document.querySelector("#view .fr161q"))}catch(_){}}
  `;
const PLAY = [
  /* the voice player counts its starts */
  ['clearTimeout(vStop);const a=vEl(e[0]);', 'clearTimeout(vStop);v184w.k++;v184w.t=performance.now();const a=vEl(e[0]);'],
  /* Amigos (fx161a) */
  ['window.HZfrl161a=function(n){try{const L=n&&LINES161a[n.id];if(!L)return "";', FRIEND_JS + 'window.HZfrl161a=function(n){try{const L=n&&LINES161a[n.id];if(!L)return "";hear184w(n.id,L[0]);'],
  /* dominó */
  ['function talk(k){D.jairo=pick(LINES[k])}', `/* each line he says is heard once, when the table shows it */
function hearJairo184w(){if(!D||D.h184w===D.n184w)return;const me=D,n=D.h184w=D.n184w;try{HZv184w.later(D.jairo[0],()=>D===me&&D.n184w===n&&screen===renderDom)}catch(_){}}
function talk(k){D.jairo=pick(LINES[k]);D.n184w=(D.n184w|0)+1}`],
  ['function startDom(){D={score:{me:0,ai:0},jairo:pick(LINES.start)};', 'function startDom(){D={score:{me:0,ai:0},jairo:pick(LINES.start),n184w:1};'],
  ['function renderDom(){if(!D)return;const e=ends();', 'function renderDom(){if(!D)return;hearJairo184w();const e=ends();'],
  ['function aiTurn(){if(!D||D.roundOver||D.turn!=="ai"||screen!==renderDom)return;',
    'function aiTurn(w184){if(!D||D.roundOver||D.turn!=="ai"||screen!==renderDom)return;\n  /* he finishes his line first */\n  if((w184|0)<60&&window.HZv184w&&HZv184w.busy()){setTimeout(()=>aiTurn((w184|0)+1),150);return}'],
  /* El Director */
  ['function barks(){if(Date.now()-lastBark<25000)return;', BARK_JS + 'function barks(){if(Date.now()-lastBark<25000)return;'],
  ['BARK={id:n.id,t:barkFor(n),until:Date.now()+3800}}', 'BARK={id:n.id,t:barkFor(n),until:Date.now()+3800};barkVoice184w(n)}'],
  /* creature-fight twists and route visitors (tw172a) */
  ['const TW172a={force:null,', '/* the right reply in the player\'s voice, then the answer to it */\nfunction reply184w(p,t){const H=window.HZv184w;if(!(H&&H.own(p)&&H.chain([p,t])))say172a(t)}\nconst TW172a={force:null,'],
  ['say172a(R.win[0]);sfx172a("crit")', 'reply184w(R.opts[0],R.win[0]);sfx172a("crit")'],
  ['say172a((ok?V.win:V.miss)[0]);', 'if(ok)reply184w(V.opts[0],V.win[0]);else say172a(V.miss[0]);'],
  /* Emily's cheer on a strong hit (cr170a) does not cut a reply short */
  ['const l=ok[s.bk][0];play170a(l)}}catch(_){}}},30)}', 'const l=ok[s.bk][0];if(!(window.HZv184w&&HZv184w.chaining()))play170a(l)}}catch(_){}}},30)}'],
  /* La Tienda: the ñapa line after the vendor's reply */
  ['if(S132SH.ex===E)s132shPlay(ok?S132SH_V[it.st].ok[0]:E.fr.right)',
    'if(S132SH.ex===E){const l1=ok?S132SH_V[it.st].ok[0]:E.fr.right,H=window.HZv184w,nap=H?((E.res&&E.res.g&&E.res.g.lines)||[]).map(x=>x[1]).filter(t=>H.own(t)):[];if(!(nap.length&&H.chain([l1].concat(nap),()=>S132SH.ex===E)))s132shPlay(l1)}'],
  /* Islas: a line may name its own clip */
  ['if (l) say175a(l.es, l.clip === true) }', 'if (l) say175a(l.vk || l.es, l.clip === true) }']
];
const ISL_FROM = '"es":' + Q(TACHI_ES) + ',"en":', ISL_TO = '"es":' + Q(TACHI_ES) + ',"clip":true,"vk":' + Q(TACHI_KEY) + ',"en":';

function lines() {
  const out = [];
  for (const mf of MANIFESTS) for (const e of JSON.parse(fs.readFileSync(path.join(DIR, mf), 'utf8'))) {
    if (e.status !== 'ok') continue;
    const file = path.basename(String(e.file));
    if (!/^W184_\d_\d{3}\.mp3$/.test(file)) throw new Error('fx184w: odd file name ' + e.file);
    if (!VOICES[e.voice]) throw new Error('fx184w: ' + file + ' voice ' + e.voice + ' is not a cast voice');
    const c = CAST.find(([re]) => re.test(e.speaker));
    if (!c || c[1] !== e.voice) throw new Error('fx184w: ' + file + ' (' + e.speaker + ') is not in the cast voice');
    out.push({ id: e.id, text: e.text, file, voice: e.voice, speaker: e.speaker, where: e.where || '' });
  }
  return out;
}
function rep(s, a, b) {
  const k = cnt(s, a);
  if (k !== 1) throw new Error('fx184w: anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90));
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function block(s, a, b, fmt) {
  if (cnt(s, a) !== 1) throw new Error('fx184w: ' + a + ' matched ' + cnt(s, a) + 'x');
  const i = s.indexOf(a) + a.length, j = s.indexOf(b, i);
  if (j < 0) throw new Error('fx184w: no end for ' + a);
  const raw = s.slice(i, j), v = fmt.parse(raw);
  if (fmt.str(v) !== raw) throw new Error('fx184w: ' + a + ' has an unexpected format');
  return { i, j, v };
}
const LIST = { parse: r => JSON.parse('[' + r + ']'), str: v => Q(v).slice(1, -1) };
const FVF = { parse: r => JSON.parse('{' + r + '}'), str: v => Object.keys(v).map(k => Q(k) + ': ' + Q(v[k])).join(', ') };
function patch(s, opts) {
  opts = opts || {};
  if (s.includes(MARK)) throw new Error('fx184w already applied');
  if (!s.includes(W.MARK)) throw new Error('fx184w: needs fx183w first');
  const L = opts.lines || lines(), b64 = opts.b64 || (f => fs.readFileSync(path.join(DIR, f)).toString('base64'));
  const log = { tags: 0, vmap: 0, fv: 0, vl47: 0, play: 0, islas: 0, text: 0 };
  if (!L.length) throw new Error('fx184w: no ok lines');
  const tachi = L.filter(e => e.id === TACHI_ID), own = L.filter(e => e.id !== TACHI_ID);
  if (tachi.length !== 1) throw new Error('fx184w: want one ' + TACHI_ID);
  if (!s.includes(Q(TACHI_ES) + ':["V_me4_h.mp3",')) throw new Error('fx184w: the player clip of ' + TACHI_ES + ' is not in the voice map');
  for (const [a, b] of FIX) { s = rep(s, a, b); log.text++ }
  const seen = new Set();
  for (const e of L) {
    if (seen.has(e.text)) throw new Error('fx184w: two clips for ' + e.text); seen.add(e.text);
    if (s.includes(TAG(e.file))) throw new Error('fx184w: ' + e.file + ' is already in the page');
    if (e.id !== TACHI_ID && cnt(s, Q(e.text) + ':["')) throw new Error('fx184w: the voice map already has ' + e.text);
    if (!cnt(s, e.text) && !cnt(s, Q(e.text).slice(1, -1))) throw new Error('fx184w: no screen shows ' + e.text);
  }
  let tags = '';
  for (const e of L) {
    const d = b64(e.file);
    if (!/^[A-Za-z0-9+/]+=*$/.test(d) || d.length < 1000) throw new Error('fx184w: bad clip data ' + e.file);
    tags += TAG(e.file) + d + '</script>\n'; log.tags++;
  }
  s = rep(s, TAG('F001.mp3'), tags + TAG('F001.mp3'));
  s = rep(s, VM_A, '});Object.assign(VMAP,{' + own.map(e => Q(e.text) + ':[' + Q(e.file) + ',0,null]').join(',') + VM_A);
  log.vmap = own.length;
  s = rep(s, 'window.HZplaySeq=playSeq;', 'window.HZplaySeq=playSeq;\n' + VOICE_JS + 'Object.defineProperty(VMAP,' + Q(TACHI_KEY) + ',{value:[' + Q(tachi[0].file) + ',0,null]});');
  let b = block(s, LOAD_A, LOAD_B, LIST); s = s.slice(0, b.i) + LIST.str(b.v.concat(L.map(e => e.file))) + s.slice(b.j);
  b = block(s, FV_A, FV_B, FVF);
  for (const e of L) { const k = VOICES[e.voice].fv; if (k) { b.v[e.file] = k; log.fv++ } }
  s = s.slice(0, b.i) + FVF.str(b.v) + s.slice(b.j);
  b = block(s, VL_A, VL_B, LIST);
  for (const e of own) for (const r of b.v) if (r[0] === e.text && r[2] !== e.voice) { r[2] = e.voice; if (VOICES[e.voice].who) r[1] = VOICES[e.voice].who; log.vl47++ }
  s = s.slice(0, b.i) + LIST.str(b.v) + s.slice(b.j);
  for (const [a, c] of PLAY) { s = rep(s, a, c); log.play++ }
  s = rep(s, ISL_FROM, ISL_TO); log.islas++;
  s = rep(s, '</head>', MARK + '\n</head>');
  if (opts.log) Object.assign(opts.log, log);
  return s;
}
module.exports = { patch, lines, VOICES, CAST, FIX, OLD, NEW, PLAY, MARK, DIR, TACHI_ID, TACHI_ES, TACHI_KEY, ISL_FROM, ISL_TO, TAG, LOAD_A, LOAD_B, FV_A, FV_B, VL_A, VL_B, VM_A, ISL_A };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8'), log = {};
  const o = patch(s, { log });
  fs.writeFileSync(f, o);
  console.log('fx184w ok: ' + log.tags + ' clips, ' + log.vmap + ' voice-map entries, ' + log.fv + ' FV entries, ' + log.vl47 + ' VL47 rows, ' + log.play + ' screen edits, ' + log.islas + ' Islas line, ' + log.text + ' text fixes; ' + s.length + ' -> ' + o.length);
}
