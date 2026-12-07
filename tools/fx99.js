/* fx99: open-world feel pass (2026-12-07). Section 67 already has the spring camera, input buffer, hit-stop, shake,
   sparks and layered hit sound, so this adds what the map still lacked:
   1 Area reveal: crossing into a district shows its name as a title card (Souls style), with a short Spanish line
     and an English sub-line. First visit adds "Nuevo lugar". Fades by itself, never blocks input.
   2 District color: a faint tint per district over the map, easing in as you cross.
   3 Walk-by callouts: street characters and stop drivers call out when you pass within two tiles. The bubble never
     stops you; tap it (or face them and press A) to talk. One callout per character every two minutes.
   Runs inside the shared runtime scope, after fx98 (injected just before the runtime script closes). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx99-applied')) throw new Error('fx99 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx99: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

const CORE = `
/* ---------- 99. open-world feel: area reveal, district color, walk-by callouts ---------- */
const AREA99={
 "EL BARRIO":["Donde empezó todo","Where it all began","rgba(0,0,0,0)"],
 "CIUDAD AMURALLADA":["Murallas, plazas y balcones con flores","Walls, plazas and balconies full of flowers","rgba(255,204,112,.07)"],
 "GETSEMANÍ":["Murales, música y la plaza de la Trinidad","Murals, music and Plaza de la Trinidad","rgba(236,72,153,.06)"],
 "BOCAGRANDE":["Arena, brisa y arepas de huevo","Sand, sea breeze and egg arepas","rgba(56,189,248,.07)"],
 "LA POPA":["Toda la ciudad a tus pies","The whole city at your feet","rgba(167,139,250,.06)"],
 "SAN FELIPE":["El castillo que frenó a los piratas","The castle that held off the pirates","rgba(251,146,60,.06)"],
 "MANGA":["Árboles grandes y la casa de la familia","Big trees and the family's house","rgba(52,211,153,.05)"],
 "BAZURTO":["El mercado: precios, gritos y regateo","The market: prices, shouting and haggling","rgba(74,222,128,.06)"],
 "CARTAGENA":["","","rgba(0,0,0,0)"]};
const dist99=(x,y)=>x>=61&&x<=92&&y<=30?"CIUDAD AMURALLADA":y>=50?"BOCAGRANDE":x>=97&&y<=16?"LA POPA":x>=97&&y>=36?"SAN FELIPE":x>=60&&y>=36?"GETSEMANÍ":x<42&&y>=36?"MANGA":x>=42&&x<60&&y>=36?"BAZURTO":(x>=56||y>=32)?"CARTAGENA":"EL BARRIO";
const RM99=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
let cur99=null,card99=null;
function reveal99(d){const A=AREA99[d];if(!A||!A[0])return;const stg=document.getElementById("stage");if(!stg)return;
  st.dv99=st.dv99||{};const first=!st.dv99[d];st.dv99[d]=1;
  if(card99){card99.remove();card99=null}const c=document.createElement("div");c.className="area99 hz-nogl"+(RM99()?" still":"");c.setAttribute("role","status");
  c.innerHTML=(first?'<div class="a99new">Nuevo lugar · New area</div>':"")+'<div class="a99n">'+esc(d)+'</div><div class="a99l"></div><div class="a99s">'+esc(A[0])+'</div><div class="a99e">'+esc(A[1])+'</div>';
  stg.appendChild(c);card99=c;setTimeout(()=>c.classList.add("out"),first?2600:1900);setTimeout(()=>{c.remove();if(card99===c)card99=null},first?3400:2700)}
function tint99(d){const stg=document.getElementById("stage");if(!stg)return;let o=document.getElementById("tint99");if(!o){o=document.createElement("div");o.id="tint99";stg.insertBefore(o,stg.querySelector("#loc"))}o.style.backgroundColor=(AREA99[d]||AREA99.CARTAGENA)[2]}
function area99(){try{if(typeof mode==="undefined"||mode!=="world")return;const d=dist99(P.x,P.y);tint99(d);if(d===cur99)return;const was=cur99;cur99=d;
  if(was===null)return;if(d==="CARTAGENA")return;if(typeof st97==="function"&&st97()<1)return;reveal99(d)}catch(e){console.warn(e)}}
{const _ul99=updLoc;updLoc=function(){const r=_ul99.apply(this,arguments);area99();return r}}
/* walk-by callouts */
const CD99={};let bub99=null;
function callout99(){try{if(typeof mode==="undefined"||mode!=="world"||dlgOpen||view&&!view.hidden)return;if(typeof st97==="function"&&st97()<1)return;if(bub99)return;
  const now=Date.now();const n=NPCS.find(n=>/^(ct_|st98_)/.test(n.id||"")&&Math.abs(n.x-P.x)+Math.abs(n.y-P.y)<=2&&(typeof npcHere!=="function"||npcHere(n))&&!(CD99[n.id]>now)&&n.lines&&n.lines[0]);if(!n)return;
  CD99[n.id]=now+120000;const stg=document.getElementById("stage");if(!stg)return;const line=String(n.lines[0]);
  const b=document.createElement("button");b.className="call99 hz-nogl";b.type="button";b.innerHTML='💬 <b>'+esc(String(n.n).split(" · ")[0])+':</b> «'+esc(line)+'» <span class="c99a">A · Hablar</span>';
  b.onclick=e=>{e.stopPropagation();hide99();try{talkTo(n)}catch(err){}};stg.appendChild(b);bub99=b;try{playLine(line)}catch(e){}
  setTimeout(()=>{if(bub99===b)hide99()},4200)}catch(e){console.warn(e)}}
function hide99(){if(bub99){const b=bub99;bub99=null;b.classList.add("out");setTimeout(()=>b.remove(),260)}}
setInterval(callout99,600);
document.head.insertAdjacentHTML("beforeend",'<style>#stage{position:relative}#tint99{position:absolute;inset:0;pointer-events:none;z-index:0;transition:background-color 1.2s ease}'
 +'.area99{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;z-index:6;color:#F4E3B5;text-shadow:0 2px 0 #000,0 0 18px rgba(0,0,0,.85);animation:a99in .7s ease-out both;transition:opacity .8s ease,transform .8s ease;min-width:60%}'
 +'.area99.out{opacity:0;transform:translate(-50%,-58%)}.area99.still{animation:none}.area99.still.out{transform:translate(-50%,-50%)}'
 +'.a99n{font-family:"Press Start 2P",monospace;font-size:clamp(16px,3.2vw,30px);letter-spacing:3px}.a99l{height:2px;margin:10px auto 8px;width:70%;background:linear-gradient(90deg,transparent,#F4C542,transparent)}'
 +'.a99s{font-size:15px;font-weight:600}.a99e{font-size:12px;opacity:.75;margin-top:2px}.a99new{font-size:11px;letter-spacing:2px;color:#FFC93C;margin-bottom:6px;text-transform:uppercase}'
 +'@keyframes a99in{from{opacity:0;transform:translate(-50%,-42%);letter-spacing:10px}to{opacity:1;transform:translate(-50%,-50%)}}'
 +'.call99{position:absolute;left:50%;top:44px;transform:translateX(-50%);z-index:7;max-width:86%;background:rgba(11,16,32,.92);color:#fff;border:1px solid #F4C542;border-radius:10px;padding:7px 12px;font-size:13px;text-align:left;cursor:pointer;animation:c99in .25s ease-out both;transition:opacity .25s}'
 +'.call99.out{opacity:0}.c99a{color:#FFC93C;font-size:11px;margin-left:6px;white-space:nowrap}@keyframes c99in{from{opacity:0;transform:translate(-50%,-6px)}to{opacity:1;transform:translate(-50%,0)}}'
 +'@media (prefers-reduced-motion: reduce){.call99{animation:none}}</style>');
window.HZarea99=d=>reveal99(d||dist99(P.x,P.y));window.HZcall99=()=>{for(const k in CD99)delete CD99[k];callout99()};
window.HZ99ok=true;
`;
rep('window.HZ98ok=true;\n\n})();\n</script>', 'window.HZ98ok=true;\n' + CORE + '\n})();\n</script>');
rep('</head>', '<meta name="fx99-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx99 ok');
