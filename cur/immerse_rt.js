/* ---------- 48. Inmersión: the hybrid, 2026-11-30 ----------
   Moves the game away from "test and pass or fail" toward understanding Spanish in use, while keeping low-stakes
   retrieval (the strongest study technique) and spaced review. Uses only existing recordings.
   1  No punishment: no HP loss on a miss, no knockout fee, no cash loss, no "sure and wrong" bets, no surprise quiz.
   2  Lessons are input first: Escucha primero, then the lesson as a notebook, then a relaxed check (no HP, no grade
      gate; a miss shows the answer and comes back once). Battles become optional arcade practice.
      Scenes with Emily's family and Cartagena sit on the route after the lesson they use; a miss in any scene means
      you try that line again, with the reaction shown. Bosses are passed by getting through the conversation.
   3  Tap-to-gloss: Spanish words in scenes and stories can be tapped for meaning; 📖 Palabras lists them for a pad.
      Tapped words come back in your review.
   4  Levels from input: finish the route steps of your level, take in enough Spanish lines, and pass the gist check.
      No level ever goes down. */
if(!st.in48)st.in48={lines:0,scn:{},tap:{}};const I48=st.in48;I48.scn=I48.scn||{};I48.tap=I48.tap||{};
let sv48=0;const save48=()=>{clearTimeout(sv48);sv48=setTimeout(()=>{try{save()}catch(e){}},700)};

/* ---- 1. no punishment ---- */
if(!I48.betsOff){st.bets=false;I48.betsOff=1}
const _an48=answer;answer=function(k){const b=battle,hp0=st.hp;const r=_an48.apply(this,arguments);try{if(b&&st.hp<hp0)st.hp=hp0}catch(e){}return r};
const _sb48=startBattle;startBattle=function(cfg){try{if(cfg){cfg.qtime=0;cfg.safe=true}}catch(e){}return _sb48.apply(this,arguments)};
const _eb48=endBattle;endBattle=function(){const c0=st.cash;const r=_eb48.apply(this,arguments);try{if(st.cash<c0){st.cash=c0;save48()}}catch(e){}return r};
try{igInspect=function(){}}catch(e){}

/* ---- 3. glossary (built from the game's own content) ---- */
const CORE48={el:"the",la:"the",los:"the",las:"the",un:"a",una:"a",unos:"some",unas:"some",de:"of, from",del:"of the",al:"to the",a:"to, at",en:"in, on, at",y:"and",o:"or",pero:"but",que:"that, what",qué:"what",si:"if",sí:"yes",no:"no, not",con:"with",sin:"without",por:"for, by, through",para:"for, to",pa:"for, to (para)",muy:"very",más:"more",menos:"less",ya:"already, now",también:"also",tampoco:"neither",aquí:"here",ahí:"there",allá:"over there",hoy:"today",mañana:"tomorrow, morning",ayer:"yesterday",ahora:"now",ahorita:"soon, in a bit",siempre:"always",nunca:"never",bien:"well, fine",mal:"badly",mucho:"a lot",mucha:"a lot of",muchos:"many",poco:"a little",todo:"all, everything",toda:"all",todos:"everyone, all",nada:"nothing",algo:"something",alguien:"someone",nadie:"nobody",yo:"I",tú:"you",usted:"you (formal)",él:"he",ella:"she",nosotros:"we",ustedes:"you all",ellos:"they",ellas:"they",me:"me, myself",te:"you, yourself",se:"himself, herself, oneself",lo:"it, him",le:"to him, to her",nos:"us",mi:"my",mis:"my",tu:"your",tus:"your",su:"his, her, your, their",sus:"his, her, your, their",este:"this",esta:"this",esto:"this",ese:"that",esa:"that",eso:"that",cómo:"how",dónde:"where",cuándo:"when",cuánto:"how much",cuántos:"how many",quién:"who",cuál:"which",porque:"because",como:"like, as",cuando:"when",donde:"where",hay:"there is, there are",gracias:"thank you",favor:"favor",mijo:"son, dear (mi hijo)",mija:"dear (mi hija)",señorita:"Miss",casa:"house, home",familia:"family",mamá:"mom",papá:"dad",hermano:"brother",hermana:"sister",tía:"aunt",novio:"boyfriend",novia:"girlfriend",amor:"love",agua:"water",jugo:"juice",tinto:"black coffee",comida:"food",día:"day",noche:"night",tarde:"afternoon, late",calor:"heat",playa:"beach",calle:"street",ciudad:"city",tienda:"corner shop",plata:"money",pesos:"pesos",iglesia:"church",misa:"Mass",ajá:"yeah, hey (costeño)",eche:"wow, come on (costeño)",llave:"buddy (costeño)",bacano:"cool",chévere:"cool",pelao:"kid, young guy",listo:"ready, okay",claro:"of course",bueno:"good, well",buena:"good",grande:"big",pequeño:"small",nuevo:"new",feliz:"happy",cansado:"tired",ser:"to be (who, what)",estar:"to be (state, place)",ir:"to go",tener:"to have",hacer:"to do, to make",poder:"can, to be able",querer:"to want, to love",decir:"to say",saber:"to know (facts)",conocer:"to know (people, places)",venir:"to come",ver:"to see",dar:"to give",haber:"to have (helper)",poner:"to put",salir:"to go out",llegar:"to arrive",llevar:"to take, to carry",traer:"to bring",comer:"to eat",beber:"to drink",tomar:"to take, to drink",hablar:"to speak",vivir:"to live",trabajar:"to work",pasar:"to pass, to happen",gustar:"to please (to like)",necesitar:"to need",pagar:"to pay",comprar:"to buy",esperar:"to wait, to hope",entender:"to understand",escuchar:"to listen",mirar:"to look",llamar:"to call",volver:"to come back",dormir:"to sleep",pedir:"to ask for",buscar:"to look for",sentir:"to feel",pensar:"to think",creer:"to believe",bailar:"to dance",cocinar:"to cook",rezar:"to pray"};
const IRR48={};[["ser","soy eres es somos son era eras éramos eran fui fuiste fue fuimos fueron sea sean sido siendo será sería"],["estar","estoy estás está estamos están estaba estaban estuve estuvo estuvieron esté estén estado estando"],["ir","voy vas va vamos van iba ibas íbamos iban vaya vayan ido yendo vamo"],["tener","tengo tienes tiene tenemos tienen tenía tenían tuve tuvo tuvieron tenga tengan tenido teniendo"],["hacer","hago haces hace hacemos hacen hacía hice hizo hicieron haga hagan hecho haciendo haz"],["poder","puedo puedes puede podemos pueden podía pude pudo pudieron pueda podría"],["querer","quiero quieres quiere queremos quieren quería quise quiso quisieron quiera quisiera"],["decir","digo dices dice decimos dicen decía dije dijo dijeron diga dime dicho diciendo"],["saber","sé sabes sabe sabemos saben sabía supe supo sepa"],["venir","vengo vienes viene venimos vienen venía vine vino vinieron venga ven"],["ver","veo ves ve vemos ven veía vi vio vieron vea visto viendo"],["dar","doy das da damos dan daba di dio dieron dé den dado"],["haber","he has ha hemos han había hubo haya"],["poner","pongo pones pone ponemos ponen puse puso ponga pon puesto"],["salir","salgo sales sale salimos salen salí salió salga"],["traer","traigo traes trae traemos traen traje trajo traiga"],["dormir","duermo duermes duerme dormimos duermen durmió duerma"],["pedir","pido pides pide pedimos piden pidió pida"],["sentir","siento sientes siente sentimos sienten sintió sienta"],["volver","vuelvo vuelves vuelve volvemos vuelven volvió vuelva"],["pensar","pienso piensas piensa pensamos piensan"],["entender","entiendo entiendes entiende entendemos entienden"]].forEach(([l,f])=>f.split(" ").forEach(w=>IRR48[w]=l));
const nrm48=w=>String(w||"").toLowerCase().replace(/^[¿¡«"'(]+|[?!.,;:»"')]+$/g,"").trim();
const deacc48=w=>w.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ñ/g,"ñ");
let GL48=null;
function glBuild48(){const G={};const put=(es,en)=>{es=nrm48(es);en=String(en||"").trim();if(!es||!en||en.length>60)return;if(!G[es])G[es]=en;const d=deacc48(es);if(!G[d])G[d]=en;
    const m=es.match(/^(el|la|los|las|un|una)\s+(.+)$/);if(m&&!G[m[2]])G[m[2]]=en};
  Object.entries(CORE48).forEach(([k,v])=>put(k,v));
  try{CI.forEach(S=>(S.nw||[]).forEach(p=>put(p[0],p[1])))}catch(e){}
  try{ITEMS.forEach(it=>{const q=String(it.q||"").replace(/<[^>]+>/g,""),a=String(it.a||"").replace(/<[^>]+>/g,"").trim();let m=q.match(/«([^»]{1,40})»\s*(means|mean)\b/i)||q.match(/What does «([^»]{1,40})» mean/i);
    if(m&&a.length<50&&!/[«»]/.test(a))put(m[1],a);m=q.match(/How do you say "([^"]{1,40})"/i);if(m&&a.length<40)put(a,m[1])})}catch(e){}
  return G}
function gloss48(w){if(!GL48)GL48=glBuild48();const n=nrm48(w);if(!n)return null;if(GL48[n])return{w:n,g:GL48[n]};const d=deacc48(n);if(GL48[d])return{w:n,g:GL48[d]};
  const ir=IRR48[n]||IRR48[d];if(ir&&GL48[ir])return{w:n,g:ir+": "+GL48[ir]};
  if(n.length>4&&/s$/.test(n)){const s1=n.replace(/es$/,""),s2=n.replace(/s$/,"");if(GL48[s2])return{w:n,g:GL48[s2]};if(GL48[s1])return{w:n,g:GL48[s1]}}
  const rules=[[/(ábamos|abamos|aron|aste|ando|amos|aban|abas|aba|ado|ada|an|as|a|é|ó|o)$/,["ar"]],[/(ieron|iendo|íamos|imos|emos|iste|ían|ías|ía|ido|ida|ió|en|es|e|í|o)$/,["er","ir"]]];
  for(const [re,ends] of rules){if(re.test(d)){const stem=d.replace(re,"");if(stem.length<2)continue;for(const e of ends){const inf=stem+e;if(GL48[inf])return{w:n,g:inf+": "+GL48[inf]}}}}
  return null}
/* resurfacing: a tapped word brings its item back into review */
function tap48(w){const n=nrm48(w),td=today(),T=I48.tap[n]||{n:0,d:""};T.n++;const first=T.d!==td;T.d=td;I48.tap[n]=T;
  if(first){try{const it=ITEMS.find(x=>{const q=String(x.q||"");const m=q.match(/«([^»]+)»/);return(m&&nrm48(m[1]).replace(/^(el|la|los|las|un|una)\s+/,"")===n)||nrm48(x.a)===n});if(it&&typeof wound==="function"){wound(it.id);T.it=it.id}}catch(e){}}
  const ks=Object.keys(I48.tap);if(ks.length>400)ks.sort((a,b)=>(I48.tap[a].d>I48.tap[b].d?1:-1)).slice(0,ks.length-400).forEach(k=>delete I48.tap[k]);save48()}
document.head.insertAdjacentHTML("beforeend",`<style>.gl48{border-bottom:1px dotted rgba(255,201,60,.7);cursor:help}.gl48:hover{background:rgba(255,201,60,.15)}#glb48{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:999;max-width:90vw;padding:8px 14px;border-radius:10px;background:#1c2340;border:2px solid #f5c542;color:#fff;font-size:15px;pointer-events:none}</style>`);
let glT48=0;function bubble48(t){let e=document.getElementById("glb48");if(!e){e=document.createElement("div");e.id="glb48";document.body.appendChild(e)}e.textContent=t;e.hidden=false;clearTimeout(glT48);glT48=setTimeout(()=>{e.hidden=true},3200)}
function wrap48(root){if(!root)return;const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let x;while(x=tw.nextNode()){if(x.parentElement&&!x.parentElement.closest(".gl48,button,.opt"))nodes.push(x)}
  nodes.forEach(tn=>{const parts=tn.nodeValue.split(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ']+)/);if(parts.length<2)return;const f=document.createDocumentFragment();let hit=false;
    parts.forEach(p=>{if(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ']+$/.test(p)&&gloss48(p)){const s=document.createElement("span");s.className="gl48";s.dataset.w=p;s.textContent=p;f.appendChild(s);hit=true}else f.appendChild(document.createTextNode(p))});
    if(hit)tn.parentNode.replaceChild(f,tn)});
  root.querySelectorAll(".gl48").forEach(s=>s.onclick=e=>{e.stopPropagation();const g=gloss48(s.dataset.w);if(g){bubble48(s.dataset.w+" · "+g.g);tap48(s.dataset.w)}})}
function words48(texts){const seen=new Set(),out=[];texts.forEach(t=>String(t).split(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ']+/).forEach(w=>{const g=gloss48(w);if(g&&!seen.has(g.w)&&w.length>2&&!CORE48[g.w]){seen.add(g.w);out.push([w,g.g])}}));return out}
function wordsBtn48(anchor,texts){if(!anchor||document.getElementById("wb48"))return;const ws=words48(texts);if(!ws.length)return;
  anchor.insertAdjacentHTML("afterend",`<button class="btn sm" id="wb48" style="text-transform:none">📖 Palabras (${ws.length})</button><div id="wl48" class="win stack small" style="gap:2px" hidden>${ws.map(([w,g])=>`<div><b>${esc(w)}</b> · ${esc(g)}</div>`).join("")}<div class="muted">Tap any dotted word for its meaning. Words you tap come back in your review.</div></div>`);
  const b=document.getElementById("wb48");b.onclick=()=>{const l=document.getElementById("wl48");l.hidden=!l.hidden;if(!l.hidden)ws.slice(0,3).forEach(([w])=>{const n=nrm48(w);I48.tap[n]=I48.tap[n]||{n:0,d:""}});save48()}}

/* ---- 2. scenes: count lines, try again on a miss, gloss, remember finished scenes ---- */
window.HZscnPost=function(s,again){if(!s||!s.rounds)return;const r=s.rounds[s.i];
  if(s.phase==="q"&&r&&!r._seen48){r._seen48=1;I48.lines++;save48()}
  if(s.phase==="a"&&r&&r.opts&&s.pick!=null){const ok=!!r.opts[s.pick].ok;
    if(!ok){r._miss48=1;const n=document.getElementById("scn");if(n){n.textContent="🔁 Otra vez · Try that line again";n.onclick=()=>{s.phase="q";s.pick=null;r.opts=null;again()}}}
    else if(r._miss48&&!r._adj48){r._adj48=1;s.right=Math.max(0,s.right-1)}}
  if(s.phase==="end"){if(s.key&&!s._done48){s._done48=1;I48.scn[s.key]=1;save48()}const lb=view.querySelector(".win .lbl");if(lb&&/said right/.test(lb.textContent))lb.textContent="Conversación completa · "+s.right+" de "+s.rounds.length+" a la primera"}
  if(s.phase!=="end"){const q=view.querySelector('.q[lang="es"]');if(q){wrap48(q);wordsBtn48(q.nextElementSibling||q,[r&&r.say])}}};
/* bosses: getting through the conversation passes; first-try misses only change the stars */
try{Object.keys(SCN).filter(k=>/^boss_\d+$/.test(k)).forEach(k=>{const S=SCN[k],d0=S.done;S.done=(right,n)=>d0(Math.max(right,n-1),n)+(right<n-1?" You worked through the misses: that's how it sticks.":"")})}catch(e){}
/* stories: count lines read or heard, gloss the text */
const _cr48=ciRender;ciRender=function(){const C=CIS;const out=_cr48.apply(this,arguments);
  try{if(C&&C.phase==="q"&&!C._cnt48){C._cnt48=1;I48.lines+=(C.S.s||[]).length;save48()}
    if(C&&C.phase==="listen"&&C.text){view.querySelectorAll(".ci-line > span:last-child").forEach(wrap48);const pl=document.getElementById("ciPlay");if(pl)wordsBtn48(pl.parentElement,C.S.s||[])}}catch(e){console.warn(e)}return out};

/* ---- 2. lessons: notebook then a relaxed check; battles stay as optional arcade ---- */
const _st48=startTraining;window.HZarcade=lid=>_st48(lid);
const LSCN48={"24D":"f_air","12K":"comoasi","12B":"cafe","19A":"familia","19E":"restaurante","19G":"llamada","19F":"c_almuerzo","18F":"f_mesa","19C":"f_dinner","22D":"misa","22E":"f_pascua","22F":"f_qurbono","22G":"f_sobremesa","12E":"f_taxi","12I":"c_bazurto","12J":"c_lancha"};
startTraining=function(lid){if(!LBY[lid]||!ITEMS.some(it=>it.lid===lid))return _st48.apply(this,arguments);check48(lid)};
function check48(lid){const its=ITEMS.filter(it=>it.lid===lid);const sc0=it=>(st.seen[it.id]?1:0)+((typeof recallP==="function"&&recallP(it.id))||0);
  const pick8=shuffle(its).sort((a,b)=>sc0(a)-sc0(b)).slice(0,8);const Q=pick8.map(it=>{let q=null;try{q=makeQ(it,true,true)}catch(e){}return q&&q.opts&&q.opts.length>1?q:null}).filter(Boolean);
  if(Q.length<3)return _st48(lid);const C={lid,Q,i:0,first:{},again:new Set()};try{stopSpeak()}catch(e){}openScreen(()=>chkDraw48(C))}
function chkDraw48(C){const q=C.Q[C.i];if(!q)return C.onEnd?C.onEnd(C):chkEnd48(C);const l=LBY[C.lid]||{t:C.title||"Repaso"};
  view.innerHTML=`<div class="stack"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:14px">✍️ ${esc(l.t)}</h1><span class="chip">${Math.min(C.i+1,C.Q.length)}/${C.Q.length}</span></div>
   <div class="small muted">Comprobación tranquila · a relaxed check. No HP, nothing to lose. A miss shows you the answer and comes back once.</div>
   <div class="win"><b>${esc(strip47(q.q))}</b></div><div class="stack" style="gap:6px">${q.opts.map((o,j)=>`<button class="btn wide" data-c48="${j}" style="text-align:left;text-transform:none" lang="es">${esc(strip47(o.t))}</button>`).join("")}</div><div id="cf48"></div>
   <div class="row" style="gap:6px">${C.lid?`<button class="btn sm" id="nb48">📓 Libreta</button>`:""}<button class="btn sm" data-back>Salir · Leave</button></div></div>`;
  wireBack();{const nb=document.getElementById("nb48");if(nb)nb.onclick=()=>openBrief(C.lid)}
  const bs=[...view.querySelectorAll("[data-c48]")];try{bs[0].focus()}catch(e){}
  bs.forEach(b=>b.onclick=()=>{if(C.lock)return;C.lock=1;const j=+b.dataset.c48,ok=!!q.opts[j].ok,id=q.it.id;const firstTime=!(id in C.first);
    if(firstTime){C.first[id]=ok;try{record(id,ok)}catch(e){}if(ok&&C.heal&&st.w&&st.w[id]&&typeof heal==="function")try{heal(id)}catch(e){}}
    if(!ok&&!C.again.has(id)){C.again.add(id);try{C.Q.push(makeQ(q.it,true,true))}catch(e){}}
    try{ok?sfx.ok(1):sfx.no()}catch(e){}
    bs.forEach((y,m)=>{y.disabled=true;if(q.opts[m].ok)y.style.borderColor="#4ad991";else if(m===j)y.style.borderColor="#ff6b6b"});
    const right=q.opts.find(o=>o.ok);document.getElementById("cf48").innerHTML=`<div class="win stack" style="gap:4px;border-color:${ok?"#4ad991":"#f5c542"}!important"><b>${ok?"¡Eso!":"Así se dice:"}</b>${ok?"":`<div lang="es">${esc(strip47(right&&right.t))}</div>`}${q.why?`<div class="small">${esc(strip47(q.why))}</div>`:""}${!ok?`<div class="small muted">This one comes back at the end, and in your review.</div>`:""}<button class="btn gold wide" id="cn48">Siguiente</button></div>`;
    const n=document.getElementById("cn48");n.onclick=()=>{C.lock=0;C.i++;chkDraw48(C)};try{n.focus()}catch(e){}})}
function chkEnd48(C){const v=Object.values(C.first),acc=v.length?v.filter(Boolean).length/v.length:0,stars=acc>=.9?3:acc>=.7?2:1,l=LBY[C.lid];
  if(stars>(st.stars[C.lid]||0))st.stars[C.lid]=stars;try{st.day.wins++}catch(e){}gainXP(10+10*stars);save();const sk=LSCN48[C.lid],S=sk&&SCN[sk];
  view.innerHTML=`<div class="stack" style="text-align:center"><div class="lbl">${esc(l.t)}</div><h1 class="pix" style="font-size:16px;color:var(--gold)">Lección hecha</h1>
   <div style="display:flex;justify-content:center;gap:6px">${[0,1,2].map(i=>`<span style="font-size:28px">${i<stars?"⭐":"☆"}</span>`).join("")}</div>
   <p class="muted" style="margin:0">${v.filter(Boolean).length} of ${v.length} on the first try. The misses come back in your review, spaced out. Stars only show how it went; the next step is open either way.</p>
   ${S&&!(I48.scn[sk]||(st.prog&&st.prog.taught&&st.prog.taught[sk]))?`<button class="btn gold wide" id="ce48s">🎬 Úsalo: ${esc(S.title)}</button>`:""}
   <button class="btn ${S?"":"gold"} wide" id="ce48n">▶️ Siguiente paso</button>
   <button class="btn wide" id="ce48a">⚔️ Sparring / Clásico (opcional) · practice battle</button><button class="btn wide" data-back>Back to the barrio</button></div>`;
  wireBack();const g=(id,f)=>{const e=document.getElementById(id);if(e)e.onclick=f};g("ce48s",()=>startScene(sk));g("ce48n",()=>HZnext());g("ce48a",()=>_st48(C.lid));
  try{(document.getElementById("ce48s")||document.getElementById("ce48n")).focus()}catch(e){}}
/* scenes on the route right after the lesson they use; the gist check is named as what it is */
const _rn48=routeNodes;routeNodes=function(){const out=_rn48.apply(this,arguments);try{
    out.forEach(n=>{if(n.k==="gate")n.sub="Level up: route steps, Spanish lines taken in, gist check";if(n.k==="exam"){n.t="Chequeo de comprensión "+LVN[n.lv];n.sub="Gist check · retry anytime, nothing lost"}});
    Object.entries(LSCN48).forEach(([lid,key])=>{if(!SCN[key]||out.some(n=>n.id==="sc48_"+key))return;const i=out.findIndex(n=>n.k==="lesson"&&n.id===lid);if(i<0)return;const lv=out[i].lv;
      out.splice(i+1,0,{k:"scene",id:"sc48_"+key,lv,t:SCN[key].title,sub:"Escena · use it with real people",done:()=>!!(I48.scn[key]||(st.prog&&st.prog.taught&&st.prog.taught[key])),go:()=>startScene(key)})})}catch(e){console.warn(e)}return out};
RN=null;

/* ---- 4. levels from input ---- */
const LN48={1:150,2:500,3:1000,4:1400};
const linesTotal48=()=>(I48.lines||0)+Object.values((st.ops&&st.ops.ear&&st.ops.ear.v)||{}).reduce((a,v)=>a+(v.n||0),0);
const _cf48=curFL;if(I48.floor==null){try{I48.floor=_cf48()}catch(e){I48.floor=1}save48()}
function lvParts48(fl){const ns=nodes().filter(n=>n.lv===fl&&n.k!=="gate"&&n.k!=="exam");let d=0;ns.forEach(n=>{try{if(n.done())d++}catch(e){}});
  const ex=typeof examPass==="function"?!!examPass(fl):true;return{d,n:ns.length,stepsOK:ns.length?d/ns.length>=.9:true,lines:linesTotal48(),need:LN48[fl]||0,ex}}
const FC48={t:0,v:null,busy:false};
curFL=function(){if(FC48.busy)return FC48.v||I48.floor||1;const now=Date.now();if(FC48.v!=null&&now-FC48.t<1200)return FC48.v;FC48.busy=true;
  try{let fl=1;while(fl<5){const p=lvParts48(fl);if(p.stepsOK&&p.lines>=p.need&&p.ex)fl++;else break}FC48.v=Math.max(fl,I48.floor||1,(st.prog&&st.prog.placed)||0);FC48.t=now}
  catch(e){FC48.v=_cf48()}finally{FC48.busy=false}return FC48.v};
window.HZFL=curFL;
levelHow47=function(fl){try{if(fl>=5)return "Top level in the game. Keep the toast sharp and talk with people for real.";const p=lvParts48(fl),mk=b=>b?"✓":"·";
  return `Para subir a ${esc(LVN[fl+1])} · to move up:<br>${mk(p.stepsOK)} Pasos de tu ruta: ${p.d}/${p.n} (90%) · route steps<br>${mk(p.lines>=p.need)} Líneas en español entendidas: ${Math.min(p.lines,p.need)}/${p.need} · Spanish lines taken in (stories, scenes, Oído)<br>${mk(p.ex)} Chequeo de comprensión · gist check, retry anytime`}catch(e){return ""}};
const _ps48=progScreen47;progScreen47=function(){const r=_ps48.apply(this,arguments);try{const box=[...view.querySelectorAll(".win")].find(w=>/Tu crecimiento/.test(w.textContent));
    const tapN=Object.keys(I48.tap).length,scN=Object.keys(I48.scn).length;
    const html=`<div class="win stack" style="gap:6px"><b>Tu inmersión · Your input</b><div class="row" style="justify-content:space-between"><span>Líneas en español<br><span class="small muted">Spanish lines heard or read</span></span><b>${linesTotal48()}</b></div>
     <div class="row" style="justify-content:space-between"><span>Minutos escuchando<br><span class="small muted">Minutes of real voices</span></span><b>${Math.round(((st.ci&&st.ci.sec)||0)/60)}</b></div>
     <div class="row" style="justify-content:space-between"><span>Escenas vividas<br><span class="small muted">Conversations lived</span></span><b>${scN}</b></div>
     <div class="row" style="justify-content:space-between"><span>Palabras consultadas<br><span class="small muted">Words you looked up (they come back in review)</span></span><b>${tapN}</b></div></div>`;
    if(box)box.insertAdjacentHTML("beforebegin",html)}catch(e){}return r};
/* ---- 5. focus: one home screen, one ladder, rewards from learning ----
   Home shows the mission card, Hoy and the route; everything else folds under "Más". The HUD drops the XP rank, HP and
   hot streak (ILR is the level that matters). Combat perk picks retire, streaks no longer multiply XP, and the Golden
   Gremlin appears after a perfect field battle instead of by chance. */
document.head.insertAdjacentHTML("beforeend",`<style>#hRank,#hHot{display:none!important}.hz48c{display:none!important}</style>`);
try{Object.defineProperty(st,"perkPending",{get:()=>0,set:()=>{},enumerable:false,configurable:true})}catch(e){}
try{hotMult=()=>1}catch(e){}
window.HZgold48=()=>{if(I48.gold){I48.gold=0;save48();return true}return false};
const _eb48g=endBattle;endBattle=function(){const b=battle;const r=_eb48g.apply(this,arguments);try{if(b&&b.mode==="wild"&&!b.golden&&!b.ig){const fv=Object.values(b.firstTry||{});if(fv.length>=3&&fv.every(Boolean)&&!I48.gold){I48.gold=1;save48();setTimeout(()=>toast("✨ Perfect battle: a Golden Gremlin will show up in your next field battle."),600)}}}catch(e){}return r};
function focus48(){try{const tt=document.getElementById("todayTop"),card=document.getElementById("prog47");if(!tt)return;
  if(card&&tt.firstElementChild!==card)tt.insertBefore(card,tt.firstElementChild);
  const main=[...view.children].find(c=>c!==tt&&c.classList&&c.classList.contains("stack"));
  if(main&&(main.compareDocumentPosition(tt)&4))view.insertBefore(tt,main);
  const pbs=[...view.querySelectorAll("#pathBox")];pbs.slice(1).forEach(e=>e.remove());
  if(!main)return;main.classList.toggle("hz48c",!I48.more);const bar=document.getElementById("secBar");if(bar){bar.classList.toggle("hz48c",!I48.more);if(bar.compareDocumentPosition(main)&4)view.insertBefore(bar,main)}
  let m=document.getElementById("more48");if(!m){tt.insertAdjacentHTML("beforeend",`<button class="btn wide" id="more48" style="text-transform:none"></button>`);m=document.getElementById("more48")}
  m.textContent=I48.more?"➖ Menos · Less":"➕ Más · More: logros, estadísticas, temas, tienda, Cartagena, ajustes";
  m.onclick=()=>{I48.more=!I48.more;save48();focus48();if(I48.more)try{main.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){}}}catch(e){console.warn(e)}}
const _rm48=renderMenu;renderMenu=function(){const r=_rm48.apply(this,arguments);focus48();return r};

window.HZ48ok=true;
