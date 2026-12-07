// Emily's family uses señor/señora, never don/doña; Rina is "Señorita" (Miss) since she and Baye are separated.
// Lines that placed the parents in one shared home now name one parent. Fredo's map sprite matches his photo.
const fs=require('fs'),D=__dirname+'/../';
const PAIRS=[
 ['Doña Rina','Señorita Rina'],['Don Baye','Señor Baye'],
 ['Amor, el domingo vamos a la Qurbono con mis papás. ¿Vienes?','Amor, el domingo vamos a la Qurbono con mi mamá. ¿Vienes?'],
 ["Love, on Sunday we're going to the Qurbono with my parents. Are you coming?","Love, on Sunday we're going to the Qurbono with my mom. Are you coming?"],
 ['Este año tu Pascua y la de mis papás caen en fechas distintas.','Este año tu Pascua y la de mi familia caen en fechas distintas.'],
 ["my parents' Easter","my family's Easter"],
 ['casa de mis suegros','casa de mi suegra'],["my in-laws' house","my mother-in-law's house"],
 ['torres:{k:"#C68642",h:"#1A1A1A",s:"bun"}','torres:{k:"#E0AC69",h:"#1A1A1A",s:"curly"}']];
const files=['cur/open.html','cur/emp_rt.js','cur/life_rt.js','cur/b2c1_rt.js','cur/exam_rt.js','cur/guided_rt.js','cur/ui_rt.js','cur/fix6_rt.js','tools/talk2.js','tools/lessons2.js','tools/fix6.js','tools/pad2.js'];
for(const f of files){if(!fs.existsSync(D+f))continue;let s=fs.readFileSync(D+f,'utf8');const b=s;const n={};for(const [a,c] of PAIRS){const k=s.split(a).length-1;if(k){n[a.slice(0,24)]=k;s=s.split(a).join(c)}}if(s!==b){fs.writeFileSync(D+f,s);console.log(f,JSON.stringify(n))}}
console.log('done');
