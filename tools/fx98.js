/* fx98: three prototypes from the AAA design doc (2026-12-07), minus the parts that clash with standing rules
   (no cards or loadout decks, ILR labels stay, no default timers, no word tiles, no worse outcome for a miss).
   1 Battles: every other question the foe attacks with a recorded scene line, no text. Pick the right Spanish reply.
     Right = Parada perfecta: hit-stop, shake, sparks and a contragolpe (bonus XP, extra boss damage).
     ¿Cómo así? replays the line at 0.75x and never costs anything. Showing the text makes it a normal block.
     En racha: 3 right in a row turns on Modo Costeño (aura, +5 XP per right answer). A miss pauses the combo, never resets it (s128).
     Every 5th in a row is a finisher (window.HZfin128 from fx128c): Costeño shout, crit sound, extra boss damage.
   2 Map: buseta stops and lancha docks. Talk to the ayudante or lanchero, pick where you're going, answer one line.
     Right = llegada rápida (+15 XP). Wrong = same ride, same place, and the right line with its meaning.
   3 Relicario: worn pairs make synergies (Gracia, Vigilancia, Luz, Caridad), listed in the Relicario.
   Runs inside the shared runtime scope, after fx97 (injected just before the runtime script closes). */
const fs = require('fs');
const F = 'cur/emp.html';
let s = fs.readFileSync(F, 'utf8');
if (s.includes('fx98-applied')) throw new Error('fx98 already applied');
function rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error('fx98: expected ' + n + ' of ' + a.slice(0, 80) + ', found ' + c); s = s.split(a).join(b); }

const CORE = `
/* ---------- 98. parry battles, buseta and lancha, relic synergies ---------- */
const RM98=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const SYN98={gracia:{p:["komboskini","charbel"],n:"Gracia",d:"Every Parada perfecta adds +1 to your combo.",es:"Cada parada perfecta suma +1 a tu combo."},
 vigilancia:{p:["jorge","vela"],n:"Vigilancia",d:"Every Parada perfecta is also a critical: contragolpe x2.5 instead of x2.",es:"Cada parada perfecta es crítica."},
 luz:{p:["rosario","cedro"],n:"Luz",d:"Modo Costeño starts after 2 right in a row instead of 3.",es:"El Modo Costeño empieza con dos aciertos."},
 caridad:{p:["carmen","claver"],n:"Caridad",d:"In Modo Costeño every right answer also gives $3.",es:"En Modo Costeño cada acierto da 3 pesos."}};
const syn98=k=>{try{const on=(st.relics&&st.relics.on)||[];return SYN98[k].p.every(x=>on.includes(x))}catch(e){return false}};
window.HZsyn98=()=>Object.keys(SYN98).filter(syn98);
const need98=()=>syn98("luz")?2:3;
/* 1. parry by ear */

window.hzrb145=window.hzrb145||function(ms){const S=window.__hzrb145||(window.__hzrb145={on:0});if(!S.on){S.r0=window.HZrate;S.on=1}clearTimeout(S.t);S.t=setTimeout(()=>{window.HZrate=S.r0;S.on=0},ms);return S};
function slow98(t){const S=window.hzrb145(1500),r0=S.r0;window.HZrate=function(){return +(.75*(r0?r0.apply(this,arguments):1)).toFixed(2)};try{playLine(t)}catch(e){}}
function sparks98(el){if(RM98()||!el)return;const R=el.getBoundingClientRect(),cx=R.left+R.width*.62,cy=R.top+R.height*.45;
  for(let i=0;i<14;i++){const d=document.createElement("i");d.className="sp98";const a=Math.random()*Math.PI*2,v=40+Math.random()*70;d.style.left=cx+"px";d.style.top=cy+"px";d.style.setProperty("--dx",Math.cos(a)*v+"px");d.style.setProperty("--dy",Math.sin(a)*v+"px");document.body.appendChild(d);setTimeout(()=>d.remove(),600)}}
function hit98(){const w=document.querySelector(".wrap");if(w){w.classList.add("hs98");setTimeout(()=>{w.classList.remove("hs98");if(!RM98()){w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake")}sparks98(view.querySelector(".arena"))},45)}}
function parry98(b){const vig=syn98("vigilancia"),m=vig?2.5:2,xp=Math.round(6*m);st.p98=(st.p98||0)+1;gainXP(xp);b.xp=(b.xp||0)+xp;
  if(b.mode==="boss"&&b.foeHP>1){b.foeHP=Math.max(1,b.foeHP-Math.round(6*m))}if(vig)st.crits=(st.crits||0)+1;if(syn98("gracia")){b.combo=(b.combo||0)+1;b.maxCombo=Math.max(b.maxCombo||0,b.combo);setTimeout(()=>popText("¡Gracia! +1 combo · grace","#7FB2FF"),420)}hit98();
  setTimeout(()=>popText("¡PARADA PERFECTA! Contragolpe x"+m+(vig?" · Vigilancia":""),"#f4dc8f"),60)}
/* the foe attacks every other question with a recorded scene line: hear it, pick the right reply */
let PL98=null;
function pool98(){if(PL98)return PL98;PL98=[];const seen=new Set();try{Object.values(SCN).forEach(S=>(S.rounds||[]).forEach(r=>{const t=String(r.say||"").trim();if(!t||!VMAP[t]||!r.ok||!Array.isArray(r.wrong)||r.wrong.filter(w=>w&&w[0]&&w[0].trim()!==String(r.ok).trim()).length<2||seen.has(t)||t.length>80)return;seen.add(t);PL98.push(r)}))}catch(e){}PL98.sort((a,b)=>a.say.length-b.say.length);return PL98}
function atk98(){const L=pool98();if(!L.length)return null;const u=st.p98u||(st.p98u=[]);const top=L.slice(0,Math.min(L.length,30+(st.p98n||0)*2));let c=top.filter(r=>!u.includes(r.say));if(!c.length)c=top;
  const r=c[Math.floor(Math.random()*c.length)];u.push(r.say);if(u.length>25)u.shift();st.p98n=(st.p98n||0)+1;
  const o=shuffle([{t:r.ok,ok:true,why:""}].concat(shuffle(r.wrong.filter((w,i,a)=>w&&w[0]&&w[0].trim()!==String(r.ok).trim()&&a.findIndex(x=>x&&x[0]===w[0])===i)).slice(0,2).map(w=>({t:w[0],ok:false,why:w[1]||""}))));return {r,o,pick:null,show:false}}
function racha98(b){const ar=view.querySelector(".arena"),hot=(b.combo||0)>=need98();if(ar)ar.classList.toggle("r98",hot);
  const host=view.querySelector(".bt");if(hot&&host&&!view.querySelector(".rc98")){const c=document.createElement("div");c.className="rc98 hz-nogl";c.innerHTML="🔥 En racha · Modo Costeño x"+b.combo+" <small>"+(syn98("caridad")?"+$3 por acierto · +$3 per right answer":"sigue así · keep it going")+"</small>";const s=view.querySelector(".slab");if(s)s.insertAdjacentElement("beforebegin",c);else host.appendChild(c)}}
function onRight98(b,parry){
  if(b.combo>=need98()){gainXP(5);b.xp=(b.xp||0)+5;if(syn98("caridad")){gainCash(3);b.cash=(b.cash||0)+3}if(b.combo===need98())setTimeout(()=>popText("¡MODO COSTEÑO!","#FF8A3D"),parry?700:120)}}
function bar98(){const b=typeof battle!=="undefined"?battle:null;if(!b||!b.active||b.mode==="medic"||!view||view.hidden)return;const host=view.querySelector(".bt");if(!host)return;
  if(b.phase==="q"&&b.i%2===1&&b._atk98!==b.i){b._atk98=b.i;b.A98=atk98();if(b.A98)setTimeout(()=>{try{playLine(b.A98.r.say)}catch(e){}},350)}
  racha98(b);const A=b.A98;if(!A||b.phase!=="q")return;
  host.classList.add("atk98on");const d=document.createElement("div");d.className="win stack atk98 hz-nogl";d.style.gap="8px";const who=String(A.r.who||"El rival");
  let h='<div class="lbl">⚔️ ¡Te ataca! · '+esc(who)+'</div><div class="small muted">Escucha y contesta · Hear it and answer. Sin texto = parada perfecta.</div>'
   +(A.show||A.pick!=null?'<div><b>«'+esc(A.r.say)+'»</b></div>':'<div class="a98wave">🔊 · · · · ·</div>')+(A.pick!=null&&A.r.en?'<div class="small muted">'+esc(A.r.en)+'</div>':"")
   +'<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" id="a98play">▶ Otra vez · Again</button><button class="btn sm" id="a98slow">¿Cómo así? · Más despacio</button>'+(A.show||A.pick!=null?"":'<button class="btn sm" id="a98show">👁 Ver texto · Show text</button>')+'</div>'
   +'<div class="stack" style="gap:6px">'+A.o.map((o,i)=>'<button class="btn wide a98o'+(A.pick!=null?(o.ok?" good":i===A.pick?" bad":""):"")+'" data-a98="'+i+'">'+esc(o.t)+'</button>').join("")+'</div>';
  if(A.pick!=null){const ok=A.o[A.pick].ok;h+='<div class="small">'+(ok?(A.show?"✓ Bloqueado. Buen bloqueo.":"✓ ¡Parada perfecta!"):"Se responde: «"+esc(A.r.ok)+"» "+esc(A.o[A.pick].why))+'</div><button class="btn gold wide" id="a98go">Seguir<span class="hz-gl" data-l96="1">Continue</span></button>'}
  d.innerHTML=h;host.appendChild(d);
  const q=id=>document.getElementById(id);if(q("a98play"))q("a98play").onclick=()=>playLine(A.r.say);if(q("a98slow"))q("a98slow").onclick=()=>slow98(A.r.say);if(q("a98show"))q("a98show").onclick=()=>{A.show=true;renderBattle()};
  d.querySelectorAll("[data-a98]").forEach(x=>x.onclick=()=>{if(A.pick!=null)return;A.pick=+x.dataset.a98;const ok=A.o[A.pick].ok;
    if(ok){b.combo=(b.combo||0)+1;b.maxCombo=Math.max(b.maxCombo||0,b.combo);sfx.ok&&sfx.ok(b.combo);onRight98(b,!A.show);if(A.show){gainXP(4);b.xp=(b.xp||0)+4}else parry98(b);
      if(b.combo%5===0&&window.HZfin128){HZfin128();if(b.mode==="boss"&&b.foeHP>1)b.foeHP=Math.max(1,b.foeHP-10)}}
    else{if(b.combo>0)setTimeout(()=>popText("⏸ combo en pausa · combo paused","#7FB2FF"),120);sfx.no&&sfx.no()}save();renderBattle();const g=q("a98go");if(g)g.focus()});
  const g=q("a98go");if(g)g.onclick=()=>{b.A98=null;renderBattle()};
  if(A.pick==null){const f=d.querySelector("[data-a98]");if(f&&!d.contains(document.activeElement))setTimeout(()=>f.focus(),20)}}
{const _rb98=renderBattle;renderBattle=function(){const r=_rb98.apply(this,arguments);try{bar98()}catch(e){console.warn(e)}return r}}
{const _a98=answer;answer=function(k){const b=typeof battle!=="undefined"?battle:null;if(b&&b.A98){/* s145: face buttons pick the matching attack-panel reply (A=1st, B=2nd, X=3rd); a face with no reply gives a soft tick */const x=b.A98.pick==null?document.querySelector('[data-a98="'+k+'"]'):null;if(x)x.click();else if(b.A98.pick!=null){if(k===0){const g=document.getElementById("a98go");if(g)g.click()}}else if(window.sfx&&sfx.no)sfx.no();return}let pre=null;
  try{if(b&&b.phase==="q"&&b.mode!=="medic")pre={i:b.i,combo:b.combo||0}}catch(e){}
  const r=_a98.apply(this,arguments);
  try{if(pre&&b.pick===k&&b.lastOk)onRight98(b,false)}catch(e){console.warn(e)}return r}}
/* 2. buseta stops and lancha docks */
const STOP98=[["bus","Barrio",17,27],["bus","Manga",20,37],["bus","Bazurto",50,37],["bus","Getsemaní",70,36],["bus","el Centro",76,32],["bus","La Popa",96,18],["bus","Bocagrande",44,49],
 ["lan","Manga",14,52],["lan","Bocagrande",62,52],["lan","el Castillo",100,52]];
function spot98(x,y){for(let r=0;r<7;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=x+dx,Y=y+dy;if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;try{if(!blocked(X,Y)&&!doorAdj(X,Y)&&!blocked(X,Y+1))return [X,Y]}catch(e){}}return null}
const ST98=[];
try{STOP98.forEach(([k,n,x,y],i)=>{const p=spot98(x,y);if(!p)return;const id="st98_"+i;const lan=k==="lan";
  ST98.push({id,k,n,x:p[0],y:p[1]});NSTILL.push(id);
  if(!NPCS.some(o=>o.id===id))NPCS.push({id,n:lan?"Lanchero · "+n:"Ayudante de buseta · "+n,x:p[0],y:p[1],c:lan?"#1E6FA8":"#F4C542",dir:"down",lines:[lan?"¡Lancha, lancha! ¡Ya salimos!":"¡Centro, Bazurto, Manga! ¡Súbase, que hay puesto!"]})})}catch(e){console.warn("st98",e)}
const ASK98={bus:["¿Pa' dónde vas, mi llave? Te llevo.","Where you headed, buddy? I'll take you."],lan:["¿Pa' dónde va, mi llave? Ya salimos.","Where are you headed, buddy? We're leaving now."]};
function opts98(D,n){const T=[
  [["Pa' "+D+", por favor. ¿Cuánto es?",""],["Pa' "+D+", por favor. ¿Cuánto fue?","You haven't ridden yet, so ask in the present: ¿cuánto es?"],["De "+D+", por favor. ¿Cuánto es?","De means from. Where you're going: pa' (para)."]],
  [["Voy pa' "+D+". ¿Usted pasa por allá?",""],["Voy pa' "+D+". ¿Usted pasas por allá?","With usted the verb is pasa, not pasas."],["Vengo pa' "+D+". ¿Usted pasa por allá?","Vengo means I'm coming. Going somewhere: voy."]],
  [["A "+D+", mi llave. ¿Cuánto vale?",""],["En "+D+", mi llave. ¿Cuánto vale?","En means in. Heading there: a."],["A "+D+", mi llave. ¿Cuánto valen?","One ride, one price: vale."]]][n%3];
  return shuffle(T.map((o,i)=>({t:o[0],why:o[1],ok:i===0})))}
let R98=null;
function ride98(stop){const here=ST98.find(x=>x.id===stop.id);if(!here)return;R98={from:here,to:null,o:null,pick:null};openScreen(rideRender98)}
function rideRender98(){const R=R98;if(!R)return toWorld();const lan=R.from.k==="lan",A=ASK98[R.from.k];
  let h='<div class="stack ride98"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">'+(lan?"⛵ Muelle":"🚌 Parada")+" · "+esc(R.from.n)+'</h1><button class="btn sm" id="r98back">Volver<span class="hz-gl" data-l96="1">Back</span></button></div>';
  if(!R.to){h+='<div class="win stack" style="gap:6px"><div class="small">'+(lan?"Lanchas por la bahía":"Busetas por la ciudad")+' · Pick where you are going</div>'+ST98.filter(x=>x.k===R.from.k&&x.id!==R.from.id).map(x=>'<button class="btn wide" data-to98="'+x.id+'">'+(lan?"⛵ ":"🚌 ")+esc(x.n)+'</button>').join("")+'</div>'}
  else{h+='<div class="win stack" style="gap:8px"><div class="small muted">'+(lan?"El lanchero":"El ayudante")+'</div><div><b>«'+esc(A[0])+'»</b></div>'+(R.pick!=null?'<div class="small muted">'+esc(A[1])+'</div>':"")+'<div class="stack" style="gap:6px">'+R.o.map((o,i)=>'<button class="btn wide a98o'+(R.pick!=null?(o.ok?" good":i===R.pick?" bad":""):"")+'" data-o98="'+i+'">'+esc(o.t)+'</button>').join("")+'</div>';
    if(R.pick!=null){const ok=R.o[R.pick].ok,good=R.o.find(o=>o.ok);h+='<div class="win small hz-nogl">'+(ok?"✓ ¡De una! Llegada rápida.":"Se dice: «"+esc(good.t)+"» "+esc(R.o[R.pick].why))+'</div><button class="btn gold wide" id="r98go">'+(lan?"⛵":"🚌")+" Llegar a "+esc(R.to.n)+'<span class="hz-gl" data-l96="1">Arrive</span></button>'}
    h+='</div>'}
  view.innerHTML=h+'</div>';
  document.getElementById("r98back").onclick=()=>{R98=null;toWorld()};
  view.querySelectorAll("[data-to98]").forEach(b=>b.onclick=()=>{R.to=ST98.find(x=>x.id===b.dataset.to98);st.r98=(st.r98||0)+1;R.o=opts98(R.to.n,st.r98);try{playLine(A[0])}catch(e){}rideRender98();const f=view.querySelector("[data-o98]");if(f)f.focus()});
  view.querySelectorAll("[data-o98]").forEach(b=>b.onclick=()=>{if(R.pick!=null)return;R.pick=+b.dataset.o98;const ok=R.o[R.pick].ok;try{const g=R.o.find(o=>o.ok);playLine(g.t)}catch(e){}if(ok){gainXP(15);sfx.ok&&sfx.ok(1)}else{sfx.no&&sfx.no()}save();rideRender98();const go=document.getElementById("r98go");if(go)go.focus()});
  const go=document.getElementById("r98go");if(go)go.onclick=()=>(window.arrive98||arrive98)(R.to,R.o[R.pick].ok)}
function arrive98(to,fast){const p=spot98(to.x,to.y+1)||[to.x,to.y+1];P.x=p[0];P.y=p[1];P.dir="down";P.moving=false;st.pos={x:P.x,y:P.y,dir:P.dir};try{placePet()}catch(e){}R98=null;save();toWorld();
  setTimeout(()=>{if(fast){popText("¡Llegaste volando!","#FFC93C")}toast((to.k==="lan"?"⛵ ":"🚌 ")+to.n+(fast?" · llegada rápida":""))},200)}
{const _tk98=talkTo;talkTo=function(n){if(n&&/^st98_/.test(n.id||"")){try{sfx.talk&&sfx.talk()}catch(e){}dialog([{who:n.n,t:n.lines[0]}],()=>ride98(n));return}return _tk98.apply(this,arguments)}}
/* 3. relic synergies in the Relicario */
{const _rr98=renderRelics;renderRelics=function(){const r=_rr98.apply(this,arguments);try{const box=view.querySelector(".stack");if(box&&!view.querySelector(".syn98")){
  box.insertAdjacentHTML("beforeend",'<div class="win stack syn98 hz-nogl" style="gap:6px"><div class="lbl">Sinergias · Synergies</div><div class="small muted">Wear both relics of a pair and they work together.</div>'+Object.keys(SYN98).map(k=>{const S=SYN98[k],on=syn98(k);return '<div class="item"><div style="min-width:0"><b>'+(on?"✨ ":"")+esc(S.n)+'</b> <span class="small muted">'+S.p.map(p=>esc(RELICS[p].n)).join(" + ")+'</span><div class="small">'+esc(S.es)+'</div><div class="small muted">'+esc(S.d)+'</div></div>'+(on?'<span class="chip good">Activa</span>':'<span class="chip">·</span>')+'</div>'}).join("")+'</div>')}}catch(e){console.warn(e)}return r}}
document.head.insertAdjacentHTML("beforeend",'<style>.bt.atk98on>*:not(.atk98):not(.arena):not(.row):not(.rc98){display:none!important}.atk98{border:1px solid #FF8A3D}.a98o{text-align:left;white-space:normal;justify-content:flex-start}.a98o.good{border-color:var(--good,#4AD991);box-shadow:0 0 0 1px var(--good,#4AD991) inset}.a98o.bad{border-color:var(--bad,#FF6B6B);box-shadow:0 0 0 1px var(--bad,#FF6B6B) inset}.a98wave{font-size:20px;letter-spacing:4px;color:#FFC93C}.rc98{color:#FF8A3D;font-weight:700;margin:2px 0}.rc98 small{color:var(--muted,#bbb);font-weight:400;margin-left:6px}.arena.r98{box-shadow:0 0 0 2px #FF8A3D inset,0 0 26px rgba(255,138,61,.45)}.wrap.hs98 *{animation-play-state:paused!important;transition:none!important}.sp98{position:fixed;width:4px;height:4px;background:#FFE08A;box-shadow:0 0 6px #FFC93C;pointer-events:none;z-index:99;animation:sp98 .55s ease-out forwards}@keyframes sp98{to{transform:translate(var(--dx),var(--dy));opacity:0}}@media (prefers-reduced-motion: reduce){.arena.r98{box-shadow:0 0 0 2px #FF8A3D inset}}</style>');
window.HZride98=id=>ride98({id:id||(ST98[0]&&ST98[0].id)});window.HZst98=()=>ST98.map(x=>x.id+" "+x.k+" "+x.n+" "+x.x+","+x.y);
window.HZbat98=()=>{try{wildEncounter()}catch(e){console.warn(e)}};
/* s135: later scripts (fx132shop fare and bus pass, fx134gear mototaxi) are outside this closure and read these two as globals */
window.arrive98=arrive98;window.ST98=ST98;
window.HZ98ok=true;
`;
rep('window.HZ97ok=true;\n\n})();\n</script>', 'window.HZ97ok=true;\n' + CORE + '\n})();\n</script>');
rep('</head>', '<meta name="fx98-applied" content="1"></head>');
fs.writeFileSync(F, s);
console.log('fx98 ok');
