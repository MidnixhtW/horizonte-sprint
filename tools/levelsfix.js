/* Level placement (A1 lessons down, past subjunctive up), honest badge levels, English fade (section 39). */
const fs=require('fs'),dir=__dirname+'/../cur/';let s=fs.readFileSync(dir+'emp_rt.js','utf8');
const rep=(a,b)=>{if(s.includes(b))return;const n=s.split(a).length-1;if(n!==1)throw new Error(n+' matches: '+a.slice(0,80));s=s.replace(a,()=>b)};
/* 3. A1 material that lived at level 2, and the past subjunctive held to level 4 */
rep('const EARLY=["12B","12C","12K","18C","19D","24D"];','const EARLY=["12B","12C","12K","18C","19A","19D","19E","19G","24D"];\nconst LATE={"17F":4};const lateOK=id=>!LATE[id]||curFL()>=LATE[id];');
rep('openBrief=function(lid){const ch=LBY[lid]&&LBY[lid].ch;if(','openBrief=function(lid){const ch=LBY[lid]&&LBY[lid].ch;if(!lateOK(lid)){toast(lockMsg(LATE[lid]));return}if(');
rep('const itemOpen=it=>it&&(chOpen(it.ch)||EARLY.includes(it.lid));','const itemOpen=it=>it&&lateOK(it.lid)&&(chOpen(it.ch)||EARLY.includes(it.lid));');
rep('const itemLv=it=>EARLY.includes(it.lid)?1:(CHLV[it.ch]||1);','const itemLv=it=>EARLY.includes(it.lid)?1:(LATE[it.lid]||CHLV[it.ch]||1);');
rep('if(sx>=0)N(ex.splice(sx,1)[0])}L.filter(l=>l.ch===ch).forEach(','if(sx>=0)N(ex.splice(sx,1)[0])}L.filter(l=>l.ch===ch&&!LATE[l.id]).forEach(');
rep('      if(ex.length&&(ci%2===1||ci===chs.length-1))N(ex.shift())});\n','      if(ex.length&&(ci%2===1||ci===chs.length-1))N(ex.shift())});\n    L.filter(l=>LATE[l.id]===lv).forEach(l=>lessonNode(l.id,lv));\n');
rep('["19D","Números, fechas y hora · Numbers, dates, time"],','["19A","La familia y la mesa · Family and the table"],["19D","Números, fechas y hora · Numbers, dates, time"],["19E","Comida y bebida · Food and drink"],["19G","Planes: horas y días · Making plans"],');
/* 4. badges and the fluency panel claim only what the game can check */
rep('"You say what you like and get gender right.","A2"','"You say what you like and get gender right.","A1"');
for(const t of ['"You follow champeta and vallenato lines.","B2"','"You talk about faith with respect in Spanish.","B2"','"The core grammar holds under pressure.","B2"',"\"Colombian slang and the coast's accent.\",\"B2\"",'"You sound like yourself in costeño Spanish.","C1"'])rep(t,t.replace(/"(B2|C1)"$/,'"B1+"'));
rep("[11,\"B2\",\"Hablas con soltura\",\"You speak with ease\"],[16,\"C1\",\"Como en casa\",\"Like you're at home\"]]","[11,\"B1+\",\"Entiendes casi todo\",\"You follow almost everything on familiar topics\"],[16,\"B1+\",\"Como en casa\",\"At home in everything the game teaches\"]]");
rep('<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">${ROUTE.map(c=>{const f=FLU[c]||FLU[0],on=chDone(c);',
    '<div class="small muted">These levels measure what you understand and recognize. The game doesn\'t test free speaking, so your speaking level is likely lower. B2 and C1 need real conversation to show.</div>\n   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px">${ROUTE.map(c=>{const f=FLU[c]||FLU[0],on=chDone(c);');
/* 5. English help hides from B1 (level 3), was B2 */
rep('return m==="on"?false:m==="off"?true:curFL()>=4}','return m==="on"?false:m==="off"?true:curFL()>=3}');
rep('({auto:"Auto (hides at B2)",on:"Always on",off:"Off"})','({auto:"Auto (hides at B1)",on:"Always on",off:"Off"})');
rep('<div class="small muted">English help under Spanish lines.</div>','<div class="small muted">English help under Spanish lines. From B1 it hides; Y, L3 or a tap shows it.</div>');
/* the lesson's Spanish-first card: its English is a helper line too */
rep('<div class="small muted">${esc(en)}</div></div></div>`).join("")}','<div class="small muted hz-gl">${esc(en)}</div></div></div>`).join("")}');
if(!s.includes('39. English fades from B1')){const add=fs.readFileSync(dir+'enfade_rt.js','utf8');const k=s.lastIndexOf('})();');s=s.slice(0,k)+add+s.slice(k)}
fs.writeFileSync(dir+'emp_rt.js',s);console.log('ok');
