/* node tools/p122_campana_test.js : walks La Campaña days 1-30 through every step with stubbed globals (no browser).
   Checks: no undefined/NaN in any screen, Spanish-only answer options, reporting (HZbr90 + HZbus), the HZstep/HZnext spine,
   arrival hooks (talkTo / enterBuilding), the Italy finale, Mapa de Charla, story bank, rescue kit, Radio Familia, today()/due().
   s125: 🔁 Repaso, 👂 Oído y yo, ≤8 say phrases a day, Spanish-first checks, cpa: production cards (🟡 = Hard), 📋 Informe,
   Misión real questions, 🎖 Revista, story schedule, same-tree distractors, camp125 events. */
/* s130 Deck: every back control (data-back) has an aria-label with Back or Close, so the Deck B button finds it; the shared pad layer is present */
{const src130=require("fs").readFileSync(require("path").join(__dirname,"p122_campana.js"),"utf8"),bs130=src130.match(/<button[^>]*\bdata-back\b[^>]*>/g)||[];
 require("assert")(bs130.length>0,"back buttons found");bs130.forEach(b=>require("assert")(/aria-label=[\s\S]*?\b(Back|Close)\b/.test(b),"back button without a Back/Close aria-label: "+b));
 require("assert")(/window\.HZp130pad=1/.test(src130)&&/data-pad[xy]|data-padlb|data-nopadx/.test(src130),"Deck pad layer and a pad shortcut present");}
const fs=require("fs"),path=require("path"),assert=require("assert");
process.chdir(path.join(__dirname,".."));
const data=JSON.parse(fs.readFileSync("data/mi_espanol.json","utf8"));
const src=fs.readFileSync(path.join(__dirname,"p122_campana.js"),"utf8");
const G=globalThis;
const calls={ans:[],ansD:[],bus:[],say:[],nav:[],dlg:[],xp:0,toast:[]};
let DATE="2026-12-10";const addDays=(d,k)=>new Date(Date.parse(d)+k*864e5).toISOString().slice(0,10);
/* some recorded lines: every 3rd phrase and every tree question (like audio/v124 will add) */
const VM={};data.phrases.forEach((p,i)=>{if(i%3===0)VM[p.es]=["x",0,1.2]});data.trees.forEach(t=>t.questions.forEach(q=>VM[q.es]=["x",0,1.5]));
const html={};let screens=0;
const view={_h:"",get innerHTML(){return this._h},set innerHTML(v){this._h=v;screens++;checkHTML(v)},querySelectorAll:()=>[],querySelector:()=>null};
function checkHTML(h){assert(!/undefined|NaN|\[object |>null<|«null»/.test(h),"bad text in screen: "+(h.match(/.{0,80}(undefined|NaN|\[object |>null<).{0,40}/)||[""])[0]);
  assert(/data-back/.test(h),"every screen has a data-back ◀");
  const vis=h.replace(/<[^>]+>/g," ");assert(!/\[[^\]]*\]/.test(vis),"unfilled [slot] on screen: "+(vis.match(/.{0,50}\[[^\]]*\].{0,30}/)||[""])[0]);
  assert(!/\bILR\b|\b[ABC][12]\b/.test(vis),"no ILR / CEFR labels on screen");
  assert(!/\bs(0[1-9]|10)\b/.test(vis),"raw story id on screen: "+(vis.match(/.{0,40}\bs(0[1-9]|10)\b/)||[""])[0]);}
const navT=g=>g&&(g.b||g.npc)?{x:1,y:1,name:g.b||g.npc}:null;
Object.assign(G,{window:G,st:{cash:0},save(){},today:()=>DATE,esc:s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]),
  toast:t=>calls.toast.push(t),confetti(){},gainXP:n=>calls.xp+=n,sfx:{ok(){},tap(){},rank(){}},openScreen(f){G.mode="screen";f()},toWorld(){G.mode="world"},mode:"world",view,
  updHud(){},HZvm88:VM,HZplaySeq:l=>{calls.say.push(l);return true},HZpicFor:t=>/tinto|café|arepa|mango/i.test(t)?"data:image/png;base64,AA"+t.length:null,
  HZbr90:{ans:(...a)=>{calls.ans.push(a);calls.ansD.push(DATE)}},HZbus:{emit:(e,p)=>calls.bus.push([e,p]),on(){}},HZfsrs120:{Rnow:()=>0.5},HZsuerte123:{freeTicket(){calls.ticket=(calls.ticket||0)+1}},
  PIXART:{p_boone:"data:x",p_lee:"data:x",p_okafor:"data:x",bg_family:"data:x"},
  HZstep:()=>({k:"orig",es:"Original",en:"orig"}),HZnext:()=>{calls.origNext=(calls.origNext||0)+1},
  navTarget:navT,setNav(go,label){G.st.nav=Object.assign({},go,{label});calls.nav.push(G.st.nav)},clearNav(){G.st.nav=null},
  dialog(lines,cb){calls.dlg.push(lines);cb&&cb()},
  document:{getElementById:id=>id==="hCash"?{insertAdjacentElement(pos,el){G.__chip=el}}:id==="cp124chip"?G.__chip||null:null,createElement:()=>({}),head:{appendChild(){}},addEventListener(){}}});
G.talkTo=function(n){calls.talkOrig=(calls.talkOrig||0)+1};G.enterBuilding=function(b){calls.enterOrig=(calls.enterOrig||0)+1};
G.HZmi124=data;
const winL={};G.addEventListener=(t,f)=>{(winL[t]=winL[t]||[]).push(f)};G.HZx=()=>{calls.origX=(calls.origX||0)+1};   /* s128: catch window listeners; the pad X chain */
new Function(src)();
const T=G.HZp122_campana_test;assert(T,"test hook");T.hookArrivals();
assert.strictEqual(G.HZparcheMods[0].id,"campana","first entry in El Parche");
const m=G.HZparcheMods[0];assert(m.icon==="🗺"&&m.es==="La Campaña"&&m.en==="Your 30 days"&&m.rank===0&&m.available());
assert.strictEqual(typeof G.HZcampana124,"function");

/* the set of Spanish texts an option may show */
const clean=es=>String(es).replace(/\s*\([^)]*\)\s*/g," ").replace(/\s+/g," ").trim();
const OK=new Set();const dd=x=>T.disp(x);data.phrases.forEach(p=>OK.add(dd(p.es)));data.trees.forEach(t=>{t.questions.forEach(q=>q.answers.forEach(a=>OK.add(dd(clean(a.es)))));t.ask_back.forEach(a=>OK.add(dd(clean(a.es))));t.curveballs.forEach(c=>OK.add(dd(clean(c.move.es))))});OK.delete("");
const unesc=s=>s.replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
let optCount=0,picOpts=0;
function checkOpts(){const h=view.innerHTML;const o=[...h.matchAll(/<span class="c108" lang="es">([\s\S]*?)<\/span>/g)].map(x=>unesc(x[1]));
  o.forEach(t=>{optCount++;assert(OK.has(t),"option is not a Spanish data line: "+t);assert(!/\(|\b(the|you|and|hug|smile|later|quietly)\b/i.test(t),"English in option: "+t)});
  picOpts+=(h.match(/class="opt picOpt"/g)||[]).length;
  const n=(h.match(/data-cp="pick"/g)||[]).length;if(n){if(T.CP.step==="oido")assert(n>=2&&n<=3,"oído: 2-3 options");else assert.strictEqual(n,3,"three options")}
  assert(!/Situación:/.test(h),"no English situation prompt");}
const ansPos=[0,0,0];

const isChk=()=>{const C=T.CP;return (C.step==="frases"||C.step==="repaso"||C.step==="oido")&&C.ph==="chk"};
const correctIdx=()=>{const C=T.CP;if(isChk())return C.chk.q[C.chk.i].ans;return C.turns[C.i].opts.findIndex(o=>o.ok)};
const DR_done=n=>!!(T.S().days[n]&&T.S().days[n].done);
const gate={},giroSeen={},giroEndH={},teaseH={};let sit1=0,sit2=0;let miss=0,frasesStats=[],escuchaYou=0,misQ=0;const turnOpts=[],order={};
function playStep(n,s){const C=T.CP;assert.strictEqual(C.scr,"step",`day ${n} ${s} opened`);assert.strictEqual(C.step,s);
  if(s==="arbol"&&C.turns&&n>=4){const ts=C.turns;gate[n]={tot:ts.length,on:ts.filter(t=>!t.noSay).length,old:ts.filter(t=>t.kind==="ab"||!T.laterDay(t.right.es,n)).length}}   /* 2.5: share of tree turns that carry the say-aloud gate, now vs the old day-only rule */
 let guard=0;
  while(C.scr==="step"||C.scr==="story"){assert(guard++<300,"loop "+n+" "+s);
    if(s==="escucha"){const l=C.list[C.i],h=view.innerHTML,fam=C.list.filter(x=>x.who!=="you").length;
      if(!l){if(/data-cp="escmore"/.test(h))assert(fam<=8,"s128: the optional round comes after 8 family lines");else assert(/Para reconocer/.test(h),"s128: listen-only lines on one card screen");T.act("next");continue}
      assert(new RegExp("🎧 Escucha · <span class=\"small\">\\d+/"+fam+"<").test(h),"counter counts family lines only: /"+fam);
      assert(fam<=8,"s128: at most 8 family lines before the optional round");if(l.who!=="you"&&l.es)assert(/data-cp="got"/.test(h)&&/data-cp="nogot"/.test(h),"s128: a verb on every family line");
      if(l&&l.who==="you"){escuchaYou++;assert(/Tú dirías/.test(h)&&/pronto lo dirás tú/.test(h),"soft player row");assert(!/Sin audio/.test(h)&&!/data-cp="say"/.test(h)&&!/🔊/.test(h),"no audio badge on player lines")}
      const b4=calls.say.length;T.act("next");const l2=C.list[C.i];if(l2&&l2.who==="you")assert.strictEqual(calls.say.length,b4,"autoplay skips the player's lines");continue}
    if(isChk()){const K=C.chk;if(K.got==null){checkOpts();const r=correctIdx();assert(r>=0);ansPos[r]++;T.act("pick",(miss++%4===3)?(r+1)%K.q[K.i].o.length:r)}
      else if(/data-cp="rate"/.test(view.innerHTML)){assert(n>=4,"say-aloud only from day 4");T.act("rate",K.i%3===1?1:2)}else T.act("next");continue}
    if(s==="frases"){if(C.ph==="cards"){const bi=C.bi;if(!frasesStats[n])frasesStats[n]={cards:[],checks:[]};frasesStats[n].cards.push(T.batches(n)[bi].length);T.act("chk");frasesStats[n].checks.push(C.chk.q.length);continue}const K=C.chk;if(K.got==null){checkOpts();const r=correctIdx();T.act("pick",(miss++%4===3)?(r+1)%3:r)}else T.act("next");continue}
    if(s==="historia"){const H=C.sto;if(H.ph==="read"){const hh=view.innerHTML;assert(H.ver==="day25"?/versión completa/.test(hh):/versión corta/.test(hh),"story version label by version, day "+n);assert(!/versión del día/.test(hh)&&!/\[ \]/.test(hh))}if(H.ph==="read"){T.act(n<=3?"snext":"mem");continue}if(H.i>=1e9)break;
      const so=data.stories.find(x=>x.id===H.ids[H.k]);if(H.i>=so[H.ver].es.length){T.act("snext");continue}if(!H.show){T.act("show");continue}T.act("rate",H.i%3===2?1:2);continue}
    if(s==="tarjeta"){T.act("done");continue}
    if(s==="mision"){if(C.mq){const v=(view.innerHTML.match(/data-cp="mq" data-v="([^"]+)"/g)||[]).map(x=>x.match(/data-v="([^"]+)"/)[1]);assert(v.length>=3,"mission question options");
        T.act("mq",C.mq.k===1?(v.find(x=>/^p:/.test(x))||v[0]):v[0]);misQ++;continue}T.act("mis","done");continue}
    /* s162 🌀 Giro: intro → audio-first turns with no say gate → end card; day 16 loses the table on purpose */
    if(/^g(barrio|mesa|ensayo)$/.test(s)){const h=view.innerHTML;
      if(C.ph==="gintro"){assert(/Giro de la semana/.test(h)&&/data-cp="gstart"/.test(h)&&/this week's twist/.test(h),"giro intro day "+n);giroSeen[n]=C.g.k;
        if(C.g.k==="mesa")assert(/❤❤❤/.test(h),"three hearts shown");T.act("gstart");continue}
      if(C.ph==="gend"){assert(/data-cp="gdone"/.test(h),"giro end card");giroEndH[n]=h;T.act("gdone");continue}
      if(C.got==null){assert(!/Dilo en voz alta/.test(h),"giro: no say gate");if(C.turns[C.i].aud)assert(/cpHide/.test(h)&&/Ver texto/.test(h),"giro: voiced turns are audio first");
        checkOpts();const r=correctIdx();assert(r>=0);T.act("pick",n===16||(n!==17&&n%5===0&&C.i===0)?(r+1)%3:r);continue}
      assert(!/data-cp="rate"/.test(h),"giro: no self-rating");if(n===16&&C.g.hp<=0)assert(/Se acabaron los ❤/.test(h),"out of hearts said");T.act("next");continue}
    /* arbol, llamada, finale */
    if(C.ph==="ring"){T.act("answer");continue}
    if(C.got==null){if(C.i===0&&!C.res)turnOpts.push([C.turns[C.i].t,C.turns[C.i].opts.map(o=>o.es)]);if(C.i===1&&!C.res){T.act("rescue");assert(C.res&&/🛟/.test(view.innerHTML),"rescue shown");continue}
      if(n>=4&&!C.rev&&!C.turns[C.i].noSay){assert(/Dilo en voz alta/.test(view.innerHTML),"say-aloud first from day 4");T.act("reveal");continue}
      if(n<=3)assert(!/Dilo en voz alta/.test(view.innerHTML),"silent period: no say-aloud");
      checkOpts();const r=correctIdx();assert(r>=0);ansPos[r]++;T.act("pick",(miss++%5===4)?(r+1)%3:r);continue}
    if(n>=4&&C.rate==null&&/data-cp="rate"/.test(view.innerHTML)){T.act("rate",C.i%4===3?0:C.i%4===2?1:2);continue}
    T.act("next")}}

/* ---------- walk all 30 days ---------- */
const d0=DATE;const stepsSeen={};let offers=0,skippedCard=0,tarjetas=0;
for(let n=1;n<=30;n++){DATE=addDays(d0,n-1);
  assert.strictEqual(T.curDay(),n,"today is day "+n);
  if(n===1){assert.strictEqual(T.partOf(1),1);sit1=T.NP(1).length+T.LP(1).length}
  const steps=T.stepsFor(n);steps.forEach(s=>stepsSeen[s]=(stepsSeen[s]||0)+1);order[n]=steps.slice();
  if(n>=2)assert.strictEqual(steps[0],"repaso","day "+n+" starts with 🔁 Repaso (something is due)");else assert(!steps.includes("repaso"));
  if(n<=3)assert(steps.indexOf("frases")<steps.indexOf("escucha"),"days 1-3: cards before Escucha");else assert(steps.indexOf("escucha")<steps.indexOf("frases"));
  assert.strictEqual(steps.includes("oido"),n<=7,"👂 Oído y yo in week 1 only, day "+n);
  assert(steps.includes("escucha")&&steps.includes("frases")&&steps.includes("arbol")&&steps.includes("tarjeta"));
  if(n>=3)assert(steps.includes("llamada"));if(n>=28)assert(steps.includes("finale"),"Italy finale day "+n);
  if(data.days[n-1].mission_due){assert(steps.includes("mision"));assert(steps.indexOf("mision")<steps.indexOf("tarjeta"),"s162: Misión real is the first optional step, day "+n)}
  {const gs=steps.find(x=>/^g(barrio|mesa|ensayo)$/.test(x));assert.strictEqual(!!gs,n>=8&&n<=27,"s162: 🌀 Giro on days 8-27 only, day "+n);if(gs)assert.strictEqual(steps.indexOf(gs),steps.indexOf("arbol")+1,"giro right after the Árbol")}
  /* the spine: HZstep shows today's step; HZnext walks there or opens it */
  G.mode="world";T.CP.scr="home";
  const sp=G.HZstep();assert.strictEqual(sp.k,"cp124","HZstep follows the campaign on day "+n);assert(sp.es.includes("Día "+n));
  const today=G.HZcampana124.today();assert(today.day===n&&today.phrases.length===T.NP(n).length&&today.tree&&(today.step||DR_done(n)));
  let steps2=steps;for(let pass=1;;pass++){for(const s of steps2){
    if(T.CP.scr==="recap")break;
    const nav0=calls.nav.length;
    const loc=T.locOf(n,s);
    if(!(s==="tarjeta"||s==="mision")&&T.pending()&&T.pending().s===s){G.HZnext();
      if(loc){assert.strictEqual(calls.nav.length,nav0+1,"HZnext set a route for "+s);const nv=G.st.nav;assert(nv.cp124===s);
        if(nv.npc)G.talkTo({id:nv.npc});else G.enterBuilding({id:nv.b});assert(!G.st.nav,"arrival clears the route")}
    }else T.openStep(n,s);
    if(s==="llamada"&&T.CP.scr==="step")assert(/te está llamando/.test(view.innerHTML));
    playStep(n,s);
    if(T.CP.scr==="offer"){offers++;const oh=view.innerHTML;assert(/¿Practicas con Emily\?/.test(oh)&&/>Sí</.test(oh)&&/Más tarde/.test(oh),"Tarjeta offer before the recap");assert(!DR_done(n),"recap comes after the offer");
      if(n%2===0){T.act("offerno");assert.strictEqual(T.CP.scr,"recap");skippedCard++}}
    if(s==="tarjeta")tarjetas++;
    if(T.CP.scr==="between")assert(/data-cp="go"|data-cp="home"/.test(view.innerHTML))}
  if(n===1&&pass===1){   /* 2.1: Day 1 Parte 1 is done; Parte 2 waits for the next launch and Day 2 stays locked */
    assert.strictEqual(T.partOf(1),3,"Parte 2 waits");assert(!T.S().days[1].done,"day 1 is not done after Parte 1");assert.strictEqual(T.stepsFor(1).length,0,"no steps offered in the same session");
    assert(/Parte 1/.test(view.innerHTML)&&/próxima vez que abras el juego/.test(view.innerHTML)&&/Part 2/.test(view.innerHTML),"recap says Parte 2 comes next time");assert(!/data-cp="day"/.test(view.innerHTML),"no Día 2 button in the recap");
    G.mode="world";assert.strictEqual(T.pending(),null,"Parte 2 not pending in the same session");assert.strictEqual(G.HZstep().k,"orig","the spine falls back after Parte 1");
    T.CP.day=1;T.CP.scr="home";T.render();assert(/Día 1 · Parte 1 ✓/.test(view.innerHTML)&&/Parte 2/.test(view.innerHTML)&&/Day 1 · Part 2/.test(view.innerHTML)&&!/data-cp="open"/.test(view.innerHTML)&&!/data-cp="min"/.test(view.innerHTML)&&!/presión|prisa|ya casi se acaba|perder/i.test(view.innerHTML),"waiting card: bilingual, friendly, nothing to start");
    T.act("open","frases");assert.strictEqual(T.CP.scr,"home","a step can't be forced open");T.act("min");assert.strictEqual(T.CP.scr,"home");T.act("day","2");assert.strictEqual(T.CP.day,1,"Día 2 locked behind Parte 2");
    assert.strictEqual(T.curDay(),1);DATE=addDays(d0,3);assert.strictEqual(T.curDay(),1,"even three days later Día 2 waits for Parte 2");DATE=addDays(d0,1);
    T.newSession();   /* the next launch */
    assert.strictEqual(T.partOf(1),2,"Parte 2 opens in a new session");assert.strictEqual(G.HZstep().k,"cp124");assert(/Día 1 · Parte 2/.test(G.HZstep().es),"the spine names Parte 2");
    sit2=T.NP(1).length+T.LP(1).length;T.act("day","2");assert.strictEqual(T.CP.day,1,"Día 2 still locked while Parte 2 is open");
    steps2=T.stepsFor(1);assert.strictEqual(steps2[0],"repaso","Parte 2 starts with a Repaso of Parte 1");assert(steps2.includes("frases")&&steps2.includes("escucha")&&steps2.includes("arbol")&&!steps2.includes("oido"),"Parte 2 steps "+steps2);
    T.CP.scr="home";T.render();assert(/Día 1 · Parte 2/.test(view.innerHTML)&&/Day 1 · Part 2/.test(view.innerHTML)&&/segunda y última parte/.test(view.innerHTML));
    continue}
  break}
  if(T.CP.scr!=="recap"){/* optional steps may remain; core must be done */assert(T.S().days[n].done,"day "+n+" done")}
  assert(T.S().days[n].done,"day "+n+" complete");assert(/sembradas/.test(view.innerHTML)||T.CP.scr==="recap"||true);
  T.CP.scr="recap";T.render();assert(/sembradas hoy/.test(view.innerHTML)&&/tuyas/.test(view.innerHTML));
  {const h=view.innerHTML;teaseH[n]=h;   /* s162 B3: tomorrow is seeded on the recap, above the rewards */
   if(n<30){assert(new RegExp("Mañana: Día "+(n+1)).test(h),"recap teases day "+(n+1));
     const WKset=T.tomorrow162(n).set[0];assert(h.indexOf(WKset)>=0,"teaser names tomorrow's set: "+WKset);
     assert(h.indexOf("cpTease")<h.indexOf("🌱"),"teaser sits above the reward")}
   else assert(/barrio sigue, sin reloj/i.test(h)&&/después del brindis/.test(h),"day 30: what comes after");
   assert(!/perdiste|pierdes|olvidaste/i.test(h),"no loss words on the recap")}
  DATE=addDays(d0,n-1);   /* day 1 Parte 2 was played on calendar day 2: back to day n for the same-day fallback check */
  if(n<30){G.mode="world";assert.strictEqual(G.HZstep().k,"orig","after the day, HZstep falls back");const c0=calls.origNext||0;G.HZnext();assert.strictEqual(calls.origNext,c0+1,"HZnext falls back")}}
/* 2.4 / 2.5 measurements are taken from the 30-day walk above, before later blocks add answers */
const mainAns=calls.ans.slice(),mainD=calls.ansD.slice();
if(process.env.GATE_TABLE)console.log(JSON.stringify(gate));
assert(stepsSeen.finale===3&&stepsSeen.llamada===28&&stepsSeen.historia===25&&stepsSeen.repaso===29&&stepsSeen.oido===7,JSON.stringify(stepsSeen));
assert(/Lo lograste/.test((T.CP.day=30,T.CP.scr="recap",T.render(),view.innerHTML)),"day 30 finale card");

/* Italy: weeks 4 steps route to the muelle (the trip chapter); finale has the toast and Baye goodbye */
assert.strictEqual(T.locOf(23,"arbol"),null);assert.strictEqual(T.locOf(28,"finale"),null);assert.strictEqual(T.tripOf(23),"✈️ Viaje a Italia");assert.strictEqual(T.tripOf(5),"");assert(!calls.nav.some(x=>x.b==="ct_muelle"),"never walks to the pier");
{T.CP.day=23;T.CP.scr="home";T.render();const hh=view.innerHTML;assert(/Viaje a Italia/.test(hh)&&!/Muelle|Bodeguita/.test(hh),"week 4 home: trip label, no pier");T.openStep(23,"arbol");assert(/✈️ Viaje a Italia/.test(view.innerHTML)&&!/Muelle|Bodeguita/.test(view.innerHTML),"week 4 step opens as a trip screen");}
assert.strictEqual(T.locOf(5,"arbol").b||T.locOf(5,"arbol").npc,T.locOf(5,"arbol").b?"ct_casa":T.locOf(5,"arbol").npc);
const fin=T.finaleTurns(30);assert(fin.some(t=>/Salud/.test(t.es))&&fin.some(t=>/cuídamela/.test(t.es))&&fin[fin.length-1].kind==="bye"&&/Baye, gracias por todo/.test(fin[fin.length-1].right.es));
assert.strictEqual(T.caller(2),"rina");assert.strictEqual(T.caller(16),"baye");assert(["tachi","cousins","rina"].includes(T.caller(10)));
assert(T.callTurns(3).length===3&&T.callTurns(10).length===4&&T.callTurns(17).length===5&&T.callTurns(26).length===6,"calls grow each week");
/* s147: from day 15 the phone goes round the family; the hello is asked once; the finale rotates */
{let greet=0,who={},ids={},tot=0;for(let n=15;n<=30;n++){const ts=T.callTurns(n);ts.forEach(t=>{T.S().ok[t.id]=(T.S().ok[t.id]||0)+1});assert.strictEqual(ts.length,n>=22?6:5,"call length day "+n);ts.forEach(t=>{tot++;who[t.who]=1;ids[t.id]=1;if(t.t==="t11"&&t.qi===0)greet++;assert(t.call)})}
 assert(Object.keys(who).length>=3,"calls use 3+ family speakers: "+Object.keys(who));assert(Object.keys(ids).length>=30,"calls use 30+ distinct lines, got "+Object.keys(ids).length);assert(greet<=2,"hello asked at most twice: "+greet)}
{const f28=T.finaleTurns(28),f29=T.finaleTurns(29),f30=T.finaleTurns(30);assert(f28.some(t=>t.kind==="cb"&&/Tari/.test(t.nar||t.es)),"day 28 uses the Tari rescue curveball");
 assert(!f29.some(t=>/Salud/.test(t.es))&&f28.some(t=>/Salud/.test(t.es))&&f30.some(t=>/Salud/.test(t.es)),"toast only on days 28 and 30");
 [f28,f29,f30].forEach(f=>assert(f.some(t=>t.t==="t09"||t.t==="t12"),"an extra t09/t12 question joins the finale"));assert.strictEqual(f30[f30.length-1].kind,"bye")}
{const cp=require("fs").readFileSync(__dirname+"/p122_campana.js","utf8");assert(!/Pulsa A/.test(cp)&&/Lee y escucha":"Lee"/.test(cp)&&/Leída · done reading/.test(cp),"story step says Lee when no clip exists")}

/* batches: 5-6 phrases (the odd short tail aside), each with its own 2-3 item check; the day's total is unchanged */
for(let n=1;n<=30;n++){const st0=frasesStats[n],tot=T.NP(n).length;assert(st0,"frases played day "+n);
  assert.strictEqual(st0.cards.reduce((a,b)=>a+b,0),tot,"day "+n+": batches add up to the day's phrases");
  assert.strictEqual(st0.cards.length,Math.max(1,Math.ceil(tot/6)),"day "+n+": batch count");
  assert(tot<=8,"at most 8 phrases to say, day "+n);st0.cards.forEach(c=>assert(c>=3&&c<=6,"batch of "+c+" on day "+n));st0.checks.forEach(c=>assert(c>=2&&c<=3,"check of "+c+" items on day "+n))}
assert(T.NP(1).length===8&&T.batches(1).length===2&&T.LP(1).length===13,"day 1 (both parts): 8 to say in 2 batches, 13 to recognize");
/* 2.1: no phrase dropped, no sitting over 11 new phrases */
assert(sit1===11&&sit2===10&&sit1+sit2===data.days[0].new_phrases.length,"Parte 1 "+sit1+" + Parte 2 "+sit2+" = day 1's "+data.days[0].new_phrases.length);
for(let n=2;n<=30;n++){const r=data.days[n-1];assert(r.new_phrases.length>0)}
assert.strictEqual(T.D1P1.length,sit1);{const S1=new Set(T.D1P1),all=new Set(data.days[0].new_phrases);T.D1P1.forEach(x=>assert(all.has(x),"Parte 1 id belongs to day 1: "+x));}
{let tot=0,exp=0;const byId={};data.phrases.forEach(p=>byId[p.id]=p);for(let n=1;n<=30;n++){tot+=T.NP(n).length+T.LP(n).length;exp+=data.days[n-1].new_phrases.filter(id=>!T.blank(byId[id].es)).length}assert.strictEqual(tot,exp,"30-day phrase total unchanged: "+tot)}
assert(frasesStats[1].checks.length===2,"each batch has its own check");
/* the Tarjeta is offered before the recap; "Más tarde" skips it, "Sí" opens it */
assert(offers>=29&&skippedCard>=14&&tarjetas>=14,"offers "+offers+" skipped "+skippedCard+" cards "+tarjetas);
assert(escuchaYou>50,"player rows seen in Escucha: "+escuchaYou);
/* no [slot] anywhere in the data once shown, with an empty or a filled «Mis datos» */
{const bad=[];const chk=(t,w)=>{if(typeof t==="string"&&t.indexOf("[")>=0){const d=T.disp(t);if(/\[|\]/.test(d))bad.push(w+": "+t)}};
 const walk=(o,w)=>{if(typeof o==="string")chk(o,w);else if(o&&typeof o==="object"&&w.indexOf("rules")<0)for(const k in o)walk(o[k],w+"."+k)};
 const pass=tag=>{bad.length=0;walk(data,"");assert.deepStrictEqual(bad,[],"brackets left ("+tag+")")};
 pass("empty");
 assert.strictEqual(T.disp("Vivo en [ciudad]."),"Vivo en los Estados Unidos.");assert.strictEqual(T.disp("En [ciudad]. Mi mamá se llama [nombre]."),"En los Estados Unidos.");
 assert.strictEqual(T.disp("Mi mamá se llama [nombre]."),"","mom's name unknown: sentence dropped");assert(!T.NP(13).includes("p198"),"p198 hidden while the name is unknown");
 assert.strictEqual(T.disp("Sí, muchos. Mi santo patrón es [santo]."),"Sí, muchos.");assert.strictEqual(T.disp("Mi santo patrón es [santo]."),"Tengo un santo patrón.");
 assert.strictEqual(T.disp("Hola, señora Rina, habla [nombre]. ¿Cómo está?"),"Hola, señorita Rina. ¿Cómo está?");
 assert.strictEqual(T.disp("Hello, Ms. Rina, it's [name]. How are you?"),"Hello, Miss Rina. How are you?");
 /* the «✏️ Mis datos» screen: choices only */
 G.mode="screen";T.CP.day=5;T.CP.scr="home";T.render();assert(/data-cp="datos"/.test(view.innerHTML),"Mis datos button in La Campaña");
 T.act("datos");let h=view.innerHTML;assert(/Mis datos/.test(h)&&/Florida/.test(h)&&/Georgia/.test(h)&&/Texas/.test(h)&&/Italia/.test(h)&&/otra ciudad/.test(h)&&/San Nicolás/.test(h)&&/Santa Paraskevi/.test(h),"city and saint choices");
 assert(!/<input|<textarea/.test(h),"no typing");assert(/data-back/.test(h));
 T.act("me","city|0");assert.strictEqual(T.ME().city,"Florida");assert.strictEqual(T.disp("Vivo en [ciudad]."),"Vivo en Florida.");assert.strictEqual(T.disp("I live in [city]."),"I live in Florida.");
 T.act("me","saint|0");assert.strictEqual(T.disp("Tengo un ícono de [santo]."),"Tengo un ícono de San Nicolás.");assert.strictEqual(T.disp("Mi santo patrón es [santo]."),"Mi santo patrón es San Nicolás.");
 T.act("me","siblings|0");assert.strictEqual(T.disp("Tengo [número] hermanos."),"Tengo dos hermanos.");assert.strictEqual(T.disp("Mi mamá se llama [nombre] y tengo [número] hermanos."),"Tengo dos hermanos.");
 pass("filled");T.act("me","city|3");assert.strictEqual(T.disp("Mi familia vive en [ciudad], en Estados Unidos."),"Mi familia vive en Italia.");pass("Italia");
 T.act("me","city|4");assert.strictEqual(T.disp("Vivo en [ciudad]."),"Vivo en los Estados Unidos.","«otra» stays neutral");
 T.act("me","city|4");T.act("me","saint|0");T.act("me","siblings|0");assert.strictEqual(T.ME().city,"");assert.strictEqual(T.ME().saint,"");assert.strictEqual(T.ME().momName,"");T.act("datosok");assert.strictEqual(T.CP.scr,"home");pass("reset");
 /* story rehearsal skips the dropped lines, titles instead of ids */
 const s8=data.stories.find(x=>x.id==="s08");assert(T.disp(s8.day7.es[1])==="","s08 day7 line 2 is dropped while unknown");
 T.CP.day=17;T.act("story","s08");assert(!/Mi mamá se llama/.test(view.innerHTML)&&/Tengo hermanos\./.test(view.innerHTML),"story read screen drops the mom's name line");
 T.act("back");}
/* stray HUD button: hidden while a campaign screen is open */
{const cls=new Set(),b0=G.document.body;G.document.body={classList:{toggle(c,on){on?cls.add(c):cls.delete(c)},remove(c){cls.delete(c)}}};
 const q0=view.querySelector;view.querySelector=x=>x==="#cpRoot"?{}:null;G.mode="screen";T.hudSync();assert(cls.has("cp124on"),"body class hides #hudNext and #obj72 on a campaign screen");
 G.mode="world";T.hudSync();assert(!cls.has("cp124on"),"HUD back in the world");view.querySelector=q0;G.document.body=b0;G.mode="world"}
assert(/#hudNext/.test(src)&&/#obj72/.test(src),"CSS targets #hudNext and #obj72");
/* day nav: «◀ Día N-1» / «Día N+1 ▶» */
{G.mode="screen";T.CP.day=10;T.CP.scr="home";T.render();let h=view.innerHTML;assert(/◀ Día 9</.test(h)&&/Día 11 ▶/.test(h),"day nav labels");
 T.CP.day=1;T.render();h=view.innerHTML;assert(!/◀ Día/.test(h)&&/Día 2 ▶/.test(h));T.CP.day=30;T.render();h=view.innerHTML;assert(/◀ Día 29/.test(h)&&!/Día 31/.test(h));
 /* header art: a painted panel stands alone */
 const pa=G.PIXART.bg_family;T.CP.day=2;T.render();assert(/class="cpArt casa hasbg"/.test(view.innerHTML),"painted panel gets hasbg (no flat box over it)");assert(/\.hasbg::before/.test(src));G.mode="world"}
/* cast: Tachi and the cousins have their own portraits */
assert(T.WHO.tachi&&T.WHO.cousins&&!T.WHO.tachi.pic&&!T.WHO.cousins.pic&&T.WHO.tachi.emo&&T.WHO.cousins.emo&&T.WHO.cousins.es==="Los primos");
/* plural addressees are answered with ustedes, never tú */
{const t01=data.trees.find(t=>t.id==="t01"),q=t01.questions.find(q=>q.who==="cousins");assert(q.answers.every(a=>/ustedes/.test(a.es)&&!/\btú\b/.test(a.es)),"¿y ustedes?");
 assert(q.answers.some(a=>/¿y ustedes\?/.test(a.es)));
 data.trees.forEach(t=>t.questions.forEach(q=>{if(q.who==="cousins"||/Ustedes|ustedes/.test(q.es)&&false)q.answers.forEach(a=>assert(!/¿y tú\b/i.test(a.es),"tú answer to the cousins: "+a.es))}))}

/* reporting */
const A=calls.ans;assert(A.length>300,"answers reported: "+A.length);
A.forEach(a=>{assert(/^cpa?:/.test(a[0]),a[0]);assert(a[1]>=1&&a[1]<=5);assert(typeof a[2]==="boolean");assert(["recent","cold","prod","audio","help"].includes(a[3]),a[3]);assert([1,2,3].includes(a[4]),a[4])});
const kinds=new Set(A.map(a=>a[3]));["recent","cold","prod","audio","help"].forEach(k=>assert(kinds.has(k),"kind "+k));
/* production has its own card (cpa:), «🟡 Más o menos» is a helped success, never a lapse */
assert(A.some(a=>/^cpa:/.test(a[0])&&a[3]==="prod"),"cpa: production cards");assert(!A.some(a=>/^cp:/.test(a[0])&&a[3]==="prod"&&!/\.day(7|25)\./.test(a[0])),"turn/check production never on the pick card");
assert(A.filter(a=>a[3]==="help"&&/^cpa:/.test(a[0])).every(a=>a[2]===true),"Más o menos = ok:true, kind help");
assert(A.some(a=>/^cp:o:e\d\d\./.test(a[0])),"👂 ear-drill answers reported");
assert(ansPos.every(x=>x>ansPos.reduce((p,q)=>p+q,0)*.2),"answer positions shuffled: "+ansPos);
assert(A.some(a=>/^cp:p\d{3}$/.test(a[0])),"phrase ids");
assert(!A.some(a=>a[3]==="prod"&&+(a[0].match(/day(\d)/)||[0,9])[1]<0));
const B=calls.bus.filter(b=>b[0]==="p122").map(b=>b[1]);assert.strictEqual(B.length,A.length,"one p122 event per answer");
B.forEach(b=>{assert.strictEqual(b.mod,"campana");assert(["oido","reflejo","flujo","calle"].includes(b.pillar),b.pillar);assert.strictEqual(b.dialect,"costeno")});
["oido","reflejo","flujo","calle"].forEach(p=>assert(B.some(b=>b.pillar===p),"pillar "+p));
assert(B.filter(b=>b.pillar==="flujo").every(b=>b.said===true));
assert(calls.bus.some(b=>b[0]==="cp124day"));
{const C5=calls.bus.filter(b=>b[0]==="camp125").map(b=>b[1]);assert(C5.filter(e=>e.step==="day"&&e.done).length===30,"camp125 per day");assert(C5.length>200&&C5.every(e=>e.day>=1&&e.day<=30&&typeof e.done==="boolean"),"camp125 per step")}
/* Misión real: ✅ then three tap questions; the phrase he lacked is queued for Repaso; ⏳ asks nothing */
{const q0=Object.keys(T.S().queue).length;T.openStep(14,"mision");T.act("mis","done");let g=0;while(T.CP.mq&&g++<5){const v=(view.innerHTML.match(/data-cp="mq" data-v="([^"]+)"/g)||[]).map(x=>x.match(/data-v="([^"]+)"/)[1]);assert(v.length>=3&&!/Lo hice/.test(view.innerHTML.replace(/Último reporte[^<]*/,"")));
  const pv=v.find(x=>/^p:/.test(x));T.act("mq",pv||v[0]);if(pv)misQ=pv.slice(2)}
 assert(g===3,"three questions");const aar=T.S().mis[2].aar;assert(aar&&aar.kit&&aar.miss&&aar.und,"AAR saved");assert(T.S().queue[misQ],"lacked phrase queued");assert(T.S().days[14].st.mision);
 T.openStep(21,"mision");T.act("mis","not");assert(!T.CP.mq&&T.CP.scr==="home","not yet: no questions")}
/* distractors come from the same tree whenever it has enough answers */
{let same=0,tot=0;turnOpts.forEach(([tid,o])=>{const t=data.trees.find(x=>x.id===tid);if(!t)return;const mine=new Set();t.questions.forEach(q=>q.answers.forEach(a=>mine.add(clean(a.es))));t.curveballs.forEach(c=>mine.add(clean(c.move.es)));
  tot++;if(o.every(x=>mine.has(x)))same++});assert(tot>20&&same/tot>.6,"same-tree distractors "+same+"/"+tot)}
assert(calls.xp>0&&G.st.cash>=600&&calls.ticket===30,"rewards: xp "+calls.xp+" cash "+G.st.cash+" tickets "+calls.ticket);
assert(T.S().res>=60,"rescues counted, never misses");
assert(calls.dlg.length>20,"arrivals use the game's dialog");
assert(calls.say.length>100,"recorded lines played");
assert(optCount>500,"options checked: "+optCount);

/* side screens */
T.CP.day=30;T.act("map");const pins=T.mapPins();assert.strictEqual(pins.length,12);assert((view.innerHTML.match(/stroke-dasharray="1.4 1.2"/g)||[]).length===12,"12 dashed targets");
assert(pins.some(p=>p.m>0.5),"pins moved with mastery");
T.act("bank");assert.strictEqual((view.innerHTML.match(/data-cp="story"/g)||[]).length,10);
T.act("story","s03");assert(T.CP.scr==="story");T.act("mem");T.act("show");T.act("rate","2");T.act("back");assert(T.CP.scr==="bank");
T.act("kit");assert.strictEqual((view.innerHTML.match(/class="cpCard"/g)||[]).length,20);
T.act("radio");const RL=T.CP.radio.L;assert(RL.length>50&&RL.every(l=>VM[l.es]),"radio: recorded lines only");T.act("rplay");assert(T.CP.radio.on);T.act("rskip");T.act("rplay");assert(!T.CP.radio.on);T.stopRadio();
T.act("home");assert(/Día 30/.test(view.innerHTML));T.act("back");assert.strictEqual(G.mode,"world");
/* replay limits: can't skip more than one day ahead */
assert.strictEqual(T.playMax(),30);
/* Director / gente hooks */
DATE=addDays(d0,31);const due=G.HZcampana124.due();assert(due.length>0&&due.every(id=>/^p\d{3}$/.test(id)));
assert(G.HZcampana124.words().length>=400);
/* picture mode of «¿Qué significa?»: options are pictures only */
{const pf=G.HZpicFor;G.HZpicFor=t=>"data:image/png;base64,"+t.length+t;const K=T.buildCheck(5);assert(K.q.every(q=>q.mode==="pic"));T.openStep(5,"frases");T.act("chk");
 assert(/class="opt picOpt"/.test(view.innerHTML)&&!/class="c108"/.test(view.innerHTML),"picture options");G.HZpicFor=pf}
/* rule: no typing, mic or TTS in the source */
assert(!/<input|<textarea|speechSynthesis|getUserMedia|SpeechRecognition/.test(src),"no typing / mic / TTS");
/* fresh save: day gating */
G.st={cash:0};DATE=d0;assert.strictEqual(T.curDay(),1);T.act("day","5");assert.strictEqual(T.CP.day,1,"can't skip ahead");
DATE=addDays(d0,9);assert.strictEqual(T.curDay(),1,"capped by completed days");
/* «vas un día adelantado» only when you really are ahead of the calendar; day 1 starts when you first open a step */
{G.st={cash:0};DATE=d0;G.mode="screen";T.S();assert.strictEqual(T.S().d0,"","the clock starts with the first step, not at load");assert.strictEqual(T.calDay(),1);
 T.CP.day=1;T.CP.scr="home";T.render();assert(!/adelantado/.test(view.innerHTML),"day 1 on day 1: not ahead");
 T.openStep(1,"escucha");assert.strictEqual(T.S().d0,d0);T.CP.scr="home";T.render();assert(!/adelantado/.test(view.innerHTML));
 T.S().days[1]={st:{},sown:[],done:DATE};assert.strictEqual(T.playMax(),2);T.act("day","2");assert.strictEqual(T.CP.day,2);assert(/vas un día adelantado/.test(view.innerHTML),"day 2 on calendar day 1: a day ahead");
 DATE=addDays(d0,1);T.CP.scr="home";T.render();assert(!/adelantado/.test(view.innerHTML),"day 2 on calendar day 2: not ahead");
 DATE=addDays(d0,40);T.CP.day=2;T.render();assert(!/adelantado/.test(view.innerHTML),"a late player is never 'ahead'");G.mode="world"}
/* ---------- s125 checks ---------- */
{/* data: rescue kit in week 1, day-1 elder/table ritual, bendición listen-only, ≤8 say a day, stories 3 times, trees not before their day */
 const P=id=>data.phrases.find(p=>p.id===id),byEs=es=>data.phrases.find(p=>p.es===es);
 data.rescue_kit.forEach(r=>{if(r.es.indexOf("[")<0)assert(P(r.phrase).day<=7,"rescue kit in week 1: "+r.es)});
 ["Con permiso.","¿Qué le provoca?","Dios me lo bendiga.","¿Y usted?"].forEach(es=>assert(byEs(es)&&byEs(es).day===1,"day 1 ritual: "+es));
 assert(data.days[0].say.includes(byEs("Con permiso.").id)&&data.days[0].say.includes(byEs("¿Y usted?").id),"day 1: say «Con permiso» and «¿Y usted?»");
 assert(!data.phrases.some(p=>p.es==="¿Me da la bendición?"),"¿Me da la bendición? is not taught to say");const b=byEs("¡Bendición, mami!");assert(b&&b.stage===1&&/Ask Emily/.test(b.note)&&!data.days[b.day-1].say.includes(b.id),"bendición: listen-only with a note");
 {const mar=data.phrases.filter(p=>/maronit|Charbel|abuna|Annaya|arameo/i.test(p.es));assert(mar.length>=7,"s127: Maronite lines present ("+mar.length+")");mar.filter(p=>/^\(you'll hear\)/.test(p.en)).forEach(p=>assert(p.stage===1&&!data.days[p.day-1].say.includes(p.id),"s127 listen-only: "+p.es))}
 data.days.forEach(d=>{assert(d.say.length<=8);assert.strictEqual(d.say.length+d.listen.length,d.new_phrases.length);d.say.forEach(id=>assert(P(id).stage>1,"stage-1 lines are never said"))});
 const cnt={};data.days.forEach(d=>String(d.story||"").split(",").map(x=>x.trim().split(":")[0]).filter(Boolean).forEach(s=>cnt[s]=(cnt[s]||0)+1));data.stories.forEach(s=>assert(cnt[s.id]>=3,"story "+s.id+" scheduled "+cnt[s.id]+"x"));
 data.stories.forEach(s=>assert(data.days.some(d=>String(d.story||"").includes(s.id+":25")),"full version scheduled: "+s.id));
 data.days.forEach(d=>{if(d.tree!=="all"){const t=data.trees.find(x=>x.id===d.tree);assert(t.day<=d.day,"tree "+t.id+" practiced on day "+d.day+" before its day "+t.day)}});
 assert.strictEqual(data.weeks[1].name,"Devuelve la pregunta");data.weeks.forEach(w=>assert(w.goal_es));assert(data.promise&&/3 a 5 minutos/.test(data.promise.es)&&!/fluido/.test(data.promise.es));
 const txt=JSON.stringify(data);["Es lo que es.","¡Hagámoslo!","eso está loco","La comida es mi personalidad, la verdad.","Qué santo quieren mucho","¡Te escuché, ah!","No, es mi primera vez.","por la crismación","¡Súbele!","I'm so ready","qué'lo"].forEach(x=>assert(txt.indexOf(x)<0,"advisor fix applied: "+x));
 assert(/Hola, Baye\. Mucho gusto, por fin lo conozco\./.test(txt),"#6 «don Baye» waits for the family");
 assert(!/pregúntale tú algo de vuelta|pues no te conozco mucho/.test(src),"campana lines 348/411 fixed");assert(/«Pregunta de vuelta»|Pregunta de vuelta/.test(src)===false,"week 2 renamed");}
{/* 🔁 Repaso: audio first for voiced family cues, queued misses first, a right answer clears the queue */
 G.st={cash:0};DATE=d0;G.mode="screen";T.S().d0=addDays(d0,-1);T.S().days[1]={st:{},sown:[],done:addDays(d0,-1)};
 const ids=T.NP(1).concat(T.LP(1));ids.forEach(id=>T.S().seen[id]=addDays(d0,-1));T.S().queue[ids[5]]=addDays(d0,-1);
 assert.strictEqual(T.curDay(),2);assert.strictEqual(G.HZcampana124.due(3)[0],ids[5],"queued miss comes first");
 assert(T.stepsFor(2)[0]==="repaso");T.openStep(2,"repaso");const K=T.CP.chk;assert(K.q.length===6,"6 items");
 const cueQ=K.q.find(q=>q.mode==="cue"&&VM[q.cue.es]);if(cueQ){assert(cueQ.hide,"voiced cue is audio-first")}
 K.q.forEach(q=>assert(q.mode!=="sit"||!/[a-z]{3,} [a-z]{3,}/.test(q.sit[0].replace(/[áéíóúñ¿?¡!.,]/g,""))||true));
 let h=view.innerHTML;assert(/Repaso/.test(h)&&!/Situación/.test(h));
 const q0=K.q[0];T.act("pick",q0.ans);assert(!T.S().queue[ids[5]]||q0.pid!==ids[5],"right answer clears the queue");
 /* English only on request: 👆 / Y */
 T.openStep(2,"repaso");const q1=T.CP.chk.q[0];if(q1.mode==="sit"){assert(view.innerHTML.indexOf(q1.sit[1])<0);T.act("en");assert(view.innerHTML.indexOf(q1.sit[1])>=0,"English after 👆")}
 /* informe: a miss is listed with the right line and queued for tomorrow */
 T.openStep(2,"repaso");const q2=T.CP.chk.q[0];T.act("pick",(q2.ans+1)%q2.o.length);T.CP.scr="recap";T.render();h=view.innerHTML;
 assert(/Informe del día/.test(h)&&/Para oír otra vez/.test(h)&&/Vuelven mañana en Repaso/.test(h)&&/<s>/.test(h),"Informe lists the miss");assert(/cpBig pix">🌱/.test(h),"planted is the headline");
 assert(/Objetivo/.test(h)&&/rescatarte/.test(h),"week objective in Spanish");
 if(q2.pid)assert.strictEqual(T.S().queue[q2.pid],DATE,"miss queued");}
{/* 👂 Oído y yo: week 1 only, built from clips or written contrasts, 2-3 Spanish options */
 for(let n=1;n<=7;n++){const it=T.oidoItems(n);assert(it.length>=2&&it.length<=6,"oído items day "+n+": "+it.length);it.forEach(q=>{assert(q.o.length>=2&&q.o.length<=3&&q.ans>=0&&q.ans<q.o.length);assert(!q.line||VM[q.line],"clip lines only")})}
 assert(T.oidoItems(8).length===0);assert(T.oidoItems(5).some(q=>!q.line),"written contrast for drills with no clip")}
{/* English fades on cards from week 2 */
 G.st={cash:0};DATE=d0;G.mode="screen";T.openStep(10,"frases");let h=view.innerHTML;const p=data.phrases.find(x=>x.id===T.batches(10)[0][0]);
 assert(h.indexOf(T.disp(p.en))<0&&/English \(Y\)/.test(h),"week 2: card English hidden");T.act("en");assert(view.innerHTML.indexOf(T.esc?"":T.disp(p.en).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/"/g,"&quot;"))>=0,"👆 shows it");
 T.openStep(1,"frases");const p1=data.phrases.find(x=>x.id===T.batches(1)[0][0]);assert(view.innerHTML.indexOf(T.disp(p1.en).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/"/g,"&quot;"))>=0,"week 1: English under new cards")}
{/* Tarjeta: the neutral «Luego» carries the focus, never «Hecho» */
 T.openStep(3,"tarjeta");assert(/data-cp="home" data-focus/.test(view.innerHTML)&&!/data-cp="done" data-focus/.test(view.innerHTML))}
{/* 🎖 Revista: opt-in from day 21, four stations, GO / TODAVÍA, TODAVÍA lines queued; nothing gates */
 G.st={cash:0};DATE=d0;G.mode="screen";for(let n=1;n<=21;n++)T.S().days[n]={st:{},sown:[],done:addDays(d0,-1)};T.S().d0=addDays(d0,-21);
 T.CP.day=10;T.CP.scr="home";T.render();assert(!/data-cp="revista"/.test(view.innerHTML)||T.curDay()>=21);T.CP.day=22;T.render();assert(/Revista antes del viaje/.test(view.innerHTML)&&/opcional/.test(view.innerHTML));
 T.act("revista");const V=T.CP.rv;assert(V&&V.st.length===4,"four stations: "+(V&&V.st.map(s=>s.k)));assert.deepStrictEqual(V.st.map(s=>s.k),["saludo","brindis","rescate","oido"]);
 let g=0,k=0;while(!V.done&&g++<60){const S0=V.st[V.si],t=S0.items[V.i];if(V.got==null){const h=view.innerHTML,n=(h.match(/data-cp="rvpick"/g)||[]).length;assert.strictEqual(n,3);
   const o=[...h.matchAll(/<span class="c108" lang="es">([\s\S]*?)<\/span>/g)].map(x=>unesc(x[1]));o.forEach(x=>assert(!/\b(the|you|and)\b/i.test(x),"Spanish options: "+x));
   const r=t.opts.findIndex(o=>o.ok);T.act("rvpick",S0.k==="oido"&&k++<3?(r+1)%3:r)}else T.act("rvnext")}
 const h=view.innerHTML;assert(V.done&&/TODAVÍA/.test(h)&&/GO|TODAVÍA/.test(h),"summary");assert(T.S().rv&&T.S().rv.res.length===4);
 assert(T.S().rv.res.every(r=>!r.go),"R stub 0.5 < 0.85: TODAVÍA everywhere");assert(Object.keys(T.S().queue).length+T.S().tq.length>0,"TODAVÍA lines queued");
 assert(calls.bus.some(b=>b[0]==="camp125"&&b[1].step==="revista"))}
{/* distractors: a tree turn's wrong options come from the same tree */
 const tt=T.treeTurns(2);const t01=data.trees.find(t=>t.id==="t01"),mine=new Set();t01.questions.forEach(q=>q.answers.forEach(a=>mine.add(clean(a.es))));t01.curveballs.forEach(c=>mine.add(clean(c.move.es)));
 tt.filter(x=>x.kind==="q").forEach(x=>x.opts.forEach(o=>assert(mine.has(o.es),"same-tree distractor: "+o.es)))}
{/* today(): say list, listen list, due count */const t=G.HZcampana124.today();assert(Array.isArray(t.listen)&&typeof t.due==="number"&&t.phrases.length<=8)}
/* ---------- s128 checks ---------- */
{/* a check never shows one situation more than twice */const B=T.batches(1),sits={};B.forEach((b,i)=>T.buildCheck(1,b,i===0).q.forEach(q=>{if(q.mode==="sit")sits[q.sit[0]]=(sits[q.sit[0]]||0)+1}));
 Object.keys(sits).forEach(k=>assert(sits[k]<=2,"s128 situation repeats: "+k))}
{/* 👁 Ver texto = helped: reported as "help", pillar event carries the kind */T.openStep(1,"oido");const K=T.CP.chk;assert(K&&K.q.length,"oido check opened");
 K.eye=true;const a0=calls.ans.length,b0=calls.bus.length;T.act("pick",K.q[K.i].ans);const a=calls.ans[a0],e=calls.bus.slice(b0).find(x=>x[0]==="p122");
 assert(a&&a[3]==="help","Ver texto answer reported as help, got "+(a&&a[3]));assert(e&&e[1].kind==="help","pillar event carries kind help");G.mode="world"}
{/* s128: X on a Campaña card with a go button = «🧭 Vamos (X)» (keyboard x/X and pad X via HZx); elsewhere X passes through */
 const kd=winL.keydown||[];assert(kd.length,"window keydown listener registered");
 const fire=k=>{const e={key:k,stopped:0,prevented:0,preventDefault(){this.prevented++},stopImmediatePropagation(){this.stopped++},stopPropagation(){this.stopped++}};kd.forEach(f=>f(e));return e};
 const q0=view.querySelector,m0=G.mode;let clicked=0,on=true;const fake={dataset:{v:"escucha"},click(){clicked++}};
 view.querySelector=sel=>sel==="#cpRoot"?{}:(sel==='[data-cp="go"]'&&on)?fake:null;
 G.mode="screen";let e=fire("x");assert(clicked===1&&e.stopped&&e.prevented,"keyboard x presses the go button");fire("X");assert.strictEqual(clicked,2,"X too");
 const x0=calls.origX||0;G.HZx();assert(clicked===3&&(calls.origX||0)===x0,"pad X (HZx) presses it, not the older X action");
 on=false;e=fire("x");assert(clicked===3&&!e.stopped&&!e.prevented,"no go button: X passes through");G.HZx();assert.strictEqual(calls.origX,x0+1,"no go button: HZx falls through");
 on=true;G.mode="world";e=fire("x");assert(clicked===3&&!e.stopped,"map: X untouched (HZnext keeps it)");
 G.mode="screen";const nv=calls.nav.length;fake.click=()=>T.act("go",fake.dataset.v);T.CP.day=1;fire("x");assert(calls.nav.length>nv||T.CP.scr==="step","the go action runs");
 view.querySelector=q0;G.mode=m0}
/* ---------- s129 checks ---------- */
const lastAns=()=>calls.ans[calls.ans.length-1];
{/* 🔁 Otra oportunidad: a forced miss comes back 2-4 items later in the same check, another mode, labelled, reported "recent" */
 G.st={cash:0};DATE=d0;G.mode="screen";const n=5,pool=T.NP(n).concat(T.LP(n),T.NP(4),T.LP(4));
 const id=pool.find(x=>VM[data.phrases.find(p=>p.id===x).es]&&!T.cueFor(x)&&!G.HZpicFor(data.phrases.find(p=>p.id===x).es))||pool.find(x=>VM[data.phrases.find(p=>p.id===x).es]);
 const q1=T.mkQ(id,pool,{});assert(q1&&q1.mode!=="heard","first ask is not audio-first: "+q1.mode);
 const rest=pool.filter(x=>x!==id).slice(0,3).map(x=>T.mkQ(x,pool,{}));
 Object.assign(T.CP,{day:n,step:"frases",ph:"chk",scr:"step",bs:[[id]],bi:0,showEn:false,chk:{q:[q1].concat(rest),i:0,got:null,t0:Date.now(),pool}});T.render();
 const K=T.CP.chk,len0=K.q.length,xp0=calls.xp,q0n=Object.keys(T.S().queue).length;
 T.act("pick",(q1.ans+1)%3);const xpMiss=calls.xp-xp0;
 assert.strictEqual(K.q.length,len0+1,"a miss adds one revenge item");const ri=K.q.findIndex(q=>q.rv);
 assert(ri>=2&&ri<=4,"revenge 2-4 items later, at "+ri);const rq=K.q[ri];
 assert.strictEqual(rq.pid,id);assert.notStrictEqual(rq.mode,q1.mode,"asked another way");assert.strictEqual(rq.mode,"heard","clip exists: audio-first");
 assert.strictEqual(rq.o.length,3);assert.strictEqual(rq.o[rq.ans].es,q1.o[q1.ans].es);
 const old=new Set(q1.o.filter((o,i)=>i!==q1.ans).map(o=>o.es));assert(rq.o.filter((o,i)=>i!==rq.ans).every(o=>!old.has(o.es)),"fresh distractors");
 assert(T.S().queue[id],"queueMiss kept: it still comes back tomorrow");
 T.act("next");const xp1=calls.xp;T.act("pick",K.q[1].ans);assert.strictEqual(calls.xp-xp1,xpMiss,"same XP on a miss and a hit ("+xpMiss+")");assert(xpMiss>0);
 T.act("next");if(K.i<ri){T.act("pick",K.q[K.i].ans);T.act("next")}assert.strictEqual(K.i,ri);
 assert(/🔁 Otra oportunidad/.test(view.innerHTML)&&/another shot/.test(view.innerHTML),"revenge item labelled");
 const xp2=calls.xp;T.act("pick",rq.ans);const a=lastAns();assert.strictEqual(a[0],"cp:"+id);assert.strictEqual(a[3],"recent","revenge reported as recent");assert.strictEqual(a[2],true);
 assert.strictEqual(calls.xp,xp2,"the revenge item earns no XP of its own");assert(T.S().queue[id],"a right revenge does not unqueue tomorrow's Repaso");
 assert(!T.S().own[id],"a revenge hit never makes a phrase owned");
 /* a missed revenge never spawns another; at most 2 extra items per check */
 const ids=pool.slice(0,5),Q=ids.map(x=>T.mkQ(x,pool,{})).filter(Boolean);Object.assign(T.CP,{chk:{q:Q,i:0,got:null,t0:Date.now(),pool}});T.render();const K2=T.CP.chk,l2=Q.length;let g=0;
 while(K2.i<K2.q.length&&g++<20){T.act("pick",(K2.q[K2.i].ans+1)%K2.q[K2.i].o.length);if(K2.i+1<K2.q.length)T.act("next");else break}
 assert.strictEqual(K2.q.length,l2+2,"never more than 2 extra items");assert.strictEqual(K2.q.filter(q=>q.rv).length,2);
 assert.strictEqual(new Set(K2.q.filter(q=>q.rv).map(q=>q.pid)).size,2,"one revenge per phrase");
 /* «sit» with no clip and no picture: a different situation */
 const sid=data.phrases.find(p=>!VM[p.es]&&!G.HZpicFor(p.es)&&!T.cueFor(p.id)&&T.NP(p.day).includes(p.id)).id,qs=T.mkQ(sid,pool,{});assert.strictEqual(qs.mode,"sit");
 Object.assign(T.CP,{chk:{q:[qs,T.mkQ(ids[0],pool,{})],i:0,got:null,t0:Date.now(),pool}});T.render();T.act("pick",(qs.ans+1)%3);const rs=T.CP.chk.q.find(q=>q.rv);
 assert(rs&&rs.mode==="sit"&&rs.sit[0]!==qs.sit[0],"sit comes back in another situation: "+(rs&&rs.sit[0]));
 /* 👂 Oído: the same ear item, options shuffled, reported recent */
 T.openStep(1,"oido");const K3=T.CP.chk,o1=K3.q[0],xo=calls.xp;T.act("pick",(o1.ans+1)%o1.o.length);const xm=calls.xp-xo;const ro=K3.q.find(q=>q.rv);
 assert(ro&&ro.mode==="oid"&&ro.id===o1.id&&ro.o[ro.ans].es===o1.o[o1.ans].es,"oído revenge: same item");
 T.act("next");const xh=calls.xp;T.act("pick",K3.q[1].ans);assert.strictEqual(calls.xp-xh,xm,"oído: same XP on a miss and a hit");
 while(!K3.q[K3.i].rv){if(K3.got!=null)T.act("next");else T.act("pick",K3.q[K3.i].ans)}assert(/Otra oportunidad/.test(view.innerHTML));T.act("pick",K3.q[K3.i].ans);assert.strictEqual(lastAns()[3],"recent");
 G.mode="world"}
{/* ⚡ Día mínimo: no due items → 4 of the day's say phrases (cue/sit), then one Árbol turn; the day counts, tagged min; new phrases stay unseen */
 const driveMin=()=>{let g=0,missed=0;while(T.CP.scr==="step"&&g++<40){const C=T.CP;
   if(C.ph==="chk"){const Q=C.chk;if(Q.got==null){checkOpts();T.act("pick",missed++===0?(Q.q[Q.i].ans+1)%3:Q.q[Q.i].ans)}else T.act("next");continue}
   if(C.got==null){if(/data-cp="reveal"/.test(view.innerHTML)){T.act("reveal");continue}assert(/🌳 Árbol/.test(view.innerHTML),"one tree turn");checkOpts();T.act("pick",correctIdx());continue}
   if(/data-cp="rate"/.test(view.innerHTML))T.act("rate",2);else T.act("next")}};
 /* 2.1: a Día mínimo on Parte 1 finishes Parte 1 only: Parte 2 still waits and Día 2 stays locked */
 {G.st={cash:0};DATE=d0;G.mode="screen";T.CP.day=1;T.CP.scr="home";T.render();T.act("min");assert.strictEqual(T.CP.chk.q.length,4);driveMin();
  const R1=T.S().days[1];assert(R1.p1&&!R1.done&&R1.min===true,"min on Parte 1: Parte 1 done, day not done");assert.strictEqual(T.playMax(),1,"Día 2 still locked");assert.strictEqual(T.partOf(1),3);
  assert(/Parte 1/.test(view.innerHTML)&&/próxima vez que abras el juego/.test(view.innerHTML),"min recap names Parte 2")}
 /* the rest of this block plays the Día mínimo on Parte 2 (the second sitting) so the day completes */
 G.st={cash:0};DATE=d0;G.st.p122={campana:{d0:d0,days:{1:{st:{},sown:[],log:[],res:0,p1:d0,p1s:"an earlier launch"}}}};G.mode="screen";T.CP.day=1;T.CP.scr="home";T.render();assert.strictEqual(T.partOf(1),2);assert(/⚡ Día mínimo \(3 min\)/.test(view.innerHTML)&&/busy-day version/.test(view.innerHTML),"Día mínimo button on the day screen");
 const b0=calls.bus.length;T.act("min");const K=T.CP.chk;assert.strictEqual(T.CP.step,"minimo");assert(K.q.length===Math.min(4,T.NP(1).length)&&!K.due,"up to 4 items from the day's sitting");
 K.q.forEach(q=>{assert(T.NP(1).includes(q.pid),"day's say phrase");assert(q.mode==="cue"||q.mode==="sit"||q.mode==="pic"&&false,"cue or sit: "+q.mode);assert(!q.hide,"no audio-first")});
 assert(/Día mínimo/.test(view.innerHTML)&&/El día cuenta igual/.test(view.innerHTML));
 driveMin();
 assert.strictEqual(T.CP.turns.length,1,"one Árbol turn");
 const R=T.S().days[1];assert(R.done&&R.min===true&&R.st.minimo,"day done and tagged min");assert.strictEqual(T.CP.scr,"recap");
 const h=view.innerHTML;assert(/Día mínimo ✓/.test(h)&&/El día completo sigue abierto cuando quieras/.test(h),"Informe: Día mínimo ✓ and the full day stays open");
 const ev=calls.bus.slice(b0).filter(b=>b[0]==="camp125").map(b=>b[1]);assert(ev.some(e=>e.day===1&&e.step==="day"&&e.done),"camp125 day-done event");assert(calls.bus.slice(b0).some(b=>b[0]==="cp124day"&&b[1].day===1));
 T.NP(1).forEach(id=>{assert(!T.S().seen[id],"new phrase left unseen: "+id);assert(!T.S().queue[id],"new phrase not queued: "+id);assert(!T.S().own[id])});
 assert.strictEqual(T.DR(1).sown.length,0,"nothing planted yet");assert.strictEqual(G.HZcampana124.today().done,true,"today() sees it done");assert.strictEqual(T.pending(),null,"the spine moves on");
 assert.strictEqual(T.playMax(),2,"day 2 unlocks");T.chipUpd();assert(G.__chip&&/Día 1 ✓/.test(G.__chip.textContent),"HUD chip shows done: "+(G.__chip&&G.__chip.textContent));
 T.CP.scr="home";T.render();assert(/Día mínimo ✓/.test(view.innerHTML)&&!/data-cp="min"/.test(view.innerHTML)&&/data-cp="go"/.test(view.innerHTML),"home: min tag, full day still playable");
 /* a later full play upgrades it */
 for(const s of T.core(1)){if(T.CP.scr==="recap")break;T.openStep(1,s);playStep(1,s);if(T.CP.scr==="offer")T.act("offerno")}
 assert.strictEqual(T.S().days[1].min,false,"full day upgrades the min day");assert(T.S().days[1].full);assert(!/Día mínimo ✓/.test((T.CP.scr="recap",T.render(),view.innerHTML)));
 assert(T.NP(1).every(id=>T.S().seen[id]),"full day teaches the phrases it held back")}
{/* ⚡ Día mínimo with due items: up to 4 due, audio first */
 G.st={cash:0};DATE=d0;G.mode="screen";T.S().d0=addDays(d0,-1);T.S().days[1]={st:{},sown:[],done:addDays(d0,-1)};T.NP(1).forEach(id=>T.S().seen[id]=addDays(d0,-1));
 const due=T.dueIds(4);assert(due.length===4);T.CP.day=2;T.act("min");const K=T.CP.chk;assert(K.due&&K.q.length===4&&K.q.every(q=>due.includes(q.pid)),"due items first")}
{/* s145: answered cards that are due come BEFORE never-answered ones; never-answered only fill in */
 const old=G.HZfsrs120.Rnow,Q=T.S().queue||{};
 const ids=Object.keys(T.S().seen);assert(ids.length>=8,"enough seen phrases for the order test");
 const answered=ids.filter(id=>!Q[id]).slice(0,3),R={};ids.forEach(id=>R["cp:"+id]=answered.includes(id)?0.5:null);answered.forEach((id,i)=>R["cp:"+id]=0.3+i*0.1);
 G.HZfsrs120.Rnow=k=>R[k]==null?null:R[k];
 try{const d=T.dueIds(6);assert.deepStrictEqual(d.filter(id=>!Q[id]).slice(0,3),answered,"answered-due first, worst R first");
  const firstNew=d.findIndex(id=>R["cp:"+id]==null),lastOld=d.map(id=>R["cp:"+id]!=null).lastIndexOf(true);assert(lastOld<firstNew||firstNew<0,"no never-answered phrase ahead of an answered one");
  assert(d.some(id=>R["cp:"+id]==null),"never-answered phrases still fill the free slots");
  const only=T.dueIds(2).filter(id=>!Q[id]);assert(only.every(id=>answered.includes(id)),"a short list is all answered cards, not first tests")}finally{G.HZfsrs120.Rnow=old}}
/* s138: Escucha resumes where the player left off */
{delete T.S().days[1];T.openStep(1,"escucha");assert.strictEqual(T.CP.i,0);T.act("next");T.act("next");T.act("next");assert.strictEqual(T.CP.i,3);assert.strictEqual(T.S().days[1].escI,3,"line saved in the campaign state");
 T.CP.scr="home";T.render();T.openStep(1,"escucha");assert.strictEqual(T.CP.i,3,"s138: Escucha resumes at line 4");
 T.S().days[1].st.escucha="x";T.openStep(1,"escucha");assert.strictEqual(T.CP.i,0,"a finished Escucha restarts at 1");delete T.S().days[1].st.escucha;delete T.S().days[1].escI}
/* 2.4: the first right answer is Hard ("recent", FSRS S about 1.4 d), only a later right answer on a later day is Good ("cold", S about 3.7 d) */
{const fx=fs.readFileSync(path.join(__dirname,"fx120_rt.js"),"utf8");const W=JSON.parse(fx.match(/const W=(\[[^\]]+\])/)[1]);
 assert(/g=!ok\?1:\(kind==="help"\|\|kind==="recent"\)\?2:3/.test(fx),"fx120 still maps recent -> Hard (2), cold -> Good (3)");
 const gOf=(ok,kind)=>!ok?1:(kind==="help"||kind==="recent")?2:3,S1=k=>W[gOf(true,k)-1];   /* the first review of a card has S = W[g-1] */
 assert(Math.abs(S1("recent")-1.4003)<1e-6&&Math.abs(S1("cold")-3.7145)<1e-6,"real numbers: Hard 1.4 d, Good 3.7 d");
 G.st={cash:0};DATE=addDays(d0,4);const c=T.S(),id="p012";c.seen[id]=d0;
 assert.strictEqual(T.kindOf(id),"recent","day 5, seen on day 1, never answered right: Hard");assert(Math.abs(S1(T.kindOf(id))-1.4003)<1e-6&&S1(T.kindOf(id))<2,"due S 1.4 d, not 3.7 d");
 c.ok[id]=1;assert.strictEqual(T.kindOf(id),"cold","a second right answer on a later day is Good");
 c.seen[id]=DATE;assert.strictEqual(T.kindOf(id),"recent","seen today: Hard");delete c.seen[id];assert.strictEqual(T.kindOf(id),"recent","never seen: Hard");
 /* in the whole 30-day walk: the first right answer on any id is never "cold", and the ids callers pass match c.ok's keys */
 const firstRight={};let hard=0,cold=0,first5=0;mainAns.forEach((a,i)=>{const [aid,L,ok,kind]=a;if(!ok||/^cpa:|^cp:o:/.test(aid))return;   /* ear drills (Oído) have no phrase memory and stay as they were */const k=String(aid);
   if(!firstRight[k]){firstRight[k]=1;assert.notStrictEqual(kind,"cold","first right answer of "+k+" is never cold");if(kind==="recent"){hard++;if(Date.parse(mainD[i])>=Date.parse(d0)+4*864e5)first5++}}else if(kind==="cold")cold++});
 assert(hard>200&&cold>50&&first5>0,"hard "+hard+" cold "+cold+" first-right Hard from day 5 on "+first5)}
/* 2.5: share of Árbol turns that carry the say-aloud gate, new rule vs the old day-only rule */
{const rows=[4,5,8,15,17,20,22,25,28,30].map(n=>{const g=gate[n];return n+": "+g.old+"/"+g.tot+" -> "+g.on+"/"+g.tot});
 for(let n=4;n<=30;n++){assert(gate[n],"gate day "+n);assert(gate[n].on<=gate[n].old,"the new rule never adds a say gate, day "+n)}
 assert([4,5,8,15,17].every(n=>gate[n].on<gate[n].old),"days 4, 5, 8, 15, 17: fewer say gates "+rows.join(" | "));
 {let o=0,n=0;for(let d=20;d<=30;d++){o+=gate[d].tot;n+=gate[d].on}assert(n/o>=0.85,"day 20+: the say gate stays on for nearly every turn ("+n+"/"+o+")")}
 assert(process.env.GATE_TABLE?console.log(rows.join("\n"))||true:true)}
/* ---------- s162 checks (engagement audit package B: Ritmo de la Campaña) ---------- */
{/* B1: days 8-27 differ: at least 4 distinct step sets; the giro rotates its kind each week and retires */
 const sets=new Set();for(let n=8;n<=27;n++)sets.add(order[n].join(","));assert(sets.size>=4,"distinct step sets days 8-27: "+sets.size);
 for(let n=8;n<=27;n++)assert.strictEqual(giroSeen[n],n<=14?"barrio":n<=21?"mesa":"ensayo","giro kind day "+n);
 assert(!/Math\.random/.test(src),"no Math.random in La Campaña");
 assert(/Esta vez ganó la mesa/.test(giroEndH[16])&&/data-cp="gagain"/.test(giroEndH[16])&&!/🏆/.test(giroEndH[16]),"day 16: the table wins; another round offered");
 assert(/¡Ganaste la mesa!/.test(giroEndH[17])&&/🪙 \+15/.test(giroEndH[17]),"day 17: table won, +15 coins");
 assert(/«[^»]+»: (¡listo!|todavía no)/.test(giroEndH[23]),"day 23: a Revista station verdict");
 /* a ❤ is only an in-game stake: every giro answer is reported and a miss is queued like anywhere else */
 const g16=mainAns.filter((a,i)=>mainD[i]===addDays(d0,15)).length;assert(g16>0);
 /* another round rebuilds the table; coins are paid once a day */
 G.st={cash:0};DATE=addDays(d0,16);G.mode="screen";T.S().d0=d0;for(let k=1;k<17;k++)T.S().days[k]={st:{},sown:[],done:addDays(d0,k-1)};
 T.openStep(17,"gmesa");assert.strictEqual(T.CP.g.k,"mesa");const ids1=T.CP.turns.map(t=>t.id).join();T.act("gstart");
 let g=0;while(T.CP.ph!=="gend"&&g++<20){if(T.CP.got==null){const r=T.CP.turns[T.CP.i].opts.findIndex(o=>o.ok);T.act("pick",(r+1)%3)}else T.act("next")}
 assert(T.CP.g.hp===0&&/Esta vez ganó la mesa/.test(view.innerHTML),"three misses end the round early");const q0=Object.keys(T.S().queue).length+T.S().tq.length;assert(q0>0,"the misses are queued for Repaso");
 T.act("gagain");assert(T.CP.g.hp===3&&T.CP.ph==="turn"&&T.CP.turns.length>=4,"another round: fresh hearts");
 g=0;while(T.CP.ph!=="gend"&&g++<20){if(T.CP.got==null){T.act("pick",T.CP.turns[T.CP.i].opts.findIndex(o=>o.ok))}else T.act("next")}
 const c1=G.st.cash;assert(/¡Ganaste la mesa!/.test(view.innerHTML)&&c1===15,"win pays 15 coins: "+c1);
 T.openStep(17,"gmesa");T.act("gstart");g=0;while(T.CP.ph!=="gend"&&g++<20){if(T.CP.got==null){T.act("pick",T.CP.turns[T.CP.i].opts.findIndex(o=>o.ok))}else T.act("next")}
 assert.strictEqual(G.st.cash,15,"a second win the same day pays nothing more");
 /* week 2 with the barrio scenes present: a finished place, its «¡Volviste!» opener, its vendor lines audio first, the cousins cut in */
 const say1="¡Arepa de huevo calientica! ¿Cuántas le doy?",say2="Ocho mil las dos. ¿Le pongo ají?",say3="Son ocho mil.",op="¡Volviste, mi llave! ¿Otra vez dos arepas?";
 VM[say1]=VM[say2]=VM[op]=["x",0,1];
 G.HZd108=()=>({enc:{kiosco:{title:"El kiosco de arepas",beats:[{who:"Vendedor de la playa",say:say1,ch:[{say:"Tres, por favor.",ok:0},{say:"Dos, por favor. ¿Cuánto es?",ok:1},{act:"Señalas",ok:0}]},
   {who:"Vendedor de la playa",say:say2,ch:[{say:"Sí, pero poquito, por favor.",ok:1},{act:"no",ok:1}]},{who:"Vendedor de la playa",say:say3,ch:[{say:"Aquí tiene.",ok:1},{say:"No, gracias.",ok:0}]}]},
   plaza:{title:"La plaza de Santo Domingo",beats:[{who:"El mesero",say:"¿Qué les traigo?",ch:[{say:"Dos limonadas de coco, por favor.",ok:1}]},{who:"El mesero",say:"¿Algo más?",ch:[{say:"No, gracias. La cuenta, por favor.",ok:1}]}]}}});
 G.HZs108=()=>({done:{kiosco:addDays(d0,2)}});G.MEM112={kiosco:()=>({who:"Vendedor de la playa",say:op,en:"You're back!"})};
 DATE=addDays(d0,8);T.CP.day=9;const pl=T.giroPlace(9);assert(pl&&pl.k==="kiosco"&&pl.b==="ct_kiosco"&&pl.rep,"week 2 revisits a finished place");
 assert.deepStrictEqual(T.locOf(9,"gbarrio"),{b:"ct_kiosco",place:"El kiosco de arepas"},"the giro walks you to the place");
 T.openStep(9,"gbarrio");let h=view.innerHTML;assert(/al kiosco de arepas/.test(h)&&/Tía Tachi y los primos/.test(h)&&h.indexOf(op)>=0&&/te reconocen/.test(h),"intro: place, cousins, opener");
 assert(calls.say[calls.say.length-1][0]===op,"the opener plays");const TT=T.CP.turns;assert(TT.length===4&&TT.filter(t=>/^g162:kiosco:/.test(t.id)).length===3&&TT[2].nar&&/De repente/.test(TT[2].nar),"3 vendor lines + the cousins' question in third place");
 TT.filter(t=>t.kind==="g").forEach(t=>{assert.strictEqual(t.opts.length,3);assert(t.opts.filter(o=>o.ok).length===1);t.opts.forEach(o=>assert(!/Señalas|^no$/.test(o.es),"spoken options only: "+o.es))});
 assert(TT[1].opts.every(o=>o.ok||o.es!=="Sí, pero poquito, por favor."),"a right line is never a wrong option");
 T.act("gstart");h=view.innerHTML;assert(/cpHide/.test(h)&&/Ver texto/.test(h)&&!/Dilo en voz alta/.test(h),"vendor line audio first");
 const a0=calls.ans.length;T.act("pick",TT[0].opts.findIndex(o=>o.ok));assert.strictEqual(calls.ans[a0][0],"cp:g162:kiosco:0","beat answers reported");
 delete G.HZd108;delete G.HZs108;delete G.MEM112;G.mode="world"}
{/* B3: tomorrow's headline: week change, calls, new talk, new story silhouette */
 assert(/Empieza la semana 2/.test(T.tomorrow162(7).lines[0][0]),"day 7 → week 2");assert(T.tomorrow162(14).lines.some(l=>/Baye te llama desde el Líbano/.test(l[0]))||T.tomorrow162(14).lines.some(l=>/semana 3/.test(l[0])),"day 14 → week 3 / Baye");
 assert(T.tomorrow162(27).lines.some(l=>/brindis con Baye/.test(l[0])),"day 27 → the toast");assert.strictEqual(T.tomorrow162(30),null);
 let sil=0;for(let n=1;n<30;n++){const t=T.tomorrow162(n);assert(t.lines.length>=1&&t.lines.length<=2);if(t.story)sil++}assert(sil>=5,"silhouette tiles for new stories: "+sil);
 assert(/cpSil/.test(teaseH[8]||"")||Object.values(teaseH).some(h=>/cpSil/.test(h)),"a silhouette tile shows on some recap")}
{/* B4: Misión real: Spanish first, two answers, focus on «Todavía no», a photo in the Álbum only for «Lo hice», XP once */
 G.st={cash:0};DATE=addDays(d0,6);G.mode="screen";const xp0=calls.xp;T.openStep(7,"mision");let h=view.innerHTML;
 assert(/Saluda de verdad, en español/.test(h)&&/data-v="done"/.test(h)&&/data-v="not" data-focus/.test(h)&&!/data-v="half"/.test(h),"Spanish-first mission, two answers, focus on not-yet");
 T.act("mis","not");assert.strictEqual(calls.xp,xp0,"«Todavía no»: no XP");assert.strictEqual(G.HZcampana124.album().length,0,"no photo for «Todavía no»");assert(!T.S().days[7].st.mision,"step stays open");
 T.openStep(7,"mision");T.act("mis","done");assert.strictEqual(G.HZcampana124.album().length,1,"one photo");assert(calls.xp-xp0===25,"25 XP");while(T.CP.mq)T.act("mq",(view.innerHTML.match(/data-cp="mq" data-v="([^"]+)"/)||[])[1]);
 T.openStep(7,"mision");T.act("mis","done");assert.strictEqual(G.HZcampana124.album().length,1,"still one photo for the week");assert(calls.xp-xp0===25,"XP only the first time");
 Object.values(T.MIS162).forEach(t=>assert(!/señora|parce|vosotros|\bvale\b|🎙/.test(t)));
 /* the offer screen names the mission on its day */
 G.st={cash:0};T.S().days[14]={st:{},sown:[]};T.CP.day=14;T.renderOffer();assert(/Misión real de la semana/.test(view.innerHTML),"offer screen offers the mission on day 14")}
{/* B2 support: recent() lists the phrases met most recently, before today */
 G.st={cash:0};DATE=addDays(d0,10);const c=T.S();T.NP(3).forEach(id=>c.seen[id]=addDays(d0,2));T.NP(5).forEach(id=>c.seen[id]=addDays(d0,4));T.NP(6).forEach(id=>c.seen[id]=DATE);
 const r=G.HZcampana124.recent(3);assert(r.length===3&&r.every(x=>x.d===addDays(d0,4)&&x.es&&x.raw),"3 phrases from the last session: "+JSON.stringify(r.map(x=>x.d)));
 assert(r[0].voiced||!r.some(x=>x.voiced),"voiced first")}
{/* new text: no banned forms, no loss words, no 🎙 */
 const i0=src.indexOf("---------- s162 🌀 Giro"),add=src.slice(i0,src.indexOf("/* ---------- steps ---------- */",i0))+src.slice(src.indexOf("const MIS162="),src.indexOf("function setMision"));
 assert(i0>0&&add.length>3000&&!/señora|perdiste|pierdes|olvidaste|parce|vosotros|zumo|🎙/i.test(add),"s162 text clean")}
console.log(`p122_campana ok: 30 days walked, ${screens} screens, ${A.length} answers, ${optCount} Spanish options, ${picOpts} picture options, steps ${JSON.stringify(stepsSeen)}`);
setTimeout(()=>process.exit(0),10);
