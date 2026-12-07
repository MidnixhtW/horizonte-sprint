const fs=require('fs');const p=__dirname+'/../cur/emp.js';let b=fs.readFileSync(p,'utf8');
const anchor="if(s.includes('___ undefined'))";
if(!b.includes(anchor))throw new Error('anchor missing');
if(!b.includes('estábamos en la playa.')){
 b=b.replace(anchor,"s=s.split('De niño, nosotros estábamos undefined.').join('De niño, nosotros estábamos en la playa.');s=s.split('Es importante que nosotros estemos undefined.').join('Es importante que nosotros estemos listos.');if(/estábamos undefined|estemos undefined/.test(s))throw new Error('raid undefined left');"+anchor);
 fs.writeFileSync(p,b)}
console.log('ok');
