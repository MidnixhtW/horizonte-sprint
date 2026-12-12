/* s122 Método Parche: ✏️ Boceto (id "sketch", prefix "bc:")
   Draw-to-remember for stubborn words. Drawing a word beats writing it for recall (Wammes, Meade & Fernandes 2016),
   and an English sound-alike keyword plus a vivid scene (keyword mnemonic) gives the word a hook.
   Flow: hook card (word, picture, keyword scene, voiced line) -> optional doodle (touch or controller pen) -> a short
   check of the session's words (kind "recent"); on a later day the doodle comes back for a cold check.
   No timers, no typing, no penalty for a miss. */
(function(){
"use strict";
/* s130 Deck pad layer: the same block sits in every Método Parche module and the first one loaded installs it.
   With a controller (body[data-input=pad]) glyph chips (.p130g) and pad hints (.p130pd) show, keyboard letters (.k) and
   keyboard hints (.p130kb) hide, and X / Y / LB / RB press the visible [data-padx] / [data-pady] / [data-padlb] / [data-padrb]
   control of the open module screen (via the shared pad router hook HZsc77). A and B stay the router's: press / back.
   A visible [data-nopadx] leaves X to the router (La Campaña: X = «🧭 Vamos (X)» through HZx). */
(function(){try{if(window.HZp130pad)return;window.HZp130pad=1;
 const R="#bc-root,#cpRoot,#sr122,#dt-root,#dj122,#gn123,#hk-root,.su123,#pcRoot";
 try{const s=document.createElement("style");s.id="p130css";
  s.textContent=`.p130g,.p130pd{display:none}body[data-input=pad] .p130g{display:inline-flex;margin-left:.4em}body[data-input=pad] .p130pd{display:inline}body[data-input=pad] .p130kb{display:none}
body[data-input=pad] :is(${R}) .k:not(.p130keep){display:none}
body[data-input=pad] :is(${R}) .btn.sm{min-width:44px;min-height:44px}`;document.head.appendChild(s)}catch(_){}
 const prev=window.HZsc77,MAP=[[2,"padx"],[3,"pady"],[4,"padlb"],[5,"padrb"]];
 window.HZsc77=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;
  try{const v=document.getElementById("view");if(!v||v.hidden||!v.querySelector(R))return false;
   const sh=e=>e&&!e.disabled&&e.getClientRects().length;
   for(const [i,k] of MAP){if(!down(i))continue;if(k==="padx"&&sh(v.querySelector("[data-nopadx]")))continue;const b=[...v.querySelectorAll("[data-"+k+"]")].find(sh);if(b){b.click();return true}}}catch(_){}
  return false}}catch(_){}})();
const NORM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[¿?¡!.,;:«»"()]/g," ").replace(/\s+/g," ").trim();
const TD=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const E=t=>{try{return esc(t)}catch(_){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c])}};

/* ---------- hook dataset: [word, emoji, English, keyword sound-alike, one-line scene, Costeño?, extra match forms] ---------- */
const HOOKS=[
 ["tinto","☕","black coffee","TINT-oh","a tiny black-TINTED coffee cup steaming on a street cart",1],
 ["arepa","🫓","corn cake","a RAP-a","a RAPPER flipping a hot corn cake on the grill, mic in the other hand",0],
 ["regalar","🎁","to give; «¿me regala…?» = can I have…?","RAY gal-AR","RAY hands a GAL a gift with a bow on it",1,["regala","regalame","regalo","regalos","regalan"]],
 ["plata","💵","money (cash)","PLAT-a","cash stacked high on a silver PLATTER",0],
 ["luca","🪙","a thousand pesos","LUKE-a","LUKE Skywalker paying for a coffee with a thousand-peso coin",1,["lucas"]],
 ["ahorita","⏳","in a bit (could be hours)","a HORSE eater","a slow HORSE EATER chewing forever: you'll get it… in a bit",1],
 ["pelao","🧒","kid, young person","pay-LOUD","a kid PEELING a mango and laughing LOUD",1,["pelaos","pelado","pelada"]],
 ["vaina","📦","thing, stuff","VINE-a","a VINE wrapped around some random thing nobody can name",1,["vainas"]],
 ["calor","🥵","heat","car-LORE","a CAR's paint melting in the heat, old LORE says it happens at noon",0],
 ["cuadra","🏘️","city block","QUAD-ra","a QUAD bike circling the block three times",0,["cuadras"]],
 ["izquierda","⬅️","left","is-KEY-AIR-da","the KEY is in the AIR, floating off to your left",0],
 ["derecho","⬆️","straight ahead","day-RAY-cho","a RAY of sun shooting straight ahead down the street",0],
 ["mochila","🎒","woven bag","more-CHEESE-la","MORE CHEESE spilling out of a colourful woven Wayuu bag",0,["mochilas"]],
 ["lancha","🚤","motorboat","LAUNCH-a","LAUNCH the little motorboat off the beach, splash!",0,["lanchas"]],
 ["muelle","⚓","pier, dock","MULE-yeh","a MULE walking way out on the pier to catch the boat",0,["muelles"]],
 ["mesero","🍽️","waiter","MESS-zero","a waiter wiping up the MESS until there's ZERO left",0,["mesera","meseros"]],
 ["almuerzo","🍛","lunch","all-MORE-so","ALL MORE SO hungry at noon: lunch is the big meal",0,["almuerzos"]],
 ["bendición","🙏","blessing","BEN'S decision","BEN'S DECISION: greet grandma by asking for her blessing",1,["bendicion"]],
 ["bacano","😎","cool, great","ba-CAN-o","a soda CAN wearing sunglasses: so cool",1,["bacana"]],
 ["mi llave","🔑","buddy, mate","me YAH-veh","your buddy is the KEY to the whole party",1,["llave"]],
 ["mamar gallo","🐓","to tease, joke around","ma-MAR GUY-yo","a rooster at the beach cracking jokes at every GUY",1,["mamando gallo","mamador de gallo"]],
 ["ajá","😏","so? / yeah (Costeño filler)","AHA!","someone in Cartagena starting every sentence with AHA!",1,["aja"]],
 ["eche","😮","wow! / hey! (Costeño)","ETCH-eh","an ETCH-a-sketch that shouts WOW when you shake it",1,[]],
 ["pescado","🐟","fish (to eat)","pes-CAR-do","a fish escaping in a little CAR to dodge the frying pan",0,["pescados"]],
 ["jugo","🧃","juice","WHO-go","WHO GOES for juice? everyone, it's 35 degrees",0,["jugos"]],
 ["agua","💧","water","AH-gwa","AH, GWA-ter: you gulp it so fast you can't finish the word",0],
 ["playa","🏖️","beach","PLY-a","you PLAY in the sand at the beach all day",0,["playas"]],
 ["vueltas","🪙","change (money back): «las vueltas»","VWELL-tas","WEALTH coming back to your hand as coins",0,["vuelta"]],
 ["caro","💸","expensive","CAR-o","a CAR with a price tag so big it's too expensive",0,["cara","caros"]],
 ["abuela","👵","grandma","a BWAY-la","a BOW on grandma's hat as she waves from the terrace",0,["abuelas","abuelita"]],
 ["champeta","💃","Cartagena dance music","CHAMP-et-a","a CHAMPION PET dancing champeta at a street party",1],
 ["brisa","🌬️","breeze","BREEZE-a","the December BREEZE finally cooling Bocagrande",1],
 ["ají","🌶️","hot sauce","a-HEE","a-HEE-HEE: the hot sauce makes you laugh and cry",0,["aji"]],
 ["silla","🪑","chair","SEE-ya","SEE YA, I'm sitting in this plastic chair now",0,["sillas"]],
 ["calle","🛣️","street","KAI-yeh","a KAYAK paddling down a flooded street after the rain",0,["calles"]],
 ["mangos","🥭","mangos","MAN-goes","a MAN GOES by with a cart full of mangos",0,["mango"]],
 ["patacón","🍌","fried plantain disc","pat-a-CONE","PAT A CONE flat: smash the plantain and fry it",1,["patacones","patacon"]],
 ["mijo","🫶","my son, dear (mi hijo)","ME-ho","grandma calling everyone ME-HO, even the mailman",1,["mija"]],
 ["bonita","🌺","pretty","bo-NEAT-a","a BOW, NEAT-ly tied: how pretty",0,["bonito","bonitas","bonitos"]],
 ["familia","👪","family","fa-MEAL-ia","the whole family at one long MEAL",0],
 ["casa","🏠","home, house","CASA","a CASTLE that's actually just your cozy home",0],
 ["fría","🧊","cold","FREE-a","FREE ice for everyone: cold drinks on the house",0,["frio","fria","frias","frios"]]
];
const HBY={};HOOKS.forEach(h=>{HBY[NORM(h[0])]=h});
const STARTER=["tinto","arepa","plata","luca","ahorita","pelao","vaina","calor","cuadra","izquierda","derecho","bendición"];
const COLORS=[["#1b1b2f","tinta"],["#e4572e","coral"],["#2a9d8f","mar"]];
const MAXD=20,ROUND=3,CHK=6;
const GX=`<span class="p130g hz-b x" aria-hidden="true">X</span>`;   /* s130: X replays the line */

/* ---------- state ---------- */
function S(){st.p122=st.p122||{};const o=st.p122.sketch=st.p122.sketch||{};o.m=o.m||{};o.d=o.d||[];return o}
function W(w){const m=S().m;return m[w]||(m[w]={})}
function sv(){try{save()}catch(_){}}

/* ---------- which words ---------- */
function formsOf(w){const h=HBY[NORM(w)],b=NORM(w);const f=[b,b+"s",b+"es"];if(h&&h[6])h[6].forEach(x=>f.push(NORM(x)));return f}
function hasForm(text,w){const t=" "+NORM(text)+" ";return formsOf(w).some(f=>f&&t.indexOf(" "+f+" ")>=0)}
function d108(){try{return window.HZd108?window.HZd108():null}catch(_){return null}}
/* every word we can hook or name: the hook set plus the scene words */
function knownWords(){const D=d108(),out=HOOKS.map(h=>h[0]);if(D&&D.words)Object.keys(D.words).forEach(k=>{if(!out.some(x=>NORM(x)===NORM(k)))out.push(k)});return out}
function wordsInText(text){if(!text)return[];const ws=knownWords().filter(w=>hasForm(text,w));
  /* drop words that are only part of a longer match ("llave" inside "mi llave") */
  return ws.filter(w=>!ws.some(o=>o!==w&&NORM(o).length>NORM(w).length&&NORM(o).indexOf(NORM(w))>=0))}
function wordsForKey(k){k=String(k);const D=d108();let m=k.match(/^p?b:([a-z0-9_]+):(\d+)/);
  if(m&&D&&D.enc&&D.enc[m[1]]){const b=D.enc[m[1]].beats[+m[2]];if(!b)return[];const ws=(b.w||[]).slice();wordsInText(b.say||"").forEach(w=>{if(!ws.some(x=>NORM(x)===NORM(w)))ws.push(w)});return ws}
  if(k.startsWith("p|"))k=k.slice(2);
  if(k.startsWith("l|"))return wordsInText(k.slice(2));
  if(k.startsWith("bc:"))return[k.slice(3)];
  let it=null;try{it=IBY[k]||IBY["m:"+k]||IBY["c:"+k]||null}catch(_){}
  if(it)return wordsInText((it.a||"")+" | "+(Array.isArray(it.q)?it.q.join(" "):it.q||""));
  return /[a-záéíóúñ]{3}/i.test(k)&&!/:/.test(k)?wordsInText(k):[]}
/* candidates: FSRS lapses >= 2 first, then Libreta words you fumbled, else the starter set */
function candidates(){const out=[],seen=new Set(),add=(w,why,score)=>{const n=NORM(w);if(!n||seen.has(n))return;seen.add(n);out.push({w,why,score})};
  try{const F=st.fs120||{};Object.keys(F).filter(k=>F[k]&&(F[k].l||0)>=2).sort((a,b)=>(F[b].l||0)-(F[a].l||0)).forEach(k=>wordsForKey(k).forEach(w=>add(w,"fsrs",F[k].l)))}catch(_){}
  try{const e=window.HZs108?window.HZs108():null;if(e&&e.w)Object.keys(e.w).forEach(k=>{const o=e.w[k]||{};if((o.h!=null&&o.h<3)||o.miss)add(k,"libreta",1)})}catch(_){}
  const real=out.length;if(!real)STARTER.forEach(w=>add(w,"starter",0));return{list:out,real}}
/* still to draw: not drawn yet, or a later check missed it (redo) */
function toDraw(){const M=S().m;return candidates().list.filter(c=>{const o=M[c.w];return !o||!o.d0||o.redo})}
/* cold checks due: drawn on an earlier day, not checked today, not yet settled (2 cold rights on 2 days) */
function dueChecks(){const M=S().m,t=TD();return Object.keys(M).filter(w=>{const o=M[w];return o.d0&&o.seen&&o.seen<t&&o.ck!==t&&(o.cold||0)<2&&!o.redo}).slice(0,CHK)}

/* ---------- hook card content ---------- */
const skVM=()=>{try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return window.HZvm88||null};   /* s122 Dre: VMAP is not a page global; HZvm88 is */
function vmapLine(w){try{const VMAP=skVM();if(!VMAP)return null;const ls=Object.keys(VMAP).filter(l=>l.length<=90&&hasForm(l,w));ls.sort((a,b)=>a.length-b.length);return ls[0]||null}catch(_){return null}}
function pic(w){const h=HBY[NORM(w)];let v=null;try{v=typeof vizFind58==="function"?vizFind58(w):null}catch(_){}
  if(v&&v.i&&(v.w===NORM(w)||!h))return /^\s*</.test(v.i)?v.i:`<span class="bc-emo" aria-hidden="true">${v.i}</span>`;
  return `<span class="bc-emo" aria-hidden="true">${h?h[1]:"✏️"}</span>`}
function enOf(w){const h=HBY[NORM(w)];if(h)return h[2];const D=d108();try{const k=Object.keys(D.words).find(x=>NORM(x)===NORM(w));if(k)return D.words[k][0]}catch(_){}return ""}
function hookFor(w){const h=HBY[NORM(w)];return{w,es:h?h[0]:w,en:enOf(w),kw:h?h[3]:null,scene:h?h[4]:null,costeno:!!(h&&h[5]),pic:pic(w),line:vmapLine(w)}}
function lastDoodle(w){const d=S().d;for(let i=d.length-1;i>=0;i--)if(NORM(d[i].w)===NORM(w))return d[i];return null}

/* ---------- styles ---------- */
function css(){if(document.getElementById("bc122css"))return;const s=document.createElement("style");s.id="bc122css";s.textContent=`
#bc-root .bc-word{font-size:30px;font-weight:700;line-height:1.1}
#bc-root .bc-emo{font-size:56px;line-height:1}
#bc-root .bc-hook{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
#bc-root .bc-kw{font-size:16px}
#bc-root .bc-pad{position:relative;width:min(320px,100%);aspect-ratio:4/3;margin:0 auto}
#bc-root canvas.bc-cv{width:100%;height:100%;display:block;border-radius:8px;background:#fdf6e3;touch-action:none;border:2px solid var(--line,#445);cursor:crosshair}
#bc-root .bc-cur{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border:2px solid #e4572e;border-radius:50%;pointer-events:none;display:none;box-shadow:0 0 0 2px #fff}
#bc-root .bc-pad.pen .bc-cur{display:block}
#bc-root .bc-sw{width:44px;height:44px;border-radius:50%;border:3px solid transparent;padding:0;min-width:44px}
#bc-root .bc-sw.on{border-color:#fff;box-shadow:0 0 0 2px #e4572e}
#bc-root .bc-tools{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}
#bc-root .bc-show{display:flex;justify-content:center;align-items:center;min-height:110px}
#bc-root .bc-show img{width:144px;height:144px;image-rendering:auto;border-radius:8px;border:2px solid var(--line,#445)}
#bc-root .bc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}
#bc-root .bc-tile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px}
#bc-root .bc-tile img{width:96px;height:96px;border-radius:6px}
#bc-root .bc-fb{font-size:15px}`;document.head.appendChild(s)}

/* ---------- screen plumbing ---------- */
const BC={ph:"home",q:[],i:0,sess:[],dr:[],chk:[],ci:0,kind:"recent",t0:0,picked:null,pen:false,col:0,drew:false};
const head=(title,id)=>`<div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${title}</h1><button class="btn sm" id="${id||"bcBack"}" data-back="1" aria-label="Volver · Back">◀ Volver</button></div>`;
function focusFirst(sel){setTimeout(()=>{try{const b=view.querySelector(sel||"#bc-root .btn.gold:not([disabled]),#bc-root .opt:not([disabled]),#bc-root button:not([disabled])");b&&b.focus()}catch(_){}},80)}
function leave(){penStop();BC.ph="home";
  for(const n of ["HZparcheHub","HZparche","HZparcheOpen"])if(typeof window[n]==="function"){try{window[n]();return}catch(_){}}
  try{toWorld()}catch(_){}}
function render(){css();const f={home:rHome,draw:rDraw,check:rCheck,album:rAlbum}[BC.ph]||rHome;f();
  const bk=document.getElementById("bcBack");if(bk)bk.onclick=()=>{try{sfx.tap()}catch(_){}if(BC.ph==="home")leave();else{penStop();BC.ph="home";render()}}}
function go(ph){BC.ph=ph;render()}

/* ---------- home ---------- */
function rHome(){const q=toDraw(),due=dueChecks(),n=S().d.length,c=candidates();
  const src=c.real?"Palabras que se te resisten: las que olvidaste dos veces o más, y las que fallaste en la Libreta.":"Todavía no hay palabras difíciles. Empieza con doce palabras clave de la Costa.";
  const srcEn=c.real?"Words that keep slipping: forgotten twice or more, or fumbled in the Libreta.":"No stubborn words yet. Start with twelve key Costeño words.";
  view.innerHTML=`<div class="stack e108 hz-nogl" id="bc-root">${head("✏️ Boceto")}
   <div class="win stack"><div>Dibuja una palabra y se te queda. No tienes que dibujar bien: un garabato sirve.</div>
    <div class="small muted hz-nogl">Draw a word and it sticks. It doesn't have to be good: a scribble works.</div></div>
   <div class="win stack"><div class="lbl">✏️ Por dibujar · To draw: ${q.length}</div><div class="small">${E(src)}</div><div class="small muted hz-nogl">${E(srcEn)}</div>
    ${q.length?`<div class="small" lang="es">${q.slice(0,8).map(x=>"«"+E(hookFor(x.w).es)+"»").join(" · ")}${q.length>8?" …":""}</div>`:""}
    ${q.length?`<button class="btn gold wide" id="bcGo">✏️ Dibujar ${Math.min(ROUND,q.length)} palabra${Math.min(ROUND,q.length)>1?"s":""}</button>`:`<div class="small muted">Nada por dibujar ahora. <span class="hz-nogl">Nothing to draw right now.</span></div>`}</div>
   <div class="win stack"><div class="lbl">🔁 Repaso · Check: ${due.length}</div>
    ${due.length?`<div class="small">Tus dibujos de otros días te esperan. Elige la palabra que va con cada uno.</div><div class="small muted hz-nogl">Your doodles from earlier days. Pick the word that goes with each.</div><button class="btn wide" id="bcChk">🔁 Repasar ${due.length}</button>`:`<div class="small muted">Repaso rápido ahora; el de memoria llega mañana. <span class="hz-nogl">Quick check right after you draw; the from-memory check comes tomorrow.</span></div>`}</div>
   <button class="btn wide" id="bcAlb">📒 Tu cuaderno de bocetos (${n}/${MAXD})</button></div>`;
  const g=document.getElementById("bcGo");if(g)g.onclick=()=>{BC.q=q.slice(0,ROUND).map(x=>x.w);BC.i=0;BC.sess=[];BC.dr=[];go("draw")};
  const k=document.getElementById("bcChk");if(k)k.onclick=()=>startCheck(due,"cold");
  document.getElementById("bcAlb").onclick=()=>go("album");focusFirst()}

/* ---------- hook card + doodle pad ---------- */
function rDraw(){const w=BC.q[BC.i];if(!w){if(BC.sess.length)return startCheck(BC.sess.slice(),"recent");return go("home")}
  const h=hookFor(w);BC.drew=false;
  view.innerHTML=`<div class="stack e108 hz-nogl" id="bc-root">${head("✏️ Boceto · "+(BC.i+1)+"/"+BC.q.length)}
   <div class="win stack"><div class="bc-hook">${h.pic}<div class="stack" style="gap:4px"><div class="bc-word" lang="es">${E(h.es)}</div><div class="small muted hz-nogl">${E(h.en)}</div></div></div>
    ${h.kw?`<div class="bc-kw hz-nogl">🔊 Suena como <b>${E(h.kw)}</b>: ${E(h.scene)}</div><div class="small muted hz-nogl">Sounds like ${E(h.kw)}. Picture it, then draw it your way.</div>`:`<div class="small muted hz-nogl">Draw what it means to you: a person, a place, a joke.</div>`}
    ${h.line?`<div class="row" style="gap:8px;align-items:center"><button class="btn sm" id="bcPlay" data-padx="1">▶ Escuchar${GX}</button><span lang="es">«${E(h.line)}»</span></div>`:""}</div>
   <div class="win stack"><div class="lbl">Dibújala · Draw it (opcional · optional)</div>
    <div class="bc-pad" id="bcPad"><canvas class="bc-cv" id="bcCv" width="320" height="240" aria-label="Lienzo para dibujar «${E(h.es)}»"></canvas><div class="bc-cur" id="bcCur"></div></div>
    <div class="bc-tools">${COLORS.map((c,i)=>`<button class="bc-sw${i===BC.col?" on":""}" data-bcsw="${i}" style="background:${c[0]}" aria-label="Color ${c[1]}"></button>`).join("")}
     <button class="btn sm" id="bcClr">🧽 Borrar</button><button class="btn sm" id="bcPen">🎮 Lápiz con control</button></div>
    <div class="small muted hz-nogl" id="bcPenTip"><span class="p130kb">Touch or mouse: draw on the paper. Controller: press «Lápiz con control», move with the stick or d-pad, hold A to draw, B when done.</span><span class="p130pd">Presiona A en «🎮 Lápiz con control»: el stick o la cruceta mueven el lápiz, mantén A para dibujar, X cambia el color, Y borra, B termina. · Press A on the pen button: stick/d-pad moves, hold A draws, X colour, Y erase, B done.</span></div>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn gold wide" id="bcSave" disabled>💾 Guardar</button><button class="btn wide" id="bcSkip">⏭ Saltar dibujo</button></div></div></div>`;
  wirePad();
  const p=document.getElementById("bcPlay");if(p)p.onclick=()=>playLine(h.line);
  document.getElementById("bcSave").onclick=()=>finishWord(w,true);
  document.getElementById("bcSkip").onclick=()=>finishWord(w,false);
  focusFirst("#bcSkip")}
function playLine(l){try{const VMAP=skVM();if(l&&VMAP&&VMAP[l]&&window.HZplaySeq)window.HZplaySeq([l])}catch(_){}}
function finishWord(w,keep){penStop();const o=W(w),t=TD();
  if(keep&&BC.drew){const img=thumb();if(img){const d=S().d;d.push({w,img,t});while(d.length>MAXD)d.shift();o.dn=(o.dn||0)+1}}
  o.d0=o.d0||t;o.seen=t;o.n=(o.n||0)+1;if(o.redo)o.redo=0;BC.sess.push(w);if(keep&&BC.drew)BC.dr.push(w);sv();
  try{gainXP(2)}catch(_){}try{keep&&BC.drew?sfx.ok(1):sfx.tap()}catch(_){}
  if(keep&&BC.drew)try{toast("📒 Guardado en tu cuaderno · Saved to your sketchbook")}catch(_){}
  BC.i++;render()}
function thumb(){try{const cv=document.getElementById("bcCv");if(!cv)return null;const c=document.createElement("canvas");c.width=96;c.height=96;const x=c.getContext("2d");
  x.fillStyle="#fdf6e3";x.fillRect(0,0,96,96);x.drawImage(cv,0,12,96,72);return c.toDataURL("image/png")}catch(_){return null}}

let ctx=null,last=null;
function wirePad(){const cv=document.getElementById("bcCv");if(!cv)return;ctx=cv.getContext("2d");ctx.fillStyle="#fdf6e3";ctx.fillRect(0,0,cv.width,cv.height);
  ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=5;
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}last=pt(e);dot(last)});
  cv.addEventListener("pointermove",e=>{if(!last)return;e.preventDefault();const p=pt(e);seg(last,p);last=p});
  const up=()=>{last=null};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);cv.addEventListener("pointerleave",up);
  view.querySelectorAll("[data-bcsw]").forEach(b=>b.onclick=()=>setCol(+b.dataset.bcsw));
  document.getElementById("bcClr").onclick=()=>clearPad();
  document.getElementById("bcPen").onclick=()=>penStart()}
function setCol(i){BC.col=i;view.querySelectorAll("[data-bcsw]").forEach(x=>x.classList.toggle("on",+x.dataset.bcsw===i));try{curPos()}catch(_){}try{sfx.tap()}catch(_){}}
function clearPad(){const cv=document.getElementById("bcCv");if(!cv||!ctx)return;ctx.fillStyle="#fdf6e3";ctx.fillRect(0,0,cv.width,cv.height);BC.drew=false;const s=document.getElementById("bcSave");if(s&&!BC.pen)s.disabled=true}
function mark(){if(BC.drew)return;BC.drew=true;const s=document.getElementById("bcSave");if(s)s.disabled=false}
function seg(a,b){if(!ctx)return;ctx.strokeStyle=COLORS[BC.col][0];ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();mark()}
function dot(p){if(!ctx)return;ctx.fillStyle=COLORS[BC.col][0];ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();mark()}

/* ---------- controller pen: stick or d-pad moves, A held draws, B (or Menu/Escape) finishes ---------- */
const PEN={x:160,y:120,down:false,wait:true,px:true,py:true};
function getPad(){try{if(window.HZpadM)return window.HZpadM;const ps=navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected!==false):[];return ps.find(g=>g.mapping==="standard")||ps[0]||null}catch(_){return null}}
const pr=(p,i)=>!!(p&&p.buttons&&p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5));
function penStart(){if(BC.pen)return;const pad=document.getElementById("bcPad");if(!pad)return;BC.pen=true;PEN.wait=true;PEN.down=false;PEN.px=true;PEN.py=true;pad.classList.add("pen");
  view.querySelectorAll("#bc-root button").forEach(b=>{if(b.id==="bcPen")return;if(!b.disabled){b.disabled=true;b.dataset.bcdis="1"}});
  const pb=document.getElementById("bcPen");if(pb){pb.textContent="✅ Listo (B)";pb.onclick=()=>penStop();try{pb.focus()}catch(_){}}
  const tip=document.getElementById("bcPenTip");if(tip)tip.textContent="Lápiz activo: stick o cruceta para mover, mantén A para dibujar, X cambia el color, Y borra, B termina. Pen on: stick/d-pad moves, hold A draws, X colour, Y erase, B finishes.";
  try{pad.scrollIntoView({block:"center"})}catch(_){}
  /* the shared router scrolls the page when up/down finds no button; hold every scroller still while the pen is on */
  LOCK.clear();for(let el=pad.parentElement;el;el=el.parentElement)LOCK.set(el,el.scrollTop);const se=document.scrollingElement;if(se)LOCK.set(se,se.scrollTop);
  curPos();requestAnimationFrame(penTick)}
const LOCK=new Map();
function hold(){LOCK.forEach((v,el)=>{if(el.scrollTop!==v)el.scrollTop=v})}
document.addEventListener("scroll",e=>{if(!BC.pen)return;const el=e.target===document?document.scrollingElement:e.target;if(el&&LOCK.has(el)&&el.scrollTop!==LOCK.get(el))el.scrollTop=LOCK.get(el)},true);
function penStop(viaPad){if(!BC.pen)return;BC.pen=false;PEN.down=false;LOCK.clear();const pad=document.getElementById("bcPad");if(pad)pad.classList.remove("pen");
  view.querySelectorAll("#bc-root button[data-bcdis]").forEach(b=>{b.disabled=false;delete b.dataset.bcdis});
  const s=document.getElementById("bcSave");if(s)s.disabled=!BC.drew;
  const pb=document.getElementById("bcPen");if(pb){pb.textContent="🎮 Lápiz con control";pb.onclick=()=>penStart();try{(viaPad&&BC.drew&&s?s:pb).focus()}catch(_){}}}
function curPos(){const c=document.getElementById("bcCur");if(c){c.style.left=(PEN.x/320*100)+"%";c.style.top=(PEN.y/240*100)+"%";c.style.borderColor=COLORS[BC.col][0]}}
function penTick(){if(!BC.pen)return;if(!document.getElementById("bcCv")){BC.pen=false;return}
  const p=getPad();if(p){let dx=0,dy=0;const ax=p.axes[0]||0,ay=p.axes[1]||0;
    if(Math.hypot(ax,ay)>.2){dx=ax*5;dy=ay*5}
    if(pr(p,12))dy=-3;if(pr(p,13))dy=3;if(pr(p,14))dx=-3;if(pr(p,15))dx=3;
    const a=pr(p,0);if(PEN.wait){if(!a)PEN.wait=false}
    const from={x:PEN.x,y:PEN.y};PEN.x=Math.max(0,Math.min(320,PEN.x+dx));PEN.y=Math.max(0,Math.min(240,PEN.y+dy));
    if(a&&!PEN.wait){if(!PEN.down)dot(from);PEN.down=true;if(dx||dy)seg(from,{x:PEN.x,y:PEN.y})}else PEN.down=false;
    const x=pr(p,2),y=pr(p,3);if(x&&!PEN.px)setCol((BC.col+1)%COLORS.length);if(y&&!PEN.py)clearPad();PEN.px=x;PEN.py=y;
    if(pr(p,1)||pr(p,9)){BC.swB=true;penStop(true);return}
    curPos()}
  hold();requestAnimationFrame(penTick)}
/* swallow the shared pad router's A/B/X while the pen is on, so A draws instead of clicking */
(function(){const prev=window.HZsc77;window.HZsc77=function(down,fe,setFocus){
  if(BC.pen&&document.getElementById("bcCv")){try{if(down(1)||down(9)){BC.swB=true;penStop(true)}}catch(_){}return true}
  if(BC.swB){const p=getPad();if(pr(p,1)||pr(p,9))return true;BC.swB=false}
  return prev?prev.apply(this,arguments):false}})();

/* ---------- check: doodle or picture -> pick the Spanish word among 3 ---------- */
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function optsFor(w){const n=NORM(w),pool=shuffle(BC.chk.concat(HOOKS.map(h=>h[0]))).filter((x,i,a)=>NORM(x)!==n&&a.findIndex(y=>NORM(y)===NORM(x))===i);
  return shuffle([w,pool[0],pool[1]].map(x=>hookFor(x).es))}
function startCheck(words,kind){BC.chk=words.slice();BC.ci=0;BC.kind=kind;BC.res=[];BC.ph="check";BC.picked=null;render()}
function rCheck(){const w=BC.chk[BC.ci];if(!w)return rDone();const h=hookFor(w),o=W(w),t=TD();
  const kind=o.seen===t?"recent":"cold";const d=lastDoodle(w);
  if(!BC.opts||BC.opts.w!==w)BC.opts={w,o:optsFor(w)};const ops=BC.opts.o;
  const show=d?`<img src="${d.img}" alt="Tu dibujo">`:h.pic;
  const P=BC.picked;
  view.innerHTML=`<div class="stack e108 hz-nogl" id="bc-root">${head("🔁 Boceto · "+(BC.ci+1)+"/"+BC.chk.length)}
   <div class="win stack"><div class="lbl">${d?"Tu dibujo":"La pista"} · ${d?"Your doodle":"The picture"}</div><div class="bc-show">${show}</div>
    <div>¿Qué palabra es?</div><div class="small muted hz-nogl">Which word is it?</div>
    <div class="opts">${ops.map((x,i)=>{const ok=NORM(x)===NORM(h.es),cls=P==null?"":ok?" ok":P===i?" no":"";
      return `<button class="opt${cls}" data-bco="${i}"${P!=null?" disabled":""}><span class="k">${"ABC"[i]}</span><span class="c108" lang="es">${E(x)}</span></button>`}).join("")}</div>
    ${P!=null?fb(h,NORM(ops[P])===NORM(h.es)):""}</div></div>`;
  if(P==null){BC.t0=performance.now();view.querySelectorAll("[data-bco]").forEach(b=>b.onclick=()=>pick(+b.dataset.bco,kind));focusFirst("#bc-root .opt")}
  else{const nx=document.getElementById("bcNext");if(nx)nx.onclick=()=>{BC.ci++;BC.picked=null;render()};const pl=document.getElementById("bcPlay");if(pl)pl.onclick=()=>playLine(h.line);focusFirst("#bcNext")}}
function fb(h,ok){const why=h.kw?`Suena como <b>${E(h.kw)}</b>: ${E(h.scene)}`:E(h.en);
  return `<div class="bc-fb">${ok?"✅ ¡Eso! ":"💡 Era "}<b lang="es">«${E(h.es)}»</b> <span class="muted hz-nogl">${E(h.en)}</span></div>
   <div class="small hz-nogl">${why}</div>${ok?"":`<div class="small muted">Cuenta igual: lo vuelves a dibujar otro día. <span class="hz-nogl">It still counts; you'll draw it again another day.</span></div>`}
   ${h.line?`<div class="row" style="gap:8px;align-items:center"><button class="btn sm" id="bcPlay" data-padx="1">▶ Escuchar${GX}</button><span lang="es">«${E(h.line)}»</span></div>`:""}
   <button class="btn gold wide" id="bcNext">Siguiente ▶</button>`}
function pick(i,kind){if(BC.picked!=null)return;const w=BC.chk[BC.ci],h=hookFor(w),ok=NORM(BC.opts.o[i])===NORM(h.es),ms=Math.round(performance.now()-BC.t0),o=W(w),t=TD();
  BC.picked=i;o.ck=t;o.cn=(o.cn||0)+1;
  if(kind==="cold"){if(ok){if(o.cd!==t){o.cold=(o.cold||0)+1;o.cd=t}}else o.redo=1}
  BC.res.push(ok);sv();
  try{window.HZbr90&&window.HZbr90.ans("bc:"+NORM(w).replace(/ /g,"_"),1,ok,kind,3)}catch(_){}
  try{window.HZbus&&window.HZbus.emit("p122",{mod:"sketch",pillar:"reflejo",ok,ms,chunk:h.es,dialect:h.costeno?"costeno":null,said:false})}catch(_){}
  try{gainXP(2)}catch(_){}try{ok?sfx.ok(1):sfx.tap()}catch(_){}
  render()}
/* only words the player really drew count as "from your drawing": a saved doodle, or drawn in this very round */
function wasDrawn(w){return !!lastDoodle(w)||(BC.kind==="recent"&&(BC.dr||[]).indexOf(w)>=0)}
function rDone(){const n=BC.res.length,r=BC.res.filter(Boolean).length;BC.opts=null;
  const dIdx=BC.chk.map((w,i)=>i).filter(i=>i<n&&wasDrawn(BC.chk[i])),nd=dIdx.length,rd=dIdx.filter(i=>BC.res[i]).length,np=n-nd,rp=r-rd;
  view.innerHTML=`<div class="stack e108 hz-nogl" id="bc-root">${head("✏️ Boceto")}
   <div class="win stack"><div class="bc-word">📒 ¡Listo!</div><div>${nd?rd+" de "+nd+(nd>1?" palabras salieron":" palabra salió")+" de tu dibujo."+(np?" Y "+rp+" de "+np+" con la pista.":""):rp+" de "+np+" palabra"+(np>1?"s":"")+" con la pista (sin dibujo)."}</div>
    <div class="small muted hz-nogl">${nd?rd+" of "+nd+" drawn word"+(nd>1?"s":"")+" came back from your drawing."+(np?" Plus "+rp+" of "+np+" from the picture hint.":""):rp+" of "+np+" word"+(np>1?"s":"")+" from the picture hint (nothing drawn)."} ${BC.kind==="recent"?"Tomorrow they come back as a check from memory.":"Missed ones go back to the drawing list, no penalty."}</div>
    <button class="btn gold wide" id="bcHome">✏️ Volver al Boceto</button><button class="btn wide" id="bcAlb2">📒 Tu cuaderno de bocetos</button></div></div>`;
  try{if(n&&r===n)confetti()}catch(_){}
  document.getElementById("bcHome").onclick=()=>go("home");document.getElementById("bcAlb2").onclick=()=>go("album");focusFirst("#bcHome")}

/* ---------- album ---------- */
function rAlbum(){const d=S().d.slice().reverse();
  view.innerHTML=`<div class="stack e108 hz-nogl" id="bc-root">${head("📒 Tu cuaderno de bocetos")}
   <div class="win stack"><div class="small muted hz-nogl">Your sketchbook: your last ${MAXD} doodles. <span class="p130kb">Tap one with ▶ to hear it in a line.</span><span class="p130pd">Press A on one with ▶ to hear it in a line.</span></div>
    ${d.length?`<div class="bc-grid">${d.map((x,i)=>{const h=hookFor(x.w);return h.line?`<button class="btn bc-tile" data-bcal="${i}"><img src="${x.img}" alt=""><b lang="es">${E(h.es)}</b><span class="small">▶</span></button>`:`<div class="win bc-tile"><img src="${x.img}" alt=""><b lang="es">${E(h.es)}</b><span class="small muted">${E(x.t)}</span></div>`}).join("")}</div>`
      :`<div>Todavía no hay dibujos.</div><div class="small muted hz-nogl">No doodles yet. Draw a word and save it.</div>`}</div></div>`;
  view.querySelectorAll("[data-bcal]").forEach(b=>b.onclick=()=>playLine(hookFor(d[+b.dataset.bcal].w).line));focusFirst()}

/* ---------- keys: a/b/c answer, Escape goes back (or ends the pen) ---------- */
document.addEventListener("keydown",e=>{try{if(typeof view==="undefined"||view.hidden||!document.getElementById("bc-root"))return;
  if(e.key==="Escape"){e.preventDefault();if(BC.pen)return penStop();const b=document.getElementById("bcBack");if(b)b.click();return}
  if(BC.ph==="check"&&BC.picked==null&&/^[abc]$/i.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const b=view.querySelector(`[data-bco="${"abc".indexOf(e.key.toLowerCase())}"]`);if(b){e.preventDefault();b.click()}}}catch(_){}});

/* ---------- register ---------- */
function open(){BC.ph="home";BC.picked=null;BC.opts=null;penStop();openScreen(render)}
window.HZparcheMods=window.HZparcheMods||[];
window.HZparcheMods.push({id:"sketch",icon:"✏️",es:"Boceto",en:"Draw the words that won't stick",rank:0,
  available:()=>true,
  badge:()=>{try{const n=toDraw().length;return n?n+" por dibujar":""}catch(_){return ""}},
  open});
window.HZp122_sketch_test={HOOKS,STARTER,candidates,toDraw,dueChecks,wordsForKey,wordsInText,hookFor,vmapLine,optsFor,state:S,BC,open,
  finish:(w,keep)=>finishWord(w,keep),pick:(i,kind)=>pick(i,kind),startCheck,rDone};
})();
