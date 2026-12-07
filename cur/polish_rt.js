/* ---------- 42. Review fixes, round 2 (game-design review, 2026-11-30) ----------
   1 Battle screen fills the Deck's 1280x800 display: taller scene, taller answer buttons, bigger type.
   2 The first minute is a playable greeting with Emily (see 42b below).
   3 Fewer meters on screen and Cartagena-world names for the Air Force study-tool leftovers (42c).
   4 A scene comes after each chapter's lessons on the route, and tile building starts at A1 (42d). */
document.head.insertAdjacentHTML("beforeend",`<style>
@media (min-width:1000px) and (min-height:680px){
 body.deckwide .stack.bt>.acc-tools{break-before:column}
 body.deckwide .bt .arena{height:calc(100vh - 250px)!important;min-height:318px}
 body.deckwide .bt #qtxt{font-size:23px!important;line-height:1.3;padding-top:14px;padding-bottom:14px}
 body.deckwide .bt .opt.orbopt{min-height:calc((100vh - 360px) / 4)!important}
 body.deckwide .bt .opt.orbopt>span:last-child{font-size:21px!important}
 body.deckwide .bt .cmds .btn{min-height:52px;font-size:14px}
 body.deckwide .bt .cmds .btn .hz-gl{font-size:12px!important}
 body.deckwide .bt .expl{font-size:15px}
 body.deckwide .stack.bt:has(.expl) .opt.orbopt{min-height:56px!important}
 body.deckwide .stack.bt:has(.expl) .opt.orbopt>span:last-child{font-size:18px!important}
 body.deckwide .stack.bt:has(.expl) #qtxt{font-size:19px!important;padding-top:8px;padding-bottom:8px}
}
.hzi-line{font-size:24px;font-weight:700;line-height:1.35}
body #view .btn.hzi-opt,body.hd #view .btn.hzi-opt{text-align:left!important;justify-content:flex-start!important;font-size:20px!important;min-height:60px;text-transform:none!important;letter-spacing:0!important;font-family:inherit!important}
body #view .btn.hzi-opt .small{text-transform:none!important;font-size:14px!important}
.hzi-line+.hz-gl,.win .hz-gl.small{font-size:15px!important}
.hzi-keys{display:flex;gap:16px;flex-wrap:wrap;opacity:.85}
</style>`);
/* 42b. The opening: Emily greets you, you answer, she reacts. Spanish first, English underneath, your choice matters. */
window.HZintro=function(){const days=dayDiff(today(),TEST);
  const E={hi:"¡Hola, mi amor! ¿Cómo estás?",good:"¡Muy bien! Ya suenas como un costeño.",ok:"¡Qué bueno! Y pregúntame a mí también: ¿y tú?",retry:"Te pregunté cómo estás. Dime: bien, ¿y tú?",fly:"Ya casi volamos a Cartagena. ¿Estás listo?",yes:"¡Así me gusta!",calm:"Tranquilo, mi familia te va a querer. Vamos a practicar juntos.",go:"Mi familia habla español. ¿Empezamos?"};
  const EN={hi:"Hi, love! How are you?",good:"Great! You already sound like a costeño.",ok:"Good! And ask me too: «¿y tú?»",retry:"I asked how you are. Say: «bien, ¿y tú?»",fly:"We fly to Cartagena soon"+(days>0?" ("+days+" days)":"")+". Ready?",yes:"That's what I like to hear!",calm:"Relax, my family is going to love you. We'll practice together.",go:"My family speaks Spanish. Shall we start?"};
  const say=k=>{try{playLine(E[k])}catch(e){}};let tries=0;
  const screen=(lines,opts)=>openScreen(()=>{view.innerHTML=`<div class="stack" style="max-width:860px;margin:0 auto;gap:14px">
     <div class="row" style="gap:10px;align-items:center"><span style="font-size:34px">👩🏻</span><b style="font-size:18px">Emily</b></div>
     ${lines.map(k=>`<div class="win stack" style="gap:6px"><div class="hzi-line">${esc(E[k])}</div><div class="small muted hz-gl">${esc(EN[k])}</div></div>`).join("")}
     <div class="stack" style="gap:8px">${opts.map((o,i)=>`<button class="btn wide hzi-opt" data-hzi="${i}"><span class="chip" style="margin-right:10px">${"ABC"[i]}</span>${esc(o[0])}<span class="small muted" style="margin-left:10px">${esc(o[1]||"")}</span></button>`).join("")}</div>
     <div class="small muted hzi-keys"><span>✚ caminar · walk</span><span>A hablar · talk</span><span>X siguiente paso · next step</span><span>☰ menú</span></div></div>`;
    view.querySelectorAll("[data-hzi]").forEach(b=>b.onclick=()=>opts[+b.dataset.hzi][2]());try{view.querySelector("[data-hzi]").focus()}catch(e){}
    say(lines[lines.length-1])});
  const s1=()=>screen(["hi"],[["¡Bien! ¿Y tú?","I'm good! And you?",()=>{gainXP&&gainXP(10);s2("good")}],["Bien, gracias.","Good, thanks.",()=>s2("ok")],["Hola, Emily.","Hi, Emily.",()=>{if(tries++<1)screen(["retry"],[["¡Bien! ¿Y tú?","I'm good! And you?",()=>s2("good")],["Bien, gracias.","Good, thanks.",()=>s2("ok")]]);else s2("ok")}]]);
  const s2=r=>screen([r,"fly"],[["¡Claro que sí!","Of course!",()=>s3("yes")],["Un poquito nervioso.","A little nervous.",()=>s3("calm")]]);
  const s3=r=>screen([r,"go"],[["¡De una! · Let's go!","",()=>{toWorld();setTimeout(()=>{try{window.HZnext&&HZnext()}catch(e){}},500)}]]);
  s1()};
if(window.HZintroPending){window.HZintroPending=false;setTimeout(()=>HZintro(),300)}
/* 42c. Fewer meters up front: rank, level, HP, pesos, the score and streak counters fold behind one button. */
const _rmR42=renderMenu;renderMenu=function(){const r=_rmR42.apply(this,arguments);try{if(!document.getElementById("statsTog")){
  const sec=document.getElementById("hzsec0");const hb=document.getElementById("hoyBox");if(sec&&hb){
   const moving=[];if(hb.children[0]&&/Puntaje/.test(hb.children[0].textContent)){moving.push(hb.children[0]);if(hb.children[1]&&/SIELE/.test(hb.children[1].textContent))moving.push(hb.children[1])}
   [...sec.querySelectorAll(":scope > .win")].forEach(w=>{const t=w.textContent;if(/HP \d+\/\d+|Hot streak|HOT STREAK/i.test(t)&&!/Vuelo a Cartagena/.test(t))moving.push(w)});
   const wk=document.getElementById("weekBtn");if(wk)moving.push(wk);
   const head=sec.firstElementChild;const tog=document.createElement("button");tog.className="btn wide";tog.id="statsTog";tog.textContent="📊 Estadísticas · rank, level, HP, pesos, score";
   const box=document.createElement("div");box.id="statsBox";box.className="stack";box.hidden=!st.ui||!st.ui.stats;moving.forEach(m=>box.appendChild(m));
   head.insertAdjacentElement("afterend",tog);tog.insertAdjacentElement("afterend",box);
   tog.onclick=()=>{box.hidden=!box.hidden;st.ui=st.ui||{};st.ui.stats=!box.hidden;save()}}}}catch(e){console.warn(e)}return r};
/* 42d. Each chapter's building scene sits on the route in the middle of the chapter's lessons, before the boss: Spanish used for something real, and a change of pace. */
ICON.scene="🎭";
const _rnR42=routeNodes;routeNodes=function(){const out=_rnR42();try{const used=new Set();
  for(let i=0;i<out.length;i++){const n=out[i];if(n.k!=="boss")continue;const ch=+String(n.id).slice(1);
    const b=BUILD.find(b=>(b.chs||[]).includes(ch)&&SCN["b_"+b.id]&&!used.has(b.id));if(!b)continue;used.add(b.id);const key="b_"+b.id;
    let j=i;while(j>0&&out[j-1].k==="lesson")j--;const pos=(i-j)>=2?j+Math.ceil((i-j)/2):i;
    out.splice(pos,0,{k:"scene",id:key,lv:n.lv,t:SCN[key].title,sub:"Escena · a real conversation in "+b.n,done:()=>!!(st.prog&&st.prog.taught&&st.prog.taught[key]),go:()=>startScene(key)});i++}}catch(e){console.warn(e)}return out};
RN=null;
