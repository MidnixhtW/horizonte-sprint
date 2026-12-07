/* fx100: city art pass (2026-12-07). The user sent two cozy pixel-art town references (warm cobble, grass patches,
   flowers, barrels, crates, planters) and asked to change the areas that don't match that vibe. What clashed:
   1 The old town (Ciudad Amurallada, Getsemaní) was open lawn. Now warm coral-stone plaza paving with grass beds.
   2 Lawns were one flat texture. Now flower clumps, pebbles and tufts, and grass spills over road and plaza edges.
   3 Trees inside the old town become bougainvillea planters, barrel and crate stacks, or a tree on a grass bed.
     Trees by the beach become palms.
   4 Water, sand and the city wall were flat fills with grid seams. Now textured, with foam, wet sand and stone blocks.
   Only in the HD and pixel art styles; the classic style is untouched. Collision and tiles are unchanged: this only
   changes how tiles are drawn. Runs inside the shared runtime scope, after fx99. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx100-applied')) throw new Error('fx100 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx100: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

const CORE = `
/* ---------- 100. city art pass: plazas, lawn detail, props, water, sand, wall ---------- */
const TOWN100={"CIUDAD AMURALLADA":1,"GETSEMANÍ":1};
const h100=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0};
const at100=(x,y)=>(MAP[y]&&MAP[y][x])||"";
function patch100(x,y){const a=h100(x>>1,y>>1)%7;return a===0||(a===1&&h100((x+1)>>1,(y+1)>>1)%7===0)}
function gk100(x,y){const t=at100(x,y);
  if(t==="."||t==="#"){if(TOWN100[dist99(x,y)]){if(t==="#")return h100(x,y)%3===2?"grass":"plaza";return patch100(x,y)?"grass":"plaza"}return "grass"}
  if(t===","||t==="S"||t==="C"||t==="T"||t==="F")return "grass";if(t==="="||t==="-")return "stone";if(t===":")return "sand";return "x"}
function R100(px,py,s){return (a,b,w,h,c)=>{const x0=Math.round(px+a*s),y0=Math.round(py+b*s);cx.fillStyle=c;cx.fillRect(x0,y0,Math.max(1,Math.round(px+(a+w)*s)-x0),Math.max(1,Math.round(py+(b+h)*s)-y0))}}
const T100=()=>RM99()?0:(animT||0);
function plaza100(r,x,y,h){r(0,0,16,16,"#6E5E46");const C=["#C9B089","#BFA47C","#D4BC94","#B59A72","#CDB48C","#C2A27A"];
  for(let row=0;row<4;row++){const yy=row*4,off=(row&1)?2:0;for(let bx=-off;bx<16;bx+=4){const x0=Math.max(0,bx+.5),x1=Math.min(16,bx+3.5);if(x1-x0<1)continue;
    const c=C[h100(x*4+bx+9,y*4+row)%6],w=x1-x0;r(x0+.5,yy+.5,w-1,3,c);r(x0,yy+1,w,2,c);r(x0+.5,yy+.5,w-1,.6,"#E3D0AA");r(x0+.5,yy+3,w-1,.5,"#8F7A5A")}}
  if(h%9===0)r(3+(h>>4)%9,8,1,.6,"#5E8A3A");if(h%7===2)r(2+(h>>5)%11,12,1,.6,"#5E8A3A")}
function decor100(r,x,y,h){const k=h%11;
  if(k===0||k===6){const cols=[["#E0453A","#9E2A22"],["#F4F1E6","#C9C2AE"],["#F2C230","#B88A12"],["#F08CB8","#B85A86"]],c=cols[(h>>5)%4],n=3+(h>>8)%3;
    for(let i=0;i<n;i++){const fx=2+((h>>(10+i*3))%11),fy=3+((h>>(12+i*2))%10);r(fx,fy+1,1,2,"#2F6B2A");r(fx-1,fy,3,1,c[0]);r(fx,fy-1,1,3,c[0]);r(fx,fy,1,1,"#F7E27A");r(fx+1,fy+1,1,1,c[1])}}
  else if(k===3){const a=3+(h>>6)%9,b=4+(h>>9)%8;r(a,b,2,1,"#8A8D86");r(a,b+1,2,1,"#6B6E68");r(a,b,1,1,"#B5B8B0");r(a+4,b+3,1,1,"#8A8D86")}
  else if(k===8){const a=2+(h>>6)%11,b=5+(h>>9)%8;r(a,b,1,3,"#2E6A28");r(a+1,b-1,1,4,"#3C8A33");r(a+2,b+1,1,2,"#2E6A28")}}
function edges100(r,x,y,h){const G="#4C9A2E",D="#357A22",L="#6DB840",S="rgba(20,30,10,.22)";
  if(gk100(x,y-1)==="grass"){r(0,0,16,1.6,G);for(let i=0;i<16;i+=2){const l=1+((h>>i)&3)*.8;r(i,1.4,2,l,S);r(i,0,2,l+.6,i%4?G:D);if(l>2)r(i+.5,l-.4,1,1,L)}}
  if(gk100(x,y+1)==="grass"){r(0,14.6,16,1.4,G);for(let i=0;i<16;i+=2){const l=.6+((h>>(i+3))&1)*.9;r(i,15-l,2,l+1,i%4?G:D)}}
  if(gk100(x-1,y)==="grass"){r(0,0,1.4,16,G);for(let i=0;i<16;i+=2){const l=1+((h>>(i+5))&3)*.7;r(l,i,.6,2,S);r(0,i,l+.4,2,i%4?G:D)}}
  if(gk100(x+1,y)==="grass"){r(14.6,0,1.4,16,G);for(let i=0;i<16;i+=2){const l=.6+((h>>(i+7))&3)*.6;r(16-l,i,l,2,i%4?G:D)}}}
function water100(r,x,y,h){const tm=T100();r(0,0,16,16,"#1B6CA3");r(0,9,16,7,"#18629A");
  for(let i=0;i<3;i++){const hh=h>>(i*6),wy=2+i*5+(hh&1),X=Math.floor(((hh>>1)%16+tm/900*(i%2?3:-2)+x*3)%16+16)%16,w=Math.min(4,16-X);r(X,wy,w,1,"#3E92C8");if(w>2)r(X+1,wy-1,2,1,"#8FCDEE")}
  if(h%13===0&&Math.floor(tm/400+h)%6<2)r(3+(h>>4)%9,4+(h>>8)%8,1,1,"#E6F6FF");
  const up=at100(x,y-1);if(up&&up!=="~"&&up!=="W"){r(0,0,16,2,"#E8F4F8");for(let i=0;i<16;i+=4)r(i+1,2,2,1,"#BFE3F2")}}
function sand100(r,x,y,h){r(0,0,16,16,"#E8D2A0");for(let i=0;i<6;i++){const hh=h100(x*7+i,y*13-i);r(hh%16,(hh>>4)%16,1,1,i%2?"#D3B87F":"#F4E4BE")}
  if(h%19===0){const a=3+(h>>5)%9,b=3+(h>>9)%9;r(a,b,2,1,"#F7EEE6");r(a,b+1,2,1,"#E9B9B0")}
  if(at100(x,y+1)==="~"){r(0,11,16,5,"#CFB585");r(0,14,16,2,"#B79E72")}}
function wall100(r,x,y,h){r(0,0,16,16,"#6F624C");const C=["#C8B68E","#BCA982","#D2C29C","#B39F77"];
  for(let row=0;row<3;row++){const yy=row*5+1,off=((row+y)&1)?4:0;for(let bx=-off;bx<16;bx+=8){const x0=Math.max(0,bx+1),x1=Math.min(16,bx+8);if(x1<=x0)continue;
    r(x0,yy,x1-x0,4,C[h100(x*4+bx+8,y*3+row)%4]);r(x0,yy,x1-x0,1,"rgba(255,255,255,.18)");r(x0,yy+3,x1-x0,1,"rgba(0,0,0,.14)")}}
  if(h%7===0)r(2+(h>>4)%10,14,2,2,"#6E8A3E");
  if(at100(x,y-1)!=="W"){r(0,0,16,2,"#DCCDA8");r(0,2,16,1,"#8E7F62")}if(at100(x,y+1)!=="W")r(0,15,16,1,"#4A402F")}
function palm100(r,x,y,h){const sw=RM99()?0:Math.sin((animT||0)/900+x)*.7,lean=(h&1)?1:-1;r(2,14,12,2,"rgba(0,0,0,.22)");
  for(let i=0;i<14;i++){const X=6.5+lean*i*i/48,Y=13.6-i*1.5;r(X,Y-1.6,3,1.8,i%2?"#8C6B45":"#735535");r(X+(lean>0?2.2:0),Y-1.6,.8,1.8,"#5A4128")}
  const cX=8+lean*4,cY=-9;
  const FR=[[-1,-.1,8],[1,-.1,8],[-.75,-.7,6],[.75,-.7,6],[-.2,-1,4],[.2,-1,4],[-.9,.45,7],[.9,.45,7]];
  for(let pass=0;pass<2;pass++)FR.forEach(([dx,dy,n],j)=>{for(let i=0;i<n;i++){const X=cX+dx*i*1.45+sw*i/n-1.2,Y=cY+dy*i*1.45+.13*i*i;
    if(!pass){r(X-.6,Y-.6,3.8,3.1,"#123A18");continue}
    r(X,Y,2.6,1.9,j%2?"#3FA444":"#56BC4E");r(X,Y+1.6,2.6,.6,"#1E5E2A");if(i%2)r(X+.6,Y,1.2,.6,"#A6E07A")}});
  r(cX-1.8,cY+.8,2,2,"#5A3A1E");r(cX+.2,cY+1.4,2,2,"#6B4422");r(cX-.8,cY+2.2,2,2,"#4E321A")}
function planter100(r,x,y,h){r(2,14,12,2,"rgba(0,0,0,.22)");r(3,9,10,6,"#B5562B");r(2,8,12,2,"#D2733F");r(3,14,10,1,"#8A3E1E");r(4,10,1,4,"#C96A3A");
  r(3,2,10,7,"#2F6B2A");r(4,0,8,2,"#2F6B2A");r(5,-2,6,2,"#3C7F30");
  const P=["#D63C8A","#F06AAE","#A02866","#E85A9E"];for(let i=0;i<26;i++){const hh=h100(x*31+i,y*17+i*3);r(2+hh%10,-3+(hh>>4)%11,2.4,2.2,P[(hh>>8)%4])}
  r(5,0,1,1,"#FCE0EE");r(10,3,1,1,"#FCE0EE");r(7,-2,1,1,"#FCE0EE")}
function barrel100(r,a,b){r(a,b,5,7,"#8A5A30");r(a,b,5,1,"#A87444");r(a+1,b,3,1,"#6E4626");r(a,b+2,5,1,"#4A4440");r(a,b+5,5,1,"#4A4440");r(a+1,b+1,1,6,"#A06A3A");r(a+4,b+1,1,6,"#5E3A1C")}
function crate100(r,a,b){r(a,b,6,6,"#B07A3A");r(a,b,6,1,"#7A4E22");r(a,b+5,6,1,"#7A4E22");r(a,b,1,6,"#7A4E22");r(a+5,b,1,6,"#7A4E22");r(a+1,b+1,4,1,"#C99A55");r(a+2,b+2,1,1,"#7A4E22");r(a+3,b+3,1,1,"#7A4E22")}
function stack100(r,x,y,h){r(1,14,14,2,"rgba(0,0,0,.22)");if(h&4){barrel100(r,2,8);barrel100(r,8,8);barrel100(r,5,2)}else{crate100(r,2,9);crate100(r,8,9);barrel100(r,5,3)}}
function nearSand100(x,y){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const t=at100(x+dx,y+dy);if(t===":"||t==="~")return true}return false}
{const _dt100=drawTile;drawTile=function(t,x,y,px,py,s){
  if(typeof HD!=="function"||!HD()||!MAP[y])return _dt100.apply(this,arguments);
  try{const r=R100(px,py,s),h=h100(x,y);
    if(t==="W"){wall100(r,x,y,h);return}
    if(t==="~"){water100(r,x,y,h);return}
    if(t===":"){sand100(r,x,y,h);edges100(r,x,y,h);return}
    const g=gk100(x,y);
    if(g==="plaza"){plaza100(r,x,y,h);edges100(r,x,y,h);if(t==="#"){if(h%3===0)planter100(r,x,y,h);else stack100(r,x,y,h)}return}
    if(t==="#"&&(dist99(x,y)==="BOCAGRANDE"||nearSand100(x,y))){_dt100.call(this,".",x,y,px,py,s);palm100(r,x,y,h);return}
    _dt100.apply(this,arguments);
    if(t===".")decor100(r,x,y,h);else if(t==="="||t==="-")edges100(r,x,y,h)}
  catch(e){_dt100.apply(this,arguments)}}}
window.HZart100={gk:gk100};
window.HZ100ok=true;
`;
rep('window.HZ99ok=true;\n\n})();\n</script>', 'window.HZ99ok=true;\n' + CORE + '\n})();\n</script>');
rep('</head>', '<meta name="fx100-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx100 ok');
