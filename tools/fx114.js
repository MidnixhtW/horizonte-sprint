/* fx114 (2026-12-09, from the game-eras-craft fun-and-depth checklist):
   1. Hoy days never reset: a missed day keeps your count and says welcome back (no loss-framed streak, no comodín needed).
   2. trustRandom is a fixed rotation through the family (no shuffle).
   3. A stopping point: when a map goal is finished, a card shows the words you now read without help and the next goal,
      with "keep playing" first and "save and stop" second. No pressure either way. */
const fs=require('fs');const f='cur/emp.html';let s=fs.readFileSync(f,'utf8');
if(s.includes('name="fx114"'))throw new Error('fx114 already applied');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!==1)throw new Error('count '+n+' for '+a.slice(0,60));s=s.replace(a,b)};
const all=(a,b)=>{const n=s.split(a).length-1;if(n<1)throw new Error('missing '+a.slice(0,60));s=s.split(a).join(b)};
/* 1 */
rep('if(gap===1&&!H.fz[wk]){H.fz[wk]=1;H.last=addDays(td,-1);setTimeout(()=>toast("Comodín usado: your streak survived yesterday. One per week."),1500)}else H.streak=0}',
    'setTimeout(()=>toast("¡Qué bueno verte! Tus "+H.streak+" días de plan siguen aquí · Welcome back, your days are kept"),1500)}');
rep('"🎉 ¡Plan de hoy completo! Racha: "+H.streak+" día"+(H.streak===1?"":"s")+". +40 XP"','"🎉 ¡Plan de hoy completo! Días de plan: "+H.streak+" · +40 XP"');
rep('🔥 Racha ${H.streak||0} · comodín ${fz}/1','📅 ${H.streak||0} días de plan · days');
rep('hot.textContent="🔥 "+s+','hot.textContent="📅 "+s+');
all('A 7-day Hoy streak','7 days of Hoy plans');all('A 30-day Hoy streak','30 days of Hoy plans');
/* 2 (s118: only with HZ_NOCHANCE=1; the user asked for chance rewards back) */
if(process.env.HZ_NOCHANCE==="1")rep('function trustRandom(n,k,why){shuffle(FAM.map(f=>f[0])).slice(0,k).forEach(id=>trust(id,n,why))}',
    'function trustRandom(n,k,why){const ids=FAM.map(f=>f[0]);st.tr114=st.tr114||0;for(let j=0;j<k;j++)trust(ids[(st.tr114++)%ids.length],n,why)}');
/* 3: expose the weave stage so the card can name words that went plain */
rep('function cog108(k){','window.HZform108=k=>form108(k);function cog108(k){');
const JS=`<script id="fx114">
(function(){
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]));
const W=()=>{try{return (st.e108&&st.e108.w)||{}}catch(e){return {}}};
const plain=()=>{const out=new Set();try{for(const k of Object.keys(W()))if(window.HZform108&&HZform108(k)===3)out.add(k)}catch(e){}return out};
let base=null,lastK,shown=0;
/* s115: wait for Emily's dialogue box too */
const vis=el=>!!(el&&el.offsetHeight>0&&getComputedStyle(el).display!=="none"&&getComputedStyle(el).visibility!=="hidden");
const busy=()=>{try{if(typeof mode!=="undefined"&&mode!=="world")return true}catch(e){}
  return !!document.querySelector(".overlay,#stop114,.e108")||vis(document.getElementById("dlg"))};
/* s115 debrief: encounter picks since the last card (fed by pick108 through HZlast115) */
let rec=[];window.HZlast115=(key,i,b,c)=>{try{if(!b||!c||b.ch.every(x=>x.ok))return;rec.push({npc:b.say||"",ok:!!c.ok,re:(c.re&&c.re.say)||""});if(rec.length>40)rec.shift()}catch(e){}};
function card(doneName){shown=Date.now();const now=plain(),fresh=[...now].filter(k=>!base.has(k)).slice(0,6);base=now;
  const g=window.HZgoal113&&HZgoal113();
  const good=rec.filter(x=>x.ok&&x.npc).slice(-1)[0],miss=rec.filter(x=>!x.ok&&(x.re||x.npc)).slice(-1)[0];rec=[];
  const hear=miss?(miss.re||miss.npc):"";
  const aar=(good?"<p>👂 Entendiste<span class=\\"hz-gl\\">You understood</span><b lang=\\"es\\">«"+esc(good.npc)+"»</b></p>":"")+
    (hear?"<p>🔁 Para oír otra vez<span class=\\"hz-gl\\">Hear this one again</span><b lang=\\"es\\">«"+esc(hear)+"»</b> <button class=\\"btn sm\\" data-k=\\"hear\\" data-t=\\""+esc(hear)+"\\" aria-label=\\"Oír · listen\\">🔊</button></p>":"");
  const words=fresh.length?"<p>Ya lees sin ayuda · You now read these without help:<br><b lang=\\"es\\">"+fresh.map(esc).join(" · ")+"</b></p>"
    :now.size>=3?"<p>Ya lees <b>"+now.size+"</b> palabras sin ayuda · words you read without help</p>":"";
  const next=g?"<p>🧭 Próxima meta · next goal: <b>"+esc(g.n)+"</b></p>":"<p>🧭 Terminaste todas las metas del mapa · every map goal is done<span class=\\"hz-gl\\">Come back on another day: people remember you, and each place has a 🎙 say-it-from-memory round.</span><b>Vuelve otro día: la gente se acuerda de ti.</b></p>";
  const d=document.createElement("div");d.id="stop114";d.setAttribute("role","dialog");d.setAttribute("aria-label","Buen lugar para parar");
  d.innerHTML="<div class=\\"in114\\"><h3>✨ Buen lugar para parar</h3><div class=\\"hz-gl\\">A good place to stop</div>"+(doneName?"<p>Terminaste: <b>"+esc(doneName)+"</b></p>":"")+aar+words+next+
    "<div class=\\"row114\\"><button class=\\"btn\\" data-k=\\"go\\">Seguir jugando<span class=\\"hz-gl\\" data-l96=\\"1\\" data-src=\\"Seguir jugando\\">Keep playing</span></button><button class=\\"btn ghost\\" data-k=\\"stop\\">Guardar y parar<span class=\\"hz-gl\\" data-l96=\\"1\\" data-src=\\"Guardar y parar\\">Save and stop</span></button></div></div>";
  document.body.appendChild(d);
  d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.k==="hear"){try{window.HZplayLine&&HZplayLine(b.dataset.t)}catch(_){}return}
    if(b.dataset.k==="stop"){try{save()}catch(_){}d.querySelector(".in114").innerHTML="<h3>Guardado ✓</h3><div class=\\"hz-gl\\">Saved. Everything is kept.</div><p>¡Hasta pronto! Tu próxima meta te espera en el mapa.</p><div class=\\"row114\\"><button class=\\"btn\\" data-k=\\"go\\">Cerrar<span class=\\"hz-gl\\" data-l96=\\"1\\" data-src=\\"Cerrar\\">Close</span></button></div>";d.querySelector("button").focus();return}
    d.remove()});
  d.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();d.remove()}});
  setTimeout(()=>{try{d.querySelector("button").focus()}catch(_){}},50)}
window.HZstop114=card;
/* s117: name every map place finished since the last card (Bóvedas chains straight into the plaza), and check as soon as you are back on the map
   so the card opens before you start walking instead of catching a step */
const doneSet=()=>{try{return new Set(Object.keys(NAME114).filter(k=>st.e108&&st.e108.done&&st.e108.done[k]))}catch(e){return new Set()}};
let seen117=null;
function chk(){try{const g=window.HZgoal112&&HZgoal112(),k=g?g.k:null;
  if(lastK===undefined){lastK=k;base=plain();seen117=doneSet();return}
  if(k!==lastK&&lastK&&st.e108&&st.e108.done&&st.e108.done[lastK]){if(busy())return;
    const now=doneSet(),nw=Object.keys(NAME114).filter(x=>now.has(x)&&!(seen117||new Set()).has(x));seen117=now;lastK=k;
    if(Date.now()-shown>60000)card(nw.map(x=>NAME114[x]).join(" · ")||"")}
  else if(k!==lastK){lastK=k;seen117=doneSet()}}catch(e){}}
setInterval(chk,1500);
try{const tw117=toWorld;toWorld=function(){const r=tw117.apply(this,arguments);setTimeout(chk,120);return r}}catch(e){}
const NAME114={kiosco:"El kiosco de la playa",bazurto:"El mercado de Bazurto",bovedas:"Las Bóvedas",plaza:"La plaza de Santo Domingo",lancha:"La lancha"};
document.head.insertAdjacentHTML("beforeend","<style id=\\"fx114css\\">#stop114{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(10,6,2,.55)}#stop114 .in114{max-width:480px;width:calc(100% - 32px);background:#2a1d14;color:#f3e6cc;border:3px solid #5a3d28;outline:1px solid rgba(233,178,60,.55);outline-offset:-6px;border-radius:var(--r-sm,4px);padding:20px 22px;box-shadow:0 10px 30px rgba(0,0,0,.55);font-family:inherit}#stop114 h3{margin:0;font-size:20px}#stop114 p{margin:.75em 0;line-height:1.5}#stop114 p b{display:block}#stop114 .row114{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}#stop114 .row114 .btn{flex:1;display:flex;flex-direction:column;align-items:flex-start;text-transform:none}#stop114 .hz-gl{display:block!important;opacity:.75;font-size:.82em;font-weight:400;text-transform:none}#stop114 p .btn.sm{display:inline-flex;margin-top:4px}</style>");
window.HZ114ok=true;
})();
</script>`;
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx114" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx114 ok');
