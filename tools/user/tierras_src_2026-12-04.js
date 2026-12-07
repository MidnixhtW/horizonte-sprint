/* ===== Las Tierras de Colombia (4 Dec 2026) =====
   A campaign layer built from the games Khi loves. Every answer is a tap or a button press: no typing anywhere.
   1  Las Tierras (Elden Ring): a fogged map of Colombia, Sitios de Gracia, field enemies, elites, two phase bosses,
      pesos you drop when you die and win back by returning, leveling at Gracia, and Ciclo+ (NG+) after the finale.
   2  Telaraña (Spider-Man 2): a 60 second swing across Medellín. Right answers swing you forward, combos open the
      Alas (double distance), wrong answers drop you, and ¡Auxilio! side calls pop up mid-run.
   3  El Mazo (Magic, Slay the Spire 2): a deck of word cards. Combine Sujeto + Verbo + Tiempo + Conector, pick the
      right conjugation, and stack synergies (Irregular, Yo-go, Respeto, Racha, Tilde). Win duels, draft new cards.
   4  Modo Detective (Arkham Knight): scan a sentence, tap the word that is wrong, then pick the fix.
   Right and wrong answers on lesson items go through record(), so readiness, wounds and streaks keep working. */
(function(){
"use strict";
const $t=s=>document.querySelector(s);
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rec=(id,ok)=>{try{if(id&&typeof IBY!=="undefined"&&IBY[id])record(id,ok)}catch(e){}};
const snd=k=>{try{sfx[k]&&sfx[k]()}catch(e){}};
const xp=n=>{try{gainXP(n)}catch(e){}};
const cash=n=>{try{gainCash(n)}catch(e){}};
const sv=()=>{try{save()}catch(e){}};

/* ---------- state ---------- */
const T0={lv:1,hp:null,fl:3,pesos:0,grace:"bog",beat:{},clr:{},stain:null,ng:0,calm:false,intro:false,web:{best:0,runs:0},deck:null,duel:{beat:0},cases:{solved:0,best:{}}};
st.tz=Object.assign(JSON.parse(JSON.stringify(T0)),st.tz||{});
const Z=st.tz;
const maxHp=()=>90+10*Z.lv,dmgBase=()=>16+3*Z.lv,flaskMax=()=>3+Math.floor((Z.lv-1)/6),flaskHeal=()=>40+4*Z.lv;
const lvCost=()=>Math.round(60*Math.pow(1.17,Z.lv-1));
if(Z.hp==null||Z.hp>maxHp())Z.hp=maxHp();

/* ---------- regions ---------- */
const REG=[
 {id:"bog",n:"Bogotá",sub:"El Altiplano",tier:0,chs:[0,1,9],need:[],x:168,y:262,tags:["Saludos","Direcciones","Compras"],ctx:[],
  foes:["Vendedor de Minutos","Ciclista de la Ciclovía"],elite:"El Agente de Tránsito",
  boss:{n:"Don Hernando",t:"Señor del Trancón",art:"🚕",
   intro:["¿Pa' dónde va, mister? En la Séptima nadie avanza sin hablar.","Where to, mister? On the Séptima nobody moves without talking."],
   p2:["¡Ah, sí habla! Entonces agárrese, que viene el trancón de verdad.","Oh, you do speak! Then hold on, here comes the real traffic jam."],
   die:["Listo, mi hermano. Se ganó la carrera.","Alright, brother. You earned the ride."]}},
 {id:"cafe",n:"Eje Cafetero",sub:"Salento",tier:1,chs:[5,7,8],need:["bog"],x:104,y:246,left:1,tags:["Comida"],ctx:[],
  foes:["Recolector Cansado","Turista del Valle de Cocora"],elite:"El Jeepero del Willys",
  boss:{n:"Don Arcadio",t:"Guardián del Cafetal",art:"☕",
   intro:["Mijo, mi abuelo sembró estas matas. ¿Usted qué sabe del pasado?","Son, my grandfather planted these trees. What do you know about the past?"],
   p2:["Antes yo era paciente. Ahora no. ¡Cuénteme bien lo que pasó!","I used to be patient. Not now. Tell me what happened, properly!"],
   die:["Bueno, mijo. Usted sí sabe contar una historia.","Alright, son. You really can tell a story."]}},
 {id:"pal",n:"Palanquero",sub:"Base Aérea",tier:1,chs:[11,15],need:["bog"],x:172,y:206,tags:["Trabajo"],ctx:["On shift","Un turno en la base"],
  foes:["Cabo de Guardia","La Impresora Poseída"],elite:"El Sargento de Turno",
  boss:{n:"Coronel Rojas",t:"Comandante del Hangar",art:"✈️",
   intro:["Técnico, mi computador no prende y tengo reunión en cinco minutos.","Tech, my computer won't turn on and I have a meeting in five minutes."],
   p2:["¿Y el servidor? ¡Todo el hangar está caído! Hable claro, técnico.","And the server? The whole hangar is down! Speak clearly, tech."],
   die:["Buen trabajo. Mañana le firmo la felicitación.","Good work. Tomorrow I'll sign your commendation."]}},
 {id:"med",n:"Medellín",sub:"Valle de Aburrá",tier:2,chs:[12,20,24],need:["cafe"],x:112,y:182,left:1,tags:["Música"],ctx:["With friends","In the studio","Las dos de la mañana"],
  foes:["Parcero de Laureles","Pelao del Metrocable"],elite:"El DJ de Provenza",
  boss:{n:"La Mona",t:"Productora de Envigado",art:"🎧",
   intro:["¿Vos sos el que hace beats? A ver, hablame como un paisa.","You're the one who makes beats? Let's see, talk to me like a paisa."],
   p2:["Eso suena bacano, pero el coro está flojo. ¡Otra toma!","That sounds cool, but the hook is weak. Another take!"],
   die:["¡Qué chimba, parce! Grabamos el viernes.","So good, bro! We record on Friday."]}},
 {id:"ctg",n:"Cartagena",sub:"La Ciudad Amurallada",tier:3,chs:[14,18,19],need:["med"],x:92,y:70,tags:["Familia","Direcciones"],ctx:["In Cartagena","Rumbo a Cartagena"],
  foes:["Vendedor de Gafas","Taxista Costeño"],elite:"El Champetero de Getsemaní",
  boss:{n:"Doña Bendición",t:"Reina de Bazurto",art:"🥭",
   intro:["¡Ajá, mi amor! ¿Qué es la que hay? Aquí se regatea en español.","Hey, love! What's up? Here we haggle in Spanish."],
   p2:["Eche, ¿y ahora me va a hablar de por y para? ¡Concéntrese!","Hey, now you'll talk to me about por and para? Focus!"],
   die:["Ay, qué hombre tan educado. Llévese este mango de regalo.","Oh, what a polite man. Take this mango as a gift."]}},
 {id:"mom",n:"Mompox",sub:"La Depresión Momposina",tier:4,chs:[17,22],need:["ctg"],x:150,y:106,tags:["Iglesia"],ctx:["At church","Lejos de casa","El domingo"],
  foes:["Orfebre de Filigrana","Monaguillo Curioso"],elite:"El Sacristán",
  boss:{n:"Padre Juan",t:"Custodio de la Semana Santa",art:"✝️",
   intro:["Hijo, la paz del Señor. Quiero que me hable con el corazón.","Son, the peace of the Lord. I want you to speak to me from the heart."],
   p2:["Ojalá que entienda esto: la fe se dice en subjuntivo.","I hope you understand this: faith is spoken in the subjunctive."],
   die:["Que Dios lo bendiga, hijo. Vaya en paz.","God bless you, son. Go in peace."]}},
 {id:"fin",n:"La Gran Sobremesa",sub:"La Ceiba Dorada",tier:5,chs:[0,1,5,7,8,9,11,12,14,15,17,18,19,20,22,24],need:["bog","cafe","pal","med","ctg","mom"],all:true,x:62,y:48,tags:["Familia","Iglesia","Comida"],ctx:["With her parents","La primera cena","El domingo","With Emily"],
  foes:["Primo Bromista","Vecina Chismosa"],elite:"Tío Jairo, Rey del Dominó",
  boss:{n:"La Familia",t:"La Gran Sobremesa",art:"🌳",phases:["Rina","Baye","Tachi"],
   intro:["Siéntese, mijo. Hoy toda la familia quiere conocerlo de verdad.","Sit down, son. Today the whole family wants to really know you."],
   p2:["Ahora le toca a Baye. ¡Prepárese, que él pregunta de todo!","Now it's Baye's turn. Get ready, he asks about everything!"],
   p3:["Y por último, Tachi. Ella fue la que crió a todos aquí.","And last, Tachi. She's the one who raised everyone here."],
   die:["Bienvenido a la familia. Aquí siempre hay un plato para usted.","Welcome to the family. Here there's always a plate for you."]}}
];
const RBY={};REG.forEach(r=>RBY[r.id]=r);
const NODES=[{k:"grace",n:"Sitio de Gracia"},{k:"foe",i:0},{k:"case",n:"Escena del crimen"},{k:"foe",i:1},{k:"elite"},{k:"boss"}];
const open=r=>!r.need.length?true:r.all?r.need.every(k=>Z.beat[k]):r.need.some(k=>Z.beat[k]);
const nodeOpen=(r,i)=>i===0||(Z.clr[r.id]||0)>=i;
const S_=r=>1+.28*r.tier+.35*Z.ng,D_=r=>(1+.2*r.tier)*(1+.3*Z.ng);

/* ---------- question pools (all multiple choice) ---------- */
const MITEMS=ITEMS.filter(it=>it.kind==="m"&&it.a&&it.wrong&&it.wrong.length>=2);
const CARDS=ITEMS.filter(it=>it.kind==="c"&&it.a&&it.a.length<=48&&!/:/.test(it.a));
const cardByLid={};CARDS.forEach(c=>(cardByLid[c.lid]=cardByLid[c.lid]||[]).push(c));
function qFromItem(it){return{q:it.q,opts:sh([it.a,...sh(it.wrong).slice(0,3)]),ans:it.a,why:it.why||"",id:it.id}}
function qFromCard(c){const sib=(cardByLid[c.lid]||[]).filter(x=>x.a!==c.a);let w=sh(sib).slice(0,3).map(x=>x.a);
  if(w.length<3)w=w.concat(sh(CARDS.filter(x=>x.ch===c.ch&&x.a!==c.a&&!w.includes(x.a))).slice(0,3-w.length).map(x=>x.a));
  if(w.length<2)return null;return{q:c.q,opts:sh([c.a,...w]),ans:c.a,why:"",id:c.id,tag:"Recuerda · Recall"}}
function qFromS(s){return{q:s.t,ctx:s.c,opts:sh(s.o.slice()),ans:s.o[s.m],why:s.w||"",tag:"Situación"}}
function qFromT(t){return{q:"«"+t.t+"»",ctx:t.who,opts:sh([t.a.ans,...t.a.no]),ans:t.a.ans,why:t.why||"",tag:"Situación"}}
const regItems=r=>MITEMS.filter(it=>r.chs.includes(it.ch));
const regCards=r=>CARDS.filter(c=>r.chs.includes(c.ch));
function regTalk(r){const a=(typeof S!=="undefined"?S:[]).filter(s=>r.ctx.some(c=>s.c===c)).map(qFromS);
  const b=(typeof TICKETS!=="undefined"?TICKETS:[]).filter(t=>t.a&&t.a.type==="pick"&&r.tags.includes(t.tag)).map(qFromT);return sh(a.concat(b))}
function deckOf(r,kind){const it=sh(regItems(r)).map(qFromItem);
  if(kind==="foe")return it;
  const cs=sh(regCards(r)).map(qFromCard).filter(Boolean),tk=regTalk(r);
  if(kind==="elite")return mix([it,cs],[.65,.35]);
  return{p1:mix([it,tk],[.7,.3]),p2:mix([cs,tk,it],[.4,.35,.25])}}
function mix(lists,w){const out=[],L=lists.map(x=>x.slice());for(let i=0;i<60;i++){let r=Math.random(),k=0;for(;k<w.length-1;k++){if(r<w[k])break;r-=w[k]}let src=L[k].length?L[k]:L.find(x=>x.length);if(!src)break;out.push(src.shift())}return out}

/* ---------- styles ---------- */
document.head.insertAdjacentHTML("beforeend",`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&display=swap"><style id="tz-css">
#tz-root{--tzg:#d9b45a;--tzg2:#f4dc8f;--tzd:#0b0d14;--tzc:#3fd8e8;--tzr:#e0463a;--tzf:"Cinzel",Georgia,"Times New Roman",serif}
#tz-root .tz-h{font-family:var(--tzf);color:var(--tzg2);letter-spacing:.06em;text-shadow:0 0 14px rgba(217,180,90,.35);margin:0}
#tz-root .tz-sub{font-family:var(--tzf);color:var(--tzg);font-size:12px;letter-spacing:.18em;text-transform:uppercase}
#tz-root .tz-card{background:linear-gradient(180deg,rgba(20,22,32,.92),rgba(10,11,18,.95));border:1px solid rgba(217,180,90,.35);border-radius:12px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.5),inset 0 1px 0 rgba(244,220,143,.08)}
#tz-root .tz-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}
#tz-root .tz-stats b{display:block;font-family:var(--tzf);color:var(--tzg2);font-size:18px}
#tz-root .tz-stats span{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
#tz-root .tz-map{width:100%;max-width:440px;display:block;margin:0 auto}
#tz-root .tz-map .rg{cursor:pointer}
#tz-root .tz-map .rg:focus{outline:none}
#tz-root .tz-map .rg:focus circle.ring,#tz-root .tz-map .rg:hover circle.ring{stroke:#fff}
#tz-root .tz-modes{display:grid;grid-template-columns:1fr;gap:8px}
#tz-root .tz-mode{display:grid;grid-template-columns:44px 1fr auto;gap:12px;align-items:center;text-align:left;padding:12px 14px;border-radius:12px;border:1px solid rgba(217,180,90,.3);background:linear-gradient(135deg,rgba(30,32,46,.9),rgba(12,14,22,.95));cursor:pointer;min-height:64px}
#tz-root .tz-mode .ic{font-size:26px;text-align:center}
#tz-root .tz-mode b{font-family:var(--tzf);color:var(--tzg2);font-size:15px;letter-spacing:.04em}
#tz-root .tz-mode small{display:block;color:var(--muted);font-size:13px;line-height:1.35}
#tz-root .tz-node{display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;width:100%;text-align:left;padding:12px;border-radius:10px;border:1px solid rgba(217,180,90,.25);background:rgba(16,18,28,.9);cursor:pointer;min-height:58px}
#tz-root .tz-node[disabled]{opacity:.35;cursor:default}
#tz-root .tz-node.done{border-color:rgba(74,217,145,.45)}
#tz-root .tz-node.boss{border-color:var(--tzg);box-shadow:0 0 18px rgba(217,180,90,.2)}
#tz-root .tz-node .ic{font-size:22px;text-align:center}
#tz-root .tz-node b{font-family:var(--tzf);letter-spacing:.03em}
#tz-root .tz-path{display:flex;flex-direction:column;gap:6px;position:relative}
#tz-root .tz-bossbar{position:relative;height:10px;background:#1a0c0c;border:1px solid rgba(217,180,90,.5);border-radius:2px;overflow:hidden}
#tz-root .tz-bossbar>i{position:relative;z-index:1;display:block;height:100%;background:linear-gradient(90deg,#8a1c14,#d33a2c)}
#tz-root .tz-bossbar>u{position:absolute;z-index:0;inset:0 auto 0 0;background:rgba(244,220,143,.5);text-decoration:none}
#tz-root .tz-me{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}
#tz-root .tz-hpb{height:10px;background:#140a0a;border:1px solid rgba(255,255,255,.15);border-radius:2px;overflow:hidden}
#tz-root .tz-hpb>i{display:block;height:100%;background:linear-gradient(90deg,#b3261e,#ef5350)}
#tz-root .tz-wind{height:6px;background:rgba(255,255,255,.06);border-radius:3px;overflow:hidden}
#tz-root .tz-wind>i{display:block;height:100%;background:linear-gradient(90deg,var(--tzg),var(--tzr));width:0}
#tz-root .tz-foe{display:grid;grid-template-columns:64px 1fr;gap:12px;align-items:center}
#tz-root .tz-foe .art{font-size:42px;width:64px;height:64px;display:grid;place-items:center;border-radius:12px;background:radial-gradient(circle,rgba(217,180,90,.22),transparent 70%)}
#tz-root .tz-foe.hit .art{animation:tzHit .3s}
@keyframes tzHit{30%{transform:translateX(8px) scale(.94);filter:brightness(2.4)}}
#tz-root .tz-say{font-style:italic;border-left:3px solid var(--tzg);padding:6px 0 6px 12px}
#tz-root .tz-say b{display:block;font-style:normal;font-weight:600}
#tz-root .tz-say span{display:block;font-size:13px;color:var(--muted)}
#tz-root .tz-ctx{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--tzg)}
#tz-root .tz-fb{border-radius:10px;padding:10px 12px;border:1px solid var(--line);background:rgba(16,18,28,.9)}
#tz-root .tz-fb.ok{border-color:var(--good)}#tz-root .tz-fb.no{border-color:var(--bad)}
.tz-dead{position:fixed!important;inset:0!important;z-index:9000!important;display:grid!important;place-items:center;background:rgba(0,0,0,.78)!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:0!important;pointer-events:none;animation:tzFade 2.6s forwards}
.tz-dead>div{font-family:"Cinzel",Georgia,"Times New Roman",serif!important;font-weight:700;font-size:clamp(30px,8vw,60px)!important;letter-spacing:.12em;color:#c8382c!important;text-shadow:0 0 24px rgba(179,38,30,.6);text-align:center;width:100%;background:linear-gradient(90deg,transparent,rgba(0,0,0,.9) 20%,rgba(0,0,0,.9) 80%,transparent)!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:14px 8px!important;line-height:1.2}
.tz-dead.win>div{color:#f4dc8f!important;text-shadow:0 0 24px rgba(244,220,143,.6)}
@keyframes tzFade{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
#tz-root .tz-btnrow{display:flex;gap:8px;flex-wrap:wrap}
#tz-root .tz-btnrow .btn{flex:1 1 140px}
/* telaraña */
#tz-root .tz-sky{position:relative;height:170px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#05070f 0%,#0d1730 60%,#1b2a4a 100%);border:1px solid rgba(63,216,232,.3)}
#tz-root .tz-sky .l1,#tz-root .tz-sky .l2{position:absolute;left:0;bottom:0;height:100%;width:400%;background-repeat:repeat-x;background-position:0 100%;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
#tz-root .tz-hero{z-index:2;position:absolute;left:28%;top:58%;width:14px;height:14px;border-radius:50%;background:var(--tzc);box-shadow:0 0 14px var(--tzc),0 0 30px rgba(63,216,232,.6);transform:translate(-50%,-50%)}
#tz-root .tz-web{position:absolute;left:28%;top:0;width:2px;height:58%;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.85));transform-origin:50% 0;transform:rotate(18deg)}
#tz-root .tz-sky.swing .tz-hero{animation:tzSwing .6s cubic-bezier(.3,.7,.3,1)}
#tz-root .tz-sky.swing .tz-web{animation:tzWeb .6s cubic-bezier(.3,.7,.3,1)}
#tz-root .tz-sky.fall .tz-hero{animation:tzFall .6s ease-in}
#tz-root .tz-sky.fall .tz-web{opacity:0}
#tz-root .tz-sky.wings .tz-hero{background:var(--tzg2);box-shadow:0 0 18px var(--tzg2),0 0 40px rgba(244,220,143,.7)}
@keyframes tzSwing{0%{transform:translate(-50%,-50%)}50%{transform:translate(40%,-10%)}100%{transform:translate(-50%,-50%)}}
@keyframes tzWeb{0%{transform:rotate(18deg)}50%{transform:rotate(-22deg)}100%{transform:rotate(18deg)}}
@keyframes tzFall{40%{transform:translate(-50%,80%)}100%{transform:translate(-50%,-50%)}}
#tz-root .tz-hudw{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center}
#tz-root .tz-hudw b{font-family:var(--tzf);font-size:20px;color:var(--tzc);display:block}
#tz-root .tz-hudw span{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
#tz-root .tz-auxilio{border:2px solid var(--tzr);border-radius:10px;padding:8px 12px;background:rgba(224,70,58,.12);font-weight:700;animation:tzBlink 1s steps(2) 3}
@keyframes tzBlink{50%{opacity:.4}}
/* detective */
#tz-root .tz-scan{position:relative;border-radius:12px;padding:18px 14px;background:linear-gradient(180deg,rgba(8,30,36,.95),rgba(4,14,20,.95));border:1px solid rgba(63,216,232,.45);box-shadow:inset 0 0 40px rgba(63,216,232,.12);overflow:hidden}
#tz-root .tz-scan::after{content:"";position:absolute;left:0;right:0;height:40px;top:-40px;background:linear-gradient(180deg,transparent,rgba(63,216,232,.25),transparent);animation:tzSweep 2.4s linear infinite;pointer-events:none}
@keyframes tzSweep{to{top:100%}}
#tz-root .tz-sent{display:flex;flex-wrap:wrap;gap:6px;font-size:20px;line-height:1.5}
#tz-root .tz-w{appearance:none;border:1px dashed rgba(63,216,232,.35);background:rgba(63,216,232,.06);color:#e6fbff;border-radius:6px;padding:4px 8px;cursor:pointer;font:inherit}
#tz-root .tz-w:hover,#tz-root .tz-w:focus-visible{background:rgba(63,216,232,.22);border-style:solid}
#tz-root .tz-w.hit{border:2px solid var(--tzr);background:rgba(224,70,58,.25)}
#tz-root .tz-w.okw{border:2px solid var(--good);background:rgba(74,217,145,.2)}
#tz-root .tz-w[disabled]{cursor:default}
#tz-root .tz-hint{font-size:15px;color:var(--muted);align-self:center}
/* mazo */
#tz-root .tz-hand{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
#tz-root .tz-c{position:relative;appearance:none;text-align:left;border-radius:10px;border:2px solid var(--cc,#555);background:linear-gradient(170deg,rgba(255,255,255,.07),rgba(0,0,0,.25)),#141724;padding:8px;min-height:104px;cursor:pointer;color:var(--ink);display:flex;flex-direction:column;gap:3px;transition:transform .12s}
#tz-root .tz-c .ty{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--cc)}
#tz-root .tz-c .nm{font-family:var(--tzf);font-size:16px;font-weight:700;line-height:1.15}
#tz-root .tz-c .fx{font-size:11px;color:var(--muted);line-height:1.25;margin-top:auto}
#tz-root .tz-c .co{position:absolute;right:6px;top:6px;width:22px;height:22px;border-radius:50%;background:#0b0d14;border:1px solid var(--tzg);display:grid;place-items:center;font-size:12px;font-weight:700;color:var(--tzg2)}
#tz-root .tz-c.sel{transform:translateY(-6px);box-shadow:0 0 0 2px #fff,0 8px 20px rgba(0,0,0,.5)}
#tz-root .tz-c[disabled]{opacity:.35;cursor:default}
#tz-root .tz-syn{display:flex;flex-wrap:wrap;gap:6px}
#tz-root .tz-syn span{font-size:12px;padding:3px 9px;border-radius:999px;border:1px solid var(--tzg);color:var(--tzg2);background:rgba(217,180,90,.1)}
#tz-root .tz-intent{font-size:14px;padding:4px 10px;border-radius:999px;border:1px solid var(--tzr);color:#ffb4ab;display:inline-block}
#tz-root .tz-intent.blk{border-color:var(--tzc);color:#bff4fa}
#tz-root .tz-eng{display:flex;gap:4px}#tz-root .tz-eng i{width:16px;height:16px;border-radius:50%;background:var(--tzg);box-shadow:0 0 8px rgba(217,180,90,.7)}#tz-root .tz-eng i.off{background:#2a2d3a;box-shadow:none}
@media (prefers-reduced-motion:reduce){#tz-root *{animation:none!important;transition:none!important}}
</style>`);


/* ---------- FEEL LAYER: the console fidelity standard, adapted to a DOM / SVG game ----------
   No 3D renderer here, so PBR, HDR buffers, TAA and shadow maps don't apply. What does apply:
   data-driven tuning (TUNE), a small event bus, critically damped springs on every bar and camera value
   (no linear tweens), a 120 Hz fixed-timestep loop with render interpolation, trauma-based shake (trauma^2),
   handheld micro-motion in fights, hit-stop, emissive impact flash + directional sparks, a layered impact sound
   (transient crack + mid punch + sub thump, randomized pitch and volume, short reverb), an attack tell during the
   enemy wind-up, three-plane parallax with haze in Telaraña, drifting embers on the map, and an optical finish
   (vignette at 15% or less, 1.8% film grain). Reduced-motion turns the movement off. */
const TUNE={dt:1/120,maxFrame:.25,
 spring:{k:180},ghostWait:420,
 hitstop:{hit:45,crit:75,felled:120},
 trauma:{hit:.26,crit:.48,hurt:.42,swing:.12,fall:.3,death:.85,felled:.7,decay:1.5,maxDeg:1.4,maxPx:9},
 handheld:{deg:.05,px:.6},
 fov:{wings:1.05,fall:.96,rest:1},
 flash:{ms:85},sparks:{hit:14,crit:28,swing:6,felled:60},
 audio:{pitch:.04,db:1.5,wet:.16},
 finish:{vignette:.15,grain:.018}};
const BUS={};const on=(e,f)=>(BUS[e]=BUS[e]||[]).push(f);const emit=(e,d)=>(BUS[e]||[]).forEach(f=>{try{f(d||{})}catch(x){}});
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const SP={};let trauma=0,hitUntil=0,acc=0,last=0,live=false,clock=0;
const ph=[Math.random()*99,Math.random()*99,Math.random()*99];
const nz=(t,i)=>Math.sin(t*1.7+ph[i])*.5+Math.sin(t*3.1+ph[i]*1.3)*.3+Math.sin(t*6.3+ph[i]*.7)*.2;
function springTo(key,el,target,o){o=o||{};let s=SP[key];if(!s||o.reset){s=SP[key]={x:o.from!=null?o.from:target,px:0,v:0,t:target,wait:0};s.px=s.x}
  s.t=target;s.el=el;s.prop=o.prop||"width";s.unit=o.unit!=null?o.unit:"%";if(o.wait)s.wait=performance.now()+o.wait;
  if(el){if(s.prop==="width")el.style.transition="none";apply(s,s.x)}kick()}
function apply(s,v){if(!s.el||!s.el.isConnected)return;if(s.prop==="width")s.el.style.width=Math.max(0,Math.min(100,v))+"%";else if(s.prop==="tx")s.el.style.transform=`translateX(${-v}px)`;else if(s.prop==="left")s.el.style.left=v+"%"}
const settled=s=>Math.abs(s.x-s.t)<.05&&Math.abs(s.v)<.05;
function kick(){if(!live){live=true;last=performance.now();requestAnimationFrame(loop)}}
function loop(t){const ft=Math.min(TUNE.maxFrame,(t-last)/1000||0);last=t;acc+=ft;const now=performance.now(),frozen=now<hitUntil,k=TUNE.spring.k,c=2*Math.sqrt(k);
  while(acc>=TUNE.dt){for(const key in SP){const s=SP[key];s.px=s.x;if(frozen||now<s.wait)continue;const a=-k*(s.x-s.t)-c*s.v;s.v+=a*TUNE.dt;s.x+=s.v*TUNE.dt}
    trauma=Math.max(0,trauma-TUNE.trauma.decay*TUNE.dt);clock+=TUNE.dt;acc-=TUNE.dt}
  const al=acc/TUNE.dt;let busy=false;
  for(const key in SP){const s=SP[key];if(key==="fov")continue;apply(s,s.px+(s.x-s.px)*al);if(!settled(s))busy=true}
  const root=document.getElementById("tz-root"),fight=!!document.getElementById("tz-fight"),fov=SP.fov?SP.fov.px+(SP.fov.x-SP.fov.px)*al:1;
  if(SP.fov&&!settled(SP.fov))busy=true;
  if(root){if(RM.matches){root.style.transform=""}else{const T=trauma*trauma,hh=fight?1:0;
    const x=TUNE.trauma.maxPx*T*nz(clock*9,0)+TUNE.handheld.px*hh*nz(clock*.35,1),y=TUNE.trauma.maxPx*T*nz(clock*9,1)+TUNE.handheld.px*hh*nz(clock*.35,2),r=TUNE.trauma.maxDeg*T*nz(clock*9,2)+TUNE.handheld.deg*hh*nz(clock*.4,0);
    root.style.transform=(T>0||hh)?`translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg)`:"";
    const sky=document.getElementById("tzSky");if(sky){sky.style.transform=`scale(${fov.toFixed(4)})`;const cam=SP.cam?SP.cam.px+(SP.cam.x-SP.cam.px)*al:0;[["tzL0",.06],["tzL2",.15],["tzL1",.4],["tzL3",.9]].forEach(([id,f])=>{const l=document.getElementById(id);if(l)l.style.transform=`translateX(${-((cam*f)%400)}px)`})}
    if(T>0||hh)busy=true}}
  if(parts.length){stepParts(ft);busy=true}
  if(busy)requestAnimationFrame(loop);else live=false}
/* particles: directional sparks with gravity, additive glow */
let cvP=null,cxP=null;const parts=[];
function sparks(el,n,col,dir){if(RM.matches||!el)return;if(!cvP){cvP=document.createElement("canvas");cvP.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:8500";document.body.appendChild(cvP);cxP=cvP.getContext("2d")}
  cvP.width=innerWidth*devicePixelRatio;cvP.height=innerHeight*devicePixelRatio;const b=el.getBoundingClientRect(),x0=b.left+b.width/2,y0=b.top+b.height/2,base=dir==null?-Math.PI/2:dir;
  for(let i=0;i<n;i++){const a=base+(Math.random()-.5)*2.2,sp=180+Math.random()*420;parts.push({x:x0,y:y0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:.35+Math.random()*.4,age:0,col,w:1+Math.random()*2})}kick()}
function stepParts(dt){const d=devicePixelRatio;cxP.setTransform(d,0,0,d,0,0);cxP.clearRect(0,0,innerWidth,innerHeight);cxP.globalCompositeOperation="lighter";
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>=p.life){parts.splice(i,1);continue}p.vy+=900*dt;p.vx*=.985;const px=p.x,py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-p.age/p.life;
    cxP.strokeStyle=p.col;cxP.globalAlpha=f;cxP.lineWidth=p.w;cxP.shadowBlur=8;cxP.shadowColor=p.col;cxP.beginPath();cxP.moveTo(px,py);cxP.lineTo(p.x,p.y);cxP.stroke()}
  cxP.globalAlpha=1;if(!parts.length)cxP.clearRect(0,0,innerWidth,innerHeight)}
function flash(el,col){if(RM.matches||!el)return;const b=el.getBoundingClientRect(),d=document.createElement("div");
  d.style.cssText=`position:fixed;left:${b.left+b.width/2-90}px;top:${b.top+b.height/2-90}px;width:180px;height:180px;border-radius:50%;pointer-events:none;z-index:8400;background:radial-gradient(circle,${col} 0%,transparent 65%);mix-blend-mode:screen`;
  document.body.appendChild(d);d.animate([{opacity:1,transform:"scale(.6)"},{opacity:0,transform:"scale(1.35)"}],{duration:TUNE.flash.ms,easing:"cubic-bezier(.2,.9,.3,1)"}).onfinish=()=>d.remove()}
function edgeHurt(){if(RM.matches)return;const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:8400;box-shadow:inset 0 0 120px 30px rgba(200,40,30,.55)";document.body.appendChild(d);
  d.animate([{opacity:1},{opacity:0}],{duration:420,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>d.remove()}
/* layered impact audio */
let AC=null,REV=null;
function ac(){if(!st.sound)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  if(!REV){REV=AC.createConvolver();const len=AC.sampleRate*.6,buf=AC.createBuffer(2,len,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}REV.buffer=buf;const g=AC.createGain();g.gain.value=TUNE.audio.wet;REV.connect(g);g.connect(AC.destination)}return AC}catch(e){return null}}
const rnd=(r)=>1+(Math.random()*2-1)*r,dbR=()=>Math.pow(10,(Math.random()*2-1)*TUNE.audio.db/20);
function voice(a,type,f0,f1,dur,vol,t){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);g.connect(REV);o.start(t);o.stop(t+dur+.02)}
function crack(a,vol,t,hp){const len=Math.floor(a.sampleRate*.035),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type="highpass";f.frequency.value=hp;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);g.connect(REV);s.start(t)}
function boom(power,kind){const a=ac();if(!a)return;const t=a.currentTime+.005,p=rnd(TUNE.audio.pitch),v=dbR()*.9;
  if(kind==="hurt"){voice(a,"sine",90*p,40,.25,.22*v,t);crack(a,.05*v,t,900);return}
  crack(a,(.07+.05*power)*v,t,2600*p);voice(a,"triangle",190*p,95,.09,(.10+.06*power)*v,t);voice(a,"sine",62*p,36,.18+.1*power,(.20+.12*power)*v,t)}
/* wire events to channels */
const foeEl=()=>document.querySelector("#tz-root #tzFoe .art")||document.querySelector("#tz-root #tzFoe");
on("impact",d=>{const crit=!!d.crit,el=foeEl();hitUntil=performance.now()+(crit?TUNE.hitstop.crit:TUNE.hitstop.hit);trauma=Math.min(1,trauma+(crit?TUNE.trauma.crit:TUNE.trauma.hit));
  flash(el,crit?"rgba(255,230,160,.95)":"rgba(255,245,220,.75)");sparks(el,crit?TUNE.sparks.crit:TUNE.sparks.hit,crit?"#f4dc8f":"#ffd9a0",-Math.PI/2-.5);boom(crit?1:.45,"hit");kick()});
on("hurt",d=>{trauma=Math.min(1,trauma+(d.soft?TUNE.trauma.fall:TUNE.trauma.hurt));edgeHurt();boom(0,"hurt");kick()});
on("swing",d=>{trauma=Math.min(1,trauma+TUNE.trauma.swing);sparks(document.querySelector("#tz-root .tz-hero"),TUNE.sparks.swing,d.wings?"#f4dc8f":"#3fd8e8",Math.PI);springTo("fov",null,d.wings?TUNE.fov.wings:TUNE.fov.rest,{unit:""})});
on("fall",()=>{springTo("fov",null,TUNE.fov.fall,{unit:""});setTimeout(()=>springTo("fov",null,TUNE.fov.rest,{unit:""}),380)});
on("death",()=>{trauma=TUNE.trauma.death;boom(0,"hurt");edgeHurt();kick()});
on("felled",()=>{hitUntil=performance.now()+TUNE.hitstop.felled;trauma=TUNE.trauma.felled;const el=foeEl();flash(el,"rgba(255,230,160,1)");sparks(el,TUNE.sparks.felled,"#f4dc8f");boom(1.4,"hit");kick()});
/* optical finish: vignette + grain, one overlay per screen */
const GRAIN=`url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>")`;
document.head.insertAdjacentHTML("beforeend",`<style id="tz-feel">
body:has(#tz-root) .tz-finish{position:fixed;inset:0;pointer-events:none;z-index:30;background:radial-gradient(ellipse at 50% 45%,transparent 55%,rgba(0,0,0,${TUNE.finish.vignette}) 100%)}
body:has(#tz-root) .tz-finish::after{content:"";position:absolute;inset:-50%;background-image:${GRAIN};opacity:${TUNE.finish.grain};animation:tzGrain .5s steps(4) infinite}
@keyframes tzGrain{25%{transform:translate(-4%,3%)}50%{transform:translate(3%,-5%)}75%{transform:translate(-2%,-3%)}}
#tz-root{will-change:transform;transform-origin:50% 30%}
#tz-root .tz-foe.tell .art{box-shadow:0 0 0 2px rgba(224,70,58,.9),0 0 28px rgba(224,70,58,.65);background:radial-gradient(circle,rgba(224,70,58,.35),transparent 70%)}
#tz-root .tz-sky{transform-origin:28% 60%}
#tz-root .tz-sky .l0,#tz-root .tz-sky .l3{position:absolute;left:0;bottom:0;height:100%;width:400%;background-repeat:repeat-x;background-position:0 100%}
#tz-root .tz-sky .l0{opacity:.55;filter:saturate(.6)}
#tz-root .tz-sky .haze{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,rgba(40,62,104,.55) 0%,rgba(40,62,104,.18) 28%,transparent 55%)}
#tz-root .tz-sky .l3{filter:blur(2.5px);opacity:.95;z-index:3}
#tz-root .tz-sky .l1,#tz-root .tz-sky .l2{transition:none!important}
@media (prefers-reduced-motion:reduce){body:has(#tz-root) .tz-finish::after{animation:none}}
</style>`);
function finish(){if(!document.querySelector(".tz-finish")){const d=document.createElement("div");d.className="tz-finish";document.body.appendChild(d)}}

/* ---------- screen helpers ---------- */
const onScr=id=>{const e=document.getElementById(id);return !!e&&!view.hidden};
let TMR=null;const stopT=()=>{if(TMR){clearInterval(TMR);TMR=null}};
function page(title,sub,body,backLbl,backFn){stopT();finish();
  view.innerHTML=`<div class="stack hz-nogl" id="tz-root"><div class="row" style="justify-content:space-between;align-items:center"><div><h1 class="tz-h" style="font-size:20px">${title}</h1>${sub?`<div class="tz-sub">${sub}</div>`:""}</div><button class="btn sm" id="tzBack">${backLbl||"Volver · Back"}</button></div>${body}</div>`;
  $t("#tzBack").onclick=backFn||(()=>{stopT();toWorld()});window.scrollTo(0,0)}
const go=fn=>openScreen(fn);
const say=(l)=>l?`<div class="tz-say"><b>${E(l[0])}</b><span>${E(l[1])}</span></div>`:"";
function banner(txt,win){const r=document.body;const d=document.createElement("div");d.className="tz-dead hz-nogl"+(win?" win":"");d.innerHTML=`<div>${E(txt)}</div>`;["background","border","border-radius","box-shadow"].forEach(k=>d.style.setProperty(k,k==="background"?(win?"rgba(0,0,0,.35)":"rgba(0,0,0,.78)"):"none","important"));d.style.setProperty("border-radius","0","important");r.appendChild(d);setTimeout(()=>d.remove(),2700)}
function optsHTML(q,dis){return `<div class="opts">${q.opts.map((o,i)=>`<button class="opt" data-k="${i}" ${dis?"disabled":""}><span class="k">${i+1}</span><span>${E(o)}</span></button>`).join("")}</div>`}
function markOpts(q,pick){view.querySelectorAll("#tz-root .opt").forEach(b=>{const t=q.opts[+b.dataset.k];b.disabled=true;if(t===q.ans)b.classList.add("ok");else if(+b.dataset.k===pick)b.classList.add("no");else b.classList.add("gone")})}
addEventListener("keydown",e=>{if(!document.getElementById("tz-root"))return;const t=e.target;if(t&&/input|textarea/i.test(t.tagName))return;
  if(/^[1-9]$/.test(e.key)){const b=view.querySelector(`#tz-root .opt[data-k="${+e.key-1}"]:not([disabled])`)||view.querySelectorAll("#tz-root .tz-c:not([disabled])")[+e.key-1];if(b){e.preventDefault();b.click()}}
  else if(e.key==="Enter"||e.key===" "){const n=view.querySelector("#tz-root [data-next]");if(n&&document.activeElement===document.body){e.preventDefault();n.click()}}});

/* ================= HUB ================= */
function colombiaSVG(){const pts="62,118 54,98 70,84 92,62 104,40 128,30 150,18 176,8 204,4 214,16 196,34 206,56 222,84 236,110 270,120 292,150 286,176 262,186 268,214 284,240 282,290 266,320 250,352 244,392 228,396 216,362 186,344 150,332 120,318 96,322 78,306 64,282 48,262 40,232 46,200 38,170 50,146";
  const river="M134,340 C142,310 150,280 158,250 C162,224 158,206 156,190 C152,160 154,130 150,106 C146,86 132,66 118,44";
  const reg=REG.map(r=>{const o=open(r),b=Z.beat[r.id],cur=Z.grace===r.id;const col=b?"#f4dc8f":o?"#d9b45a":"#3a3f52";
   return `<g class="rg" tabindex="0" role="button" data-rg="${r.id}" aria-label="${E(r.n)}${o?"":" (locked)"}">
   ${o?"":`<circle cx="${r.x}" cy="${r.y}" r="30" fill="#05060a" opacity=".75" filter="url(#tzBlur)"/>`}
   <circle class="ring" cx="${r.x}" cy="${r.y}" r="${r.id==="fin"?13:10}" fill="${o?"rgba(217,180,90,.18)":"#141621"}" stroke="${col}" stroke-width="2"/>
   ${b?`<path d="M${r.x-5},${r.y} l4,4 l7,-8" stroke="#f4dc8f" stroke-width="2.4" fill="none"/>`:o?`<circle cx="${r.x}" cy="${r.y}" r="3.5" fill="${col}"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`:`<text x="${r.x}" y="${r.y+4}" text-anchor="middle" font-size="10" fill="#555">?</text>`}
   ${cur?`<circle cx="${r.x}" cy="${r.y}" r="17" fill="none" stroke="#f4dc8f" stroke-dasharray="3 4" opacity=".8"><animateTransform attributeName="transform" type="rotate" from="0 ${r.x} ${r.y}" to="360 ${r.x} ${r.y}" dur="12s" repeatCount="indefinite"/></circle>`:""}
   <text x="${r.x+(r.left?-16:16)}" y="${r.y+4}" text-anchor="${r.left?"end":"start"}" font-family="Cinzel,Georgia,serif" font-size="11" fill="${o?"#f4dc8f":"#5a5f72"}" letter-spacing=".5">${E(o?r.n:"???")}</text></g>`}).join("");
  return `<svg class="tz-map" viewBox="0 0 300 400" role="img" aria-label="Mapa de Colombia">
  <defs><filter id="tzBlur"><feGaussianBlur stdDeviation="6"/></filter><linearGradient id="tzFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a6a" stop-opacity="0"/><stop offset=".55" stop-color="#3a4a6a" stop-opacity=".12"/><stop offset="1" stop-color="#3a4a6a" stop-opacity=".38"/></linearGradient><radialGradient id="tzTree" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4dc8f" stop-opacity=".55"/><stop offset="1" stop-color="#f4dc8f" stop-opacity="0"/></radialGradient></defs>
  <rect width="300" height="400" fill="#06070c"/>
  <circle cx="62" cy="48" r="70" fill="url(#tzTree)"><animate attributeName="opacity" values=".7;1;.7" dur="5s" repeatCount="indefinite"/></circle>
  <polygon points="${pts}" fill="#10131c" stroke="#3b3424" stroke-width="1.5"/>
  <rect x="0" y="230" width="300" height="170" fill="url(#tzFog)" pointer-events="none"/>
  <path d="${river}" stroke="#1f4a66" stroke-width="2" fill="none" opacity=".8"/>
  <text x="200" y="300" font-family="Cinzel,Georgia,serif" font-size="9" fill="#2c3040" letter-spacing="2">AMAZONÍA</text>
  <text x="18" y="250" font-family="Cinzel,Georgia,serif" font-size="8" fill="#1d3550" letter-spacing="2" transform="rotate(-80 18 250)">PACÍFICO</text>
  <text x="150" y="22" font-family="Cinzel,Georgia,serif" font-size="8" fill="#1d3550" letter-spacing="2">MAR CARIBE</text>
  ${reg}${RM.matches?"":Array.from({length:16},(_,i)=>{const x=(i*53+17)%300,y=330+((i*37)%70),d=9+(i%5)*3,r=.8+(i%3)*.6;return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4dc8f" opacity="0" pointer-events="none"><animate attributeName="cy" values="${y};${y-260}" dur="${d}s" begin="-${i*1.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.7;0" dur="${d}s" begin="-${i*1.3}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x+12};${x-6};${x}" dur="${d*.7}s" repeatCount="indefinite"/></circle>`}).join("")}</svg>`}
function renderHub(){if(!Z.intro)return renderIntro();
  const nb=Object.keys(Z.beat).length;
  page("Las Tierras",`de Colombia${Z.ng?" · Ciclo "+(Z.ng+1):""}`,`
  <div class="tz-card tz-stats"><div><b>${Z.lv}</b><span>Nivel</span></div><div><b>${Z.hp}/${maxHp()}</b><span>Vida</span></div><div><b>${Z.fl}</b><span>Tintos</span></div><div><b>${Z.pesos}</b><span>Pesos</span></div></div>
  ${Z.stain?`<div class="tz-fb no small">Tus ${Z.stain.p} pesos siguen tirados en ${E(RBY[Z.stain.r].n)}. Go back to that spot to pick them up. Die again first and they're gone.</div>`:""}
  <div class="tz-card" style="padding:8px">${colombiaSVG()}<div class="small muted" style="text-align:center">${nb}/7 jefes derrotados · Tap a region to travel</div></div>
  <div class="tz-modes">
   <button class="tz-mode" id="tzWeb"><span class="ic">🕸️</span><span><b>Telaraña</b><small>Swing across Medellín for 60 seconds. Chain answers to open the Alas.</small></span><span class="chip">Récord ${Z.web.best} m</span></button>
   <button class="tz-mode" id="tzDeck"><span class="ic">🃏</span><span><b>El Mazo</b><small>Card duels. Combine subject, verb, tense and connectors for synergy damage.</small></span><span class="chip">${Z.duel.beat}/${RIV.length}</span></button>
   <button class="tz-mode" id="tzCase"><span class="ic">🔍</span><span><b>Modo Detective</b><small>Scan sentences, find the word that's wrong, and pick the fix.</small></span><span class="chip">${Z.cases.solved} casos</span></button>
  </div>
  <div class="tz-card stack" style="gap:8px"><div class="row" style="justify-content:space-between"><div><b>Modo tranquilo</b><div class="small muted">No attack timer in fights. Same rewards.</div></div><button class="btn sm" id="tzCalm">${Z.calm?"On":"Off"}</button></div>
   <div class="row" style="justify-content:space-between"><div><b>¿Cómo se juega?</b><div class="small muted">See the intro again.</div></div><button class="btn sm" id="tzHelp">Ver</button></div></div>`);
  view.querySelectorAll("[data-rg]").forEach(g=>{const f=()=>{const r=RBY[g.dataset.rg];if(!open(r)){toast("La niebla lo cubre. Beat "+r.need.map(k=>RBY[k].boss.n).join(r.all?" and ":" or ")+" first.");return}go(()=>renderRegion(r.id))};g.onclick=f;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();f()}}});
  $t("#tzWeb").onclick=()=>go(webIntro);$t("#tzDeck").onclick=()=>go(deckHub);$t("#tzCase").onclick=()=>go(()=>caseStart(null));
  $t("#tzCalm").onclick=()=>{Z.calm=!Z.calm;sv();renderHub()};$t("#tzHelp").onclick=()=>{Z.intro=false;renderIntro()}}
function renderIntro(){page("Levántate, extranjero","Las Tierras de Colombia",`
  <div class="tz-card stack">${say(["Las Tierras te esperan. Siete jefes. Un solo idioma.","The Lands await you. Seven bosses. One language."])}
  <p style="margin:0">Travel the map from Bogotá to the coast. Each region has a <b>Sitio de Gracia</b>, field enemies, a crime scene, an elite, and a two phase boss.</p>
  <p style="margin:0">Right answers hit. Wrong answers get you hit. Answer fast for a <b>crítico</b>. Drink a <b>tinto</b> to heal. Rest at Gracia to refill and spend <b>pesos</b> on levels.</p>
  <p style="margin:0">Die and you drop your pesos where you fell. Go back to that spot to pick them up.</p>
  <p style="margin:0">Beat all six regions to reach <b>La Gran Sobremesa</b> under the golden ceiba. After that, Ciclo+ starts the map over, harder.</p>
  <p class="small muted" style="margin:0">Everything is tap or button. Keys 1 to 4 pick answers.</p></div>
  <button class="btn gold wide" id="tzGo">Comenzar · Start</button>`);
  $t("#tzGo").onclick=()=>{Z.intro=true;sv();renderHub()}}

/* ================= REGION ================= */
function nodeLabel(r,i){const n=NODES[i];if(n.k==="grace")return["🔥","Sitio de Gracia","Rest, refill tintos, level up"];if(n.k==="foe")return["⚔️",r.foes[n.i],"Field enemy"];if(n.k==="case")return["🔍","Escena del crimen","Detective case · 3 of 5 to clear"];if(n.k==="elite")return["💀",r.elite,"Elite · recall questions mixed in"];return[r.boss.art,r.boss.n,r.boss.t]}
function renderRegion(id){const r=RBY[id],c=Z.clr[r.id]||0;
  page(E(r.n),E(r.sub),`
  <div class="tz-card tz-stats"><div><b>${Z.lv}</b><span>Nivel</span></div><div><b>${Z.hp}/${maxHp()}</b><span>Vida</span></div><div><b>${Z.fl}</b><span>Tintos</span></div><div><b>${Z.pesos}</b><span>Pesos</span></div></div>
  <div class="small muted">Chapters: ${r.chs.map(ch=>E(typeof chNm==="function"?chNm(ch):CHN[ch]||ch)).slice(0,6).join(", ")}${r.chs.length>6?" and more":""}</div>
  <div class="tz-path">${NODES.map((n,i)=>{const[ic,nm,d]=nodeLabel(r,i);const ok=nodeOpen(r,i),done=n.k==="boss"?Z.beat[r.id]:c>i&&i>0;const stain=Z.stain&&Z.stain.r===r.id&&Z.stain.n===i;
   return `<button class="tz-node ${n.k==="boss"?"boss":""} ${done?"done":""}" data-n="${i}" ${ok?"":"disabled"}><span class="ic">${ic}</span><span><b>${E(nm)}</b><div class="small muted">${E(d)}${stain?` · <span style="color:var(--bad)">your ${Z.stain.p} pesos are here</span>`:""}</div></span><span class="chip ${done?"good":""}">${done?"✓":ok?"Go":"🔒"}</span></button>`}).join("")}</div>`,"Mapa · Back",()=>go(renderHub));
  view.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{const i=+b.dataset.n;pickStain(r,i);const k=NODES[i].k;if(k==="grace")go(()=>renderGrace(r.id));else if(k==="case")go(()=>caseStart(r.id));else startFight(r.id,i)})}
function pickStain(r,i){if(Z.stain&&Z.stain.r===r.id&&Z.stain.n===i){Z.pesos+=Z.stain.p;toast("Recuperaste "+Z.stain.p+" pesos.");snd("cash");Z.stain=null;sv()}}
function clearNode(r,i){if((Z.clr[r.id]||0)<=i){Z.clr[r.id]=i+1;sv()}}
function renderGrace(id){const r=RBY[id];if(Z.grace!==id||Z.hp<maxHp()||Z.fl<flaskMax()){Z.grace=id;Z.hp=maxHp();Z.fl=flaskMax();sv();snd("win")}clearNode(r,0);
  const c=lvCost();
  page("Sitio de Gracia",E(r.n),`
  <div class="tz-card stack" style="text-align:center"><div style="font-size:54px;filter:drop-shadow(0 0 18px rgba(244,220,143,.7))">🔥</div>${say(["Descansas. La vida y los tintos vuelven.","You rest. Your health and tintos come back."])}</div>
  <div class="tz-card tz-stats"><div><b>${Z.lv}</b><span>Nivel</span></div><div><b>${maxHp()}</b><span>Vida máx</span></div><div><b>${dmgBase()}</b><span>Daño</span></div><div><b>${Z.pesos}</b><span>Pesos</span></div></div>
  <div class="tz-card stack"><div class="row" style="justify-content:space-between"><div><b>Subir de nivel</b><div class="small muted">+10 vida, +3 daño. One more tinto every 6 levels.</div></div><button class="btn sm ${Z.pesos>=c?"gold":""}" id="tzLv" ${Z.pesos>=c?"":"disabled"}>${c} pesos</button></div></div>
  <div class="tz-btnrow"><button class="btn gold" id="tzOn">Seguir · Continue</button><button class="btn" id="tzMap">Mapa</button></div>`,"Volver · Back",()=>go(()=>renderRegion(id)));
  $t("#tzLv").onclick=()=>{const c2=lvCost();if(Z.pesos<c2)return;Z.pesos-=c2;Z.lv++;Z.hp=maxHp();Z.fl=flaskMax();sv();snd("rank");popText("NIVEL "+Z.lv,"#f4dc8f");renderGrace(id)};
  $t("#tzOn").onclick=()=>go(()=>renderRegion(id));$t("#tzMap").onclick=()=>go(renderHub)}

/* ================= FIGHTS ================= */
let F=null;
function startFight(rid,ni,opt){const r=RBY[rid],k=NODES[ni].k,s=S_(r),d=D_(r);
  const base={r,ni,k,combo:0,i:0,phase:1,locked:false,log:null,q:null,t0:0,fx:null,reward:0,opt:opt||{}};
  if(k==="foe"){Object.assign(base,{name:r.foes[NODES[ni].i],art:["🧍","🚴","🧑‍🌾","🧳","💂","🖨️","🕺","🚡","🕶️","🚕","💍","🕯️","🃏","🗣️"][(REG.indexOf(r)*2+NODES[ni].i)%14],hp:Math.round(50*s),atk:Math.round(12*d),qs:deckOf(r,"foe"),pay:Math.round(30*(1+r.tier*.5)*(1+.5*Z.ng)),xpw:15,secs:14})}
  else if(k==="elite"){Object.assign(base,{name:r.elite,art:"💀",hp:Math.round(95*s),atk:Math.round(17*d),qs:deckOf(r,"elite"),pay:Math.round(75*(1+r.tier*.5)*(1+.5*Z.ng)),xpw:30,secs:15})}
  else{const dq=deckOf(r,"boss");Object.assign(base,{name:r.boss.n,title:r.boss.t,art:r.boss.art,boss:true,hp:Math.round((r.id==="fin"?320:200)*s),atk:Math.round(22*d),qs:dq.p1,qs2:dq.p2,pay:Math.round(250*(1+r.tier*.4)*(1+.5*Z.ng)),xpw:120,secs:16,phases:r.boss.phases?3:2,line:r.boss.intro})}
  delete SP.eb;delete SP.eg;delete SP.pb;base.max=base.hp;if(!base.qs.length){toast("No questions here yet.");return}
  F=base;snd("enc");go(renderFight);nextQ()}
function fightName(){if(F.r.boss.phases&&F.boss)return F.r.boss.phases[F.phase-1]+" · "+F.title;return F.name}
function renderFight(){const f=F;if(!f)return go(renderHub);const q=f.q;
  page(E(f.boss?fightName():f.name),f.boss?E(f.r.n)+" · Fase "+f.phase+"/"+f.phases:f.k==="elite"?"Élite":E(f.r.n),`
  <div class="tz-card stack" id="tz-fight" style="gap:10px">
   <div class="tz-foe" id="tzFoe"><div class="art">${f.art}</div><div class="stack" style="gap:6px;min-width:0"><div class="row" style="justify-content:space-between"><b style="font-family:var(--tzf)">${E(f.boss?f.name:f.name)}</b><span class="small muted">${Math.max(0,f.hp)}/${f.max}</span></div><div class="tz-bossbar"><u id="tzEG"></u><i id="tzEB"></i></div>${f.calm||Z.calm?"":`<div class="tz-wind" title="Enemy attack"><i id="tzWind"></i></div>`}</div></div>
   ${f.line?say(f.line):""}
  </div>
  ${q?`<div class="tz-card stack" style="gap:10px">${q.ctx?`<div class="tz-ctx">${E(q.ctx)}</div>`:q.tag?`<div class="tz-ctx">${E(q.tag)}</div>`:""}<div class="q">${E(q.q)}</div>${optsHTML(q,f.locked)}</div>`:""}
  ${f.log?`<div class="tz-fb ${f.log.ok?"ok":"no"}"><b>${E(f.log.h)}</b>${f.log.why?`<div class="small" style="margin-top:4px">${E(f.log.why)}</div>`:""}</div>`:""}
  ${f.locked&&f.log&&!f.log.auto?`<button class="btn gold wide" data-next id="tzNext">Seguir · Continue</button>`:""}
  <div class="tz-card tz-me"><div class="stack" style="gap:4px"><div class="row" style="justify-content:space-between"><span class="small">Vida ${Math.max(0,Z.hp)}/${maxHp()}</span><span class="small" style="color:var(--tzg2)">${f.combo>=2?"Combo x"+f.combo:""}</span></div><div class="tz-hpb"><i id="tzPB"></i></div></div><button class="btn sm" id="tzFl" ${Z.fl>0&&Z.hp<maxHp()?"":"disabled"}>☕ Tinto x${Z.fl}</button></div>`,"Salir · Flee",fleeFight);
  if(f.locked&&q&&f.pick!==undefined)markOpts(q,f.pick);
  {const ep=Math.max(0,f.hp/f.max*100);springTo("eb",$t("#tzEB"),ep);const g=SP.eg;springTo("eg",$t("#tzEG"),ep,g&&g.t!==ep?{wait:TUNE.ghostWait}:{});springTo("pb",$t("#tzPB"),Math.max(0,Z.hp/maxHp()*100))}
  view.querySelectorAll("#tz-root .opt").forEach(b=>b.onclick=()=>answer(+b.dataset.k));
  $t("#tzFl").onclick=()=>{if(Z.fl<=0)return;Z.fl--;Z.hp=Math.min(maxHp(),Z.hp+flaskHeal());sv();snd("cash");popText("+"+flaskHeal(),"#4AD991");const keep=f.t0;renderFight();f.t0=keep;if(!f.locked)armTimer(true)};
  const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();
  if(!f.locked)armTimer(true)}
function fleeFight(){stopT();const r=F?F.r:null;F=null;if(r)go(()=>renderRegion(r.id));else go(renderHub)}
function nextQ(){const f=F;if(!f)return;const pool=f.phase>=2&&f.qs2?f.qs2:f.qs;let q=pool[f.i%pool.length];f.i++;if(f.phase>=2&&f.qs2){}
  f.q=q;f.locked=false;f.log=null;f.pick=undefined;f.t0=performance.now();renderFight()}
function armTimer(keep){stopT();const f=F;if(!f||Z.calm||f.locked)return;if(!keep||!f.t0)f.t0=performance.now();const total=f.secs*1000;
  TMR=setInterval(()=>{if(!onScr("tz-fight")||F!==f){stopT();return}const p=(performance.now()-f.t0)/total;const w=$t("#tzWind");if(w)w.style.width=Math.min(100,p*100)+"%";const fo=$t("#tzFoe");if(fo)fo.classList.toggle("tell",p>.8);if(p>=1){stopT();answer(-1)}},80)}
function answer(k){const f=F;if(!f||f.locked)return;stopT();f.locked=true;const q=f.q,ok=k>=0&&q.opts[k]===q.ans;f.pick=k;const used=(performance.now()-f.t0)/(f.secs*1000);
  rec(q.id,ok);markOpts(q,k);
  if(ok){f.combo++;const crit=!Z.calm&&used<.35;let d=dmgBase()*(1+Math.min(.5,(f.combo-1)*.1))*(crit?1.5:1);d=Math.round(d*(.9+Math.random()*.2));
    f.hp-=d;emit("impact",{crit});popText((crit?"¡CRÍTICO! ":"")+"-"+d,crit?"#f4dc8f":"#fff");
    f.log={ok:true,h:(crit?"¡Crítico! ":"")+"Golpeas por "+d+".",why:q.why,auto:true};
    const foe=$t("#tzFoe");if(foe){foe.classList.add("hit")}
    if(f.hp<=0)return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseOrWin()},650);
    if(f.boss&&f.phase<f.phases&&f.hp<=f.max*(1-f.phase/f.phases)){return setTimeout(()=>{if(F===f&&onScr("tz-fight"))phaseUp()},650)}
    renderFight();setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()},q.why?1700:900)}
  else{f.combo=0;const d=Math.round(f.atk*(.9+Math.random()*.2)*(f.phase>=2?1.15:1));Z.hp-=d;sv();snd("no");emit("hurt");popText("-"+d,"#ef5350");
    f.log={ok:false,h:(k<0?"Muy lento. ":"")+"Te golpean por "+d+". La respuesta: "+q.ans,why:q.why};
        if(Z.hp<=0)return setTimeout(()=>{if(F===f)die()},500);renderFight()}}
function afterTurn(){if(F)nextQ()}
function phaseUp(){const f=F;f.phase++;f.i=0;f.combo=0;f.line=f.phase===3?f.r.boss.p3:f.r.boss.p2;if(f.qs2)f.qs2=sh(f.qs2);snd("enc");banner(f.r.boss.phases?f.r.boss.phases[f.phase-1].toUpperCase():"SEGUNDA FASE");setTimeout(()=>{if(F===f&&onScr("tz-fight"))nextQ()},1200)}
function phaseOrWin(){const f=F;stopT();const r=f.r;if(f.boss)emit("felled");F=null;
  Z.pesos+=f.pay;xp(f.xpw);clearNode(r,f.ni);
  if(f.boss){const first=!Z.beat[r.id];Z.beat[r.id]=(Z.beat[r.id]||0)+1;if(first){cash(60+20*r.tier);xp(80)}sv();snd("rank");try{confetti()}catch(e){}
    page(E(f.name),"",`<div class="tz-card stack" style="text-align:center"><div style="font-size:56px">${f.art}</div>${say(r.boss.die)}</div>
    <div class="tz-card stack"><b>+${f.pay} pesos${first?" · +"+(60+20*r.tier)+" cash":""}</b>${first&&r.id!=="fin"?`<div class="small muted">${REG.filter(x=>x.need.includes(r.id)&&open(x)).map(x=>"La niebla se levanta: "+x.n+".").join(" ")||"Another region's fog thins."}</div>`:""}
    ${r.id==="fin"?`<div class="small">You made it to the end of Las Tierras. Ciclo+ starts the map over with tougher enemies and more pesos. Your level, deck and records stay.</div>`:""}</div>
    <div class="tz-btnrow">${r.id==="fin"?`<button class="btn gold" id="tzNG">Empezar Ciclo ${Z.ng+2}</button>`:""}<button class="btn ${r.id==="fin"?"":"gold"}" id="tzMap">Mapa</button></div>`,"Mapa · Back",()=>go(renderHub));
    banner(r.id==="fin"?"BIENVENIDO A LA FAMILIA":"GRAN ENEMIGO DERRIBADO",true);
    $t("#tzMap").onclick=()=>go(renderHub);const ng=$t("#tzNG");if(ng)ng.onclick=()=>{Z.ng++;Z.beat={};Z.clr={};Z.grace="bog";Z.stain=null;sv();toast("Ciclo "+(Z.ng+1)+". Las Tierras se oscurecen.");go(renderHub)};return}
  sv();snd("win");
  page("Enemigo derrotado",E(r.n),`<div class="tz-card stack" style="text-align:center"><div style="font-size:48px">${f.art}</div><b style="font-family:var(--tzf);font-size:18px">${E(f.name)}</b><div>+${f.pay} pesos · +${f.xpw} XP</div></div>
  <div class="tz-btnrow"><button class="btn gold" id="tzOn">Seguir · Continue</button><button class="btn" id="tzAgain">Otra vez · Fight again</button></div>`,"Volver · Back",()=>go(()=>renderRegion(r.id)));
  banner("ENEMIGO DERROTADO",true);
  $t("#tzOn").onclick=()=>go(()=>renderRegion(r.id));$t("#tzAgain").onclick=()=>startFight(r.id,f.ni)}
function die(){const f=F;stopT();F=null;const r=f.r;emit("death");
  const lost=Z.stain?Z.stain.p:0;Z.stain=Z.pesos>0?{r:r.id,n:f.ni,p:Z.pesos}:null;Z.pesos=0;Z.hp=maxHp();Z.fl=flaskMax();sv();
  page("Has muerto",E(r.n),`<div class="tz-card stack">${say(["Despiertas en el último Sitio de Gracia.","You wake at the last Site of Grace."])}
  ${Z.stain?`<div>Your <b>${Z.stain.p} pesos</b> stayed at <b>${E(f.name)}</b>. Go back to that spot to pick them up.</div>`:""}${lost?`<div class="small muted">The ${lost} pesos you dropped before are gone.</div>`:""}
  <div class="small muted">Every miss from that fight is waiting in the Clinic for review.</div></div>
  <div class="tz-btnrow"><button class="btn gold" id="tzOn">Gracia · ${E(RBY[Z.grace].n)}</button></div>`,"Mapa · Back",()=>go(renderHub));
  banner("HAS MUERTO");$t("#tzOn").onclick=()=>go(()=>renderRegion(Z.grace))}

/* ================= TELARAÑA ================= */
const STOPS=[[300,"Estación Acevedo"],[700,"Santo Domingo"],[1200,"Parque Arví"],[1800,"Comuna 13"],[2500,"El Poblado"],[3300,"Envigado"],[4200,"Leyenda de Medellín"]];
let W=null;
function webPool(){const rs=REG.filter(r=>r.id!=="fin"&&(open(r)));const chs=[...new Set(rs.flatMap(r=>r.chs))];return sh(MITEMS.filter(it=>chs.includes(it.ch)&&it.q.length<=110&&[it.a,...it.wrong].every(o=>o.length<=44))).map(qFromItem)}
function webIntro(){page("Telaraña","Medellín",`<div class="tz-card stack">${say(["Sesenta segundos. La ciudad entera. No mires abajo.","Sixty seconds. The whole city. Don't look down."])}
  <div>Right answers swing you forward. Chain 5 to open the <b>Alas</b> and double your distance. A miss drops you, resets the combo and costs 3 seconds. When <b>¡Auxilio!</b> pops up, answer it for +6 seconds.</div>
  <div class="small muted">Récord: ${Z.web.best} m · Runs: ${Z.web.runs}</div></div>
  <button class="btn gold wide" id="tzGo">¡A volar! · Start</button>`,"Volver · Back",()=>go(renderHub));$t("#tzGo").onclick=webStart}
const skyBg=(c,h,seed)=>{let x=0,s="";let k=seed;const R=()=>{k=(k*9301+49297)%233280;return k/233280};while(x<400){const w=10+R()*18,hh=h*(.35+R()*.65);s+=`<rect x='${x}' y='${h-hh}' width='${w}' height='${hh}' fill='${c}'/>`;if(R()>.5)for(let y=h-hh+5;y<h-4;y+=7)s+=`<rect x='${x+3}' y='${y}' width='2' height='2' fill='%23f4dc8f' opacity='.5'/>`;x+=w+1}return `url(&quot;data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='${h}'>${s}</svg>&quot;)`};
function webStart(){delete SP.cam;delete SP.look;W={t:60,dist:0,combo:0,qs:webPool(),i:0,n:0,aux:null,locked:false,end:false,stop:0};if(W.qs.length<5){toast("Not enough questions open yet.");return}Z.web.runs++;sv();W.n=0;W.q=W.qs[W.i++];go(webRender);
  stopT();TMR=setInterval(()=>{if(!onScr("tz-web")||!W){stopT();W=null;return}W.t-=.1;const el=$t("#tzT");if(el)el.textContent=Math.max(0,W.t).toFixed(1);if(W.t<=0){stopT();webEnd()}},100)}
function webNext(){const w=W;w.n++;if(w.n%6===0){const tk=regTalk({ctx:REG.flatMap(r=>open(r)?r.ctx:[]),tags:REG.flatMap(r=>open(r)?r.tags:[])});w.aux=tk[0]||null}else w.aux=null;w.q=w.aux||w.qs[w.i++%w.qs.length];w.locked=false;w.pick=undefined;w.fb=null;webRender()}
function webRender(){const w=W;if(!w)return;const stop=[...STOPS].reverse().find(s=>w.dist>=s[0]);
  page("Telaraña",stop?E(stop[1]):"Medellín",`<div id="tz-web" class="stack" style="gap:10px">
  <div class="tz-sky ${w.combo>=5?"wings":""}" id="tzSky"><div class="l0" id="tzL0" style="background-image:${skyBg("%23263a62",150,11)}"></div><div class="l2" id="tzL2" style="background-image:${skyBg("%23131d38",120,7)};opacity:.9"></div><div class="haze"></div><div class="l1" id="tzL1" style="background-image:${skyBg("%23070a14",90,3)}"></div><div id="tzRig" style="position:absolute;top:0;bottom:0;left:0;width:100%;z-index:2"><div class="tz-web"></div><div class="tz-hero"></div></div><div class="l3" id="tzL3" style="background-image:${skyBg("%23010205",46,5)}"></div></div>
  <div class="tz-card tz-hudw"><div><b id="tzT">${Math.max(0,w.t).toFixed(1)}</b><span>Segundos</span></div><div><b>${Math.round(w.dist)} m</b><span>Distancia</span></div><div><b style="color:${w.combo>=5?"var(--tzg2)":"var(--tzc)"}">x${w.combo}</b><span>${w.combo>=5?"Alas":"Combo"}</span></div></div>
  ${w.aux?`<div class="tz-auxilio">¡AUXILIO! ${E(w.q.ctx||"")} needs you. +6 seconds if you get it.</div>`:""}
  <div class="tz-card stack" style="gap:10px"><div class="q">${E(w.q.q)}</div>${optsHTML(w.q,w.locked)}</div>
  ${w.fb?`<div class="tz-fb ${w.fb.ok?"ok":"no"}">${E(w.fb.t)}</div>`:""}</div>`,"Salir · Quit",()=>{stopT();W=null;go(renderHub)});
  view.querySelectorAll("#tz-root .opt").forEach(b=>b.onclick=()=>webAns(+b.dataset.k));if(w.locked&&w.pick!==undefined)markOpts(w.q,w.pick);
  springTo("cam",null,w.dist,{unit:""});springTo("look",$t("#tzRig"),Math.min(10,w.combo*1.4),{prop:"left"});if(SP.cam){const c0=SP.cam;[["tzL0",.06],["tzL2",.15],["tzL1",.4],["tzL3",.9]].forEach(([id,f])=>{const l=document.getElementById(id);if(l)l.style.transform=`translateX(${-((c0.x*f)%400)}px)`})}}
function webAns(k){const w=W;if(!w||w.locked)return;w.locked=true;const q=w.q,ok=q.opts[k]===q.ans;w.pick=k;rec(q.id,ok);markOpts(q,k);const sky=$t("#tzSky");
  if(ok){w.combo++;const g=Math.round((60+Math.random()*25)*(1+Math.min(1,w.combo*.12))*(w.combo>=5?2:1));const prev=w.dist;w.dist+=g;if(w.aux){w.t+=6;w.dist+=150}
    const st2=STOPS.find(s=>prev<s[0]&&w.dist>=s[0]);if(st2){popText(st2[1],"#3fd8e8")}else popText("+"+g+" m",w.combo>=5?"#f4dc8f":"#3fd8e8");
    snd(w.combo>=5?"crit":"ok");if(sky)sky.classList.add("swing");emit("swing",{wings:w.combo>=5});springTo("cam",null,w.dist,{unit:""});springTo("look",$t("#tzRig"),Math.min(10,w.combo*1.4),{prop:"left"});w.fb={ok:true,t:w.aux?"¡Salvaste el día! +6 s":(w.combo===5?"¡ALAS ACTIVADAS!":"¡Eso!")};setTimeout(()=>{if(W===w&&!w.end&&onScr("tz-web"))webNext()},w.aux?1200:520)}
  else{w.combo=0;w.t-=3;snd("no");if(sky)sky.classList.add("fall");emit("hurt",{soft:true});emit("fall");w.fb={ok:false,t:"¡Caíste! Era: "+q.ans.replace(/[.!?]+$/,"")+(q.why?". "+q.why:"")};webRender();if(sky){}setTimeout(()=>{if(W===w&&!w.end&&onScr("tz-web"))webNext()},q.why&&q.why.length>60?2600:1800)}}
function webEnd(){const w=W;if(!w||w.end)return;w.end=true;const d=Math.round(w.dist),best=d>Z.web.best;if(best)Z.web.best=d;const p=Math.floor(d/20);Z.pesos+=p;sv();xp(Math.round(d/60));snd(best?"rank":"win");
  page("Telaraña","Fin de la carrera",`<div class="tz-card stack" style="text-align:center"><div class="tz-h" style="font-size:40px">${d} m</div><div>${best?"¡Nuevo récord!":"Récord: "+Z.web.best+" m"}</div><div class="small muted">+${p} pesos for Las Tierras</div></div>
  <div class="tz-btnrow"><button class="btn gold" id="tzGo">Otra vez · Again</button><button class="btn" id="tzMap">Mapa</button></div>`,"Volver · Back",()=>go(renderHub));if(best)try{confetti()}catch(e){}
  W=null;$t("#tzGo").onclick=webStart;$t("#tzMap").onclick=()=>go(renderHub)}

/* ================= MODO DETECTIVE ================= */
let C=null;
const BLANK=MITEMS.filter(it=>it.q.split("___").length===2&&it.a.length<=30);
function caseStart(rid){const r=rid?RBY[rid]:null;let pool=BLANK.filter(it=>r?r.chs.includes(it.ch):REG.some(x=>x.id!=="fin"&&open(x)&&x.chs.includes(it.ch)));if(pool.length<5)pool=BLANK.filter(it=>!r||r.chs.includes(it.ch));if(pool.length<5)pool=BLANK;
  const qs=sh(pool).slice(0,5).map(it=>{const clean=Math.random()<.3,w=sh(it.wrong)[0];return{it,clean,ins:clean?it.a:w,fix:sh([it.a,w,...sh(it.wrong.filter(x=>x!==w)).slice(0,1)])}});
  C={rid,qs,i:0,pts:0,state:"scan",tap:-1};go(caseRender)}
function toks(s){const out=[];String(s).split(/(\([^)]*\))/).forEach(part=>{if(!part)return;if(/^\(.*\)$/.test(part))out.push({h:part});else part.split(/\s+/).filter(Boolean).forEach(w=>out.push({w}))});return out}
function caseRender(){const c=C;if(c.i>=c.qs.length)return caseEnd();const x=c.qs[c.i];const [a,b]=x.it.q.split("___");
  const T=[...toks(a).map(t=>({...t})),{w:x.ins,slot:true},...toks(b).map(t=>({...t}))];
  let n=0;const html=T.map(t=>{if(t.h)return `<span class="tz-hint">${E(t.h)}</span>`;const id=n++;let cls="";if(c.state!=="scan"){if(t.slot&&!x.clean)cls=c.state==="fixed"?"okw":"hit";else if(id===c.tap)cls="hit"}return `<button class="tz-w ${cls}" data-w="${id}" data-slot="${t.slot?1:0}" ${c.state==="scan"?"":"disabled"}>${E(t.slot&&c.state==="fixed"?x.it.a:t.w)}</button>`}).join("");
  const r=c.rid?RBY[c.rid]:null;
  page("Modo Detective",r?E(r.n)+" · Escena del crimen":"Casos abiertos",`
  <div class="row" style="justify-content:space-between"><span class="tz-ctx" style="color:var(--tzc)">Prueba ${c.i+1} de ${c.qs.length}</span><span class="chip">${c.pts} pts</span></div>
  <div class="tz-scan stack" style="gap:12px"><div class="small" style="color:#9ee9f2">${c.state==="scan"?"Scan the sentence. Tap the word that's wrong, or mark it clean.":c.state==="fix"?"Error found. Pick the fix.":""}</div><div class="tz-sent">${html}</div></div>
  ${c.state==="scan"?`<button class="btn wide" id="tzClean">Sin error · No error</button>`:""}
  ${c.state==="fix"?`<div class="opts">${x.fix.map((o,i)=>`<button class="opt" data-k="${i}"><span class="k">${i+1}</span><span>${E(o)}</span></button>`).join("")}</div>`:""}
  ${c.fb?`<div class="tz-fb ${c.fb.ok?"ok":"no"}"><b>${E(c.fb.h)}</b>${x.it.why?`<div class="small" style="margin-top:4px">${E(x.it.why)}</div>`:""}</div><button class="btn gold wide" data-next id="tzNext">Siguiente · Next</button>`:""}`,
  "Salir · Leave",()=>go(c.rid?()=>renderRegion(c.rid):renderHub));
  view.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>caseTap(+b.dataset.w,b.dataset.slot==="1"));
  const cl=$t("#tzClean");if(cl)cl.onclick=()=>caseTap(-1,false);
  view.querySelectorAll("#tz-root .opt").forEach(b=>b.onclick=()=>caseFix(+b.dataset.k));
  const nx=$t("#tzNext");if(nx)nx.onclick=()=>{c.i++;c.state="scan";c.fb=null;c.tap=-1;caseRender()}}
function caseTap(id,slot){const c=C,x=c.qs[c.i];c.tap=id;
  if(id<0){if(x.clean){c.pts+=2;c.state="done";c.fb={ok:true,h:"Correcto: no había error."};rec(x.it.id,true);snd("ok")}else{c.state="done";c.fb={ok:false,h:"Había un error: «"+x.ins+"» should be «"+x.it.a+"»."};rec(x.it.id,false);snd("no")}return caseRender()}
  if(slot&&!x.clean){c.state="fix";snd("ok");return caseRender()}
  c.state="done";rec(x.it.id,false);snd("no");c.fb={ok:false,h:x.clean?"That word was fine. This sentence had no error.":"That word was fine. The error was «"+x.ins+"». It should be «"+x.it.a+"»."};caseRender()}
function caseFix(k){const c=C,x=c.qs[c.i];const ok=x.fix[k]===x.it.a;rec(x.it.id,ok);if(ok){c.pts+=2;c.state="fixed";c.fb={ok:true,h:"¡Caso resuelto! «"+x.it.a+"»"};snd("ok")}else{c.pts+=1;c.state="done";c.fb={ok:false,h:"You found it, but the fix is «"+x.it.a+"»."};snd("no")}caseRender()}
function caseEnd(){const c=C,max=c.qs.length*2,pct=c.pts/max,g=pct>=.9?"S":pct>=.7?"A":pct>=.5?"B":"C";const pass=c.pts>=6;const p=c.pts*8;Z.pesos+=p;if(pass)Z.cases.solved++;
  if(c.rid&&pass)clearNode(RBY[c.rid],2);sv();xp(c.pts*2);snd(pass?"win":"no");
  page("Informe del caso",c.rid?E(RBY[c.rid].n):"",`<div class="tz-card stack" style="text-align:center"><div class="tz-h" style="font-size:52px;color:var(--tzc)">${g}</div><div>${c.pts}/${max} pts · +${p} pesos</div><div class="small muted">${pass?"Caso cerrado.":"Need 6 points to close the case."}</div></div>
  <div class="tz-btnrow"><button class="btn gold" id="tzGo">${pass?"Seguir · Continue":"Reintentar · Retry"}</button>${pass?`<button class="btn" id="tzAgain">Otro caso</button>`:""}</div>`,"Volver · Back",()=>go(c.rid?()=>renderRegion(c.rid):renderHub));
  $t("#tzGo").onclick=()=>pass?go(c.rid?()=>renderRegion(c.rid):renderHub):caseStart(c.rid);const a=$t("#tzAgain");if(a)a.onclick=()=>caseStart(c.rid)}

/* ================= EL MAZO ================= */
const P_=["yo","tú","él / ella / usted","nosotros","ellos / ustedes"];
const END={pres:{ar:["o","as","a","amos","an"],er:["o","es","e","emos","en"],ir:["o","es","e","imos","en"]},pret:{ar:["é","aste","ó","amos","aron"],er:["í","iste","ió","imos","ieron"],ir:["í","iste","ió","imos","ieron"]},imp:{ar:["aba","abas","aba","ábamos","aban"],er:["ía","ías","ía","íamos","ían"],ir:["ía","ías","ía","íamos","ían"]},fut:["é","ás","á","emos","án"]};
const IRR={tener:{pres:["tengo","tienes","tiene","tenemos","tienen"],pret:["tuve","tuviste","tuvo","tuvimos","tuvieron"],fut:["tendré","tendrás","tendrá","tendremos","tendrán"]},
 ir:{pres:["voy","vas","va","vamos","van"],pret:["fui","fuiste","fue","fuimos","fueron"],imp:["iba","ibas","iba","íbamos","iban"]},
 ser:{pres:["soy","eres","es","somos","son"],pret:["fui","fuiste","fue","fuimos","fueron"],imp:["era","eras","era","éramos","eran"]},
 hacer:{pres:["hago","haces","hace","hacemos","hacen"],pret:["hice","hiciste","hizo","hicimos","hicieron"],fut:["haré","harás","hará","haremos","harán"]},
 poder:{pres:["puedo","puedes","puede","podemos","pueden"],pret:["pude","pudiste","pudo","pudimos","pudieron"],fut:["podré","podrás","podrá","podremos","podrán"]},
 querer:{pres:["quiero","quieres","quiere","queremos","quieren"],pret:["quise","quisiste","quiso","quisimos","quisieron"],fut:["querré","querrás","querrá","querremos","querrán"]},
 decir:{pres:["digo","dices","dice","decimos","dicen"],pret:["dije","dijiste","dijo","dijimos","dijeron"],fut:["diré","dirás","dirá","diremos","dirán"]},
 venir:{pres:["vengo","vienes","viene","venimos","vienen"],pret:["vine","viniste","vino","vinimos","vinieron"],fut:["vendré","vendrás","vendrá","vendremos","vendrán"]},
 salir:{pres:["salgo","sales","sale","salimos","salen"],fut:["saldré","saldrás","saldrá","saldremos","saldrán"]},
 dormir:{pres:["duermo","duermes","duerme","dormimos","duermen"],pret:["dormí","dormiste","durmió","dormimos","durmieron"]},
 pedir:{pres:["pido","pides","pide","pedimos","piden"],pret:["pedí","pediste","pidió","pedimos","pidieron"]},
 estar:{pres:["estoy","estás","está","estamos","están"],pret:["estuve","estuviste","estuvo","estuvimos","estuvieron"]},
 conocer:{pres:["conozco","conoces","conoce","conocemos","conocen"]},
 jugar:{pres:["juego","juegas","juega","jugamos","juegan"],pret:["jugué","jugaste","jugó","jugamos","jugaron"]}};
const reg_=(v,t,p)=>t==="fut"?v+END.fut[p]:v.slice(0,-2)+END[t][v.slice(-2)][p];
const conj=(v,t,p)=>(IRR[v]&&IRR[v][t])?IRR[v][t][p]:reg_(v,t,p);
const isIrr=(v,t,p)=>conj(v,t,p)!==reg_(v,t,p);
const YOGO=["tener","hacer","decir","venir","salir"];
const TN={pres:"Presente",pret:"Pretérito",imp:"Imperfecto",fut:"Futuro"},TM={pres:1,pret:1.5,imp:1.3,fut:1.4};
const VPW={hablar:5,comer:5,vivir:5,trabajar:5,cantar:5,escribir:6,conocer:6,tener:8,ir:9,ser:9,hacer:8,poder:8,querer:7,decir:8,venir:8,salir:7,dormir:7,pedir:7,estar:7,jugar:7};
const VEN={hablar:"to speak",comer:"to eat",vivir:"to live",trabajar:"to work",cantar:"to sing",escribir:"to write",conocer:"to know (people)",tener:"to have",ir:"to go",ser:"to be",hacer:"to do / make",poder:"can",querer:"to want",decir:"to say",venir:"to come",salir:"to go out",dormir:"to sleep",pedir:"to ask for",estar:"to be",jugar:"to play"};
const SUBJ={yo:0,"tú":1,ella:2,usted:2,nosotros:3,ellos:4,ustedes:4};
const CC={s:"#7FB2FF",v:"#d9b45a",t:"#4AD991",c:"#3fd8e8",u:"#ff9f43"};
function cardDef(id){const[k,x]=id.split(":");
  if(k==="s")return{k,x,ty:"Sujeto",nm:x,co:0,fx:x==="usted"||x==="ustedes"?"Respeto: +3":"Persona: "+P_[SUBJ[x]].split(" / ")[0]};
  if(k==="v")return{k,x,ty:"Verbo",nm:x,co:1,fx:"Poder "+VPW[x]+" · "+VEN[x]};
  if(k==="t")return{k,x,ty:"Tiempo",nm:TN[x],co:1,fx:"x"+TM[x]+" daño"};
  if(k==="c")return{k,x,ty:"Conector",nm:x,co:x==="y"?0:1,fx:{y:"+3 daño",porque:"x1.5 daño",pero:"+6 escudo",cuando:"Roba 2 cartas"}[x]};
  return{k,x,ty:"Objeto",nm:x==="tinto"?"Tinto":"Arepa",co:1,fx:x==="tinto"?"Cura 8":"+8 escudo"}}
const STARTER=["s:yo","s:yo","s:tú","s:usted","s:nosotros","s:ellos","v:hablar","v:comer","v:vivir","v:trabajar","v:cantar","t:pret","t:imp","c:y","c:porque","u:tinto"];
if(!Z.deck)Z.deck=STARTER.slice();
const RIV=[{n:"Vendedor de Tinto",art:"☕",hp:40,pat:[["a",6],["a",7],["b",5]]},{n:"Taxista de la Séptima",art:"🚕",hp:55,pat:[["a",7],["a",9],["b",6]]},{n:"Pelao del Barrio",art:"🛹",hp:65,pat:[["a",8],["b",8],["a",11]]},{n:"La Tía Tachi",art:"👵",hp:80,pat:[["a",9],["a",9],["b",10],["a",13]]},{n:"El Productor",art:"🎧",hp:90,pat:[["a",10],["b",8],["a",14]]},{n:"El Sargento",art:"🎖️",hp:105,pat:[["a",12],["a",12],["b",12],["a",16]]},{n:"Tío Jairo",art:"🎲",hp:120,pat:[["a",13],["b",14],["a",18]]},{n:"Abuela Carmen",art:"🌺",hp:145,pat:[["a",14],["a",16],["b",16],["a",22]]}];
const POOL=[...Object.keys(VPW).filter(v=>!["hablar","comer","vivir","trabajar","cantar"].includes(v)).map(v=>"v:"+v),"t:fut","t:pret","t:imp","c:porque","c:cuando","c:pero","c:y","s:yo","s:usted","s:ustedes","s:ella","s:nosotros","s:tú","u:tinto","u:arepa"];
let D=null;
function deckHub(){page("El Mazo","Duelos de cartas",`<div class="tz-card stack">${say(["Cada palabra es una carta. Cada frase, un hechizo.","Every word is a card. Every sentence, a spell."])}
  <div class="small">Each turn: 3 energy, 6 cards. Select a <b>Sujeto</b> and a <b>Verbo</b>, add a <b>Tiempo</b> and <b>Conectores</b> if you want, then <b>Lanzar</b>. Pick the right conjugation to hit. Synergies stack:</div>
  <div class="tz-syn"><span>Irregular x1.5</span><span>Yo-go +5</span><span>Respeto +3</span><span>Racha +2 per spell</span><span>Tilde +2</span></div></div>
  <div class="tz-path">${RIV.map((r,i)=>{const ok=i<=Z.duel.beat,done=i<Z.duel.beat;return `<button class="tz-node ${done?"done":""}" data-rv="${i}" ${ok?"":"disabled"}><span class="ic">${r.art}</span><span><b>${E(r.n)}</b><div class="small muted">${r.hp} vida</div></span><span class="chip ${done?"good":""}">${done?"✓":ok?"Duelo":"🔒"}</span></button>`}).join("")}</div>
  <div class="tz-card stack"><b>Tu mazo (${Z.deck.length})</b><div class="tz-syn">${Object.entries(Z.deck.reduce((a,c)=>(a[c]=(a[c]||0)+1,a),{})).map(([id,n])=>{const d=cardDef(id);return `<span style="border-color:${CC[d.k]};color:${CC[d.k]}">${E(d.nm)}${n>1?" x"+n:""}</span>`}).join("")}</div></div>`,"Volver · Back",()=>go(renderHub));
  view.querySelectorAll("[data-rv]").forEach(b=>b.onclick=()=>duelStart(+b.dataset.rv))}
function duelStart(i){const r=RIV[i];delete SP.deb;delete SP.deg;delete SP.dpb;D={ri:i,r,ehp:r.hp,emax:r.hp,eblk:0,pi:0,hp:60+3*Math.min(Z.lv,20),mhp:60+3*Math.min(Z.lv,20),blk:0,en:3,draw:sh(Z.deck),hand:[],disc:[],sel:new Set(),casts:0,phase:"pick",spell:null,log:"",turn:1};drawN(6);snd("enc");go(duelRender)}
function drawN(n){for(let i=0;i<n;i++){if(!D.draw.length){D.draw=sh(D.disc);D.disc=[]}if(!D.draw.length)break;D.hand.push(D.draw.pop())}}
function selCards(){return [...D.sel].map(i=>({i,id:D.hand[i],d:cardDef(D.hand[i])}))}
function spellOf(cs){const s=cs.filter(c=>c.d.k==="s"),v=cs.filter(c=>c.d.k==="v"),t=cs.filter(c=>c.d.k==="t"),cn=cs.filter(c=>c.d.k==="c"),u=cs.filter(c=>c.d.k==="u");const cost=cs.reduce((a,c)=>a+c.d.co,0);
  if(!cs.length)return{err:"Select cards to play."};if(cost>D.en)return{err:"Not enough energy."};
  if(!s.length&&!v.length&&!t.length&&!cn.length)return{util:u,cost};
  if(s.length!==1||v.length!==1)return{err:"A spell needs exactly one Sujeto and one Verbo."};if(t.length>1)return{err:"Only one Tiempo per spell."};
  const subj=s[0].d.x,verb=v[0].d.x,tense=t.length?t[0].d.x:"pres",p=SUBJ[subj];const form=conj(verb,tense,p);
  const syn=[];let flat=0,mult=TM[tense];
  if(isIrr(verb,tense,p)){mult*=1.5;syn.push("Irregular x1.5")}
  if(p===0&&tense==="pres"&&YOGO.includes(verb)){flat+=5;syn.push("Yo-go +5")}
  if(subj==="usted"||subj==="ustedes"){flat+=3;syn.push("Respeto +3")}
  if(D.casts>0){flat+=2*D.casts;syn.push("Racha +"+2*D.casts)}
  cn.forEach(c=>{if(c.d.x==="y"){flat+=3;syn.push("y +3")}if(c.d.x==="porque"){mult*=1.5;syn.push("porque x1.5")}if(c.d.x==="pero")syn.push("pero +6 escudo");if(c.d.x==="cuando")syn.push("cuando: roba 2")});
  const tilde=/[áéíóú]/.test(form);if(tilde)syn.push("Tilde +2");
  const dmg=Math.round((VPW[verb]+flat+(tilde?2:0))*mult);
  return{subj,verb,tense,p,form,syn,dmg,cost,cn,u,opts:conjOpts(verb,tense,p)}}
function conjOpts(v,t,p){const right=conj(v,t,p),c=new Set([right]);const strip=right.normalize("NFD").replace(/[́]/g,"").normalize("NFC");if(strip!==right)c.add(strip);
  const others=sh([...[0,1,2,3,4].filter(x=>x!==p).map(x=>conj(v,t,x)),...Object.keys(TN).filter(x=>x!==t).map(x=>conj(v,x,p)),...(v.length>3?[reg_(v,t,p)]:[])]);
  for(const o of others){if(c.size>=4)break;c.add(o)}return sh([...c])}
function duelRender(){const d=D;if(!d)return go(deckHub);const r=d.r,it=r.pat[d.pi%r.pat.length];const sp=d.phase==="pick"?spellOf(selCards()):null;
  page("El Mazo",E(r.n)+" · Turno "+d.turn,`
  <div class="tz-card tz-foe" id="tzFoe"><div class="art">${r.art}</div><div class="stack" style="gap:6px;min-width:0"><div class="row" style="justify-content:space-between"><b style="font-family:var(--tzf)">${E(r.n)}</b><span class="small muted">${Math.max(0,d.ehp)}/${d.emax}${d.eblk?" · 🛡 "+d.eblk:""}</span></div><div class="tz-bossbar"><u id="tzEG"></u><i id="tzEB"></i></div><div><span class="tz-intent ${it[0]==="b"?"blk":""}">Intención: ${it[0]==="a"?"atacar "+it[1]:"escudo "+it[1]}</span></div></div></div>
  ${d.log?`<div class="tz-fb ${d.logOk===false?"no":"ok"} small">${E(d.log)}</div>`:""}
  ${d.phase==="cast"?`<div class="tz-card stack" style="gap:10px"><div class="tz-ctx">${E(d.spell.subj)} · ${E(d.spell.verb)} (${E(VEN[d.spell.verb])}) · ${TN[d.spell.tense]}</div><div class="q">¿Cuál es la forma correcta?</div><div class="tz-syn">${d.spell.syn.map(s=>`<span>${E(s)}</span>`).join("")}</div>${optsHTML({opts:d.spell.opts},false)}<div class="small muted">Hit for ${d.spell.dmg} if it's right.</div></div>`:`
  <div class="row" style="justify-content:space-between"><div class="tz-eng" aria-label="Energía ${d.en} de 3">${[0,1,2].map(i=>`<i class="${i<d.en?"":"off"}"></i>`).join("")}</div><span class="small muted">Mazo ${d.draw.length} · Descarte ${d.disc.length}</span></div>
  <div class="tz-hand">${d.hand.map((id,i)=>{const c=cardDef(id);return `<button class="tz-c ${d.sel.has(i)?"sel":""}" data-c="${i}" style="--cc:${CC[c.k]}"><span class="co">${c.co}</span><span class="ty">${c.ty}</span><span class="nm">${E(c.nm)}</span><span class="fx">${E(c.fx)}</span></button>`}).join("")}</div>
  ${sp&&!sp.err&&!sp.util?`<div class="tz-syn">${sp.syn.map(s=>`<span>${E(s)}</span>`).join("")}<span style="border-color:#fff;color:#fff">≈ ${sp.dmg} daño</span></div>`:sp&&sp.err&&d.sel.size?`<div class="small muted">${E(sp.err)}</div>`:""}
  <div class="tz-btnrow"><button class="btn gold" id="tzCast" ${sp&&!sp.err?"":"disabled"}>${sp&&sp.util?"Usar":"Lanzar"}</button><button class="btn" id="tzEnd">Terminar turno</button></div>`}
  <div class="tz-card tz-me"><div class="stack" style="gap:4px"><span class="small">Vida ${Math.max(0,d.hp)}/${d.mhp}${d.blk?" · 🛡 "+d.blk:""}</span><div class="tz-hpb"><i id="tzPB"></i></div></div></div>`,"Salir · Forfeit",()=>{D=null;go(deckHub)});
  {const ep=Math.max(0,d.ehp/d.emax*100);springTo("deb",$t("#tzEB"),ep);const g=SP.deg;springTo("deg",$t("#tzEG"),ep,g&&g.t!==ep?{wait:TUNE.ghostWait}:{});springTo("dpb",$t("#tzPB"),Math.max(0,d.hp/d.mhp*100))}
  view.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const i=+b.dataset.c;d.sel.has(i)?d.sel.delete(i):d.sel.add(i);d.log="";duelRender()});
  const cb=$t("#tzCast");if(cb)cb.onclick=()=>{const s=spellOf(selCards());if(s.err)return;if(s.util){useCards(s.cost);s.util.forEach(c=>util(c.d.x));duelRender();return}d.spell=s;d.phase="cast";duelRender()};
  const eb=$t("#tzEnd");if(eb)eb.onclick=enemyTurn;
  view.querySelectorAll("#tz-root .opt").forEach(b=>b.onclick=()=>castPick(+b.dataset.k))}
function useCards(cost){const d=D;d.en-=cost;const idx=[...d.sel].sort((a,b)=>b-a);idx.forEach(i=>{d.disc.push(d.hand[i]);d.hand.splice(i,1)});d.sel.clear()}
function util(x){const d=D;if(x==="tinto"){d.hp=Math.min(d.mhp,d.hp+8);d.log="Tinto: +8 vida."}else{d.blk+=8;d.log="Arepa: +8 escudo."}d.logOk=true;snd("cash")}
function castPick(k){const d=D,s=d.spell,ok=s.opts[k]===s.form;markOpts({opts:s.opts,ans:s.form},k);useCards(s.cost);d.phase="pick";
  if(ok){let dm=s.dmg;const ab=Math.min(d.eblk,dm);d.eblk-=ab;dm-=ab;d.ehp-=dm;d.casts++;emit("impact",{crit:s.dmg>=15});popText("-"+s.dmg,"#f4dc8f");
    d.log=`${s.subj} ${s.form}. ${s.syn.length?s.syn.join(", ")+". ":""}${s.dmg} daño${ab?" ("+ab+" bloqueado)":""}.`;d.logOk=true;
    s.cn.forEach(c=>{if(c.d.x==="pero")d.blk+=6;if(c.d.x==="cuando")drawN(2)});
    if(d.ehp<=0)return setTimeout(()=>{if(D===d&&onScr("tz-root"))duelWin()},600)}
  else{d.casts=0;snd("no");d.log=`Fizzle. ${s.verb}, ${s.subj}, ${TN[s.tense].toLowerCase()}: «${s.form}».`;d.logOk=false}
  setTimeout(()=>{if(D===d&&onScr("tz-root"))duelRender()},ok?700:1400)}
function enemyTurn(){const d=D,r=d.r,it=r.pat[d.pi%r.pat.length];d.pi++;d.eblk=0;
  if(it[0]==="a"){const ab=Math.min(d.blk,it[1]);const dm=it[1]-ab;d.hp-=dm;d.log=`${r.n} ataca: ${dm} daño${ab?" ("+ab+" bloqueado)":""}.`;d.logOk=false;if(dm>0)emit("hurt")}else{d.eblk+=it[1];d.log=`${r.n} se protege: +${it[1]} escudo.`;d.logOk=true}
  d.blk=0;d.en=3;d.casts=0;d.turn++;d.disc.push(...d.hand);d.hand=[];d.sel.clear();drawN(6);
  if(d.hp<=0){snd("no");D=null;page("Derrota","El Mazo",`<div class="tz-card stack">${say(["¡Casi! Ajusta el mazo y vuelve.","Close! Tune your deck and come back."])}<div class="small muted">${E(r.n)} won this one.</div></div><div class="tz-btnrow"><button class="btn gold" id="tzGo">Revancha · Rematch</button><button class="btn" id="tzB2">Volver</button></div>`,"Volver · Back",()=>go(deckHub));$t("#tzGo").onclick=()=>duelStart(d.ri);$t("#tzB2").onclick=()=>go(deckHub);return}
  duelRender()}
function duelWin(){const d=D;D=null;const first=d.ri>=Z.duel.beat;if(first)Z.duel.beat=d.ri+1;const p=20+d.ri*10;Z.pesos+=p;xp(20+d.ri*5);sv();snd("win");
  const offer=sh(POOL).slice(0,3);
  page("¡Victoria!","El Mazo",`<div class="tz-card stack" style="text-align:center"><div style="font-size:44px">${d.r.art}</div><b>${E(d.r.n)} cae.</b><div class="small">+${p} pesos</div></div>
  <div class="tz-card stack"><b>Elige una carta para tu mazo</b><div class="tz-hand">${offer.map((id,i)=>{const c=cardDef(id);return `<button class="tz-c" data-pick="${i}" style="--cc:${CC[c.k]}"><span class="co">${c.co}</span><span class="ty">${c.ty}</span><span class="nm">${E(c.nm)}</span><span class="fx">${E(c.fx)}</span></button>`}).join("")}</div><button class="btn sm" id="tzSkip">Saltar · Skip</button></div>`,"Volver · Back",()=>go(deckHub));
  banner("VICTORIA",true);
  view.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{Z.deck.push(offer[+b.dataset.pick]);sv();toast(cardDef(offer[+b.dataset.pick]).nm+" added to your deck.");go(deckHub)});$t("#tzSkip").onclick=()=>go(deckHub)}

/* ================= ENTRY POINTS ================= */
window.tzOpen=()=>go(renderHub);
function hudBtn(){const m=document.getElementById("menuBtn");if(!m||document.getElementById("tzBtn"))return;const b=document.createElement("button");b.className="btn sm gold";b.id="tzBtn";b.textContent="Tierras";b.title="Las Tierras de Colombia";b.onclick=()=>go(renderHub);m.parentNode.insertBefore(b,m)}
hudBtn();setInterval(hudBtn,3000);
const _rm=window.renderMenu;if(typeof _rm==="function"){window.renderMenu=function(){_rm.apply(this,arguments);try{if(!view||document.getElementById("tzMenuBtn"))return;const st0=view.querySelector(".stack");if(!st0)return;const b=document.createElement("button");b.id="tzMenuBtn";b.className="btn gold wide";b.style.cssText="font-family:Cinzel,Georgia,serif;letter-spacing:.06em";b.textContent="⚔ Las Tierras de Colombia";b.onclick=()=>go(renderHub);const first=st0.children[1];st0.insertBefore(b,first||null)}catch(e){}};}
/* Ctrl/Steam Deck: the T key opens Las Tierras from the map */
addEventListener("keydown",e=>{if((e.key==="t"||e.key==="T")&&typeof mode!=="undefined"&&mode==="world"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const t=e.target;if(t&&/input|textarea/i.test(t.tagName))return;e.preventDefault();go(renderHub)}});
window.TZdebug={Z,REG,conj,isIrr,deckOf,regTalk,BLANK,CARDS,TUNE,get F(){return F}};
})();
