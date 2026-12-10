const fs=require('fs');let s=fs.readFileSync('tools/e108_rt.js','utf8');const mid=fs.readFileSync('tools/e110_mid.js','utf8');
const a=s.indexOf('function open108('),b=s.indexOf('window.HZenc108=');if(a<0||b<0)throw 'anchors';
s=s.slice(0,a)+mid+s.slice(b);
s=s.replace('.e108 .you108{opacity:.8}','.e108 .you108{opacity:.8}.e108 .opt .c108{display:flex;gap:.5em;align-items:baseline;text-align:left;min-width:0}.e108 .c108>span:last-child{flex:1;min-width:0}.e108 .why108{margin:0;opacity:.9;border-left:3px solid var(--gold);padding-left:8px;text-align:left}');
if(!s.includes('.why108'))throw 'css';
fs.writeFileSync('tools/e108_rt.js',s);
// data
const d=JSON.parse(fs.readFileSync('tools/e108.json','utf8'));const W=d.words,E=d.enc;
W["mi llave"]=["buddy",.15];W["derecho"]=["straight ahead",.15];W["jugo"]=["juice",.3];
E.kiosco.beats[2].ch[2].re.why="«Mi llave» is coastal slang for buddy. Word for word it means my key.";
E.casa.beats[1].ch[2].re.why="«Estoy caliente» about yourself sounds like \"I'm turned on\" (or \"I'm mad\"). For the heat, say «tengo calor».";
const bv=E.bovedas.beats[3];bv.nar="He points {derecho}, holds up three fingers, then turns his hand to the {izquierda}.";bv.w=["derecho","izquierda"];
bv.ch[2].re.why="«Derecho» means straight ahead. «Derecha» means right. One letter apart.";
E.bovedas.end="You carry Rina's gift, a {mochila} wrapped in paper. Three blocks to the {plaza}.";
const l0=E.lancha.beats[0];l0.nar="At the {muelle}, a man shouts at everyone who walks by and calls you {mi llave}. Emily wants a beach day on the {islas}.";l0.w=["mi llave","islas","muelle"];
l0.ch[2].re.why="«Mi llave» is coastal slang for buddy. He calls everyone that.";
E.kiosco.cost=8000;E.bazurto.cost=12000;E.bovedas.cost=120000;E.lancha.cost=160000;
E.bazurto.next="regalo";E.plaza.next="regalo";
E.regalo={title:"Regalos para la señora Rina",theme:"family",goal:["Regalos para Rina","Give Rina what you brought her"],
 beats:[{who:"Señora Rina",say:"",has:"Mangos ×5",nar:"Back in Manga, Rina sees the {bolsa} of {mangos} in your hand. Her eyes light up.",w:["mangos","bolsa"],
   ch:[{ic:"🥭",act:"Le das los mangos",en:"Hand her the mangos",ok:1,out:"She squeezes one and smiles. Mango {jugo} tonight."},
       {ic:"🍽️",act:"Pones los mangos en la mesa",en:"Set the mangos on the table",ok:1,out:"She lines them up on the {mesa}. Mango {jugo} tonight."}]},
  {who:"Señora Rina",say:"",has:"Mochila wayuu",nar:"You still have the {mochila} from Las Bóvedas. Emily nudges you. Now is the moment for the {regalo}.",w:["regalo","mochila"],
   ch:[{ic:"🎁",act:"Se la das con las dos manos",en:"Give it to her with both hands",ok:1,out:"Rina holds the {mochila} up to the light and hugs you."},
       {ic:"🙈",act:"La escondes y le pides que cierre los ojos",en:"Hide it and ask her to close her eyes",ok:1,out:"She closes her eyes, opens them, and gasps. She hugs you and Emily at once."}]}],
 end:"Rina smiles at you across the {mesa}. You're starting to feel like {familia} here.",xp:20,trust:5};
fs.writeFileSync('tools/e108.json',JSON.stringify(d,null,1));console.log('ok');
