/* fx164a runtime (s164 «Una sola vida»): one HP rule for every fight. Loaded by tools/fx164a.js before </body>.
   1  Damage per miss is a share of max HP: boss 25 %, elite 30 %, every other real fight 15 % (enraged bosses x1.25).
      Easing (HZease164a): during the first 7 campaign days, or while the Brújula's struggle mode is on, a miss costs 40 % of that.
      Fresh player (27 HP, 2 escudo): boss 7 per miss, KO on the 5th miss; eased 3 per miss, KO on the 10th.
      Model (misses requeued, P(KO) for a boss needing 8 / 10 / 12 right answers): 60 % learner eased 9 / 19 / 31 %,
      75 % learner eased 0 / 1 / 2 %; uneased 60 % learner 43 / 60 / 74 %, 75 % learner 8 / 15 / 23 %.
   2  ONE shield pool, «Escudo», refilled at the start of every real fight and spent before HP: gear and perk «menos daño» points,
      aguante, elemental guard (10 % = 1 point), +3 against a foe your charm counters, plus one whole hit each for a «block» (armour,
      pet), the Pito de árbitro and the Escapulario del Carmen. Capped at 45 % of max HP. A skill shield used mid-fight adds one hit.
      The guardian-angel revive (a bought boost) stays as it was.
   3  Gear is sidegrades: every weapon / armour / charm in a slot has the same budget and price, with a different trade-off
      (pick 1 of N per slot). Texts are rebuilt from the real numbers, Spanish first (HZgd164a / HZfx164a feed the translator).
   4  A loss pays nothing: XP earned in a real fight is held until it ends (so no mid-fight level-up, care package or rare drop),
      and on a knockout the fight's XP, pesos, items and looks are taken back. Learning credit (FSRS, FP) is untouched.
   5  The KO screen: «Informe de la pelea», one gold button («Reintentar», which starts at full HP), «Repetir los fallos» opens the
      calm review (no HP), no XP or pesos lines, honest copy. The world HUD is refreshed so it matches st.hp.
   6  In battle: the counter stays put after a miss, «−N vida» next to the bar, the miss panel is cut to verdict + right line + one
      short why («Casi» only for a near miss: same word root or one small change), the voice bubble gets its English line back.
   7  Las Tierras: a miss costs vida (HZtzMiss164a: 15 %, boss 25 %, same easing) and «✗ Casi» only for near misses.
   No timers, no chance, no network. */
(function(){
if(window.HZ164aok)return;
const E164a=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const B164a=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const MH164a=()=>{try{return Math.max(1,maxHP())}catch(_){return 27}};
const real164a=b=>!!(b&&!b.safe&&(b.atk|0)>0&&b.mode!=="medic"&&b.mode!=="train");
const hud164a=()=>{try{if(typeof updHud==="function")updHud()}catch(_){}};

/* ---------- 1. easing + damage ---------- */
const EASE164a=.4,SHARE164a={boss:.25,elite:.3,other:.15},CAPF164a=.45;
function cpDay164a(){try{const t=window.HZcampana124&&HZcampana124.today();return t&&t.day?t.day|0:0}catch(_){return 0}}
window.HZease164a=function(){const why=[];const d=cpDay164a();if(d>0&&d<=7)why.push("dia");try{if(st.br90&&st.br90.sup)why.push("calma")}catch(_){}
  return {f:why.length?EASE164a:1,why}};
window.HZdmg163a=function(b){b=b||B164a()||{};const s=b.mode==="boss"?(b.elite?SHARE164a.elite:SHARE164a.boss):SHARE164a.other;
  return Math.max(1,Math.round(MH164a()*s*(b.enraged?1.25:1)*HZease164a().f))};
window.HZtzMiss164a=function(f,Z,mh){const s=f&&f.boss?SHARE164a.boss:SHARE164a.other;const d=Math.max(1,Math.round((mh|0||100)*s*HZease164a().f));
  Z.hp=Math.max(0,(Z.hp|0)-d);return d};

/* ---------- 2. one shield pool ---------- */
const gearOn164a=k=>{try{return Object.values((st.gear&&st.gear.eq)||{}).includes(k)}catch(_){return false}};
window.HZescCap164a=()=>Math.max(1,Math.round(MH164a()*CAPF164a));
window.HZag163a=function(){const b=B164a();let g={};try{g=fx()}catch(_){}const D=window.HZdmg163a(b);
  const pts=Math.max(0,(g.def|0)+(g.time|0)+Math.round((g.res||0)*10));let hits=Math.max(0,g.block|0);
  if(gearOn164a("whistle"))hits++;try{if(st.relics&&Array.isArray(st.relics.on)&&st.relics.on.includes("carmen"))hits++}catch(_){}
  let ctr=0;try{if(typeof elemBonus==="function"&&elemBonus()>1)ctr=3}catch(_){}
  const cap=window.HZescCap164a(),raw=pts+ctr+hits*D,v=Math.min(cap,raw);
  if(b&&b.active&&real164a(b)){b.esc164a={pts,ctr,hits,raw,cap,D};b._carmen=1;b._pito163a=1;b.blocked=999}
  return v};
window.HZtake163a=function(b,d){d=Math.max(0,d|0);if(!b)return d;const a=Math.min(Math.max(0,b.ag163a|0),d);b.ag163a=(b.ag163a|0)-a;b.soak164a=a;return d-a};
window.HZmiss164a=function(b,gf){const D=window.HZdmg163a(b);
  if(b.shield){b.shield=false;b.ag163a=(b.ag163a|0)+D;b.agMax163a=Math.max(b.agMax163a|0,b.ag163a)}
  const dmg=window.HZtake163a(b,D),soak=b.soak164a|0;
  st.hp=Math.max(0,(st.hp|0)-dmg);
  if(st.hp<=0&&st.boost&&st.boost.revive>0){st.boost.revive--;st.hp=Math.ceil(MH164a()/2);
    setTimeout(()=>{try{popText("Ángel de la guarda","var(--sky)");toast("Tu ángel de la guarda te devuelve media vida. · Your guardian angel brings back half your health.")}catch(_){}},300)}
  b.dmg164a={i:b.i,hp:dmg,esc:soak};
  try{save()}catch(_){}
  setTimeout(()=>{try{popText(dmg?"−"+dmg+" vida":"🛡️ ¡Aguantaste!",dmg?"var(--bad)":"var(--sky)")}catch(_){}},50);
  setTimeout(()=>{try{if(window.HZhit84)HZhit84(false,dmg,false)}catch(_){}},0);
  try{const w=document.querySelector(".wrap");if(w){w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake")}}catch(_){}
  hud164a()};

/* ---------- 3. gear sidegrades with honest bilingual text ---------- */
const EL164a={fire:["🔥","Fuego"],water:["💧","Agua"],earth:["🌿","Tierra"],air:["🌪️","Aire"]};
const STY164a={
  /* weapons: same budget, four trade-offs */
  wF:{atk:.3},wP:{atk:.15,crit:.03},wE:{atk:.15,def:3},wS:{atk:.15,xp:.15},
  /* armour */
  aE:{def:5},aG:{def:2,atk:.12},aS:{def:2,xp:.12},aB:{def:2,cash:.12},aR:{def:2,cap:.15},
  /* charms */
  cX:{xp:.25},cC:{cash:.25},cK:{crit:.03},cXC:{xp:.12,cash:.12},cN:{cap:.2},cF:{find:2},cT:{time:5},cXD:{xp:.12,def:2},cAX:{atk:.08,xp:.12},cW:{},cB:{}};
const MAP164a={pen:"wP",binder:"wS",laser:"wP",wrench:"wE",clip:"wE",goldafh:"wS",saber:"wF",stapler:"wF",multitool:"wP",lmr:"wE",wands:"wP",crashbar:"wF",baton:"wE",stylus:"wS",plasma:"wF",excalibur:"wS",railgun:"wF",
  belt:"aB",vest:"aE",mopp:"aE",exo:"aG",apecs:"aS",plate:"aE",shield:"aE",kneepads:"aG",eyepro:"aG",pcu:"aS",goretex:"aB",lpu:"aE",ghillwrap:"aR",iotv:"aS",bombarmor:"aE",aegis:"aE",
  quantum:"cXC",stim:"cK",coin:"cC",star:"cX",whistle:"cW",tags:"cK",patch:"cN",shades:"cXC",cmsaf:"cXC",rabbitfoot:"cF",compass:"cB",creedcard:"cXD",guidonpin:"cAX",oldtags:"cX",gremwhistle:"cN",bronzestar:"cC",hourglass:"cT",coinset:"cXC",chiefstar:"cK"};
const PRICE164a={weapon:240,armor:240,charm:200};
const pct=v=>Math.round(v*100);
function parts164a(f){const es=[],en=[];if(f.atk){es.push("+"+pct(f.atk)+"% de daño");en.push("+"+pct(f.atk)+"% damage")}
  if(f.crit){es.push("zona de crítico más ancha");en.push("a wider critical zone")}
  const sh=(f.def|0)+(f.time|0)+Math.round((f.res||0)*10);if(sh){es.push("+"+sh+" de aguante en cada pelea");en.push("+"+sh+" stamina every fight")}
  if(f.block){es.push("+"+f.block+" golpe atajado por pelea");en.push("+"+f.block+" blocked hit per fight")}
  if(f.xp){es.push("+"+pct(f.xp)+"% de progreso");en.push("+"+pct(f.xp)+"% progress")}
  if(f.cash){es.push("+"+pct(f.cash)+"% de pesos");en.push("+"+pct(f.cash)+"% pesos")}
  if(f.find){es.push("+$"+f.find+" por acierto");en.push("+$"+f.find+" per right answer")}
  if(f.cap){es.push("la red pide "+pct(f.cap)+"% menos de aciertos");en.push("+"+pct(f.cap)+"% capture chance")}
  return [es,en]}
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):s;
const GD164a={};
function gearText164a(k,g){if(k==="whistle")return ["Ataja un golpe entero en cada pelea (va a tu aguante).","Blocks one whole hit every fight (it goes into your stamina)."];
  if(k==="compass")return ["Una vez por pelea, desde la tercera pregunta, te descarta una respuesta mala.","Once per fight, from the 3rd question on, it rules out one wrong answer."];
  const [es,en]=parts164a(g.fx||{});return [cap1(es.join(", "))+".",cap1(en.join(", "))+"."]}
function remap164a(){try{if(typeof GEAR!=="object")return;Object.keys(GEAR).forEach(k=>{const g=GEAR[k],sty=MAP164a[k];if(!g||!sty||!STY164a[sty])return;
    g.fx=Object.assign({},STY164a[sty]);if(PRICE164a[g.slot])g.price=PRICE164a[g.slot];
    let [es,en]=gearText164a(k,g);const e=EL164a[g.el];if(e){es+=" Contra "+e[0]+" "+e[1]+": +3 de aguante y 18% más de daño.";en+=" Against "+e[0]+" "+e[1]+" foes: +3 stamina and +18% damage."}
    g.d=en;g.d164a=es;GD164a[en]=es});
  if(typeof PERKS==="object"&&PERKS){if(PERKS.def){PERKS.def.d="+1 de aguante en cada pelea · +1 stamina every fight"}if(PERKS.time){PERKS.time.d="+1 de aguante en cada pelea · +1 stamina every fight"}}}catch(e){}}
remap164a();
window.HZgear164a={MAP:MAP164a,STY:STY164a,PRICE:PRICE164a,remap:remap164a};
window.HZgd164a=function(t){t=String(t||"");const m=t.match(/^(.*?)( Upgrade: \+50% more\.)?$/);const es=GD164a[m[1]];return es?es+(m[2]?" Mejora: +50% más.":""):null};
const FXR164a=[[/^\+(\d+)% damage$/,"+$1% de daño"],[/^wider crits$/,"zona de crítico más ancha"],[/^\+(\d+) stamina$/,"+$1 de aguante"],[/^stamina max (\d+) per fight$/,"aguante máx. $1 por pelea"],
  [/^\+(\d+) blocked hits?$/,"+$1 golpe atajado"],[/^\+(\d+)% pesos$/,"+$1% de pesos"],[/^\+(\d+)% XP$/,"+$1% de progreso"],[/^\+\$(\d+) per right answer$/,"+$$$1 por acierto"],
  [/^\+(\d+)% capture chance$/,"la red pide $1% menos de aciertos"]];
window.HZfx164a=function(t){const ps=String(t||"").split(" · "),out=[];for(const p of ps){const r=FXR164a.find(x=>x[0].test(p));if(!r)return null;out.push(p.replace(r[0],r[1]))}return out.join(" · ")};
if(typeof fxText==="function"){fxText=function(f){f=f||{};const t=[];if(f.atk)t.push("+"+pct(f.atk)+"% damage");if(f.crit)t.push("wider crits");
  const sh=(f.def|0)+(f.time|0)+Math.round((f.res||0)*10);if(sh)t.push("+"+sh+" stamina");if(f.block)t.push("+"+f.block+" blocked hit"+(f.block>1?"s":""));
  if(f.cash)t.push("+"+pct(f.cash)+"% pesos");if(f.xp)t.push("+"+pct(f.xp)+"% XP");if(f.find)t.push("+$"+f.find+" per right answer");if(f.cap)t.push("+"+pct(f.cap)+"% capture chance");
  if(sh||f.block)t.push("stamina max "+window.HZescCap164a()+" per fight");
  return t.length?t.join(" · "):"No bonuses yet. La Tienda sells gear and pets."}}

/* ---------- 4. a loss pays nothing (XP held until the fight ends) ---------- */
if(typeof gainXP==="function"){const f=gainXP;gainXP=function(n){const b=B164a();if(b&&b.active&&real164a(b)&&(+n||0)>0){b.xpHeld164a=(b.xpHeld164a||0)+(+n);return}return f.apply(this,arguments)}}
if(typeof startBattle==="function"){const f=startBattle;startBattle=function(cfg){const pre={cash:st.cash|0,items:Object.assign({},st.items||{}),look:((st.look&&st.look.own)||[]).slice()};
  const r=f.apply(this,arguments);try{const b=B164a();if(b&&b.active){b.n0164a=(b.queue||[]).length;b.snap164a=pre;b.xpHeld164a=0}}catch(_){}return r}}

/* ---------- 5. end of a fight ---------- */
let lastKO164a=null;
function calm164a(its){let Q=[];try{Q=its.map(it=>{try{const q=makeQ(it,true,true);return q&&q.opts&&q.opts.length>1?q:null}catch(_){return null}}).filter(Boolean)}catch(_){}
  if(!Q.length||typeof chkDraw48!=="function"){try{if(window.HZrepaso)return HZrepaso()}catch(_){}try{toWorld()}catch(_){}return}
  const C={Q,i:0,first:{},again:new Set(),title:"Repaso de la pelea · sin vida en juego",heal:true,onEnd:typeof revEnd49==="function"?revEnd49:undefined};
  try{stopSpeak()}catch(_){}try{openScreen(()=>chkDraw48(C))}catch(_){try{toWorld()}catch(__){}}}
window.HZcalm164a=calm164a;
function informe164a(v){const a=v.querySelector("#aar47>b:first-child");if(a&&!a.dataset.i164a){a.dataset.i164a="1";a.innerHTML='Informe de la pelea<span class="en154">Fight report</span>'}}
function koFix164a(b){const v=document.getElementById("view");if(!v||!b||!b.ko164a)return;const h=v.querySelector("h1");if(!h||!/sin vida/i.test(h.textContent)||v.querySelector("#tz-root"))return;
  informe164a(v);
  const mh=MH164a(),hp=Math.max(0,st.hp|0);
  const p=v.querySelector(".stack>p.muted");const msg=`Lo que aprendiste cuenta; esta pelea no paga XP ni pesos. Si la repites, empiezas con la vida llena.<span class="en154">What you learned counts; no XP or pesos for this fight. A retry starts at full health.</span>`;
  if(p&&!/^Lo que aprendiste/.test(p.textContent)){p.innerHTML=msg;p.classList.add("ko164a")}
  /* three «por qué» notes are enough on a knockout (the rest wait in the calm review) */
  [...v.querySelectorAll('#aar47 div[style*="border-left"]')].slice(3).forEach(x=>x.remove());
  [...v.querySelectorAll("#aar47>div")].forEach(d=>{const s=d.querySelector(":scope>span.muted");if(s&&/^Objetivo$/.test(s.textContent.trim()))d.remove()});
  /* a loss pays nothing, so the reward table (XP, pesos, combo, crits) goes */
  v.querySelectorAll("table.br").forEach(t=>{const w=t.closest(".win");if(w&&w.querySelectorAll("table").length===1&&!w.querySelector("button"))w.remove();else t.remove()});
  const g=document.getElementById("aarGo47");if(g&&!g.dataset.k164a){g.dataset.k164a="1";g.classList.remove("gold");const n=(g.textContent.match(/\((\d+)\)/)||[])[1]||"";
    g.innerHTML=`Repetir los fallos con calma${n?" ("+n+")":""}<span class="en154">Calm review, no health at stake</span>`;
    g.onclick=()=>{const its=Object.keys(b.aar47||{}).filter(id=>!b.aar47[id].ok).map(id=>IBY[id]).filter(Boolean);calm164a(its)}}
  v.querySelectorAll(".btn.gold").forEach(x=>{if(x.id!=="re163a")x.classList.remove("gold")});
  const re=document.getElementById("re163a");if(re&&!re.classList.contains("gold"))re.classList.add("gold")}
/* «Reintentar» starts at full HP (runs before fx163a's own click handler) */
document.addEventListener("click",e=>{try{const t=e.target&&e.target.closest&&e.target.closest("#re163a");if(!t)return;st.hp=MH164a();try{save()}catch(_){}hud164a()}catch(_){}},true);
if(typeof endBattle==="function"){const f=endBattle;endBattle=function(){const b=B164a();let ko=false,live=false;try{live=!!(b&&b.active&&real164a(b));ko=live&&(st.hp|0)<=0}catch(_){}
  const r=f.apply(this,arguments);
  try{if(live){const S=b.snap164a;
      if(ko){b.ko164a=1;b.xpHeld164a=0;lastKO164a=b;
        if(S){if((st.cash|0)>S.cash)st.cash=S.cash;Object.keys(st.items||{}).forEach(k=>{const n0=S.items[k]|0;if((st.items[k]|0)>n0)st.items[k]=n0});
          if(st.look&&Array.isArray(st.look.own)){const keep=new Set(S.look);st.look.own=st.look.own.filter(x=>keep.has(x))}}
        try{save()}catch(_){}koFix164a(b);[60,250,600,1200].forEach(t=>setTimeout(()=>{try{if(!(battle&&battle.active))koFix164a(b)}catch(_){}},t))}
      else{const n=b.xpHeld164a|0;b.xpHeld164a=0;if(n>0)try{gainXP(n)}catch(_){}
        const v=document.getElementById("view");if(v)informe164a(v);setTimeout(()=>{try{const v2=document.getElementById("view");if(v2&&!(battle&&battle.active))informe164a(v2)}catch(_){}},250)}}
    hud164a()}catch(_){}return r}}

/* ---------- 6. in battle: counter, «−N», one bar, short miss panel, voice gloss ---------- */
window.HZctr164a=function(b){const n0=b.n0164a||(b.queue||[]).length;return b.i<n0?"PREGUNTA "+(b.i+1)+" / "+n0:"REPASO DE UN FALLO"};
const strip164a=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"");
function lev164a(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>3)return 9;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
window.HZnear164a=function(a,b){const n=s=>String(s||"").toLowerCase().replace(/[¿?¡!.,;:«»"“”()]/g," ").replace(/\s+/g," ").trim();a=n(a);b=n(b);if(!a||!b||a===b)return false;
  const A=strip164a(a),Bb=strip164a(b);if(A===Bb)return true;const wa=A.split(" "),wb=Bb.split(" ");
  const close=(x,y)=>(x.length>=3&&y.length>=3&&x.slice(0,3)===y.slice(0,3))||lev164a(x,y)<=(Math.max(x.length,y.length)>=6?2:1);
  if(wa.length===wb.length){const d=wa.map((w,i)=>w===wb[i]?-1:i).filter(i=>i>=0);return d.length===1&&close(wa[d[0]],wb[d[0]])}
  if(Math.abs(wa.length-wb.length)===1){const L=wa.length>wb.length?wa:wb,S=wa.length>wb.length?wb:wa;for(let i=0;i<L.length;i++){const c=L.slice(0,i).concat(L.slice(i+1));if(c.join(" ")===S.join(" "))return L[i].length<=3}}
  return false};
const words164a=(s,n)=>{const w=String(s||"").trim().split(/\s+/);if(w.length<=n)return w.join(" ");let o=w.slice(0,n).join(" ");const k=o.search(/[.!?](?=[^.!?]*$)/);return k>20?o.slice(0,k+1):o+"…"};
function missPanel164a(b,v){const w=v.querySelector(".bt .why.no");if(!w||w.dataset.m164a)return;
  const tx=e=>e?e.textContent.trim():"";const pt=tx(v.querySelector(".opts .opt.no>span:last-child")),rt=tx(v.querySelector(".opts .opt.ok>span:last-child"));
  if(!rt)return;const near=window.HZnear164a(pt,rt);let why="",wen="";
  const xr=w.querySelector(".xr");if(xr){const en=xr.querySelector(".en154");wen=tx(en);const c=xr.cloneNode(true);c.querySelectorAll("b,.en154,.hz-gl").forEach(e=>e.remove());why=c.textContent.trim()}
  if(!why){try{const q=b.queue[b.i];wen=String((q&&(q.why||q.it&&q.it.why))||"").trim()}catch(_){}}
  w.dataset.m164a=near?"near":"far";
  w.innerHTML=`<b>${near?"Casi.":"No es esa."}</b> Era: <b class="r164a">«${E164a(rt)}»</b>${why||wen?`<div class="y164a">${E164a(words164a(why,16))}${wen?`<span class="en154">${E164a(words164a(wen,12))}</span>`:""}</div>`:""}`;
  /* fx157 chose its squeeze for the long panel: start over and squeeze only as far as the short one needs */
  const sk=w.closest(".stack.bt");w.classList.remove("hz157w1","hz157w2","hz157w4");if(sk)sk.classList.remove("hz157w3");squeeze164a(w)}
/* squeeze only as far as needed; re-checked on every redraw (late layers can still grow the screen) */
function squeeze164a(w){const sk=w.closest(".stack.bt"),de=document.scrollingElement||document.documentElement,over=()=>de.scrollHeight>innerHeight+1||w.getBoundingClientRect().bottom>innerHeight-4;
  for(let n=0;n<3&&over();n++){if(!w.classList.contains("hz157w1")&&!w.classList.contains("hz157w2"))w.classList.add("hz157w1");
    else if(w.classList.contains("hz157w1")){w.classList.remove("hz157w1");w.classList.add("hz157w2")}else if(sk&&!sk.classList.contains("hz157w3"))sk.classList.add("hz157w3");else break}}
function dmgChip164a(b,v){const bar=v.querySelector("#hp163a");if(!bar)return;let c=bar.querySelector(".dm164a");const d=b.dmg164a;
  const show=b.phase==="result"&&b.lastOk===false&&d&&d.i===b.i;
  if(!show){if(c)c.remove();return}
  if(!c){c=document.createElement("b");c.className="dm164a";bar.appendChild(c)}
  c.textContent=d.hp?"−"+d.hp:"−0";c.title=d.hp?"Perdiste "+d.hp+" de vida":"Tu aguante paró el golpe";
  const ag=bar.querySelector(".ag163a");if(ag){ag.title="Aguante · Stamina";ag.setAttribute("aria-label","Aguante "+(b.ag163a|0))}}
/* a later layer strips the bubble's hz-gl span in battles: the English goes back as the standard en154 sub-line */
function voiceGl164a(v){v.querySelectorAll(".s132v .s132vt").forEach(t=>{if(t.querySelector(".en154"))return;
  try{const V=window.HZspice132&&HZspice132.voice;if(!V)return;const c=t.cloneNode(true);c.querySelectorAll("b,.hz-gl").forEach(e=>e.remove());const es=c.textContent.trim();
    const l=(V.LINES||[]).find(x=>x.es===es);if(!l)return;const P=(V.SPK||{})[l.sp]||{};t.querySelectorAll(".hz-gl").forEach(e=>e.remove());
    t.insertAdjacentHTML("beforeend",`<span class="en154" data-l96="1">${E164a(l.en)}</span>`)}catch(_){}})}
function battleFix164a(){const b=B164a(),v=document.getElementById("view");if(!v)return;voiceGl164a(v);
  if(!b||!b.active||!v.querySelector(".bt"))return;
  const hn=v.querySelector(".hcard.active .hn");if(hn&&real164a(b)&&/\d+\s*\/\s*\d+/.test(hn.textContent))hn.textContent=hn.textContent.replace(/\s*\d+\s*\/\s*\d+/,"");
  if(b.phase==="result"&&b.lastOk===false){missPanel164a(b,v);const w=v.querySelector(".bt .why.no[data-m164a]");if(w)squeeze164a(w)}
  if(real164a(b))dmgChip164a(b,v)}
window.HZbattleFix164a=battleFix164a;
if(typeof renderBattle==="function"){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{battleFix164a()}catch(_){}return r}}
if(typeof answer==="function"){const f=answer;answer=function(){const r=f.apply(this,arguments);try{battleFix164a();hud164a()}catch(_){}return r}}

/* ---------- 7. Las Tierras: «Casi» only for a near miss ---------- */
function tzNear164a(){const root=document.getElementById("tz-root");if(!root)return;
  root.querySelectorAll(".opt.no:not([data-n164a]),.opt.hk-no:not([data-n164a])").forEach(o=>{o.dataset.n164a="1";const ok=root.querySelector(".opt.ok");
    const t=e=>{const c=e.cloneNode(true);c.querySelectorAll(".orb,.kb,[aria-hidden=true],.hz-gl,.en154").forEach(x=>x.remove());return c.textContent.trim()};
    if(ok&&window.HZnear164a(t(o),t(ok)))o.classList.add("near164a")})}
/* one light observer: re-apply the battle fixes when other layers redraw, and fix a knockout screen drawn late */
let t164a=0;const v164a=document.getElementById("view");
if(v164a)new MutationObserver(()=>{if(t164a)return;t164a=setTimeout(()=>{t164a=0;try{battleFix164a();tzNear164a();const b=B164a();if(lastKO164a&&!(b&&b.active))koFix164a(lastKO164a);else if(b&&b.active)lastKO164a=null}catch(_){}},40)}).observe(v164a,{childList:true,subtree:true});
window.HZ164aok=1;
})();
