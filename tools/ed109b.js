const fs=require('fs');
const segs=JSON.parse(fs.readFileSync('tools/segs108.json','utf8'));
Object.assign(segs,{N109:[[0,4.64],[6.04,11.16],[12.44,15.94],[16.98,21.06],[22.27,26.67]],B109:[[0.01,3.74],[5.3,9.57]],A109:[[0,4.27],[5.46,9.73],[11.09,15.29],[16.18,20.43]]});
fs.writeFileSync('tools/segs108.json',JSON.stringify(segs));
const L={A108:["¿Una o dos? Dos, ¿cierto? Listo, dos arepas.","Ají, picantico, mire. ¿Le pongo poquito?","Ahí tiene dos mil de vuelta. ¡Buen provecho!","Ocho mil, ocho. Ahí tiene dos mil de vuelta.","No, mi llave, ocho mil. Ocho."],
 N108:["Siéntate, mijo, aquí en la silla. Siéntate.","¡Ay, no, mijo! Tienes calor. Toma, un vaso de agua fría.","¿Y qué trajiste ahí, mijo?","¡Arepas de huevo! Ay, qué detalle, mijo."],
 P108:["Sí, estoy caliente.","Traje arepas de huevo para todos."],
 N109:["¿No? Mire estos mangos, mi amor, bien dulcecitos. ¿Le doy?","¡Ay, no, mi amor, eso es mucho! Tres mil cada uno. Guarde eso.","Doce, mi amor, doce mil. Tenga, tres mil de vuelta.","¿Seguro? Tengo regalos bonitos. ¿Es para la mamá de su novia?","Es tejida a mano, mi amor. Un mes de trabajo. Pero vale la pena."],
 B109:["¿Seguro? Si busca la plaza, Santo Domingo queda cerquita.","¡No, no! Por allá no. A la izquierda, a la izquierda."],
 A109:["¿Sí? ¿Para cuántos? ¿Dos? Listo, por aquí, mesa para dos.","¿Solo hielo? ¿Mejor dos limonadas de coco? Bien frías.","¡Ey, mi llave! Islas del Rosario, playa bonita. ¿Sí o no?","No, a las ocho no, a las nueve. Nueve en punto, mi llave."]};
fs.writeFileSync('tools/lines108.json',JSON.stringify(L,null,1));
let f=fs.readFileSync('tools/fx108.js','utf8');const a=f.indexOf('const LINES={'),b=f.indexOf('};',a)+2;if(a<0)throw 'x';
f=f.slice(0,a)+"const LINES=JSON.parse(fs.readFileSync(path.join(T,'lines108.json'),'utf8'));"+f.slice(b);
f=f.replace("/* fx108 (2026-12-08)","/* fx108 (2026-12-08, s109 adds Bazurto, Las Bóvedas, Santo Domingo and the lancha; lines in lines108.json)");
fs.writeFileSync('tools/fx108.js',f);console.log('ok');
