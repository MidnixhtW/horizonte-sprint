/* ===== s118 El Director: a free, offline AI that runs the barrio for your 30-day Spanish sprint =====
   It is not a chat model. It reads the game's own learner model every two seconds (the Brújula coach's θ and recent accuracy,
   La escalera's Nivel, the Libreta's per-word memory and the places you finished) and decides what the barrio does next:
   - which neighbour carries a 💭 Recuerdo for you, and which line from a place you finished they bring back,
     picked near a 70% chance you know it (harder when you are on a roll, easier after misses: the 85% rule, Wilson et al. 2019),
   - what people say as you walk past (short encouraging barks in Spanish with English under them, chosen by your state),
   - today's three missions in a 30-day plan, with a pace line against a Nivel target and milestone days 7, 14, 21 and 30,
   - when the free vehicles arrive: they are earned by fluency (Nivel), not by XP.
   Voices: only the recorded clips already in the game play (HZplaySeq); barks are text. No typing, no tiles.
   The Recuerdo itself is a fixed, earned reward; the chance rewards (care packages, chests, scratch cards) are separate.
   s126: ONE day count: La Campaña's (HZcampana124.today().day) when it exists. Recuerdos and barks also bring back due campaign
   phrases (HZcampana124.due()). No «Nivel 1C» wording anywhere: the Director and Emily name Parche ranks, and the family vehicles
   are earned with Parche ranks. Refreshes on the HZbus "camp125" / "cp124day" events. */
(function(){
const td=()=>today();
const A=()=>{const a=st.ai118=st.ai118||{};a.start=a.start||td();a.days=a.days||{};a.rec=a.rec||{};a.vw=a.vw||[];a.mile=a.mile||[];a.stamps=a.stamps||0;a.cold=a.cold||0;a.prod=a.prod||0;
  if(a.n0==null)try{a.n0=score()}catch(_){a.n0=1}return a};
const D=()=>{const a=A(),t=td();return a.days[t]||(a.days[t]={rc:0,ok:0,visit:0,first:0,prod:0,ci0:ciN()})};
const ciN=()=>{try{return Object.keys((st.ci&&st.ci.done)||{}).length}catch(_){return 0}};
const camp=()=>{try{return window.HZcampana124&&HZcampana124.today&&HZcampana124.today()||null}catch(_){return null}};
const dayN=()=>{const c=camp();if(c&&c.day)return c.day;const a=A();return Math.max(1,Math.floor((Date.parse(td())-Date.parse(a.start))/864e5)+1)};
/* Parche rank: the one level the player sees */
const RKN=["Turista","Recién llegado","Mochilero","Mi llave","De la casa","Costeño adoptivo","Mamador de gallo","Hijo de La Heroica"];
const rkName=r=>{try{return HZparche122.RK[r][0]}catch(_){return RKN[r]||RKN[0]}};
const rankNow=()=>{try{return +HZparche122.state().rank||0}catch(_){return 0}};
const fpNow=()=>{try{return +HZparche122.state().fp||0}catch(_){return 0}};
function score(){const v=HZnivel();return (v.n-1)*7+v.sub+1}
const LET="ABCDEFG";const label=sc=>"Nivel "+(Math.floor((sc-1)/7)+1)+LET[(sc-1)%7];
const target=d=>1+Math.round((Math.min(30,d)-1)*10/29);   /* Nivel 1A on day 1 to Nivel 2D on day 30 */
const acc=()=>{try{return HZbr90.acc()}catch(_){return .8}};
const E=x=>esc(String(x==null?"":x));

/* ---------- free vehicles come with fluency ---------- */
/* s126: earned with Parche ranks (rank 1 is a Day 1–2 goal) */
const REQ={skate:1,bike:2,scooter:3,tug:4,hover:5,jetpack:6};
window.HZvehReq118=REQ;
window.HZvehGate118=function(k){try{const r=REQ[k];if(!r)return null;if(st.garage&&st.garage.own&&st.garage.own.includes(k))return null;if(rankNow()>=r)return null;
  const a=A();if(!a.vw.includes(k))a.vw.push(k);save();
  return "🔒 "+VEH[k].n+" · se gana con tu rango: «"+rkName(r)+"» (earned at the Parche rank "+rkName(r)+"; it's waiting for you)"}catch(e){return null}};
function grantNow(k){if(!st.garage)st.garage={own:["walk"],on:"walk",tele:false};if(!st.garage.own.includes(k)){st.garage.own.push(k);st.garage.on=k}save();try{updHud()}catch(_){}}

/* ---------- missions for today ---------- */
function anyEarlier(){try{const e=HZs108(),t=td();return Object.keys(e.done||{}).some(k=>e.done[k]&&e.done[k]!==t)}catch(_){return false}}
/* s119: opening today's plan is the first step (endowed progress: a card that starts with real progress gets finished more often, Nunes & Drèze 2006) */
function missions(){const d=D(),R=acc()>=.9?4:3,late=anyEarlier();
  const m=[{id:"open",es:"🧭 Abre el plan de hoy",en:"Open today's plan",n:A().brief===td()?1:0,of:1},{id:"rc",es:"💭 Recuerda frases con la gente del barrio",en:"Recall phrases with the barrio folks",n:Math.min(d.rc,R),of:R}];
  if(late){m.push({id:"visit",es:"🔁 Vuelve a un lugar (sin traducción antes de elegir)",en:"Go back to a place you've finished",n:d.visit?1:0,of:1});
           m.push({id:"prod",es:"🎙 Di 2 frases de memoria",en:"Say 2 lines from memory (🎙 at a place you revisit)",n:Math.min(d.prod,2),of:2})}
  else{m.push({id:"first",es:"🧭 Termina una meta del mapa",en:"Finish one map goal",n:d.first?1:0,of:1});
       m.push({id:"ci",es:"🎧 Escucha un cuento",en:"Listen to one story (Siguiente paso when the map is done)",n:ciN()>d.ci0?1:0,of:1})}
  return m}
const allDone=()=>missions().every(x=>x.n>=x.of);

/* ---------- recall: pick the line closest to your sweet spot ---------- */
function cands(){const out=[];try{const DD=HZd108(),e=HZs108(),t=td(),a=A();
  Object.keys(DD.enc).forEach(key=>{if(!e.done||!e.done[key])return;DD.enc[key].beats.forEach((b,i)=>{if(!b.say||b.ch.every(x=>x.ok)||!b.ch.some(x=>x.ok))return;
    const id=key+":"+i;if(a.rec[id]===t)return;const ws=b.w||[];let p=ws.length?ws.reduce((s,w)=>s+((HZw108(w)||{}).p||.5),0)/ws.length:.5;
    /* s120: the line's own FSRS card wins when it has one; knowledge-component weakness raises its priority */
    try{const r=window.HZfsrs120&&HZfsrs120.Rnow("b:"+key+":"+i);if(r!=null)p=r}catch(_){}
    let weak=0;try{const W=Object.fromEntries((window.HZkc120?HZkc120():[]).map(x=>[x.k,x.weak]));const tg=window.HZtags120?HZtags120("e108:"+key+":"+i):[];if(tg.length)weak=Math.max(...tg.map(k=>W[k]||0))}catch(_){}
    out.push({id,key,i,b,E:DD.enc[key],p,weak,cold:e.done[key]!==t})})})}catch(_){}
  /* s126: due La Campaña phrases come back through the barrio too */
  try{const a=A();cpDue().forEach(id=>{const P=cpPh(id);if(!P||a.rec["cp:"+id]===td())return;let p=.5;try{const r=HZfsrs120.Rnow("cp:"+id);if(r!=null)p=r}catch(_){}
    out.push({id:"cp:"+id,cp:P,p,weak:0,cold:true})})}catch(_){}
  return out}
const cpDue=()=>{try{return window.HZcampana124&&HZcampana124.due?(HZcampana124.due(12)||[]):[]}catch(_){return []}};
let CPI=null;
function cpPh(id){try{const d=window.HZmi124;if(!d||!d.phrases)return null;if(!CPI||CPI.__d!==d){CPI={__d:d};d.phrases.forEach(p=>{CPI[p.id]=p})}return CPI[id]||null}catch(_){return null}}
const cpVoiced=t=>{try{const V=(typeof VMAP!=="undefined"&&VMAP)||window.HZvm88||{};return !!(t&&V[String(t).trim()])}catch(_){return false}};
const cpClean=t=>String(t||"").replace(/\[[^\]]*\]/g,"…");
let RS154=(Date.now()^0x2545f491)>>>0;const rnd154=()=>{RS154^=RS154<<13;RS154>>>=0;RS154^=RS154>>>17;RS154^=RS154<<5;RS154>>>=0;return RS154/4294967296};   /* s154: own tiny PRNG */
function cpOpts(P){const d=window.HZmi124,pool=(d&&d.phrases||[]).filter(x=>x.id!==P.id&&x.es&&x.fn!==P.fn&&String(x.es).indexOf("[")<0);
  const o=[{es:cpClean(P.es),ok:true}];for(let g=0;g<40&&o.length<3;g++){const x=pool[Math.floor(rnd154()*pool.length)];if(x&&!o.some(y=>y.es===x.es))o.push({es:x.es,ok:false})}
  for(let i=o.length-1;i>0;i--){const j=Math.floor(rnd154()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
/* s119 pacing cycle (Left 4 Dead's Director: build up, peak, relax). Phase comes from your last Recuerdos:
   two misses in a row → relax (easy lines, calm barks, 90 s without a new 💭); three rights in a row → peak (one 🔥 Reto, the
   hardest due line); after a peak → relax 60 s; otherwise build (target follows recent accuracy). */
function phase(){const a=A(),ph=a.ph||(a.ph={p:"build",until:0,run:0,miss:0});if(ph.until&&Date.now()>ph.until){ph.p="build";ph.until=0}return ph}
function tgFor(){const ph=phase(),a=acc();if(ph.p==="relax")return .85;if(ph.p==="peak")return .45;return a>=.9?.55:a<.7?.85:.7}
function pickRecall(){const c=cands();if(!c.length)return null;const tg=tgFor();
  /* s120 utility: closeness to the target recall (Gaussian, σ 0.15) times a boost for weak knowledge components; cold lines first */
  const U=x=>Math.exp(-Math.pow((x.p-tg)/.15,2)/2)*(1+.6*(x.weak||0));
  c.sort((x,y)=>(y.cold-x.cold)||U(y)-U(x)||(x.id<y.id?-1:1));return c[0]}

/* ---------- which neighbour carries it ---------- */
let MSG=null,lastMsgSet=0;const used=[];
function chooseMessenger(){if(!pickRecall()){MSG=null;return}const ph=phase();if(ph.p==="relax"&&!MSG)return;if(MSG&&NPCS.some(n=>n.id===MSG)&&Date.now()-lastMsgSet<90000)return;
  const ok=NPCS.filter(n=>n&&n.x!=null&&n.id!=="boone"&&!used.includes(n.id));if(!ok.length){used.length=0;return}
  /* s121 places as memory hooks (method of loci): the 💭 goes to a neighbour near the place the line belongs to, when one is close
     to it; otherwise to the neighbour nearest you */
  let ax=P.x,ay=P.y;if(!(pickRecall()||{}).cp)try{const PL={kiosco:"ct_kiosco",bazurto:"ct_bazurto",bovedas:"ct_bovedas",plaza:"ct_sdomingo",lancha:"ct_muelle"},bid=PL[(pickRecall()||{}).key],bb=bid&&BUILD.find(x=>x.id===bid);
    if(bb&&ok.some(n=>Math.abs(n.x-bb.dx)+Math.abs(n.y-bb.dy)<=14)){ax=bb.dx;ay=bb.dy}}catch(_){}
  ok.sort((p,q)=>(Math.abs(p.x-ax)+Math.abs(p.y-ay))-(Math.abs(q.x-ax)+Math.abs(q.y-ay)));MSG=ok[0].id;lastMsgSet=Date.now()}
window.HZdirector118=()=>({day:dayN(),score:score(),target:target(dayN()),msgr:MSG,missions:missions(),recall:(pickRecall()||{}).id||null,acc:acc(),state:A()});

/* ---------- barks: short lines as you walk past ---------- */
let BARK=null,lastBark=0,lastCold=0,barkN=0;
const POOL=[["Poco a poco se va lejos.","Little by little you get far."],["Aquí todos te hablamos en español, ¿listo?","Everyone here talks to you in Spanish, ready?"],
  ["Si no entiendes, di: «¿Me repite, por favor?»","If you don't understand, say: «¿Me repite, por favor?»"],["¡Qué nota! Ya suenas más costeño.","Great! You sound more costeño already."],
  ["Escucha primero, después hablas.","Listen first, then talk."],["Los errores aquí no cuestan nada, mijo.","Mistakes cost nothing here."]];
/* s119 barks pick by priority and condition, and a line rests before it can come back (Hades-style reactive lines) */
let ev119={finds:-1,veh:-1,done:-1};
const nFinds=()=>{try{return Object.keys(HZs108().found112||{}).length}catch(_){return 0}};
const nDone=()=>{try{return Object.keys(HZs108().done||{}).length}catch(_){return 0}};
const nVeh=()=>{try{return st.garage.own.length}catch(_){return 0}};
const left=()=>missions().reduce((s,m)=>s+Math.max(0,m.of-m.n),0);
const RULES=[
 {id:"msg",pri:100,cd:0,when:n=>MSG===n.id,t:()=>phase().p==="peak"?["¡Oye! Tengo un reto para ti. 🔥","Hey! I've got a challenge for you. Talk to me (A)."]:["¡Oye! Tengo un recuerdo para ti. 💭","Hey! I've got a memory for you. Talk to me (A)."]},
 {id:"veh",pri:90,cd:6e5,when:()=>ev119.veh>=0&&nVeh()>ev119.veh,t:()=>["¡Qué belleza! Eso te lo ganaste hablando.","Nice ride! You earned it by talking."]},
 {id:"cold",pri:80,cd:9e4,when:()=>Date.now()-lastCold<120000,t:()=>["¡Te acordaste! Así se aprende.","You remembered! That's how it sticks."]},
 {id:"find",pri:70,cd:3e5,when:()=>ev119.finds>=0&&nFinds()>ev119.finds,t:()=>["¿Encontraste algo? ¡Qué buen ojo tienes!","Found something? You've got a good eye!"]},
 {id:"place",pri:60,cd:3e5,when:()=>ev119.done>=0&&nDone()>ev119.done,t:()=>["Me dijeron que ya pasaste por allá. ¡Bien!","I heard you already went there. Nice!"]},
 {id:"dilo",pri:57,cd:3e5,when:()=>A().speak&&Date.now()-A().speak<36e5&&anyEarlier(),t:()=>["Cuando vuelvas a un lugar, prueba el 🎙: dilo de memoria.","When you revisit a place, try the 🎙: say it from memory."]},
 {id:"one",pri:55,cd:2e5,when:()=>left()===1,t:()=>["¡Solo te falta una misión hoy!","Only one mission left today!"]},
 {id:"camp",pri:65,cd:3e5,when:()=>cpDue().some(id=>cpPh(id)),t:()=>{const P=cpPh(cpDue().find(id=>cpPh(id)));return ["¿Te acuerdas? «"+cpClean(P.es)+"»",P.en+" (from La Campaña)"]}},
 {id:"relax",pri:50,cd:2e5,when:()=>phase().p==="relax",t:()=>["Tranquilo, que no hay afán. Respira y escucha.","Easy, no rush. Breathe and listen."]},
 {id:"done",pri:40,cd:6e5,when:()=>allDone(),t:()=>["¡Misiones de hoy listas! Lo que sigue es pura ganancia.","Today's missions done! Anything more is a bonus."]},
 {id:"pace",pri:30,cd:4e5,when:()=>true,t:()=>{const d=dayN(),c=camp();if(c)return c.done?["¡Día "+d+" de 30 y vas al día!","Day "+d+" of 30 and you're on pace!"]:["Día "+d+" de 30: tu día de La Campaña te espera.","Day "+d+" of 30: your campaign day is waiting."];const sc=score(),tg=target(d);return sc>=tg?["¡Día "+d+" de 30 y vas al día!","Day "+d+" of 30 and you're on pace!"]:["Día "+d+" de 30. Un recuerdo más y te pones al día.","Day "+d+" of 30. One more memory gets you on pace."]}},
 {id:"pool",pri:10,cd:0,when:()=>true,t:()=>POOL[(barkN+dayN())%POOL.length]}];
function barkFor(n){const a=A(),said=a.said=a.said||{},now=Date.now();
  for(const r of RULES.slice().sort((x,y)=>y.pri-x.pri)){if(r.cd&&now-(said[r.id]||0)<r.cd)continue;let ok=false;try{ok=r.when(n)}catch(_){}if(!ok)continue;said[r.id]=now;
    if(r.id==="veh")ev119.veh=nVeh();if(r.id==="find")ev119.finds=nFinds();if(r.id==="place")ev119.done=nDone();return r.t()}
  return POOL[0]}
setInterval(()=>{try{if(ev119.finds<0){ev119.finds=nFinds();ev119.done=nDone();ev119.veh=nVeh()}}catch(_){}},3000);
function barks(){if(Date.now()-lastBark<25000)return;const n=NPCS.find(n=>n&&n.x!=null&&n.id!=="boone"&&Math.max(Math.abs(n.x-P.x),Math.abs(n.y-P.y))<=2);if(!n)return;
  lastBark=Date.now();barkN++;BARK={id:n.id,t:barkFor(n),until:Date.now()+3800}}

/* ---------- drawing (through the map frame hook) ---------- */
{const m0=window.HZmap112;window.HZmap112=function(cx,camX,camY,s,t,T){if(m0)m0.apply(this,arguments);try{
  const px=(x,y)=>[(x*T-camX+8)*s,(y*T-camY+8)*s],W=cx.canvas.width,H=cx.canvas.height;
  if(MSG){const n=NPCS.find(n=>n.id===MSG);if(n){const[x,y]=px(n.x,n.y);if(x>0&&x<W&&y>0&&y<H){const b=Math.sin(t/200)*2*s;cx.save();cx.textAlign="center";cx.font=`${Math.round(10*s)}px sans-serif`;cx.fillText("💭",x,y-16*s+b);cx.restore()}}}
  if(BARK&&Date.now()<BARK.until){const n=NPCS.find(n=>n.id===BARK.id);if(n){const[x,y]=px(n.x,n.y);cx.save();cx.textAlign="center";
    const f1=Math.max(11,Math.round(3.6*s)),f2=Math.max(9,Math.round(2.9*s));cx.font=`700 ${f1}px system-ui,sans-serif`;const w1=cx.measureText(BARK.t[0]).width;cx.font=`${f2}px system-ui,sans-serif`;const w2=cx.measureText(BARK.t[1]).width;
    const w=Math.min(W-16,Math.max(w1,w2)+20),h=f1+f2+16,bx=Math.max(8,Math.min(W-8-w,x-w/2)),by=Math.max(8,y-22*s-h);
    cx.fillStyle="rgba(42,29,20,.94)";cx.strokeStyle="#e9b23c";cx.lineWidth=2;cx.beginPath();cx.roundRect(bx,by,w,h,6);cx.fill();cx.stroke();
    cx.fillStyle="#f3e6cc";cx.font=`700 ${f1}px system-ui,sans-serif`;cx.fillText(BARK.t[0],bx+w/2,by+f1+4);cx.globalAlpha=.75;cx.font=`${f2}px system-ui,sans-serif`;cx.fillText(BARK.t[1],bx+w/2,by+f1+f2+9);cx.restore()}}}catch(_){}}}

/* ---------- the Recuerdo screen ---------- */
/* s122 Dre: advisor #2, «¿Te acuerdas de El kiosco…? Vendedor… te dijo» → «¿Te acuerdas del kiosco…? El vendedor… te dijo» */
const RCDE={kiosco:"del kiosco de arepas",casa:"del almuerzo en casa de Rina",bendicion:"de la bendición de la mesa",bazurto:"de los mangos en Bazurto",bovedas:"del regalo en Las Bóvedas",plaza:"de la limonada en Santo Domingo",lancha:"de la lancha a las islas",regalo:"de los regalos para la señorita Rina"};
const rcDe=c=>RCDE[c.key]||("de "+String(c.E.title||"")).replace(/^de El /,"del ").replace(/^de (La|Los|Las) /,(m,a)=>"de "+a.toLowerCase()+" ");
const rcWho=w=>{w=String(w||"");if(/^(El|La|Los|Las|Tía|Tío|Emily|Baye|Fredo|Tari|Rina)\b/.test(w))return w;if(/^Señor(a|ita) /.test(w))return "La s"+w.slice(1);if(/^(Vendedor|Policía|Mesero|Lanchero|Señor)/.test(w))return "El "+w[0].toLowerCase()+w.slice(1);if(/^(Vendedora|Artesana|Mesera)/.test(w))return "La "+w[0].toLowerCase()+w.slice(1);return w};
let RC=null;
function openRecall(n){const c=pickRecall();if(!c)return false;RC={c,n,phase:"q",pick:null,t:Date.now(),peak:phase().p==="peak"};
  if(c.cp){RC.peak=false;RC.voiced=cpVoiced(c.cp.es);RC.opts=cpOpts(c.cp);openScreen(renderCp);if(RC.voiced)setTimeout(()=>{try{HZplaySeq([c.cp.es])}catch(_){}},300);return true}
  openScreen(renderRecall);setTimeout(()=>{try{HZplaySeq([c.b.say])}catch(_){}},300);return true}
/* s126: a due La Campaña phrase brought back by a neighbour: heard first when it has a clip, Spanish-only options, same reward either way */
function renderCp(){const R=RC;if(!R)return toWorld();const{c,n}=R,P=c.cp,es=cpClean(P.es),ch=R.pick!=null?R.opts[R.pick]:null;
  view.innerHTML=`<div class="stack e108 ai118"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">💭 Recuerdo · ${E(n.n)}</h1><button class="btn sm" id="rcx118" data-back>◀ Salir</button></div>
  <div class="win stack"><p class="hz-nogl" style="margin:0"><b>${E(n.n)}:</b> <span lang="es">La otra vez, en La Campaña, aprendiste una frase. ${R.voiced?"Escucha: ¿cuál es?":"¿Cómo se dice?"}</span><br><span class="small muted">${R.voiced?"Listen: which line is it?":"How do you say it? · "+E(P.en)}</span></p>
  ${R.voiced?`<div class="q108" lang="es">🔊 … <button class="btn sm" id="rcp118" aria-label="Replay">🔊</button></div>`:""}
  ${R.phase==="q"?`<div class="opts">${R.opts.map((o,k)=>`<button class="opt" data-rc118="${k}"><span class="k">${"ABC"[k]}</span><span class="c108" lang="es">${E(o.es)}</span></button>`).join("")}</div>`
   :`<p class="hz-nogl" style="margin:0">${ch.ok?"✅ <b>¡Te acordaste!</b>":"Así es:"} <span lang="es">«${E(es)}»</span><br><span class="small muted">${E(P.en)}${ch.ok?"":" · No harm done; that's how it sticks."} Sello #${A().stamps}.</span></p>
    <button class="btn gold wide" id="rcg118">Seguir ▶</button>`}</div></div>`;
  document.getElementById("rcx118").onclick=()=>{RC=null;toWorld()};const rp=document.getElementById("rcp118");if(rp)rp.onclick=()=>{try{HZplaySeq([P.es])}catch(_){}};
  view.querySelectorAll("[data-rc118]").forEach(x=>x.onclick=()=>pickRC(+x.dataset.rc118));
  const g=document.getElementById("rcg118");if(g){g.onclick=()=>{RC=null;toWorld()};setTimeout(()=>{try{g.focus()}catch(_){}},80)}
  else setTimeout(()=>{try{const f=view.querySelector("[data-rc118]");f&&f.focus()}catch(_){}},80)}
/* s121: correct gestures drop out when a correct spoken line exists, so only remembering the Spanish wins (no "not the rude one") */
function order(c){const say=c.b.ch.some(x=>x.ok&&x.say);const k=c.b.ch.map((_,i)=>i).filter(i=>!(say&&c.b.ch[i].ok&&!c.b.ch[i].say)),r=(dayN()+c.i)%k.length;return k.slice(r).concat(k.slice(0,r))}
function renderRecall(){const R=RC;if(!R)return toWorld();const{c,n}=R,b=c.b,o=order(c),ch=R.pick!=null?b.ch[R.pick]:null,re=ch&&!ch.ok?ch.re:null;
  /* s121 think first: options wait for "Ya lo pensé" (no timer). On a 🔥 Reto the line is heard before it is read. */
  if(R.phase==="q"&&!R.rev){view.innerHTML=`<div class="stack e108 ai118"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${R.peak?"🔥 Reto":"💭 Recuerdo"} · ${E(n.n)}</h1><button class="btn sm" id="rcx118" data-back>◀ Salir</button></div>
    <div class="win stack"><p class="hz-nogl" style="margin:0"><b>${E(n.n)}:</b> <span lang="es">¿Te acuerdas ${E(rcDe(c))}? ${E(rcWho(b.who))} te dijo…</span><br><span class="small muted">Remember ${E(c.E.title)}? ${E(b.who)} said…</span></p>
    <div class="lbl">${E(b.who)}</div><div class="q108" lang="es">${R.peak?"🔊 …":"«"+E(b.say)+"»"} <button class="btn sm" id="rcp118" aria-label="Replay">🔊</button></div>
    <p class="small hz-nogl" style="margin:0">💭 <span lang="es">¿Qué le contestaste? Piénsalo o dilo en voz alta.</span> <span class="muted">What did you answer? Think it or say it out loud. No rush.</span></p>
    <button class="btn gold wide" id="rct118">💭 Ya lo pensé · Ver opciones</button></div></div>`;
    document.getElementById("rcx118").onclick=()=>{RC=null;toWorld()};document.getElementById("rcp118").onclick=()=>{try{HZplaySeq([b.say])}catch(_){}};
    const t=document.getElementById("rct118");t.onclick=()=>{R.rev=1;R.t=Date.now();renderRecall()};setTimeout(()=>{try{t.focus()}catch(_){}},80);return}
  view.innerHTML=`<div class="stack e108 ai118"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">${R.peak?"🔥 Reto":"💭 Recuerdo"} · ${E(n.n)}</h1><button class="btn sm" id="rcx118" data-back>◀ Salir</button></div>
  <div class="win stack"><p class="hz-nogl" style="margin:0"><b>${E(n.n)}:</b> <span lang="es">¿Te acuerdas ${E(rcDe(c))}? ${E(rcWho(b.who))} te dijo…</span><br><span class="small muted">Remember ${E(c.E.title)}? ${E(b.who)} said…</span></p>
  <div class="lbl">${E(b.who)}</div><div class="q108" lang="es">«${E(b.say)}» <button class="btn sm" id="rcp118" aria-label="Replay">🔊</button></div>
  ${R.phase==="q"?`<div class="small muted hz-nogl">¿Qué le dijiste? Sin traducción: de memoria. · What did you answer? No translation, from memory.</div>
    <div class="opts">${o.map((i,k)=>`<button class="opt" data-rc118="${i}"><span class="k">${"ABCD"[k]}</span><span class="c108">${HZch108(b.ch[i])}</span></button>`).join("")}</div>`
  :`<div class="you108 small hz-nogl">${HZch108(ch)}</div>
    ${ch.ok?`<p class="hz-nogl" style="margin:0">✅ <b>¡Te acordaste!</b> <span class="small muted">You remembered. Sello de recuerdo #${A().stamps}.</span></p>`
      :`${re&&re.say?`<div class="lbl">${E(re.who)}</div><div class="q108" lang="es">«${E(re.say)}»</div>`:""}${re&&re.why?`<p class="small why108 hz-nogl">💡 ${E(re.why)}</p>`:""}<p class="small hz-nogl" style="margin:0">No pasa nada: así se aprende. · No harm done; that's how it sticks. Sello #${A().stamps}.</p>`}
    <button class="btn gold wide" id="rcg118">Seguir ▶</button>`}</div></div>`;
  document.getElementById("rcx118").onclick=()=>{RC=null;toWorld()};document.getElementById("rcp118").onclick=()=>{try{HZplaySeq([b.say])}catch(_){}};
  view.querySelectorAll("[data-rc118]").forEach(x=>x.onclick=()=>pickRC(+x.dataset.rc118));
  const g=document.getElementById("rcg118");if(g){g.onclick=()=>{RC=null;toWorld()};setTimeout(()=>{try{g.focus()}catch(_){}},80)}
  else setTimeout(()=>{try{const f=view.querySelector("[data-rc118]");f&&f.focus()}catch(_){}},80)}
function pickRC(i){const R=RC;if(!R||R.phase!=="q"||Date.now()-R.t<450)return;
  if(R.c.cp){const o=R.opts[i];if(!o)return;R.pick=i;R.phase="a";const a=A(),d=D();a.rec[R.c.id]=td();a.stamps++;d.rc++;if(o.ok){d.ok++;a.cold++;lastCold=Date.now()}
    try{HZbr90.ans(R.c.id,1,!!o.ok,R.voiced?"audio":"cold",R.opts.length)}catch(_){}
    try{window.HZbus&&HZbus.emit("p122",{mod:"director",pillar:R.voiced?"oido":"reflejo",ok:!!o.ok,ms:Date.now()-R.t,chunk:R.c.cp.es,dialect:"costeno",said:false})}catch(_){}
    try{if(R.voiced)HZplaySeq([R.c.cp.es])}catch(_){}try{o.ok?sfx.ok(1):sfx.tap&&sfx.tap()}catch(_){}
    try{gainXP(5)}catch(_){}used.push(R.n.id);if(used.length>3)used.shift();MSG=null;save();return renderCp()}
  const c=R.c,ch=c.b.ch[i];if(!ch)return;R.pick=i;R.phase="a";
  const a=A(),d=D();a.rec[c.id]=td();a.stamps++;d.rc++;if(ch.ok){d.ok++;if(c.cold){a.cold++;lastCold=Date.now()}}
  /* album: a line counts once you get it right (cold on a later day, or any right pick) */
  a.alb=a.alb||{};if(ch.ok&&!a.alb[c.id])a.alb[c.id]=c.cold?"frío":"hoy";
  {const ph=phase(),wasPeak=ph.p==="peak";if(ch.ok){ph.run++;ph.miss=0}else{ph.miss++;ph.run=0}
   if(wasPeak){ph.p="relax";ph.until=Date.now()+60000;ph.run=0}else if(ph.miss>=2){ph.p="relax";ph.until=Date.now()+90000;ph.miss=0}else if(ph.run>=3){ph.p="peak";ph.until=Date.now()+300000;ph.run=0}}
  try{HZbr90.ans("ai118:"+c.id,1,!!ch.ok,c.cold?"cold":"recent",c.b.ch.length)}catch(_){}
  try{HZplaySeq([ch.say,ch.ok?null:(ch.re&&ch.re.say)].filter(Boolean))}catch(_){}
  try{ch.ok?sfx.ok(1):sfx.tap&&sfx.tap()}catch(_){}
  try{gainXP(5)}catch(_){}used.push(R.n.id);if(used.length>3)used.shift();MSG=null;save();renderRecall()}
document.addEventListener("keydown",e=>{if(!RC||RC.phase!=="q")return;const k="abcd".indexOf((e.key||"").toLowerCase());if(k<0)return;const b=view.querySelectorAll("[data-rc118]")[k];if(b){e.preventDefault();e.stopPropagation();b.click()}},true);
try{const tt=talkTo;talkTo=function(n){try{if(n&&MSG===n.id&&openRecall(n))return}catch(_){}return tt.apply(this,arguments)}}catch(e){}

/* ---------- hooks: visits and lines said from memory count toward today ---------- */
window.HZaiFin118=(key,first,cold)=>{const d=D();if(first)d.first=1;if(cold)d.visit=1;save()};
{const a0=HZbr90.ans;HZbr90.ans=function(id,L,ok,kind){const r=a0.apply(this,arguments);try{if(kind==="prod"&&ok){D().prod++;A().prod++;save()}}catch(_){}return r}}

/* s119: a weekly goal with slack (any 5 of 7 days), counted per calendar week starting Monday; missing days costs nothing */
function week(){const a=A(),t=new Date(td()+"T12:00:00"),dow=(t.getDay()+6)%7,mon=new Date(t.getTime()-dow*864e5);let n=0;
  for(let i=0;i<7;i++){const dt=new Date(mon.getTime()+i*864e5).toISOString().slice(0,10),o=a.days[dt];if(o&&(o.rc||o.visit||o.first||o.prod))n++}return{n,of:5}}
function albumAll(){const out={};try{const DD=HZd108();Object.keys(DD.enc).forEach(key=>{const ids=[];DD.enc[key].beats.forEach((b,i)=>{if(b.say&&!b.ch.every(x=>x.ok)&&b.ch.some(x=>x.ok))ids.push(key+":"+i)});if(ids.length)out[key]={t:DD.enc[key].title,ids}})}catch(_){}return out}
window.HZalbum119=()=>{const a=A(),al=albumAll();const rows=Object.keys(al).map(k=>({k,t:al[k].t,n:al[k].ids.filter(id=>a.alb&&a.alb[id]).length,of:al[k].ids.length}));
  /* s162: a 🖼 photo for each week whose Misión real you did for real (La Campaña, «✅ Lo hice») */
  try{(window.HZcampana124&&HZcampana124.album?HZcampana124.album():[]).forEach(p=>rows.push({k:"mis"+p.w,t:"🖼 "+p.es+" · "+p.d,n:1,of:1}))}catch(_){}return rows};
/* ---------- the Director panel ---------- */
function renderDir(){const d=dayN(),sc=score(),tg=target(d),a=A(),ms=missions(),t=td(),cd=camp();
  const ph=phase(),phl={build:["⬆️ Subiendo","building up"],peak:["🔥 Reto listo","challenge ready"],relax:["🌴 Suave","easing off"]}[ph.p]||["",""];
  const pace=cd?(cd.done?["Hoy ya hiciste tu día de La Campaña.","Today's campaign day is done."]:["Tu día "+cd.day+" de La Campaña te espera: paso "+cd.k+"/"+cd.total+".","Campaign day "+cd.day+" is waiting: step "+cd.k+" of "+cd.total+"."]):sc>tg?["¡Vas adelantado!","You're ahead of the plan."]:sc===tg?["Vas al día.","You're on pace."]:["Un poquito detrás, sin problema: un recuerdo y una visita te ponen al día.","A little behind, no problem: one memory and one visit get you back on pace."];
  const dots=Array.from({length:30},(_,i)=>{const dt=new Date(Date.parse(a.start)+i*864e5).toISOString().slice(0,10),o=a.days[dt],on=cd?(i+1<cd.day||(i+1===cd.day&&cd.done)):o&&(o.rc||o.visit||o.first||o.prod);
    return `<span title="Día ${i+1}" style="display:inline-block;width:14px;height:14px;margin:2px;border-radius:3px;border:1px solid #5a3d28;background:${on?"#e9b23c":"transparent"};${i+1===Math.min(30,d)?"outline:2px solid #f3e6cc;":""}"></span>`}).join("");
  const veh=Object.keys(REQ).map(k=>{const own=st.garage&&st.garage.own&&st.garage.own.includes(k),wait=a.vw.includes(k);
    return `<div class="row" style="justify-content:space-between"><span>${own?"✅":"🔒"} ${E(VEH[k].n)}</span><span class="small muted">🎖 ${E(rkName(REQ[k]))}${wait&&!own?" · te espera":""}</span></div>`}).join("");
  view.innerHTML=`<div class="stack ai118"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🧭 El Director · Día ${Math.min(30,d)} de 30</h1><button class="btn sm" id="dx118" data-back>◀ Volver</button></div>
  <div class="win stack hz-nogl"><div><b>🎖 ${E(rkName(rankNow()))}</b> <span class="muted">· ${fpNow()} FP · tu rango del Parche · your Parche rank</span></div><div>${pace[0]} <span class="small muted">${pace[1]}</span></div><div class="small">Ritmo del Director: <b>${phl[0]}</b> <span class="muted">· ${phl[1]}</span></div>${d>30?`<div class="small">Pasaste los 30 días: el barrio sigue, sin reloj. · Past day 30: the barrio keeps going, no clock.</div>`:""}</div>
  <div class="win stack hz-nogl"><div class="lbl">Hoy · Today</div>${ms.map(m=>`<div class="row" style="justify-content:space-between;gap:8px"><span>${m.n>=m.of?"✅":"⬜"} <span lang="es">${E(m.es)}</span><br><span class="small muted">${E(m.en)}</span></span><b>${m.n}/${m.of}</b></div>`).join("")}</div>
  <div class="win stack hz-nogl"><div class="lbl">30 días${cd?" de La Campaña":""} · 30 days</div><div>${dots}</div><div class="small muted">${cd?"Un punto por cada día de La Campaña. ":""}Un día cuenta con cualquier misión. Si faltas, no pierdes nada. · Any mission counts the day. Missing a day costs nothing.</div>
   ${(()=>{const w=week();return `<div>📅 Esta semana: <b>${Math.min(w.n,w.of)}/${w.of}</b> días ${w.n>=w.of?"✅":""} <span class="small muted">· this week, any 5 of 7 days</span></div>`})()}</div>
  <div class="win stack hz-nogl"><div class="lbl">📒 Álbum de recuerdos · memory album</div>${HZalbum119().map(r=>`<div class="row" style="justify-content:space-between"><span>${r.n>=r.of&&r.of?"⭐":"💭"} ${E(r.t)}</span><span class="small">${r.n}/${r.of}</span></div>`).join("")||`<div class="small muted">Termina un lugar y la gente te traerá sus frases. · Finish a place and people will bring its lines back.</div>`}</div>
  <div class="win stack hz-nogl"><div class="lbl">🎲 Suerte a la vista · the odds, shown</div>${(()=>{try{const L=window.HZluck119?HZluck119():[];return L.map(x=>`<div class="row" style="justify-content:space-between"><span>${E(x.n)}</span><span class="small">${x.v}</span></div>`).join("")}catch(_){return ""}})()}<div class="small muted">La suerte sube cada vez que no sale, y vuelve a la base cuando sale. · Each miss raises the chance; a hit resets it.</div></div>
  <div class="win stack hz-nogl"><div class="lbl">Vehículos de la familia · earned with your Parche rank</div>${veh}</div>
  ${(()=>{try{const B=HZbrain120(),K=B.knobs||{},SN={escuchar:"👂 Escuchar",leer:"📖 Leer",usar:"🗣️ Usar",decir:"🗣 Dilo de memoria"};
    const sk=B.skills.filter(x=>x.k!=="decir"||x.n>0).map(x=>{const pc=x.n?Math.round(100/(1+Math.exp(-(x.th+1)))):0;return `<div class="row" style="justify-content:space-between;gap:8px"><span>${SN[x.k]}</span><span class="small" style="flex:1;margin:0 8px;height:8px;border-radius:4px;background:linear-gradient(90deg,#e9b23c ${pc}%,rgba(255,255,255,.12) ${pc}%)"></span><span class="small muted">${x.n?"±"+x.se:"sin datos"}</span></div>`}).join("");
    const kc=B.kc.filter(x=>x.s+x.f>=2).slice(0,3).map(x=>`<span class="chip small">${E(KCN[x.k]||x.k)} ${Math.round((1-x.weak)*100)}%</span>`).join(" ");
    const decSeen={},dec=(B.dec||[]).filter(d=>{const k=String(d.es).replace(/\d+/g,"#");if(decSeen[k])return false;decSeen[k]=1;return true}).slice(0,4).map(d=>`<div class="small">• <span lang="es">${E(d.es)}</span><br><span class="muted">${E(d.en)}</span></div>`).join("");
    return `<div class="win stack hz-nogl"><div class="lbl">🧠 Cerebro del Director · what it's tuning</div>${sk}
     <div class="small">Repaso cuando tu memoria baja de <b>${Math.round((K.due||.8)*100)}%</b> · punto justo <b>${Math.round((K.zpd||.55)*100)}%</b> · una pelea cada <b>${K.enc||12}</b> pasos · pendientes: ${B.backlog}</div>
     ${kc?`<div class="small">Para reforzar · to strengthen: ${kc}</div>`:""}${dec?`<div class="lbl" style="margin-top:6px">Decisiones · decisions</div>${dec}`:""}</div>`}catch(e){return ""}})()}
  <div class="win stack hz-nogl"><div class="lbl">Cómo decide el Director · how it decides</div><div class="small">Lee tu Brújula y tu Libreta. Elige recuerdos con más o menos 70% de probabilidad de que los sepas: más difíciles cuando vas bien, más fáciles después de fallar. La persona con 💭 tiene uno para ti. · It reads your coach and your Libreta and picks memories you have about a 70% chance of knowing: harder when you're on a roll, easier after misses. The person with 💭 has one for you.</div>
   <div class="small muted">Sellos de recuerdo: ${a.stamps} · de memoria (en frío): ${a.cold} ${a.prod>0?` · dichas de memoria, como tú las calificaste: ${a.prod}`:""}</div></div>
  ${MSG?`<button class="btn gold wide" id="dg118">💭 Llévame al recuerdo · Take me to the memory</button>`:""}</div>`;
  document.getElementById("dx118").onclick=()=>toWorld();const g=document.getElementById("dg118");if(g)g.onclick=()=>{toWorld();try{setNav({npc:MSG},(NPCS.find(n=>n.id===MSG)||{}).n)}catch(_){}};
  setTimeout(()=>{try{const f=g||view.querySelector(".ai118 .btn.gold,.ai118 .btn:not([data-back])")||document.getElementById("dx118");f.focus()}catch(_){}},80)}
window.HZdir118=()=>openScreen(renderDir);
function chip(){try{let c=document.getElementById("ai118chip");const h=document.getElementById("hCash");if(!h)return;
  if(!c){c=document.createElement("button");c.id="ai118chip";c.className="chip";c.type="button";c.title="El Director · tu plan de 30 días";c.onclick=()=>HZdir118();h.insertAdjacentElement("beforebegin",c)}
  const ms=missions(),n=ms.filter(m=>m.n>=m.of).length;c.textContent=window.HZcampana124?"🧭 "+n+"/"+ms.length:"🧭 Día "+Math.min(30,dayN())+"/30 · "+n+"/"+ms.length}catch(e){}}
/* s126: La Campaña moved on (step or day done): refresh the chip and pick a new messenger */
try{const ref=()=>{try{MSG=null;chip()}catch(_){}};const hook=()=>{if(!window.HZbus||!HZbus.on)return setTimeout(hook,500);HZbus.on("camp125",ref);HZbus.on("cp124day",ref)};hook()}catch(_){}

/* ---------- s162 «La última vez…»: a "previously on" card after 2+ days away ----------
   st.ai118.lastSeen = the last calendar day the game was open (older saves fall back to the newest st.ai118.days key before today).
   On the first calm moment of a day that comes 2 or more days after it, once per return and before Emily's brief (it IS today's brief):
   three phrases met last time (their recorded clips play), today's La Campaña step and «🧭 Vamos (X)». Gain framing only, no loss
   words. ◀ Luego (B) closes it. A 1-day gap shows nothing. */
let RET0=null,RETcap=false,RETX=null;
function seen162(){const a=A(),t=td();if(!RETcap){RETcap=true;let p=a.lastSeen||"";if(!p){const ks=Object.keys(a.days||{}).filter(k=>k<t).sort();p=ks[ks.length-1]||""}RET0=p&&p<t?p:null}
  else if(a.lastSeen&&a.lastSeen<t)RET0=a.lastSeen;   /* the game stayed open past midnight: a 1-day gap, no card */
  if(a.lastSeen!==t){a.lastSeen=t;try{save()}catch(_){}}}
const gap162=()=>RET0?Math.round((Date.parse(td()+"T12:00:00")-Date.parse(RET0+"T12:00:00"))/864e5):0;
/* it waits for 3 s of calm in the barrio (the boot chat and arrival screens come first), and a card pushed away by another screen
   comes back at the next calm moment: it only counts as seen once the player closes it (◀ Luego or Vamos) */
let CALM162=0;
function ret162(){const a=A(),t=td(),due=!!RETX||!!(RET0&&a.ret162!==t&&gap162()>=2&&window.HZcampana124&&HZcampana124.recent);
  if(!due)return false;if(!CALM162||Date.now()-CALM162<3000)return true;   /* hold the brief, milestones and the rest until the card has had its turn */
  if(RETX){if(document.getElementById("ret162"))return false;hookX162();openScreen(renderRet162);return true}
  const C=window.HZcampana124;
  let ph=[],T=null;try{ph=C.recent(3)||[];T=C.today&&C.today()}catch(_){}if(!ph.length&&!(T&&T.step)){RET0=null;return false}
  a.brief=t;save();RETX={ph,T,gap:gap162(),played:false};RET0=null;hookX162();openScreen(renderRet162);return true}
function seenRet162(){const a=A();a.ret162=td();try{save()}catch(_){}}
function goRet162(){const T=RETX&&RETX.T;RETX=null;seenRet162();try{toWorld()}catch(_){}
  if(!(T&&T.step)){try{window.HZcampana124&&HZcampana124()}catch(_){}return}
  try{if(window.HZnext)HZnext()}catch(_){}
  /* like «Vamos (X)» in La Campaña: once the route is set, X on the map starts the walk */
  setTimeout(()=>{try{if(typeof mode!=="undefined"&&mode==="world"&&st&&st.nav){const k=ty=>document.dispatchEvent(new KeyboardEvent(ty,{key:"x",code:"KeyX",bubbles:true}));k("keydown");setTimeout(()=>k("keyup"),60)}}catch(_){}},250)}
function hookX162(){try{const x0=window.HZx;if(!x0||x0.__r162)return;const w=function(){if(document.getElementById("ret162")&&RETX){goRet162();return}return x0.apply(this,arguments)};w.__r162=1;window.HZx=w}catch(_){}}
document.addEventListener("keydown",e=>{try{if(!RETX||!document.getElementById("ret162")||(e.key||"").toLowerCase()!=="x"||e.repeat)return;e.preventDefault();e.stopPropagation();goRet162()}catch(_){}},true);
function renderRet162(){const R=RETX;if(!R)return toWorld();const T=R.T,sp=T&&T.step,anyV=R.ph.some(p=>p.voiced);
  view.innerHTML=`<div class="stack e108 ai118" id="ret162"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">⏪ La última vez… <span class="small">· last time</span></h1><button class="btn sm" id="retx162" data-back aria-label="Luego · Back">◀ Luego</button></div>
  <div class="win stack hz-nogl"><p style="margin:0"><b>Emily:</b> <span lang="es">¡Volviste, mi amor! Mira las frases de la última vez. Un repasito y se te quedan.</span><br><span class="small muted">You're back, love! Here are the phrases from last time. A quick review and they'll stick.</span></p>
   ${R.ph.map(p=>`<div class="row" style="gap:8px;align-items:center;justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><span class="q108" lang="es">«${E(p.es)}»</span><br><span class="small muted">${E(p.en)}</span></span>${p.voiced?`<button class="btn sm" data-ret162="${E(p.raw)}" aria-label="Escuchar">🔊</button>`:""}</div>`).join("")}</div>
  <div class="win stack hz-nogl">${sp?`<div>🗺 <b>Día ${T.day}${T.part?" · Parte "+(T.part===1?1:2):""}:</b> <span lang="es">te toca ${E(sp.ic)} ${E(sp.es)}.</span> <span class="small muted">· next up: ${E(sp.en)}</span></div>`:`<div>🗺 <b>Día ${T?T.day:1}:</b> <span lang="es">ya lo hiciste. Abre La Campaña cuando quieras.</span> <span class="small muted">· today's day is done; open the campaign any time.</span></div>`}
   <button class="btn gold wide" id="retgo162">🧭 ${sp?"Vamos":"Abrir La Campaña"} (X)</button>${anyV?`<button class="btn wide" id="retall162">▶ Escuchar las tres <span class="small">· play all three</span></button>`:""}</div></div>`;
  const pl=a=>{try{window.HZplaySeq&&HZplaySeq(a)}catch(_){}};
  document.getElementById("retx162").onclick=()=>{RETX=null;seenRet162();toWorld()};document.getElementById("retgo162").onclick=goRet162;
  const al=document.getElementById("retall162");if(al)al.onclick=()=>pl(R.ph.filter(p=>p.voiced).map(p=>p.raw));
  view.querySelectorAll("[data-ret162]").forEach(b=>b.onclick=()=>pl([b.dataset.ret162]));
  setTimeout(()=>{try{document.getElementById("retgo162").focus()}catch(_){}},80);
  if(!R.played&&anyV){R.played=true;setTimeout(()=>pl(R.ph.filter(p=>p.voiced).map(p=>p.raw)),350)}}
window.HZret162=()=>({last:RET0,gap:gap162(),shown:A().ret162||null,open:!!RETX});

/* ---------- the loop ---------- */
const calm=()=>typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&!document.getElementById("stop114")&&!document.querySelector(".overlay")&&view.hidden;
function brief(){const a=A(),t=td();if(a.brief===t)return false;a.brief=t;save();const d=Math.min(30,dayN()),ms=missions().filter(m=>m.id!=="open");
  /* one 30-day spine: with La Campaña present, Emily names today's campaign day and its first step */
  try{if(window.HZcampana124&&HZcampana124.today){const T=HZcampana124.today();if(T){const sp=T.step;
    dialog([{who:"Emily",t:"¡Día "+T.day+" de 30, mi amor! "+(sp?"Hoy en La Campaña empiezas por: "+sp.ic+" "+sp.es+".":"Hoy ya hiciste tu día de La Campaña.")+" (Day "+T.day+" of 30. "+(sp?"In the campaign you start with "+sp.en.toLowerCase()+".":"You already did today's campaign day.")+" Open 🗺 for the plan.)"}]);return true}}}catch(e){}
  dialog([{who:"Emily",t:"¡Día "+d+" de 30, mi amor! Hoy: "+ms.map(m=>m.es.replace(/^\S+\s/,"").replace(/\s*\(.*$/,"").toLowerCase()).join(" · ")+". (Day "+d+" of 30. Today: "+ms.map(m=>m.en.split(" (")[0].toLowerCase()).join(" · ")+". Tap 🧭 for the plan.)"}]);return true}
function milestones(){const a=A(),d=dayN();for(const m of [7,14,21,30]){if(d>=m&&!a.mile.includes(m)){a.mile.push(m);save();
  const rk=rkName(rankNow());dialog([{who:"Emily",t:m===30?"¡Treinta días, mi amor! Hoy eres «"+rk+"». "+a.cold+" recuerdos de memoria"+(a.prod>0?" y "+a.prod+" frases que dijiste de memoria":"")+". ¡Mi familia lo va a notar! (Thirty days! Your Parche rank today: "+rk+". "+a.cold+" cold recalls"+(a.prod>0?" and "+a.prod+" lines you said from memory and rated yourself":"")+".)":"¡Día "+m+"! Ya van "+a.stamps+" sellos de recuerdo y eres «"+rk+"». (Day "+m+"! "+a.stamps+" memory stamps so far; your rank: "+rk+".)"}]);try{confetti()}catch(_){}return true}}return false}
function vehicles(){const a=A(),rk=rankNow();const k=a.vw.find(k=>rk>=REQ[k]);if(!k)return false;a.vw=a.vw.filter(x=>x!==k);grantNow(k);
  dialog([{who:"Emily",t:"¡Te lo ganaste con tu español! Ya eres «"+rkName(REQ[k])+"»: ya puedes usar «"+VEH[k].n+"». (You earned it with your Spanish! You reached the rank "+rkName(REQ[k])+": the "+VEH[k].n+" is yours.) 🛹 "+VEH[k].d}]);try{confetti();sfx.rank()}catch(_){}return true}
/* ---------- s120 the brain: a utility AI over the algorithms in fx120 ----------
   Every tick it (a) sets the knobs the lesson, review and encounter systems read (HZK120), from your backlog, accuracy and the
   pacing phase, and (b) scores a few repair actions with multiplied considerations plus Dave Mark's compensation factor,
   runs the best one above 0.35 (at most one every 20 s), and writes down why. Nothing is random. */
const clamp01=x=>Math.max(0,Math.min(1,x)),lin=(x,a,b)=>clamp01((x-a)/(b-a));
function comp(sc){const n=sc.length,mod=1-1/n;let u=1;for(const s of sc){u*=s+(1-s)*mod*s}return u}
const KCN={numeros:"los números",usted:"usted y el trato formal",ser:"ser",estar:"estar",tener:"tener (calor, hambre…)",por_para:"por y para",preguntas:"las preguntas",pasado:"el pasado",gustar:"gustar",costeno:"el habla costeña",comida:"la comida",direcciones:"las direcciones",dinero:"el dinero y los precios",saludos:"los saludos"};
let DEC=null;function note(es,en){const a=A();a.dec=a.dec||[];a.dec.unshift({t:Date.now(),es,en});a.dec=a.dec.slice(0,8);save()}
function backlog(){let n=0;try{const K=window.HZK120,ids=Object.keys(st.mem||{}).slice(0,1500);for(const id of ids){const r=recallP(id);if(r!=null&&r<K.due)n++}
  /* s121: scene lines (b:) count too, so the Director's load reading includes what you met in the barrio */
  for(const k of Object.keys(st.fs120||{})){if(!k.startsWith("b:"))continue;const r=HZfsrs120.Rnow(k);if(r!=null&&r<K.due)n++}}catch(_){}return n}
let lastKnob=null;
function knobs(){const K=window.HZK120;if(!K)return;const ph=phase().p,a=acc(),bl=backlog();
  const ret=bl>40?.85:bl<10?.92:.9,zpd=ph==="relax"?.7:ph==="peak"?.45:a>=.9?.5:a<.7?.65:.55,enc=ph==="relax"?18:ph==="peak"?8:12;
  const nk={ret,due:+(ret-.1).toFixed(2),dirMax:+(ret-.15).toFixed(2),zpd,enc},sig=JSON.stringify(nk);if(sig===lastKnob)return;
  const first=lastKnob===null;lastKnob=sig;Object.assign(K,nk);if(first&&!A().dec)note("Empecé a ajustar el repaso a tu ritmo.","I started tuning review to your pace.");if(first)return;
  note("Repaso al "+Math.round(nk.due*100)+"% · punto justo "+Math.round(zpd*100)+"% · una pelea cada "+enc+" pasos",
       (bl>40?"Lots due ("+bl+"), so reviews come a bit later":bl<10?"Little due, so reviews come a bit sooner":"Normal review load")+"; "+(ph==="relax"?"easing off after misses":ph==="peak"?"pushing harder while you're hot":"following your accuracy")+".")}
{const LS={};window.HZbus=window.HZbus||{on:(e,f)=>{(LS[e]=LS[e]||[]).push(f)},emit:(e,p)=>{(LS[e]||[]).forEach(f=>{try{f(p)}catch(_){}})}}}
let sess0=null,sess=[];window.HZbus.on("answer",e=>{if(!sess0)sess0=e.t;sess.push(e.ok?1:0);if(sess.length>30)sess.shift()});
const ACTS=[
 {id:"conf",cd:6e4,score(){const c=Object.values((st.lm&&st.lm.conf)||{}).filter(o=>o.n>=2&&IBY[o.id]&&A().fixd?.[o.id]!==td()).sort((a,b)=>b.n-a.n)[0];this.c=c;return c?comp([lin(c.n,1,4),.9]):0},
  run(){const c=this.c;try{wound(c.id)}catch(_){}(A().fixd=A().fixd||{})[c.id]=td();const it=IBY[c.id];note("Traje de vuelta «"+String(it.a||it.q).slice(0,40)+"»: lo confundiste "+c.n+" veces.","Brought this back to review: you mixed it up "+c.n+" times.")}},
 {id:"kc",cd:9e4,score(){const w=(window.HZkc120?HZkc120():[]).find(x=>x.s+x.f>=3&&x.weak>.45&&A().kcd?.[x.k]!==td());this.w=w;if(!w)return 0;
   /* a line with that tag that isn't already queued: the weakest one you've met, else one you haven't met yet */
   const pool=ITEMS.filter(it=>it&&it.kind==="m"&&!(st.w&&st.w[it.id])&&(HZtags120("m:"+it.id)||[]).includes(w.k));
   const met=pool.filter(it=>st.mem&&st.mem[it.id]).map(it=>[it.id,recallP(it.id)]).filter(x=>x[1]!=null&&x[1]<.95).sort((a,b)=>a[1]-b[1]);
   const fresh=pool.find(it=>!(st.mem&&st.mem[it.id]));this.id=met.length?met[0][0]:fresh&&fresh.id;
   return this.id?comp([lin(w.weak,.4,.8),lin(w.s+w.f,2,6)]):0},
  run(){try{wound(this.id)}catch(_){}(A().kcd=A().kcd||{})[this.w.k]=td();note("Hay que reforzar "+(KCN[this.w.k]||this.w.k)+": puse una frase de eso en tu repaso.","You're weakest on "+(KCN[this.w.k]||this.w.k)+", so one of those lines is in your review now.")}},
 {id:"speak",cd:6e5,score(){const S=window.HZskills120?Object.fromEntries(HZskills120().map(x=>[x.k,x])):null;if(!S||!anyEarlier())return 0;const gap=S.leer.th-S.decir.th;this.gap=gap;return comp([lin(gap,.3,1.5),S.decir.n<3?1:.6])},
  run(){A().speak=Date.now();note("Hablar va detrás de leer: te voy a pedir frases de memoria (🎙).","Speaking lags reading, so I'll nudge you toward 🎙 say-it-from-memory.")}},
 {id:"rest",cd:864e5,score(){if(!sess0||sess.length<10)return 0;const mins=(Date.now()-sess0)/6e4,last=sess.slice(-10).reduce((a,b)=>a+b,0)/10;return comp([lin(mins,25,45),lin(acc()-last,.1,.35)])},
  run(){note("Llevas rato y la precisión bajó: te propuse un descanso.","You've been at it a while and accuracy dipped, so I suggested a break.");
   dialog([{who:"Emily",t:"Mi amor, llevas un buen rato. ¿Un descanso? Lo que aprendiste se queda guardado. (You've been at it a while. Take a break? What you learned stays saved.)"}])}}];
let lastAct=0;
function brain(){knobs();if(Date.now()-lastAct<2e4)return false;const a=A(),cd=a.acd=a.acd||{};let best=null,bs=.35;
  for(const x of ACTS){if(Date.now()-(cd[x.id]||0)<x.cd)continue;let s=0;try{s=x.score()}catch(_){}if(s>bs){bs=s;best=x}}
  if(!best)return false;cd[best.id]=Date.now();lastAct=Date.now();try{best.run()}catch(_){}save();return best.id==="rest"}
window.HZbrain120=()=>({knobs:window.HZK120,dec:A().dec||[],skills:window.HZskills120?HZskills120():[],kc:window.HZkc120?HZkc120().slice(0,5):[],backlog:backlog()});
setInterval(()=>{try{chip();seen162();if(!calm()){CALM162=0;return}if(!CALM162)CALM162=Date.now();if(ret162()||vehicles()||milestones()||brief())return;if(brain())return;chooseMessenger();barks()}catch(e){}},2000);
document.head.insertAdjacentHTML("beforeend",`<style id="ai118css">#ai118chip{cursor:pointer;margin-right:6px;white-space:nowrap}.ai118 .opt .c108{display:flex;gap:.5em;align-items:baseline;text-align:left;min-width:0}</style>`);
window.HZ118ok=true;
})();
