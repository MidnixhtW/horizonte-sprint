/* p122_suerte (s122, Método Parche): 🎲 La suerte costeña. In-game coins only (st.cash); no real money, no purchases.
   Four chance games and a records page, each wrapped in Spanish you have to understand. A miss never costs learning progress.
   1. 🎟 El chance: daily 2-digit lottery. Pick a number from Spanish number words, confirm what the lotero wrote down, then the draw
      happens right away in the same session (lotero announces «¡Cayó el …!»): no "come back tomorrow" hook. First ticket of the day free,
      up to 3 a day (extras 5 coins). Odds: both digits 1% (300 coins), one digit 18% (12 coins). Coins only. Every roll goes through HZprd.
   2. 🪙 Raspa y gana: 6-spot scratch card. One press scratches the whole card at once (no cell-by-cell suspense). Win 22% (three equal
      words); a loss shows six different words, so no near-misses. Before the prize shows you pick the winning word's meaning from 3 Spanish
      options (prize is paid either way).
   3. 🁫 Dominó con apuesta: vs Baye. Tier 0 is friendly (no coins), tiers 1-3 stake 5/10/20 coins, chosen by the player only.
      5 turns: a Spanish taunt, 3 Spanish replies (you speak usted to Baye). Every tile is a fixed 50/50 roll that never depends on your
      reply, so a Spanish miss can't cost coins. 3 tiles win.
   4. 🌟 Sorpresas callejeras: window.HZsuerte123.surprise(), eight street events; the auto-timer lights a chip next to #hCash.
   State: st.p122.suerte. Reporting: HZbr90.ans("su:"+id, ...) and HZbus "p122" (mod "suerte"). Test hook: window.HZp122_suerte_test. */
(function(){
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
const KEYS="abcd",CH_COST=5,CH_MAX=3,CH_ONE=12,CH_JP=300,CH_P1=.18,CH_PJ=.01,SC_COST=5,SC_P=.22,SC_MAX=3,DM_TIERS=[0,5,10,20],DM_TURNS=5,DM_WIN=3,DM_TILE=.5;
const SU={on:false,back:null,opt:null,nopt:0,t0:0};
/* ---------- plumbing ---------- */
const S=()=>{st.p122=st.p122||{};const d=st.p122.suerte=st.p122.suerte||{};
  const z={tk:[],tDay:"",tN:0,ticketsN:0,settled:0,wins:0,jp:0,one:0,best:0,spent:0,won:0,scN:0,scW:0,scBig:0,scSpent:0,scWon:0,scDay:"",scFree:false,bonus:0,
    dmN:0,dmW:0,dmNet:0,surN:0,karma:0,seen:{},chip:false,ev:{}};
  for(const k in z)if(d[k]===undefined)d[k]=z[k];return d};
const suToday=()=>{try{return today()}catch(_){return new Date().toISOString().slice(0,10)}};
const suSave=()=>{try{save()}catch(_){}};
const suE=t=>{try{return esc(t)}catch(_){return String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c])}};
const suVM=()=>{try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return window.HZvm88||{}};
const suPlay=t=>{try{if(t&&suVM()[String(t).trim()]&&window.HZplaySeq)window.HZplaySeq([t])}catch(_){}};
/* every chance roll goes through HZprd; Math.random is only the fallback when the shared PRD is missing */
const R=(k,p)=>{try{if(window.HZprd)return !!HZprd(k,p)}catch(_){}return Math.random()<p};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cash=()=>Math.max(0,(typeof st!=="undefined"&&st.cash)||0);
/* coins move only here: never below zero, no multipliers (so the odds shown are the odds played) */
function suCash(n){n=Math.round(n);const b=cash();st.cash=Math.max(0,b+n);try{updHud()}catch(_){}suSave();return st.cash-b}
const pct=x=>(Math.round(x*1000)/10)+"%";
function nowOdds(k,p){try{return window.HZprdChance?pct(HZprdChance(k,p)):pct(p)}catch(_){return pct(p)}}

/* ---------- Spanish numbers ---------- */
const NU=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const NT=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
const numES=n=>{n=((n%100)+100)%100;return n<30?NU[n]:NT[Math.floor(n/10)]+(n%10?" y "+NU[n%10]:"")};
const dg=n=>(n<10?"0":"")+n;
const PR=["mil","dos mil","tres mil","cuatro mil","cinco mil"];

/* ---------- learning report ---------- */
function suAns(id,ok,n,pillar,chunk){const d=S(),t=suToday(),k="su:"+id;
  const kind=d.seen[id]&&d.seen[id]<t?"cold":"recent";if(!d.seen[id])d.seen[id]=t;
  let ms=null;try{if(SU.t0)ms=Math.max(0,Date.now()-SU.t0)}catch(_){}
  try{window.HZbr90&&HZbr90.ans(k,1,!!ok,kind,n||0)}catch(_){}
  try{window.HZbus&&HZbus.emit("p122",{mod:"suerte",pillar:pillar||"reflejo",ok:!!ok,ms,chunk:chunk||null,dialect:"costeno",said:false})}catch(_){}
  suSave();return kind}

/* ================= 🎟 EL CHANCE ================= */
function tDay(){const d=S(),t=suToday();if(d.tDay!==t){d.tDay=t;d.tN=0}return d}
const chOther=x=>{let y;do{y=Math.floor(Math.random()*10)}while(y===x);return y};
function chOptions(){const s=new Set();while(s.size<4)s.add(Math.floor(Math.random()*100));return[...s]}
function chVerify(n){const a=Math.floor(n/10),b=n%10,c=new Set([n]);const sw=b*10+a;if(sw!==n)c.add(sw);
  while(c.size<3)c.add(Math.random()<.5?(a*10+chOther(b)):(chOther(a)*10+b));return shuf([...c])}
function chCost(){const d=tDay();return d.tN===0||d.bonus>0?0:CH_COST}
function chBuy(n){const d=tDay();if(d.tN>=CH_MAX&&!(d.bonus>0))return{err:"max"};const cost=chCost();if(cost>cash())return{err:"cash"};
  if(d.tN>0&&d.bonus>0)d.bonus--;if(cost)suCash(-cost);d.tk.push({day:suToday(),n,cost});d.tN++;d.ticketsN++;d.spent+=cost;suSave();return{ok:true,cost,free:cost===0}}
/* s126: every bought ticket is drawn in the same session (old saves may still hold tickets from an earlier day) */
const chPending=()=>S().tk.slice();
/* the draw: HZprd decides jackpot (both digits) then one digit; the winning number is built to match that outcome */
function chSettle(tk){const d=S(),a=Math.floor(tk.n/10),b=tk.n%10;
  const jp=R("su_ch_jp",CH_PJ),one=!jp&&R("su_ch_one",CH_P1);let da,db;
  if(jp){da=a;db=b}else if(one){if(Math.random()<.5){da=a;db=chOther(b)}else{da=chOther(a);db=b}}else{da=chOther(a);db=chOther(b)}
  const win=da*10+db,match=jp?2:one?1:0,coins=jp?CH_JP:one?CH_ONE:0,rare="";   /* chance pays coins only */
  if(coins)suCash(coins);
  d.tk=d.tk.filter(x=>x!==tk);d.settled++;d.won+=coins;if(match)d.wins++;if(jp)d.jp++;else if(one)d.one++;if(coins>d.best)d.best=coins;suSave();
  return{n:tk.n,win,match,coins,rare,jackpot:!!jp}}
let CH=null;
function chanceScreen(){const d=tDay(),pend=chPending();
  if(CH&&CH.step==="verify")return chVerifyView();
  if(CH&&CH.step==="draw")return chDrawView();
  if(CH&&CH.step==="res")return chResView();
  if(pend.length){CH={step:"draw",tk:pend[0],picked:null};return chDrawView()}
  const left=CH_MAX-d.tN,free=d.tN===0,cost=chCost(),can=(left>0||d.bonus>0)&&cost<=cash();
  let body=`<div class="lbl">🎟 El chance</div><p>«¡Hoy hay chance! Escoge tu número y ahí mismo cae la suerte.»</p><div class="small muted">The daily lottery: pick a number, the draw happens right away.</div>
   <div class="small">${free?"Tu primer chance de hoy es <b>gratis</b>.":"Chances hoy: "+d.tN+"/"+CH_MAX+(d.bonus>0?" · chances gratis: "+d.bonus:left>0?" · otro cuesta $"+CH_COST:" · ya jugaste los de hoy")}</div>
   ${d.tk.length?`<div class="small muted">Esperando el sorteo: ${d.tk.map(x=>dg(x.n)).join(", ")}</div>`:""}
   <button class="btn gold wide" id="suBuy"${can?"":" disabled"}>${can?(free?"🎟 Jugar mi chance gratis":"🎟 Otro chance · $"+CH_COST):"Ya jugaste los de hoy"}</button>
   <div class="small muted hz-nogl">Premios: un número = $${CH_ONE} · los dos = $${CH_JP}. Solo monedas. Promedio ${pct(CH_P1)} y ${pct(CH_PJ)}.</div>`;
  suFrame("🎟 El chance",body,suHome);const b=view.querySelector&&view.querySelector("#suBuy");if(b)b.onclick=()=>{CH={step:"pick",opts:chOptions()};chPickView()}}
function chPickView(){const o=CH.opts;
  suFrame("🎟 El chance",`<div class="lbl">Escoge tu número</div><p>Lee los números en palabras y escoge uno.</p><div class="opts">${o.map((n,i)=>suOpt(i,numES(n))).join("")}</div>
   <button class="btn sm" id="suMore">🔀 Otros números</button>`,chanceScreen);
  suBindOpts(o.length,i=>{CH={step:"verify",n:o[i],opts:chVerify(o[i]),done:false};chVerifyView()});
  const m=view.querySelector&&view.querySelector("#suMore");if(m)m.onclick=()=>{CH.opts=chOptions();chPickView()}}
function chVerifyView(){const w=numES(CH.n);suPlay("Anoto el "+w);
  suFrame("🎟 El chance",`<div class="lbl">El lotero anota tu número</div><p>«Anoto el <b>${suE(w)}</b>. ¿Cómo queda en el papel?»</p><div class="small muted">The lotero writes it down: which digits match the words?</div>
   <div class="opts">${CH.opts.map((n,i)=>suOpt(i,dg(n))).join("")}</div>`,chanceScreen);
  suBindOpts(CH.opts.length,i=>{const ok=CH.opts[i]===CH.n;suAns("num:"+CH.n,ok,CH.opts.length,"oido","Anoto el "+w);
    const r=chBuy(CH.n);CH={step:"bought",ok,r,n:CH.n};chBoughtView()})}
function chBoughtView(){const r=CH.r,w=numES(CH.n);
  suFrame("🎟 El chance",`<div class="lbl">${CH.ok?"¡Eso es!":"Casi: así se escribe"}</div><p>Tu chance: <b>${dg(CH.n)}</b> = ${suE(w)}.</p>
   <div class="small muted">${r.ok?(r.free?"Gratis hoy. ":"Costó $"+r.cost+". ")+"¡Ahora el sorteo!":"No se pudo comprar ("+r.err+")."}</div><button class="btn gold wide" id="suOk">${r.ok?'Al sorteo <kbd class="key174b">A</kbd>':"Listo"}</button>`,suHome);
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{const pend=chPending();if(r.ok&&pend.length){CH={step:"draw",tk:pend[pend.length-1],picked:null};return chDrawView()}CH=null;suHome()}}
function chDrawView(){const tk=CH.tk;
  if(!CH.res){const r=chSettle(tk);CH.res=r;CH.opts=shuf([r.win,...chVerify(r.win).filter(x=>x!==r.win)]).slice(0,3);if(!CH.opts.includes(r.win))CH.opts[0]=r.win;CH.opts=shuf(CH.opts)}
  const r=CH.res,w=numES(r.win),line="¡Cayó el "+w+"!";suPlay(line);
  suFrame("🎟 El chance",`<div class="lbl">Sorteo del chance</div><p>El lotero grita: «<b>${suE(line)}</b>»</p><div class="small muted">Which number fell? Pick the digits.</div>
   <div class="opts">${CH.opts.map((n,i)=>suOpt(i,dg(n))).join("")}</div>`,suHome);
  suBindOpts(CH.opts.length,i=>{suAns("cayo:"+r.win,CH.opts[i]===r.win,CH.opts.length,"oido",line);CH.step="res";CH.hit=CH.opts[i]===r.win;chResView()})}
function chResView(){const r=CH.res,t=CH.tk;let head,en;
  if(r.jackpot){head="¡PREMIO MAYOR!";en="Both digits!"}else if(r.match){head="¡Acertaste un número!";en="One digit matched."}else{head="Esta vez no cayó";en="No match this time."}
  const from=cash()-r.coins;
  suFrame("🎟 El chance",`${r.jackpot?'<div class="su123-banner">¡PREMIO MAYOR!</div>':""}<div class="lbl">${head}</div>
   <p>Tu número: <b>${dg(t.n)}</b> · Cayó el <b>${dg(r.win)}</b> (${suE(numES(r.win))}).</p><div class="small muted">${en}${CH.hit?"":" · Cayó el "+suE(numES(r.win))+": así se lee."}</div>
   ${r.coins?`<p class="pix" style="font-size:15px">+$${r.coins} → $<span id="su123coins">${cash()}</span></p>`:""}
   <button class="btn gold wide" id="suOk">Seguir</button>`,suHome);
  if(r.jackpot)suJuice();else if(r.match){try{sfx.ok(1)}catch(_){}}
  if(r.coins)suRoll("su123coins",from,cash());
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{CH=null;chanceScreen()}}

/* ================= 🪙 RASPA Y GANA ================= */
const WORDS=[{w:"arepa",e:"🫓",d:"Una masa de maíz asada"},{w:"mango",e:"🥭",d:"Una fruta dulce y amarilla"},{w:"gallo",e:"🐓",d:"El animal que canta al amanecer"},
  {w:"playa",e:"🏖️",d:"Arena y mar para pasear"},{w:"coco",e:"🥥",d:"Fruta con agua por dentro"},{w:"bus",e:"🚌",d:"El carro grande para muchos pasajeros"},
  {w:"pescado",e:"🐟",d:"Lo que sacan del mar los pescadores"},{w:"sol",e:"☀️",d:"La estrella que da luz y calor"}];
const PRIZE={chico:{n:"un premio chiquito",c:20},medio:{n:"un premio mediano",c:40},grande:{n:"el premio grande",c:100}};
function scGen(){const win=R("su_scr_win",SC_P);let cells,w=null,prize=null;
  if(win){const W=pick(WORDS);w=W;cells=shuf([W,W,W,...shuf(WORDS.filter(x=>x!==W)).slice(0,3)]);
    prize=R("su_scr_big",.05)?"grande":R("su_scr_mid",.25)?"medio":"chico"}
  else cells=shuf(WORDS).slice(0,6);                     /* six different words: no pairs, so no near-misses */
  return{cells,win:!!win,word:w,prize,rev:[0,0,0,0,0,0],step:"scratch",opts:null}}
function scBuy(){const d=S(),t=suToday();if(d.scDay!==t){d.scDay=t;d.scFree=false;d.scT=0}
  if((d.scT|0)>=SC_MAX)return{err:"max"};   /* s154: 3 cards a day like El chance; each card is worth a little more than it costs, so no cap meant a coin printer */
  const free=!d.scFree,cost=free?0:SC_COST;if(cost>cash())return{err:"cash"};if(cost)suCash(-cost);else d.scFree=true;
  d.scT=(d.scT|0)+1;d.scN++;d.scSpent+=cost;suSave();return{ok:true,cost,free}}
function scMeaning(card){const W=card.word,o=shuf([W,...shuf(WORDS.filter(x=>x!==W)).slice(0,2)]);return o}
function scPay(card){const p=PRIZE[card.prize],d=S();suCash(p.c);d.scW++;d.scWon+=p.c;if(card.prize==="grande")d.scBig++;if(p.c>d.best)d.best=p.c;suSave();return p.c}
let SC=null;
function scratchHome(){const d=S(),t=suToday(),free=!(d.scDay===t&&d.scFree),left=SC_MAX-(d.scDay===t?d.scT|0:0),can=left>0&&(free||cash()>=SC_COST);
  suFrame("🪙 Raspa y gana",`<div class="lbl">🪙 Raspa y gana</div><p>«Raspa la tarjeta: tres palabras iguales y ganas.»</p><div class="small muted">Scratch the card; three equal words win.</div>
   <div class="small">${left<=0?"Ya raspaste las 3 tarjetas de hoy. Mañana hay más.":free?"Tu primera tarjeta de hoy es <b>gratis</b>.":"Tarjetas hoy: "+(SC_MAX-left)+"/"+SC_MAX+" · otra cuesta $"+SC_COST+"."}</div>
   <button class="btn gold wide" id="suBuy"${can?"":" disabled"}>${can?(free?"🪙 Tarjeta gratis":"🪙 Tarjeta · $"+SC_COST):left<=0?"Ya raspaste las de hoy":"Sin monedas por ahora"}</button>
   <div class="small muted hz-nogl">Premios: $20 · $40 · $100. Promedio ${pct(SC_P)} de las tarjetas ganan.</div>`,suHome);
  const b=view.querySelector&&view.querySelector("#suBuy");if(b)b.onclick=()=>{const r=scBuy();if(!r.ok)return scratchHome();SC=scGen();scratchView()}}
function scratchView(){const c=SC,n=c.rev.filter(Boolean).length;
  if(c.step==="meaning")return scMeaningView();
  if(c.step==="done")return scDoneView();
  const cells=c.cells.map((x,i)=>`<button class="btn su123-cell${c.rev[i]?" on":""}" data-c="${i}" ${c.rev[i]?"":`aria-label="Raspar ${i+1}"`}>${c.rev[i]?`<span class="su123-e">${x.e}</span><span>${x.w}</span>`:"⬜ raspa"}</button>`).join("");
  suFrame("🪙 Raspa y gana",`<div class="lbl">Raspa la tarjeta</div><div class="su123-grid">${cells}</div><div class="small muted"><span class="p130kb">Un toque raspa toda la tarjeta.</span><span class="p130pd">Presiona A en una casilla: raspa toda la tarjeta.</span> One press scratches the whole card.</div>`,scratchHome);
  const all=view.querySelectorAll?view.querySelectorAll("[data-c]"):[];
  [].forEach.call(all,b=>b.onclick=()=>scScratch(+b.dataset.c));
  const next=c.rev.indexOf(0),f=view.querySelector&&view.querySelector('[data-c="'+next+'"]');if(f&&f.focus)f.focus()}
function scScratch(i){const c=SC;if(!c||c.rev[i])return;c.rev=c.rev.map(()=>1);try{sfx.tap()}catch(_){}   /* whole card at once: no partial-match suspense */
  if(c.rev.every(Boolean)){c.step=c.win?"meaning":"done";if(c.win)c.opts=scMeaning(c)}scratchView()}
function scMeaningView(){const c=SC,W=c.word;
  suFrame("🪙 Raspa y gana",`<div class="lbl">¡Tres iguales: ${W.e} ${W.w}!</div><p>Antes de ver el premio: ¿qué significa <b>${W.w}</b>?</p>
   <div class="opts">${c.opts.map((x,i)=>suOpt(i,x.d)).join("")}</div>`,scratchHome);
  suBindOpts(c.opts.length,i=>{const ok=c.opts[i]===W;suAns("scr:"+W.w,ok,c.opts.length,"reflejo",W.w);c.ok=ok;c.paid=scPay(c);c.step="done";scratchView()})}
function scDoneView(){const c=SC;let body;
  if(c.win){const p=PRIZE[c.prize],from=cash()-c.paid;
    body=`${c.prize==="grande"?'<div class="su123-banner">¡PREMIO MAYOR!</div>':""}<div class="lbl">¡Ganaste ${p.n}!</div>
     <p>${c.ok?"¡Bien! ":"Así se dice: "}<b>${c.word.w}</b> = ${suE(c.word.d.toLowerCase())}.</p><p class="pix" style="font-size:15px">+$${c.paid} → $<span id="su123coins">${cash()}</span></p>`}
  else body=`<div class="lbl">Esta vez no hubo tres iguales</div><p>Seis palabras distintas: ${c.cells.map(x=>x.e+" "+x.w).join(" · ")}.</p><div class="small muted">No win this time. The next card is a fresh draw.</div>`;
  suFrame("🪙 Raspa y gana",body+`<button class="btn gold wide" id="suOk">Seguir</button>`,scratchHome);
  if(c.win){if(c.prize==="grande")suJuice();else{try{sfx.ok(1)}catch(_){}}suRoll("su123coins",cash()-c.paid,cash())}
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{SC=null;scratchHome()}}

/* ================= 🁫 DOMINÓ CON APUESTA ================= */
const TAUNTS=[
 {t:"Mijo, hoy te voy a dejar sin fichas.",c:["¡Eso lo veremos, Baye!","Hoy hace mucho calor.","No, el bus ya pasó."],why:"Baye presume que va a ganar; respondes con humor."},
 {t:"Ese doble seis es mío, ¿oíste?",c:["Tranquilo, el seis es suyo… por ahora.","Sí, mañana voy a la playa.","El agua está muy fría."],why:"Baye reclama una ficha; le sigues el juego."},
 {t:"Juegas más lento que una tortuga en Bocagrande.",c:["Es que estoy pensando, Baye, no me apure.","Me gusta mucho el mango.","Son las cinco de la tarde."],why:"Se burla de que juegas despacio."},
 {t:"¿Vas a jugar o vas a mirar las fichas?",c:["¡Ya juego, ya juego, no me afane!","Compré tres arepas.","Está lloviendo afuera."],why:"Baye te pide que juegues ya."},
 {t:"Con esa cara de susto, ya perdiste.",c:["¿Susto yo? Mírese usted, Baye.","Queda a dos cuadras de aquí.","Mi mamá está bien, gracias."],why:"Dice que tienes miedo; respondes con picardía."},
 {t:"Ajá, ¿y esa jugada quién te la enseñó?",c:["Me la enseñó el mejor: yo mismo.","Dos mil pesos, por favor.","Hasta luego, buenas noches."],why:"Pregunta quién te enseñó; respondes con orgullo."},
 {t:"Dime la verdad, ¿tú sí sabes jugar dominó?",c:["Un poquito, pero hoy le gano.","Es muy lejos de aquí.","Tengo mucha sed."],why:"Baye duda de ti; contestas con confianza."},
 {t:"Si pierdes, hoy te toca lavar los platos.",c:["Hecho, pero si gano los lava usted.","El gallo canta temprano.","Vamos a la plaza."],why:"Baye te propone una apuesta en broma: aceptas el reto."},
 {t:"¡Capicúa! Mijo, cerré por los dos lados.",c:["¡Ay, Baye, qué suerte la suya!","Voy a comprar pan en la tienda.","Mi cuarto queda arriba."],why:"«Capicúa»: la última ficha cierra el juego por las dos puntas. Le reconoces la jugada a Baye."},
 {t:"¡Se trancó! Nadie puede jugar, a contar puntos.",c:["Bueno, contemos. ¡A ver quién tiene menos!","Me gusta el jugo de mango.","El bus sale a las ocho."],why:"«Se trancó»: el juego se bloquea y gana quien tenga menos puntos en la mano."}];
function dmStart(tier){const stake=DM_TIERS[tier]||0;if(stake>cash())return{err:"cash"};if(stake)suCash(-stake);
  const q=shuf(TAUNTS.map((x,i)=>i)).slice(0,DM_TURNS).map(i=>{const x=TAUNTS[i],o=shuf([0,1,2]);return{i,t:x.t,why:x.why,c:o.map(k=>x.c[k]),ok:o.indexOf(0)}});
  return{stake,q,t:0,me:0,baye:0,log:[],done:false}}
function dmReply(g,idx){const x=g.q[g.t],ok=idx===x.ok;   /* the tile roll never looks at ok: a Spanish miss can't cost coins */
  const tile=R("su_dom_tile",DM_TILE)?"me":"baye";
  if(tile==="me")g.me++;else g.baye++;g.log.push({ok,tile});g.t++;
  if(g.t>=DM_TURNS||g.me>=DM_WIN||g.baye>=DM_WIN)g.done=true;return{ok,tile,done:g.done}}
function dmEnd(g){const win=g.me>g.baye,d=S();if(win&&g.stake)suCash(g.stake*2);d.dmN++;if(win)d.dmW++;d.dmNet+=win?g.stake:-g.stake;
  if(win&&g.stake>d.best)d.best=g.stake;suSave();return{win,delta:win?g.stake:-g.stake}}
let DM=null;
function dominoHome(){suFrame("🁫 Dominó con apuesta",`<div class="lbl">📱 Dominó por videollamada con Baye</div><p>«Ven, mijo, juguemos una partida. ¿Cuánto apuestas?»</p><div class="small muted">Dominoes with Baye: answer his taunts (in usted). Tiles are pure luck; betting is your choice only.</div>
   <div class="opts">${DM_TIERS.map((s,i)=>`<button class="opt" data-t="${i}"${s>cash()?" disabled":""}><span class="k">${KEYS[i].toUpperCase()}</span><span class="c108">${s?"Apuesta "+i+": $"+s:"Amistoso: sin monedas"}</span></button>`).join("")}</div>
   <div class="small muted hz-nogl">Gana quien junte ${DM_WIN} fichas de ${DM_TURNS}. Cada ficha es pura suerte (50/50), aciertes o no: ${pct(dmP())} de ganar la partida.</div>`,suHome);
  suBindOpts(DM_TIERS.length,i=>{if(DM_TIERS[i]>cash())return;const g=dmStart(i);if(g.err)return;DM=g;dominoView()})}
function dmP(){const p=DM_TILE,C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r};let s=0;for(let k=DM_WIN;k<=DM_TURNS;k++)s+=C(DM_TURNS,k)*p**k*(1-p)**(DM_TURNS-k);return s}
function dominoView(){const g=DM;if(g.done)return dmEndView();const x=g.q[g.t];
  suFrame("🁫 Dominó con apuesta",`<div class="lbl">Turno ${g.t+1}/${DM_TURNS} · Tú ${g.me} 🁫 Baye ${g.baye}${g.stake?" · apuesta $"+g.stake:""}</div>
   <p>📱 Baye: «<b>${suE(x.t)}</b>»</p><div class="small muted">Baye is teasing you. Pick your reply.</div><div class="opts">${x.c.map((c,i)=>suOpt(i,c)).join("")}</div>`,dominoHome);
  suBindOpts(3,i=>{const r=dmReply(g,i);suAns("dom:"+x.i,r.ok,3,"reflejo",x.t);DM.last={r,x,pick:x.c[i]};dmTurnView()})}
function dmTurnView(){const L=DM.last,r=L.r;
  suFrame("🁫 Dominó con apuesta",`<div class="lbl">${r.ok?"¡Buena respuesta!":"Casi"}</div><p>${r.tile==="me"?"🁫 Tú juegas una ficha.":"🁫 Baye juega una ficha."}</p>
   <div class="small">${r.ok?L.x.why:"La respuesta que encajaba: «"+suE(L.x.c[L.x.ok])+"». "+L.x.why}</div><div class="small muted">${r.ok?"Right reply.":"Not that one; here's the reply that fit."} The tile is pure luck: ${r.tile==="me"?"it fell to you.":"it fell to Baye."}</div>
   <button class="btn gold wide" id="suOk">Seguir</button>`,dominoHome);
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{DM.done?dmEndView():dominoView()}}
function dmEndView(){const g=DM;if(!g.res)g.res=dmEnd(g);const r=g.res,from=cash()-(r.win?g.stake*2:0);
  suFrame("🁫 Dominó con apuesta",`<div class="lbl">${r.win?"¡Ganaste la partida!":"Ganó Baye esta vez"}</div><p>Tú ${g.me} · Baye ${g.baye}</p>
   <p>📱 Baye: «${r.win?"¡Ay, mijo, eso fue pura suerte!":"Ja, ¡te dije, mijo, te dije!"}»</p>
   ${g.stake?`<p class="pix" style="font-size:15px">${r.win?"+$"+g.stake:"-$"+g.stake} → $<span id="su123coins">${cash()}</span></p>`:'<div class="small muted">Amistoso: no se movieron monedas.</div>'}
   <button class="btn gold wide" id="suOk">Otra partida</button>`,suHome);
  if(r.win){try{sfx.ok(1)}catch(_){}if(g.stake)suRoll("su123coins",from,cash())}
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{DM=null;dominoHome()}}

/* ================= 🌟 SORPRESAS CALLEJERAS ================= */
/* ok:null means a free choice (both fine); a reward never depends on getting the Spanish right */
const free=(a,b)=>[{say:a,ok:null},{say:b,ok:null}];
const EVENTS=[
 {id:"arepa",icon:"🫓✨",w:0,name:"Arepa dorada",coins:25,steps:()=>[{es:"¡Algo brilla en la arena! Es una arepa dorada.",en:"Something shines in the sand: a golden arepa.",ch:free("¡Qué suerte, la recojo!","Se la regalo al pelao.")}],
  done:h=>h[0]===1?"El pelao sonríe y tú también. Hoy el barrio te lo agradece.":"La arepa brilla en tu mano. ¡Qué rica suerte!",karma:h=>h[0]===1?1:0},
 {id:"aguacero",icon:"🌧️",w:3,name:"Aguacero",coins:10,steps:()=>[{es:"¡Cayó un aguacero! Todo el mundo corre a la sombra.",en:"A downpour! Everyone runs for cover. Quick vocab: «aguacero».",pillar:"reflejo",
   ch:[{say:"Una lluvia fuerte y corta",ok:true},{say:"Un plato de pescado frito",ok:false},{say:"Un baile en la plaza",ok:false}],qid:"aguacero",chunk:"aguacero"}],
  done:()=>"Un aguacero es lluvia fuerte y corta. Y mira: ¡salió un arcoíris y encontraste unas monedas!"},
 {id:"billete",icon:"💵",w:3,name:"Billete en el piso",steps:()=>[{es:"Hay un billete en el piso. ¿Qué haces?",en:"A bill on the ground. What do you do?",ch:free("Le pregunto a la gente si es suyo.","Me lo guardo: ¡fue suerte!")}],
  coinsF:h=>h[0]===0?3:10,karma:h=>h[0]===0?1:0,done:h=>h[0]===0?"Era de una señora, que te da las gracias con una bendición. Las dos cosas están bien.":"Te lo guardas. Fue suerte de la calle, y está bien."},
 {id:"pregonero",icon:"📣",w:3,name:"El pregonero",coins:15,pillar:"oido",steps:()=>pregSteps(),done:()=>"¡Buen oído para los precios! Así se compra en el mercado."},
 {id:"flash",icon:"🏪",w:2,name:"Oferta relámpago",coins:8,steps:()=>[{es:"¡Oferta relámpago en la tienda! Todo a mitad de precio, solo por hoy.",en:"Flash sale at the tienda: half price today.",ch:free("Llevo una bolsa de mangos.","Llevo agua de coco, por favor.")}],done:()=>"Ahorraste con la oferta: te sobran unas monedas."},
 {id:"gallo",icon:"🐓",w:2,name:"El gallo bravo",coins:6,steps:()=>[{es:"¡Un gallo bravo te persigue por la calle!",en:"An angry rooster is chasing you down the street!",ch:free("¡Corre, corre, corre!","Le doy maíz para calmarlo.")}],done:h=>h[0]===0?"Corriste tan rápido que se te cayeron unas monedas… y las recogiste.":"El gallo se calma, come y te deja una pluma de la suerte con unas monedas."},
 {id:"turista",icon:"🧳",w:2,name:"Turista perdido",coins:12,pillar:"reflejo",steps:()=>[{es:"Un turista pregunta: «Disculpe, ¿dónde queda la Torre del Reloj?»",en:"A lost tourist asks where the Clock Tower is. Help in Spanish.",
   ch:[{say:"Siga derecho dos cuadras y gire a la izquierda.",ok:true},{say:"Hoy hace mucho calor, gracias.",ok:false},{say:"Me gusta el arroz con coco.",ok:false}],qid:"turista",chunk:"Siga derecho y gire a la izquierda"}],
  done:()=>"«Siga derecho y gire a la izquierda»: así se dan direcciones. El turista te da una propina."},
 {id:"champeta",icon:"🔊",w:2,name:"Fiesta de champeta",coins:10,xp:5,steps:()=>[{es:"¡Hay una fiesta de champeta! ¡El picó retumba por toda la calle!",en:"A champeta party: the picó (the giant street sound system) shakes the whole street.",ch:free("¡Ponle más volumen!","Mejor lo bailo aquí cerquita.")}],done:()=>"Bailas un rato y alguien te invita un jugo. ¡Qué rico el ambiente!"}];
function pregSteps(){const items=shuf(["mango","aguacate","yuca","piña","limón"]).slice(0,3),pr=shuf([0,1,2,3,4]).slice(0,3),
    say="¡"+items.map((x,i)=>cap(x)+" a "+PR[pr[i]]).join(", ")+"!",k=Math.floor(Math.random()*3);
  const q1=shuf([0,1,2]).map(j=>({say:PR[pr[j]],ok:j===k})),cheap=pr.indexOf(Math.min(...pr)),q2=shuf([0,1,2]).map(j=>({say:items[j],ok:j===cheap}));
  return[{es:"El pregonero grita: «"+say+"»",en:"A street crier calls out prices. Listen and read.",ch:q1,q:"¿A cómo el "+items[k]+"?",qid:"precio:"+items[k],chunk:items[k]+" a "+PR[pr[k]],pillar:"oido"},
         {es:"El pregonero grita: «"+say+"»",en:"The prices again.",ch:q2,q:"¿Qué es lo más barato?",qid:"barato",chunk:items[cheap]+" a "+PR[pr[cheap]],pillar:"oido"}]}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const COMMON=()=>EVENTS.filter(e=>e.w>0);
function surPick(){let ev;
  if(R("su_arepa",.12))ev=EVENTS[0];
  else{const c=COMMON(),tot=c.reduce((a,e)=>a+e.w,0);let r=Math.random()*tot;ev=c.find(e=>(r-=e.w)<0)||c[0]}
  return ev}
function evPay(ev,hist){const d=S();let c=ev.coinsF?ev.coinsF(hist):ev.coins||0;const care="";   /* chance events pay coins only */
  if(c)suCash(c);if(ev.xp){try{gainXP(ev.xp)}catch(_){}}
  const k=ev.karma?ev.karma(hist):0;if(k)d.karma+=k;d.surN++;d.ev[ev.id]=(d.ev[ev.id]||0)+1;suSave();return{coins:c,care,karma:k}}
let SR=null;
function surprise(){const ev=surPick();const d=S();d.chip=false;suSave();chipSync();SR={ev,steps:ev.steps(),i:0,hist:[],pay:null};openScreen(surView);return ev.id}
function surView(){const R0=SR;if(!R0)return suHome();
  if(R0.pay)return surDoneView();const s=R0.steps[R0.i];
  suFrame(R0.ev.icon+" "+R0.ev.name,`<div class="lbl">🌟 ¡Sorpresa!</div><p style="font-size:34px;margin:0">${R0.ev.icon}</p><p>${suE(s.es)}</p><div class="small muted">${suE(s.en)}</div>
   ${s.q?`<p><b>${suE(s.q)}</b></p>`:""}<div class="opts">${s.ch.map((c,i)=>suOpt(i,c.say)).join("")}</div>`,suHome);
  suPlay(s.es.replace(/^[^«]*«|»$/g,""));
  suBindOpts(s.ch.length,i=>{const c=s.ch[i],graded=c.ok!==null;
    suAns("sur:"+(s.qid||R0.ev.id+":"+i),graded?c.ok:true,s.ch.length,s.pillar||R0.ev.pillar||"reflejo",s.chunk||c.say);
    R0.hist.push(i);R0.last={graded,ok:graded?c.ok:true,right:s.ch.find(x=>x.ok===true)};
    if(R0.i+1<R0.steps.length){R0.i++;if(graded&&!c.ok)R0.note=s.ch.find(x=>x.ok).say;return surView()}
    R0.pay=evPay(R0.ev,R0.hist);surDoneView()})}
function surDoneView(){const R0=SR,p=R0.pay,ev=R0.ev,from=cash()-p.coins;
  suFrame(ev.icon+" "+ev.name,`<div class="lbl">${R0.last&&R0.last.graded&&!R0.last.ok?"Así se dice":"¡Qué bien!"}</div>${R0.last&&R0.last.graded&&!R0.last.ok?`<p>La respuesta: «${suE(R0.last.right.say)}»</p>`:""}
   <p>${suE(ev.done(R0.hist))}</p>${p.coins?`<p class="pix" style="font-size:15px">+$${p.coins} → $<span id="su123coins">${cash()}</span></p>`:""}${p.karma?'<p class="small">🤝 +1 karma de barrio</p>':""}
   <button class="btn gold wide" id="suOk">Seguir</button>`,suHome);
  try{sfx.ok(1)}catch(_){}if(p.coins)suRoll("su123coins",from,cash());
  const b=view.querySelector&&view.querySelector("#suOk");if(b)b.onclick=()=>{SR=null;suHome()}}

/* ---------- auto-timer: ~1 check a minute while walking the world ---------- */
const held125=()=>{try{const t=window.HZcampana124&&HZcampana124.today&&HZcampana124.today();return !!(t&&!t.done)}catch(_){return false}};   /* s125: side quests wait until today's campaign day is done */
function chipSync(){try{const d=S();let c=document.getElementById("suChip");
    if(!c&&d.chip&&!held125()){const h=document.getElementById("hCash");if(!h)return;c=document.createElement("button");c.id="suChip";c.className="chip sec125";c.type="button";c.textContent="🎲 ¡Sorpresa!";c.title="Sorpresa callejera";
      c.onclick=()=>{surprise()};h.parentNode.insertBefore(c,h.nextSibling)}
    if(c){c.hidden=!d.chip||held125()}}catch(_){}}
function suTick(){try{if(mode!=="world")return false;if(held125()){chipSync();return false}
    try{if(document.querySelector&&document.querySelector(".overlay"))return false}catch(_){}
    try{if(typeof view!=="undefined"&&view&&view.hidden===false)return false}catch(_){}
    const d=S();if(d.chip){chipSync();return false}
    if(R("suerte123",.2)){d.chip=true;suSave();try{let pd=false;try{pd=document.body.dataset.input==="pad"}catch(_){}toast(pd?"🌟 ¡Sorpresa! RT 🎖 → 🎲 La suerte → 🌟":"🌟 ¡Sorpresa! Toca 🎲")}catch(_){}chipSync();return true}}catch(_){}return false}

/* ================= juice ================= */
function suJuice(){try{confetti()}catch(_){}try{sfx.rank()}catch(_){}
  try{let rm=false;try{rm=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){}
    const d=document.createElement("div");d.style.cssText="position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:8400;background:radial-gradient(circle,rgba(255,201,60,.6),transparent 70%)";document.body.appendChild(d);
    if(!rm&&d.animate){const a=d.animate([{opacity:1},{opacity:0}],{duration:900});a.onfinish=()=>d.remove()}else setTimeout(()=>d.remove(),400)}catch(_){}}
function suRoll(id,from,to){let i=0;const N=24;(function step(){const el=document.getElementById&&document.getElementById(id);if(!el)return;i++;el.textContent=Math.round(from+(to-from)*Math.min(1,i/N));if(i<N)setTimeout(step,35)})()}
let cssDone=false;
function suCss(){if(cssDone)return;cssDone=true;try{if(document.getElementById("su123css"))return;const s=document.createElement("style");s.id="su123css";
  s.textContent=`.su123-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.su123-cell{min-height:84px;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.su123-cell.on{background:#2b2616;border-color:var(--gold,#e8b84a)}.su123-e{font-size:28px}.su123-banner{text-align:center;font-weight:bold;font-size:20px;color:#2a1c00;background:linear-gradient(90deg,#e8b84a,#ffe08a,#e8b84a);border-radius:6px;padding:8px;letter-spacing:1px}`;
  document.head.appendChild(s)}catch(_){}}

/* ================= UI plumbing ================= */
const suOpt=(i,t)=>`<button class="opt" data-i="${i}"><span class="k">${KEYS[i].toUpperCase()}</span><span class="c108" data-pic="1">${suE(t)}</span></button>`;   /* data-pic: no auto-picture (a 💧 under «Fruta con agua por dentro» misled) */
function suFrame(title,body,back){suCss();SU.on=true;SU.back=back||suHome;SU.opt=null;SU.nopt=0;try{SU.t0=Date.now()}catch(_){}
  view.innerHTML=`<div class="stack e108 hz-nogl su123"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${title}</h1><button class="btn sm" data-back id="su123back" aria-label="Volver · Back">◀ Volver</button></div><div class="win stack">${body}</div></div>`;
  try{const b=view.querySelector("[data-back]");if(b)b.onclick=()=>SU.back&&SU.back()}catch(_){}
  setTimeout(()=>{try{if(view.querySelector("[data-c]"))return;const f=view.querySelector(".btn.gold:not([disabled])")||view.querySelector(".opt:not([disabled])")||view.querySelector(".btn:not([data-back]):not([disabled])")||view.querySelector("[data-back]");if(f&&f.focus)f.focus()}catch(_){}},0)}
function suBindOpts(n,fn){SU.opt=fn;SU.nopt=n;try{[].forEach.call(view.querySelectorAll(".opt[data-i]"),b=>{b.onclick=()=>{if(!b.disabled)fn(+b.dataset.i)}})}catch(_){}
  try{[].forEach.call(view.querySelectorAll(".opt[data-t]"),b=>{b.onclick=()=>{if(!b.disabled)fn(+b.dataset.t)}})}catch(_){}}
try{document.addEventListener("keydown",e=>{try{if(!SU.on||mode==="world"||!view.querySelector||!view.querySelector(".su123"))return;
  const k=String(e.key||"").toLowerCase();
  if(k==="escape"){e.preventDefault();SU.back&&SU.back();return}
  const i=KEYS.indexOf(k);if(i>=0&&i<SU.nopt&&SU.opt&&k.length===1){e.preventDefault();SU.opt(i);return}
  if(k.indexOf("arrow")===0){const cells=[].slice.call(view.querySelectorAll("[data-c]"));if(!cells.length)return;const cur=cells.indexOf(document.activeElement);if(cur<0)return;
    const d=k==="arrowleft"?-1:k==="arrowright"?1:k==="arrowup"?-3:3,n=cur+d;if(n>=0&&n<cells.length){e.preventDefault();cells[n].focus()}}}catch(_){}})}catch(_){}

/* ================= home + records ================= */
function suBackOut(){SU.on=false;CH=null;SC=null;DM=null;SR=null;try{if(typeof window.HZparcheHub==="function")return window.HZparcheHub()}catch(_){}toWorld()}
function suHome(){CH=null;SC=null;DM=null;SR=null;const d=tDay(),pend=chPending().length;
  const chb=pend?"¡Resultado listo!":d.tN===0?"Hoy gratis":d.tN+"/"+CH_MAX+" hoy";
  const G=[["🎟 El chance","Daily lottery · "+chb,chanceScreen],["🪙 Raspa y gana","Scratch card",scratchHome],["🁫 Dominó con apuesta","Dominoes with Baye",dominoHome],["🌟 Sorpresas callejeras"+(S().chip?" · ¡te espera una!":""),"Street surprise"+(S().chip?" · one is waiting":""),surprise],["📊 Tu suerte","Your luck",recordsView]];
  suFrame("🎲 La suerte costeña",`<p>«Aquí la suerte se gana entendiendo. ¡Escoge tu juego!»</p><div class="small muted">Coins only, no real money. Every game is played in Spanish; a miss never costs learning progress.</div>
   <div class="opts">${G.map((g,i)=>`<button class="opt" data-i="${i}"><span class="k">${KEYS[i]?KEYS[i].toUpperCase():"E"}</span><span class="c108">${g[0]}<br><span class="small muted">${g[1]}</span></span></button>`).join("")}</div>`,suBackOut);
  SU.back=suBackOut;SU.opt=i=>G[i]&&G[i][2]();SU.nopt=4;try{[].forEach.call(view.querySelectorAll(".opt[data-i]"),b=>{b.onclick=()=>G[+b.dataset.i][2]()})}catch(_){}}
function recordsView(){const d=S(),rate=(a,b)=>b?Math.round(100*a/b)+"%":"–";
  suFrame("📊 Tu suerte",`<div class="lbl">Tu suerte</div>
   <div class="small">🎟 Chances: ${d.ticketsN} · sorteos ${d.settled} · premios ${d.wins} (${rate(d.wins,d.settled)}) · mayor ${d.jp} · gastado $${d.spent} · ganado $${d.won}</div>
   <div class="small">🪙 Raspa: ${d.scN} tarjetas · ${d.scW} ganadas (${rate(d.scW,d.scN)}) · grandes ${d.scBig} · neto $${d.scWon-d.scSpent}</div>
   <div class="small">🁫 Dominó: ${d.dmN} partidas · ${d.dmW} ganadas · neto $${d.dmNet}</div>
   <div class="small">🌟 Sorpresas: ${d.surN} · karma de barrio ${d.karma}</div><div class="small">🏆 Mejor premio: $${d.best}</div>
   <div class="lbl">Las probabilidades, sin trucos</div>
   <div class="small hz-nogl">🎟 Un número: promedio ${pct(CH_P1)} · ahora ${nowOdds("su_ch_one",CH_P1)}. Los dos: promedio ${pct(CH_PJ)} · ahora ${nowOdds("su_ch_jp",CH_PJ)}.</div>
   <div class="small hz-nogl">🪙 Tarjeta ganadora: promedio ${pct(SC_P)} · ahora ${nowOdds("su_scr_win",SC_P)}. Premio grande: promedio 5% de las ganadoras.</div>
   <div class="small hz-nogl">🁫 Dominó: ${pct(dmP())} de ganar, aciertes o no (cada ficha 50/50).</div>
   <div class="small hz-nogl">🌟 Sorpresa mientras caminas: promedio ${pct(.2)} por minuto · ahora ${nowOdds("suerte123",.2)}.</div>
   <div class="small muted">Odds are shown as long-run averages; each miss raises the next chance (bad-luck protection).</div>`,suHome)}

/* ---------- registration ---------- */
window.HZparcheMods=window.HZparcheMods||[];
HZparcheMods.push({id:"suerte",icon:"🎲",es:"La suerte costeña",en:"Coastal luck: chance games in Spanish",rank:0,available:()=>true,
  badge:()=>{try{const d=tDay();if(chPending().length)return"chance: ¡resultado!";return d.tN===0?"chance: hoy gratis":"chance: "+d.tN+"/"+CH_MAX+" hoy"}catch(_){return""}},
  open:()=>openScreen(suHome)});
function freeTicket(){const d=S();d.bonus=Math.min(CH_MAX,(d.bonus||0)+1);suSave();try{toast("🎟 ¡Un boleto gratis!")}catch(_){}return d.bonus}
window.HZsuerte123={freeTicket,surprise,open:()=>openScreen(suHome),tick:suTick};
try{setInterval(suTick,60000)}catch(_){}
try{setTimeout(chipSync,2000)}catch(_){}
window.HZp122_suerte_test={freeTicket,numES,dg,S,chOptions,chVerify,chBuy,chCost,chPending,chSettle,scGen,scBuy,scPay,dmStart,dmReply,dmEnd,dmP,EVENTS,TAUNTS,WORDS,surPick,evPay,pregSteps,suTick,suCash,suAns,
  surprise,events:()=>EVENTS,limits:{SC_MAX,CH_COST,CH_MAX,CH_ONE,CH_JP,SC_COST,SC_P,DM_TIERS,DM_TURNS,DM_WIN},screens:{suHome,chanceScreen,scratchHome,dominoHome,recordsView},
  reset:()=>{CH=SC=DM=SR=null},sr:()=>SR};
})();
