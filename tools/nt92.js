/* nt92: no word tiles (the user's call, 2026-12-07).
   1 Scenes never turn into Dilo tú tile building, and the Dilo tú button after a scene is gone.
   2 Family talks always use choices (every other talk used to build the reply from tiles); they now also feed the coach.
   3 The level exam's writing part becomes ¿Cómo lo dices?: pick the Spanish that says it (3 choices).
   4 Copy that mentioned Dilo tú or tiles is reworded. The old tile code stays in the file but nothing opens it. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('nt92-applied')) throw new Error('nt92 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('nt92: expected ' + n + ' of ' + a.slice(0, 70) + ', found ' + c); s = s.split(a).join(b); }

// 1 scenes
rep('S.rounds[0].say){diloTu(key);return true}', 'S.rounds[0].say&&0){diloTu(key);return true}');
rep('if(h)h.insertAdjacentHTML("beforebegin",`<button class="btn gold wide" id="dt52"', 'if(h&&0)h.insertAdjacentHTML("beforebegin",`<button class="btn gold wide" id="dt52"');
// 2 family talks
rep('if(curFL()>=2&&st.fam.n%2===0)return talkBuild(id,ex);', '');
rep('function talkResult(id,ex,ok,said,built){', 'function talkResult(id,ex,ok,said,built){try{window.HZbr90&&HZbr90.ans("f:"+ex[0],(window.HZFL?HZFL():1),ok,"cold",(ex[1]||[]).length||3)}catch(_){}');
// 3 exam writing part
rep('const writing=exPick(wr,2);\n    return{L,story,reading,writing,', 'const writing=exPick(wr,2);\n    return{L,story,reading,writing,wpool:wr.map(x=>x[1]),');
const a = s.indexOf('if(part==="wri"){const qi=E.i;');
const z = s.indexOf('E.tilesFor=null;examRender()};return}', a);
if (a < 0 || z < 0 || s.indexOf('if(part==="wri"){const qi=E.i;', a + 1) >= 0) throw new Error('nt92: exam writing branch not found once');
const WRI = 'if(part==="wri"){const qi=E.i;if(qi>=E.writing.length){return examEnd()}const [en,es]=E.writing[qi];'
  + 'if(!E.opts||E.optsFor!=="w"+qi){const others=exPick((E.wpool||[]).filter(x=>x!==es),2);E.opts=shuffle([{t:es,ok:true}].concat(others.map(t=>({t,ok:false}))));E.optsFor="w"+qi}'
  + 'return exMC("Escritura "+(qi+1)+"/"+E.writing.length,"¿Cómo lo dices? «"+en+"»",E.opts,ok=>{E.score.wri[1]++;if(ok){E.score.wri[0]++;albAdd(es)}st.rub.e.push({l:E.L,k:0,ok:ok?1:0,u:1,ms:0});'
  + 'try{window.HZbr90&&HZbr90.ans("x:"+es,E.L,ok,"cold",E.opts.length)}catch(_){}E.i++;examRender()})}';
s = s.slice(0, a) + WRI + s.slice(z + 'E.tilesFor=null;examRender()};return}'.length);
rep('three parts, DELE style: listening, reading and sentence building.', 'three parts, DELE style: listening, reading and picking how to say it.');
// 4 copy
rep('build with Dilo tú or word tiles', 'answer scenes and family talks');
rep("Every phrase you've said yourself in a scene, Dilo tú, a family talk or a thinking track", "Every phrase you've said yourself in a scene, a family talk or a thinking track");
rep('"Usas","say it in scenes and tiles, 70%+"', '"Usas","choose it in scenes and talks, 70%+"');
rep('p==="s:"||p==="n:"||p==="d:"||kind==="prod"?B.use', 'p==="s:"||p==="n:"||p==="d:"||p==="f:"||kind==="prod"?B.use');
// 5 Spanish check: Colombian words over Spain's
rep('echar de menos: to miss (someone).",[[0,14,', 'extrañar: to miss (someone).",[[0,8,');
rep('echar de menos', 'extrañar', 9);
rep('coche: car.",[[0,5,', 'carro: car.",[[0,5,');rep('</head>', '<meta name="nt92-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('nt92 applied: no tiles in scenes, talks or the exam');
