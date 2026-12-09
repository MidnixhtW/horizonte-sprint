const fs=require('fs');
const L=JSON.parse(fs.readFileSync('tools/lines108.json','utf8')),S=JSON.parse(fs.readFileSync('tools/segs108.json','utf8')),S1=JSON.parse(fs.readFileSync('tools/segs111.json','utf8'));
const NL={P111a:["Tres, por favor."],P111b:["Listo, doce mil los tres."],P111c:["Sí, ¿dónde queda la playa?"],P111d:["Dos limones, por favor."],
 A111a:["¿Tres? Ustedes son dos, ¿cierto? Listo, dos arepas."],A111b:["¿Limones? Ah, dos limonadas de coco, ¿cierto? Listo."],
 N111:["No, mi amor, los cinco. Doce mil los cinco, ¿listo?"],B111:["¿La playa? No, usted busca la plaza, ¿cierto? Santo Domingo queda cerquita."]};
for(const k in NL){L[k]=NL[k];S[k]=[S1[k]]}
fs.writeFileSync('tools/lines108.json',JSON.stringify(L,null,1));fs.writeFileSync('tools/segs108.json',JSON.stringify(S));
const d=JSON.parse(fs.readFileSync('tools/e108.json','utf8')),E=d.enc;
E.kiosco.beats[0].ch[0]={say:NL.P111a[0],ok:0,re:{who:"Vendedor de la playa",say:NL.A111a[0],nar:"He points at you, then at Emily: one, {dos}.",why:"«Tres» is three. You and Emily are «dos», two."}};
E.bazurto.beats[2].ch[1]={say:NL.P111b[0],ok:0,re:{who:"La vendedora",say:NL.N111[0],nar:"She holds up {cinco} fingers and drops the last mango in the {bolsa}.",why:"«Tres» is three. You're buying «cinco», five."}};
E.bovedas.beats[2].ch[1]={say:NL.P111c[0],ok:0,re:{who:"Policía de turismo",say:NL.B111[0],nar:"Emily laughs and points at the map: the {plaza}. He nods and points down the street.",why:"«Playa» is the beach. «Plaza» is a town square. One letter apart."}};
E.plaza.beats[1].ch[1]={say:NL.P111d[0],ok:0,re:{who:"El mesero",say:NL.A111b[0],nar:"He smiles and writes down two {limonada de coco}.",why:"«Limones» are lemons. The drink is «limonada», lemonade."}};
const R=E.regalo;R.beats[0].end="Rina sets the {mangos} by the blender for juice after dinner.";R.beats[0].trust=5;
R.beats[1].end="Rina hangs the {mochila} by the door where everyone can see it.";R.beats[1].trust=5;delete R.trust;
R.end="You're starting to feel like {familia} here.";
fs.writeFileSync('tools/e108.json',JSON.stringify(d,null,1));console.log('ok');
