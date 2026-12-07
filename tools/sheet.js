const {PAL,G}=require('../cur/grids.js'),png=require('./png.js'),fs=require('fs');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let bad=[];for(const[k,g]of Object.entries(G)){if(g.length!==24)bad.push(k+' rows '+g.length);g.forEach((r,i)=>{if(r.length!==10)bad.push(k+' row '+i+' len '+r.length);for(const ch of r)if(ch!=='.'&&ch!=='x'&&!PAL[ch])bad.push(k+' '+ch)})}
console.log(bad.length?bad:'grids ok');
const toBuf=(g,sc,skin='#8a5a3c')=>{const w=10*sc,h=24*sc,b=Buffer.alloc(w*h*4);g.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.')return;const c=hex(PAL[ch]||'#ff00ff');for(let i=0;i<sc;i++)for(let j=0;j<sc;j++){const o=((y*sc+i)*w+x*sc+j)*4;b[o]=c[0];b[o+1]=c[1];b[o+2]=c[2];b[o+3]=255}}));return b};
// sheet
const keys=Object.keys(G),sc=12,W=keys.length*(10*sc+12),H=24*sc+12,sh=Buffer.alloc(W*H*4);
for(let i=0;i<W*H;i++){sh[i*4]=61;sh[i*4+1]=107;sh[i*4+2]=58;sh[i*4+3]=255}
keys.forEach((k,n)=>{const b=toBuf(G[k],sc);for(let y=0;y<24*sc;y++)for(let x=0;x<10*sc;x++){const o=(y*10*sc+x)*4;if(!b[o+3])continue;const d=((y+6)*W+6+n*(10*sc+12)+x)*4;b.copy(sh,d,o,o+4)}});
fs.writeFileSync('spr/new_sheet.png',png(W,H,sh));
fs.writeFileSync('spr/n_boone_new.png',png(10,24,toBuf(G.em_f,1)));console.log('wrote');
