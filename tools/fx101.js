/* fx101: full game restyle toward the cozy pixel town references (2026-12-07). Builds on fx100.
   Map (HD and pixel styles only, tiles and collision unchanged):
   1 Building name plates were dark navy slabs: now wooden signboards with planks and nails.
   2 Buildings with a street door get a stone foundation and a lantern by the door (lit at night).
   3 Tall grass was one dense dark texture: now lawn with swaying tufts and light tips, outside the old town.
   4 Trees outside the old town and the beach: some carry mangos, some are in pink blossom.
   5 Dirt paths get pebbles.
   UI (pixel style only, body.pixmode): wood panels with stepped pixel corners, chunky buttons with a pressed state,
   framed battle arena, calmer small gold buttons whose English gloss is now readable. Box shadows only, so no
   layout size changes. Runs inside the shared runtime scope, after fx100. */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx101-applied')) throw new Error('fx101 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx101: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

const CORE = `
/* ---------- 101. full restyle: signs, foundations, tall grass, fruit trees, dirt ---------- */
function sign101(g,cxm,ty,tw,th){const u=Math.max(1,Math.round(th/14)),x0=Math.round(cxm-tw/2)-u*2,y0=Math.round(ty)-u,w=Math.round(tw)+u*4,h=Math.round(th)+u*2;
  g.fillStyle="#2a170c";g.fillRect(x0,y0,w,h);g.fillStyle="#7a4f2c";g.fillRect(x0+u,y0+u,w-2*u,h-2*u);
  g.fillStyle="#9c6a3e";g.fillRect(x0+u,y0+u,w-2*u,u);g.fillStyle="#4e3119";g.fillRect(x0+u,y0+h-2*u,w-2*u,u);
  if(th>u*28){g.fillStyle="#5e3c20";g.fillRect(x0+u,Math.round(y0+h*.52),w-2*u,u)}
  g.fillStyle="#6a4426";for(let i=0;i<5;i++){const hh=h100(x0+i*7,y0+i);g.fillRect(x0+2*u+hh%Math.max(1,w-10*u),y0+2*u+((hh>>5)%Math.max(1,h-5*u)),u*3,Math.max(1,u>>1))}
  g.fillStyle="#d9c08a";g.fillRect(x0+2*u,y0+2*u,u,u);g.fillRect(x0+w-3*u,y0+2*u,u,u);g.fillRect(x0+2*u,y0+h-3*u,u,u);g.fillRect(x0+w-3*u,y0+h-3*u,u,u)}
function bdeco101(b,px,py,S){if(b.door==="top")return;const u=S/16,H=b.h*S,d=b.dx-b.x;
  const r=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(px+x),Math.round(py+y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
  const fy=H-2.4*u;for(let i=0;i<b.w;i++){if(i===d)continue;r(i*S,fy-.6*u,S,.6*u,"#4a4238");
    for(let k=0;k<4;k++){const c=h100(b.x+i*4+k,b.y)%3;r(i*S+k*4*u+.3*u,fy,3.4*u,2.2*u,c===0?"#9C8F78":c===1?"#B3A68C":"#A89A80");r(i*S+k*4*u+.3*u,fy,3.4*u,.6*u,"#CFC3A8")}}
  const lx=d*S+(d+1<b.w?S-.2*u:-1.6*u),ly=H-15*u,night=typeof isNight==="function"&&isNight();
  r(lx,ly-1.2*u,1.8*u,.6*u,"#2a2420");r(lx+.6*u,ly-1.8*u,.6*u,.8*u,"#2a2420");r(lx,ly-.6*u,1.8*u,2.6*u,"#2a2420");r(lx+.4*u,ly-.2*u,1*u,1.8*u,night?"#FFE38A":"#E8C46A");
  if(night){try{HDL.push([px+lx+.9*u,py+ly+.7*u])}catch(e){}}}
function tall101(r,x,y,h){r(0,0,16,16,"rgba(24,70,16,.12)");const tm=T100();
  const SP=[[4,6],[12,5],[8,12],[1,14],[14,13]];
  for(let i=0;i<5;i++){const hh=h100(x*5+i,y*11+i*7);if(i>2&&hh%3===0)continue;const cxT=SP[i][0]+(hh%3)-1,base=SP[i][1]+((hh>>3)%2),sw=tm?Math.sin(tm/700+x*.7+y*.3+i)*.6:0;
    r(cxT-3.2,base-.2,6.4,1,"rgba(10,30,5,.32)");
    for(let j=-2;j<=2;j++){const X=cxT+j*1.35-.5,Hh=6.2-Math.abs(j)*1.3+((hh>>(j+6))&1),lean=j*.55+sw;
      r(X,base-Hh*.5,1,Hh*.5,"#2A6E26");r(X+lean*.6,base-Hh*.85,1,Hh*.4,j&1?"#4FA83E":"#3E9636");r(X+lean,base-Hh-.6,.9,1.1,j===0?"#C2EB86":"#94D35E")}}}
function fruit101(r,x,y,h){const k=(h>>3)%5;
  if(k===0){for(let i=0;i<4;i++){const hh=h100(x*3+i,y*7+i),fx=4+hh%8,fy=2+(hh>>4)%6;r(fx,fy,1.6,1.9,"#F29A2E");r(fx+.2,fy+.2,.6,.6,"#FFD27A");r(fx+.6,fy-.6,.5,.7,"#3A6B1E")}}
  else if(k===1){const P=["#F08CB8","#E85A9E","#FBC4DC"];for(let i=0;i<10;i++){const hh=h100(x*13+i,y*5+i*3),fx=3+hh%10,fy=1+(hh>>4)%8;r(fx,fy,1.5,1.3,P[(hh>>8)%3])}}}
function dirt101(r,x,y,h){for(let i=0;i<3;i++){const hh=h100(x*9+i,y*3-i);if(hh%3===0)continue;const a=2+hh%12,b=2+(hh>>4)%12;r(a,b,1.6,1.1,"#8F7A5C");r(a,b,.8,.5,"#C9B48E")}}
{const _dt101=drawTile;drawTile=function(t,x,y,px,py,s){
  if(typeof HD!=="function"||!HD()||!MAP[y])return _dt101.apply(this,arguments);
  try{const r=R100(px,py,s),h=h100(x,y),town=!!TOWN100[dist99(x,y)];
    if(t===","&&!town){_dt101.call(this,".",x,y,px,py,s);tall101(r,x,y,h);return}
    _dt101.apply(this,arguments);
    if(t==="#"&&!town&&dist99(x,y)!=="BOCAGRANDE"&&!nearSand100(x,y))fruit101(r,x,y,h);
    else if(t==="-")dirt101(r,x,y,h)}
  catch(e){_dt101.apply(this,arguments)}}}
window.HZsign101=sign101;window.HZbdeco101=bdeco101;
window.HZ101ok=true;
`;
const CSS = fs.readFileSync('tools/fx101.css', 'utf8');
rep('window.HZ100ok=true;\n\n})();\n</script>', 'window.HZ100ok=true;\n' + CORE + '\n})();\n</script>');
rep('cx.fillStyle="rgba(14,18,34,.85)";cx.fillRect(Math.round(cxm-tw/2),ty,Math.round(tw),Math.round(th));',
  'if(window.HZsign101&&HD())HZsign101(cx,cxm,ty,tw,th);else{cx.fillStyle="rgba(14,18,34,.85)";cx.fillRect(Math.round(cxm-tw/2),ty,Math.round(tw),Math.round(th))}');
/* locked building: warm shade and a wooden plank in place of the navy pill */
rep('cx.fillStyle="rgba(12,15,23,.55)";cx.fillRect(px,py,W,H);const fs=Math.max(8,Math.round(6.4*s));',
  'cx.fillStyle=HD()?"rgba(24,14,8,.5)":"rgba(12,15,23,.55)";cx.fillRect(px,py,W,H);const fs=Math.max(8,Math.round(6.4*s));');
rep('cx.fillStyle="rgba(14,18,34,.9)";cx.beginPath();cx.roundRect(px+W/2-w/2,py+H/2-fz,w,fz*2,fz*.6);cx.fill();',
  'if(window.HZsign101&&HD())HZsign101(cx,px+W/2,py+H/2-fz,w,fz*2);else{cx.fillStyle="rgba(14,18,34,.9)";cx.beginPath();cx.roundRect(px+W/2-w/2,py+H/2-fz,w,fz*2,fz*.6);cx.fill()}');
rep('cx.drawImage(c,px,py);', 'cx.drawImage(c,px,py);if(window.HZbdeco101)try{HZbdeco101(b,px,py,S)}catch(e){}');
const i = s.lastIndexOf('</body>');
if (i < 0) throw new Error('fx101: no </body>');
s = s.slice(0, i) + '<style id="fx101">\n' + CSS + '</style>\n' + s.slice(i);
rep('</head>', '<meta name="fx101-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx101 ok');
