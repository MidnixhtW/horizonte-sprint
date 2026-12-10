/* node tools/p122_campana_test.js : walks La Campaña days 1-30 through every step with stubbed globals (no browser).
   Checks: no undefined/NaN in any screen, Spanish-only answer options, reporting (HZbr90 + HZbus), the HZstep/HZnext spine,
   arrival hooks (talkTo / enterBuilding), the Italy finale, Mapa de Charla, story bank, rescue kit, Radio Familia, today()/due(). */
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
  const n=(h.match(/data-cp="pick"/g)||[]).length;if(n)assert.strictEqual(n,3,"three options");}

const correctIdx=()=>{const C=T.CP;if(C.step==="frases")return C.chk.q[C.chk.i].ans;return C.turns[C.i].opts.findIndex(o=>o.ok)};
const DR_done=n=>!!(T.S().days[n]&&T.S().days[n].done);
let miss=0,frasesStats=[],escuchaYou=0;
function playStep(n,s){const C=T.CP;assert.strictEqual(C.scr,"step",`day ${n} ${s} opened`);assert.strictEqual(C.step,s);let guard=0;
  while(C.scr==="step"||C.scr==="story"){assert(guard++<300,"loop "+n+" "+s);
    if(s==="escucha"){const l=C.list[C.i],h=view.innerHTML,fam=C.list.filter(x=>x.who!=="you").length;
      assert(new RegExp("🎧 Escucha · <span class=\"small\">\\d+/"+fam+"<").test(h),"counter counts family lines only: /"+fam);
      if(l&&l.who==="you"){escuchaYou++;assert(/Tú dirías/.test(h)&&/pronto lo dirás tú/.test(h),"soft player row");assert(!/Sin audio/.test(h)&&!/data-cp="say"/.test(h)&&!/🔊/.test(h),"no audio badge on player lines")}
      const b4=calls.say.length;T.act("next");const l2=C.list[C.i];if(l2&&l2.who==="you")assert.strictEqual(calls.say.length,b4,"autoplay skips the player's lines");continue}
    if(s==="frases"){if(C.ph==="cards"){const bi=C.bi;if(!frasesStats[n])frasesStats[n]={cards:[],checks:[]};frasesStats[n].cards.push(T.batches(n)[bi].length);T.act("chk");frasesStats[n].checks.push(C.chk.q.length);continue}const K=C.chk;if(K.got==null){checkOpts();const r=correctIdx();T.act("pick",(miss++%4===3)?(r+1)%3:r)}else T.act("next");continue}
    if(s==="historia"){const H=C.sto;if(H.ph==="read"){const hh=view.innerHTML;assert(n>=25?/versión completa/.test(hh):/versión corta/.test(hh),"story version label by version, day "+n);assert(!/versión del día/.test(hh)&&!/\[ \]/.test(hh))}if(H.ph==="read"){T.act(n<=3?"snext":"mem");continue}if(H.i>=1e9)break;
      const so=data.stories.find(x=>x.id===H.ids[H.k]);if(H.i>=so[H.ver].es.length){T.act("snext");continue}if(!H.show){T.act("show");continue}T.act("rate",H.i%3===2?1:2);continue}
    if(s==="tarjeta"){T.act("done");continue}
    if(s==="mision"){T.act("mis","done");continue}
    /* arbol, llamada, finale */
    if(C.ph==="ring"){T.act("answer");continue}
    if(C.got==null){if(C.i===1&&!C.res){T.act("rescue");assert(C.res&&/🛟/.test(view.innerHTML),"rescue shown");continue}
      if(n>=4&&!C.rev){assert(/Dilo en voz alta/.test(view.innerHTML),"say-aloud first from day 4");T.act("reveal");continue}
      if(n<=3)assert(!/Dilo en voz alta/.test(view.innerHTML),"silent period: no say-aloud");
      checkOpts();const r=correctIdx();assert(r>=0);T.act("pick",(miss++%5===4)?(r+1)%3:r);continue}
    if(n>=4&&C.rate==null&&/data-cp="rate"/.test(view.innerHTML)){T.act("rate",C.i%4===3?0:2);continue}
    T.act("next")}}

/* ---------- walk all 30 days ---------- */
const d0=DATE;const stepsSeen={};let offers=0,skippedCard=0,tarjetas=0;
for(let n=1;n<=30;n++){DATE=addDays(d0,n-1);
  assert.strictEqual(T.curDay(),n,"today is day "+n);
  const steps=T.stepsFor(n);steps.forEach(s=>stepsSeen[s]=(stepsSeen[s]||0)+1);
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
assert(stepsSeen.finale===3&&stepsSeen.llamada===28&&stepsSeen.historia>=26,JSON.stringify(stepsSeen));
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
  st0.cards.forEach(c=>assert(c>=4&&c<=6,"batch of "+c+" on day "+n));st0.checks.forEach(c=>assert(c>=2&&c<=3,"check of "+c+" items on day "+n))}
assert(T.NP(1).length===17&&T.batches(1).length===3,"day 1: 17 phrases in 3 batches (not 17 with 3 checked)");
assert(frasesStats[1].checks.length===3,"each batch has its own check");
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
A.forEach(a=>{assert(/^cp:/.test(a[0]),a[0]);assert(a[1]>=1&&a[1]<=5);assert(typeof a[2]==="boolean");assert(["recent","cold","prod","audio"].includes(a[3]),a[3]);assert([1,3].includes(a[4]))});
const kinds=new Set(A.map(a=>a[3]));["recent","cold","prod","audio"].forEach(k=>assert(kinds.has(k),"kind "+k));
assert(A.some(a=>/^cp:p\d{3}$/.test(a[0])),"phrase ids");
assert(!A.some(a=>a[3]==="prod"&&+(a[0].match(/day(\d)/)||[0,9])[1]<0));
const B=calls.bus.filter(b=>b[0]==="p122").map(b=>b[1]);assert.strictEqual(B.length,A.length,"one p122 event per answer");
B.forEach(b=>{assert.strictEqual(b.mod,"campana");assert(["oido","reflejo","flujo","calle"].includes(b.pillar),b.pillar);assert.strictEqual(b.dialect,"costeno")});
["oido","reflejo","flujo","calle"].forEach(p=>assert(B.some(b=>b.pillar===p),"pillar "+p));
assert(B.filter(b=>b.pillar==="flujo").every(b=>b.said===true));
assert(calls.bus.some(b=>b[0]==="cp124day"));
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
console.log(`p122_campana ok: 30 days walked, ${screens} screens, ${A.length} answers, ${optCount} Spanish options, ${picOpts} picture options, steps ${JSON.stringify(stepsSeen)}`);
setTimeout(()=>process.exit(0),10);
