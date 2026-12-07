/* ---------- 59. Aventura: the user's handheld-RPG spec (2026-12-01) ----------
   1  Upgrades you can feel: armour adds elemental resistance, charms carry an element that counters matching foes
      (45% less damage taken, +18% strike damage). Battles show the foe's element; the shop shows your loadout numbers
      and the next upgrade. Chests drop coins on top of their loot.
   2  World and story unfold gradually: as your level rises, El Olvido's story moves on and the barrio opens up with new
      transport, a capture net for your first partner, gear and plot twists. Beats arrive one at a time, only on the calm
      map, as a talk with someone you know (Spanish first, English at levels 1-2). 📜 Historia keeps the log.
   3  Steam Deck layout: battles use the 16:10 screen side by side (scene left, prompt and answers right), text is
      16-20px, and a slim top HUD shows hearts, XP, streak and gold on every screen; right answers pulse it.
   4  More visual aids: picture cues in scenes and relaxed checks too (never when the picture would give the answer). */

document.head.insertAdjacentHTML("beforeend","<style id=\"aventura59\">"+"#hzTop{position:fixed;left:0;right:0;top:0;z-index:40;display:none;align-items:center;gap:10px;padding:7px 14px;background:var(--panel,#0f172a);border-bottom:2px solid var(--line,#2a3550);color:var(--ink,#e9eefc);font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}\nbody.hz-screen #hzTop{display:flex}\nbody.hz-screen #view{padding-top:58px}\n#hzTop .tbar{position:relative;width:130px;height:14px;border:2px solid var(--line,#2a3550);border-radius:4px;overflow:hidden;background:#0a0f1e;flex:none}\n#hzTop .tbar>i{display:block;height:100%;width:0;transition:width .22s ease-out}\n#hzTop .tbar.hp>i{background:var(--hp,#ff5c7a)}\n#hzTop .tbar.xp>i{background:var(--xp,#4fe3e3)}\n#hzTop .tnum{min-width:58px;text-align:right}\n#hzTop .tchip{padding:2px 8px;border:2px solid var(--line,#2a3550);border-radius:999px;font-size:13px;white-space:nowrap}\n#hzTop .tchip.gold{color:var(--gold,#ffd166);border-color:var(--gold,#ffd166)}\n#hzTop #hzTopHot{opacity:.45}\n#hzTop #hzTopHot.on{opacity:1;color:var(--bad,#ff5c7a);border-color:var(--bad,#ff5c7a)}\n.hz-pulse{animation:hzPulse .45s ease-out}\n@keyframes hzPulse{0%{transform:scale(1)}35%{transform:scale(1.18);filter:brightness(1.5)}100%{transform:scale(1)}}\n.hz-el{display:inline-flex;align-items:center;gap:4px;margin-left:6px;padding:1px 7px;border:1px solid var(--ec,#94a3b8);border-radius:999px;color:var(--ec,#94a3b8);font-size:11px;letter-spacing:.04em;vertical-align:middle;white-space:nowrap}\n.hz-gstats{gap:8px}\n.hz-grow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}\n.hz-gstat{padding:6px 4px;border:1px solid var(--line,#2a3550);border-radius:10px;text-align:center}\n.hz-gstat b{display:block;font-size:18px;color:var(--gold,#ffd166);font-variant-numeric:tabular-nums}\n.hz-gstat span{font-size:10px;letter-spacing:.06em;text-transform:uppercase;opacity:.72}\n@media (min-width:1000px){\n  .wrap{max-width:1180px}\n  body.hd .wrap{max-width:1180px}\n  #view{padding:0 2px 24px}\n  .bt{display:grid;grid-template-columns:minmax(0,44%) minmax(0,1fr);column-gap:22px;row-gap:10px;align-items:start}\n  .bt>.row{grid-column:1/-1}\n  .bt>.arena{grid-column:1;grid-row:2 / span 30;height:clamp(340px,54vh,560px)}\n  .bt>*:not(.row):not(.arena){grid-column:2}\n  .bt .slab{font-size:22px;line-height:1.35;min-height:92px}\n  .bt .opt{font-size:19px}\n  .bt .why{font-size:17px;line-height:1.45}\n  .bt .hcard .hn{font-size:13px}\n  .bt .deck{gap:8px}\n  .hz-grow{grid-template-columns:repeat(4,minmax(0,1fr))}\n}\n@media (min-width:1000px) and (min-height:700px){\n  body{font-size:17px}\n  .small{font-size:14px}\n}\n@media (prefers-reduced-motion:reduce){\n  .hz-pulse{animation:none}\n  #hzTop .tbar>i{transition:none}\n}"+"\n@media (min-width:1000px) and (min-height:700px){body{font-size:18px}.small{font-size:16px}.q{font-size:20px}}</style>");
const $59=s=>document.querySelector(s);
const clamp59=(n,a,b)=>Math.max(a,Math.min(b,n));

/* ---- 1. elements ---- */
const ELEM59=[{k:"fire",n:"Fuego",i:"🔥",c:"#FF7A45"},{k:"water",n:"Agua",i:"💧",c:"#48C6EF"},{k:"air",n:"Aire",i:"🌪️",c:"#C9A2FF"},{k:"earth",n:"Tierra",i:"🌿",c:"#8BE15D"}];
function hash59(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function foeElem59(f){if(!f)return ELEM59[0];if(f.elIdx==null)f.elIdx=hash59(String(f.n||"gremlin")+"|"+String(f.seed||0))%4;return ELEM59[f.elIdx%4]}
function charmKey59(){const k=st.gear&&st.gear.eq&&st.gear.eq.charm;const g=k&&GEAR[k];return g&&g.el?g.el:null}
function charmElem59(){const k=charmKey59();return k?ELEM59.find(e=>e.k===k)||null:null}
const counters59=()=>{const b=typeof battle!=="undefined"?battle:null;return !!(b&&b.foe&&charmKey59()&&charmKey59()===foeElem59(b.foe).k)};
window.elemGuard=function(){if(counters59()){setTimeout(()=>{try{popText("RESISTIDO","var(--sky)")}catch(e){}},40);return .55}return 1};
window.elemBonus=function(){return counters59()?1.18:1};
try{Object.keys(GEAR).forEach(k=>{const g=GEAR[k];if(!g||typeof g.d!=="string")return;
  if(g.el){const e=ELEM59.find(x=>x.k===g.el);if(e&&g.d.indexOf("Counters")<0)g.d+=" Counters "+e.i+" "+e.n+" foes: 45% less damage taken, +18% damage dealt."}
  if(g.fx&&g.fx.res&&g.d.indexOf("Elemental guard")<0)g.d+=" Elemental guard -"+Math.round(g.fx.res*100)+"%."})}catch(e){}
function elemTag59(){try{const b=typeof battle!=="undefined"?battle:null;if(!b||!b.foe||!view||view.hidden)return;const nameEl=view.querySelector(".fname");if(!nameEl||nameEl.querySelector(".hz-el"))return;
  const e=foeElem59(b.foe),m=charmKey59()===e.k;nameEl.insertAdjacentHTML("beforeend",`<span class="hz-el hz-nogl" style="--ec:${e.c}" title="Elemento del rival · foe element">${e.i} ${e.n}${m?" · ¡contrarrestado!":""}</span>`)}catch(e){}}
try{const _rb59=renderBattle;renderBattle=function(){const r=_rb59.apply(this,arguments);try{elemTag59();hudRefresh59()}catch(e){}return r}}catch(e){}
/* shop: your loadout and the next upgrade */
function gearPanel59(){try{if(typeof shopTab==="undefined"||shopTab!=="gear"||!view||view.querySelector(".hz-gstats"))return;const f=fx();const owned=new Set(st.gear.own.concat(Object.values(st.gear.eq).filter(Boolean)));
  const next=Object.keys(GEAR).filter(k=>!owned.has(k)).map(k=>({k,p:GEAR[k].price})).sort((a,b)=>a.p-b.p)[0];const chests=CHESTS.filter(c=>!st.chests.includes(c.id)).length;const ce=charmElem59();
  const card=document.createElement("div");card.className="win stack hz-gstats";
  card.innerHTML=`<div class="row" style="justify-content:space-between"><h2 class="pix" style="font-size:12px;margin:0">Tu equipo · your loadout</h2><span class="small muted">${ce?ce.i+" counters "+ce.n:"No charm element yet"}</span></div>
   <div class="hz-grow"><div class="hz-gstat"><b>+${Math.round((f.atk||0)*100)}%</b><span>Damage</span></div><div class="hz-gstat"><b>${f.def||0}</b><span>Armour</span></div><div class="hz-gstat"><b>${Math.round((f.res||0)*100)}%</b><span>Elemental</span></div><div class="hz-gstat"><b>${Math.round((.06+(f.crit||0))*100)}%</b><span>Crit zone</span></div></div>
   <div class="small">${next?`Next upgrade: <b>${esc(GEAR[next.k].n)}</b> $${next.p} · ${st.cash>=next.p?"<span style=\"color:var(--good)\">you can afford it</span>":"$"+(next.p-st.cash)+" to go"}`:"Every piece owned. Push them to Mk III."}</div>
   <div class="small muted">${chests} chest${chests===1?"":"s"} left in the barrio · each drops coins on top of its loot · gremlins pay for right answers.</div>`;
  const seg=view.querySelector(".seg");if(seg)seg.insertAdjacentElement("afterend",card);else view.insertBefore(card,view.firstChild)}catch(e){}}
try{const _rs59=renderShop;renderShop=function(){const r=_rs59.apply(this,arguments);try{gearPanel59()}catch(e){}return r}}catch(e){}

/* ---- 2. world and story unfolding ---- */
function grantVeh59(k){try{if(!st.garage)st.garage={own:["walk"],on:"walk",tele:false};if(!st.garage.own.includes(k)){st.garage.own.push(k);st.garage.on=k;return "🛹 "+VEH[k].n+" · "+VEH[k].d}gainCash(60);return "You already had the "+VEH[k].n+": +$60 instead."}catch(e){return ""}}
function grantGear59(k){try{if(!st.gear.own.includes(k))st.gear.own.push(k);st.gear.eq[GEAR[k].slot]=k;return "🎒 "+GEAR[k].n+" equipped."}catch(e){return ""}}
const BEATS59=[
 {id:"s2",lv:2,who:"Xolo",es:"El Olvido no se come cualquier palabra: se come los nombres. Cada jefe que vences devuelve uno.",en:"El Olvido doesn't eat just any word: it eats names. Every boss you beat brings one back.",rew:()=>{st.items.net=(st.items.net||0)+1;return grantVeh59("skate")+" · Emily gives you a capture net: win a fight, throw it, and your first partner joins you."}},
 {id:"s3",lv:3,who:"Baye",es:"Mijo, le presto la bici. Pero no me lea el correo de los vecinos, ¿oyó?",en:"Son, I'll lend you the bike. But don't read the neighbours' mail, you hear?",rew:()=>grantVeh59("bike")},
 {id:"s4",lv:4,who:"Abuela Carmen",es:"Yo tengo una lista de nombres. Cada vez que aprendes, tacho uno. Faltan muchos, mijo.",en:"I keep a list of names. Every time you learn, I cross one out. Many are left, dear.",rew:()=>{st.items.intel=(st.items.intel||0)+3;return "🧭 3 Pistas from Abuela's notebook."}},
 {id:"s5",lv:5,who:"Tío Jairo",es:"El taller abre de noche. Te dejé el scooter cargado. ¡No me lo rayes, sobrino!",en:"The garage opens at night. I left the scooter charged for you. Don't scratch it, nephew!",rew:()=>grantVeh59("scooter")},
 {id:"s6",lv:6,who:"Emily",es:"Amor, alguien le está dando nombres al Olvido. La letra es redonda, de oficina.",en:"Love, someone is feeding names to El Olvido. The handwriting is round, office-style.",rew:()=>{gainCash(120);st.items.net=(st.items.net||0)+2;return "💵 $120 from the lost-and-found box and 2 capture nets."}},
 {id:"s8",lv:8,who:"Tío Jairo",es:"Mi mototaxi pasa por el monte sin despertar a nadie. Es tuyo un rato.",en:"My mototaxi rolls through the tall grass without waking anyone. It's yours for a while.",rew:()=>grantVeh59("tug")},
 {id:"s10",lv:10,who:"Andrés",es:"¡Llave! En la Aduana te sellaron los papeles y te miraron raro. Toma, con esto llegas a todo lado.",en:"Bro! At Customs they stamped your papers and gave you a weird look. Here, with this you get everywhere.",rew:()=>{gainCash(150);return grantVeh59("hover")}},
 {id:"s13",lv:13,who:"Padre Juan",es:"Hijo, todos los nombres robados pasan por una sola oficina: la Notaría. Aprende las palabras antes de hablar.",en:"Son, every stolen name goes through one office: the Notary. Learn the words before you speak.",rew:()=>grantGear59("coin")+" · +$200 in unclaimed notary fees."},
 {id:"s16",lv:16,who:"Emily",es:"Mi amor, desde el aire se ve todo el barrio. El final está cerca.",en:"My love, from the air you can see the whole barrio. The ending is close.",rew:()=>grantVeh59("jetpack")}];
if(!Array.isArray(st.beats))st.beats=[];
const calm59=()=>typeof mode!=="undefined"&&mode==="world"&&!(typeof dlgOpen!=="undefined"&&dlgOpen)&&view.hidden&&!document.querySelector(".nudge,.overlay")&&!(typeof PEND54!=="undefined"&&PEND54)&&!(typeof DIR!=="undefined"&&Date.now()-(DIR.lastNudge||0)<45000);
let beatT59=0;
function beats59(){try{if(!calm59()||Date.now()-beatT59<20000)return;const lv=level(st.xp),b=BEATS59.find(x=>x.lv<=lv&&!st.beats.includes(x.id));if(!b)return;beatT59=Date.now();st.beats.push(b.id);
  let rew="";try{rew=b.rew()||""}catch(e){}save();updHud();const L=lv54()<=2;
  dialog([{who:b.who,t:b.es+(L?" ("+b.en+")":"")},{who:"📜 Historia",t:(L?"New in the barrio: ":"Nuevo en el barrio: ")+rew}],()=>{try{cheer55("boone",cmsg55("¡El barrio se abre!","the barrio opens up!"))}catch(e){}});try{sfx.rank()}catch(e){}}catch(e){console.warn(e)}}
try{const _tw59=toWorld;toWorld=function(){const r=_tw59.apply(this,arguments);try{hudRefresh59();setTimeout(beats59,1500)}catch(e){}return r}}catch(e){}
setInterval(()=>{try{if(calm59())beats59()}catch(e){}},15000);
function historia59(){const done=BEATS59.filter(b=>st.beats.includes(b.id)),nx=BEATS59.find(b=>!st.beats.includes(b.id));
  view.innerHTML=`<div class="stack hz-nogl"><div class="row" style="justify-content:space-between"><h1 class="pix" style="font-size:15px">📜 Historia · the story so far</h1>${backBtn("Back")}</div>
   ${done.length?done.map(b=>`<div class="win stack" style="gap:4px"><b>${esc(b.who)}</b><div lang="es">«${esc(b.es)}»</div><div class="small muted">${esc(b.en)}</div></div>`).join(""):`<div class="win small">The story starts once you reach level 2. Play a story or a scene.</div>`}
   ${nx?`<div class="win small muted">Next chapter at level ${nx.lv} · you're level ${level(st.xp)}.</div>`:`<div class="win small">You've seen every chapter so far.</div>`}</div>`;wireBack()}
window.HZhistoria=()=>openScreen(historia59);
HZafter54("renderMenu",()=>{try{if(document.getElementById("hist59"))return;const m=[...view.querySelectorAll("button")].find(b=>/Más · More/.test(b.textContent));if(m){m.insertAdjacentHTML("beforebegin",`<button class="btn wide" id="hist59" style="text-transform:none">📜 Historia · ${st.beats.length}/${BEATS59.length} chapters</button>`);document.getElementById("hist59").onclick=window.HZhistoria}}catch(e){}});

/* ---- 3. slim top HUD on every screen ---- */
function makeHud59(){if($59("#hzTop"))return;const t=document.createElement("div");t.id="hzTop";t.className="hz-nogl";t.setAttribute("role","status");
  t.innerHTML=`<span class="tchip" title="Hearts">❤️</span><span class="tbar hp"><i id="hzTopHpBar"></i></span><span class="tnum" id="hzTopHp">0/0</span><span class="tnum" id="hzTopLv">LV1</span><span class="tbar xp"><i id="hzTopXpBar"></i></span><span class="tchip" id="hzTopHot">🔥 0</span><span class="tchip gold" id="hzTopCash">$0</span>`;document.body.appendChild(t)}
function hudRefresh59(){try{makeHud59();const mh=maxHP(),hp=Math.max(0,st.hp|0);$59("#hzTopHpBar").style.width=clamp59(hp/mh*100,0,100)+"%";$59("#hzTopHp").textContent=hp+"/"+mh;
  const lv=level(st.xp),a=25*(lv-1)**2,b=25*lv**2;$59("#hzTopXpBar").style.width=clamp59((st.xp-a)/Math.max(1,b-a)*100,0,100)+"%";$59("#hzTopLv").textContent="LV"+lv;
  const hot=$59("#hzTopHot");hot.textContent="🔥 "+(st.hot||0);hot.classList.toggle("on",(st.hot||0)>=3);$59("#hzTopCash").textContent="$"+st.cash;
  document.body.classList.toggle("hz-screen",!!(view&&!view.hidden));
  const cash=document.getElementById("hCash");if(cash){let w=document.getElementById("hzWH");if(!w){cash.insertAdjacentHTML("beforebegin",`<span class="chip hz-nogl" id="hzWH" title="Hearts · streak"></span>`);w=document.getElementById("hzWH")}w.textContent="❤️ "+hp+"/"+mh+" · 🔥 "+(st.hot||0)}}catch(e){}}
function pulse59(sel){try{const el=$59(sel);if(!el)return;el.classList.remove("hz-pulse");void el.offsetWidth;el.classList.add("hz-pulse");setTimeout(()=>el.classList.remove("hz-pulse"),520)}catch(e){}}
try{const _uh59=updHud;updHud=function(){const r=_uh59.apply(this,arguments);try{hudRefresh59()}catch(e){}return r}}catch(e){}
try{const _os59=openScreen;openScreen=function(){const r=_os59.apply(this,arguments);try{hudRefresh59()}catch(e){}return r}}catch(e){}
try{const _an59=answer;answer=function(){const r=_an59.apply(this,arguments);try{hudRefresh59();const b=typeof battle!=="undefined"?battle:null;if(b&&b.lastOk){pulse59("#hzTopXpBar");pulse59("#hzTopHot")}else if(b&&b.pick!==-1)pulse59("#hzTopHpBar")}catch(e){}return r}}catch(e){}
try{const _st59=strike;strike=function(){const r=_st59.apply(this,arguments);try{hudRefresh59();pulse59("#hzTopCash")}catch(e){}return r}}catch(e){}
drill47=(function(prev){return function(cfg){(cfg.rounds||[]).forEach(r=>{const o=r.on;r.on=ok=>{try{if(o)o(ok)}finally{if(ok){setTimeout(()=>{hudRefresh59();pulse59("#hzTopXpBar")},50)}}}});return prev.apply(this,arguments)}})(drill47);
hudRefresh59();

/* ---- 4. picture cues in scenes and relaxed checks ---- */
function cue59(text,answer){const v=vizFind58(text);if(!v)return null;if(answer&&NORM58(answer).indexOf(v.w)>=0)return null;return v}
const cueHTML59=v=>`<div class="hz-viz hz-nogl" id="cue59"><span class="hz-viz-e" aria-hidden="true">${v.i}</span><span class="hz-viz-w"><b>${esc(v.es)}</b><small>${esc(v.en)}</small></span><span class="hz-viz-tag">Pista visual</span></div>`;
HZafter54("scnPost",(r0,args)=>{try{const s=args[0];if(!s||s.phase!=="q")return;const r=s.rounds&&s.rounds[s.i];const q=view.querySelector('.q[lang="es"]');if(!r||!q||document.getElementById("cue59"))return;const v=cue59(r.say,r.ok);if(v)q.insertAdjacentHTML("afterend",cueHTML59(v))}catch(e){}});
try{const _cd59=chkDraw48;chkDraw48=function(C){const r=_cd59.apply(this,arguments);try{const q=C&&C.Q&&C.Q[C.i];if(q&&!document.getElementById("cue59")){const ok=(q.opts||[]).find(o=>o.ok);const v=cue59(strip51?strip51(q.q):q.q,ok&&ok.t);
  const host=[...view.querySelectorAll(".win")].find(w=>w.textContent.trim().length>0&&!w.querySelector("button"));if(v&&host)host.insertAdjacentHTML("afterend",cueHTML59(v))}}catch(e){}return r}}catch(e){}
window.HZ59ok=true;
