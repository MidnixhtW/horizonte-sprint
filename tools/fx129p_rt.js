/* fx129p runtime (s129): 🤝 La Pandilla · talk foes into your crew. Loaded by tools/fx129p.js before </body>, right after fx128w.
   1. ¿Hablamos? In a wild battle (not golden, not the suegra practice round) a «💬 ¿Hablamos?» button sits above the item bar.
      The foe acts out a voiced barrio line (HZd108 encounter beats, plus one La Campaña family line through HZw128.item when
      one is met and voiced). Audio first, 👁 shows the words. 3 Spanish-only options. A right answer fills its confianza (3);
      full → it joins La Pandilla with a celebration. Two misses → it swipes a few pesos ($5-15, never below $0) and runs; the
      battle ends. ACT «☕ Ofrecer un tinto» ($5, once per talk) gives +1 confianza. Every graded answer goes to the coach:
      encounter beats as HZbr90.ans("e108:"+key+":"+i, 2, ok, kind, n) (the beat's own FSRS card «b:key:i», Calle evidence),
      La Campaña lines as HZbr90.ans("cp:"+pid, L, ok, kind, n) plus HZbus "p122" {mod:"campana"} like fx128w.
      kind: "audio" heard with words hidden, "cold" read (no clip), "help" after 👁.
   2. Temperaments (seeded by recruit count + species + day, no chance): Vacilón +combo, Juicioso HP back on a miss and halves a
      theft, Rebuscador +pesos on a win, Sereno heal at the start, Chismoso +XP on a win, Mamador de gallo +1 confianza in a talk.
   3. One active partner (crew screen, not a deck): its perk applies in wild battles and it counts wins.
   4. El Pelao: free starter (first crew-screen visit or first recruit). 30 wins with him active → Leyenda del Barrio (glow-up).
   5. Barriodex: foes seen / recruited, temperaments found, «colores de feria» variants (~1 in 20 recruits, cosmetic only).
   Rules: no typing, no tiles, no mic, no device TTS (recorded clips via HZplaySeq only when VMAP has the line), no timers,
   Spanish-only options, chance only on cosmetics. Every name starts with p129 / P129. Test hook: window.HZpandilla129_test.
   s133: p129ext() lets fx133up «Rodaje» change perk amounts / text, count wins, price the tinto and add to the crew card. */
(function(){
"use strict";
if(window.HZpandilla129)return;
const P129={talk:null,rng:Math.random,back:null,banner:null};
const P129_CONF=3,P129_MISS=2,P129_TINTO=5,P129_EVO=30,P129_VAR=20,P129_QN=4,P129_JOINXP=10,P129_COOL=30*60000;
/* s133: extension points for later modules (fx133up «Rodaje»): window.HZpandilla129_ext[name](default, ...args) may return a new value */
const p129ext=(n,d,...a)=>{try{const H=window.HZpandilla129_ext;if(H&&typeof H[n]==="function"){const r=H[n](d,...a);if(r!==undefined&&r!==null)return r}}catch(e){try{console.warn("fx129p ext "+n,e)}catch(_){}}return d};
const p129esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const p129gl=en=>`<span class="hz-gl" data-l96="1">${p129esc(en)}</span>`;
const p129day=()=>{try{return typeof today==="function"?today():new Date().toISOString().slice(0,10)}catch(_){return "d"}};
const p129vm=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const p129has=t=>!!(t&&String(t).indexOf("[")<0&&p129vm()[String(t).trim()]);
const p129play=t=>{if(!p129has(t)||!window.HZplaySeq)return false;try{return window.HZplaySeq([String(t).trim()])!==false}catch(_){return false}};
const p129shuf=a=>a.map(x=>[P129.rng(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const p129hash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const p129viewEl=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}return document.getElementById("view")};
const p129bat=()=>{try{return typeof battle!=="undefined"?battle:null}catch(_){return null}};
const p129sp=()=>{try{return typeof SPECIES!=="undefined"?SPECIES:[]}catch(_){return []}};
const p129gold=()=>{try{return typeof GOLD_SP!=="undefined"?GOLD_SP:-1}catch(_){return -1}};
const p129save=()=>{try{save()}catch(_){}};
const p129toast=t=>{try{toast(t)}catch(_){}};
/* Steam Deck / pad: glyph chips in the pad layer's .hz-b look, shown only while body[data-input=pad] (keyboard hints hide then) */
const P129_G={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"],LB:["LB","sh","L1"],RB:["RB","sh","R1"],DP:["✚","","✚"]};
const p129chip=k=>{const g=P129_G[k]||[k,"",k],alt=window.HZPS||(window.HZDECK&&(k==="LB"||k==="RB"));return `<span class="hz-b ${g[1]} p129pad" aria-hidden="true">${alt?g[2]:g[0]}</span>`};
const p129hint=parts=>`<div class="p129hint p129pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${p129chip(k)} ${p129esc(es)}</span>`).join("")}</div>`;
const p129onScr=fn=>{try{return typeof mode!=="undefined"&&mode==="screen"&&typeof screen!=="undefined"&&screen===fn}catch(_){return false}};

/* ---------- state ---------- */
function p129S(){const s=(st.p129&&typeof st.p129==="object")?st.p129:(st.p129={});
  if(!Array.isArray(s.crew))s.crew=[];if(!("act" in s))s.act=null;["seen","rec","vars","temps","used"].forEach(k=>{if(!s[k]||typeof s[k]!=="object")s[k]={}});
  if(!s.talks)s.talks={ok:0,run:0};s.seq=s.seq|0;s.wins=s.wins|0;return s}

/* ---------- temperaments: amt[tier] — tier 0 El Pelao, 1 a recruit, 2 Leyenda del Barrio ---------- */
const P129_T={
  vacilon:{ic:"😄",es:"Vacilón",en:"Joker",fx:"combo",amt:[1,1,2],d:a=>[`Arranca la pelea con +${a} de combo`,`Starts wild fights with +${a} combo`]},
  juicioso:{ic:"🧐",es:"Juicioso",en:"Responsible",fx:"refund",amt:[1,2,4],d:a=>[`Si fallas, te devuelve ${a} de vida y te cuida la plata`,`When you miss, gives back ${a} HP and guards your pesos`]},
  bullero:{ic:"💰",es:"Rebuscador",en:"Hustler",fx:"cash",amt:[1,4,12],d:a=>[`+$${a} cuando ganas una pelea salvaje`,`+$${a} when you win a wild fight`]},
  sereno:{ic:"😌",es:"Sereno",en:"Calm",fx:"heal",amt:[2,4,8],d:a=>[`Te cura ${a} de vida al empezar la pelea`,`Heals ${a} HP as a fight starts`]},
  chismoso:{ic:"👂",es:"Chismoso",en:"Gossip",fx:"xp",amt:[2,5,12],d:a=>[`+${a} XP cuando ganas una pelea salvaje`,`+${a} XP when you win a wild fight`]},
  mamador:{ic:"😏",es:"Mamador de gallo",en:"Joker (teases with love)",fx:"conf",amt:[1,1,1],d:a=>[`En «¿Hablamos?» arranca con +${a} de confianza`,`In a talk, starts with +${a} trust`]}};
const P129_TK=Object.keys(P129_T);
const P129_FERIA=[["#FF4FD8","fucsia","fuchsia"],["#2EE6D6","turquesa","turquoise"],["#FFD23F","dorado","gold"],["#7CFF4F","verde biche","lime green"],["#FF7A1A","naranja mango","mango orange"]];
const P129_ART={"Chisme":"El","Bug de Red":"El","Insomnio":"El","Trancón":"El","Murciélago Mañana":"El","Falso Amigo":"El","Excusa":"La","Neblina":"La",
  "Duende Spanglish":"El","Tilde Perdida":"La","Hidra del Subjuntivo":"La","Duende Dorado":"El"};
function p129name(n){n=String(n||"");if(/^(El|La|Los|Las)\s/.test(n))return n;return (P129_ART[n]||"El")+" "+n}
const p129tier=m=>m&&m.pelao?(m.ley?2:0):1;
function p129fx(m){const fx={combo:0,refund:0,cash:0,heal:0,xp:0,conf:0,guard:false};if(!m||!P129_T[m.t])return fx;const T=P129_T[m.t],tr=p129tier(m);
  fx[T.fx]+=p129ext("amt",T.amt[tr],m,T.fx);if(m.t==="juicioso")fx.guard=true;if(m.pelao&&m.ley)fx.combo+=2;   /* the Leyenda also brings the barrio's swagger: +2 combo */
  fx.conf=Math.min(fx.conf,P129_CONF-2);return fx}
function p129perk(m){const T=P129_T[m.t];if(!T)return ["",""];const d=T.d(p129ext("amt",T.amt[p129tier(m)],m,T.fx));if(m.pelao&&m.ley)return [d[0]+" · y +2 de combo",d[1]+" · and +2 combo"];return p129ext("perk",d,m)}
function p129mName(m){if(!m)return "";if(m.pelao)return m.ley?"Leyenda del Barrio":"El Pelao";const n=p129name(m.n);return m.v?n+" de feria":n}
function p129mLook(m){if(m.pelao)return {seed:4242,col:m.ley?"#FFD23F":"#C8925A"};let seed=97;try{seed=typeof spSeed==="function"?spSeed(m.sp):m.sp*97+11}catch(_){}
  const S=p129sp()[m.sp];return {seed,col:m.v&&P129_FERIA[m.vc|0]?P129_FERIA[m.vc|0][0]:(S&&S.col)||"#7FB2FF"}}
function p129act(){const s=p129S();return s.crew.find(m=>m.id===s.act)||null}

/* El Pelao: free, once */
function p129givePelao(){const s=p129S();if(s.pelao)return null;s.pelao=1;const m={id:"pelao",pelao:1,t:"bullero",n:"El Pelao",sp:-1,w:0,d:p129day()};
  s.crew.unshift(m);if(!s.act)s.act=m.id;s.temps.bullero=1;p129save();return m}
/* a recruit: temperament seeded by recruit count + species + day; «colores de feria» ~1 in 20 (cosmetic only) */
function p129recruit(sp){const s=p129S(),S=p129sp()[sp];const n=S?S.n:"Chisme";s.seq++;
  const t=P129_TK[p129hash(s.seq+":"+sp+":"+p129day())%P129_TK.length];const v=P129.rng()<1/P129_VAR;
  const m={id:"m"+s.seq,sp,n,t,v:v?1:0,vc:v?p129hash(n+s.seq)%P129_FERIA.length:0,w:0,d:p129day()};
  s.crew.push(m);s.rec[sp]=(s.rec[sp]||0)+1;s.temps[t]=1;if(v)s.vars[sp]=(s.vars[sp]||0)+1;
  const pel=p129givePelao();if(!s.act)s.act=m.id;s.talks.ok++;p129save();return {m,pelao:pel}}
/* what a fumbled talk costs: $5-15 by rarity and area, halved by a Juicioso partner, never more than you carry */
function p129steal(cash,sp,lv,guard){const S=p129sp()[sp],ri=Math.max(0,"CUREL".indexOf(S&&S.r||"C"));
  let a=Math.max(5,Math.min(15,5+2*ri+Math.min(4,Math.max(0,lv|0))));if(guard)a=Math.ceil(a/2);
  const c=Math.max(0,Math.floor(+cash||0));return Math.max(0,Math.min(c,a))}

/* ---------- talk content ---------- */
const P129_WHO={rina:"la señora Rina",tachi:"Tía Tachi",cousins:"un primo de Emily",baye:"Baye",emily:"Emily",fredo:"Fredo",tari:"Tari"};
const p129nar=t=>String(t||"").replace(/\{([^}]*)\}/g,"$1");
function p129encPool(){let D=null;try{D=window.HZd108?window.HZd108():null}catch(_){}if(!D||!D.enc)return [];let done={};try{done=(window.HZs108&&window.HZs108()||{}).done||{}}catch(_){}
  const out=[];Object.keys(D.enc).forEach(key=>{(D.enc[key].beats||[]).forEach((b,i)=>{if(!b||!b.say||!Array.isArray(b.ch)||String(b.say).indexOf("[")>=0)return;
    const ch=b.ch.filter(c=>c&&(c.say||c.act)),ok=ch.filter(c=>c.ok),no=ch.filter(c=>!c.ok);if(!ok.length||!no.length)return;
    const pick=ch.length<=3?ch:[ok[0]].concat(no.slice(0,2));
    out.push({id:"e108:"+key+":"+i,src:"enc",key,i,who:b.who||"",line:b.say,voiced:p129has(b.say),en:p129nar(b.nar),L:2,done:!!done[key],
      opts:pick.map(c=>({t:c.say||c.act,ic:c.say?"":(c.ic||""),ok:!!c.ok,re:c.re||null}))})})});return out}
function p129cpItem(){try{const d=window.HZmi124,C=window.HZcampana124,W=window.HZw128;if(!d||!Array.isArray(d.phrases)||!C||!C.met||!W||!W.item)return null;
  const ids=p129shuf(d.phrases.filter(p=>{try{return C.met(p.id)}catch(_){return false}}).map(p=>p.id)).slice(0,8);
  for(const pid of ids){const it=W.item(pid,{voiced:true});if(!it||!(it.mode==="cue"||it.mode==="heard")||!p129has(it.line))continue;
    return {id:"cp:"+pid,src:"cp",pid,who:it.cue?(P129_WHO[it.cue.who]||"alguien de la familia"):"",heard:it.mode==="heard",line:it.line,voiced:true,en:"",
      cueEn:it.cue&&it.cue.en||"",right:it.right,rightEn:it.en||"",recast:it.recast||null,pillar:it.pillar||"oido",L:it.L||2,
      opts:it.opts.map(o=>({t:o.t,ic:"",ok:!!o.ok,re:null}))}}}catch(_){}return null}
/* n questions: voiced beats from scenes you've played first, not the ones asked in the last 30 minutes; one family line when there is one */
function p129pick(n){const s=p129S(),t=Date.now();const enc=p129encPool().map(x=>({x,sc:(x.voiced?2:0)+(x.done?1:0)-(s.used[x.id]&&t-s.used[x.id]<P129_COOL?3:0)+P129.rng()}))
  .sort((a,b)=>b.sc-a.sc).map(o=>o.x);const cp=p129cpItem();const out=enc.slice(0,cp?n-1:n);if(cp)out.splice(Math.min(1,out.length),0,cp);
  return out.slice(0,n).map(q=>Object.assign({},q,{opts:p129shuf(q.opts)}))}

/* ---------- battle hooks ---------- */
function p129wild(b){return !!(b&&b.mode==="wild"&&!b.ig)}
function p129talkable(b){const sp=b&&b.foe?b.foe.sp:null;return !!(p129wild(b)&&b.active!==false&&!b.golden&&!b.hoyR&&sp!=null&&sp!==p129gold()&&p129sp()[sp])}
function p129start(cfg){const b=p129bat();if(!p129wild(b))return;const s=p129S();
  if(!b.golden&&!(cfg&&cfg.golden)&&b.foe&&b.foe.sp!=null&&b.foe.sp!==p129gold())s.seen[b.foe.sp]=(s.seen[b.foe.sp]||0)+1;
  const m=p129act();if(m){const fx=p129fx(m);b.p129m=m.id;let ch=0;
    if(fx.heal){let mh=999;try{mh=maxHP()}catch(_){}const h0=st.hp;st.hp=Math.min(mh,(st.hp|0)+fx.heal);b.p129heal=st.hp-h0;ch=1}
    if(fx.combo){b.combo=(b.combo||0)+fx.combo;ch=1}
    if(ch)try{renderBattle()}catch(_){}}
  p129save()}
function p129deco(){const b=p129bat(),v=p129viewEl();if(!b||!v||!v.querySelector)return;
  const m=b.p129m?p129S().crew.find(x=>x.id===b.p129m):null;
  if(m&&!v.querySelector(".p129chip")){const dk=v.querySelector(".deck");const T=P129_T[m.t]||{};
    if(dk)dk.insertAdjacentHTML("beforeend",`<div class="p129chip hz-nogl" role="note" aria-label="Tu compa: ${p129esc(p129mName(m))}">🤝 ${p129esc(p129mName(m))}<span class="p129chs">${T.ic||""} ${p129esc(T.es||"")}</span></div>`)}
  if(b.phase==="q"&&!b.p129done&&p129talkable(b)&&!v.querySelector("#p129talk")){
    const h=`<button class="btn wide p129talkb hz-nogl" id="p129talk" type="button">💬 ¿Hablamos?${p129gl("Talk it into your crew")}</button>`;
    const cm=v.querySelector(".cmds"),op=v.querySelector(".opts");if(cm)cm.insertAdjacentHTML("beforebegin",h);else if(op)op.insertAdjacentHTML("afterend",h);else return;
    const bt=v.querySelector("#p129talk");if(bt)bt.onclick=()=>p129open()}}
function p129onAnswer(b,pre){if(!pre||b.lastOk||!b.p129m)return;const m=p129S().crew.find(x=>x.id===b.p129m),fx=p129fx(m);
  if(fx.refund&&st.hp<pre.hp&&st.hp>0){const back=Math.min(pre.hp-st.hp,fx.refund);st.hp+=back;b.p129ref=(b.p129ref||0)+back;p129save()}}
function p129win(b){const s=p129S(),m=b&&b.p129m?s.crew.find(x=>x.id===b.p129m):null;if(!m)return null;const fx=p129fx(m),parts=[];
  m.w=(m.w|0)+1;s.wins++;p129ext("win",null,m,s);
  if(fx.cash){try{gainCash(fx.cash)}catch(_){st.cash=(st.cash|0)+fx.cash}parts.push("+$"+fx.cash)}
  if(fx.xp){try{gainXP(fx.xp)}catch(_){}parts.push("+"+fx.xp+" XP")}
  let evo=false;if(m.pelao&&!m.ley&&m.w>=P129_EVO){m.ley=1;m.n="Leyenda del Barrio";evo=true}
  p129save();
  if(evo)setTimeout(()=>p129glow(m),600);
  else p129toast("🤝 "+p129mName(m)+(parts.length?": "+parts.join(" · "):"")+(m.pelao&&!m.ley?" · 🏆 "+m.w+"/"+P129_EVO:"")+" · ¡Ganaron juntos! Won together!");
  return {m,parts,evo}}
function p129glow(m){try{sfx.rank()}catch(_){}try{confetti()}catch(_){}const o=document.getElementById("p129glow");if(o)o.remove();
  const d=document.createElement("div");d.className="overlay";d.id="p129glow";const pk=p129perk(m);
  d.innerHTML=`<div class="win stack hz-nogl p129 p129glowc" role="dialog" aria-label="Leyenda del Barrio"><canvas id="p129gcv" class="p129big p129shine" width="96" height="96" aria-hidden="true"></canvas>
   <h1 class="pix" style="font-size:17px">🌟 ¡El Pelao se volvió Leyenda del Barrio!</h1>${p129gl("El Pelao grew into a Legend of the Barrio!")}
   <div>Treinta peleas contigo y míralo ahora: ya todo el barrio lo conoce.${p129gl("Thirty fights at your side, and look at him now: the whole barrio knows him.")}</div>
   <div class="p129perk">💰 ${p129esc(pk[0])}${p129gl(pk[1])}</div>
   <button class="btn gold wide" id="p129gok" type="button">¡Qué nota! ${p129chip("A")}${p129gl("Awesome!")}</button></div>`;
  document.body.appendChild(d);try{const c=d.querySelector("#p129gcv"),L=p129mLook(m);if(c&&typeof drawMonster==="function")drawMonster(c,L.seed,L.col,true)}catch(_){}
  const b=d.querySelector("#p129gok");if(b){b.onclick=()=>d.remove();setTimeout(()=>{try{b.focus()}catch(_){}},60)}}

function p129install(){
  if(typeof startBattle==="function"&&!startBattle.__p129){const f=startBattle;startBattle=function(cfg){const r=f.apply(this,arguments);try{p129start(cfg)}catch(e){console.warn("p129",e)}return r};startBattle.__p129=1}
  if(typeof renderBattle==="function"&&!renderBattle.__p129){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{p129deco()}catch(e){console.warn("p129",e)}return r};renderBattle.__p129=1}
  if(typeof answer==="function"&&!answer.__p129){const f=answer;answer=function(k){const b=p129bat();let pre=null;try{if(b&&b.phase==="q"&&p129wild(b))pre={hp:st.hp}}catch(_){}
      const r=f.apply(this,arguments);try{if(pre&&b.phase!=="q")p129onAnswer(b,pre)}catch(e){console.warn("p129",e)}return r};answer.__p129=1}
  if(typeof endBattle==="function"&&!endBattle.__p129){const f=endBattle;endBattle=function(){const b=p129bat();let pre=null;
      try{if(b&&b.active&&p129wild(b))pre={ko:st.hp<=0}}catch(_){}
      const r=f.apply(this,arguments);
      try{if(pre&&!pre.ko&&b.correct>=Math.ceil(b.queue.length/2))p129win(b)}catch(e){console.warn("p129",e)}return r};endBattle.__p129=1}
  if(typeof renderMenu==="function"&&!renderMenu.__p129){const f=renderMenu;renderMenu=function(){const r=f.apply(this,arguments);try{p129menuBtn()}catch(e){}return r};renderMenu.__p129=1}
  try{addEventListener("keydown",p129key,true)}catch(_){}
  p129hookXY()}
/* pad X / Y in screens go through window.HZx / HZy (the pad layer's menu branch calls them): on ¿Hablamos? X = 🔊 again (the recorded
   clip, never the base HZx's device voice), Y = 👁 show the words while they are hidden; anywhere else they pass straight through */
function p129hookXY(){if(P129.xy)return;P129.xy=1;const x0=window.HZx,y0=window.HZy;
  window.HZx=function(){try{if(p129padX())return}catch(_){}return typeof x0==="function"?x0.apply(this,arguments):undefined};
  window.HZy=function(){try{if(p129padY())return}catch(_){}return typeof y0==="function"?y0.apply(this,arguments):undefined}}
function p129padX(){const T=P129.talk;if(!T||!p129onScr(p129talkView))return false;const q=p129q();if(!q)return true;
  if(T.phase==="ask"){p129play(q.line);return true}
  if(T.phase==="res"){const o=q.opts[T.pick],rt=q.opts.find(x=>x.ok);if(!(o&&!o.ok&&o.re&&o.re.say&&p129play(o.re.say)))p129play(q.recast||(rt&&rt.t));return true}
  return true}
function p129padY(){const T=P129.talk;if(!T||!p129onScr(p129talkView)||T.phase!=="ask"||T.eye)return false;const q=p129q();if(!q||!q.voiced)return false;T.eye=true;p129talkView();return true}
function p129menuBtn(){const v=p129viewEl();if(!v||!v.querySelector||v.querySelector("#p129menu"))return;const w=v.querySelector(".stack > .win");if(!w)return;
  w.insertAdjacentHTML("afterend",`<button class="btn wide hz-nogl" id="p129menu" type="button">🤝 La Pandilla${p129gl("Your crew")}</button>`);
  const b=v.querySelector("#p129menu");if(b)b.onclick=()=>p129openCrew(()=>{try{openScreen(renderMenu)}catch(_){p129out()}})}

/* ---------- ¿Hablamos? ---------- */
function p129open(){const b=p129bat();if(!p129talkable(b)||b.p129done||b.phase!=="q")return false;
  const qs=p129pick(P129_QN);if(qs.length<2){p129toast("💬 Hoy no quiere hablar. · It won't talk today.");return false}
  const m=p129act(),fx=p129fx(m),sp=b.foe.sp;
  P129.talk={b,sp,name:p129name(p129sp()[sp].n),qs,qi:0,conf:fx.conf,start:fx.conf,miss:0,right:0,tinto:false,pick:null,phase:"ask",eye:false,t0:null,started:false,steal:0,res:null,
    guard:fx.guard,mamador:fx.conf>0?m:null};
  try{clearTimers()}catch(_){}
  p129ask();openScreen(p129talkView);return true}
const p129q=()=>{const T=P129.talk;return T?T.qs[T.qi]:null};
function p129ask(){const T=P129.talk,q=p129q();if(!T||!q)return;T.t0=Date.now();T.eye=!q.voiced;if(q.voiced)setTimeout(()=>{if(P129.talk===T&&T.phase==="ask"&&p129q()===q)p129play(q.line)},250);p129S().used[q.id]=Date.now()}
function p129pickOpt(i){const T=P129.talk,q=p129q();if(!T||T.phase!=="ask"||T.pick!=null||!q||!q.opts[i])return null;
  const ok=!!q.opts[i].ok,kind=q.voiced?(T.eye?"help":"audio"):"cold",ms=T.t0?Date.now()-T.t0:null;
  T.pick=i;T.started=true;T.b.p129done=1;T.phase="res";
  if(ok){T.conf=Math.min(P129_CONF,T.conf+1);T.right++}else T.miss++;
  p129report(q,ok,kind,ms);try{ok?sfx.ok(T.conf):sfx.no()}catch(_){}
  /* the right line or the foe's reaction, on its recorded clip */
  const rt=q.opts.find(o=>o.ok),rp=q.opts[i].re&&q.opts[i].re.say;setTimeout(()=>{if(P129.talk!==T)return;if(!ok&&rp&&p129play(rp))return;if(q.recast)p129play(q.recast);else if(rt)p129play(rt.t)},300);
  p129rerender();return ok}
function p129report(q,ok,kind,ms){
  try{if(window.HZbr90)window.HZbr90.ans(q.id,q.L||2,ok,kind,q.opts.length)}catch(_){}
  if(q.src==="cp")try{if(window.HZbus)window.HZbus.emit("p122",{mod:"campana",pillar:q.pillar||"oido",ok,ms:ms==null?null:ms,chunk:q.right||null,dialect:"costeno",said:false,kind});
    if(!ok&&window.HZcampana124&&window.HZcampana124.queue)window.HZcampana124.queue(q.pid)}catch(_){}
  p129save()}
function p129tinto(){const T=P129.talk;if(!T||T.phase!=="ask"||T.pick!=null||T.tinto||T.conf>=P129_CONF)return false;const tx=p129ext("tinto",{pr:P129_TINTO,add:1},T,false);if((st.cash|0)<tx.pr)return false;
  p129ext("tinto",tx,T,true);st.cash=Math.max(0,(st.cash|0)-tx.pr);T.tinto=true;T.conf=Math.min(P129_CONF,T.conf+tx.add);try{updHud()}catch(_){}p129save();try{sfx.ok(1)}catch(_){}
  p129toast("☕ "+T.name+" se toma el tinto y se relaja. +1 confianza · It sips the coffee and calms down.");
  if(T.conf>=P129_CONF)p129resolve();else p129rerender();return true}
/* after a result: full trust → joins; two misses → swipes pesos and runs; out of lines → leaves */
function p129next(){const T=P129.talk;if(!T)return;if(T.phase==="res"){if(T.conf>=P129_CONF||T.miss>=P129_MISS||T.qi+1>=T.qs.length)return p129resolve();
    T.qi++;T.pick=null;T.phase="ask";p129ask();return p129rerender()}
  p129finish(null)}
function p129resolve(){const T=P129.talk;if(!T)return;const s=p129S();
  if(T.conf>=P129_CONF){T.phase="join";T.res=p129recruit(T.sp);try{gainXP(P129_JOINXP)}catch(_){}
    const am=p129act();if(am&&am.id!==T.res.m.id){am.w=(am.w|0)+1;s.wins++;p129ext("win",null,am,s);if(am.pelao&&!am.ley&&am.w>=P129_EVO){am.ley=1;am.n="Leyenda del Barrio";T.evo=am}}
    p129save();try{sfx.rank()}catch(_){}try{confetti()}catch(_){}}
  else if(T.miss>=P129_MISS){T.phase="run";let lv=0;try{lv=T.b.wildLv|0}catch(_){}T.steal=p129steal(st.cash,T.sp,lv,T.guard);st.cash=Math.max(0,(st.cash|0)-T.steal);s.talks.run++;
    try{updHud()}catch(_){}p129save();try{sfx.no()}catch(_){}}
  else T.phase="bye";
  try{T.b.active=false;T.b.phase="end"}catch(_){}
  p129rerender()}
function p129finish(to){const T=P129.talk;P129.talk=null;try{clearTimers()}catch(_){}const evo=T&&T.evo;
  if(to==="crew")p129openCrew(null);else p129out();if(evo)setTimeout(()=>p129glow(evo),400)}
function p129backToFight(){const T=P129.talk;if(!T||T.started)return;P129.talk=null;try{openScreen(renderBattle)}catch(_){p129out()}}
function p129out(){try{toWorld()}catch(_){}}
function p129rerender(){try{if(typeof screen!=="undefined"&&screen===p129talkView)p129talkView()}catch(_){}}

function p129pips(n,mx,on,off){let h="";for(let i=0;i<mx;i++)h+=`<i class="${i<n?on:off}"></i>`;return h}
function p129foeBox(T){return `<div class="win p129foe"><canvas id="p129cv" class="p129big" width="96" height="96" aria-hidden="true"></canvas><div class="stack" style="gap:6px;min-width:0;flex:1">
   <b style="font-size:16px">${p129esc(T.name)}</b>
   <div class="p129meter"><span class="lbl">Confianza</span><span class="p129pips" role="progressbar" aria-label="Confianza · Trust" aria-valuenow="${T.conf}" aria-valuemin="0" aria-valuemax="${P129_CONF}">${p129pips(T.conf,P129_CONF,"on","")}</span>${p129gl("Trust")}</div>
   <div class="p129meter"><span class="lbl">Paciencia</span><span class="p129pips pat" role="progressbar" aria-label="Paciencia · Patience" aria-valuenow="${P129_MISS-T.miss}" aria-valuemin="0" aria-valuemax="${P129_MISS}">${p129pips(P129_MISS-T.miss,P129_MISS,"on","")}</span>${p129gl("Patience")}</div></div></div>`}
/* «Vendedor de la playa» → «el vendedor de la playa», «Señora Rina» → «la señora Rina», «La artesana» → «la artesana» */
function p129art(w){w=String(w||"alguien del barrio").replace(/^./,c=>c.toLowerCase());return /^(el|la|los|las|un|una|alguien)\s/.test(w)?w:(/^(señora|vendedora|artesana|policía)\b/.test(w)&&!/^policía/.test(w)?"la ":"el ")+w}
function p129cue(T,q){const f=p129esc(T.name);
  if(q.src==="cp"&&q.heard)return `<div>🎭 ${f} repite algo que oyó en el barrio. ¿Qué oíste?${p129gl("It repeats something it overheard. What did you hear?")}</div>`;
  if(q.src==="cp")return `<div>🎭 ${f} imita a ${p129esc(q.who)}. ¿Qué le contestas?${p129gl("It does an impression of someone in Emily's family. What do you answer?")}</div>`;
  return `<div>🎭 ${f} se hace pasar por ${p129esc(p129art(q.who))}. ¿Qué le contestas?${p129gl("It plays someone from the barrio. Answer like you would.")}</div>`}
function p129talkView(){const T=P129.talk,v=p129viewEl();if(!v)return;if(!T){p129out();return}
  const q=p129q(),f=p129esc(T.name);let h=`<div class="stack e108 p129 hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">💬 ¿Hablamos?</h1>`+
    (T.phase==="ask"&&!T.started?`<button class="btn sm" id="p129back" type="button" aria-label="Volver a la pelea · Back">⚔ Mejor peleamos ${p129chip("B")}${p129gl("Back to the fight")}</button>`:"")+`</div>`;
  if(T.phase==="ask"||T.phase==="res"){h+=p129foeBox(T)+`<div class="win stack">`+p129cue(T,q);
    const shown=T.eye||T.phase==="res";
    h+=shown?`<div class="p129line" lang="es">«${p129esc(q.line)}»</div>`:`<div class="p129line muted" aria-label="Texto escondido · Words hidden">🔊 …</div>`;
    if(q.en)h+=`<span class="hz-gl p129nar" data-l96="1">${p129esc(q.en)}</span>`;
    if(q.voiced)h+=`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="p129pl" type="button">🔊 Otra vez ${p129chip("X")}${p129gl("Play again")}</button>`+(shown?"":`<button class="btn sm" id="p129eye" type="button">👁 Ver texto ${p129chip("Y")}${p129gl("Show the words")}</button>`)+`</div>`;
    h+=`<div class="opts">${q.opts.map((o,i)=>{let c="";if(T.phase==="res"){if(o.ok)c=" ok";else if(i===T.pick)c=" no"}
      return `<button class="opt p129opt${c}" type="button" data-p129o="${i}" lang="es" ${T.phase==="res"?"disabled":""}><span class="k">${"ABC"[i]}</span><span class="c108">${o.ic?p129esc(o.ic)+" ":""}${p129esc(o.t)}</span></button>`}).join("")}</div>`;
    if(T.phase==="ask"){const tx=p129ext("tinto",{pr:P129_TINTO,add:1},T,false),can=!T.tinto&&(st.cash|0)>=tx.pr;
      h+=p129hint([["DP","elige"],["A","contesta"]].concat(q.voiced?[["X","oír otra vez"]]:[],q.voiced&&!shown?[["Y","ver texto"]]:[],T.started?[]:[["B","volver a la pelea"]]));
      h+=`<button class="btn wide" id="p129tinto" type="button" ${can?"":"disabled"}>☕ Ofrecer un tinto · $${tx.pr}${p129gl(T.tinto?"Already offered":"Offer it a coffee: +"+tx.add+" trust")}</button>`;
      if(T.mamador&&T.start&&!T.started)h+=`<div class="small">😏 ${p129esc(p129mName(T.mamador))} le mamó gallo y ya va +${T.start} de confianza.${p129gl("Your teaser buddy cracked a joke: +"+T.start+" trust to start.")}</div>`}
    else{const o=q.opts[T.pick],ok=!!o.ok,rt=q.opts.find(x=>x.ok);
      h+=`<div class="why ${ok?"ok":"no"} p129res">`+(ok?`<b>✅ ¡Eso! La confianza sube.</b>${p129gl("Nice! Trust goes up.")}`:`<b>😬 Uy, eso no le gustó.</b>${p129gl("Oops, it didn't like that.")}`);
      if(o.re&&o.re.say)h+=`<div class="small" style="margin-top:6px"><b>${f}:</b> <span lang="es">«${p129esc(o.re.say)}»</span>${p129has(o.re.say)?` <button class="btn sm" id="p129re" type="button" aria-label="Escuchar · Listen">🔊</button>`:""}</div>`;
      if(!ok&&rt)h+=`<div style="margin-top:6px">Así se dice: <b lang="es">«${p129esc(rt.t)}»</b>${p129gl("Here's how you say it:")}</div>`;
      if(o.re&&o.re.why)h+=`<span class="hz-gl p129nar" data-l96="1">${p129esc(o.re.why)}</span>`;
      if(q.cueEn)h+=`<span class="hz-gl p129nar" data-l96="1">${p129esc("«"+q.line+"» = "+q.cueEn)}</span>`;
      if(q.rightEn)h+=`<span class="hz-gl p129nar" data-l96="1">${p129esc("«"+(q.right||rt.t)+"» = "+q.rightEn)}</span>`;
      h+=`</div>`+(q.voiced?p129hint([["X","oír otra vez"]]):"")+`<button class="btn gold wide" id="p129next" type="button">▶ Seguir ${p129chip("A")}${p129gl("Continue")}</button>`}
    h+=`</div>`}
  else if(T.phase==="join"){const m=T.res.m,Tm=P129_T[m.t],pk=p129perk(m),fe=m.v?P129_FERIA[m.vc|0]:null;
    h+=`<div class="win stack p129join" style="align-items:center;text-align:center"><canvas id="p129cv" class="p129big p129shine" width="96" height="96" aria-hidden="true"></canvas>
     <h2 class="pix" style="font-size:16px">🎉 ¡${f} se une a La Pandilla!</h2>${p129gl(T.name+" joins your crew!")}
     <div>Temperamento: <b>${Tm.ic} ${p129esc(Tm.es)}</b>${p129gl("Temperament: "+Tm.en)}</div>
     <div class="p129perk">${p129esc(pk[0])}${p129gl(pk[1])}</div>
     ${fe?`<div class="p129feria">✨ ¡Colores de feria! Salió ${p129esc(fe[1])}.${p129gl("Fair colours! A rare "+fe[2]+" look. Just for show.")}</div>`:""}
     <div class="small">Emily: «¡Eche, qué nota! Ya es de la pandilla.»${p129gl("Emily: «Wow, awesome! It's part of the crew now.»")}</div>
     ${T.res.pelao?`<div class="small">🧒 Y El Pelao del barrio también se te pegó.${p129gl("And El Pelao, the neighbourhood kid, tagged along too.")}</div>`:""}
     <div class="small">+${P129_JOINXP} XP</div></div>
     <button class="btn gold wide" id="p129crewgo" type="button">🤝 Ver La Pandilla ${p129chip("A")}${p129gl("See your crew")}</button><button class="btn wide" id="p129next" type="button">▶ Seguir${p129gl("Continue")}</button>`}
  else if(T.phase==="run"){h+=`<div class="win stack" style="text-align:center;align-items:center"><canvas id="p129cv" class="p129big p129flee" width="96" height="96" aria-hidden="true"></canvas>`+
     (T.steal>0?`<h2 class="pix" style="font-size:15px">💸 ${f} te tumbó $${T.steal} y se voló.</h2>${p129gl(T.name+" swiped $"+T.steal+" and ran off.")}`:`<h2 class="pix" style="font-size:15px">💨 ${f} se voló.</h2>${p129gl(T.name+" ran off.")}`)+
     `<div>Así es la calle, mi llave. La próxima le hablas más suave.${p129gl("That's the street, buddy. Next time, talk smoother.")}</div></div>
     <button class="btn gold wide" id="p129next" type="button">▶ Seguir ${p129chip("A")}${p129gl("Continue")}</button>`}
  else{h+=`<div class="win stack" style="text-align:center">🤷 ${f} se aburrió y se fue. No pasa nada.${p129gl("It got bored and left. No harm done.")}</div><button class="btn gold wide" id="p129next" type="button">▶ Seguir ${p129chip("A")}${p129gl("Continue")}</button>`}
  v.innerHTML=h+`</div>`;
  try{const c=v.querySelector("#p129cv");if(c&&typeof drawMonster==="function"){const L=T.phase==="join"?p129mLook(T.res.m):{seed:typeof spSeed==="function"?spSeed(T.sp):T.sp*97+11,col:(p129sp()[T.sp]||{}).col||"#7FB2FF"};drawMonster(c,L.seed,L.col,false)}}catch(_){}
  const on=(sel,fn)=>{const e=v.querySelector(sel);if(e)e.onclick=fn};
  on("#p129back",p129backToFight);on("#p129pl",()=>p129play(q&&q.line));on("#p129eye",()=>{T.eye=true;p129talkView()});on("#p129tinto",p129tinto);
  on("#p129re",()=>{const o=q&&q.opts[T.pick];if(o&&o.re)p129play(o.re.say)});on("#p129next",p129next);on("#p129crewgo",()=>p129finish("crew"));
  if(v.querySelectorAll)v.querySelectorAll("[data-p129o]").forEach(e=>e.onclick=()=>p129pickOpt(+e.getAttribute("data-p129o")));
  setTimeout(()=>{try{const e=v.querySelector(T.phase==="ask"?"[data-p129o]":T.phase==="join"?"#p129crewgo":"#p129next");if(e)e.focus({preventScroll:true})}catch(_){}},40)}

/* ---------- crew screen and Barriodex ---------- */
function p129openCrew(back){P129.back=back||null;const s=p129S();if(!s.pelao){p129givePelao();P129.banner=1}openScreen(p129crewView)}
function p129leave(){const f=P129.back;P129.back=null;P129.banner=null;if(f)f();else p129out()}
function p129stH(on){return on?"✓ Va contigo"+p129gl("With you · press again to rest"):`<span class="p129kb">Toca</span>${p129chip("A")}<span class="p129pad">Oprime</span> para que te acompañe`+p129gl("Press to bring along")}
/* LB / RB: the pad layer switches [role=tab]; La Pandilla and the Barriodex are two tabs */
function p129tabs(cur){return `<div class="p129tabs" role="tablist" aria-label="La Pandilla">${p129chip("LB")}<button class="p129tab${cur==="crew"?" on":""}" id="p129tabc" type="button" role="tab" aria-selected="${cur==="crew"}">🤝 Pandilla</button>`+
  `<button class="p129tab${cur==="dex"?" on":""}" id="p129tabd" type="button" role="tab" aria-selected="${cur==="dex"}">📖 Barriodex</button>${p129chip("RB")}</div>`}
function p129wireTabs(v){const c=v.querySelector("#p129tabc"),d=v.querySelector("#p129tabd");if(c)c.onclick=()=>{if(!p129onScr(p129crewView))openScreen(p129crewView)};if(d)d.onclick=()=>{if(!p129onScr(p129dexView))openScreen(p129dexView)}}
/* choosing a buddy updates the cards in place, so the pad's focus ring stays on the card you pressed */
function p129crewSync(){const v=p129viewEl();if(!v||!v.querySelectorAll||!p129onScr(p129crewView))return false;const s=p129S(),cards=[...v.querySelectorAll("[data-p129m]")];
  if(!cards.length||cards.length!==s.crew.length)return false;
  cards.forEach(c=>{const on=s.act===c.getAttribute("data-p129m");c.classList.toggle("on",on);c.setAttribute("aria-pressed",String(on));const e=c.querySelector(".p129st");if(e)e.innerHTML=p129stH(on)});return true}
function p129setAct(id){const s=p129S(),m=s.crew.find(x=>x.id===id);if(!m)return;
  if(s.act===id){s.act=null;p129toast("😴 "+p129mName(m)+" se queda descansando. · Resting for now.")}else{s.act=id;p129toast("🤝 "+p129mName(m)+" va contigo. · With you now.")}
  p129save();if(!p129crewSync())try{p129crewView()}catch(_){}}
function p129crewView(){const v=p129viewEl();if(!v)return;const s=p129S();
  let h=`<div class="stack e108 p129 hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">🤝 La Pandilla</h1><button class="btn sm" id="p129bk" type="button" aria-label="Volver · Back">◀ Volver ${p129chip("B")}${p129gl("Back")}</button></div>`+p129tabs("crew");
  if(P129.banner)h+=`<div class="win p129new">🧒 El Pelao se pegó a tu pandilla. Es chiquito, pero con ${P129_EVO} victorias se vuelve Leyenda del Barrio.${p129gl("El Pelao, a scrappy barrio kid, joined your crew. He's small now, but "+P129_EVO+" wins turn him into a Legend.")}</div>`;
  h+=`<div class="win small">Tu compa activo te acompaña en las peleas salvajes. Para sumar a alguien, en una pelea salvaje <span class="p129kb">toca</span><span class="p129pad">elige</span> «💬 ¿Hablamos?».${p129gl("Your active buddy joins you in wild fights. To add someone, pick «¿Hablamos?» in a wild fight.")}</div><div class="p129grid">`;
  const f0=(s.crew.find(m=>m.id===s.act)||s.crew[0]||{}).id;
  s.crew.forEach(m=>{const T=P129_T[m.t]||{},pk=p129perk(m),on=s.act===m.id;
    /* «p129goldf» steers the pad layer's first focus (it prefers a class containing «gold») onto the active buddy */
    h+=`<button class="p129card${on?" on":""}${m.ley?" ley":""}${m.id===f0?" p129goldf":""}" type="button" data-p129m="${p129esc(m.id)}" aria-pressed="${on}"><canvas class="p129sm${m.ley||m.v?" p129shine":""}" data-p129cv="${p129esc(m.id)}" width="48" height="48" aria-hidden="true"></canvas>
     <span class="p129ct"><b>${p129esc(p129mName(m))}</b>${m.v?" ✨":""}${m.ley?" 👑":""}
      <span class="p129tl">${T.ic||""} ${p129esc(T.es||"")}${p129gl(T.en||"")}</span>
      <span class="p129pk">${p129esc(pk[0])}${p129gl(pk[1])}</span>
      ${m.pelao&&!m.ley?`<span class="p129evo"><span class="p129bar"><i style="width:${Math.min(100,Math.round((m.w|0)/P129_EVO*100))}%"></i></span>🏆 ${m.w|0}/${P129_EVO} victorias para volverse Leyenda${p129gl((m.w|0)+"/"+P129_EVO+" wins to become a Legend")}</span>`:`<span class="p129tl">🏆 ${m.w|0} victorias${p129gl((m.w|0)+" wins")}</span>`}${p129ext("card","",m)}
      <span class="p129st">${p129stH(on)}</span></span></button>`});
  h+=`</div><button class="btn gold wide" id="p129dex" type="button">📖 Barriodex ${p129chip("RB")}${p129gl("Every foe, temperament and fair-colour variant")}</button></div>`;
  v.innerHTML=h;
  if(v.querySelectorAll){v.querySelectorAll("[data-p129cv]").forEach(c=>{const m=s.crew.find(x=>x.id===c.getAttribute("data-p129cv"));if(m&&typeof drawMonster==="function")try{const L=p129mLook(m);drawMonster(c,L.seed,L.col,!!m.ley)}catch(_){}});
    v.querySelectorAll("[data-p129m]").forEach(e=>e.onclick=()=>p129setAct(e.getAttribute("data-p129m")))}
  p129wireTabs(v);const bk=v.querySelector("#p129bk");if(bk)bk.onclick=p129leave;const dx=v.querySelector("#p129dex");if(dx)dx.onclick=()=>openScreen(p129dexView);
  setTimeout(()=>{try{const e=v.querySelector(".p129card.on")||v.querySelector(".p129card");if(e)e.focus({preventScroll:true})}catch(_){}},40)}
function p129dexView(){const v=p129viewEl();if(!v)return;const s=p129S(),SP=p129sp(),G=p129gold(),N=SP.filter((_,i)=>i!==G).length;
  const seen=SP.filter((_,i)=>i!==G&&s.seen[i]).length,rec=SP.filter((_,i)=>i!==G&&s.rec[i]).length,vr=Object.keys(s.vars).length,tf=P129_TK.filter(k=>s.temps[k]).length;
  let h=`<div class="stack e108 p129 hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📖 Barriodex</h1><button class="btn sm" id="p129dbk" type="button" aria-label="Volver · Back">◀ Volver ${p129chip("B")}${p129gl("Back")}</button></div>${p129tabs("dex")}
   <div class="win small">Vistos ${seen}/${N} · En la pandilla ${rec}/${N} · Colores de feria ${vr}${p129gl("Seen · In your crew · Fair-colour variants")}</div><div class="p129dex">`;
  let d0=1;SP.forEach((S,i)=>{if(i===G)return;const se=s.seen[i]|0,r=s.rec[i]|0;
    h+=`<div class="p129row${d0?" p129goldf":""}" tabindex="0">`;d0=0;h+=`${se?`<canvas class="p129sm" data-p129sp="${i}" width="40" height="40" aria-hidden="true"></canvas>`:`<span class="p129unk" aria-hidden="true">?</span>`}
     <span class="p129ct"><b>${se?p129esc(p129name(S.n)):"???"}</b>${s.vars[i]?" ✨":""}${se?`<span class="p129tl">Visto ×${se} · Pandilla ×${r}</span>${p129gl("Seen "+se+" · In your crew "+r)}`:p129gl("Not seen yet")}</span></div>`});
  h+=`</div><div class="win stack"><div class="lbl">Temperamentos ${tf}/${P129_TK.length}${p129gl("Temperaments found")}</div>`+
    P129_TK.map(k=>{const T=P129_T[k],d=T.d(T.amt[1]);return s.temps[k]?`<div class="p129row" tabindex="0"><span class="p129ic">${T.ic}</span><span class="p129ct"><b>${p129esc(T.es)}</b><span class="p129tl">${p129esc(d[0])}</span>${p129gl(T.en+": "+d[1])}</span></div>`
      :`<div class="p129row" tabindex="0"><span class="p129ic">❔</span><span class="p129ct"><b>???</b>${p129gl("Not found yet")}</span></div>`}).join("")+
    `</div><div class="win small">✨ Colores de feria: más o menos 1 de cada ${P129_VAR} que se unen sale con colores raros. Solo es pinta, no da poder.${p129gl("About 1 in "+P129_VAR+" recruits comes in rare fair colours. Just a look, no extra power.")}</div></div>`;
  v.innerHTML=h;
  if(v.querySelectorAll)v.querySelectorAll("[data-p129sp]").forEach(c=>{const i=+c.getAttribute("data-p129sp");try{if(typeof drawMonster==="function")drawMonster(c,typeof spSeed==="function"?spSeed(i):i*97+11,SP[i].col,false)}catch(_){}});
  p129wireTabs(v);const bk=v.querySelector("#p129dbk");if(bk)bk.onclick=()=>openScreen(p129crewView);
  setTimeout(()=>{try{const f=v.querySelector(".p129row")||bk;if(f)f.focus({preventScroll:true})}catch(_){}},40)}

/* keyboard: a/b/c or 1-3 pick, Escape backs out (never abandons a talk that has started) */
function p129key(e){try{const k=e.key;let used=false;
  const gw=document.getElementById("p129glow");if(gw&&k==="Escape"){gw.remove();e.preventDefault();e.stopImmediatePropagation();return}
  if(typeof mode==="undefined"||mode!=="screen"||typeof screen==="undefined")return;
  if(screen===p129talkView&&P129.talk){const T=P129.talk;
    if(T.phase==="ask"&&T.pick==null&&k&&k.length===1&&!e.ctrlKey&&!e.altKey&&!e.metaKey){const j="abc123".indexOf(k.toLowerCase());if(j>=0&&p129q()&&p129q().opts[j%3]){p129pickOpt(j%3);used=true}}
    /* Esc / pad Ⓑ: back to the fight only before the first answer; mid-talk it says why it stays; after the outcome it continues */
    if(k==="Escape"){if(T.phase==="ask"&&!T.started)p129backToFight();else if(T.phase==="join"||T.phase==="run"||T.phase==="bye")p129next();
      else p129toast("💬 Ya le estás hablando: contesta para terminar la charla. · You're mid-talk: answer to finish it.");used=true}}
  else if(screen===p129crewView&&k==="Escape"){p129leave();used=true}
  else if(screen===p129dexView&&k==="Escape"){openScreen(p129crewView);used=true}
  if(used){e.preventDefault();e.stopImmediatePropagation()}}catch(_){}}

/* ---------- style: 12 px minimum, 44 px targets, visible focus ---------- */
function p129css(){if(document.getElementById("p129css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="p129css">
.p129 .hz-gl,.p129chip .hz-gl,.p129talkb .hz-gl,#p129menu .hz-gl,.p129glowc .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.p129foe{display:flex;gap:12px;align-items:center}
.p129big{width:96px;height:96px;image-rendering:pixelated;flex:none}.p129sm{width:48px;height:48px;image-rendering:pixelated;flex:none}
.p129meter{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}.p129meter .hz-gl{display:inline!important}
.p129pips{display:inline-flex;gap:4px}.p129pips i{width:18px;height:14px;border-radius:3px;border:2px solid #e9b23c;background:transparent}
.p129pips i.on{background:#e9b23c}.p129pips.pat i{border-color:#6cc3e6}.p129pips.pat i.on{background:#6cc3e6}
.p129line{font-size:17px;font-weight:700}.p129nar{margin-top:2px}
.p129 .opt,.p129 .btn,.p129card,.p129talkb{min-height:44px}
.p129res{margin-top:4px}.p129perk{font-size:14px;font-weight:700}.p129feria{color:#FF4FD8;font-weight:700}
.p129grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.p129card{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:10px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;cursor:pointer}
.p129card.on{border-color:#e9b23c;box-shadow:inset 0 0 0 2px rgba(233,178,60,.45)}.p129card.ley{background:linear-gradient(#4a3416,#3a2a1c)}
.p129card:focus-visible,.p129 .opt:focus-visible,.p129row:focus-visible,.p129 .btn:focus-visible,.p129talkb:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.p129ct{display:flex;flex-direction:column;gap:2px;min-width:0}.p129tl,.p129pk,.p129st,.p129evo{font-size:13px}.p129st{color:#e9b23c;font-weight:700;margin-top:2px}
.p129bar{display:block;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:3px 0}.p129bar i{display:block;height:100%;background:#e9b23c}
.p129dex{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px}
.p129row{display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.05);font-size:14px}
.p129unk{width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;font-size:20px;border:2px dashed #8a6a3c;border-radius:6px;flex:none}
.p129ic{font-size:22px;width:40px;text-align:center;flex:none}
.p129chip{display:flex;flex-direction:column;justify-content:center;font-size:12px;font-weight:700;padding:4px 8px;border-radius:8px;border:1px solid #e9b23c;color:#e9b23c;max-width:150px}
.p129chs{font-weight:400;font-size:12px}
.p129talkb{border-color:#e9b23c;font-weight:700}
.p129new{border:2px solid #e9b23c}
body:not([data-input=pad]) .p129pad{display:none!important}body[data-input=pad] .p129kb{display:none!important}
body[data-input=pad] .p129opt .k{display:none}
.p129 .hz-b,.p129glowc .hz-b{margin-left:4px}
.p129hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px}.p129hint span{display:inline-flex;gap:4px;align-items:center}
.p129tabs{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.p129tab{min-height:44px;padding:6px 14px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;font-weight:700;cursor:pointer}
.p129tab.on{border-color:#e9b23c;background:#e9b23c;color:#2a1700}
.p129tab:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.p129shine{filter:drop-shadow(0 0 6px #FFD23F)}
.p129glowc{max-width:460px;text-align:center;align-items:center}
@media (prefers-reduced-motion:no-preference){.p129shine{animation:p129pulse 1.6s ease-in-out infinite alternate}.p129flee{animation:p129run .9s ease-in forwards}}
@keyframes p129pulse{from{filter:drop-shadow(0 0 2px #FFD23F)}to{filter:drop-shadow(0 0 12px #FFD23F)}}
@keyframes p129run{to{transform:translateX(140px);opacity:0}}
</style>`)}

try{p129css()}catch(_){}
try{p129install()}catch(e){console.warn("p129 install",e)}
/* register in El Parche's «🎮 Después de tu día» list */
try{window.HZparcheMods=window.HZparcheMods||[];window.HZparcheMods.push({id:"pandilla",icon:"🤝",es:"La Pandilla",en:"Talk foes into your crew",rank:0,available:()=>true,
  badge:()=>{try{const s=p129S();return s.crew.length?s.crew.length+" en la pandilla":""}catch(_){return ""}},open:()=>p129openCrew(()=>{try{window.HZparche122?window.HZparche122():p129out()}catch(_){p129out()}})})}catch(_){}
window.HZpandilla129={open:()=>p129openCrew(null),dex:()=>openScreen(p129dexView),talk:p129open,state:()=>p129S(),active:p129act};
window.HZpandilla129_test={P129,p129ext,p129S,p129fx,p129perk,p129recruit,p129givePelao,p129steal,p129pick,p129encPool,p129cpItem,p129talkable,p129start,p129onAnswer,p129win,
  p129open,p129pickOpt,p129tinto,p129next,p129resolve,p129backToFight,p129talkView,p129crewView,p129dexView,p129setAct,p129openCrew,p129deco,p129key,p129name,p129mName,
  consts:{P129_CONF,P129_MISS,P129_TINTO,P129_EVO,P129_VAR,P129_QN,P129_JOINXP},TEMPS:P129_T};
})();
