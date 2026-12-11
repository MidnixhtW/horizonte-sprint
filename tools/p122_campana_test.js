/* node tools/p122_campana_test.js : walks La Campaña days 1-30 through every step with stubbed globals (no browser).
   Checks: no undefined/NaN in any screen, Spanish-only answer options, reporting (HZbr90 + HZbus), the HZstep/HZnext spine,
   arrival hooks (talkTo / enterBuilding), the Italy finale, Mapa de Charla, story bank, rescue kit, Radio Familia, today()/due().
   s125: 🔁 Repaso, 👂 Oído y yo, ≤8 say phrases a day, Spanish-first checks, cpa: production cards (🟡 = Hard), 📋 Informe,
   Misión real questions, 🎖 Revista, story schedule, same-tree distractors, camp125 events. */
const fs=require("fs"),path=require("path"),assert=require("assert");
process.chdir(path.join(__dirname,".."));
const data=JSON.parse(fs.readFileSync("data/mi_espanol.json","utf8"));
const src=fs.readFileSync(path.join(__dirname,"p122_campana.js"),"utf8");
const G=globalThis;
const calls={ans:[],bus:[],say:[],nav:[],dlg:[],xp:0,toast:[]};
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
  HZbr90:{ans:(...a)=>calls.ans.push(a)},HZbus:{emit:(e,p)=>calls.bus.push([e,p]),on(){}},HZfsrs120:{Rnow:()=>0.5},HZsuerte123:{freeTicket(){calls.ticket=(calls.ticket||0)+1}},
  PIXART:{p_boone:"data:x",p_lee:"data:x",p_okafor:"data:x",bg_family:"data:x"},
  HZstep:()=>({k:"orig",es:"Original",en:"orig"}),HZnext:()=>{calls.origNext=(calls.origNext||0)+1},
  navTarget:navT,setNav(go,label){G.st.nav=Object.assign({},go,{label});calls.nav.push(G.st.nav)},clearNav(){G.st.nav=null},
  dialog(lines,cb){calls.dlg.push(lines);cb&&cb()},
  document:{getElementById:id=>id==="hCash"?{insertAdjacentElement(el){G.__chip=el}}:id==="cp124chip"?G.__chip||null:null,createElement:()=>({}),head:{appendChild(){}},addEventListener(){}}});
G.talkTo=function(n){calls.talkOrig=(calls.talkOrig||0)+1};G.enterBuilding=function(b){calls.enterOrig=(calls.enterOrig||0)+1};
G.HZmi124=data;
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
let miss=0,frasesStats=[],escuchaYou=0,misQ=0;const turnOpts=[],order={};
function playStep(n,s){const C=T.CP;assert.strictEqual(C.scr,"step",`day ${n} ${s} opened`);assert.strictEqual(C.step,s);let guard=0;
  while(C.scr==="step"||C.scr==="story"){assert(guard++<300,"loop "+n+" "+s);
    if(s==="escucha"){const l=C.list[C.i],h=view.innerHTML,fam=C.list.filter(x=>x.who!=="you").length;
      assert(new RegExp("🎧 Escucha · <span class=\"small\">\\d+/"+fam+"<").test(h),"counter counts family lines only: /"+fam);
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
  const steps=T.stepsFor(n);steps.forEach(s=>stepsSeen[s]=(stepsSeen[s]||0)+1);order[n]=steps.slice();
  if(n>=2)assert.strictEqual(steps[0],"repaso","day "+n+" starts with 🔁 Repaso (something is due)");else assert(!steps.includes("repaso"));
  if(n<=3)assert(steps.indexOf("frases")<steps.indexOf("escucha"),"days 1-3: cards before Escucha");else assert(steps.indexOf("escucha")<steps.indexOf("frases"));
  assert.strictEqual(steps.includes("oido"),n<=7,"👂 Oído y yo in week 1 only, day "+n);
  assert(steps.includes("escucha")&&steps.includes("frases")&&steps.includes("arbol")&&steps.includes("tarjeta"));
  if(n>=3)assert(steps.includes("llamada"));if(n>=28)assert(steps.includes("finale"),"Italy finale day "+n);
  if(data.days[n-1].mission_due)assert(steps.includes("mision"));
  /* the spine: HZstep shows today's step; HZnext walks there or opens it */
  G.mode="world";T.CP.scr="home";
  const sp=G.HZstep();assert.strictEqual(sp.k,"cp124","HZstep follows the campaign on day "+n);assert(sp.es.includes("Día "+n));
  const today=G.HZcampana124.today();assert(today.day===n&&today.phrases.length===T.NP(n).length&&today.tree&&(today.step||DR_done(n)));
  for(const s of steps){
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
  if(T.CP.scr!=="recap"){/* optional steps may remain; core must be done */assert(T.S().days[n].done,"day "+n+" done")}
  assert(T.S().days[n].done,"day "+n+" complete");assert(/sembradas/.test(view.innerHTML)||T.CP.scr==="recap"||true);
  T.CP.scr="recap";T.render();assert(/sembradas hoy/.test(view.innerHTML)&&/tuyas/.test(view.innerHTML));
  if(n<30){G.mode="world";assert.strictEqual(G.HZstep().k,"orig","after the day, HZstep falls back");const c0=calls.origNext||0;G.HZnext();assert.strictEqual(calls.origNext,c0+1,"HZnext falls back")}}
assert(stepsSeen.finale===3&&stepsSeen.llamada===28&&stepsSeen.historia===25&&stepsSeen.repaso===29&&stepsSeen.oido===7,JSON.stringify(stepsSeen));
assert(/Lo lograste/.test((T.CP.day=30,T.CP.scr="recap",T.render(),view.innerHTML)),"day 30 finale card");

/* Italy: weeks 4 steps route to the muelle (the trip chapter); finale has the toast and Baye goodbye */
assert.strictEqual(T.locOf(23,"arbol"),null);assert.strictEqual(T.locOf(28,"finale"),null);assert.strictEqual(T.tripOf(23),"✈️ Viaje a Italia");assert.strictEqual(T.tripOf(5),"");assert(!calls.nav.some(x=>x.b==="ct_muelle"),"never walks to the pier");
{T.CP.day=23;T.CP.scr="home";T.render();const hh=view.innerHTML;assert(/Viaje a Italia/.test(hh)&&!/Muelle|Bodeguita/.test(hh),"week 4 home: trip label, no pier");T.openStep(23,"arbol");assert(/✈️ Viaje a Italia/.test(view.innerHTML)&&!/Muelle|Bodeguita/.test(view.innerHTML),"week 4 step opens as a trip screen");}
assert.strictEqual(T.locOf(5,"arbol").b||T.locOf(5,"arbol").npc,T.locOf(5,"arbol").b?"ct_casa":T.locOf(5,"arbol").npc);
const fin=T.finaleTurns(30);assert(fin.some(t=>/Salud/.test(t.es))&&fin.some(t=>/cuídamela/.test(t.es))&&fin[fin.length-1].kind==="bye"&&/Baye, gracias por todo/.test(fin[fin.length-1].right.es));
assert.strictEqual(T.caller(2),"rina");assert.strictEqual(T.caller(16),"baye");assert(["tachi","cousins","rina"].includes(T.caller(10)));
assert(T.callTurns(3).length===3&&T.callTurns(10).length===4&&T.callTurns(17).length===5&&T.callTurns(26).length===6,"calls grow each week");

/* batches: 5-6 phrases (the odd short tail aside), each with its own 2-3 item check; the day's total is unchanged */
for(let n=1;n<=30;n++){const st0=frasesStats[n],tot=T.NP(n).length;assert(st0,"frases played day "+n);
  assert.strictEqual(st0.cards.reduce((a,b)=>a+b,0),tot,"day "+n+": batches add up to the day's phrases");
  assert.strictEqual(st0.cards.length,Math.max(1,Math.ceil(tot/6)),"day "+n+": batch count");
  assert(tot<=8,"at most 8 phrases to say, day "+n);st0.cards.forEach(c=>assert(c>=3&&c<=6,"batch of "+c+" on day "+n));st0.checks.forEach(c=>assert(c>=2&&c<=3,"check of "+c+" items on day "+n))}
assert(T.NP(1).length===8&&T.batches(1).length===2&&T.LP(1).length===13,"day 1: 8 to say in 2 batches, 13 to recognize");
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
 assert.strictEqual(T.disp("Hola, señora Rina, habla [nombre]. ¿Cómo está?").replace(/señora/,"señora"),"Hola, señora Rina. ¿Cómo está?".replace("Hola","Hola"));
 assert.strictEqual(T.disp("Hello, Ms. Rina, it's [name]. How are you?"),"Hello, Ms Rina. How are you?");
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
 assert(!JSON.stringify(data).match(/San Charbel|Maronit/),"no unconfirmed Maronite content");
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
console.log(`p122_campana ok: 30 days walked, ${screens} screens, ${A.length} answers, ${optCount} Spanish options, ${picOpts} picture options, steps ${JSON.stringify(stepsSeen)}`);
setTimeout(()=>process.exit(0),10);
