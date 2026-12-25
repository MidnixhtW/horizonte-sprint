/* dz172a_rt (s172 lead decisions, runtime half of tools/dz172a.js). All names end in _172z.
   1. Crates on the shelves: a new stall «📦 Las cajas de Seño Toña» in La Tienda sells two crates for in-game pesos only.
      Contents are battle consumables and cosmetics only (never creatures, never learning progress, nothing that moves Nivel or
      rank). Each card shows what it can bring and the exact odds (60% / 30% / 10%) before you buy, plus its guarantee: after
      4 commons in a row the next one is uncommon or rare (the counter shows on the card). Opening: one short box animation, then
      the result; no reels, no near-miss. Pesos only come from play; nothing here costs real money (there is none in the game).
      Scratch cards and lotteries stay off every shelf (the old shelves already drop them; this stall never sells them).
   3. Family framing: scenes where señorita Rina or Tía Tachi appear in Cartagena open with one short unvoiced line saying they
      came to visit from Florida; in «Almuerzo con la familia de Emily» the señor is Don Rafael, the neighbour hosting the lunch.
      Recorded lines are never changed: only labels and one added caption.
   Odds are exact and fixed (Math.random against 0.6 / 0.3 / 0.1; window.HZcrate172z.rng can be swapped in tests). No network. */
(function(){
if(window.HZ172zok)return;
const W_172z=window;
const esc_172z=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const T_172z=()=>W_172z.HZshop132_test||null;
const save_172z=()=>{try{save()}catch(_){}};
const toast_172z=t=>{try{toast(t)}catch(_){}};

/* ================= 1. crates ================= */
const ODDS_172z={c:.6,u:.3,r:.1},PITY_172z=4;
const TIER_172z={c:["común","common"],u:["poco común","uncommon"],r:["rara","rare"]};
/* each option: [shop item id, how many]; "look" = one outfit or cap from Seño Yeison's rack that you don't have yet */
const CR_172z={
 mercado:{ic:"📦",es:"Caja del mercado",en:"Market crate",pr:45,
  c:[["coffee",2],["intel",1],["hook",1],["panela",1]],u:[["mre",1],["wingman",1],["calco",1],["calco2",1]],r:[["look",1]],rf:[["mre",2]],
  txt:{c:["2 tintos, 1 pista, 1 truco o 1 agua de panela","2 coffees, 1 clue, 1 memory trick or 1 panela water"],
       u:["1 arepa con huevo, 1 Xolo o 1 calcomanía","1 egg arepa, 1 Xolo call or 1 sticker"],
       r:["una pinta nueva: ropa, gafas o gorra","a new look: clothes, sunglasses or a cap"]},
  en2:{c:"coffees, clue, trick or panela water",u:"egg arepa, Xolo or sticker",r:"a new look"}},
 heroica:{ic:"🧰",es:"Caja de La Heroica",en:"La Heroica crate",pr:110,
  c:[["coffee",3],["intel",2],["mre",1]],u:[["wingman",2],["mre",2],["calco",1],["calco2",1]],r:[["look",1]],rf:[["mre",3]],
  txt:{c:["3 tintos, 2 pistas o 1 arepa con huevo","3 coffees, 2 clues or 1 egg arepa"],
       u:["2 Xolos, 2 arepas con huevo o 1 calcomanía","2 Xolo calls, 2 egg arepas or 1 sticker"],
       r:["una pinta nueva: ropa, gafas o gorra","a new look: clothes, sunglasses or a cap"]},
  en2:{c:"coffees, clues or egg arepa",u:"Xolo calls, egg arepas or sticker",r:"a new look"}}};
const ORDER_172z=["mercado","heroica"];
const STALL_172z="cajas";
const V_172z={ic:"📦",es:"Las cajas de Seño Toña",en:"Seño Toña's crates",who:"Seño Toña",place:"Bazurto",tab:"Seño Toña",
 sub:["Bazurto · cajas con cosas pa' la pelea y pintas nuevas","Bazurto market · crates with battle supplies and new looks"],
 hi:[["¡Buenas, mi amor! Cada caja dice lo que trae. Mire bien antes de comprar.","Hi, dear! Every crate says what's inside. Look closely before you buy."],
  ["¡Ajá! Aquí no hay trampa: lo que dice la caja, eso es lo que trae.","No tricks here: what the crate says is what it brings."]],
 of:["Mire, hoy las cajas llegaron recién armadas.","Look, the crates came in freshly packed today."],
 ok:["¡Eso, mi amor! Tenga.","That's it, dear! Here you go."],
 re:r=>["Tranquilo, mi amor, se dice: «"+r+"». Tenga.","Easy, dear, that's how you say it. Here you go."],
 talk:[["Yo vendo en Bazurto desde que era una pelada.","I've sold at Bazurto since I was a girl."],
  ["Las cajas las armo yo misma, con lo que me sobra del puesto.","I pack the crates myself, with what's left over at my stall."],
  ["Si le salen muchas comunes, tranquilo: después de cuatro seguidas, la otra es mejor.","If you get lots of commons, relax: after four in a row, the next one is better."]],
 talk2:["Aquí se paga con lo que uno se gana jugando. Nada más.","Here you pay with what you earn by playing. Nothing else."],
 talk3:["Usted ya es cliente fijo, mi amor. Siga practicando, que se le nota.","You're a regular now, dear. Keep practising, it shows."]};
function st_172z(){try{const s=st.cr172z=st.cr172z&&typeof st.cr172z==="object"?st.cr172z:{};s.pity=s.pity&&typeof s.pity==="object"?s.pity:{};s.log=Array.isArray(s.log)?s.log:[];s.n=s.n|0;return s}catch(_){return null}}
const R_172z={rng:()=>Math.random(),res:null};
function cash_172z(){try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}}
function item_172z(id){const T=T_172z();return T&&T.S132SH_BY?T.S132SH_BY[id]:null}
function room_172z(id,n){const T=T_172z(),it=item_172z(id);if(!T||!it)return false;let h=0;try{h=T.s132shHave(id)|0}catch(_){h=0}return h+n<=(it.cap||9)}
function looksLeft_172z(){const T=T_172z();if(!T)return[];const s=T.s132shS();return T.S132SH_ITEMS.filter(it=>it.k==="look"&&!T.s132shOwned(it.id,s))}
function optsOf_172z(C,tier){if(tier==="r"){return looksLeft_172z().length?C.r:C.rf.filter(([id,n])=>room_172z(id,n))}
  return C[tier].filter(([id,n])=>room_172z(id,n))}
/* the roll: one draw against the printed odds; the guarantee only removes «común» (uncommon 30 : rare 10 = 75 % / 25 %) */
function tier_172z(k){const s=st_172z(),p=(s&&s.pity[k])|0,x=R_172z.rng();
  if(p>=PITY_172z){return x<ODDS_172z.u/(ODDS_172z.u+ODDS_172z.r)?"u":"r"}
  return x<ODDS_172z.c?"c":x<ODDS_172z.c+ODDS_172z.u?"u":"r"}
function name_172z(id,n){const it=item_172z(id);if(!it)return[id,id];return[(n>1?n+" × ":"")+it.es,(n>1?n+" × ":"")+it.en]}
function grant_172z(C,tier){const T=T_172z();let t=tier,opts=optsOf_172z(C,t);
  /* full bag: the same tier from the other options, then the tier above (never a lower prize than rolled) */
  if(!opts.length&&t==="c"){t="u";opts=optsOf_172z(C,t)}if(!opts.length&&t!=="r"){t="r";opts=optsOf_172z(C,t)}
  if(!opts.length)return null;
  const [id,n]=opts[Math.min(opts.length-1,Math.floor(R_172z.rng()*opts.length))];
  if(id==="look"){const L=looksLeft_172z();const it=L[Math.min(L.length-1,Math.floor(R_172z.rng()*L.length))];T.s132shGrant(it.id);return{tier:t,id:it.id,ic:it.ic,es:it.es,en:it.en,look:1}}
  for(let i=0;i<n;i++)T.s132shGrant(id);const it=item_172z(id),nm=name_172z(id,n);return{tier:t,id,n,ic:it&&it.ic||"🎁",es:nm[0],en:nm[1]}}
function buy_172z(k){const C=CR_172z[k],s=st_172z(),T=T_172z();if(!C||!s||!T)return{err:"off"};
  if(cash_172z()<C.pr)return{err:"cash",need:C.pr-cash_172z()};
  const rolled=tier_172z(k),g=grant_172z(C,rolled);if(!g)return{err:"full"};
  st.cash=cash_172z()-C.pr;s.n++;s.pity[k]=g.tier==="c"?((s.pity[k]|0)+1):0;s.log.push([k,g.tier,g.id]);if(s.log.length>40)s.log.shift();
  try{const sh=T.s132shS();sh.buy[STALL_172z]=(sh.buy[STALL_172z]|0)+1}catch(_){}
  save_172z();try{updHud()}catch(_){}
  R_172z.res={k,g,t:Date.now()};return{ok:1,g}}
function pityH_172z(k){const p=((st_172z()||{}).pity||{})[k]|0;
  return p>=PITY_172z?`<span class="cr172z-pity on">✅ Seguro activo: la próxima es poco común o rara.<span class="en154">Guarantee on: the next one is uncommon or rare.</span></span>`
   :`<span class="cr172z-pity">🛡️ Tras 4 comunes seguidas, la próxima es poco común o rara · ${p}/4<span class="en154">After 4 commons in a row, the next is uncommon or rare · ${p}/4</span></span>`}
function cardH_172z(k){const C=CR_172z[k],can=cash_172z()>=C.pr;
  const pc=t=>Math.round(ODDS_172z[t]*100)+"%";
  const row=t=>`<span class="cr172z-row"><b>${TIER_172z[t][0][0].toUpperCase()+TIER_172z[t][0].slice(1)} ${pc(t)}</b> ${esc_172z(C.txt[t][0])}</span>`;
  const en=`${["c","u","r"].map(t=>TIER_172z[t][1][0].toUpperCase()+TIER_172z[t][1].slice(1)+": "+C.en2[t]).join(" · ")}.`;
  return `<button class="cr172z-card${can?"":" off"}" type="button" data-cr172z="${k}" aria-disabled="${!can}" aria-label="${esc_172z(C.es+" · $"+C.pr+" · común 60%, poco común 30%, rara 10%")}">`+
   `<span class="cr172z-hd"><span class="cr172z-ic" aria-hidden="true">${C.ic}</span><span class="cr172z-nm">${esc_172z(C.es)} <span class="cr172z-en">· ${esc_172z(C.en)}</span></span><span class="cr172z-pr">$${C.pr}</span></span>`+
   `<span class="cr172z-odds">Puede traer · ${pc("c")} / ${pc("u")} / ${pc("r")}</span>${row("c")}${row("u")}${row("r")}<span class="en154">${esc_172z(en)}</span>${pityH_172z(k)}`+
   (can?"":`<span class="cr172z-need">Te faltan $${C.pr-cash_172z()}.<span class="en154">You need $${C.pr-cash_172z()} more.</span></span>`)+`</button>`}
function resH_172z(){const r=R_172z.res,C=CR_172z[r.k],g=r.g,tn=TIER_172z[g.tier];
  return `<div class="win cr172z-res" role="status"><div class="cr172z-box" aria-hidden="true">${C.ic}</div>`+
   `<div class="cr172z-out"><span class="cr172z-tier t-${g.tier}">Sorpresa ${tn[0]}<span class="en154">${tn[1]}</span></span>`+
   `<span class="cr172z-got"><span aria-hidden="true">${g.ic}</span> ${esc_172z(g.es)}<span class="en154">${esc_172z(g.en)}${g.look?" · in Tu rincón to wear":""}</span></span>`+
   `<span class="cr172z-left small">Te quedan $${cash_172z()}.<span class="en154">$${cash_172z()} left.</span></span></div>`+
   `<button class="btn gold wide" type="button" id="cr172zOk" data-cr172z-ok="1">Seguir<span class="en154">Continue</span></button></div>`}
function stallH_172z(k){if(k!==STALL_172z)return"";
  if(R_172z.res&&Date.now()-R_172z.res.t<120000)return resH_172z();
  /* like the other stalls: the ring starts on the first crate you can pay for (unless you already moved it) */
  const go=()=>{try{const a=document.activeElement,v=document.getElementById("view");if(!v||!v.querySelector(".cr172z-list"))return;
    /* the shop's own late re-focus (+700 ms) lands on its first control when a stall has no item cards: take the ring back from it */
    const first=v.querySelector("[data-s132a]");
    if(a&&a!==document.body&&a!==v&&a!==first&&!(a.classList&&a.classList.contains("s132shtab"))&&v.contains(a))return;
    const e=v.querySelector(".cr172z-card:not(.off)")||v.querySelector(".cr172z-card");if(e)e.focus()}catch(_){}};setTimeout(go,80);setTimeout(go,820);
  return `<div class="cr172z-list">${ORDER_172z.map(cardH_172z).join("")}</div>`}
function focus_172z(sel){const go=()=>{try{const v=document.getElementById("view"),e=v&&v.querySelector(sel);if(e&&e.focus)e.focus()}catch(_){}};setTimeout(go,60);setTimeout(go,820)}
function rerender_172z(){const T=T_172z();try{if(T&&T.S132SH)T.S132SH.v="stall"}catch(_){}try{const f=T&&T.s132shStallView;if(f)f()}catch(_){}}
document.addEventListener("click",e=>{try{const t=e.target&&e.target.closest&&e.target.closest("[data-cr172z],[data-cr172z-ok]");if(!t||!t.closest("#s132shRoot"))return;
  e.preventDefault();e.stopPropagation();
  if(t.hasAttribute("data-cr172z-ok")){const k=R_172z.res&&R_172z.res.k;R_172z.res=null;rerender_172z();focus_172z(k?`[data-cr172z="${k}"]`:".cr172z-card");return}
  const k=t.getAttribute("data-cr172z"),r=buy_172z(k);
  if(r.err==="cash"){toast_172z("Te faltan $"+r.need+" pa' esa caja. Los pesos salen de jugar. · You need $"+r.need+" more; pesos come from playing.");return}
  if(r.err==="full"){toast_172z("Tu morral está lleno de todo lo que trae esa caja. · Your bag is full of everything that crate brings.");return}
  if(r.err)return;
  rerender_172z();focus_172z("#cr172zOk")}catch(err){console.warn("cr172z",err)}},true);
function install_172z(){const T=T_172z();if(!T||!T.S132SH_V||!T.S132SH_STALLS)return false;
  if(!T.S132SH_V[STALL_172z])T.S132SH_V[STALL_172z]=V_172z;if(!T.S132SH_STALLS.includes(STALL_172z))T.S132SH_STALLS.push(STALL_172z);
  const H=W_172z.HZshop132_ext&&typeof W_172z.HZshop132_ext==="object"?W_172z.HZshop132_ext:(W_172z.HZshop132_ext={});
  if(!H.__172z){H.__172z=1;const prev=H.stallExtra;H.stallExtra=function(d,k,...a){let r=d;if(typeof prev==="function"){const x=prev.call(this,d,k,...a);if(x!==undefined&&x!==null)r=x}return k===STALL_172z?String(r||"")+stallH_172z(k):r}}
  return true}
/* scratch cards / lotteries never show on a shelf: the stall list and the legacy shelves are checked on every shop draw */
const CHANCE_172z=/raspa y gana|scratch|rasca|loter[ií]a|lotter|lotto|sorteo|raffle|mystery crate/i;
function shelfGuard_172z(){try{const v=document.getElementById("view");if(!v)return;
  /* the luck games: no «Raspa y gana» entry, and any other route into its screens goes back to the luck menu */
  if(/Raspa y gana/.test(v.textContent||"")&&!v.querySelector("#s132shRoot")){
    v.querySelectorAll("button").forEach(b=>{if(/Raspa y gana/.test(b.textContent||""))b.remove()});
    if(v.querySelector("#suBuy,[data-c],#suOk")&&/🪙 Raspa y gana/.test((v.textContent||"").slice(0,400))){try{if(W_172z.HZsuerte123&&HZsuerte123.open)HZsuerte123.open()}catch(_){}}}
  if(!v.querySelector("#s132shRoot,#s132shToStalls"))return;
  v.querySelectorAll(".prod,.s132shcard").forEach(c=>{if(CHANCE_172z.test(c.textContent||""))c.remove()});
  /* the crate stall has no closer look, wish pin or pages: drop those hints */
  if(v.querySelector(".cr172z-list,.cr172z-res"))v.querySelectorAll(".s132shhint>span").forEach(s=>{if(/mirar de cerca|lo quiero|página/.test(s.textContent||""))s.remove()})}catch(_){}}

/* ================= 3b. Baye is never placed (lead, s172) =================
   His rounds leave c_almuerzo, f_dinner, f_sobremesa and f_qurbono, and so does Fredo's «…con mi papá» round in c_almuerzo; the
   scenes get shorter (no filler), pick is clamped so scoring counts only the rounds that are played. */
const NOBAYE_172z=["c_almuerzo","f_dinner","f_sobremesa","f_qurbono"];
const dropR_172z=(k,r)=>!r||/\bBaye\b/.test(r.who||"")||(k==="c_almuerzo"&&/con mi papá/.test(r.say||""));
function noBaye1_172z(k,S){if(!S||!Array.isArray(S.rounds))return;const R=S.rounds.filter(r=>!dropR_172z(k,r));if(R.length!==S.rounds.length)S.rounds=R;if(S.pick)S.pick=Math.min(S.pick,R.length)}
/* ev_novena and the ci2 story: text that fits the visit; until re-recorded, the old clip does not play under it */
const NOV_172z={old:"Hoy rezamos la novena en la casa de Tía Tachi. Después hay natilla y buñuelos.",es:"Hoy rezamos la novena en la casa de la familia. Después hay natilla y buñuelos.",en:"Today we pray the novena at the family's house. Afterwards there's natilla and buñuelos."};
function novena1_172z(S){if(S&&Array.isArray(S.rounds))S.rounds.forEach(r=>{if(r&&r.say===NOV_172z.old){r.say=NOV_172z.es;r.en=NOV_172z.en}})}
function scenes_172z(){try{const O=(()=>{try{return typeof ORIG!=="undefined"?ORIG:null}catch(_){return null}})();
  for(const k of NOBAYE_172z){noBaye1_172z(k,W_172z.SCN&&SCN[k]);if(O&&O[k])noBaye1_172z(k,O[k])}
  novena1_172z(W_172z.SCN&&SCN.ev_novena);if(O&&O.ev_novena)novena1_172z(O.ev_novena)}catch(_){}}
/* the ci2 story text is changed at build time (tools/dz172a.js); these parts of ci2.mp3 are jumped over until re-recorded:
   sentence 1 (old text), the removed Baye sentence, sentence 6 (old text). Read by the patched ciStart timeupdate handler. */
const CI2_172z={skip:[[0,4.86],[8.7,11.4],[18.6,21.76]]};
W_172z.HZci2skip172z={ci2:CI2_172z.skip};

/* ================= 3. family framing ================= */
const FR_172z={both:["La señorita Rina y la tía Tachi vinieron de visita desde Florida.","Señorita Rina and Aunt Tachi are visiting from Florida."],
 rina:["La señorita Rina vino de visita desde Florida.","Señorita Rina is visiting from Florida."],
 tachi:["La tía Tachi vino de visita desde Florida.","Aunt Tachi is visiting from Florida."]};
const FK_172z={c_almuerzo:"both",f_dinner:"both",familia:"both",f_mesa:"both",boss_1:"both",
 parents:"rina",b_heritage:"rina",f_sobremesa:"rina",f_qurbono:"rina",ev_velitas:"rina",boss_0:"rina",boss_15:"rina",boss_19:"rina",
 boss_22:"tachi",boss_18:"tachi",f_pascua:"tachi",ev_novena:"tachi"};
const VEC_172z=["Almuerzo en casa de Don Rafael, el vecino.","Lunch at the home of Don Rafael, the neighbour."];
const VECW_172z=["Don Rafael, el vecino","Don Rafael, the neighbour"];
const DAD_172z=["El papá de Emily","Emily's dad"];
function line_172z(k){const f=FR_172z[FK_172z[k]];if(!f)return null;return k==="parents"?[f[0]+" "+VEC_172z[0],f[1]+" "+VEC_172z[1]]:f}
/* the parents scene: its señor is the neighbour (labels only; every recorded line stays word for word) */
function relabel_172z(){try{const S=W_172z.SCN&&SCN.parents;if(!S)return;(S.rounds||[]).forEach(r=>{if(r&&r.who===DAD_172z[0])r.who=VECW_172z[0]});
  if(S.who===DAD_172z[0])S.who=VECW_172z[0]}catch(_){}}
function titleOf_172z(k){try{const S=SCN[k];return S&&S.title?String(S.title).trim():""}catch(_){return""}}
function txt0_172z(el){if(!el)return"";const c=el.cloneNode(true);c.querySelectorAll(".hz-gl,.en154").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()}
function sceneKey_172z(v){const pre=v.querySelector("#ml169d");let t="";
  if(pre){t=txt0_172z(pre.querySelector(".st169d"));t=t.replace(/\s*·\s*New lines before the scene.*$/,"")}
  else{const h=v.querySelector(".stack>.row h1, .stack>.row>h1");if(!h||!v.querySelector("canvas.scene-art"))return null;t=txt0_172z(h)}
  if(!t)return null;for(const k of Object.keys(FK_172z)){const T0=titleOf_172z(k);if(T0&&(t===T0||t.indexOf(T0)===0))return{k,pre:!!pre}}return null}
function swapDad_172z(root){const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const L=[];while((n=tw.nextNode()))L.push(n);
  L.forEach(x=>{const t=x.nodeValue;if(!t)return;let u=t;if(u.indexOf(DAD_172z[0])>=0)u=u.split(DAD_172z[0]).join(VECW_172z[0]);if(u.indexOf(DAD_172z[1])>=0)u=u.split(DAD_172z[1]).join(VECW_172z[1]);if(u!==t)x.nodeValue=u});
  root.querySelectorAll("[data-src]").forEach(e=>{const s=e.getAttribute("data-src");if(s&&s.indexOf(DAD_172z[0])>=0)e.setAttribute("data-src",s.split(DAD_172z[0]).join(VECW_172z[0]))})}
/* a caption in a header band: absolutely placed between the title and the right-hand button, so it adds no height; false when
   there is not room for it (the title is long or the text is large) */
function hdr_172z(row,title,html){try{if(getComputedStyle(row).position==="static")row.style.position="relative";
  const d=document.createElement("div");d.className="fr172z fr172z-hd small";d.setAttribute("role","note");d.innerHTML=html;row.appendChild(d);
  const rr=row.getBoundingClientRect(),btn=[...row.querySelectorAll("button")].filter(b=>b.getClientRects().length).pop();
  let tr={right:rr.left};if(title){const g=document.createRange();g.selectNodeContents(title);tr=g.getBoundingClientRect()}
  const bl=btn?btn.getBoundingClientRect().left:rr.right,avail=bl-16-(tr.right+16);
  const no=()=>{d.remove();row.setAttribute("data-fr172z","0");return false};
  if(avail<260)return no();
  d.style.right=Math.max(8,rr.right-bl+16)+"px";d.style.maxWidth=avail+"px";
  if(d.getBoundingClientRect().height>rr.height+2)return no();return true}catch(_){return false}}
const CUR_172z={k:null,told:false};
function toastOnce_172z(k,L){if(CUR_172z.k===k&&CUR_172z.told)return;CUR_172z.k=k;CUR_172z.told=true;toast_172z(L[0]+" · "+L[1])}
function frame_172z(){try{const v=document.getElementById("view");if(!v)return;const m=sceneKey_172z(v);if(!m)return;const L=line_172z(m.k);if(!L)return;
  if(m.k==="parents")swapDad_172z(v);
  if(v.querySelector(".fr172z,[data-fr172z]"))return;
  const html=`<span lang="es">${esc_172z(L[0])}</span><span class="en154">${esc_172z(L[1])}</span>`;
  /* the pre-scene list: the line sits in the header band, right of the title, so the cards keep all their room */
  if(m.pre){const p=v.querySelector("#ml169d .h169d");if(!p)return;if(!hdr_172z(p,p.firstElementChild,html))toastOnce_172z(m.k,L);return}
  const cv=v.querySelector("canvas.scene-art");
  if(!cv||!cv.getClientRects().length){const h=v.querySelector(".stack>.row h1");const row=h&&h.closest(".row");if(!row||!hdr_172z(row,h,html))toastOnce_172z(m.k,L);return}
  /* a caption laid over the bottom of the scene picture: it takes no height, so the answers never move */
  const d=document.createElement("div");d.className="fr172z fr172z-cap";d.setAttribute("role","note");
  let gap=0;try{gap=parseFloat(getComputedStyle(cv.parentElement).rowGap)||0}catch(_){}d.style.marginTop=(-gap)+"px";
  d.innerHTML=`<div class="fr172z-in small">${html}</div>`;cv.after(d)}catch(_){}}
function wrapScene_172z(){const f=W_172z.startScene;if(typeof f!=="function"||f.__172z)return;
  const g=function(key){if(key==="parents")relabel_172z();if(NOBAYE_172z.includes(key)||key==="ev_novena")scenes_172z();CUR_172z.k=key;CUR_172z.told=false;const r=f.apply(this,arguments);setTimeout(frame_172z,0);setTimeout(frame_172z,120);return r};g.__172z=1;W_172z.startScene=g;try{startScene=g}catch(_){}}

/* ================= wiring ================= */
function wire_172z(){install_172z();relabel_172z();scenes_172z();wrapScene_172z()}
wire_172z();setTimeout(wire_172z,1500);setTimeout(wire_172z,6000);
function view_172z(){const v=document.getElementById("view");if(!v)return setTimeout(view_172z,500);let t=0;
  new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;frame_172z();shelfGuard_172z()},30)}).observe(v,{childList:true,subtree:true})}
view_172z();
W_172z.HZcrate172z={CR:CR_172z,ODDS:ODDS_172z,PITY:PITY_172z,V:V_172z,R:R_172z,set rng(f){R_172z.rng=f},get rng(){return R_172z.rng},buy:buy_172z,tier:tier_172z,state:st_172z,install:install_172z,CHANCE:CHANCE_172z};
W_172z.HZframe172z={FR:FR_172z,FK:FK_172z,VEC:VEC_172z,VECW:VECW_172z,line:line_172z,frame:frame_172z,relabel:relabel_172z,NOBAYE:NOBAYE_172z,NOV:NOV_172z,CI2:CI2_172z,scenes:scenes_172z};
W_172z.HZ172zok=1;
})();
