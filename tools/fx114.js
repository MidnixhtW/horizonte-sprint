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
/* 2 */
rep('function trustRandom(n,k,why){shuffle(FAM.map(f=>f[0])).slice(0,k).forEach(id=>trust(id,n,why))}',
    'function trustRandom(n,k,why){const ids=FAM.map(f=>f[0]);st.tr114=st.tr114||0;for(let j=0;j<k;j++)trust(ids[(st.tr114++)%ids.length],n,why)}');
/* 3: expose the weave stage so the card can name words that went plain */
rep('function cog108(k){','window.HZform108=k=>form108(k);function cog108(k){');
const JS=`<script id="fx114">
(function(){
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]));
const W=()=>{try{return (st.e108&&st.e108.w)||{}}catch(e){return {}}};
const plain=()=>{const out=new Set();try{for(const k of Object.keys(W()))if(window.HZform108&&HZform108(k)===3)out.add(k)}catch(e){}return out};
let base=null,lastK,shown=0;
const busy=()=>{try{if(typeof mode!=="undefined"&&mode!=="world")return true}catch(e){}
  return !!document.querySelector(".overlay,#stop114,.e108")};
function card(doneName){shown=Date.now();const now=plain(),fresh=[...now].filter(k=>!base.has(k)).slice(0,6);base=now;
  const g=window.HZgoal113&&HZgoal113();
  const words=fresh.length?"<p>Ya lees sin ayuda · You now read these without help:<br><b lang=\\"es\\">"+fresh.map(esc).join(" · ")+"</b></p>"
    :now.size>=3?"<p>Ya lees <b>"+now.size+"</b> palabras sin ayuda · words you read without help</p>":"";
  const next=g?"<p>🧭 Próxima meta · next goal: <b>"+esc(g.n)+"</b></p>":"<p>🧭 Terminaste todas las metas del mapa · every map goal is done</p>";
  const d=document.createElement("div");d.id="stop114";d.setAttribute("role","dialog");d.setAttribute("aria-label","Buen lugar para parar");
  d.innerHTML="<div class=\\"in114\\"><h3>✨ Buen lugar para parar</h3><div class=\\"hz-gl\\">A good place to stop</div>"+(doneName?"<p>Terminaste: <b>"+esc(doneName)+"</b></p>":"")+words+next+
    "<div class=\\"row114\\"><button class=\\"btn\\" data-k=\\"go\\">Seguir jugando<span class=\\"hz-gl\\">Keep playing</span></button><button class=\\"btn ghost\\" data-k=\\"stop\\">Guardar y parar<span class=\\"hz-gl\\">Save and stop</span></button></div></div>";
  document.body.appendChild(d);
  d.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.k==="stop"){try{save()}catch(_){}d.querySelector(".in114").innerHTML="<h3>Guardado ✓</h3><div class=\\"hz-gl\\">Saved. Everything is kept.</div><p>¡Hasta pronto! Tu próxima meta te espera en el mapa.</p><div class=\\"row114\\"><button class=\\"btn\\" data-k=\\"go\\">Cerrar<span class=\\"hz-gl\\">Close</span></button></div>";d.querySelector("button").focus();return}
    d.remove()});
  d.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();d.remove()}});
  setTimeout(()=>{try{d.querySelector("button").focus()}catch(_){}},50)}
window.HZstop114=card;
setInterval(()=>{try{const g=window.HZgoal112&&HZgoal112(),k=g?g.k:null;
  if(lastK===undefined){lastK=k;base=plain();return}
  if(k!==lastK&&lastK&&st.e108&&st.e108.done&&st.e108.done[lastK]){if(busy())return;
    const prev=lastK;lastK=k;if(Date.now()-shown>60000)card(NAME114[prev]||"")}
  else if(k!==lastK)lastK=k}catch(e){}},1500);
const NAME114={kiosco:"El kiosco de la playa",bazurto:"El mercado de Bazurto",bovedas:"Las Bóvedas",plaza:"La plaza de Santo Domingo",lancha:"La lancha"};
document.head.insertAdjacentHTML("beforeend","<style id=\\"fx114css\\">#stop114{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(10,6,2,.55)}#stop114 .in114{max-width:460px;width:calc(100% - 32px);background:var(--panel,#2b1d12);color:var(--ink,#f6ead2);border:2px solid var(--gold,#e8b04a);border-radius:12px;padding:18px 20px;box-shadow:0 8px 30px rgba(0,0,0,.5)}#stop114 h3{margin:0}#stop114 p{margin:.7em 0;line-height:1.5}#stop114 .row114{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}#stop114 .btn{display:flex;flex-direction:column;align-items:flex-start}#stop114 .hz-gl{opacity:.75;font-size:.85em}</style>");
window.HZ114ok=true;
})();
</script>`;
const i=s.lastIndexOf('</body>');if(i<0)throw new Error('no body');s=s.slice(0,i)+JS+'\n'+s.slice(i);
s=s.replace('</head>','<meta name="fx114" content="applied">\n</head>');
fs.writeFileSync(f,s);console.log('fx114 ok');
