/* s112: people remember, the goal shows on the map, hidden finds */
const MEM112={
 kiosco:()=>({who:"Vendedor de la playa",say:"¡Volviste, mi llave! ¿Otra vez dos arepas, con bastante ají?",en:"You're back, buddy! Two arepas again, with lots of hot sauce?"}),
 casa:e=>{const g=e.gift||{},old=k=>g[k]&&g[k]!==today();
   if(old("Mochila wayuu"))return{who:"Señora Rina",say:"Mijo, todo el barrio me pregunta por la mochila. ¡Qué regalo tan lindo!",en:"Honey, the whole neighborhood asks me about the mochila. What a lovely gift!"};
   if(old("Mangos ×5"))return{who:"Señora Rina",say:"Mijo, el jugo de mango de anoche quedó buenísimo.",en:"Honey, last night's mango juice came out great."};
   return{who:"Señora Rina",say:"¡Volviste! Aquí siempre hay un plato para ti.",en:"You're back! There's always a plate for you here."}},
 bazurto:e=>e.gift&&e.gift["Mangos ×5"]?{who:"La vendedora",say:"¡Ay, volvió mi amor! ¿Le gustaron los mangos a la señora?",en:"Oh, my love is back! Did the lady like the mangos?"}:null,
 bovedas:e=>e.gift&&e.gift["Mochila wayuu"]?{who:"La artesana",say:"¡Usted otra vez! ¿A la señora le gustó la mochila?",en:"You again! Did the lady like the mochila?"}:null,
 plaza:()=>({who:"El mesero",say:"¡Mis clientes! ¿Dos limonadas de coco, como la otra vez?",en:"My customers! Two coconut lemonades, like last time?"}),
 lancha:()=>({who:"El lanchero",say:"¡Mi llave! ¿Otra vez pa' las islas?",en:"Buddy! To the islands again?"})};
const ORD112=[["kiosco","ct_kiosco"],["bazurto","ct_bazurto"],["bovedas","ct_bovedas"],["plaza","ct_sdomingo"],["lancha","ct_muelle"]];
const FIND112=[
 {id:"concha",b:"ct_kiosco",ic:"🐚",es:"una concha",en:"a seashell",say:"¡Mira, una concha! Qué linda.",sen:"Look, a seashell! So pretty."},
 {id:"moneda",b:"ct_bazurto",ic:"🪙",es:"una moneda de mil",en:"a 1.000 peso coin",say:"¡Una moneda de mil! Guárdala, mi amor.",sen:"A thousand peso coin! Keep it, love.",pesos:1000},
 {id:"postal",b:"ct_bovedas",ic:"🖼️",es:"una postal vieja",en:"an old postcard",say:"Una postal vieja de Cartagena. ¡Para el álbum!",sen:"An old Cartagena postcard. For the album!"},
 {id:"flor",b:"ct_sdomingo",ic:"🌺",es:"una flor de cayena",en:"a hibiscus flower",say:"¡Una flor de cayena! A mi mamá le encantan.",sen:"A hibiscus flower! My mom loves them."},
 {id:"pluma",b:"ct_muelle",ic:"🪶",es:"una pluma de pelícano",en:"a pelican feather",say:"Una pluma de pelícano. ¡Qué grande!",sen:"A pelican feather. It's huge!"}];
function bopen112(b){try{return typeof window.bOpen!=="function"||!!window.bOpen(b)}catch(_){return true}}
function goal112(){const e=S108();for(const[k,id]of ORD112){if(e.done[k])continue;const b=BUILD.find(x=>x.id===id);if(b&&bopen112(b)&&avail108(k))return{b,k}}return null}
let FP112=null;
function fpos112(){if(FP112)return FP112;FP112={};FIND112.forEach(f=>{const b=BUILD.find(x=>x.id===f.b);if(!b)return;
  for(let r=3;r<=7&&!FP112[f.id];r++)for(let dy=-r;dy<=r&&!FP112[f.id];dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=b.dx+dx,y=b.dy+dy;
    if(!MAP[y]||MAP[y][x]==null||MAP[y][x]==="D"||blocked(x,y))continue;FP112[f.id]=[x,y];break}});return FP112}
function hall112(){const e=S108(),f=e.found112||{},n=FIND112.filter(x=>f[x.id]).length;
  return `<div class="win stack hz-nogl"><div class="lbl">🔍 Hallazgos · Finds ${n}/${FIND112.length}</div>${n?FIND112.filter(x=>f[x.id]).map(x=>`<div>${x.ic} <b lang="es">${esc(x.es)}</b> <span class="muted">${esc(x.en)}</span></div>`).join(""):`<p class="small muted">Nothing yet. Little sparkles hide near the places you visit.</p>`}</div>`}
window.HZarr112=function(){const e=S108();e.found112=e.found112||{};const fp=fpos112();for(const f of FIND112){const p=fp[f.id];if(!p||e.found112[f.id]||p[0]!==P.x||p[1]!==P.y)continue;
  e.found112[f.id]=today();if(f.pesos)e.pesos=(e.pesos==null?400000:e.pesos)+f.pesos;save();
  say108([f.say]);try{meet52(f.say,"Hallazgo")}catch(_){}try{sfx.ok(1)}catch(_){}
  try{toast(`${f.ic} Emily: «${f.say}» · ${f.sen}${f.pesos?" · 👛 +"+pesos108(f.pesos):""}`)}catch(_){}}};
window.HZmap112=function(cx,camX,camY,s,t,T){const e=S108(),W=cx.canvas.width,H=cx.canvas.height,px=(x,y)=>[(x*T-camX+8)*s,(y*T-camY+8)*s];
  // people who remember you
  cx.textAlign="center";cx.font=`${Math.round(9*s)}px sans-serif`;
  ORD112.forEach(([k,id])=>{if(!e.done[k])return;const b=BUILD.find(x=>x.id===id);if(!b)return;const[x,y]=px(b.dx,b.dy);if(x<0||x>W||y<0||y>H)return;cx.fillText("💬",x,y-14*s)});
  // hidden finds sparkle only when you are close
  const fp=fpos112(),f=e.found112||{};FIND112.forEach(d=>{const p=fp[d.id];if(!p||f[d.id])return;if(Math.max(Math.abs(p[0]-P.x),Math.abs(p[1]-P.y))>4)return;
    const[x,y]=px(p[0],p[1]),k=(Math.sin(t/220+p[0])+1)/2,r=(2+3*k)*s;cx.fillStyle=`rgba(255,240,170,${.5+.5*k})`;cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r*.3,y-r*.3);cx.lineTo(x+r,y);cx.lineTo(x+r*.3,y+r*.3);cx.lineTo(x,y+r);cx.lineTo(x-r*.3,y+r*.3);cx.lineTo(x-r,y);cx.lineTo(x-r*.3,y-r*.3);cx.closePath();cx.fill()});
  // the next goal
  const g=goal112();if(!g)return;const[mx,my0]=px(g.b.dx,g.b.dy),my=my0-22*s+Math.sin(t/180)*2*s;cx.lineWidth=Math.max(1,s/2);
  if(mx>0&&mx<W&&my>0&&my<H){cx.fillStyle="#FF8A5B";cx.strokeStyle="#2A0E00";cx.beginPath();cx.arc(mx,my,7*s,0,Math.PI*2);cx.fill();cx.stroke();cx.fillStyle="#FFF";cx.font=`${Math.round(8*s)}px "Press Start 2P", monospace`;cx.textBaseline="middle";cx.fillText("!",mx+.5*s,my+.5*s);cx.textBaseline="alphabetic";
    cx.font=`${Math.round(6*s)}px "Press Start 2P", monospace`;const lb=D108.enc[g.k].title,tw=cx.measureText(lb).width;cx.fillStyle="rgba(20,10,0,.75)";cx.fillRect(mx-tw/2-3*s,my-19*s,tw+6*s,9*s);cx.fillStyle="#FFE2B0";cx.fillText(lb,mx,my-12*s)}
  else if(!st.nav){const ang=Math.atan2(my-H/2,mx-W/2),ex=Math.max(14*s,Math.min(W-14*s,W/2+Math.cos(ang)*W)),ey=Math.max(28*s,Math.min(H-14*s,H/2+Math.sin(ang)*H));cx.save();cx.translate(ex,ey);cx.rotate(ang);cx.fillStyle="#FF8A5B";cx.strokeStyle="#2A0E00";cx.beginPath();cx.moveTo(10*s,0);cx.lineTo(-5*s,-7*s);cx.lineTo(-5*s,7*s);cx.closePath();cx.fill();cx.stroke();cx.restore()}};
window.HZgoal112=()=>{const g=goal112();return g&&{k:g.k,b:g.b.id}};window.HZfind112=()=>fpos112();
