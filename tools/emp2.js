/* Empathik v2, from the new art: bag with two eye holes, red tee with navy sleeves and red cuffs, prayer rope in hand, no rain */
const fs=require('fs');const gp=__dirname+'/../cur/grids.js',rp=__dirname+'/../cur/emp_rt.js';
let g=fs.readFileSync(gp,'utf8');
const NEW={
ep_f:["KKKKKKKKK.","KLLLLLLLAK","KaaaazaaAK","KaaazaaaAK","KaKaaaKaAK","KaaaazaaAK","KazaaaaaAK","KaaazaaaAK","KaaaaaaaAK",".KKKKKKKK.",
 "KvvtttttvK","KvvtttttvK","KttttttTtK","KxttttttxK","KxttttttxK","KxTTTTTTxK","KxnnyxnnxK",".KnnynnnK.",".KnnyKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KOOKKOOK.","KOOOKKOOOK",".KKK..KKK."],
ep_b:["KKKKKKKKK.","KLLLLLLLAK","KaaaaaaaAK","KaaazaaaAK","KaaaaaaaAK","KazaaaaaAK","KaaaaazaAK","KaaaaaaaAK","KaaaaaaaAK",".KKKKKKKK.",
 "KvvtttttvK","KvvtttttvK","KttttttTtK","KxttttttxK","KxttttttxK","KxTTTTTTxK","KxnnnnnnxK",".KnnnnnnK.",".KnnKKnnK.",".KnNKKnNK.",".KnnKKnnK.",".KOOKKOOK.","KOOOKKOOOK",".KKK..KKK."],
ep_r:["KKKKKKKKK.","KALLLLLLLK","KAaaaaaaaK","KAaazaaaaK","KAaaaaaKaK","KAazaaaaaK","KAaaaazaaK","KAaaaaaaaK","KAaaaaaaaK",".KKKKKKKK.",
 "..KtvvtTK.","..KtvvttTK","..KttttttK","..KttxtK..","..KttxtK..","..KTTxTK..","..KnnxnK..","..KnnynK..","..KnnynK..","..KnNnnK..","..KnnnnK..","..KOOOOOK.","..KOOOOOK.","..KKKKKK.."]};
for(const[k,rows]of Object.entries(NEW)){const re=new RegExp(k+':\\[[\\s\\S]*?\\]\\]?(?=,\\n|\\};)');
  if(!re.test(g))throw new Error('grid '+k);g=g.replace(re,()=>k+':'+JSON.stringify(rows))}
g=g.replace('y:"#6b4a2a"};','y:"#6b4a2a",v:"#2c3550",x:"#cf9f78"};');
fs.writeFileSync(gp,g);
let s=fs.readFileSync(rp,'utf8');
s=s.replace('g.fillStyle=ch==="x"?SP.s:SP[ch]','g.fillStyle=SP[ch]');
s=s.replace(/  if\(base==="ep"&&world&&!calm\)\{[^\n]*\n/,'');
s=s.replace('d:"Paper bag, red tee, a little rain that follows you."','d:"Paper bag with eye holes, red tee with navy sleeves, prayer rope in hand."');
s=s.replace('Empathik (paper bag, red tee, rain)','Empathik (paper bag, red tee, prayer rope)');
s=s.replace('"Empathik on. Bring the rain."','"Empathik on."');
fs.writeFileSync(rp,s);
console.log('rain gone:',!s.includes('base==="ep"&&world'),'x pal:',g.includes('x:"#cf9f78"'));
