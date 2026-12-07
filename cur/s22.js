
/* ===== Learning upgrades: per-word memory, earned rewards, adaptive questions, Spanish-as-action scenes, gradual shop ===== */
(function(){
const DAY=864e5,STILL=matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- 1. Memory model: every question has a half-life (in days) that grows with spaced right answers ----------
   Based on half-life regression (Settles & Meeder 2016, Duolingo): p(recall) = 2^(-days since practice / half-life).
   A right answer after a long gap stretches the half-life more than one right after the last try; a miss shrinks it. */
if(!st.mem)st.mem={};
const BOXH=[.5,1.5,3.5,6];
function memOf(id){let m=st.mem[id];if(!m){const w=st.w[id];m={h:w?BOXH[Math.min(3,w.box||0)]:1,t:Date.now()}}return m}
window.recallP=function(id){const m=st.mem[id];if(!m)return null;return Math.pow(2,-((Date.now()-m.t)/DAY)/m.h)};
function memUpdate(id,ok){const m=memOf(id),gap=(Date.now()-m.t)/DAY,p=Math.pow(2,-gap/m.h);
  m.h=+(ok?Math.min(365,m.h*(1.6+2.2*(1-p))):Math.max(.3,m.h*.45)).toFixed(3);m.t=Date.now();st.mem[id]=m}
window.memDays=id=>{const m=st.mem[id];return m?m.h:0};
/* A wound heals once its memory lasts about a week; until then its next review is when recall is predicted to drop to 80% */
heal=function(id){const w=st.w[id];if(!w)return false;const m=memOf(id);
  if(m.h>=7){delete st.w[id];st.day.heal++;return true}
  w.box=Math.min(3,(w.box||0)+1);w.due=addDays(today(),Math.max(1,Math.round(m.h*.32)));return false};

/* ---------- 2. Rewards come from right answers, not from luck you buy ---------- */
const CARE_EVERY=25;if(st.careEarn==null)st.careEarn=0;
const _record=record;
record=function(id,ok){memUpdate(id,ok);_record(id,ok);
  if(ok){st.careEarn++;if(st.careEarn%CARE_EVERY===0){const r=openCare();save();setTimeout(()=>{toast(CARE_EVERY+" right answers: a care package! "+r.t);if(r.rare)confetti()},400)}}};
/* Lottery tickets, scratch cards, mystery crates and bought care packages leave the shelves */
const CHANCE=/scratch|lottery|mystery crate|care package|care pack/i;
Object.keys(BOOSTS).forEach(k=>{if(CHANCE.test(BOOSTS[k].n||"")||/^z?lotto|^zscr|^crate|^z?care/.test(k))delete BOOSTS[k]});
for(let i=BMPOOL.length-1;i>=0;i--){const o=BMPOOL[i];if(o.k&&o.k[0]==="d"&&!BOOSTS[o.k.slice(1)])BMPOOL.splice(i,1)}
/* Double or Nothing becomes Sharp Shooter: the bonus for accuracy stays, the penalty goes */
Object.keys(MODS).forEach(k=>{if(k==="dice"||MODS[k].base==="dice")MODS[k].n=MODS[k].n.replace("Double or Nothing","Sharp Shooter")});
if(MODS.dice)MODS.dice.d="After a battle, 80%+ first-try accuracy doubles its pesos. Missing the mark costs nothing.";

/* Bodega 13: a redemption run with nothing staked. Each right answer pays $10 more than the last; a miss ends the run and you keep it all. */
const PAYSTEP=10;
renderHangar=function(){if(gr)return renderG();const pool=missPool(),g=st.gaunt;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Bodega 13</h1>${backBtn("Exit")}</div>
   <div class="win stack small"><div>Every question you've ever missed, toughest first. Each right answer pays <b style="color:var(--gold)">$${PAYSTEP} more than the last</b>: $${PAYSTEP}, $${PAYSTEP*2}, $${PAYSTEP*3}, and so on.</div>
   <div>A miss or a timeout ends the run, and <b>you keep everything you earned</b>. Nothing is staked. ${G_SEC} seconds a question.</div>
   <div class="muted">Right answers here also heal Clinic wounds. Clear the whole list for a $100 bonus.</div></div>
   <div class="win" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center"><div><div class="lbl">Missed</div><div class="pix" style="font-size:13px">${pool.length}</div></div><div><div class="lbl">Best run</div><div class="pix" style="font-size:13px;color:var(--gold)">$${g.best}</div></div><div><div class="lbl">Best streak</div><div class="pix" style="font-size:13px">${g.bestStreak}</div></div></div>
   ${pool.length<3?`<div class="win small">You need at least 3 missed questions on your record first. The potrero and the bosses will take care of that.</div>`:`<button class="btn gold wide" id="grun">Start a redemption run</button>`}</div>`;
  wireBack();const b=$("#grun");if(b)b.onclick=()=>startG()};
startG=function(){st.gaunt.runs++;save();sfx.enc();gr={n:0,earned:0,q:shuffle(missPool().slice(0,60)).map(id=>makeQ(IBY[id],true)),i:0,phase:"q"};renderG();window.scrollTo(0,0)};
renderG=function(){clearInterval(gTimer);const g=gr,q=g.q[g.i];const next=PAYSTEP*(g.n+1);
  const opts=reveal=>`<div class="opts">${q.opts.map((o,k)=>reveal?`<div class="opt ${o.ok?"ok":k===g.pick?"no":""}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></div>`:`<button class="opt" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>`;
  view.innerHTML=`<div class="stack"><div class="win" style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:8px"><div><div class="lbl">Streak</div><div class="pix" style="font-size:13px">${g.n}</div></div><div><div class="lbl">Earned</div><div class="pix" style="font-size:13px;color:var(--good)">$${g.earned}</div></div><div><div class="lbl">Next pays</div><div class="pix" style="font-size:13px;color:var(--gold)">$${next}</div></div></div>
   ${g.phase==="q"?`<div class="bar gold"><i id="gt" style="width:100%;transition:width .1s linear"></i></div><div class="lbl">Question ${g.i+1} of ${g.q.length} &middot; you've missed this ${st.seen[q.it.id].w}x</div><div class="q">${esc(q.q)}</div>${opts(false)}`:""}
   ${g.phase==="win"?`<div class="q">${esc(q.q)}</div>${opts(true)}<div class="why ok"><b>Redeemed. +$${g.last}.</b> ${esc(q.why||"")}</div><button class="btn gold wide" id="gk">Next question (pays $${next})</button><button class="btn wide" id="gc">Stop here with $${g.earned}</button>`:""}
   ${g.phase==="lose"?`<div class="q">${esc(q.q)}</div>${opts(true)}<div class="why no"><b>${g.pick===-1?"Time's up.":"Not this one."}</b> ${esc(q.why||"")} It's back in the Clinic.</div><div class="win" style="text-align:center"><div class="small muted">Run over. You keep</div><div class="score" style="color:var(--good)">$${g.earned}</div></div><button class="btn gold wide" id="gl">Back to Bodega 13</button>`:""}</div>`;
  if(g.phase==="q"){g.t0=Date.now();gTimer=setInterval(()=>{if(!gr||gr.phase!=="q"||screen!==renderHangar){clearInterval(gTimer);return}const rem=G_SEC-(Date.now()-g.t0)/1000;const e=$("#gt");if(e)e.style.width=Math.max(0,rem/G_SEC*100)+"%";if(rem<=0){clearInterval(gTimer);gAnswer(-1)}},100);
    view.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>gAnswer(+b.dataset.k))}
  const g2=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  g2("#gk",()=>{g.i++;g.phase="q";g.pick=null;renderG();window.scrollTo(0,0)});g2("#gc",()=>gCash(false));g2("#gl",()=>gCash(false,true))};
gAnswer=function(k){const g=gr;if(!g||g.phase!=="q")return;clearInterval(gTimer);const q=g.q[g.i],id=q.it.id,ok=k>=0&&q.opts[k].ok;g.pick=k;record(id,ok);
  if(ok){g.n++;const c0=st.cash;gainCash(PAYSTEP*g.n);g.last=st.cash-c0;g.earned+=g.last;if(st.w[id])heal(id);st.gaunt.redeemed++;st.gaunt.bestStreak=Math.max(st.gaunt.bestStreak,g.n);gainXP(10+g.n*2);sfx.ok(g.n);save();checkQuests();if(g.i>=g.q.length-1)return gCash(true);g.phase="win"}
  else{sfx.no();g.phase="lose";const w=$(".wrap");if(w){w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake")}save()}
  renderG()};
gCash=function(sweep,quiet){const g=gr;gr=null;if(sweep){const c0=st.cash;gainCash(100);g.earned+=st.cash-c0}st.gaunt.best=Math.max(st.gaunt.best,g.earned);if(g.n>=6)st.gaunt.big=true;save();updHud();checkQuests();
  if(quiet)return renderHangar();sfx.win();if(sweep)confetti();
  view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">Bodega 13</div><h1 class="pix" style="font-size:16px;color:var(--gold)">${sweep?"Clean sweep! +$100 bonus":"Run banked"}</h1><div class="score">+$${g.earned}</div><p class="muted" style="margin:0">${g.n} redeemed in a row.</p><button class="btn gold wide" id="ga">Another run</button><button class="btn wide" data-back>Back to the barrio</button></div>`;
  wireBack();$("#ga").onclick=()=>renderHangar()};

/* ---------- 3. Adaptive questions: mostly in your stretch zone, with an occasional harder one ----------
   Flow research: challenge near skill keeps you absorbed; brief bursts of slight overload beat perfectly flat difficulty. */
window.adaptivePick=function(base){const rows=base.map(it=>({it,p:recallP(it.id)}));
  const stretch=shuffle(rows.filter(r=>r.p!=null&&r.p>=.45&&r.p<=.9)),hard=shuffle(rows.filter(r=>r.p!=null&&r.p<.45)).concat(shuffle(rows.filter(r=>r.p==null))),easy=shuffle(rows.filter(r=>r.p!=null&&r.p>.9));
  const out=[],take=a=>{const r=a.shift();if(r)out.push(r.it);return !!r};
  for(let i=0;out.length<8&&i<16;i++){if(i%4===3)take(hard)||take(stretch)||take(easy);else take(stretch)||take(easy)||take(hard)}
  return out.concat(shuffle(base).filter(x=>!out.includes(x)))};
/* Training rooms also bring back up to two due Clinic wounds from other lessons */
const _startTraining=startTraining;
startTraining=function(lid){_startTraining(lid);if(!battle||battle.mode!=="train")return;
  const ghosts=dueWounds().map(id=>IBY[id]).filter(it=>it&&it.lid!==lid).slice(0,2);if(!ghosts.length)return;
  ghosts.forEach(it=>{const at=1+Math.floor(Math.random()*Math.max(1,battle.queue.length-1));battle.queue.splice(at,0,makeQ(it));battle.items.push(it)});renderBattle()};

/* ---------- 4. Scenes where Spanish is the action ---------- */
const SCN={};window.SCN=SCN;
const art=(theme)=>`<canvas class="scene-art" data-theme="${theme}" width="560" height="176" role="img" aria-label="${theme} scene"></canvas>`;
SCN.cafe={theme:"cafe",who:"Don Chepe, el del tinto",title:"El carrito de tinto",pick:3,rounds:[
 {say:"¡Buenas! ¿Qué le provoca?",en:"Hi! What would you like?",ok:"¿Me regala un tinto, por favor?",wrong:[["Dame un tinto.","It works, but it's blunt with a stranger. Colombians soften orders: «¿me regala…?»"],["¿Me regala una tinto, por favor?","Tinto is masculine: un tinto."],["Quiero que me da un tinto.","After «quiero que» you need the subjunctive (dé), and it still sounds like a demand."]],why:"«¿Me regala…?» is the everyday Colombian way to order. It doesn't mean free."},
 {say:"¿Con azúcar o sin azúcar?",en:"With or without sugar?",ok:"Sin azúcar, gracias.",wrong:[["Con no azúcar, gracias.","«Sin» is the word for without."],["Sin la azúcar, gracia.","No article needed, and it's always «gracias»."],["No azúcar, por favor no.","Say «sin azúcar». The rest is a tangle of no's."]],why:"«Sin + noun»: sin azúcar, sin hielo, sin leche."},
 {say:"¿Para tomar aquí o para llevar?",en:"For here or to go?",ok:"Para llevar, por favor.",wrong:[["Por llevar, por favor.","«Para» marks purpose. «Por llevar» doesn't mean to go."],["Para lleva, por favor.","After «para» the verb stays in the infinitive: para llevar."],["A llevar, por favor.","Close, but the set phrase is «para llevar»."]],why:"«Para llevar» is the set phrase for takeout."},
 {say:"Listo, aquí tiene.",en:"Here you go.",ok:"¿Cuánto le debo?",wrong:[["¿Cuánto cuesto?","That asks how much YOU cost."],["¿Cuánto te debo, señor?","You called him señor, so match it with usted: le debo."],["¿Qué es el precio?","Not how anyone asks. Use «¿cuánto es?» or «¿cuánto le debo?»."]],why:"«¿Cuánto le debo?» (how much do I owe you?) is polite and natural."}],
 done(right,n){st.hp=maxHP();if(right===n){st.items.coffee++;gainXP(15);return"¡Qué bien pedido! Full HP, plus a Tinto for later."}gainXP(5*right);return"Here's your tinto anyway. HP fully restored."}};
SCN.parents={theme:"family",who:"",title:"Almuerzo con los papás de Emily",pick:4,ordered:true,rounds:[
 {who:"Doña Rina",say:"¡Bienvenido, mijo! Siga, siga.",en:"Welcome! Come in, come in.",ok:"Mucho gusto, señora Rina. Gracias por recibirme.",wrong:[["¿Qué más, parce?","That's slang for friends, not for your girlfriend's mother."],["Hola, Rina, ¿cómo estás?","First name and tú are too familiar on a first visit. Use señora and usted."],["Encantado de conocerte, suegra.","Too early for «suegra», and «conocerte» is tú."]],why:"Señora + usted + thanking her for having you: respect first."},
 {who:"El papá de Emily",say:"Mucho gusto. Emily nos ha hablado mucho de usted.",en:"Nice to meet you. Emily has told us a lot about you.",ok:"Igualmente, señor. Es un placer conocerlo.",wrong:[["Igualmente, señor. Es un placer conocerte.","«Señor» calls for usted, so it's conocerlo, not conocerte."],["Igual, viejo. ¡Qué chimba!","Far too casual for her dad."],["Igualmente. Soy placer conocerlo.","It's «es un placer», not «soy placer»."]],why:"Match usted all the way through: conocerlo."},
 {who:"Doña Rina",say:"Le hice ajiaco. ¿Le gusta?",en:"I made you ajiaco. Do you like it?",ok:"¡Está delicioso, señora! Muchas gracias.",wrong:[["¡Está deliciosa, señora!","Ajiaco is masculine: delicioso."],["Me gusta muchos.","Gustar agrees with what you like, and here it's «mucho»: me gusta mucho."],["¡Soy delicioso, señora!","That says YOU are delicious."]],why:"How this plate tastes right now takes estar: está delicioso."},
 {who:"El papá de Emily",say:"Bueno, mijo, que le vaya bien. Vuelva pronto.",en:"Well, son, take care. Come back soon.",ok:"Muchas gracias por todo. Que estén muy bien.",wrong:[["Gracias por todo. Que están bien.","A wish after «que» takes the subjunctive: estén."],["Chao, nos pillamos.","Slang for friends. Not for her parents."],["Muchas gracias por todo. Que estés muy bien.","«Estés» is one person, tú. You're saying goodbye to both: estén."]],why:"«Que estén bien» wishes both of them well, with the subjunctive."}],
 done(right,n){st.parentsDay=today();const x=10*right+(right===n?30:0);gainXP(x);if(right===n)gainCash(40);return right===n?"Doña Rina hugs you at the door. They loved you.":"Emily squeezes your hand: «Vas bien, mi amor». Try again tomorrow."}};
function taxiRound(b){const n=b.n,isEl=/^El /.test(n),rest=n.replace(/^(El|La) /,""),dest=isEl?"al "+rest:"a la "+rest;
  return{say:"¡Buenas! ¿Para dónde vamos?",en:"Hi! Where are we headed?",ok:"Lléveme "+dest+", por favor.",
   wrong:[["Llévame "+dest+", parce.","With a taxista you don't know, use usted: lléveme. «Parce» is for friends."],["Lléveme por "+(isEl?"el ":"la ")+rest+", por favor.","«Por» means through or around. For a destination, use «a»."],
    isEl?["Lléveme a el "+rest+", por favor.","a + el always contracts to «al»."]:["Lléveme al "+rest+", por favor.","«Al» is only a + el. With la it stays «a la»."]],why:"«Lléveme a…» with usted is how you give a taxi a destination."}}
const TAXI_STOPS=()=>BUILD.filter(b=>/^(El|La) /.test(b.n)&&(!window.bOpen||bOpen(b))).sort((a,b)=>a.n.localeCompare(b.n));
let sc=null;
window.startScene=function(key,extra){const S=SCN[key];if(!S)return false;let rounds=S.ordered?S.rounds.slice():shuffle(S.rounds).slice(0,S.pick);
  sc={key,S,rounds,i:0,right:0,phase:"q",extra};openScreen(renderScene);return true};
function renderScene(){const s=sc,S=s.S,r=s.rounds[s.i];
  if(s.phase==="end"){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(S.title)}</h1></div>${art(S.theme)}
    <div class="win stack" style="text-align:center"><div class="lbl">${s.right} of ${s.rounds.length} said right</div><p style="margin:0">${esc(s.msg)}</p>${s.extra&&s.extra.after?`<button class="btn gold wide" id="scgo">${esc(s.extra.afterLabel)}</button>`:""}<button class="btn wide" data-back>Back to the barrio</button></div></div>`;
    paintScenes();wireBack();const g=$("#scgo");if(g)g.onclick=()=>{const f=s.extra.after;sc=null;f()};return}
  if(!r.opts)r.opts=shuffle([{t:r.ok,ok:true},...r.wrong.map(([t,w])=>({t,ok:false,w}))]);
  const done=s.phase==="a",who=r.who||S.who;
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${esc(S.title)}</h1>${backBtn("Leave")}</div>${art(S.theme)}
   <div class="win stack"><div class="lbl">${esc(who)} &middot; ${s.i+1} of ${s.rounds.length}</div><div class="q" lang="es">«${esc(r.say)}»</div><div class="small muted">${esc(r.en)}</div>
   <div class="small">What do you say?</div>
   <div class="opts">${r.opts.map((o,k)=>done?`<div class="opt ${o.ok?"ok":k===s.pick?"no":""}" lang="es"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></div>`:`<button class="opt" data-sk="${k}" lang="es"><span class="k">${"ABCD"[k]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
   ${done?`<div class="why ${r.opts[s.pick].ok?"ok":"no"}">${esc(r.opts[s.pick].ok?r.why:r.opts[s.pick].w+" "+r.why)}</div><button class="btn gold wide" id="scn">${s.i+1<s.rounds.length?"Next":"Finish"}</button>`:""}</div></div>`;
  paintScenes();wireBack();
  view.querySelectorAll("[data-sk]").forEach(b=>b.onclick=()=>{s.pick=+b.dataset.sk;const ok=r.opts[s.pick].ok;if(ok){s.right++;sfx.ok(s.right)}else sfx.no();s.phase="a";renderScene()});
  const n=$("#scn");if(n){n.onclick=()=>{s.i++;s.phase="q";s.pick=null;if(s.i>=s.rounds.length){s.phase="end";const x0=st.xp,c0=st.cash;s.msg=S.done(s.right,s.rounds.length);const dx=st.xp-x0,dc=st.cash-c0,got=[dx>0?"+"+dx+" XP":"",dc>0?"+$"+dc:""].filter(Boolean).join(" and ");if(got)s.msg+=" "+got+".";save();updHud()}renderScene()};n.focus()}}
/* Don Álvaro: say where you're going, in Spanish, and he drives you there */
function renderTaxi(){view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">El taxi de Don Álvaro</h1>${backBtn("Leave")}</div>${art("taxi")}
  <div class="win small">Pick where you want to go, then tell Don Álvaro in Spanish. Say it right and he drives you to the door.</div>
  <div class="opts">${TAXI_STOPS().map(b=>`<button class="opt" data-tx="${b.id}"><span class="k" style="background:${b.roof};color:#fff">${esc(b.n.replace(/^(El|La) /,"")[0])}</span><span><b>${esc(b.n)}</b><br><span class="small muted">${esc(b.desc||"")}</span></span></button>`).join("")}</div>
  <button class="btn wide" id="txchat">Just chat with Don Álvaro</button></div>`;paintScenes();wireBack();
  view.querySelectorAll("[data-tx]").forEach(x=>x.onclick=()=>{const b=BUILD.find(q=>q.id===x.dataset.tx);
    let arrived=false;
    SCN.taxi={theme:"taxi",who:"Don Álvaro",title:"Rumbo a "+b.n,pick:1,ordered:true,rounds:[taxiRound(b)],
     done(right,n){arrived=right===n;if(arrived){gainXP(10);return"«¡Listo, llegamos!» Don Álvaro pulls up at the door of "+b.n+"."}return"«¿Cómo así? Dígamelo otra vez.» He didn't catch where to go."}};
    startScene("taxi",{after:()=>arrived?warpTo(b):openScreen(renderTaxi),afterLabel:"Continue"})});
  $("#txchat").onclick=()=>{toWorld();setTimeout(()=>_talkTo(NPCS.find(n=>n.id==="rollins")),50)}}
const _talkTo=talkTo;
talkTo=function(n){if(n&&n.id==="rollins"){openScreen(renderTaxi);return}
  if(n&&n.id==="boone"&&st.parentsDay!==today()&&Object.keys(st.seen).length>=10){dialog([{who:"Emily",t:"¡Amor! Mis papás nos invitaron a almorzar. ¿Vamos? Remember: usted with my parents."}],()=>startScene("parents"));return}
  return _talkTo(n)};

/* ---------- 5. The shop opens up as you level: a few items per shelf at first, more each level ---------- */
const _renderShop=renderShop;
renderShop=function(){_renderShop.apply(this,arguments);const lv=level(st.xp),lim=4+2*lv;
  view.querySelectorAll(".shopgrid").forEach(g=>{let shown=0,hidden=0;[...g.querySelectorAll(":scope > .prod")].forEach(c=>{if(c.classList.contains("on")||c.querySelector(".pown"))return;if(shown<lim)shown++;else{c.remove();hidden++}});
    if(hidden)g.insertAdjacentHTML("beforeend",`<div class="prod lockcard"><div class="pb"><b class="pn">${hidden} more coming</b><div class="pd">New stock arrives as you level up. More at level ${lv+1}.</div></div></div>`)});
  const cb=view.querySelector('[data-buy="c:box"]');if(cb){const card=cb.closest(".prod"),left=CARE_EVERY-(st.careEarn%CARE_EVERY);
    card.querySelector(".pd").textContent="Earned, not bought. One opens every "+CARE_EVERY+" right answers, and every level up. Next one in "+left+" right answer"+(left===1?"":"s")+".";
    card.querySelector(".pf").innerHTML=`<div class="bar gold" style="width:100%" aria-label="Care package progress"><i style="width:${((st.careEarn%CARE_EVERY)/CARE_EVERY*100).toFixed(0)}%"></i></div>`}};

/* ---------- 6. Scene art, listening, recall first, accent keys ---------- */
const THEME_BY_CH={19:"family",0:"family",22:"church",17:"church",20:"studio",11:"base",12:"travel",18:"cafe"};
function themeFor(text,ch){if(ch!=null&&THEME_BY_CH[ch])return THEME_BY_CH[ch];const t=(text||"").toLowerCase();
  if(/liturgia|iglesia|vela|rezar|dios|padre juan|pascua/.test(t))return"church";if(/canción|coro|grabar|mezcla|estudio|micrófono|beat|letra/.test(t))return"studio";
  if(/arepa|ajiaco|cena|almuerzo|papás|suegr|sobremesa|bandeja|emily|familia/.test(t))return"family";if(/tinto|café|cafetería|panader/.test(t))return"cafe";
  if(/taxi|bus|metro|medellín|playa|viaje|aeropuerto/.test(t))return"travel";if(/turno|base|sargento|servidor|computador/.test(t))return"base";return"plaza"}
window.paintScenes=function(){view.querySelectorAll("canvas.scene-art").forEach(c=>drawScene(c,c.dataset.theme))};
function drawScene(c,theme){const g=c.getContext("2d"),W=c.width,H=c.height,t=STILL.matches?0:performance.now();
  const R=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()},E=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
  const P=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
  g.clearRect(0,0,W,H);
  if(theme==="family"||theme==="cafe"){R(0,0,W,H,0,"#3a2419");R(0,0,W,110,0,"#4a2e20");R(40,18,110,76,10,"#1e293b");R(46,24,98,64,8,"#f2a65a");R(46,24,98,30,8,"#e9796f");R(93,18,4,76,0,"#3a2419");
    R(20,118,W-40,58,10,"#7a4a2e");R(20,118,W-40,8,6,"#94603c");
    if(theme==="family"){E(200,116,40,9,"#f1ece2");E(200,112,30,8,"#f2c94c");E(290,116,34,9,"#f1ece2");E(290,110,24,10,"#c9802a");E(290,106,16,4,"#f6e7a8")}
    else{R(250,36,140,70,12,"#b8402f");R(268,50,104,34,8,"#26262e");R(244,30,152,12,6,"#f2b72f")}
    R(390,96,24,22,6,"#f1ece2");R(412,102,8,10,4,"#f1ece2");const s=Math.sin(t/500)*4;E(398+s,82,4,9,"rgba(255,255,255,.35)");E(406-s,70,3,8,"rgba(255,255,255,.25)");
    R(470,80,10,38,3,"#f6e7c8");E(475,74-Math.abs(Math.sin(t/180))*2,5,9,"#f2b72f")}
  else if(theme==="church"){R(0,0,W,H,0,"#21161d");P([[180,176],[180,60],[280,14],[380,60],[380,176]],"#3a2430");R(240,40,80,100,40,"#e0b54a");R(250,50,60,86,30,"#7a3b1c");E(280,82,14,16,"#f2d998");R(266,100,28,30,8,"#9b2c2c");
    [110,140,420,450].forEach((x,i)=>{R(x,100,12,56,4,"#f6e7c8");E(x+6,94-Math.abs(Math.sin(t/200+i))*2,6,10,"#f2b72f")});R(0,154,W,22,0,"#2c1d24")}
  else if(theme==="studio"){R(0,0,W,H,0,"#16122b");R(400,16,130,84,10,"#24204f");E(480,46,14,14,"#f6e7a8");E(472,42,12,12,"#24204f");[30,74,118,162].forEach(x=>R(x,24,36,52,6,"#24204f"));
    R(20,120,W-40,56,10,"#2a2042");R(230,44,120,70,10,"#3b3680");R(238,52,104,54,6,"#0e0c1c");for(let i=0;i<22;i++){const h=8+Math.abs(Math.sin(t/300+i*.7))*30;R(246+i*4.5,79-h/2,3,h,1.5,i%2?"#5cb8f0":"#f0607a")}
    R(150,64,6,56,3,"#9aa3b5");R(142,44,22,26,10,"#cbd5e1");R(136,118,34,5,2,"#9aa3b5")}
  else if(theme==="clinic"){R(0,0,W,H,0,"#dfe6ee");R(0,124,W,52,0,"#b9c6d4");R(40,26,90,70,10,"#a9cde9");R(84,26,4,70,0,"#dfe6ee");R(200,30,60,60,12,"#c0392b");R(224,40,12,40,3,"#f6f4ee");R(210,54,40,12,3,"#f6f4ee");
    R(320,90,190,40,12,"#f6f4ee");R(320,84,60,18,8,"#9ec9e8");R(330,130,10,30,3,"#9aa3b5");R(490,130,10,30,3,"#9aa3b5");R(420,40,8,50,3,"#9aa3b5");R(404,30,40,26,6,"#e8eef7")}
  else if(theme==="base"){R(0,0,W,H,0,"#101b2e");R(0,130,W,46,0,"#1a2740");[40,120].forEach((x,r)=>{R(x,24,70,110,8,"#26334b");for(let i=0;i<5;i++){R(x+10,36+i*18,50,10,3,"#0e1524");const on=(Math.floor(t/400)+i+r)%3!==0;E(x+18,41+i*18,3,3,on?"#3fcf8e":"#f0607a");E(x+28,41+i*18,3,3,"#5cb8f0")}});
    R(260,110,280,66,10,"#34405a");R(290,50,90,56,8,"#4a5876");R(296,56,78,44,5,"#2a78b8");R(400,50,90,56,8,"#4a5876");R(406,56,78,44,5,"#17604a");R(500,96,22,16,5,"#f1ece2")}
  else if(theme==="taxi"||theme==="travel"){R(0,0,W,H,0,"#4f86c6");P([[0,120],[120,40],[250,110],[380,30],[560,100],[560,176],[0,176]],"#2f7a55");P([[0,140],[160,80],[300,130],[460,70],[560,120],[560,176],[0,176]],"#3e9466");
    g.strokeStyle="rgba(255,255,255,.6)";g.lineWidth=2;g.beginPath();g.moveTo(0,50);g.lineTo(W,26);g.stroke();const gx=((t/30)%(W+60))-30;R(gx-14,42-gx/W*24,28,20,6,"#f2b72f");R(gx-9,46-gx/W*24,18,9,3,"#26262e");
    R(0,150,W,26,0,"#3a3f4a");if(theme==="taxi"){R(200,118,150,40,14,"#f2c230");R(232,100,86,30,12,"#f2c230");R(240,106,32,20,5,"#a9cde9");R(280,106,32,20,5,"#a9cde9");E(230,158,14,14,"#26262e");E(320,158,14,14,"#26262e");R(262,94,26,8,3,"#26262e")}}
  else{R(0,0,W,H,0,"#4f86c6");R(0,110,W,66,0,"#d8c8b8");[[40,"#c9a227"],[180,"#b8402f"],[320,"#4a6fa5"],[440,"#3d7a4f"]].forEach(([x,col])=>{R(x,40,110,80,8,col);R(x-6,34,122,14,6,"#7a4a2e");R(x+38,78,34,42,14,"#4a2f1c");[[x+12,58],[x+80,58]].forEach(([wx,wy])=>R(wx,wy,20,18,4,"#a9cde9"))});E(500,30,20,20,"#f6e7a8")}}
let recallFirst=localStorage.getItem("hz_recall")==="1";
function enhance(){const q=view.querySelector(".slab, .q"),opts=view.querySelector(".opts");
  if(q&&opts&&!view.querySelector(".acc-tools")&&!sc&&typeof battle!=="undefined"&&battle&&battle.active&&battle.phase==="q"){
    const it=battle.queue[battle.i]&&battle.queue[battle.i].it,theme=themeFor(q.textContent,it&&it.ch);
    /* battles already show an illustrated arena; the scene picture goes only where there is none */
    const pic=view.querySelector(".arena")?"":art(theme);
    q.insertAdjacentHTML("beforebegin",`${pic}<div class="acc-tools row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" id="rfTog" aria-pressed="${recallFirst}">Recall first: ${recallFirst?"on":"off"}</button></div>`);paintScenes();
    const hideOpts=on=>{const answered=!view.querySelector(".opts button.opt");if(answered)on=false;opts.style.visibility=on?"hidden":"";let rv=view.querySelector("#rfShow");
      if(on&&!rv){opts.insertAdjacentHTML("beforebegin",`<button type="button" class="btn wide" id="rfShow">Say it in your head, then show the choices</button>`);rv=view.querySelector("#rfShow");rv.onclick=()=>{opts.style.visibility="";rv.remove()};rv.focus()}else if(!on&&rv)rv.remove()};
    hideOpts(recallFirst);
    view.querySelector("#rfTog").onclick=e=>{recallFirst=!recallFirst;localStorage.setItem("hz_recall",recallFirst?"1":"0");e.target.textContent="Recall first: "+(recallFirst?"on":"off");e.target.setAttribute("aria-pressed",recallFirst);hideOpts(recallFirst)}}
  view.querySelectorAll("input.ans,input[type=text],textarea:not(.save-code)").forEach(inp=>{if(inp.dataset.accents||inp.id==="bkin")return;inp.dataset.accents=1;
    const bar=document.createElement("div");bar.className="accbar";bar.setAttribute("aria-label","Accent keys");
    "á é í ó ú ü ñ ¿ ¡".split(" ").forEach(ch=>{const b=document.createElement("button");b.type="button";b.className="btn sm";b.textContent=ch;b.setAttribute("aria-label","Type "+ch);
      b.addEventListener("pointerdown",e=>e.preventDefault());b.onclick=()=>{const s=inp.selectionStart??inp.value.length,en=inp.selectionEnd??s;inp.value=inp.value.slice(0,s)+ch+inp.value.slice(en);inp.focus();inp.setSelectionRange(s+1,s+1);inp.dispatchEvent(new Event("input",{bubbles:true}))};bar.appendChild(b)});
    inp.after(bar)})}
new MutationObserver(()=>{try{enhance()}catch(e){}}).observe(view,{childList:true,subtree:true});
})();

