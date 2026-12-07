/* Picture cues (2026-12-05). Runs after learn74.js:  node tools/pics75.js [html]
   User: "change all the emojis into either eleven lab images or a local ai free that can generate these pictures"
   (for the picture cues they chose first: "Picture cues on lines").
   Las Tierras fight lines get up to 3 generated pixel-art pictures for the words in the line, each with the Spanish
   word under it, so the same picture keeps coming back with the same word. When a line is asked by ear (learn74),
   the pictures show without the words. Art: 7 gpt-image-2 sheets (ElevenLabs), cut by tools/slice75.js into
   out/pics75_atlas.png (16 x 7 icons of 96px). Concepts and words: tools/pics75_concepts.js. */
const fs = require('fs'), path = require('path');
const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
const atlas = path.join(__dirname, '../out/pics75_atlas.png');
const C = require('./pics75_concepts.js');
if (C.length !== 112) { console.error('pics75: expected 112 concepts, found ' + C.length); process.exit(1) }
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) { console.error('pics75: expected ' + n + ' of: ' + a.slice(0, 100) + ' (found ' + c + ')'); process.exit(1) } s = s.split(a).join(b) };

/* word -> atlas index; every form of a word points at one picture */
const W = {};
C.forEach(([k, words], i) => { for (const w of words.split(/\s+/).filter(Boolean)) { if (W[w] != null && W[w] !== i) { console.error('pics75: word ' + w + ' in two concepts'); process.exit(1) } W[w] = i } });
const IX = Object.fromEntries(C.map(([k], i) => [k, i]));

const S = 72; // shown size in px
const b64 = fs.readFileSync(atlas).toString('base64');
rep('</head>', '<style id="pics75">#tz-root .tz75{display:flex;gap:12px;align-items:flex-start;margin-right:8px}' +
  '#tz-root .tz75 figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:' + S + 'px}' +
  '#tz-root .tz75 figcaption{font-size:.9rem;color:#e8dcc0;line-height:1.1}' +
  '#tz-root .pc75{width:' + S + 'px;height:' + S + 'px;border-radius:8px;background-color:#141826;box-shadow:0 0 0 1px rgba(255,255,255,.12);' +
  'background-image:url(data:image/png;base64,' + b64 + ');background-size:' + (16 * S) + 'px ' + (7 * S) + 'px}</style></head>');

rep('const ear74=(f,q)=>',
  '/* picture cues: up to 3 pictures for words in the heard line; by ear, pictures only */\n' +
  'const PW75=' + JSON.stringify(W) + ',PX75=' + JSON.stringify({ hora: IX.hora, llevar: IX.llevar }) + ';\n' +
  'function pics75(t){const out=[],seen=new Set(),add=(i,w)=>{if(i==null||seen.has(i)||out.length>=3)return;seen.add(i);out.push([i,w])};\n' +
  '  const org=String(t||""),low=org.toLowerCase();const re=/[a-záéíóúñü]+/g;let m,prev="";\n' +
  '  while((m=re.exec(low))){const w=m[0];if(prev==="las"&&/^(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)$/.test(w)&&/\\ba las $/.test(low.slice(Math.max(0,m.index-6),m.index)))add(PX75.hora,"a las "+w);\n' +
  '    else if(w==="llevar"&&prev==="para")add(PX75.llevar,"para llevar");else add(PW75[w],org.substr(m.index,w.length));prev=w}\n' +
  '  return out}\n' +
  'function pic75(q,ear){if(!q||!q.voice)return"";const p=pics75(q.voice);if(!p.length)return"";\n' +
  '  return`<div class="tz75" aria-hidden="${ear?"true":"false"}">${p.map(([i,w])=>`<figure><i class="pc75" style="background-position:${-(i%16)*' + S + '}px ${-Math.floor(i/16)*' + S + '}px"></i>${ear?"":`<figcaption>${E(w)}</figcaption>`}</figure>`).join("")}</div>`}\n' +
  'const ear74=(f,q)=>');
rep('${q.voice?`<div class="row" style="gap:8px"><button class="btn sm" id="tzRep">', '${q.voice?`<div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap">${pic75(q,ear74(f,q))}<button class="btn sm" id="tzRep">');
rep('window.TZdebug={isCb74,', 'window.TZdebug={pics75,isCb74,');

fs.writeFileSync(f, s);
console.log('pics75 ok: ' + Object.keys(W).length + ' words -> 112 pictures, atlas ' + Math.round(b64.length / 1024) + ' KB');
