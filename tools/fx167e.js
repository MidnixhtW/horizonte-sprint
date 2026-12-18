/* fx167e (s167 Dre fix loop 2, agent e: learning loop and flow). Late step after fx166c (and after fx167d when it exists).
   Leftovers from round 166 (out/dre166/b_report.md, c_report.md, a_report.md) and out/briefs/dre167.md section e:
   1  🎧 Sin red bosses are won by listening: the speaker's name stays hidden until you answer, and borrowed wrong replies come from
      the same kind of scene first (the boss's own scenes: airport, market, family table…), never a random line from elsewhere.
   2  🔓 Hackeo: a wrong option is no longer «the one that doesn't end in -ción». Each round mixes a look-alike of the right word with
      a real word of the same trick (another meaning) and its look-alike, so you have to read the English. Oído hacker asks which word
      you HEARD, against other words of the same trick. With two tricks open, one trick fills at most 3 of the 6 rounds, and every set
      ends with a preview of the next trick (rule shown first, it does not count toward unlocking).
   3  La Campaña's Repaso stays short: at most 6 items (tree turns included; a missed item may come back once more, as before), the
      rest stays due for the next day. The flow says the size («Repaso · N frases», fx167e_rt.js).
   4  Advisor rows owned by e: Don Chepe «¡Barato, barato!» (fx132shop), Baye's «¡Claro! Yo te lo mando, Baye.» counts as right
      with a note (fx153shop), the Daily Op note (runtime). Text only: none of these lines has a recorded clip.
   5  Runtime tools/fx167e_rt.js: welcome-back after 3+ days, the shop D-pad, Pensar's Spanish-first opening, the Daily Op.
   tools/fx164e1_rt.js (edited «s167», on agent e's list): Day 1 «✓ Frases nuevas» only when that step is done, Repaso skipped while
   nothing is due, and the flow's «¿Te acuerdas?» runs the welcome-back recall.
   Every anchor goes through rep() and must match exactly once. Refuses to apply twice. Exports patch(s, rt) for the test.
   Usage: node tools/fx167e.js [page.html]   (default cur/emp.html). */
const fs = require('fs');
const path = require('path');
const MARK = '<meta name="fx167e" content="applied">';
const B = 'html body:not(#z167e):not(#y167e):not(#x167e)';
const CSS = `<style id="fx167e">
${B} #wb167e .opts{display:grid;gap:8px}
${B} #wb167e .en154{display:block}
${B} #wb167e .sr-hid{font-size:18px;padding:10px;border:2px dashed rgba(127,127,127,.5);border-radius:8px}
${B} #hk-root .pv167e{font-size:14px;line-height:1.35}
</style>`;

/* a seeded shuffle for the patched module code (the module's own shuf uses chance; these rounds don't) */
const SH = 'const sh167e=(a,seed)=>{let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h=(h>>>0)||1;a=a.slice();for(let i=a.length-1;i>0;i--){h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;const j=h%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};';

const HACK_OLD_BUILD = 'function buildSet(){const h=S(),avoid=new Set(),out=[];\n' +
'  const audioOK=w=>{const L=lineFor(w.es);return!!(L&&oidoOpts(w,L))};\n' +
'  const nO=Math.min(h.u>=3?2:1,pickWords(9,avoid,audioOK).length);const types=[];\n' +
'  for(let i=0;i<SET;i++)types.push("hack");\n' +
'  if(nO>=1)types[2]="oido";if(nO>=2)types[5]="oido";\n' +
'  if(faOpen())types[4]="fa";types[1]="rev";types[3]="rev";/* two review slots: words first met on an earlier day */\n' +
'  const due=w=>{const sd=S().seen[w.id];return!!sd&&sd<td()};\n' +
'  types.forEach(t=>{if(t==="fa"){';
const HACK_NEW_BUILD = SH + '\n/* s167e: one trick fills at most 3 rounds once two are open; the last round previews the next trick (rule shown, never counted) */\n' +
'function buildSet(){const h=S(),avoid=new Set(),out=[],U=unlocked(),cnt167e={},cap167e=U.length>=2?3:SET;\n' +
'  const audioOK=w=>!!lineFor(w.es);\n' +
'  const fit167e=need=>w=>(cnt167e[w.rule]|0)<cap167e&&(!need||need(w));\n' +
'  const nO=Math.min(h.u>=3?2:1,pickWords(9,avoid,audioOK).length);const types=[];\n' +
'  for(let i=0;i<SET;i++)types.push("hack");\n' +
'  if(nO>=1)types[2]="oido";if(nO>=2)types[5]="oido";\n' +
'  if(faOpen())types[4]="fa";types[1]="rev";types[3]="rev";/* two review slots: words first met on an earlier day */\n' +
'  const pvR167e=h.u<RULES.length&&!faOpen()?RULES[h.u]:null;if(pvR167e&&types[5]==="hack")types[5]="pv";\n' +
'  const due=w=>{const sd=S().seen[w.id];return!!sd&&sd<td()};\n' +
'  types.forEach(t=>{if(t==="pv"){const ws=pvR167e.w.map(p=>WBY[pvR167e.id+":"+low(p[1])]).filter(Boolean);const pw=ws.find(x=>!h.seen[x.id])||ws[(h.sets|0)%ws.length];avoid.add(pw.id);const rd=mkHack(pw);rd.pv167e=pvR167e;out.push(rd);return}\n' +
'    if(t==="fa"){';
const HACK_OLD_PICK = '    const w=(t==="rev"&&pickWords(1,avoid,due)[0])||pickWords(1,avoid,t==="oido"?audioOK:null)[0]||pickWords(1,avoid,null)[0]||pickWords(1,new Set(),null)[0];avoid.add(w.id);out.push(t==="oido"?mkOido(w):mkHack(w))});';
const HACK_NEW_PICK = '    const w=(t==="rev"&&pickWords(1,avoid,fit167e(due))[0])||pickWords(1,avoid,fit167e(t==="oido"?audioOK:null))[0]||pickWords(1,avoid,fit167e(null))[0]||pickWords(1,avoid,null)[0]||pickWords(1,new Set(),null)[0];avoid.add(w.id);cnt167e[w.rule]=(cnt167e[w.rule]|0)+1;out.push(t==="oido"?mkOido(w):mkHack(w))});';
const HACK_OLD_MK = 'function mkHack(w){const r=RBY[w.rule],seen=new Set([low(w.es),low(w.en)]),ds=[];r.gen(w.es).forEach(d=>{const l=low(d);if(!d||seen.has(l)||ALLV.has(l)&&l!==low(w.es))return;seen.add(l);if(ds.length<3)ds.push(d)});\n' +
'  const opts=shuf([{t:w.es,ok:true}].concat(ds.map(t=>({t,ok:false}))));return{type:"hack",w,opts,id:w.id,L:1+Math.floor(r.i/3)}}\n' +
'function mkOido(w){const L=lineFor(w.es),o=L&&oidoOpts(w,L);if(!o)return mkHack(w);const r=RBY[w.rule];\n' +
'  return{type:"oido",w,line:L.line,opts:shuf([{t:o.cor,ok:true}].concat(o.ds.map(t=>({t,ok:false})))),id:w.id,L:Math.min(5,2+Math.floor(r.i/3))}}';
const HACK_NEW_MK = '/* s167e: options = the word, one look-alike of it, a real word of the same trick (another meaning) and that word\'s look-alike:\n' +
'   the ending alone never gives the answer, you read the English and the spelling */\n' +
'function mkHack(w){const r=RBY[w.rule],seen=new Set([low(w.es),low(w.en)]),seed=w.id+":"+td()+":"+(S().sets|0),ds=[];\n' +
'  const form=(es)=>{for(const d of sh167e(r.gen(es),seed+":"+es)){const l=low(d);if(!d||seen.has(l)||ALLV.has(l))continue;seen.add(l);return d}return null};\n' +
'  const f1=form(w.es);if(f1)ds.push(f1);\n' +
'  for(const p of sh167e(r.w.filter(p=>low(p[1])!==low(w.es)&&low(p[0])!==low(w.en)),seed)){if(ds.length>=3)break;const s=p[1];if(seen.has(low(s)))continue;seen.add(low(s));ds.push(s);if(ds.length<3){const f2=form(s);if(f2)ds.push(f2)}}\n' +
'  while(ds.length<3){const f=form(w.es);if(!f)break;ds.push(f)}\n' +
'  const opts=sh167e([{t:w.es,ok:true}].concat(ds.map(t=>({t,ok:false}))),seed+":o");return{type:"hack",w,opts,id:w.id,L:1+Math.floor(r.i/3)}}\n' +
'/* s167e: Oído hacker asks which word you HEARD; the wrong ones are words of the same trick that are not in the line */\n' +
'function mkOido(w){const L=lineFor(w.es);if(!L)return mkHack(w);const r=RBY[w.rule],toks=(L.line.match(/[A-Za-záéíóúñüÁÉÍÓÚÑÜ]+/g)||[]);\n' +
'  const cor=toks.find(t=>low(t)===L.tok)||L.tok,inL=new Set(toks.map(low)),cap=/^[A-ZÁÉÍÓÚÑ]/.test(cor),vi=variants(w.es).indexOf(low(cor));\n' +
'  const fx=s=>{const x=vi>0?(variants(s)[vi]||s):s;return cap?x[0].toUpperCase()+x.slice(1):x};   /* same plural / gender / case as the heard word */\n' +
'  const ds=sh167e(r.w.map(p=>p[1]).filter(s=>low(s)!==low(w.es)&&!variants(s).some(v=>inL.has(v))),w.id+":"+td()).slice(0,2).map(fx);\n' +
'  if(ds.length<2)return mkHack(w);\n' +
'  return{type:"oido",w,line:L.line,opts:sh167e([{t:cor,ok:true}].concat(ds.map(t=>({t,ok:false}))),w.id+":o"+td()),id:w.id,L:Math.min(5,2+Math.floor(r.i/3))}}';

/* [old, new] : each old must occur exactly once */
const EDITS = [
  /* 1. Sin red (p122_boss): borrowed wrong replies from the boss's own kind of scene first */
  ['  pick.sort((a,b)=>a.ord-b.ord);return pick.map(t=>dress(t,rank,B,bank)).filter(Boolean)}',
   '  pick.sort((a,b)=>a.ord-b.ord);B.th167e=new Set(P.main.map(x=>x.src));return pick.map(t=>dress(t,rank,B,bank)).filter(Boolean)}   /* s167e: the scene kinds of this boss */'],
  ['  const cand=shuf(src).sort((a,b)=>rc(b)-rc(a));',
   '  const th167e=B.th167e,tp167e=x=>th167e&&th167e.size&&!th167e.has(x.src)?10:0;   /* s167e: same kind of scene first, then similar length */\n' +
   '  const cand=shuf(src).sort((a,b)=>(tp167e(b)+rc(b))-(tp167e(a)+rc(a)));'],
  ['  const mk=c=>({say:c.say,act:null,en:eng(c.say)||(c.treeOnly?treeEn(c.say):""),ok:false,re:null,why:""});',
   '  const mk=c=>({say:c.say,act:null,en:eng(c.say)||(c.treeOnly?treeEn(c.say):""),ok:false,re:null,why:"",src167e:c.src});'],
  ['  dressMain:rank=>{const B=BOSS[rank],bank=replyBank();',
   '  dressMain:rank=>{const B=BOSS[rank],bank=replyBank();B.th167e=new Set(pool(rank).main.map(x=>x.src));'],
  /* the speaker stays hidden until you answer: the voice is the clue, not the name tag (s168 advisor_167 row 13: the sub-line) */
  ['    body=`<div class="small">🗣️ ${H(t.who||"…")}</div><div class="sr-hid">',
   '    body=`<div class="small">🗣️ Te hablan. Escucha bien. <span class="small muted hz-nogl">· Someone\'s talking to you. Listen closely.</span></div><div class="sr-hid">'],
  /* after a miss the NPC's next line is shown only when it is not the next turn's question (it gave the next answer away) */
  ['(!ok&&t.next)?{say:t.next,en:t.nextEn}',
   '(!ok&&t.next&&!(f.turns[f.i+1]&&f.turns[f.i+1].say===t.next))?{say:t.next,en:t.nextEn}'],
  /* 2. Hackeo (p122_hack) */
  [HACK_OLD_MK, HACK_NEW_MK],
  [HACK_OLD_BUILD, HACK_NEW_BUILD],
  [HACK_OLD_PICK, HACK_NEW_PICK],
  ['<div class="small muted hz-nogl">¿Cuál palabra de la frase es un cognado hackeado? · Which word is the cognate?</div>',
   '<div class="small muted hz-nogl">¿Cuál de estas palabras oíste? · Which of these words did you hear?</div>'],
  ['  if(rd.type==="hack")body=`<div class="lbl">🔓 Hackea la palabra',
   '  if(rd.type==="hack"&&rd.pv167e)body=`<div class="lbl">🔎 Adelanto: el truco que viene <span class="small muted hz-nogl">· Sneak peek: the next trick</span></div><div class="pv167e hz-nogl">🔧 ${E(rd.pv167e.why)}<div class="small muted">Practice only: it doesn\'t count toward unlocking</div></div><div class="hk-big hz-nogl">${E(rd.w.en)}</div><div class="small muted">¿Cómo queda en español? · Pick the Spanish form</div>`;\n' +
   '  else if(rd.type==="hack")body=`<div class="lbl">🔓 Hackea la palabra'],
  ['  let unl=null;if(rd.type!=="fa"){const rid=rd.w.rule;',
   '  let unl=null;if(rd.type!=="fa"&&!rd.pv167e){const rid=rd.w.rule;   /* s167e: a preview round never counts toward unlocking */'],
  /* 3. La Campaña's Repaso: at most 6 planned items; the rest stays due for tomorrow (fx164c's due order is unchanged) */
  ['return tq.concat(dueIds((window.HZrepN164?HZrepN164((window.HZcpDue164?HZcpDue164():0)+tq.length):6)-tq.length).map(id=>({id})))}',
   'return tq.concat(dueIds(Math.min(window.HZcpRepMax167e||6,(window.HZrepN164?HZrepN164((window.HZcpDue164?HZcpDue164():0)+tq.length):6))-tq.length).map(id=>({id})))}   /* s167e: short Repaso, the rest waits for tomorrow */'],
  /* 4. advisor rows (text only) */
  ['of:["¡Mire la oferta de hoy, pelao! Barata, barata.","Look at today\'s deal, kid! Cheap, cheap."]',
   'of:["¡Mire la oferta de hoy, pelao! ¡Barato, barato!","Look at today\'s deal, young man! Cheap, cheap!"]'],
  ['  return {fid,line:r[3],en:r[4],right,opts:s153Opts(fid,right,wrong)}}',
   '  const o167e=s153Opts(fid,right,wrong);if(m.w==="baye"&&far)o167e.forEach(o=>{if(o.t===wrong[0]){o.ok=true;o.note167e=["Bien. Con usted suena más respetuoso: «Yo se "+k+" mando».","Good. With usted it sounds more respectful."]}});   /* s167e advisor: tú with Baye is fine, usted is nicer */\n' +
   '  return {fid,line:r[3],en:r[4],right,opts:o167e}}'],
  ['(ok?`<b>✅ ¡Eso!</b>`:`<b>👂 Así se dice:</b> <span lang="es">«${s153Esc(fr.right)}»</span>',
   '(ok?`<b>✅ ¡Eso!</b>${fr.opts[E.pick].note167e?` <span lang="es">${s153Esc(fr.opts[E.pick].note167e[0])}</span>${s153Gl(fr.opts[E.pick].note167e[1])}`:""}`:`<b>👂 Así se dice:</b> <span lang="es">«${s153Esc(fr.right)}»</span>'],
];
function rep(s, a, b) {
  const i = s.indexOf(a); if (i < 0) throw new Error('fx167e: anchor not found: ' + a.slice(0, 90));
  if (s.indexOf(a, i + 1) >= 0) throw new Error('fx167e: anchor matches more than once: ' + a.slice(0, 90));
  return s.slice(0, i) + b + s.slice(i + a.length);
}
function patch(s, rt) {
  const added = EDITS.map(e => e[1]).join('\n') + SH;
  if (/Math\.random/.test(rt) || /Math\.random/.test(added)) throw new Error('fx167e: no chance allowed');
  if (/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|speechSynthesis|SpeechRecognition|getUserMedia/.test(rt)) throw new Error('fx167e: runtime must stay local, no TTS or mic');
  if (/<\/script/i.test(rt)) throw new Error('fx167e: runtime contains a closing script tag');
  new Function(rt);
  if (s.includes(MARK) || s.includes('<style id="fx167e">') || s.includes('B.th167e')) throw new Error('fx167e already applied');
  if (!s.includes('<script id="fx166c_rt">')) throw new Error('fx167e: run after fx166c');
  for (const [a, b] of EDITS) s = rep(s, a, b);
  const i = s.lastIndexOf('</body>'); if (i < 0) throw new Error('fx167e: no </body>');
  s = s.slice(0, i) + CSS + '\n<script id="fx167e_rt">\n' + rt + '\n</script>\n' + s.slice(i);
  return s.replace('</head>', MARK + '\n</head>');
}
module.exports = { patch, CSS, MARK, EDITS, SH };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  if (s.includes(MARK)) throw new Error('fx167e already applied');
  fs.writeFileSync(f, patch(s, fs.readFileSync(path.join(__dirname, 'fx167e_rt.js'), 'utf8')));
  console.log('fx167e ok: ' + EDITS.length + ' anchors');
}
