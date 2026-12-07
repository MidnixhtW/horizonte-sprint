
/* ===== Pure-fun additions: Dominó with Tío Jairo, and 15 hidden secrets around the barrio ===== */
(function(){
const ES_UNITS=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const ES_TENS={3:"treinta",4:"cuarenta",5:"cincuenta",6:"sesenta",7:"setenta",8:"ochenta",9:"noventa"};
function esNum(n){if(n<30)return ES_UNITS[n];if(n===100)return"cien";if(n>100)return"ciento "+esNum(n-100);const t=Math.floor(n/10),r=n%10;return ES_TENS[t]+(r?" y "+ES_UNITS[r]:"")}
const say=(es,en)=>`<div class="dm-say"><b>${esc(es)}</b><span>${esc(en)}</span></div>`;
document.head.insertAdjacentHTML("beforeend",`<style>
.dm-top{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center}
.dm-top img{width:64px;height:64px;object-fit:cover;object-position:top;image-rendering:pixelated;border-radius:8px;background:var(--panel2)}
.dm-say b{display:block;font-size:17px}.dm-say span{display:block;font-size:13px;color:var(--muted)}
.dm-score{font-family:var(--f-pix);font-size:11px;text-align:right;line-height:1.8}
.dm-board{display:flex;flex-wrap:wrap;gap:3px;align-items:center;justify-content:center;min-height:86px;padding:12px;background:#0F5132;border:3px solid #6B4226;border-radius:10px;box-shadow:inset 0 0 0 2px #0A3A24}
.dm-board svg{display:block}
.dm-hand{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.dm-tile{appearance:none;border:3px solid transparent;background:none;padding:2px;border-radius:8px;cursor:pointer;transition:transform 120ms ease-out,border-color 120ms ease-out}
.dm-tile:hover:not(:disabled),.dm-tile:focus-visible{transform:translateY(-4px);border-color:var(--gold)}
.dm-tile:disabled{opacity:.35;cursor:default}
.dm-tile.sel{border-color:var(--gold);transform:translateY(-6px)}
.dm-backs{display:flex;gap:3px}.dm-backs i{width:12px;height:22px;border-radius:3px;background:#7A1F2B;border:2px solid #F5EFE0}
.dm-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.sec-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.sec-card{background:var(--panel2);border:2px solid var(--line);border-radius:8px;padding:10px 12px}
.sec-card.found{border-color:var(--gold)}
.sec-card b{display:block}.sec-card .es{color:var(--gold);margin-top:4px}
</style>`);

/* ---------- Dominó ---------- */
const PIPS={0:[],1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
function tileSVG(a,b,vert,len){const W=vert?30:60,H=vert?60:30;const half=(n,ox,oy)=>PIPS[n].map(([c,r])=>`<circle cx="${ox+6+c*9}" cy="${oy+6+r*9}" r="2.8" fill="#1c1622"/>`).join("");
  const pips=vert?half(a,0,0)+half(b,0,30):half(a,0,0)+half(b,30,0);const line=vert?`<line x1="4" y1="30" x2="26" y2="30" stroke="#8a7f6a" stroke-width="1.5"/>`:`<line x1="30" y1="4" x2="30" y2="26" stroke="#8a7f6a" stroke-width="1.5"/>`;
  return `<svg width="${vert?len/2:len}" height="${vert?len:len/2}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${a} y ${b}"><rect x="1" y="1" width="${W-2}" height="${H-2}" rx="5" fill="#F5EFE0" stroke="#2b2b2b" stroke-width="2"/>${line}${pips}</svg>`}
const TARGET=60;
const LINES={play:[["¡Ahí le va!","Here it comes!"],["Tome, mijo.","Take that, kid."],["¿Y ahora qué, sobrino?","Now what, nephew?"],["Esa sí me la sabía.","I saw that one coming."]],
 double:[["¡Doble! Agárrese.","A double! Hold on."]],draw:[["Me toca robar. ¡Qué pereza!","I have to draw. What a drag!"]],pass:[["Paso. No me mire así.","Pass. Don't look at me like that."]],
 youPass:[["¿Paso? ¡Jajaja!","You pass? Hahaha!"]],aiRound:[["¡Dominó! Pague, pues.","Domino! Pay up, then."]],youRound:[["¡Ay, no! Me ganó el sobrino.","Oh no! My nephew beat me."]],
 capicua:[["¡Capicúa! Eso fue de película.","Capicúa! That was movie-worthy."]],tranque:[["¡Tranque! Contemos puntos.","Blocked! Let's count points."]],
 youMatch:[["Usted es un berraco. La revancha mañana.","You're a beast. Rematch tomorrow."]],aiMatch:[["Otra vez será, mijo. Practique.","Next time, kid. Keep practicing."]],
 start:[["Siéntese, sobrino. Le enseño a jugar como un paisa.","Sit down, nephew. I'll teach you to play like a paisa."]]};
let D=null;
if(!st.dom)st.dom={played:0,wins:0,lastWin:""};
const pips=h=>h.reduce((s,t)=>s+t.a+t.b,0);
const ends=()=>D.line.length?[D.line[0].a,D.line[D.line.length-1].b]:null;
const fits=t=>{const e=ends();if(!e)return["L"];const o=[];if(t.a===e[0]||t.b===e[0])o.push("L");if(t.a===e[1]||t.b===e[1])o.push("R");return o};
function talk(k){D.jairo=pick(LINES[k])}
function newRound(starter){const set=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)set.push({a,b});const s=shuffle(set);
  Object.assign(D,{me:s.slice(0,7),ai:s.slice(7,14),pile:s.slice(14),line:[],passes:0,sel:null,roundOver:null,quiz:null});
  if(!starter){const hi=h=>Math.max(-1,...h.filter(t=>t.a===t.b).map(t=>t.a));starter=hi(D.ai)>hi(D.me)?"ai":"me"}
  D.turn=starter;D.msg=starter==="me"?"You start. Play any tile.":"Jairo starts.";if(starter==="ai")setTimeout(aiTurn,900)}
function place(who,t,end){const hand=who==="me"?D.me:D.ai;hand.splice(hand.indexOf(t),1);const e=ends();
  const before=e?e.slice():null;
  if(!e)D.line.push({a:t.a,b:t.b});else if(end==="L")D.line.unshift(t.b===e[0]?{a:t.a,b:t.b}:{a:t.b,b:t.a});else D.line.push(t.a===e[1]?{a:t.a,b:t.b}:{a:t.b,b:t.a});
  try{tone(300+Math.random()*60,.05,"square",.05)}catch(_){}D.passes=0;
  if(!hand.length){const cap=before&&before[0]!==before[1]&&(t.a===before[0]||t.b===before[0])&&(t.a===before[1]||t.b===before[1]);return endRound(who,cap)}
  D.turn=who==="me"?"ai":"me";if(D.turn==="ai")setTimeout(aiTurn,900)}
function aiTurn(){if(!D||D.roundOver||D.turn!=="ai"||screen!==renderDom)return;
  let opts=[];const scan=()=>{opts=[];D.ai.forEach(t=>fits(t).forEach(end=>opts.push({t,end,v:t.a+t.b+(t.a===t.b?6:0)+Math.random()*2})))};scan();
  let drew=0;while(!opts.length&&D.pile.length){D.ai.push(D.pile.pop());drew++;scan()}
  if(!opts.length){D.passes++;talk("pass");D.msg="Jairo passes"+(drew?" after drawing "+drew:"")+".";if(D.passes>=2)return endRound(null,false);D.turn="me";return renderDom()}
  opts.sort((x,y)=>y.v-x.v);const o=opts[0];talk(drew?"draw":o.t.a===o.t.b?"double":"play");D.msg=drew?"Jairo drew "+drew+", then played "+o.t.a+"|"+o.t.b+".":"Jairo played "+o.t.a+"|"+o.t.b+".";
  place("ai",o.t,o.end);if(!D.roundOver)renderDom()}
function endRound(winner,cap){let pts=0,loser=null;
  if(!winner){const m=pips(D.me),a=pips(D.ai);talk("tranque");if(m===a){D.roundOver={winner:null,pts:0,cap:false};D.msg="¡Tranque! Tied at "+m+" points each. Nobody scores.";return renderDom()}winner=m<a?"me":"ai"}
  loser=winner==="me"?D.ai:D.me;pts=pips(loser)+(cap?20:0);D.score[winner]+=pts;
  talk(cap?"capicua":winner==="me"?"youRound":"aiRound");
  D.roundOver={winner,pts,cap};D.msg=(winner==="me"?"You win the hand: ":"Jairo wins the hand: ")+pts+" points"+(cap?" (with a 20-point capicúa bonus)":"")+".";
  if(winner==="me"){try{sfx.ok(3)}catch(_){}}else{try{sfx.no()}catch(_){}}
  /* bonus: say the points in Spanish */
  const wrong=new Set();while(wrong.size<2){const d=pts+(Math.random()<.5?-1:1)*(1+Math.floor(Math.random()*9));if(d>=0&&d!==pts)wrong.add(d)}
  D.quiz={n:pts,opts:shuffle([pts,...wrong]),ans:null};
  if(D.score.me>=TARGET||D.score.ai>=TARGET)finishMatch();renderDom()}
function finishMatch(){const won=D.score.me>D.score.ai;D.matchOver=won?"me":"ai";st.dom.played++;
  if(won){st.dom.wins++;const first=st.dom.lastWin!==today();st.dom.lastWin=today();const cash=first?80:40;gainCash(cash);D.reward="+$"+cash+(first?" (first win today)":"");
    if(first&&typeof frAct==="function"){try{frAct("vet",1,"domino");D.reward+=", +1 heart with Tío Jairo"}catch(_){}}
    talk("youMatch");setTimeout(()=>{try{sfx.win();confetti()}catch(_){}},200)}
  else{talk("aiMatch");D.reward="No pesos this time. Rematch any time."}save()}
function renderDom(){if(!D)return;const e=ends();const myTurn=D.turn==="me"&&!D.roundOver;
  const playable=t=>myTurn&&fits(t).length>0;const anyPlay=D.me.some(playable);
  const port=window.PIXART&&PIXART.p_vet?`<img src="${PIXART.p_vet}" alt="Tío Jairo">`:"";
  view.innerHTML=`<div class="stack">
   <div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Dominó con Tío Jairo</h1><button class="btn sm" id="dmx">Leave</button></div>
   <div class="win dm-top">${port}${say(D.jairo[0],D.jairo[1])}<div class="dm-score">You ${D.score.me}<br>Jairo ${D.score.ai}<br><span class="muted">to ${TARGET}</span></div></div>
   <div class="row" style="justify-content:space-between"><span class="small muted">Jairo has ${D.ai.length} tiles</span><div class="dm-backs" aria-hidden="true">${D.ai.map(()=>"<i></i>").join("")}</div><span class="small muted">Pile: ${D.pile.length}</span></div>
   <div class="dm-board" aria-label="Board${e?", open ends "+e[0]+" and "+e[1]:""}">${D.line.length?D.line.map(t=>tileSVG(t.a,t.b,t.a===t.b,50)).join(""):`<span class="small" style="color:#cfe8d8">The table is empty.</span>`}</div>
   <div class="small" style="text-align:center" role="status">${esc(D.msg||"")}${e&&!D.roundOver?` Open ends: <b>${e[0]}</b> and <b>${e[1]}</b>.`:""}</div>
   ${D.roundOver?roundPanel():`<div class="dm-hand">${D.me.map((t,i)=>`<button class="dm-tile ${D.sel===i?"sel":""}" data-t="${i}" ${playable(t)?"":"disabled"} aria-label="Play ${t.a} and ${t.b}">${tileSVG(t.a,t.b,false,96)}</button>`).join("")}</div>
   <div class="dm-row">${D.sel!=null?`<button class="btn gold" id="dmL">Left end (${e[0]})</button><button class="btn gold" id="dmR">Right end (${e[1]})</button>`:""}
    ${myTurn&&!anyPlay?(D.pile.length?`<button class="btn gold" id="dmDraw">Robar (draw a tile)</button>`:`<button class="btn gold" id="dmPass">¡Paso! (pass)</button>`):""}
    ${!myTurn?`<span class="small muted">Jairo is thinking...</span>`:""}</div>`}
   <div class="small muted">How to play: match a tile to an open end. Can't play? Robar (draw) until you can, or say ¡Paso! when the pile is empty. First to empty their hand wins the hand and scores the points left in the other hand. Win with a tile that fits both ends for a capicúa bonus.</div>
  </div>`;
  document.getElementById("dmx").onclick=()=>{D=null;toWorld()};
  view.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const t=D.me[+b.dataset.t];const f=fits(t);
    if(f.length===1||(e&&e[0]===e[1])){place("me",t,f[0]);if(!D.roundOver)D.msg="";renderDom()}else{D.sel=+b.dataset.t;renderDom();const l=document.getElementById("dmL");if(l)l.focus()}});
  const side=end=>{const t=D.me[D.sel];D.sel=null;place("me",t,end);if(!D.roundOver)D.msg="";renderDom()};
  const L=document.getElementById("dmL"),R=document.getElementById("dmR");if(L)L.onclick=()=>side("L");if(R)R.onclick=()=>side("R");
  const dr=document.getElementById("dmDraw");if(dr)dr.onclick=()=>{D.me.push(D.pile.pop());D.msg="You drew a tile.";renderDom();const b=view.querySelector(".dm-tile:not(:disabled)")||document.getElementById("dmDraw")||document.getElementById("dmPass");if(b)b.focus()};
  const ps=document.getElementById("dmPass");if(ps)ps.onclick=()=>{D.passes++;talk("youPass");D.msg="You pass.";if(D.passes>=2)return endRound(null,false);D.turn="ai";renderDom();setTimeout(aiTurn,900)};
  view.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{if(D.quiz.ans!=null)return;D.quiz.ans=+b.dataset.q;if(D.quiz.ans===D.quiz.n){gainCash(10);try{sfx.cash()}catch(_){}}else{try{sfx.no()}catch(_){}}renderDom()});
  const nx=document.getElementById("dmNext");if(nx)nx.onclick=()=>{const w=D.roundOver.winner;newRound(w||"me");renderDom()};
  const again=document.getElementById("dmAgain");if(again)again.onclick=()=>{startDom()};
  const home=document.getElementById("dmHome");if(home)home.onclick=()=>{D=null;toWorld()};
  const f=view.querySelector("#dmNext,#dmAgain,[data-q]:not([disabled]),.dm-tile:not(:disabled),#dmDraw,#dmPass");if(f&&document.activeElement===document.body)f.focus()}
function roundPanel(){const q=D.quiz;const qHTML=q&&q.n>0?`<div class="win stack small"><div><b>Bonus:</b> how do you say ${q.n} in Spanish? A right answer pays $10.</div>
   <div class="dm-row">${q.opts.map(n=>`<button class="btn ${q.ans==null?"":n===q.n?"gold":n===q.ans?"":""}" data-q="${n}" ${q.ans!=null?"disabled":""}>${esc(esNum(n))}</button>`).join("")}</div>
   ${q.ans!=null?`<div>${q.ans===q.n?"¡Exacto! +$10.":"Not quite. "+q.n+" is "+esc(esNum(q.n))+"."}</div>`:""}</div>`:"";
  if(D.matchOver)return qHTML+`<div class="win stack" style="text-align:center"><div class="pix" style="font-size:14px;color:${D.matchOver==="me"?"var(--gold)":"var(--muted)"}">${D.matchOver==="me"?"¡Ganó la partida!":"Jairo wins the match"}</div><div>${esc(D.reward||"")}</div>
    <div class="dm-row"><button class="btn gold" id="dmAgain">Otra partida (play again)</button><button class="btn" id="dmHome">Back to the barrio</button></div><div class="small muted">Matches won: ${st.dom.wins} of ${st.dom.played}</div></div>`;
  return qHTML+`<div class="dm-row"><button class="btn gold" id="dmNext">Siguiente mano (next hand)</button></div>`}
function startDom(){D={score:{me:0,ai:0},jairo:pick(LINES.start)};newRound();openScreen(renderDom)}
window.startDom=startDom;
/* Tío Jairo invites you to a game after he talks */
const _talk=talkTo;
talkTo=function(n){const r=_talk.apply(this,arguments);if(n&&n.id==="vet"){const dl=$("#dlg");const prev=dl._cb;
  const invite=()=>{if(mode==="world")openScreen(renderInvite)};
  if(dlgOpen)dl._cb=()=>{if(prev)prev();invite()};else invite()}return r};
/* his friend page (where talking to him leads) gets a table invite at the top */
if(typeof renderFriend==="function"){const _rf=renderFriend;renderFriend=function(){_rf.apply(this,arguments);if(typeof frNow==="undefined"||!frNow||frNow.id!=="vet")return;
  const first=view.querySelector(".stack > .win");if(!first)return;first.insertAdjacentHTML("afterend",`<button class="btn gold wide" id="dmFr">Jugar dominó con Jairo (play dominoes) · ${st.dom.wins} wins</button>`);
  document.getElementById("dmFr").onclick=startDom}}
function renderInvite(){const port=window.PIXART&&PIXART.p_vet?`<img src="${PIXART.p_vet}" alt="Tío Jairo">`:"";
  view.innerHTML=`<div class="stack"><div class="win dm-top">${port}${say("¿Echamos una partidita de dominó, sobrino?","Want to play a game of dominoes, nephew?")}<div class="dm-score">Wins<br>${st.dom.wins}</div></div>
   <div class="small muted">First to ${TARGET} points. Your first win each day pays $80 and earns a heart with Tío Jairo.</div>
   <div class="dm-row"><button class="btn gold" id="dmYes">¡Hágale! (play)</button><button class="btn" id="dmNo">Ahora no (not now)</button></div></div>`;
  document.getElementById("dmYes").onclick=startDom;document.getElementById("dmNo").onclick=()=>toWorld();document.getElementById("dmYes").focus()}

/* ---------- Secrets ---------- */
const SECRETS=[
 {id:"mirador",x:1,y:1,t:"Mirador del valle",es:"¡Qué vista tan bacana!",en:"What a cool view!",lore:"Medellín sits in the Valle de Aburrá, a long valley in the Andes about 1,500 meters up. Locals call it the city of eternal spring."},
 {id:"mural",x:24,y:1,t:"Mural de colibríes",es:"¡Qué chimba!",en:"How awesome!",lore:"Street murals cover whole neighborhoods in Medellín. Chimba is paisa slang for something great. Save it for friends, not for Don Baye."},
 {id:"virgen",x:35,y:2,t:"Nicho de la Virgen del Carmen",es:"Que la Virgen lo acompañe.",en:"May the Virgin be with you.",lore:"The Virgen del Carmen is the patron saint of drivers. Taxi and bus drivers keep her picture on the dashboard."},
 {id:"silleta",x:54,y:3,t:"Una silleta de flores",es:"¡Qué flores tan lindas!",en:"What beautiful flowers!",lore:"Every August the Feria de las Flores fills Medellín. Silleteros from Santa Elena carry huge flower displays, called silletas, on their backs."},
 {id:"firulais",x:15,y:9,t:"Firulais, el perro del barrio",es:"¡Quieto, Firulais!",en:"Stay, Firulais!",lore:"Firulais is the classic joke name for any dog in Latin America, like Fido in English. This one just wants a piece of arepa."},
 {id:"botero",x:54,y:9,t:"Una estatua gordita",es:"¡Qué escultura tan grande!",en:"What a big sculpture!",lore:"Fernando Botero, born in Medellín, gave the city the bronze sculptures that fill Plaza Botero. His round, oversized figures are famous worldwide."},
 {id:"aguadeno",x:1,y:11,t:"Un sombrero aguadeño",es:"Me queda grande.",en:"It's too big for me.",lore:"The sombrero aguadeño, woven from palm fiber in the town of Aguadas, is the classic paisa hat."},
 {id:"carriel",x:33,y:16,t:"Un carriel olvidado",es:"¿De quién es este carriel?",en:"Whose carriel is this?",lore:"A carriel is the leather shoulder bag of Antioquia's mule drivers, full of secret pockets. Grandpas still wear them to the fair."},
 {id:"termo",x:16,y:19,t:"Un termo de tinto",es:"¿Se toma un tintico?",en:"Will you have a little coffee?",lore:"Paisas love diminutives: tintico, cafecito, ahorita. They make an offer sound warmer, so use them with family."},
 {id:"bandeja",x:42,y:21,t:"La receta de la bandeja paisa",es:"Estoy lleno, gracias.",en:"I'm full, thanks.",lore:"Bandeja paisa piles beans, rice, ground beef, chicharrón, chorizo, a fried egg, plantain, arepa and avocado onto one plate. Pace yourself."},
 {id:"orquidea",x:50,y:20,t:"Una orquídea Cattleya",es:"¡Qué orquídea tan bonita!",en:"What a pretty orchid!",lore:"The Cattleya trianae orchid is Colombia's national flower. The country is home to thousands of orchid species."},
 {id:"radio",x:1,y:24,t:"El radio de la abuela",es:"¿Qué más, pues?",en:"What's up, then?",lore:"Paisas end sentences with pues: sí, pues; hágale, pues. It softens everything and marks you as someone from Antioquia."},
 {id:"arepa",x:16,y:26,t:"La arepera",es:"Una arepa con quesito, por fa.",en:"An arepa with cheese, please.",lore:"The paisa arepa is thin, white and almost unsalted. People eat it at breakfast, lunch and dinner, often with a slice of quesito."},
 {id:"metro",x:35,y:23,t:"Un boleto del Metrocable",es:"¿Dónde queda la estación?",en:"Where is the station?",lore:"In 2004 Medellín opened the Metrocable, cable cars run as public transit, to link hillside neighborhoods to the metro."},
 {id:"chiva",x:54,y:27,t:"La chiva rumbera",es:"¡Vamos de rumba!",en:"Let's go party!",lore:"A chiva is a colorful wooden bus. Chivas rumberas cruise the city at night with music and dancing on board."}];
if(!st.secrets)st.secrets={};
const SEC_AT={};SECRETS.forEach(s=>SEC_AT[s.x+","+s.y]=s);
const nearB=s=>{let best=null,bd=1e9;BUILD.forEach(b=>{const d=Math.hypot(b.x+b.w/2-s.x,b.y+b.h/2-s.y);if(d<bd){bd=d;best=b}});return best?best.n:"the barrio"};
const foundN=()=>SECRETS.filter(s=>st.secrets[s.id]).length;
function reveal(s){st.secrets[s.id]=today();const n=foundN();gainCash(25);gainXP(15);save();try{sfx.crit()}catch(_){}
  const lines=[{who:"Secreto "+n+"/"+SECRETS.length,t:s.t+". "+s.lore},{who:"Frase",t:s.es+" ("+s.en+") +$25"}];
  if(n===SECRETS.length)lines.push({who:"¡Todos los secretos!",t:"You found every secret in the barrio. Here's $300. Now you know Medellín like a real paisa."});
  dialog(lines,()=>{if(n===SECRETS.length){gainCash(300);try{confetti()}catch(_){}}})}
setInterval(()=>{if(typeof mode==="undefined"||mode!=="world"||dlgOpen||!P)return;const s=SEC_AT[P.x+","+P.y];if(s&&!st.secrets[s.id])reveal(s)},200);
/* a soft twinkle marks a secret once you're within a few steps */
const _dt=drawTile;
drawTile=function(t,x,y,px,py,s){_dt.apply(this,arguments);const sc=SEC_AT[x+","+y];if(!sc||st.secrets[sc.id]||!P)return;
  if(Math.abs(x-P.x)+Math.abs(y-P.y)>5)return;const ph=((animT||0)/700+x*.37+y*.61)%3;if(ph>1)return;
  const a=Math.sin(ph*Math.PI),S=T*s,cxp=px+S*.5,cyp=py+S*.45,r=S*(.12+.16*a),w=Math.max(1,S*.06);
  cx.save();cx.globalAlpha=.85*a;cx.fillStyle="#FFF6C8";cx.fillRect(cxp-w/2,cyp-r,w,r*2);cx.fillRect(cxp-r,cyp-w/2,r*2,w);cx.globalAlpha=.5*a;cx.fillRect(cxp-w*1.5,cyp-w*1.5,w*3,w*3);cx.restore()};
function renderSecrets(){const n=foundN();
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Secretos del barrio</h1>${backBtn()}</div>
   <div class="win small">${n} of ${SECRETS.length} found. Secrets sparkle when you walk near them. Step on the sparkle to discover it. Each one pays $25 and teaches a paisa phrase. Find them all for a $300 bonus.</div>
   <div class="sec-grid">${SECRETS.map(s=>st.secrets[s.id]?`<div class="sec-card found"><b>${esc(s.t)}</b><div class="es">${esc(s.es)}</div><div class="small muted">${esc(s.en)}</div><div class="small" style="margin-top:6px">${esc(s.lore)}</div></div>`
     :`<div class="sec-card"><b>???</b><div class="small muted">Somewhere near ${esc(nearB(s))}.</div></div>`).join("")}</div></div>`;wireBack()}
window.renderSecrets=renderSecrets;

/* ---------- Real-life scenes for the trip ---------- */
const sceneDone=(key)=>(right,n)=>{st.sceneDay=st.sceneDay||{};const fresh=st.sceneDay[key]!==today();st.sceneDay[key]=today();
  if(!fresh){gainXP(3*right);return right===n?"Perfect again. Practice makes it automatic.":"Good practice. The fixed phrases stick with repetition."}
  gainXP(12*right+(right===n?30:0));if(right===n)gainCash(30);return right===n?"¡Perfecto! You'd handle this for real.":"You got through it. Replay it from Menu, then Situaciones, until it's automatic."};
const NEWSCN={
 familia:{npc:"bell",theme:"family",title:"La reunión familiar",invite:"¡Mijo! Hoy viene toda la familia. Venga y saluda a todos. (The whole family is coming today. Come say hi to everyone.)",rounds:[
  {who:"Abuela Carmen",say:"¡Ay, por fin lo conozco! Venga, mijo, deme un abrazo.",en:"At last I get to meet you! Come here, son, give me a hug.",ok:"¡Mucho gusto, doña Carmen! Qué alegría conocerla.",wrong:[["¡Hola, abuela! ¿Cómo estás?","She isn't your grandma yet, and tú is too familiar. Use doña Carmen and usted."],["Mucho gusto, doña Carmen. Qué alegría conocerte.","Doña calls for usted: conocerla, not conocerte."],["Igualmente, señora vieja.","Never call her «vieja». «Doña Carmen» is warm and respectful."]],why:"Doña + first name, with usted, is how you greet an older woman warmly."},
  {who:"Tía Tachi",say:"¿Y usted a qué se dedica?",en:"And what do you do for a living?",ok:"Soy militar. Trabajo en la Fuerza Aérea.",wrong:[["Soy militara. Trabajo en la Fuerza Aérea.","«Militar» doesn't change: soy militar."],["Soy militar. Trabajo a la Fuerza Aérea.","You work «en» a place, not «a»."],["Soy en la Fuerza Aérea.","For where you work, say «trabajo en» or «estoy en», never «soy en»."]],why:"«¿A qué se dedica?» asks your job. Answer with «soy…» or «trabajo en…»."},
  {who:"Primo Camilo",say:"¿Y qué tal le parece Medellín?",en:"And how do you like Medellín?",ok:"¡Me encanta! La gente es muy amable.",wrong:[["¡Me encanto! La gente es muy amable.","«Me encanto» means I delight myself. Medellín delights you: me encanta."],["¡Me encanta! La gente son muy amables.","«La gente» is singular in Spanish: la gente es muy amable."],["Me gusta mucho. Las personas es amable.","«Las personas» is plural: las personas son amables."]],why:"Gustar and encantar agree with the thing you like: me encanta la ciudad."},
  {who:"Doña Rina",say:"¿Le sirvo más arroz?",en:"Shall I serve you more rice?",ok:"Bueno, solo un poquito, gracias.",wrong:[["No, gracias, no me gusta.","Turning down her food with «no me gusta» stings. Take a little, or praise it and say you're full."],["Sí, dame más.","«Dame» is tú, and blunt with your girlfriend's mother."],["Bueno, solo un poquita, gracias.","It's «un poquito», masculine like «un poco»."]],why:"Accepting «un poquito» more is the polite move at a Colombian table."},
  {who:"Abuela Carmen",say:"Bueno, mijo, ya está en su casa.",en:"Well, son, this is your home now.",ok:"Muchas gracias, doña Carmen. Me siento como en familia.",wrong:[["De nada, doña Carmen.","«De nada» answers a thank-you. She offered you something, so thank her."],["Gracias. Ahora es mi casa.","It sounds like you're claiming her house. Thank her for the warmth instead."],["Muchas gracias. Me siento como un familia.","Familia is feminine: una familia, or the set phrase «como en familia»."]],why:"«Está en su casa» is a warm welcome. Thank her and show you feel at home."}]},
 misa:{npc:"ruiz",theme:"church",title:"La misa del domingo",invite:"Hijo, ¿nos acompaña a misa? Le enseño las respuestas para que participe. (Join us for Mass? I'll teach you the responses so you can take part.)",rounds:[
  {who:"Padre Juan",say:"El Señor esté con ustedes.",en:"The Lord be with you.",ok:"Y con tu espíritu.",wrong:[["Y con usted también.","Friendly, but the fixed response is «Y con tu espíritu»."],["Amén.","Amén closes prayers. To this greeting you answer «Y con tu espíritu»."],["Igualmente, padre.","That's for small talk, not the liturgy."]],why:"Mass responses are fixed phrases. Learn them and you can join in from the first Sunday."},
  {who:"Lectora",say:"Palabra de Dios.",en:"The word of God.",ok:"Te alabamos, Señor.",wrong:[["Gloria a ti, Señor Jesús.","That one follows the Gospel, when the priest says «Palabra del Señor»."],["Gracias a Dios.","Close in spirit, but after the readings the response is «Te alabamos, Señor»."],["Y con tu espíritu.","That answers «El Señor esté con ustedes»."]],why:"After the first and second readings: «Palabra de Dios», then «Te alabamos, Señor»."},
  {who:"Padre Juan",say:"Palabra del Señor.",en:"The Gospel of the Lord.",ok:"Gloria a ti, Señor Jesús.",wrong:[["Te alabamos, Señor.","That follows the other readings. After the Gospel: «Gloria a ti, Señor Jesús»."],["Amén, padre.","Amén isn't the response here."],["Palabra de Dios.","That's what the reader says, not the response."]],why:"Listen for «del Señor» (the Gospel) versus «de Dios» (the other readings)."},
  {who:"La señora de al lado",say:"La paz sea contigo.",en:"Peace be with you.",ok:"Y contigo también.",wrong:[["Mucho gusto.","It isn't an introduction. Return the peace: «Y contigo también», or simply «La paz»."],["Y con tu espíritu.","That answers the priest. To your neighbor: «Y contigo también» or «La paz»."],["Gracias, igual.","Polite, but the custom is to give the peace back."]],why:"At the sign of peace, a handshake and «la paz» to the people around you is all it takes."},
  {who:"Ministro",say:"El Cuerpo de Cristo.",en:"The Body of Christ.",ok:"Amén.",wrong:[["Gracias.","At Communion the answer is simply «Amén»."],["Y con tu espíritu.","That answers greetings. Here: «Amén»."],["Te alabamos, Señor.","That follows the readings. At Communion: «Amén»."]],why:"«Amén» means «I believe it». It's all you need to say at Communion."},
  {who:"Padre Juan",say:"Pueden ir en paz.",en:"Go in peace.",ok:"Demos gracias a Dios.",wrong:[["Gracias, padre, igualmente.","Small talk comes after Mass. The response is «Demos gracias a Dios»."],["Amén.","Not here. The response is «Demos gracias a Dios»."],["Y con tu espíritu.","That answers «El Señor esté con ustedes»."]],why:"Then comes the best part: coffee and chatting outside the church."}]},
 restaurante:{npc:"ortiz",theme:"cafe",title:"Almuerzo en el restaurante",invite:"¡Siga, siga! Hoy hay bandeja paisa. ¿Le tomo el pedido? (Come in! Today there's bandeja paisa. Can I take your order?)",rounds:[
  {who:"Mesero",say:"Buenas tardes. ¿Ya saben qué van a pedir?",en:"Good afternoon. Do you know what you'd like to order?",ok:"Sí, para mí una bandeja paisa, por favor.",wrong:[["Sí, yo quiero un bandeja paisa.","Bandeja is feminine: una bandeja paisa."],["Sí, por mí una bandeja paisa.","«Para mí» means for me. «Por mí» means by me or on my account."],["Sí, deme una bandeja paisa ya.","«Ya» at the end sounds impatient. Soften it with «por favor»."]],why:"«Para mí…» is the easy way to order your own dish."},
  {who:"Mesero",say:"¿Y para tomar?",en:"And to drink?",ok:"Un jugo de mora en agua, por favor.",wrong:[["Un jugo por mora, por favor.","Flavors take «de»: jugo de mora."],["Una jugo de mora en agua, por favor.","Jugo is masculine: un jugo."],["Para tomar un jugo, gracias por favor.","Tangled. Name the drink and add «por favor»."]],why:"Colombian fruit juice comes «en agua» or «en leche». Mora is Andean blackberry."},
  {who:"Mesero",say:"¿Todo bien con la comida?",en:"Is everything all right with the food?",ok:"Sí, todo está muy rico, gracias.",wrong:[["Sí, todo es muy rico, gracias.","How food tastes right now takes estar: está rico."],["Sí, todos muy ricos.","«Todo» (everything) is singular: todo está muy rico."],["Sí, pero es mucho comida.","Comida is feminine (mucha comida), and it sounds like a complaint."]],why:"«Rico» about food means delicious. Use estar for how it tastes."},
  {who:"Usted",say:"(You want the bill. Get the waiter's attention.)",en:"Ask for the check politely.",ok:"Disculpe, ¿me trae la cuenta, por favor?",wrong:[["¡Oiga! ¡La cuenta!","Too abrupt. «Disculpe» keeps it polite."],["Disculpe, ¿me trae el cheque, por favor?","«Cheque» is a bank check. The bill is «la cuenta»."],["Disculpe, ¿me trae la factura, por favor?","«Factura» is a formal invoice. At the table, ask for «la cuenta»."]],why:"The waiter usually won't bring the bill until you ask. «La cuenta, por favor» does it."},
  {who:"Mesero",say:"¿Desea incluir el servicio voluntario?",en:"Would you like to add the voluntary service charge?",ok:"Sí, claro. Muchas gracias por todo.",wrong:[["Sí, claro. Muchas gracias por toda.","«Por todo» (for everything) is masculine."],["Sí, incluir.","Answer with a full phrase: «Sí, claro»."],["No, gracias, el servicio es gratis.","The service charge is the tip, and saying it's free sounds rude. A simple «no, gracias» would do."]],why:"Colombian restaurants suggest a voluntary service charge, usually 10%. That's the tip, and you can say yes or no."}]},
 llamada:{npc:"lee",theme:"family",title:"Una llamada de Doña Rina",invite:"¡Mijo, su celular está sonando! Es Doña Rina. Conteste, pues. (Your phone is ringing! It's Doña Rina. Answer it.)",rounds:[
  {who:"Doña Rina, por teléfono",say:"¿Aló? ¿Hablo con el novio de Emily?",en:"Hello? Am I speaking with Emily's boyfriend?",ok:"Sí, señora, con él habla. ¿Cómo está?",wrong:[["Sí, soy yo. ¿Cómo estás?","With her, stay with usted: ¿cómo está?"],["Sí, está hablando.","That means «he/she is talking». The phone reply is «con él habla»."],["¿Aló? ¿Quién es usted?","She already asked who you are. Answer first, then ask how she is."]],why:"«Con él habla» (you're speaking with him) is how Colombians confirm who's on the line."},
  {who:"Doña Rina, por teléfono",say:"Bien, gracias a Dios. Mijo, se está cortando la llamada.",en:"Fine, thank God. Son, the call is breaking up.",ok:"¿Me escucha ahora? ¿Mejor?",wrong:[["¿Me escuchas ahora?","Escuchas is tú. With Doña Rina: ¿me escucha?"],["¿Me oye ahora? ¿Mejora?","«Mejora» means «it improves». Just ask «¿mejor?»"],["¿Me cortaste?","That accuses her of hanging up, and it's tú."]],why:"«¿Me escucha?» checks the line. Keep usted all the way."},
  {who:"Doña Rina, por teléfono",say:"Sí, ya. Le cuento: el domingo hacemos sancocho y queremos que vengan.",en:"Yes, now. Listen: on Sunday we're making sancocho and we want you two to come.",ok:"¡Qué bien! Claro que vamos. ¿A qué hora?",wrong:[["¡Qué bien! Claro que vengamos.","«Vengamos» is subjunctive. Here you simply say yes: vamos."],["Bueno, tal vez, no sé.","A vague answer to a family invite sounds like no. Accept warmly."],["¡Qué bien! Claro que vamos. ¿Qué hora es?","«¿Qué hora es?» asks the time right now. You want «¿a qué hora?»"]],why:"«Claro que vamos» accepts warmly. «¿A qué hora?» asks when it starts."},
  {who:"Doña Rina, por teléfono",say:"A la una. ¿Me hace un favor? Dígale a Emily que me llame.",en:"At one. Will you do me a favor? Tell Emily to call me.",ok:"Claro, yo le digo. Con mucho gusto.",wrong:[["Claro, yo la digo.","Decir takes «le» for the person you tell: yo le digo."],["Claro, yo te digo.","«Te» would mean you're telling Doña Rina. «Le» points to Emily."],["Claro, yo le dije.","«Dije» is past tense. You haven't told Emily yet: yo le digo."]],why:"«Yo le digo» (I'll tell her) is short and natural."},
  {who:"Doña Rina, por teléfono",say:"Bueno, mijo, chao pues, que esté bien.",en:"Well, son, bye then, take care.",ok:"Igualmente, señora. Chao, que esté muy bien.",wrong:[["Igualmente. Adiós para siempre.","«Para siempre» means forever. Far too dramatic."],["Igualmente, señora. Chao, que estés bien.","Estés is tú. Keep usted: que esté bien."],["Chao.","Fine with friends. With her, add «igualmente, señora»."]],why:"Colombian goodbyes stretch out. Echo her good wishes back, with usted."}]},
 comoasi:{npc:"vega",theme:"street",title:"¿Cómo así?",invite:"¡Primo! ¿Le hablo rápido como un paisa de verdad? A ver si me entiende. (Shall I talk fast like a real paisa? Let's see if you can follow.)",rounds:[
  {who:"Primo Camilo",say:"Parce, ¿mañana vamos al centro y después a parchar donde los muchachos, o qué?",en:"(He talks fast, with slang. You catch maybe half of it.)",ok:"Perdón, ¿me lo repites más despacio?",wrong:[["Sí, sí, claro.","Saying yes to what you didn't understand is how you end up somewhere unexpected. Ask."],["¿Qué? ¿Qué? ¿Qué?","It sounds rude. Ask him to repeat it slowly."],["Perdón, ¿me lo repites más rápido?","Rápido means faster. You want «más despacio»."]],why:"«¿Me lo repites más despacio?» is your best friend. Use it without shame."},
  {who:"Primo Camilo",say:"¡Jaja! Que si mañana vamos a parchar con los muchachos.",en:"Haha! I said, do you want to hang out with the guys tomorrow?",ok:"¿Qué significa «parchar»?",wrong:[["¿Qué es significa «parchar»?","Drop «es»: ¿qué significa…?"],["¿Cómo se significa «parchar»?","Use «¿qué significa…?» or «¿qué quiere decir…?»"],["No hablo español.","After all this practice? You do. Ask about the one word you missed."]],why:"«¿Qué significa…?» or «¿qué quiere decir…?» asks what one word means."},
  {who:"Primo Camilo",say:"Parchar es salir, pasar el rato juntos. ¿Sí me entiende?",en:"Parchar means going out, hanging out together. Get it?",ok:"¡Ah, ya entendí! Sí, vamos.",wrong:[["¡Ah, ya entendido! Sí, vamos.","Say «ya entendí». «Entendido» alone sounds like a radio check."],["Ah, sí, yo parcho.","He asked if you understood. Confirm first: «ya entendí»."],["¡Ah, ya entendí! Sí, vamos mañana ayer.","«Mañana ayer» is tomorrow yesterday."]],why:"«¡Ya entendí!» shows the repair worked. Then answer his plan."},
  {who:"Usted",say:"(You want to ask how to say «fork» in Spanish.)",en:"You don't know the word for fork.",ok:"¿Cómo se dice «fork» en español?",wrong:[["¿Cómo se llama «fork» en español?","«Se llama» is for names of people and places. For a word: «¿cómo se dice…?»"],["¿Qué dice «fork» en español?","Use «¿cómo se dice…?»"],["¿Cómo se habla «fork» en español?","Hablar means to speak a language. For one word: «¿cómo se dice…?»"]],why:"«¿Cómo se dice…?» fills any gap mid-conversation. A fork is un tenedor."},
  {who:"Primo Camilo",say:"¿Cómo así que no conoce el Parque Explora?",en:"What do you mean you don't know Parque Explora?",ok:"No, todavía no. ¿Me lo recomiendas?",wrong:[["No, ya no. ¿Me lo recomiendas?","«Ya no» means not anymore. «Todavía no» means not yet."],["Sí, todavía no.","«Sí» and «todavía no» contradict each other."],["No, todavía no lo conozco nunca.","«Todavía no» already says it. Adding «nunca» piles on one negative too many."]],why:"«¿Cómo así?» is Colombian for «what do you mean?». You'll hear it every day."}]}};
Object.entries(NEWSCN).forEach(([k,v])=>{if(window.SCN)SCN[k]={theme:v.theme,who:"",title:v.title,pick:v.rounds.length,ordered:true,rounds:v.rounds,done:sceneDone(k)}});
/* the right person offers each scene once a day; after that they talk as usual */
const _talk2=talkTo;
talkTo=function(n){const k=n&&Object.keys(NEWSCN).find(x=>NEWSCN[x].npc===n.id);st.sceneDay=st.sceneDay||{};
  if(k&&st.sceneDay[k]!==today()&&st.sceneOffer!==k+today()&&window.startScene){st.sceneOffer=k+today();save();
    dialog([{who:n.n,t:NEWSCN[k].invite}],()=>startScene(k));return}
  return _talk2.apply(this,arguments)};
const SIT=[["familia","Abuela Carmen"],["misa","Padre Juan"],["restaurante","Chef Ortiz"],["llamada","Tía Tachi"],["comoasi","Primo Camilo"],["parents","Emily"],["cafe","the tinto cart"]];
function renderSituations(){st.sceneDay=st.sceneDay||{};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">Situaciones reales</h1>${backBtn()}</div>
   <div class="win small">Conversations you'll actually have on the trip. Each person offers theirs once a day in the barrio, and you can replay any of them here. Replay until the right answer comes without thinking.</div>
   <div class="opts">${SIT.filter(([k])=>window.SCN&&SCN[k]).map(([k,who])=>`<button class="opt" data-sit="${k}"><span class="k">${st.sceneDay[k]===today()||(k==="parents"&&st.parentsDay===today())?"✓":"·"}</span><span><b>${esc(SCN[k].title)}</b><br><span class="small muted">With ${esc(who)}</span></span></button>`).join("")}</div></div>`;
  wireBack();view.querySelectorAll("[data-sit]").forEach(b=>b.onclick=()=>startScene(b.dataset.sit,{after:()=>openScreen(renderSituations),afterLabel:"More situations"}))}
window.renderSituations=renderSituations;

/* ---------- Menu entries ---------- */
const _menu=renderMenu;
renderMenu=function(){_menu.apply(this,arguments);const anchor=document.getElementById("weekBtn")||document.getElementById("lockerBtn");if(!anchor)return;
  anchor.insertAdjacentHTML("afterend",`<button class="btn gold wide" id="sitBtn">Situaciones reales: practice trip conversations</button><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn wide" id="secBtn">Secretos ${foundN()}/${SECRETS.length}</button><button class="btn wide" id="domBtn">Dominó: ${st.dom.wins} wins</button></div>`);
  document.getElementById("sitBtn").onclick=()=>openScreen(renderSituations);
  document.getElementById("secBtn").onclick=()=>openScreen(renderSecrets);document.getElementById("domBtn").onclick=()=>startDom()};
})();

