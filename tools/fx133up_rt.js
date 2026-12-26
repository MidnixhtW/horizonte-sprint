/* fx133up runtime (s133): the upgrade loop (spec: reports/Upgrade systems research (s133).md). Loaded by tools/fx133up.js before
   </body>, after fx132pets, so its wrappers are outermost. Every rule is deterministic: no rolls, no rerolls, no timers, no decay.
   1. «Las mañas»: at Cariño 3 and again at 5 each pet learns one of two mañas, its own (24 pets × 4, no two alike). Two cards side by
      side with before ▶ after numbers, Ⓐ picks; always on, not a deck. Swap at El taller: $30 (the first swap per pet is free).
   2. «Antes ▶ Ahora»: every upgrade shows the numbers before and after (taller items, Cariño cookies, mañas, gear Mk, rods, max HP).
   3. «La tabla de Lucho»: one price curve for every upgrade, $30 × [2,4,7,11,16,22] fights, each tag says «≈ N peleas».
      Taller tiers $60 / $120 / $210; gear Mk II / Mk III by price band (upCost is wrapped, never rewritten); taller stages.
   4. «Callo»: items get better with use (10 and 35 uses): audio replays, the trick, HP, tumbao. Never more wrong options removed.
   5. «Rodaje»: Pandilla recruits grow at 15 and 40 wins by temperament; benched crew learn by watching (+1 per 3 partner wins).
   6. Fish tiers as materials, and «Cambalache» at Don Chepe: 3 spare fish of a tier → 1 of the next, always.
   7. «Ponerse al día»: a pet 2+ Cariño levels behind your best earns ×2 per fight and +1 per cookie.
   8. «El taller crece»: 4 stages, each a visible upgrade with a small permanent perk. No interest, no deadline.
   Cap: at most 2 wrong options removed per question from every source together, always leaving at least 1 wrong option.
   Hooks (chained, never replaced): answer, useItem, renderBattle, renderShop, gainXP; extension points HZpets132_ext,
   HZpandilla129_ext, HZshop132_ext. Rules: no random rolls, no typing, no tiles, no mic, no device TTS (recorded clips only).
   Names start with s133 / S133. State: st.s133. API: window.HZup133. Test hook: window.HZup133_test. */
(function(){
"use strict";
if(window.HZup133)return;
const S133={v:null,back:null,mana:null,ex:null,inst:false,capMsg:-1};
const s133Logged={};
const s133Log=(k,e)=>{if(s133Logged[k])return;s133Logged[k]=1;try{console.warn("fx133up: "+k,e||"")}catch(_){}};

/* ---------- helpers ---------- */
const s133Esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const s133Gl=en=>`<span class="hz-gl" data-l96="1">${s133Esc(en)}</span>`;
const s133Hash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const s133Day=()=>{try{if(typeof today==="function"){const d=today();if(d)return String(d)}}catch(_){}const n=new Date();return n.getFullYear()+"-"+(n.getMonth()+1)+"-"+n.getDate()};
const s133St=()=>{try{return typeof st!=="undefined"?st:null}catch(_){return null}};
const s133Bat=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const s133View=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}try{return document.getElementById("view")}catch(_){return null}};
const s133Save=()=>{try{save()}catch(_){}};
const s133Toast=t=>{try{toast(t)}catch(_){}};
const s133Pop=(t,c)=>{try{popText(t,c)}catch(_){}};
const s133Hud=()=>{try{updHud()}catch(_){}};
const s133Cash=()=>{try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}};
const s133MaxHP=()=>{try{return maxHP()}catch(_){return 999}};
const s133OdMax=()=>{try{return odMax()}catch(_){return 5}};
const s133Open=fn=>{try{openScreen(fn)}catch(_){try{fn()}catch(e){s133Log("open",e)}}};
const s133OnScr=()=>{try{const v=s133View();return !!(v&&!v.hidden&&v.querySelector&&v.querySelector("#s133Root"))}catch(_){return false}};
const s133Bus=p=>{try{if(window.HZbus&&HZbus.emit)HZbus.emit("s133",p)}catch(_){}};
const s133Pets=()=>window.HZpets132||null;
const s133PT=()=>window.HZpets132_test||null;
const s133Lv=k=>{try{return s133Pets().level(k)|0}catch(_){return 1}};
const s133Base=k=>{try{return s133Pets().base(k)}catch(_){return null}};
const S133_G={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"],LB:["LB","sh","L1"],RB:["RB","sh","R1"],DP:["✚","","✚"]};
const s133Chip=k=>{const g=S133_G[k]||[k,"",k],alt=window.HZPS;return `<span class="hz-b ${g[1]} s133pad" aria-hidden="true">${alt?g[2]:g[0]}</span>`};
const s133Hint=parts=>`<div class="s133hint s133pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${k.split("/").map(s133Chip).join("")} ${s133Esc(es)}</span>`).join("")}</div>`;
const s133Pl=(n,one,many)=>n+" "+(n===1?one:many);

/* ---------- saved state ---------- */
function s133S(){const T=s133St();let s;if(T){if(!T.s133||typeof T.s133!=="object")T.s133={};s=T.s133}else s=s133S._m||(s133S._m={});s.v=1;
  for(const k of ["mana","swaps","callo","obra","seen"])if(!s[k]||typeof s[k]!=="object")s[k]={};
  if(!s.rod||typeof s.rod!=="object")s.rod={};s.rod.n=s.rod.n|0;if(typeof s.rod.tinto!=="string")s.rod.tinto="";
  s.n=s.n|0;s.fishSwaps=s.fishSwaps|0;return s}

/* ================= 3. La tabla de Lucho: one price curve ================= */
const S133_T=[2,4,7,11,16,22],S133_FIGHT=30,S133_SWAP=30;
const s133Price=n=>S133_FIGHT*S133_T[Math.max(0,Math.min(S133_T.length-1,n|0))];
const s133Fights=pr=>Math.max(1,Math.ceil((+pr||0)/S133_FIGHT));
const s133Peleas=n=>n===1?"≈ 1 pelea":"≈ "+n+" peleas";
const s133Tag=pr=>[`$${pr} · ${s133Peleas(s133Fights(pr))}`,`$${pr} · about ${s133Pl(s133Fights(pr),"fight","fights")}`];
function s133Short(pr){const c=s133Cash();if(c>=pr)return null;const d=pr-c,n=s133Fights(d);return ["Te faltan $"+d+" · "+s133Peleas(n),"$"+d+" short · about "+s133Pl(n,"fight","fights")]}
const s133TagH=pr=>{const t=s133Tag(pr),sh=s133Short(pr);return `<div class="s133tag">🏷 ${s133Esc(t[0])}${s133Gl(t[1])}</div>`+(sh?`<div class="s133why">${s133Esc(sh[0])}${s133Gl(sh[1])}</div>`:"")};
/* gear Mk II / Mk III: the base upCost is wrapped: the band comes from the item's own price, the step from its Mk level */
function s133GearBand(k){try{const p=+GEAR[k].price||0;return p<250?0:p<600?1:3}catch(_){return null}}
function s133UpCost(k,base){let lv=1;try{lv=gLv(k)}catch(_){}const b=s133GearBand(k);if(b==null||lv>=3)return base!=null?base:(()=>{try{return upCost(k)}catch(_){return 0}})();return s133Price(b+lv-1)}

/* ---------- «Antes ▶ Ahora»: one renderer for every preview ---------- */
function s133Prev(ic,label,before,after,en){const up=typeof before==="number"&&typeof after==="number"?after-before:null;
  return `<div class="s133prev">${ic?ic+" ":""}${label?s133Esc(label)+": ":""}<b>${s133Esc(before)}</b> ▶ <b>${s133Esc(after)}</b>${up?` <span class="s133up">(${up>0?"▲ +":"▼ "}${up})</span>`:""}${en?s133Gl(en):""}</div>`}

/* ================= 1. Las mañas ================= */
/* contexts: when a maña works (battle state at that moment) */
const s133Q=b=>{try{return b&&Array.isArray(b.queue)?b.queue[b.i]:null}catch(_){return null}};
const s133Help=b=>!!(b&&((Array.isArray(b.removed)&&b.removed.length)||b.hook));
const s133In=b=>!!(b&&b.active!==false);
const S133_CTX={
 siempre:{es:"siempre",en:"always",f:()=>true},
 calle:{es:"en la calle",en:"in street fights",f:b=>s133In(b)&&b.mode==="wild"},
 jefe:{es:"con jefes",en:"against bosses",f:b=>s133In(b)&&b.mode==="boss"},
 cafe:{es:"en El Café",en:"in El Café reviews",f:b=>s133In(b)&&b.mode==="medic"},
 racha:{es:"en racha (3 o más)",en:"on a streak of 3+",f:b=>s133In(b)&&(b.combo|0)>=3},
 arranque:{es:"en las 3 primeras preguntas",en:"on the first 3 questions",f:b=>s133In(b)&&(b.i|0)<3},
 oido:{es:"de oído",en:"by ear: a line with a recorded clip, no Pista or Truco",f:b=>s133In(b)&&!s133Help(b)&&!!s133Clip(s133Q(b))},
 memoria:{es:"de memoria",en:"from memory: recall or reshaped questions, no Pista or Truco",f:b=>{const q=s133Q(b);return s133In(b)&&!s133Help(b)&&!!(q&&(q.recall||q.mirror))}}
};
/* op: mul (×n on the pet's own ability), add (+n to it), every (N−n on «every N»), or an extra on each right answer in that context:
   pay (+$n), xp (+n XP), od (+n tumbao charge), heal (+n HP). [c3A, c3B, c5A, c5B] per curated pet. */
const s133M=(es,en,ctx,op,n)=>({es,en,ctx,op,n});
const S133_MANA={
 rex:[s133M("Guardián de la cuadra","Block guardian","calle","add",1),s133M("Muralla pa' jefes","Boss wall","jefe","add",1),s133M("Oreja parada","Ears up","oido","od",1),s133M("Perro que no olvida","A dog never forgets","memoria","heal",3)],
 whiskers:[s133M("Gato callejero","Alley cat","calle","mul",1.4),s133M("Bigote de jefe","Boss whiskers","jefe","mul",1.4),s133M("Oído de gato","Cat's ear","oido","mul",1.5),s133M("Gato memorioso","Cat with a memory","memoria","mul",1.5)],
 goose:[s133M("Ganso bravo","Angry goose","calle","mul",1.4),s133M("Ganso estudioso","Studious goose","cafe","mul",1.4),s133M("Graznido al oído","A honk in your ear","oido","mul",1.5),s133M("Ganso que repasa","Goose that reviews","memoria","mul",1.5)],
 falcon:[s133M("Picada callejera","Street dive","calle","mul",1.4),s133M("Garra pa' jefes","Boss talons","jefe","mul",1.4),s133M("Oído de halcón","Hawk's ear","oido","mul",1.5),s133M("Ruta aprendida","A route learned by heart","memoria","mul",1.5)],
 eagle:[s133M("Cóndor de altura","High-flying condor","jefe","mul",1.4),s133M("Vuelo largo","Long flight","racha","mul",1.4),s133M("Viento al oído","Wind in your ear","oido","mul",1.5),s133M("Cóndor sabio","Wise condor","memoria","mul",1.5)],
 raven:[s133M("Guacamaya cazadora","Hunting macaw","calle","mul",1.4),s133M("Red en racha","Net on a streak","racha","mul",1.4),s133M("Guacamaya parlanchina","Chatty macaw","oido","xp",4),s133M("Guacamaya sabia","Wise macaw","memoria","pay",2)],
 bot:[s133M("Truco de esquina","Street-corner trick","calle","add",1),s133M("Truco pa' jefes","Boss trick","jefe","add",1),s133M("Parlante prendido","Speaker on","oido","xp",3),s133M("Disco duro","Hard drive","memoria","od",1)],
 parrot:[s133M("Loro de esquina","Street-corner parrot","calle","add",1),s133M("Loro aplicado","Diligent parrot","cafe","add",2),s133M("Loro afinado","In-tune parrot","oido","mul",1.5),s133M("Loro memorión","Parrot with a big memory","memoria","mul",1.5)],
 gallo:[s133M("Espuela de jefe","Boss spur","jefe","add",2),s133M("Canta temprano","Crows early","arranque","add",2),s133M("Cresta atenta","Alert comb","oido","mul",1.5),s133M("Gallo viejo","Old rooster","memoria","mul",1.5)],
 iguana:[s133M("Lengua rápida","Quick tongue","jefe","every",2),s133M("Iguana asoleada","Sunbathed iguana","jefe","heal",2),s133M("Oído de iguana","Iguana's ear","oido","pay",3),s133M("Iguana paciente","Patient iguana","memoria","xp",5)],
 tortuga:[s133M("Caparazón callejero","Street shell","calle","mul",1.4),s133M("Tortuga de El Café","El Café turtle","cafe","mul",1.4),s133M("Oído de mar","Sea ear","oido","mul",1.5),s133M("Memoria de tortuga","Turtle memory","memoria","mul",1.5)],
 perezoso:[s133M("Siesta larga","Long nap","siempre","add",5),s133M("Sueño ligero","Light sleeper","calle","pay",1),s133M("Ronquido musical","Musical snore","oido","xp",6),s133M("Sueña en español","Dreams in Spanish","memoria","pay",3)],
 titi:[s133M("Tití valiente","Brave tamarin","calle","heal",2),s133M("Tití de jefes","Boss tamarin","jefe","od",1),s133M("Tití orejón","Big-eared tamarin","oido","pay",1),s133M("Tití memorioso","Tamarin with a memory","memoria","xp",3)],
 burro:[s133M("Burro de carga","Pack donkey","calle","pay",2),s133M("Burro terco","Stubborn donkey","jefe","heal",3),s133M("Burro orejón","Big-eared donkey","oido","od",2),s133M("Burro que no se pierde","Donkey that never gets lost","memoria","xp",4)],
 pelicano:[s133M("Pico grande","Big beak","siempre","add",2),s133M("Pescador de pelea","Fighting fisherman","calle","xp",2),s133M("Oído de muelle","Pier ear","oido","pay",2),s133M("Memoria de pescador","Fisherman's memory","memoria","heal",2)],
 ponche:[s133M("Detallista","Thoughtful giver","siempre","add",1),s133M("Chigüiro guapo","Tough capybara","calle","od",1),s133M("Oreja de chigüiro","Capybara ear","oido","xp",5),s133M("Chigüiro que recuerda","Capybara that remembers","memoria","od",2)],
 canela:[s133M("Más charlas","More chats","siempre","add",1),s133M("Perrita brava","Feisty pup","jefe","pay",2),s133M("Oído de barrio","Barrio ear","oido","heal",2),s133M("Canela no olvida","Canela never forgets","memoria","xp",6)],
 neque:[s133M("Nariz fina","Fine nose","siempre","add",3),s133M("Ñeque escurridizo","Slippery agouti","calle","heal",3),s133M("Oído de monte","Bush ear","oido","xp",2),s133M("Ñeque que recuerda","Agouti that remembers","memoria","pay",1)],
 mariamulata:[s133M("Caminao de calle","Street strut","calle","mul",1.4),s133M("Tumbao de jefe","Boss swagger","jefe","mul",1.4),s133M("Silbido","Whistle","oido","xp",7),s133M("Paso aprendido","Learned step","memoria","heal",4)],
 colibri:[s133M("Colibrí callejero","Street hummingbird","calle","mul",1.4),s133M("Colibrí de jefes","Boss hummingbird","jefe","mul",1.4),s133M("Zumbido al oído","Buzz in your ear","oido","mul",1.5),s133M("Flor de memoria","Memory flower","memoria","mul",1.5)],
 babilla:[s133M("Mordida callejera","Street bite","calle","every",2),s133M("Mordida de jefe","Boss bite","jefe","every",2),s133M("Oído de ciénaga","Swamp ear","oido","pay",4),s133M("Babilla vieja","Old caiman","memoria","xp",8)],
 cangrejo:[s133M("Tenaza de oro","Golden claw","siempre","add",10),s133M("Cangrejo de playa","Beach crab","calle","pay",3),s133M("Oído de playa","Beach ear","oido","heal",5),s133M("Cangrejo que recuerda","Crab that remembers","memoria","pay",4)],
 lechuza:[s133M("Lechuza trasnochadora","Night owl","siempre","add",2),s133M("Lechuza callejera","Street owl","calle","xp",3),s133M("Oído de lechuza","Owl's ear","oido","mul",1.5),s133M("Lechuza sabia","Wise owl","memoria","mul",1.5)],
 tucan:[s133M("Pico de calle","Street beak","calle","mul",1.4),s133M("Pico de jefe","Boss beak","jefe","mul",1.4),s133M("Tucán cantor","Singing toucan","oido","heal",1),s133M("Pico que recuerda","A beak that remembers","memoria","mul",1.5)]
};
const S133_EXTRA={pay:1,xp:1,od:1,heal:1};
/* the ability, as a short number phrase [es, en] */
const s133S1=(n,a,b)=>n===1?a:b;
const S133_U={
 escudo:v=>[v+" "+s133S1(v,"golpe atajado","golpes atajados"),v+" "+s133S1(v,"hit","hits")+" blocked"],pesos:v=>["+$"+v+" por acierto","+$"+v+" per right answer"],
 xp:v=>["+"+v+"% de progreso","+"+v+"% progress"],golpe:v=>["+"+v+"% de daño","+"+v+"% damage"],plata:v=>["+"+v+"% de pesos","+"+v+"% pesos"],red:v=>["+"+v+"% con la red","+"+v+"% net chance"],
 truco:v=>["Truco en "+v+" "+s133S1(v,"pregunta","preguntas"),"Trick on "+v+" "+s133S1(v,"question","questions")],eco:v=>["+"+v+" de progreso al repetir","+"+v+" progress on the repeat"],
 tino:v=>["+"+v+" de zona crítica","+"+v+" critical zone"],candado:v=>["un candado cada "+v+" aciertos","a lock every "+v+" right answers"],
 calma:v=>["+"+v+" de progreso sin afán","+"+v+" progress when unhurried"],siesta:v=>["+$"+v+" en la primera pelea","+$"+v+" on the day's first fight"],
 pista:v=>["quita una en "+v+" "+s133S1(v,"pregunta","preguntas"),"removes one on "+v+" "+s133S1(v,"question","questions")],mandado:v=>["mandado nivel "+v,"errand level "+v],
 pesca:v=>["+"+v+" de zona verde","+"+v+" green zone"],regalo:v=>["+"+v+" de confianza por regalo","+"+v+" trust per gift"],
 charla:v=>[v+" "+s133S1(v,"charla","charlas")+" con +1",v+" "+s133S1(v,"talk","talks")+" with +1"],olfato:v=>["olfatea a "+v+" pasos","sniffs "+v+" steps out"],
 tumbao:v=>["+"+v+" ms de tumbao","+"+v+" ms swagger ring"],racha:v=>["+$"+v+" cada 5 de racha","+$"+v+" every 5 in a row"],
 mordida:v=>["mordida cada "+v+" aciertos","a bite every "+v+" right answers"],jefe:v=>["+$"+v+" por jefe","+$"+v+" per boss"],
 repaso:v=>["+"+v+" de progreso en El Café","+"+v+" progress in El Café"],memoria:v=>["+$"+v+" de memoria","+$"+v+" from memory"]
};
const S133_XU={pay:n=>["+$"+n+" por acierto","+$"+n+" per right answer"],xp:n=>["+"+n+" de progreso por acierto","+"+n+" progress per right answer"],
 od:n=>["+"+n+" "+s133S1(n,"carga","cargas")+" de tumbao por acierto","+"+n+" overdrive "+s133S1(n,"charge","charges")+" per right answer"],heal:n=>["+"+n+" de vida por acierto","+"+n+" HP per right answer"]};
const s133Cur=k=>{try{const b=s133Base(k);const R=s133PT();return b&&R?R.S132PT_BY[b]:null}catch(_){return null}};
const s133Set=k=>{const c=s133Cur(k);return c?S133_MANA[c.id]||null:null};
/* a value with one value-maña applied (integer abilities always gain at least 1) */
function s133Apply(m,v){if(m.op==="mul")return v>0?Math.max(v+1,Math.round(v*m.n)):v;if(m.op==="add")return v+m.n;if(m.op==="every")return v>0?Math.max(2,v-m.n):v;return v}
/* the picks of pet k: [{lvl:3|5, i, m}] */
function s133Picks(k){const P=s133S().mana[k],set=s133Set(k);if(!P||!set)return [];const out=[];
  if(P[0]===0||P[0]===1)out.push({lvl:3,i:P[0],m:set[P[0]]});if(P[1]===0||P[1]===1)out.push({lvl:5,i:P[1],m:set[2+P[1]]});return out}
/* the val extension: a maña changes the pet's own value while its context holds */
function s133Val(v,k){let out=v;const b=s133Bat();for(const p of s133Picks(k)){const m=p.m;if(S133_EXTRA[m.op])continue;const C=S133_CTX[m.ctx];let on=false;try{on=C.f(b)}catch(_){}if(on)out=s133Apply(m,out)}return out}
/* which choices are waiting: lvl 3 / 5 reached, nothing picked there yet */
function s133Pend(k){const lv=s133Lv(k),P=s133S().mana[k]||[];if(!s133Set(k))return [];const o=[];if(lv>=3&&P[0]!==0&&P[0]!==1)o.push(3);if(lv>=5&&P[1]!==0&&P[1]!==1)o.push(5);return o}
/* the effect line of a maña, before ▶ after, at the pet's level lv */
function s133Eff(k,m,lv){const c=s133Cur(k);if(!c)return null;const C=S133_CTX[m.ctx];
  if(S133_EXTRA[m.op]){const f=S133_XU[m.op],a=f(0),z=f(m.n);return {b:a[0],a:z[0],en:a[1]+" ▶ "+z[1]+" "+C.en,ctx:C}}
  const v=c.V[Math.max(1,Math.min(5,lv))-1],f=S133_U[c.ab]||(x=>[String(x),String(x)]),a=f(v),z=f(s133Apply(m,v));return {b:a[0],a:z[0],en:a[1]+" ▶ "+z[1]+" "+C.en,ctx:C}}
/* a signature for the duplicate check: value-mañas belong to the pet's own ability; extras stand alone */
const s133Sig=(ab,m)=>S133_EXTRA[m.op]?m.op+"|"+m.ctx+"|"+m.n:ab+"|"+m.op+"|"+m.ctx+"|"+m.n;
function s133Pick(k,lvl,i){const set=s133Set(k);if(!set||(i!==0&&i!==1)||(lvl!==3&&lvl!==5))return false;if(s133Lv(k)<lvl)return false;const s=s133S();
  const P=s.mana[k]=Array.isArray(s.mana[k])?s.mana[k]:[null,null];P[lvl===3?0:1]=i;s.n++;s133Save();s133Bus({ev:"mana",pet:k,lvl,pick:i});return true}
/* a swap: the first per pet is free, «Mesón nuevo» makes them all free */
const s133SwapPr=k=>(s133Obra("meson")||!(s133S().swaps[k]|0))?0:S133_SWAP;

/* the extras on a right answer: decided from the state before the answer, paid after it */
function s133XPre(b){const a=s133Act();if(!a||!b)return null;const out=[];for(const p of s133Picks(a.k)){const m=p.m;if(!S133_EXTRA[m.op])continue;let on=false;try{on=S133_CTX[m.ctx].f(b)}catch(_){}if(on)out.push(m)}return out.length?{k:a.k,ms:out}:null}
function s133XPay(b,x){if(!b||!x||b.lastOk!==true)return;for(const m of x.ms){
  if(m.op==="pay"){try{st.cash=(+st.cash||0)+m.n}catch(_){}b.cash=(b.cash||0)+m.n;s133Pop("🐾 "+m.es+": +$"+m.n,"var(--gold)")}
  else if(m.op==="xp"){try{gainXP(m.n)}catch(_){}b.xp=(b.xp||0)+m.n;s133Pop("🐾 "+m.es+": más progreso","var(--good)")}
  else if(m.op==="od"){b.od=Math.min(s133OdMax(),(b.od||0)+m.n);s133Pop("🐾 "+m.es+": +"+m.n+" tumbao","var(--sky)")}
  else if(m.op==="heal"){try{st.hp=Math.min(s133MaxHP(),(+st.hp||0)+m.n)}catch(_){}s133Pop("🐾 "+m.es+": +"+m.n+" vida","var(--good)")}}s133Hud()}
const s133Act=()=>{try{const p=st.pets;if(!p||!p.on)return null;return {k:p.on}}catch(_){return null}};

/* ================= 7. Ponerse al día ================= */
function s133Best(){try{return Math.max(1,...(st.pets.own||[]).map(s133Lv))}catch(_){return 1}}
const s133Behind=k=>s133Lv(k)<5&&s133Lv(k)<=s133Best()-2;
/* the pts extension: fights ×2 while catching up; cookies +1 while catching up, +1 with «La vitrina de herramientas» */
function s133Pts(n,k,why){if(why==="fight")return s133Behind(k)?n*2:n;if(why==="treat"||why==="label")return n+(s133Behind(k)?1:0)+(s133Obra("vitrina")?1:0);return n}
function s133LvUp(_d,k,l0,l1){if(!s133Set(k))return;if((l0<3&&l1>=3)||(l0<5&&l1>=5)){let nm=k;try{const c=s133Cur(k);nm=c?c.nom:k}catch(_){}
  s133Toast("🐾 ¡"+nm+" ya puede aprender una maña! Escógela en 🔧 El taller. · "+nm+" can learn a new trick: pick it in El taller.");s133Bus({ev:"pend",pet:k,lv:l1})}}

/* ================= 4. Callo ================= */
const S133_CALLO=[10,35];
const S133_CAL={
 coffee:{ic:"☕",es:"Tinto",c:[["+5 de vida más","+5 more HP"],["+1 carga de tumbao","+1 overdrive charge"]]},
 intel:{ic:"🔎",es:"Pista",c:[["suena el audio de la pregunta (si está grabada)","plays the question's recorded clip (when there is one)"],["también muestra el Truco","also shows the memory trick"]]},
 hook:{ic:"💡",es:"Truco",c:[["suena el audio de la pregunta (si está grabada)","plays the question's recorded clip (when there is one)"],["el Truco se queda una pregunta más","the trick stays one more question"]]},
 wingman:{ic:"🐕",es:"Xolo",c:[["la pregunta vuelve con su audio primero","the question comes back with its clip first"],["si la aciertas cuando vuelve: +5 de progreso","get it right when it comes back: +5 progress"]]}
};
const s133Callo=k=>{const n=s133S().callo[k]|0;return n>=S133_CALLO[1]?2:n>=S133_CALLO[0]?1:0};
function s133CalloAdd(k){const s=s133S(),c0=s133Callo(k);s.callo[k]=(s.callo[k]|0)+(s133Obra("piso")?2:1);const c1=s133Callo(k);
  if(c1>c0){const C=S133_CAL[k];s133Toast(C.ic+" Ya le cogiste el tiro "+(k==="intel"?"a la ":"al ")+C.es+": "+C.c[c1-1][0]+". · You've got the knack: "+C.c[c1-1][1]+".");s133Bus({ev:"callo",it:k,lv:c1})}return c1}
/* a recorded clip for the question itself, never the answer */
function s133Vm(){try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}}
function s133Clip(q){if(!q)return null;const vm=s133Vm(),c=[q.q];try{if(q.it)c.push(q.it.q)}catch(_){}for(const t of c){const k=t==null?"":String(t).trim();if(k&&vm[k])return k}return null}
function s133Play(q){const t=s133Clip(q);if(!t||!window.HZplaySeq)return false;setTimeout(()=>{try{window.HZplaySeq([t])}catch(_){}},300);return true}
function s133Trick(b,q){try{if(typeof LBY!=="undefined"&&q&&q.it&&LBY[q.it.lid]&&LBY[q.it.lid].mn){b.hook=true;return true}}catch(_){}return false}
function s133ItemFx(k,b,pre){const lv=s133CalloAdd(k);if(!b||!lv)return;const q=s133Q(b);let re=false;
  if(k==="coffee"){try{st.hp=Math.min(s133MaxHP(),(+st.hp||0)+5)}catch(_){}re=true;if(lv>=2)b.od=Math.min(s133OdMax(),(b.od||0)+1)}
  if(k==="intel"){s133Play(q);if(lv>=2&&s133Trick(b,q))re=true}
  if(k==="hook"){s133Play(q);if(lv>=2){let t=0;try{t=s133Pets().tier("hook")|0}catch(_){}b.s133tr={from:b.i+(t>=3?2:t),left:1}}}
  if(k==="wingman"){const nq=Array.isArray(b.queue)&&b.queue.length>pre.qlen?b.queue[b.queue.length-1]:null;if(nq){nq.s133aud=1;if(lv>=2)nq.s133xo=1}}
  if(re)try{renderBattle()}catch(_){}}

/* ---------- the giveaway cap: at most 2 wrong options gone per question, at least 1 always left ---------- */
const S133_CAP=2;
function s133RoomMax(q){if(!q||!Array.isArray(q.opts))return 0;const w=q.opts.filter(o=>!o.ok).length;return Math.max(0,Math.min(S133_CAP,w-1))}
function s133Room(b,q){const r=Array.isArray(b&&b.removed)?b.removed.length:0;return Math.max(0,s133RoomMax(q)-r)}
function s133Trim(b){const q=s133Q(b);if(!b||!q||!Array.isArray(b.removed))return 0;const mx=s133RoomMax(q);if(b.removed.length<=mx)return 0;const n=b.removed.length-mx;b.removed=b.removed.slice(0,mx);
  if(S133.capMsg!==b.i){S133.capMsg=b.i;s133Pop("🔎 Máximo "+S133_CAP+" opciones quitadas · 2 max","var(--sky)")}return n}
/* renderBattle, before the inner chain: the cap, Truco's extra question, Xolo's clip first */
function s133BPre(b){if(!b||b.phase!=="q")return;s133Trim(b);const q=s133Q(b);if(!q)return;
  if(b.s133tr&&b.s133tr.left>0&&b.i>b.s133tr.from){b.s133tr.left--;s133Trick(b,q)}
  if(q.s133aud===1){q.s133aud=2;s133Play(q)}}
function s133BPost(b){const v=s133View();if(!b||!v||!v.querySelector||b.phase!=="q")return;const q=s133Q(b);if(!q)return;s133Trim(b);
  if(s133Room(b,q)<=0){try{const f=v.querySelector("#bfocus");if(f)f.disabled=true}catch(_){}try{const p=v.querySelector('[data-it="intel"]');if(p)p.disabled=true}catch(_){}}}

/* ================= 5. Rodaje (La Pandilla) ================= */
const S133_RO=[15,40];
const S133_ROD={vacilon:[1,2,2],juicioso:[2,3,4],bullero:[4,8,12],sereno:[4,6,8],chismoso:[5,8,12],mamador:[1,1,1]};
const S133_RON=[["Recluta","Recruit"],["Curtido","Seasoned"],["Rodao","Veteran"]];
const s133Ro=m=>!m||m.pelao?0:(m.w|0)>=S133_RO[1]?2:(m.w|0)>=S133_RO[0]?1:0;
function s133RodAmt(d,m){if(!m||m.pelao||!S133_ROD[m.t])return d;const r=s133Ro(m);return r?S133_ROD[m.t][r]:d}
const S133_KEEP=["y el primer fallo no te rompe el combo","and your first miss keeps the combo"],S133_FREE=["y el primer tinto del día es gratis","and the day's first tinto is free"],S133_PLUS=["y el tinto da +2 de confianza","and the tinto gives +2 trust"];
/* the extra line per temperament and Rodaje step (index 1 Curtido, 2 Rodao) */
const S133_ROX={vacilon:[[],[],[S133_KEEP]],mamador:[[],[S133_FREE],[S133_FREE,S133_PLUS]]};
function s133RodPerk(d,m){const r=s133Ro(m),X=m&&S133_ROX[m.t];const add=X?X[r]:[];if(!add||!add.length)return d;return [d[0]+" · "+add.map(a=>a[0]).join(" · "),d[1]+" · "+add.map(a=>a[1]).join(" · ")]}
const s133PName=m=>{try{return window.HZpandilla129_test.p129mName(m)}catch(_){return m&&m.n||"tu compa"}};
function s133RodWin(_d,m,s){if(!m||!s||!Array.isArray(s.crew))return;const S=s133S();S.rod.n++;const ups=[];
  if(!m.pelao&&(m.w|0)-1<S133_RO[0]&&(m.w|0)>=S133_RO[0])ups.push([m,1]);if(!m.pelao&&(m.w|0)-1<S133_RO[1]&&(m.w|0)>=S133_RO[1])ups.push([m,2]);
  if(S.rod.n%3===0)for(const o of s.crew){if(!o||o.pelao||o.id===m.id)continue;const r0=s133Ro(o);o.w=(o.w|0)+1;const r1=s133Ro(o);if(r1>r0)ups.push([o,r1])}
  for(const [o,r] of ups){let pk=["",""];try{pk=window.HZpandilla129_test.p129perk(o)}catch(_){}s133Toast("🤝 "+s133PName(o)+" ya está "+S133_RON[r][0]+": "+pk[0]+" · "+S133_RON[r][1]+" now: "+pk[1]);s133Bus({ev:"rodaje",id:o.id,r})}
  s133Save()}
function s133RodTinto(tx,T,commit){try{const a=window.HZpandilla129&&HZpandilla129.active&&HZpandilla129.active();if(!a||a.pelao||a.t!=="mamador")return tx;const r=s133Ro(a);if(!r)return tx;
  const S=s133S(),o={pr:tx.pr,add:tx.add};if(S.rod.tinto!==s133Day())o.pr=0;if(r>=2)o.add=Math.max(o.add,2);if(commit&&o.pr===0)S.rod.tinto=s133Day();return o}catch(_){return tx}}
function s133RodCard(h,m){if(!m||m.pelao)return h;const r=s133Ro(m),w=m.w|0;let s="";
  if(r<2){const at=S133_RO[r],from=r?S133_RO[0]:0;s=`<span class="p129evo s133rod"><span class="p129bar"><i style="width:${Math.min(100,Math.round((w-from)/Math.max(1,at-from)*100))}%"></i></span>🏋 Rodaje: ${w}/${at} pa' ${S133_RON[r+1][0]}${s133Gl("Seasoning: "+w+"/"+at+" wins to "+S133_RON[r+1][1])}</span>`}
  else s=`<span class="p129tl s133rod">🏋 ${S133_RON[2][0]} 💪${s133Gl(S133_RON[2][1]+": fully grown")}</span>`;
  let act=null;try{act=window.HZpandilla129.state().act}catch(_){}
  if(act&&act!==m.id)s+=`<span class="p129tl s133rod">👀 Aprende mirando: +1 por cada 3 victorias de tu compa${s133Gl("Learns by watching: +1 for every 3 wins of your partner")}</span>`;
  return h+s}
/* Vacilón Rodao: the first miss in a street fight keeps the combo */
function s133Keep(b,pre){if(!b||!pre||b.lastOk!==false||b.mode!=="wild"||b.s133keep||!(pre.combo>0)||(b.combo|0)!==0)return false;
  let a=null;try{a=window.HZpandilla129.active()}catch(_){}if(!a||a.pelao||a.t!=="vacilon"||s133Ro(a)<2||b.p129m!==a.id)return false;
  b.combo=pre.combo;b.s133keep=1;s133Pop("😄 "+s133PName(a)+" te guardó el combo","var(--gold)");return true}

/* ================= 6. Fish as materials, and «Cambalache» ================= */
function s133FishApi(){try{const T=window.HZpesca129_test,P=window.HZpesca129;if(T&&Array.isArray(T.FISH)&&typeof T.S==="function")return {T,P}}catch(_){}return null}
function s133Bag(){const A=s133FishApi();if(!A)return null;try{const s=A.T.S();return s&&s.bag?s:null}catch(_){return null}}
/* spare = the same rule as Don Chepe: keep one of each, plus the one Tía Tachi's vitrina still needs */
function s133Spare(fid){try{const H=window.HZshop132_test;if(H&&typeof H.s132shSellable==="function")return H.s132shSellable(fid)|0}catch(_){}
  const A=s133FishApi(),F=s133Bag();if(!A||!F)return 0;const f=A.T.FISH.find(x=>x.id===fid);if(!f||f.k!=="pez")return 0;return Math.max(0,(F.bag[fid]|0)-1-((F.don&&F.don[fid])?0:1))}
const s133FishOf=t=>{const A=s133FishApi();return A?A.T.FISH.filter(f=>f.k==="pez"&&(f.t|0)===t):[]};
const s133SpareT=t=>s133FishOf(t).reduce((n,f)=>n+s133Spare(f.id),0);
/* the fish you get: the next-tier kind you have fewest of (ties: list order) */
function s133Target(t){const L=s133FishOf(t+1),F=s133Bag();if(!L.length||!F)return null;return L.slice().sort((a,c)=>((F.bag[a.id]|0)-(F.bag[c.id]|0))||(L.indexOf(a)-L.indexOf(c)))[0]}
function s133CanSwap(t){return t>=1&&t<=3&&s133SpareT(t)>=3&&!!s133Target(t)}
function s133SwapFish(t){if(!s133CanSwap(t))return null;const F=s133Bag(),L=s133FishOf(t);const give=[];let need=3;
  const order=L.map(f=>({f,n:s133Spare(f.id)})).filter(x=>x.n>0).sort((a,c)=>(c.n-a.n)||(L.indexOf(a.f)-L.indexOf(c.f)));
  for(const x of order){const k=Math.min(need,x.n);if(k>0){give.push([x.f.id,k]);need-=k}if(!need)break}if(need)return null;
  const tg=s133Target(t);for(const [id,k] of give)F.bag[id]=(F.bag[id]|0)-k;F.bag[tg.id]=(F.bag[tg.id]|0)+1;const s=s133S();s.fishSwaps++;s133Save();s133Bus({ev:"swapfish",t,got:tg.id});
  return {give,got:tg}}
function s133FishWhy(d,T){const t=(T&&T.fishT)|0;if(!t)return d;return ["Falta: 1 pescado de nivel "+t+" o más · en el espigón, o cambalache con Don Chepe.","Needs 1 fish of tier "+t+"+ · from the jetty, or a 3-for-1 swap with Don Chepe."]}
const S133_TN=["","común","de los buenos","raro","de leyenda"];
function s133SwapBtn(){if(!s133FishApi())return "";const n=[1,2,3].filter(s133CanSwap).length;
  return `<button class="btn wide" type="button" data-s133="fishv" data-pd130b="1" aria-label="Cambalache con Don Chepe: tres pescados por uno">🔄 Cambalache: 3 por 1${n?` (${n})`:""}${s133Gl("Swap 3 spare fish for 1 of the next tier")}</button>`}
function s133FishView(){const v=s133View();if(!v)return;S133.v="fish";const rows=[1,2,3].map(t=>{const sp=s133SpareT(t),tg=s133Target(t),ok=s133CanSwap(t);
    return `<button class="s133card s133fish" type="button" data-s133="fish" data-s133v="${t}" ${ok?"":"disabled"} aria-label="${s133Esc("Cambalache: 3 de nivel "+t+" por 1 de nivel "+(t+1))}">`+
     `<b>3 × 🐟 nivel ${t} ▶ 1 × ${tg?s133Esc(tg.ic||"🐟")+" "+s133Esc(tg.es):"🐟"} (nivel ${t+1})</b>${s133Gl("3 tier-"+t+" fish ▶ 1 tier-"+(t+1)+(tg?": "+tg.en:""))}`+
     `<span class="s133sm">🧺 De sobra: ${sp} de nivel ${t}${ok?"":" · faltan "+Math.max(0,3-sp)}${s133Gl("Spare: "+sp+(ok?"":" · "+Math.max(0,3-sp)+" more needed"))}</span></button>`}).join("");
  v.innerHTML=s133Root(s133Head("🔄 Cambalache con Don Chepe","A 3-for-1 swap at Don Chepe's stall")+
    `<div class="win s133say"><b>Don Chepe:</b> «Tres de los suyos por uno de los míos, mijo. Trato fijo, siempre.»${s133Gl("Three of yours for one of mine, son. A fixed deal, always.")}</div>`+
    `<div class="win small">Nunca se lleva el último de cada uno, ni el que le falta a la vitrina de Tía Tachi.${s133Gl("He never takes the last of a kind, nor the one Aunt Tachi's display case still needs.")}</div>`+
    `<div class="s133grid">${rows}</div>`+(S133.msg?`<div class="win small s133ok">${S133.msg}</div>`:"")+s133Hint([["DP","elige"],["A","cambia"],["B","volver"]]));
  S133.msg=null;s133Focus(".s133fish:not([disabled]),[data-s133=back]")}

/* ================= 8. El taller crece ================= */
const S133_OBRA=[
 {id:"meson",ic:"🪚",es:"Mesón nuevo",en:"A new workbench",n:2,fish:[2,1],perk:["Cambiar una maña sale gratis.","Swapping a pet's maña is free."]},
 {id:"vitrina",ic:"🧰",es:"La vitrina de herramientas",en:"The tool cabinet",n:3,fish:[2,2],perk:["Cada galleta da +1 de Cariño más.","Each cookie gives +1 more Cariño."]},
 {id:"piso",ic:"🪜",es:"El segundo piso",en:"The upstairs room",n:4,fish:[3,1],perk:["El callo sube el doble de rápido: cada uso cuenta 2.","Callo grows twice as fast: each use counts 2."]},
 {id:"letrero",ic:"🪧",es:"El letrero pintado",en:"The painted sign",n:5,fish:[3,1],perk:["Un letrero pintado en la puerta, y Lucho te dice «maestro».","A painted sign on the door, and Lucho calls you «maestro»."]}];
const S133_OBY={};S133_OBRA.forEach(o=>{S133_OBY[o.id]=o});
const s133Obra=id=>!!s133S().obra[id];
const s133OPr=o=>s133Price(o.n);
/* fish for a stage: spare ones of that tier or higher, lowest tier first */
function s133OFish(o){const A=s133FishApi();if(!A)return null;const L=A.T.FISH.filter(f=>f.k==="pez"&&(f.t|0)>=o.fish[0]).sort((a,c)=>(a.t-c.t)||(A.T.FISH.indexOf(a)-A.T.FISH.indexOf(c)));
  const take=[];let need=o.fish[1];for(const f of L){const k=Math.min(need,s133Spare(f.id));if(k>0){take.push([f.id,k]);need-=k}if(!need)break}return need?null:take}
function s133OCheck(id){const o=S133_OBY[id];if(!o)return {ok:false,why:["No existe.","Not a stage."]};if(s133Obra(id))return {ok:false,done:true,why:["Ya está hecho.","Already built."]};
  if(id!=="meson"&&!s133Obra("meson"))return {ok:false,why:["Primero el mesón nuevo.","The new workbench comes first."]};
  const pr=s133OPr(o);if(s133Cash()<pr)return {ok:false,why:s133Short(pr),pr};const f=s133OFish(o);
  if(!f)return {ok:false,why:["Falta: "+o.fish[1]+" "+s133S1(o.fish[1],"pescado","pescados")+" de nivel "+o.fish[0]+" o más · en el espigón, o cambalache con Don Chepe.","Needs "+o.fish[1]+" fish of tier "+o.fish[0]+"+ · from the jetty, or Don Chepe's swap."],pr};
  return {ok:true,pr,fish:f}}
function s133ODo(id){const c=s133OCheck(id);if(!c.ok)return null;const F=s133Bag();if(!F)return null;try{st.cash=Math.max(0,s133Cash()-c.pr)}catch(_){return null}
  for(const [fid,k] of c.fish)F.bag[fid]=(F.bag[fid]|0)-k;s133S().obra[id]=s133Day();s133Save();s133Hud();s133Bus({ev:"obra",id,pr:c.pr});return {id,pr:c.pr}}
function s133ObraTab(){const done=S133_OBRA.filter(o=>s133Obra(o.id)).length;
  let h=`<div class="win s133say"><b>Maestro Lucho:</b> «Este local está viejito, mijo. Si me ayuda, lo vamos arreglando poquito a poquito, sin afán.»${s133Gl("This place is old, son. If you help me, we'll fix it up little by little, no rush.")}</div>`+
   `<div class="win small">🏗 Obra: ${done}/${S133_OBRA.length} · sin intereses, sin fecha límite, nada se pierde.${s133Gl("Building: "+done+"/"+S133_OBRA.length+" · no interest, no deadline, nothing is lost.")}</div><div class="s132ptgrid">`;
  for(const o of S133_OBRA){const c=s133OCheck(o.id),pr=s133OPr(o);
    h+=`<div class="s132ptcard${c.done?" on":""}" data-s133o="${o.id}"><div class="s132ptic" aria-hidden="true">${o.ic}</div><div class="s132ptct"><b>${s133Esc(o.es)}</b>${s133Gl(o.en)}`+
     `<div><span class="s132ptk">Te da:</span> ${s133Esc(o.perk[0])}${s133Gl(o.perk[1])}</div>`+
     (c.done?`<div class="s132ptnx">✔ Hecho${s133Gl("Built")}</div>`:
      `<div class="s133sm">Materiales: ${o.fish[1]} × 🐟 nivel ${o.fish[0]}+${s133Gl("Materials: "+o.fish[1]+" fish, tier "+o.fish[0]+"+")}</div>`+s133TagH(pr)+
      `<div class="s132ptbtns"><button class="btn gold" type="button" data-s133="obra" data-s133v="${o.id}" aria-label="${s133Esc("Construir "+o.es+", $"+pr)}" ${c.ok?"":"disabled"}>🏗 Construir · $${pr} ${s133Chip("A")}${s133Gl("Build")}</button></div>`+
      (!c.ok&&c.why&&!(c.why[0]||"").startsWith("Te faltan")?`<div class="s132ptwhy">${s133Esc(c.why[0])}${s133Gl(c.why[1])}</div>`:""))+`</div></div>`}
  return h+`</div>`}
function s133Head132(h){const done=S133_OBRA.filter(o=>s133Obra(o.id));if(!done.length)return h;const top=done[done.length-1];
  return h+`<div class="win small s133obra">${top.ic} ${s133Esc(top.es)} · obra ${done.length}/${S133_OBRA.length}${s133Obra("letrero")?" · 🪧 «Taller de Maestro Lucho y su aprendiz»":""}${s133Gl("Workshop stage "+done.length+"/"+S133_OBRA.length+(s133Obra("letrero")?" · the painted sign is up":""))}</div>`+
   (s133Obra("letrero")?`<div class="win s133say"><b>Maestro Lucho:</b> «¡Bienvenido, maestro! Este taller ya es tan suyo como mío.»${s133Gl("Welcome, maestro! This workshop is as much yours as mine now.")}</div>`:"")}

/* ================= 2. previews inside El taller ================= */
const S133_IT={coffee:[["+15 de vida","+25 de vida","+35 de vida","vida llena"],[0,1,2,3],"tumbao"],intel:[[1,2,3,4],"preguntas"],hook:[[1,2,3,3]],wingman:[[0,1,1,2]]};
function s133ItemPrev(k,t){if(t>=3)return "";const I=S133_IT[k];
  if(k==="coffee")return s133Prev("☕","Vida",I[0][t],I[0][t+1],"HP: "+["+15 HP","+25 HP","+35 HP","full HP"][t]+" ▶ "+["+15 HP","+25 HP","+35 HP","full HP"][t+1])+s133Prev("⚡","Tumbao",I[1][t],I[1][t+1],"Overdrive charges");
  if(k==="intel")return s133Prev("🔎","Preguntas con Pista",I[0][t],I[0][t+1],"Questions covered by one Pista");
  if(k==="hook")return s133Prev("💡","Preguntas con Truco",I[0][t],I[0][t+1],"Questions the trick stays")+(t===2?`<div class="s133sm">y quita una mala en cada una (máximo 2 por pregunta)${s133Gl("and removes one wrong option on each (2 max per question)")}</div>`:"");
  if(k==="wingman")return s133Prev("🐕","Menos malas al volver",I[0][t],I[0][t+1],"Fewer wrong options when it comes back");return ""}
function s133CalloH(k){const C=S133_CAL[k];if(!C)return "";const n=s133S().callo[k]|0,lv=s133Callo(k);
  if(lv>=2)return `<div class="s133callo">✋ Callo 2/2 · ${s133Esc(C.c[0][0])} · ${s133Esc(C.c[1][0])}${s133Gl("Knack maxed: "+C.c[0][1]+"; "+C.c[1][1])}</div>`;
  const at=S133_CALLO[lv],from=lv?S133_CALLO[0]:0;
  return `<div class="s133callo">✋ Callo ${n}/${at} <span class="s132ptbar" aria-hidden="true"><i style="width:${Math.round((n-from)/(at-from)*100)}%"></i></span> · al ${at}: ${s133Esc(C.c[lv][0])}${s133Gl("Knack "+n+"/"+at+" uses · at "+at+": "+C.c[lv][1]+(lv?" (now: "+C.c[0][1]+")":""))}</div>`}
function s133ItemCard(h,k){try{const R=s133PT();const t=R.s132ptS().it[k]|0;let x=s133ItemPrev(k,t);
    if(t<3){const T=R.S132PT_ITEMS[k].tiers[t];x+=s133TagH(T.pr);if(T.fish){const A=s133FishApi(),sp=A?A.T.FISH.find(f=>f.k==="pez"&&(f.t|0)>=(T.fishT|0)&&s133Spare(f.id)>0):null;
      x+=`<div class="s133sm">🐟 Material: 1 pescado de nivel ${T.fishT|0||1}+ ${sp?"✔":"· en el espigón, o cambalache con Don Chepe"}${s133Gl("Material: 1 fish, tier "+(T.fishT|0||1)+"+"+(sp?" (you have one)":" · from the jetty, or Don Chepe's swap"))}</div>`}}
    x+=s133CalloH(k);return h.replace(/<\/div><\/div>$/,x+"</div></div>")}catch(e){s133Log("itemCard",e);return h}}
function s133PetCard(h,k){try{const R=s133PT();const c=s133Cur(k);const lv=s133Lv(k);let x="";const nx=R.s132ptNext(k);
    if(nx){const per=s133Pts(3,k,"label"),n=Math.ceil(nx.need/per);x+=s133Prev("❤","Cariño",lv,nx.lv,"Cariño "+lv+" ▶ "+nx.lv+": "+n+(n===1?" cookie":" cookies")+" or "+nx.need+" fights").replace("</div>",` <span class="s133sm">· ${n} ${s133S1(n,"galleta","galletas")} o ${nx.need} ${s133S1(nx.need,"pelea","peleas")}</span></div>`);
      if(c){const f=S133_U[c.ab];if(f){const a=f(c.V[lv-1]),z=f(c.V[nx.lv-1]);x+=s133Prev("🐾","",a[0],z[0],a[1]+" ▶ "+z[1])}}}
    if(s133Behind(k))x+=`<div class="s133catch">🐾 Se está poniendo al día: ×2 por pelea y +1 por galleta.${s133Gl("Catching up: ×2 per fight and +1 per cookie.")}</div>`;
    const set=s133Set(k);if(set){const P=s133S().mana[k]||[];
      for(const [lvl,j] of [[3,0],[5,1]]){const pi=P[j];
        if(lv<lvl){x+=`<div class="s133sm">🔒 Cariño ${lvl}: aprende una maña (escoges entre dos).${s133Gl("Cariño "+lvl+": learns a maña (you pick one of two).")}</div>`;break}
        if(pi===0||pi===1){const m=set[(lvl===3?0:2)+pi];x+=`<div class="s133mana">✨ Maña ${lvl}: <b>${s133Esc(m.es)}</b> · ${s133Esc(S133_CTX[m.ctx].es)}${s133Gl("Trick "+lvl+": "+m.en+" · "+S133_CTX[m.ctx].en)}`+
          ` <button class="btn sm" type="button" data-s133="mana" data-s133v="${s133Esc(k)}|${lvl}" data-pd130b="1" aria-label="${s133Esc("Cambiar la maña "+lvl)}">🔄 Cambiar${s133Gl("Swap")}</button></div>`}
        else x+=`<div class="s132ptbtns"><button class="btn gold" type="button" data-s133="mana" data-s133v="${s133Esc(k)}|${lvl}" aria-label="${s133Esc("Escoger la maña de Cariño "+lvl)}">🐾 Escoger maña · Cariño ${lvl} ${s133Chip("A")}${s133Gl("Pick a trick")}</button></div>`}}
    return h.replace(/<\/div><\/div>$/,x+"</div></div>")}catch(e){s133Log("petCard",e);return h}}

/* ---------- the maña choice: two cards side by side ---------- */
function s133ManaOpen(k,lvl){const set=s133Set(k);if(!set||s133Lv(k)<lvl)return false;let back=null;try{back=s133PT().S132PT.back}catch(_){}
  S133.mana={k,lvl,back,res:null};s133Open(s133ManaView);return true}
function s133ManaView(){const v=s133View(),M2=S133.mana;if(!v||!M2)return;S133.v="mana";const k=M2.k,lvl=M2.lvl,set=s133Set(k),c=s133Cur(k),P=(s133S().mana[k]||[])[lvl===3?0:1];
  const has=P===0||P===1,pr=has?s133SwapPr(k):0,nm=c?c.nom:k;
  let h=s133Head("🐾 La maña de "+nm+" · Cariño "+lvl,nm+"'s trick · Cariño "+lvl);
  if(M2.res){const m=set[(lvl===3?0:2)+M2.res.i];h+=`<div class="win s133say"><b>Maestro Lucho:</b> «¡Listo! ${s133Esc(nm)} ya se sabe esa maña.»${s133Gl("Done! "+nm+" knows that trick now.")}</div>`+
    `<div class="win small s133ok">✔ ${s133Esc(m.es)} · ${s133Esc(S133_CTX[m.ctx].es)}${s133Gl(m.en+" · "+S133_CTX[m.ctx].en)}</div>`+
    `<button class="btn wide gold" type="button" data-s133="back" aria-label="Listo">Listo ${s133Chip("A")}${s133Gl("Done")}</button>`;v.innerHTML=s133Root(h);return s133Focus("[data-s133=back]")}
  h+=`<div class="win s133say"><b>Maestro Lucho:</b> «${has?"¿Le cambio la maña a este animalito? Usted decide.":"Este animalito ya está listo pa' aprender una maña. ¿Cuál le enseñamos?"}»${s133Gl(has?"Shall I change this little one's trick? Your call.":"This little one is ready for a trick. Which one do we teach it?")}</div>`;
  h+=`<div class="s133two">`+[0,1].map(i=>{const m=set[(lvl===3?0:2)+i],e=s133Eff(k,m,lvl),cur=has&&P===i;
    return `<button class="s133card s133pick${cur?" on":""}" type="button" data-s133="pick" data-s133v="${i}" ${cur?"disabled":""} aria-label="${s133Esc((i?"B":"A")+": "+m.es+", "+e.b+" a "+e.a+", "+e.ctx.es)}">`+
      `<span class="s133ab">${i?"B":"A"}</span><b>${s133Esc(m.es)}</b>${s133Gl(m.en)}<span class="s133ctx">📍 ${s133Esc(e.ctx.es)}</span>`+
      `<span class="s133prev"><b>${s133Esc(e.b)}</b> ▶ <b>${s133Esc(e.a)}</b></span>${s133Gl(e.en)}`+
      (cur?`<span class="s133sm">✔ La que tiene ahora${s133Gl("Its current trick")}</span>`:has?`<span class="s133sm">${pr?"Cambiarla: $"+pr+" · "+s133Peleas(s133Fights(pr)):"Cambiarla: gratis"}${s133Gl(pr?"Swap: $"+pr:"Swap: free")}</span>`:"")+`</button>`}).join("")+`</div>`;
  h+=`<div class="win small">Siempre activa, sin mazo: una maña por nivel.${has?"":" Se puede cambiar después en El taller (la primera vez, gratis)."}${s133Gl("Always on, no deck: one trick per level."+(has?"":" You can swap it later at El taller (the first swap is free)."))}</div>`;
  if(has&&pr&&s133Cash()<pr){const sh=s133Short(pr);h+=`<div class="s133why">${s133Esc(sh[0])}${s133Gl(sh[1])}</div>`}
  h+=s133Hint([["DP","elige"],["A","escoge"],["B","volver"]]);v.innerHTML=s133Root(h);s133Focus(".s133pick:not([disabled])")}
function s133ManaPick(i){const M2=S133.mana;if(!M2||M2.res)return false;const k=M2.k,lvl=M2.lvl,P=(s133S().mana[k]||[])[lvl===3?0:1],has=P===0||P===1;
  if(has){if(P===i)return false;const pr=s133SwapPr(k);if(s133Cash()<pr)return false;return s133ExStart("swap",{k,lvl,i,pr})}
  if(!s133Pick(k,lvl,i))return false;M2.res={i};try{sfx.rank()}catch(_){}s133ManaView();return true}
function s133ManaBack(){const M2=S133.mana;S133.mana=null;S133.v=null;try{const R=s133PT();R.s132ptOpenTaller(M2?M2.back:null,"pets",M2?M2.k:null);return}catch(_){}try{openScreen(renderMenu)}catch(_){}}

/* ---------- the short Spanish exchange (swap, building): a miss gets a gentle recast and still completes ---------- */
const S133_FR={
 swap:[["sw_cambio","¿Le cambio la maña, mijo?","Shall I change its trick, son?","Sí, maestro, cámbiesela, por favor.",["Sí, cámbiala ya, viejo.","Sí, cámbieme el animalito."]],
  ["sw_cual","¿Y entonces cuál maña quiere que aprenda?","So which trick do you want it to learn?","La otra, maestro, por favor.",["La otra, dámela ya.","Yo quiero aprender a nadar."]]],
 obra:[["ob_arranca","¿Entonces arrancamos con la obra, mijo?","So do we start the building work, son?","Sí, maestro, arranquemos.",["Sí, arranca tú solo.","No, gracias, ya comí."]],
  ["ob_pesca","¿Y me trajo el pescado pa' los trabajadores?","And did you bring me the fish for the workers?","Sí, maestro, aquí lo tiene.",["Sí, aquí lo tienes, viejo.","No, el pescado es pa' mi mamá."]]]
};
const S133_OK=[["¡Eso, mijo! Así se habla.","That's it, son! Now you're talking."],["¡Ajá, así mismo! Ya se lo hago.","Right, exactly! I'll do it now."]];
const s133Re=r=>["Tranquilo, mijo. Mejor así: «"+r+"». Ya se lo hago.","Easy, son. Better like this: «"+r+"». I'll do it now."];
function s133Frame(kind){const s=s133S(),L=S133_FR[kind];const last=s.seen["fr:"+kind];const pool=L.length>1?L.filter(f=>f[0]!==last):L;const f=pool[s.n%pool.length];
  const opts=[{t:f[3],ok:true}].concat(f[4].map(t=>({t,ok:false}))).map(o=>[s133Hash(f[0]+":"+o.t+":"+s.n),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  return {fid:f[0],line:f[1],en:f[2],right:f[3],opts}}
function s133ExStart(kind,ctx){const fr=s133Frame(kind);S133.ex={kind,ctx,fr,pick:null,res:null,t0:Date.now()};s133Open(s133ExView);return true}
function s133ExPick(i){const E=S133.ex;if(!E||E.pick!=null||!E.fr.opts[i])return null;const ok=!!E.fr.opts[i].ok,s=s133S();E.pick=i;E.ok=ok;s.seen["fr:"+E.kind]=E.fr.fid;s.n++;
  try{if(window.HZbr90&&HZbr90.ans)HZbr90.ans("s133:"+E.fr.fid,2,ok,"cold",E.fr.opts.length)}catch(_){}
  try{if(window.HZbus&&HZbus.emit)HZbus.emit("p122",{mod:"taller",pillar:"calle",ok,ms:Date.now()-E.t0,chunk:E.fr.right,dialect:"costeno",said:false,kind:"cold"})}catch(_){}
  if(E.kind==="swap"){const c=E.ctx;let paid=false;if(s133Cash()>=c.pr){try{st.cash=s133Cash()-c.pr;paid=true}catch(_){}}
    if(paid&&s133Pick(c.k,c.lvl,c.i)){s.swaps[c.k]=(s.swaps[c.k]|0)+1;E.res={pr:c.pr};s133Bus({ev:"swap",pet:c.k,lvl:c.lvl,pr:c.pr})}}
  else if(E.kind==="obra")E.res=s133ODo(E.ctx.id);
  try{ok?sfx.ok(1):sfx.tap()}catch(_){}try{if(E.res&&E.res.pr)sfx.cash()}catch(_){}s133Hud();s133Save();s133ExView();return ok}
function s133ExView(){const v=s133View(),E=S133.ex;if(!v||!E)return;S133.v="ex";const fr=E.fr;
  const what=E.kind==="swap"?"🔄 Cambiar la maña":"🏗 "+S133_OBY[E.ctx.id].es;
  let h=s133Head(what,E.kind==="swap"?"Swap the trick":"Build: "+S133_OBY[E.ctx.id].en)+`<div class="win s133say"><b>Maestro Lucho:</b> «${s133Esc(fr.line)}»${s133Gl(fr.en)}</div>`;
  if(E.pick==null){h+=`<div class="s132ptk">Tú respondes:${s133Gl("You answer:")}</div><div class="s133opts" role="group" aria-label="Respuestas">`+
    fr.opts.map((o,i)=>`<button class="btn wide s133opt" type="button" data-s133="opt" data-s133v="${i}" aria-label="${s133Esc(o.t)}">${s133Esc(o.t)}</button>`).join("")+`</div>`+
    s133Hint([["DP","elige"],["A","responde"],["B","volver sin pagar"]]);v.innerHTML=s133Root(h);return s133Focus(".s133opt")}
  const re=E.ok?S133_OK[s133S().n%S133_OK.length]:s133Re(fr.right);
  h+=`<div class="win s133res ${E.ok?"ok":"re"}">${E.ok?"✔":"↺"} «${s133Esc(fr.opts[E.pick].t)}»</div><div class="win s133say"><b>Maestro Lucho:</b> «${s133Esc(re[0])}»${s133Gl(re[1])}</div>`;
  if(E.res){if(E.kind==="swap"){const m=s133Set(E.ctx.k)[(E.ctx.lvl===3?0:2)+E.ctx.i];h+=`<div class="win small s133ok">✔ ${s133Esc(m.es)} · ${s133Esc(S133_CTX[m.ctx].es)}${E.res.pr?" · −$"+E.res.pr:" · gratis"}${s133Gl(m.en+(E.res.pr?" · paid $"+E.res.pr:" · free"))}</div>`}
    else{const o=S133_OBY[E.ctx.id];h+=`<div class="win small s133ok">${o.ic} ✔ ${s133Esc(o.es)}: ${s133Esc(o.perk[0])}${s133Gl(o.en+": "+o.perk[1])}</div>`}}
  else h+=`<div class="win small">No se pudo: ya no te alcanza.${s133Gl("Couldn't do it: not enough any more.")}</div>`;
  h+=`<button class="btn wide gold" type="button" data-s133="exdone" aria-label="Listo">Listo ${s133Chip("A")}${s133Gl("Done")}</button>`;v.innerHTML=s133Root(h);s133Focus("[data-s133=exdone]")}
function s133ExBack(){const E=S133.ex;S133.ex=null;if(!E)return;if(E.kind==="swap"){if(S133.mana&&!E.res)return s133Open(s133ManaView);return s133ManaBack()}
  try{const R=s133PT();R.S132PT.tab="obra";R.s132ptOpenTaller(R.S132PT.back,"obra",null)}catch(_){}}

/* ---------- my screens: frame, back, keys ---------- */
const s133Head=(t,en)=>`<div class="row s133top"><h1 class="pix" style="font-size:15px">${s133Esc(t)}${s133Gl(en)}</h1><span class="cashpill">$${s133Cash()}</span>`+
  `<button class="btn sm" type="button" data-s133="back" aria-label="Volver · back">◀ Volver ${s133Chip("B")}${s133Gl("Back")}</button></div>`;
const s133Root=inner=>`<div class="stack s133 hz-nogl" id="s133Root">${inner}</div>`;
function s133Focus(sel){const v=s133View();setTimeout(()=>{try{const e=v&&v.querySelector&&(v.querySelector(sel)||v.querySelector("[data-s133]"));if(e&&e.focus)e.focus({preventScroll:false})}catch(_){}},40)}
function s133Back(){if(S133.v==="ex")return s133ExBack();if(S133.v==="mana")return s133ManaBack();
  if(S133.v==="fish"){S133.v=null;try{if(window.HZshop132&&HZshop132.sell)return HZshop132.sell()}catch(_){}}try{toWorld()}catch(_){}}
function s133Click(e){const t=e&&e.target&&e.target.closest?e.target.closest("[data-s133]"):null;if(!t||t.disabled)return;const a=t.getAttribute("data-s133"),val=t.getAttribute("data-s133v");
  const inTaller=!!(t.closest&&t.closest("#s132ptRoot")),inShop=!!(t.closest&&t.closest("#s132shRoot")),inMe=!!(t.closest&&t.closest("#s133Root"));if(!inTaller&&!inShop&&!inMe)return;
  e.preventDefault&&e.preventDefault();e.stopPropagation&&e.stopPropagation();
  if(a==="back")return s133Back();
  if(a==="mana"){const [k,l]=String(val).split("|");return s133ManaOpen(k,+l)}
  if(a==="pick")return s133ManaPick(+val);
  if(a==="opt")return s133ExPick(+val);
  if(a==="exdone")return s133ExBack();
  if(a==="obra"){const c=s133OCheck(val);if(c.ok)return s133ExStart("obra",{id:val});return}
  if(a==="fishv"){S133.v="fish";return s133Open(s133FishView)}
  if(a==="fish"){const r=s133SwapFish(+val);if(r){const n=r.give.reduce((x,g)=>x+g[1],0);S133.msg=`✔ ${n} × 🐟 ▶ ${s133Esc(r.got.ic||"🐟")} ${s133Esc(r.got.es)}${s133Gl("Swapped for "+r.got.en)}`;try{sfx.cash()}catch(_){}}return s133FishView()}}
function s133Key(e){try{if(!s133OnScr()||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key;let used=false;
  if(k==="Escape"){s133Back();used=true}
  else if(S133.v==="ex"&&S133.ex&&S133.ex.pick==null&&k&&k.length===1){const j="abc123".indexOf(k.toLowerCase());if(j>=0&&S133.ex.fr.opts[j%3]){s133ExPick(j%3);used=true}}
  if(used){e.preventDefault&&e.preventDefault();e.stopImmediatePropagation&&e.stopImmediatePropagation()}}catch(_){}}

/* ---------- gear Mk in «Equipo y estilo»: the table price, a preview, and our own buy (the base price list is left alone) ---------- */
const s133Pct=v=>Math.round(+(v*100).toFixed(6))+"%",s133Int=v=>String(Math.round(+v.toFixed(6)));
const S133_GFX={atk:["daño","damage",s133Pct],def:["defensa","defence",s133Int],crit:["crítico","critical",s133Pct],
 cash:["pesos","pesos",s133Pct],xp:["progreso","progress",s133Pct],time:["tiempo","time",s133Int],find:["$ por acierto","$ per right answer",s133Int],
 cap:["red","net",s133Pct],res:["aguante","resistance",s133Pct]};
function s133GearPrev(k){try{const G=GEAR[k],lv=gLv(k);if(!G||lv>=3)return null;const e=Object.entries(G.fx||{}).find(([a])=>a==="block"||S133_GFX[a]);if(!e)return null;const [a,v]=e;
  if(a==="block")return [`ataja ${lv} ▶ ${lv+1}`,`blocks ${lv} ▶ ${lv+1}`];const U=S133_GFX[a],s0=1+.5*(lv-1),s1=1+.5*lv;return [`${U[0]} +${U[2](v*s0)} ▶ +${U[2](v*s1)}`,`${U[1]} +${U[2](v*s0)} ▶ +${U[2](v*s1)}`]}catch(_){return null}}
function s133GearBuy(k){let lv=1;try{lv=gLv(k)}catch(_){return false}if(lv>=3)return false;const pr=s133UpCost(k);if(s133Cash()<pr){const sh=s133Short(pr);s133Toast("🔧 "+sh[0]+" · "+sh[1]);return false}
  try{st.cash=s133Cash()-pr;st.gear.lv[k]=lv+1}catch(_){return false}let nm=k;try{nm=gname(k)}catch(_){}
  s133Toast("🔧 ¡Listo! "+nm+" ya tiene su mejora. · Upgraded.");s133Pop("¡MEJORADO!","var(--gold)");s133Save();try{sfx.cash()}catch(_){}s133Hud();s133Bus({ev:"gear",k,lv:lv+1,pr});
  try{renderShop()}catch(_){}return true}
function s133Shop(){const v=s133View();if(!v||!v.querySelectorAll)return;v.querySelectorAll('[data-buy^="u:"]').forEach(btn=>{const k=String(btn.getAttribute("data-buy")).slice(2);let lv=1;try{lv=gLv(k)}catch(_){return}
    if(lv>=3)return;const pr=s133UpCost(k),p=s133GearPrev(k),mk=["","","Mk II","Mk III"][lv+1],t=s133Tag(pr),can=s133Cash()>=pr;
    btn.innerHTML=`${mk}${p?" · "+s133Esc(p[0]):""} · ${s133Esc(t[0])}${s133Gl(mk+(p?" · "+p[1]:"")+" · "+t[1])}`;btn.disabled=!can;btn.classList.toggle("gold",can);
    btn.setAttribute("aria-label",mk+(p?", "+p[0]:"")+", $"+pr);btn.onclick=ev=>{try{ev&&ev.preventDefault&&ev.preventDefault()}catch(_){}s133GearBuy(k)}})}

/* ---------- rods (Don Chepe): before ▶ after numbers in the card text ---------- */
function s133Rods(){try{const B=window.HZshop132_test&&HZshop132_test.S132SH_BY;if(!B)return;
  if(B.canafibra&&!B.canafibra.__s133){B.canafibra.__s133=1;B.canafibra.d=["Para siempre: cuando pica, +0 ▶ +150 ms, y la zona verde +0 ▶ +3 puntos.","Permanent: bite window +0 ▶ +150 ms, green zone +0 ▶ +3 points."]}
  if(B.canaespigon&&!B.canaespigon.__s133){B.canaespigon.__s133=1;B.canaespigon.d=["Para siempre, en vez de la caña de fibra: +150 ▶ +300 ms cuando pica, y la zona verde +3 ▶ +6 puntos.","Permanent, replaces the fibreglass rod: +150 ▶ +300 ms, green zone +3 ▶ +6 points."]}}catch(e){s133Log("rods",e)}}

/* ---------- the taller prices: La tabla de Lucho, and tier-2+ fish for the top tiers ---------- */
function s133Prices(){const R=s133PT();if(!R||!R.S132PT_ITEMS)return false;for(const k of Object.keys(R.S132PT_ITEMS)){const L=R.S132PT_ITEMS[k].tiers;
  L.forEach((T,i)=>{T.pr=s133Price(i);if(T.fish&&i===2)T.fishT=2})}return true}

/* ---------- style: 12 px minimum at 1280x800, 44 px targets, visible focus ---------- */
function s133Css(){try{if(document.getElementById("s133css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s133css">
.s133{font-size:14px}.s133 .hz-gl,.s133prev .hz-gl,.s133mana .hz-gl,.s133callo .hz-gl,.s133catch .hz-gl,.s133tag .hz-gl,.s133why .hz-gl,.s133rod .hz-gl,.s133sm .hz-gl,.s133obra .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s133 .btn,.s133card,.s133opt{min-height:44px}.s133top{justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.s133two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.s133grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px}
.s133card{display:flex;flex-direction:column;gap:5px;align-items:flex-start;text-align:left;padding:10px 12px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;cursor:pointer}
.s133card.on{border-color:#6fcf73}.s133card[disabled]{opacity:.75;cursor:default}.s133ab{font-weight:700;color:#2a1700;background:#e9b23c;border-radius:6px;padding:1px 8px;font-size:13px}
.s133ctx{font-size:13px;color:#9fd3ff}.s133prev{font-size:14px}.s133prev b{color:#ffe7a8}.s133up{font-size:13px;color:#9fe3a0}
.s133sm{font-size:13px;opacity:.9}.s133why{font-size:13px;color:#f3c98b}.s133tag{font-size:13px;color:#ffe7a8}.s133callo,.s133catch,.s133mana{font-size:13px}
.s133catch{color:#9fe3a0}.s133ok{border:2px solid #6fcf73}.s133opts{display:flex;flex-direction:column;gap:6px}.s133opt{text-align:left;font-size:15px}
.s133res.ok{border:2px solid #6fcf73}.s133res.re{border:2px dashed #e9b23c}.s133say{display:flex;flex-direction:column;gap:3px}.s133rod{display:block}
.s133 button:focus-visible,[data-s133]:focus-visible{outline:3px solid #ffd166;outline-offset:2px}
.s133hint{display:flex;gap:12px;flex-wrap:wrap;font-size:13px;opacity:.9}body:not([data-input=pad]) .s133pad{display:none!important}
</style>`)}catch(_){}}

/* ================= install: extension points and wrappers, chained onto whatever is current ================= */
function s133Ext(name,o){const H=window[name]&&typeof window[name]==="object"?window[name]:(window[name]={});
  for(const k of Object.keys(o)){const prev=H[k],mine=o[k];H[k]=typeof prev==="function"?function(d,...a){const r=prev.call(this,d,...a);return mine.call(this,r===undefined?d:r,...a)}:mine}}
function s133Install(){if(S133.inst)return;S133.inst=true;s133S();
  if(!s133Prices())s133Log("HZpets132_test missing: taller prices unchanged");
  try{const R=s133PT();if(R&&Array.isArray(R.S132PT_TABS)&&!R.S132PT_TABS.some(t=>t[0]==="obra"))R.S132PT_TABS.push(["obra","🏗 El local","The workshop"])}catch(_){}
  /* s147: El taller opens on the first tab with something in it. 🐾 Mascotas is a dead end until you own a pet, so with no pet it opens on 🧰 Objetos; a tab you pick yourself is kept as before */
  try{const R=s133PT(),P=R&&R.S132PT;if(P&&!P.__tab147){let v=null;const pets=()=>{try{return((st.pets&&st.pets.own)||[]).length>0}catch(_){return false}};
    let ut=false;document.addEventListener("click",e=>{try{if(e.target&&e.target.closest&&e.target.closest('[data-s132pt="tab"]')){ut=true;setTimeout(()=>{ut=false},0)}}catch(_){}},true);
    /* the menu button and the shop link ask for "pets" by default; with no pet that is ignored unless you are already inside El taller (or you clicked the tab yourself) */
    Object.defineProperty(P,"tab",{configurable:true,enumerable:true,get(){return v||(pets()?"pets":"items")},set(x){if(x==="pets"&&!pets()&&!ut&&!document.querySelector(".s132pttabs")){v=null;return}v=!x||x===(pets()?"pets":"items")?null:x}});P.__tab147=1}}catch(_){}
  s133Ext("HZpets132_ext",{val:(v,k)=>s133Val(v,k),pts:(n,k,why)=>s133Pts(n,k,why),lvup:(d,k,l0,l1)=>{s133LvUp(d,k,l0,l1);return d},cutRoom:(n,b,q)=>Math.min(n,s133Room(b,q)),
    petCard:(h,k)=>s133PetCard(h,k),itemCard:(h,k)=>s133ItemCard(h,k),fishWhy:(d,T)=>s133FishWhy(d,T),upCost:(c,k)=>s133UpCost(k,c),tab:(d,t)=>t==="obra"?s133ObraTab():d,head:h=>s133Head132(h)});
  s133Ext("HZpandilla129_ext",{amt:(d,m)=>s133RodAmt(d,m),perk:(d,m)=>s133RodPerk(d,m),win:(d,m,s)=>{s133RodWin(d,m,s);return d},tinto:(tx,T,c)=>s133RodTinto(tx,T,c),card:(h,m)=>s133RodCard(h,m)});
  s133Ext("HZshop132_ext",{sellExtra:h=>h+s133SwapBtn()});
  s133Rods();
  if(typeof answer==="function"&&!answer.__s133){const f=answer;answer=function(k){const b=s133Bat();let pre=null;
      try{if(b&&b.phase==="q"&&Array.isArray(b.queue))pre={b,i:b.i,combo:b.combo|0,x:s133XPre(b),q:b.queue[b.i]}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre&&b.phase!=="q"){s133XPay(b,pre.x);s133Keep(b,pre);
        if(b.lastOk===true&&pre.q&&pre.q.s133xo===1){pre.q.s133xo=2;try{gainXP(5)}catch(_){}b.xp=(b.xp||0)+5;s133Pop("🐕 Xolo con callo: más progreso","var(--good)")}}}catch(e){s133Log("answer",e)}return r};answer.__s133=1}else if(typeof answer!=="function")s133Log("answer missing");
  if(typeof useItem==="function"&&!useItem.__s133){const f=useItem;useItem=function(k){const b=s133Bat();let pre=null;
      try{pre={n:(st.items&&st.items[k])|0,qlen:b&&Array.isArray(b.queue)?b.queue.length:0}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre&&b&&S133_CAL[k]&&((st.items[k]|0)<pre.n))s133ItemFx(k,b,pre)}catch(e){s133Log("useItem",e)}return r};useItem.__s133=1}else if(typeof useItem!=="function")s133Log("useItem missing");
  if(typeof renderBattle==="function"&&!renderBattle.__s133){const f=renderBattle;renderBattle=function(){const b=s133Bat();try{s133BPre(b)}catch(e){s133Log("bpre",e)}
      const r=f.apply(this,arguments);try{s133BPost(b)}catch(e){s133Log("bpost",e)}return r};renderBattle.__s133=1}
  if(typeof renderShop==="function"&&!renderShop.__s133){const f=renderShop;renderShop=function(){const r=f.apply(this,arguments);try{s133Shop()}catch(e){s133Log("shop",e)}return r};renderShop.__s133=1}
  if(typeof gainXP==="function"&&!gainXP.__s133){const f=gainXP;gainXP=function(){let h0=null;try{h0=s133MaxHP()}catch(_){}const r=f.apply(this,arguments);
      try{const h1=s133MaxHP();if(h0!=null&&h1>h0)setTimeout(()=>s133Toast("❤ Vida máx. "+h0+" ▶ "+h1+" · Max HP up"),900)}catch(_){}return r};gainXP.__s133=1}
  try{document.addEventListener("click",s133Click,true);addEventListener("keydown",s133Key,true)}catch(_){}
  s133Css()}
try{s133Install()}catch(e){s133Log("install",e)}

/* ---------- API and test hook ---------- */
window.HZup133={state:()=>s133S(),price:s133Price,table:()=>S133_T.slice(),upCost:k=>s133UpCost(k),mana:k=>s133Picks(k).map(p=>({lvl:p.lvl,i:p.i,es:p.m.es})),
  pending:s133Pend,callo:s133Callo,obra:s133Obra,swapBtn:s133SwapBtn,openMana:s133ManaOpen,openFish:()=>{S133.v="fish";s133Open(s133FishView)}};
window.HZup133_test={S133,S133_T,S133_MANA,S133_CTX,S133_U,S133_XU,S133_EXTRA,S133_CAL,S133_CALLO,S133_ROD,S133_RO,S133_OBRA,S133_FR,S133_CAP,S133_IT,
  s133S,s133Price,s133Fights,s133Tag,s133Short,s133UpCost,s133GearBand,s133GearPrev,s133GearBuy,s133Prev,s133Apply,s133Picks,s133Val,s133Pend,s133Eff,s133Sig,s133Pick,s133SwapPr,
  s133XPre,s133XPay,s133Best,s133Behind,s133Pts,s133LvUp,s133Callo,s133CalloAdd,s133Clip,s133ItemFx,s133RoomMax,s133Room,s133Trim,s133BPre,s133BPost,
  s133Ro,s133RodAmt,s133RodPerk,s133RodWin,s133RodTinto,s133RodCard,s133Keep,s133Spare,s133SpareT,s133Target,s133CanSwap,s133SwapFish,s133FishWhy,s133SwapBtn,s133FishView,
  s133Obra,s133OCheck,s133ODo,s133ObraTab,s133Head132,s133ItemPrev,s133ItemCard,s133PetCard,s133ManaOpen,s133ManaView,s133ManaPick,s133ManaBack,s133Frame,s133ExStart,s133ExPick,
  s133ExView,s133ExBack,s133Back,s133Click,s133Key,s133Shop,s133Rods,s133Prices,s133Install};
})();
