
/* ---------- 17. Learning from English: tips, cognate bridges, false friends, shadowing, survival kit ---------- */
const TIPS=[
 ["Sufijos puente","-tion is -ción, -ty is -dad, -ly is -mente, -ous is -oso. One rule unlocks hundreds of words you already know."],
 ["Falsos amigos","Embarazada is pregnant, not embarrassed. Éxito is success, not exit. When a word looks too easy, check it."],
 ["Vocales puras","Spanish has five short, clean vowels. Say «a e i o u» crisp, never sliding like English «oh-oo». It fixes half your accent."],
 ["Sombra (shadowing)","Play a line, then say it with the speaker, same speed and melody. It trains fluency and rhythm faster than reading."],
 ["Bloques, no palabras","Learn whole chunks: «¿me regala…?», «con mucho gusto», «qué pena con usted». Fluent speakers glue chunks, they don't build word by word."],
 ["No traduzcas","English has one «to be». Spanish has ser (what it is) and estar (how or where it is right now). Think about the situation, not the English."],
 ["Usted primero","In Cartagena, start with usted for elders and strangers. Wait for «tutéame» before switching to tú."],
 ["Repaso espaciado","Misses come back in the Clinic on later days on purpose. Remembering after a gap is what moves a word into long-term memory."],
 ["Narra tu día","While you walk or drive, describe what you're doing in simple Spanish: «Estoy manejando. Voy a la base.» Tiny, daily output beats rare long sessions."],
 ["Úsalo hoy","Text Emily one sentence with something you learned today. Using a phrase with a real person makes it stick."],
 ["La -s costeña","Costeños soften or drop a final -s: «¿cómo estás?» sounds like «¿cómo ehtá?». Listen for it, but say the -s yourself until it feels natural."],
 ["Cognados de fe","Church words are often cognates: liturgia, resurrección, bendición, comunión. Your faith vocabulary is already half there."],
 ["Errores = datos","A miss isn't failure. It shows the game exactly what to bring back. Guessing «No sé» is better than a lucky guess."],
 ["Escucha primero","Before reading the English, listen to the line once. Your ear has to catch up to your eyes."]];
const dayIdx=()=>{const d=new Date();return (d.getFullYear()*372+d.getMonth()*31+d.getDate())%TIPS.length};
/* survival lessons that live in later chapters but belong at A1 */
const EARLY_T=[["12B","Pedir con cortesía · Ordering politely"],["18C","Usted y tú · Usted vs. tú"],["19D","Números, fechas y hora · Numbers, dates, time"],["24D","Palabras para preguntar · Question words"],["12C","Palabras de todos los días · Everyday words"]];
/* bridges: cognate rules and false friends */
const BR=[
 ["nation","nación",["natión","nacion","naciona"],"-tion → -ción, with an accent."],
 ["information","información",["informatión","informacion","informasión"],"-tion → -ción."],
 ["city","ciudad",["citidad","ciudado","citad"],"-ty → -dad."],
 ["university","universidad",["universitad","universidá","universito"],"-ty → -dad."],
 ["possible","posible",["possible","posibel","posiblo"],"Spanish rarely doubles an s."],
 ["finally","finalmente",["finalmento","finaly","finalamente"],"-ly → -mente."],
 ["famous","famoso",["famouso","famoz","famosio"],"-ous → -oso."],
 ["artist","artista",["artisto","artiste","artistica"],"-ist → -ista, same word for men and women."],
 ["to organize","organizar",["organizer","organisar","organizir"],"-ize → -izar."],
 ["different","diferente",["diferento","deferente","differente"],"-ent → -ente, one f."],
 ["important","importante",["importanto","importent","importand"],"-ant → -ante."],
 ["television","televisión",["televition","televisíon","telefisión"],"-sion → -sión."]];
const FF=[
 ["embarazada","pregnant",["embarrassed","ashamed","tired"]],["éxito","success",["exit","excitement","effort"]],["librería","bookstore",["library","bookshelf","notebook"]],
 ["actualmente","currently",["actually","exactly","recently"]],["realizar","to carry out",["to realize","to remember","to relax"]],["asistir","to attend",["to assist","to insist","to resist"]],
 ["constipado","has a cold",["constipated","confused","stuck"]],["molestar","to bother",["to molest","to mock","to move"]],["recordar","to remember",["to record","to reward","to report"]],["carpeta","folder",["carpet","car park","curtain"]]];
let BQ=null;
function bridges(){const qs=shuf([...shuf(BR).slice(0,6).map(b=>({q:`¿Cómo se dice «${b[0]}» en español?`,a:b[1],w:b[2],why:b[3]})),...shuf(FF).slice(0,4).map(f=>({q:`«${f[0]}» means…`,a:f[1],w:f[2],why:"Falso amigo: it looks like English but means something else."}))]);
  BQ={qs,i:0,right:0,last:null};openScreen(brRender)}
function brRender(){const q=BQ.qs[BQ.i];if(!q)return brDone();const opts=shuf([q.a,...q.w]);BQ.opts=opts;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Puentes del inglés · English bridges</h1><span class="chip">${BQ.i+1}/${BQ.qs.length}</span></div>
   ${BQ.last?`<div class="win small" style="border-color:${BQ.last.ok?"var(--good)":"var(--bad)"}">${BQ.last.ok?"¡Eso es!":"Era: "+esc(BQ.last.a)}. ${esc(BQ.last.why)}</div>`:`<div class="small muted">Your English is a head start: most long words follow a few rules. Watch out for false friends.</div>`}
   <div class="slab">${esc(q.q)}</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-br="${k}"><span class="k">${"ABXY"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div></div>`;
  view.querySelectorAll("[data-br]").forEach(b=>b.onclick=()=>{const ok=BQ.opts[+b.dataset.br]===q.a;if(ok)BQ.right++;BQ.last={ok,a:q.a,why:q.why};BQ.i++;brRender()})}
function brDone(){gainXP(5*BQ.right);save();view.innerHTML=`<div class="stack"><h1 class="pix" style="font-size:15px">${BQ.right}/${BQ.qs.length} puentes</h1><div class="win">${BQ.last?`${BQ.last.ok?"¡Eso es!":"Era: "+esc(BQ.last.a)}. ${esc(BQ.last.why)}`:""}</div>
  <div class="small muted">+${5*BQ.right} XP. Every new round mixes different words, so play it again any time.</div><button class="btn gold wide" id="brAgain">Otra ronda · Another round</button><button class="btn wide" id="brBack">Volver · Back</button></div>`;
  document.getElementById("brAgain").onclick=bridges;document.getElementById("brBack").onclick=()=>openScreen(renderHub)}
window.HZbridges=bridges;
/* shadowing: the line plays three times with room to repeat it out loud */
function shadow(t){if(!VMAP[(t||"").trim()]){sayES(t);return}const L=lineLen(t);[0,1,2].forEach(i=>setTimeout(()=>playLine(t),i*(L*2+1.1)*1000));toast("Sombra: say it with the speaker, three times.")}
window.HZshadow=shadow;
new MutationObserver(()=>{view.querySelectorAll("[data-say]:not([data-sh]),#dtSay:not([data-sh])").forEach(b=>{b.dataset.sh=1;const sb=document.createElement("button");sb.className="btn sm";sb.style.alignSelf="flex-start";sb.textContent="🎙 Sombra ×3 · Shadow";
  sb.onclick=()=>{const card=b.closest(".win");const line=card&&[...card.querySelectorAll("div")].find(d=>d.children.length===0&&/^«[\s\S]+»$/.test(d.textContent.trim()));if(line)shadow(line.textContent.trim().slice(1,-1))};b.insertAdjacentElement("afterend",sb)})}).observe(document.getElementById("view")||document.body,{childList:true,subtree:true});
/* menu: tip of the day, survival kit while you're new, and the bridges drill in Subjects */
const _rmT=renderMenu;
renderMenu=function(){_rmT.apply(this,arguments);const p=document.getElementById("pathBox");if(!p||document.getElementById("tipBox"))return;const t=TIPS[dayIdx()];
  p.insertAdjacentHTML("afterend",`<div class="win stack" id="tipBox" style="gap:4px"><div class="row" style="justify-content:space-between"><b>Truco del día · ${esc(t[0])}</b><button class="btn sm" id="tipNext">Otro · Next tip</button></div><div class="small" id="tipTxt">${esc(t[1])}</div></div>`);
  let ti=dayIdx();document.getElementById("tipNext").onclick=()=>{ti=(ti+1)%TIPS.length;document.querySelector("#tipBox b").textContent="Truco del día · "+TIPS[ti][0];document.getElementById("tipTxt").textContent=TIPS[ti][1]};
  if(curFL()<=2&&!document.getElementById("kitBox")){p.insertAdjacentHTML("beforeend",`<div class="stack" id="kitBox" style="gap:4px;margin-top:6px"><div class="lbl">Kit de supervivencia · Survival kit</div><div class="small muted">Five short lessons every beginner needs first, open now.</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px">${EARLY_T.filter(([l])=>LBY[l]).map(([l,n])=>`<button class="btn sm" data-kit="${l}" style="text-align:left">${esc(n)}</button>`).join("")}</div></div>`);
    p.querySelectorAll("[data-kit]").forEach(b=>b.onclick=()=>openBrief(b.dataset.kit))}};
const _rh=renderHub;window.renderHub=renderHub=function(){_rh.apply(this,arguments);const f=view.querySelector(".small.muted");if(!f||document.getElementById("brCard"))return;
  f.insertAdjacentHTML("afterend",`<div class="win stack" id="brCard" style="gap:6px"><div><b>Puentes del inglés</b><div class="small muted">English bridges: cognate rules and false friends. Great on day one.</div></div><button class="btn gold" id="brGo">Practicar · Practice</button></div>`);document.getElementById("brGo").onclick=bridges};
