/* fx132shop runtime (s132): 🛒 La Tienda becomes three Cartagena stalls (spec: reports/Shop research (s132).md).
   Loaded by tools/fx132shop.js before </body>, after fx130pad and fx132spice, so its wrappers are outermost.
   1. Stalls: 🏪 Seño Nelly (Getsemaní: battle items, crew care, family gifts, usted), 🐟 Don Chepe (Bazurto: fishing, food, travel, usted),
      🧢 Yeison (Torre del Reloj: looks, picó decor, crew colours, tú). 30 items, fixed prices in pesos, a carry cap of 9 on consumables,
      «Cliente fijo» levels (5 / 15 purchases per stall) that unlock stock and two more «Charlar» lines, never decay, never discount.
   2. ⭐ Oferta del día: seeded from today() like dealCode(), one per stall at 25% off, the real base price shown, limit 1 a day,
      pinned in st.s132shop.ofd for the day. No countdown, no «last chance». The old dealCode() card and San Andresito tab are retired.
   3. Every purchase is a tiny exchange: the vendor's line (recorded clip only if VMAP/HZvm88 has it), a small English sub-line, then
      2-3 Spanish-only replies. A right pick: a happy reaction. A miss: a gentle recast. Both complete the purchase. Ⓑ cancels before
      paying. Reported as HZbr90.ans("s132:"+frame, 2, ok, "cold", n) and HZbus "p122" {mod:"tienda"}. Frames rotate per stall
      (never the same twice in a row; frames you missed come back first). Option order is hashed, never random.
   4. 🏠 Tu rincón: use field food (panela, mojarra, arepa), give gifts (fx129f Confianza, one gift a day each), wear shop looks, pick the
      picó paint, rest in the hammock, play your own picó once a day.
   5. Hooks (all chained, never replaced): renderShop (stall picker; the old shelves stay under «🧰 Equipo y estilo» without the
      Supplies and San Andresito tabs or the deal card), dealCode (retired), gainCash (earnings log), wildEncounter (Bajo perfil),
      arrive98 (bus pass / $8 fare), toWorld (daily crab, legacy reset), startBattle (picó: Vacilón +1 combo), renderBattle (LT pulse),
      renderMenu (🛒 button), HZpandilla129_test.p129tinto + a click guard on #p129tinto (Termo), ¿Hablamos? start (Bollo),
      HZpesca129_test.F.par setter (Sardina, Nylon), window.HZmap112 (Linterna sparkles), HZsc77 (pad X / Y).
   Pad: ✚ moves, Ⓐ buys, Ⓧ «Mirar de cerca», Ⓨ «Lo quiero» (save-up goal), LB / RB switch stalls ([role=tab]), LT / RT page, Ⓑ back.
   Rules: no chance anything, no typing, no tiles, no mic, no device TTS, no timers, Spanish-only reply options, pesos only.
   Names start with s132sh / S132SH. State: st.s132shop. API: window.HZshop132. Test hook: window.HZshop132_test.
   s132b expansion (2026-12-11):
   6. 🥭 A 4th stall, «La palenquera» Seño Dionisia (Plaza de Santo Domingo, walled city, usted, «mi amor» / «mijo»): fruit that heals
      from Tu rincón, cocadas as crew snacks (+1 combo in the next 3 street fights with a partner), alegrías as a family gift.
   7. 20 more items (50 in all): 🗝️ Llave de candado (HZspice132.shop.breakOne at the start of a boss fight or boss scene, one per boss,
      cap 3), ☕ Tinto cargado (HZspice132.shop.setWin: the stylish ring stays 600 ms next fight), rods (Caña de fibra → Caña del espigón,
      after Tachi's bamboo rod, through the F.par setter), a cooler, one gift per family member, two looks, gold picó paint, a 2nd sticker set.
   8. 💰 Vender: Don Chepe buys spare fish (st.s129.bag) at fixed prices with the same short exchange. He never takes the last one of a kind,
      nor the one Tía Tachi's vitrina still needs.
   9. Window-shopping: «Nuevo» on items you haven't seen at that stall, «Catálogo: tienes X de Y», and one «Lo más pedido» line from fixed
      rules (low HP → food, a boss ahead → lock key, spare fish → sell, …). */
/* s133: s132shExt("sellExtra") lets fx133up add «Cambalache» under Don Chepe's sell list.
   s134: s132shExt("frames" / "cardExtra" / "rinconExtra") let fx134gear add Don Ruperto's exchange frames, price tags and «Mis cacharros».
   s153: s132shExt("pickerExtra" / "stallExtra" / "paid") let fx153shop add family Mandados, la ñapa and Seño Nelly's cuaderno. */
(function(){
"use strict";
if(window.HZshop132)return;
const S132SH={v:null,stall:"nelly",back:null,legacy:false,ex:null,look:null,say:{},gift:null,pico:null,msg:null,talkT:null,obs:null,lastFocus:null,nu:{}};
const S132SH_STALLS=["nelly","chepe","yeison","dionisia"];
const S132SH_PAINT={tricolor:["#FCD116","tricolor","tricolour"],neon:["#2EE6D6","neón","neon"],cumbia:["#FF4F6E","cumbia","cumbia"],oro:["#E9B23C","dorado","gold"]};
const S132SH_PBASE=["tricolor","neon","cumbia"];   /* «Pintura de picó» sells these three; «Pintura dorada» adds oro */
const S132SH_CNT=["bajo","termo","bollo","sardina","llave","tintoc","cocada"];   /* counters kept in st.s132shop */
/* Cliente fijo thresholds per stall: Don Ruperto sells 11 one-time items, so his level 3 is at 10 buys (the others stay 5 / 15) */
const S132SH_TH=k=>k==="ruperto"?[5,10]:[5,15];
const S132SH_TINTO=5,S132SH_DEAL=.25,S132SH_FARE=8,S132SH_WIN2=600,S132SH_CAVA=2;
const S132SH_ROD={canafibra:{win:150,zone:.03},canaespigon:{win:300,zone:.06}};

/* ---------- helpers ---------- */
const s132shEsc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
/* s133: extension points for later modules (fx133up «Cambalache»): window.HZshop132_ext[name](default, ...args) may return a new value */
const s132shExt=(n,d,...a)=>{try{const H=window.HZshop132_ext;if(H&&typeof H[n]==="function"){const r=H[n](d,...a);if(r!==undefined&&r!==null)return r}}catch(e){console.warn("s132sh ext "+n,e)}return d};
const s132shGl=en=>`<span class="hz-gl" data-l96="1">${s132shEsc(en)}</span>`;
const s132shDay=()=>{try{if(typeof today==="function"){const d=today();if(d)return String(d)}}catch(_){}const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0")};
const s132shSeed=d=>{let h=7;for(const ch of String(d))h=(h*31+ch.charCodeAt(0))>>>0;return h};   /* the same hash dealCode() uses */
const s132shHash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const s132shDayNum=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d));return m?Math.floor(Date.UTC(+m[1],+m[2]-1,+m[3])/864e5):s132shSeed(d)};
const s132shVm=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const s132shHas=t=>!!(t&&s132shVm()[String(t).trim()]);
const s132shPlay=t=>{if(!s132shHas(t)||!window.HZplaySeq)return false;try{return window.HZplaySeq([String(t).trim()])!==false}catch(_){return false}};
const s132shSave=()=>{try{save()}catch(_){}};
const s132shToast=t=>{try{toast(t)}catch(_){}};
const s132shHud=()=>{try{updHud()}catch(_){}};
const s132shView=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}return document.getElementById("view")};
const s132shMax=()=>{try{return maxHP()}catch(_){return Math.max(1,(st&&st.hp)|0)}};
const s132shCash=()=>{try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}};
const s132shOpen=fn=>{try{openScreen(fn)}catch(_){try{fn()}catch(e){console.warn("s132sh",e)}}};
const s132shOnScr=()=>{try{const v=s132shView();return !!(v&&!v.hidden&&v.querySelector&&v.querySelector("#s132shRoot"))}catch(_){return false}};
const s132shCap1=t=>{t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1)};
/* Steam Deck glyph chips: the pad layer's .hz-b look, only while body[data-input=pad] */
const S132SH_G={A:["A","a","✕"],B:["B","b","○"],X:["X","x","□"],Y:["Y","y","△"],LB:["LB","sh","L1"],RB:["RB","sh","R1"],LT:["LT","sh","L2"],RT:["RT","sh","R2"],DP:["✚","","✚"]};
const s132shChip=k=>{const g=S132SH_G[k]||[k,"",k],alt=window.HZPS||(window.HZDECK&&/^(LB|RB|LT|RT)$/.test(k));return `<span class="hz-b ${g[1]} s132shpad" aria-hidden="true">${alt?g[2]:g[0]}</span>`};
const s132shHint=parts=>`<div class="s132shhint s132shpad" aria-hidden="true">${parts.map(([k,es])=>`<span>${k.split("/").map(s132shChip).join("")} ${s132shEsc(es)}</span>`).join("")}</div>`;

/* Spanish number words for prices (0-9999) */
const S132SH_U=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve",
  "veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
const S132SH_T=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
const S132SH_C=["","ciento","doscientos","trescientos","cuatrocientos","quinientos","seiscientos","setecientos","ochocientos","novecientos"];
function s132shNum(n){n=Math.max(0,Math.floor(+n||0));if(n<30)return S132SH_U[n];if(n<100){const u=n%10;return S132SH_T[Math.floor(n/10)]+(u?" y "+S132SH_U[u]:"")}
  if(n===100)return "cien";if(n<1000){const r=n%100;return S132SH_C[Math.floor(n/100)]+(r?" "+s132shNum(r):"")}
  const th=Math.floor(n/1000),r=n%1000;return (th===1?"mil":s132shNum(th)+" mil")+(r?" "+s132shNum(r):"")}

/* ---------- the three vendors ---------- */
const S132SH_V={
 nelly:{ic:"🏪",es:"La tienda de Seño Nelly",en:"Seño Nelly's corner shop",who:"Seño Nelly",place:"Getsemaní",tab:"Seño Nelly",
  sub:["Getsemaní · cosas pa' la pelea, pa' la pandilla y regalos","Getsemaní corner shop · battle items, crew care, family gifts"],
  hi:[["¡Ajá, mijo! ¿Qué le provoca hoy?","Well hey, son! What are you in the mood for today?"],["Entre, entre, que afuera está haciendo un calor que no se aguanta.","Come in, come in, it's unbearably hot out there."]],
  of:["Hoy le tengo algo bien barato, mire.","I've got something really cheap for you today, look."],
  ok:["¡Ay, qué bien habla, mijo! Tenga.","Oh, you speak so well, son! Here you go."],
  re:r=>["Ajá, mijo, se dice: «"+r+"». Tenga.","Easy, son: that's how you say it. Here you go."],
  talk:[["Esa estampita de San Charbel me la trajo una vecina libanesa. Él me cuida la tienda.","A Lebanese neighbour brought me that St. Charbel card. He looks after my shop."],
   ["Aquí todo el barrio me debe, mijo. Yo fío, pero apunto todo en mi cuaderno.","The whole barrio owes me here, son. I sell on credit, but I write it all down in my notebook."],
   ["¿Usted ya probó el bollo limpio con queso costeño? Eso es desayuno de rey.","Have you tried a plain corn roll with costeño cheese? That's a breakfast for a king."],
   ["Con este calor, un agua de panela con limón bien fría le quita hasta la pereza.","In this heat, an ice-cold lime panela water even cures laziness."],
   ["Mi nieto dice que usted habla bonito el español. Siga así, mijo.","My grandson says you speak Spanish nicely. Keep it up, son."],
   ["Los domingos cierro temprano pa' ir a misa. Después me siento en la terraza a ver pasar la gente.","On Sundays I close early to go to Mass. Then I sit on the porch and watch people go by."]],
  talk2:["Usted ya es cliente fijo, mijo. Ahora le guardo las cosas buenas debajo del mostrador.","You're a regular now, son. Now I keep the good stuff under the counter for you."],
  talk3:["Mijo, usted ya es como de la familia. Hasta lo apunté en mi cuaderno, pero sin deuda.","Son, you're like family now. I even wrote you in my notebook, but with no debt."]},
 chepe:{ic:"🐟",es:"El puesto de Don Chepe",en:"Don Chepe's stall",who:"Don Chepe",place:"Bazurto",tab:"Don Chepe",
  sub:["Mercado de Bazurto · pesca, comida y viajes","Bazurto market · fishing, food, travel"],
  hi:[["¡Eche, llegó el pelao! ¿Qué va a llevar?","Hey, the kid's here! What'll it be?"],["Fresquecito, del día. Eso no lo consigue en Bocagrande.","Fresh, today's catch. You won't get that in Bocagrande."]],
  of:["¡Mire la oferta de hoy, pelao! Barata, barata.","Look at today's deal, kid! Cheap, cheap."],
  ok:["¡Eso es, pelao! Tenga.","That's it, kid! Here you go."],
  re:r=>["Eche, pelao, se dice: «"+r+"». Tenga.","Hey kid, you say it like that. Here you go."],
  talk:[["Tachi y yo pescamos juntos desde pelaos. Ella saca más que yo, pero no le diga a nadie.","Tachi and I have fished together since we were kids. She catches more than me, but don't tell anyone."],
   ["¿Oye esa champeta? Eso es pa' que el pescado llegue contento.","Hear that champeta? That's so the fish arrive happy."],
   ["La sardina es la mejor carnada. El pargo no se le resiste.","Sardine is the best bait. Snapper can't resist it."],
   ["En Bazurto se grita pa' vender. Si uno habla pasito, nadie le compra.","In Bazurto you shout to sell. If you talk softly, nobody buys from you."],
   ["Madrugue, pelao. El mejor pescado llega a las cinco de la mañana.","Get up early, kid. The best fish comes in at five in the morning."],
   ["Cuando hay mucha brisa, el mar se pone bravo. Ese día mejor quédese en la casa.","When the wind picks up, the sea gets rough. That day you'd better stay home."]],
  talk2:["Ya usted es de los míos, pelao. Un día le cuento dónde pican los róbalos.","You're one of mine now, kid. Someday I'll tell you where the snook bite."],
  talk3:["Hasta Tachi me preguntó por usted. Le dije que ya es pescador de Bazurto.","Even Tachi asked me about you. I told her you're a Bazurto fisherman now."]},
 yeison:{ic:"🧢",es:"El kiosco de Yeison",en:"Yeison's kiosk",who:"Yeison",place:"Torre del Reloj",tab:"Yeison",
  sub:["Torre del Reloj · pintas, picó y colores pa' tu pandilla","By the Clock Tower · looks, picó decor, crew colours"],
  hi:[["¿Qué más, mi llave? Mira lo que me llegó.","What's up, buddy? Look what just came in."],["Eso te queda bacano, ¿oíste?","That looks great on you, you hear?"]],
  of:["Mira la oferta de hoy, mi llave. Está regalada.","Check today's deal, buddy. It's practically free."],
  ok:["¡Bacano, mi llave! Toma.","Great, buddy! Here."],
  re:r=>["Tranquilo, mi llave, se dice: «"+r+"». Toma.","Relax, buddy, you say it like that. Here."],
  talk:[["Algún día voy a tener mi propio picó, el más grande de Getsemaní. ¡Vas a ver!","Someday I'll have my own picó, the biggest in Getsemaní. You'll see!"],
   ["Un picó es un equipo de sonido gigante, pintado a mano. En las fiestas suena hasta el amanecer.","A picó is a giant hand-painted sound system. At parties it plays until dawn."],
   ["Esta gorra la traje de Barranquilla, pero no le digas a nadie que soy del Junior.","I brought this cap from Barranquilla, but don't tell anyone I'm a Junior fan."],
   ["¿Bailas champeta? Tranquilo, yo te enseño. Es fácil: suelta la cadera.","Do you dance champeta? Relax, I'll teach you. It's easy: loosen your hips."],
   ["Aquí en la Torre del Reloj pasa todo el mundo: turistas, vendedores, enamorados…","Everyone passes the Clock Tower: tourists, vendors, couples…"],
   ["Con lo que venda hoy, ya casi completo pa' un bafle. ¡Poquito a poquito!","With what I sell today, I'll almost have enough for a speaker. Little by little!"]],
  talk2:["Eres mi cliente número uno, mi llave. Te voy a mandar un saludo desde mi picó.","You're my number one customer, buddy. I'll give you a shout-out from my picó."],
  talk3:["Oye, cuando tenga el picó, tú vas a ser el primero en la fiesta. ¡De una!","Hey, when I have the picó, you'll be first at the party. For sure!"],
  heart:["¡Tienes las tres calcomanías de El Gran Getsemaní! Eres más picotero que yo, mi llave.","You've got all three El Gran Getsemaní stickers! You're more of a picó fan than me, buddy."]},
 dionisia:{ic:"🥭",es:"La palenquera",en:"The Palenque fruit seller",who:"Seño Dionisia",place:"Plaza de Santo Domingo",tab:"Seño Dionisia",
  sub:["Plaza de Santo Domingo · frutas, dulces y meriendas pa' la pandilla","Santo Domingo square, walled city · fruit, sweets, crew snacks"],
  hi:[["¡Ay, mi amor! ¿Qué le vendo hoy? Todo está fresquecito.","Oh, love! What can I sell you today? It's all nice and fresh."],["Venga, mijo, acérquese, que la ponchera está llenita.","Come, dear, come closer, the basin is full."]],
  of:["Mire, mi amor: hoy le tengo una oferta, ¿oyó?","Look, love: I've got a deal for you today, hear?"],
  ok:["¡Eso, mi amor! Usted habla bonito. Tenga.","That's it, love! You speak so nicely. Here you go."],
  re:r=>["Ajá, mijo, se dice: «"+r+"». Tenga, mi amor.","Like this, dear: that's how you say it. Here you go, love."],
  talk:[["Yo vengo de San Basilio de Palenque. Allá también hablamos palenquero, mi amor.","I'm from San Basilio de Palenque. Back there we also speak Palenquero, love."],
   ["Esta ponchera la cargo en la cabeza desde que era una pelaíta.","I've carried this basin on my head since I was a little girl."],
   ["El mango biche se come con sal y limón. Así es que sabe.","Green mango is eaten with salt and lime. That's how it tastes right."],
   ["Las alegrías las hace mi hermana con millo, coco y panela.","My sister makes the alegrías with millet, coconut and panela."],
   ["Los turistas me piden fotos. Yo les digo: primero compre, mi amor, y después la foto.","Tourists ask me for photos. I tell them: buy first, love, then the photo."],
   ["Aquí en la Plaza de Santo Domingo, de noche, la gente come, baila y se enamora.","Here in Santo Domingo square, at night, people eat, dance and fall in love."]],
  talk2:["Usted ya es cliente fijo, mijo. Yo misma le escojo las frutas más bonitas.","You're a regular now, dear. I pick the prettiest fruit for you myself."],
  talk3:["Mi amor, la próxima vez que vaya a Palenque, usted se viene conmigo. ¡Allá lo esperan!","Love, next time I go to Palenque, you're coming with me. They'll be waiting for you!"]}};

/* the family (gift targets). «said»: how the player names them in a reply. ud: the player uses usted with them */
const S132SH_FAM={
 rina:{es:"Señorita Rina",en:"Miss Rina",said:"la señorita Rina",ud:true,ic:"👩🏽‍🦳",ok:["¡Ay, mijo, qué cosa tan linda! Dios te lo pague.","Oh, dear, what a lovely thing! God bless you for it."],meh:["Gracias, mijo. Muy amable.","Thank you, dear. Very kind."]},
 baye:{es:"Baye",en:"Baye",said:"Baye",ud:true,ic:"👨🏽",ok:["¡Qué buen detalle, mijo! Gracias.","What a nice gesture, son! Thank you."],meh:["Gracias, mijo.","Thanks, son."]},
 tachi:{es:"Tía Tachi",en:"Aunt Tachi",said:"mi tía Tachi",ud:true,ic:"👩🏽‍🦱",ok:["¡Ay, mijo, tú sí sabes! Gracias, mi amor.","Oh, honey, you really get me! Thanks, sweetie."],meh:["¡Gracias, mijo!","Thanks, honey!"]},
 emily:{es:"Emily",en:"Emily",said:"Emily",ud:false,ic:"👩🏽",ok:["¡Ay, mi amor, qué detalle! Me encanta.","Oh, love, how thoughtful! I love it."],meh:["Gracias, mi amor.","Thanks, love."]},
 tari:{es:"Tari",en:"Tari",said:"Tari",ud:false,ic:"🧔🏽",ok:["¡Bacano, cuñao! Gracias.","Cool, bro-in-law! Thanks."],meh:["Gracias, cuñao.","Thanks, bro-in-law."]},
 fredo:{es:"Fredo",en:"Fredo",said:"Fredo",ud:false,ic:"🧑🏽",ok:["¡Uy, qué nota! Gracias, cuñao.","Whoa, awesome! Thanks, bro-in-law."],meh:["Ah… gracias, cuñao.","Oh… thanks, bro-in-law."]}};
const S132SH_FAMO=["emily","rina","tachi","tari","fredo","baye"];   /* Rina and Baye never next to each other */

/* ---------- the 30 items ----------
   st: stall · pr: pesos · stock: always | daily · one: bought once · cl: cliente level needed · k: what it is
   key: st.items key · cap / per: carry cap and units per purchase · ask / fresh / fit / likes: exchange frames */
const S132SH_ITEMS=[
 {id:"coffee",st:"nelly",ic:"☕",es:"Tinto",en:"Black coffee",d:["Cura 15 de vida en la pelea. Botón LT.","Heals 15 HP in a fight. LT button."],pr:12,stock:"always",k:"cons",key:"coffee",cap:9,ask:"un tinto",fan:["Lo pide todo el barrio, a toda hora.","The whole barrio orders it, all day long."]},
 {id:"intel",st:"nelly",ic:"🔎",es:"Pista",en:"Clue",d:["Quita dos respuestas malas. Botón LB.","Removes two wrong answers. LB button."],pr:25,stock:"always",k:"cons",key:"intel",cap:9,fan:["Pa' cuando la pregunta está difícil.","For when the question is hard."]},
 {id:"hook",st:"nelly",ic:"🪝",es:"Truco",en:"Memory trick",d:["Te muestra el truco pa' recordar la frase. Botón RB.","Shows the line's memory trick. RB button."],pr:15,stock:"always",k:"cons",key:"hook",cap:9,fan:["Pa' que la frase se te quede.","So the line sticks."]},
 {id:"wingman",st:"nelly",ic:"🐕",es:"Llamar a Xolo",en:"Call Xolo",d:["Xolo contesta una pregunta por ti, sin daño. Botón RT.","Xolo answers one question for you, no damage. RT button."],pr:25,stock:"always",k:"cons",key:"wingman",cap:9,fan:["Xolo nunca dice que no.","Xolo never says no."]},
 {id:"mre",st:"nelly",ic:"🫓",es:"Arepa con huevo",en:"Egg arepa",d:["Vida llena, en la pelea o desde Tu rincón.","Full HP, in a fight or from Your corner."],pr:45,stock:"always",k:"cons",key:"mre",cap:9,ask:"una arepa con huevo",fan:["Desayuno costeño de verdad.","A real costeño breakfast."]},
 {id:"panela",st:"nelly",ic:"🍋",es:"Agua de panela con limón",en:"Lime panela water",d:["Cura el 40% de tu vida. Fuera de la pelea, desde Tu rincón.","Heals 40% of your max HP. Outside fights, from Your corner."],pr:20,stock:"always",k:"food",heal:.4,cap:9,ask:"un agua de panela con limón",fan:["Pa' este calor, nada mejor.","Nothing better for this heat."]},
 {id:"net",st:"nelly",ic:"🥅",es:"Red de captura",en:"Capture net",d:["Lánzala después de ganarle a un duende del potrero.","Throw it after you beat a range gremlin."],pr:30,stock:"always",k:"cons",key:"net",cap:9,fan:["Pa' los que coleccionan duendes.","For gremlin collectors."]},
 {id:"angel",st:"nelly",ic:"😇",es:"Medalla del ángel de la guarda",en:"Guardian angel medal",d:["Si te iban a tumbar, te quedas en pie con media vida. Máximo 2.","If you'd be knocked out, you stay up at half HP. Max 2."],pr:180,stock:"always",cl:2,k:"angel",cap:2,fan:["Seño Nelly la mandó a bendecir.","Seño Nelly had it blessed."]},
 {id:"termo",st:"nelly",ic:"♨️",es:"Termo de tinto",en:"Thermos of coffee",d:["5 tintos pa' «¿Hablamos?»: ofrecer uno no te cuesta los $5.","5 coffees for «¿Hablamos?»: offering one doesn't cost the $5."],pr:20,stock:"always",k:"termo",cap:9,per:5,unit:["cargas","charges"],ask:"un termo de tinto",fan:["Pa' hacer amigos en la calle.","For making friends on the street."]},
 {id:"bollo",st:"nelly",ic:"🌽",es:"Bollo limpio",en:"Plain corn roll",d:["Tu próxima charla de «¿Hablamos?» arranca con 1 de confianza. Máximo 3.","Your next «¿Hablamos?» talk starts at 1 trust. Max 3."],pr:15,stock:"always",k:"bollo",cap:3,ask:"un bollo limpio",fan:["Con queso costeño, mejor.","Even better with costeño cheese."]},
 {id:"estampita",st:"nelly",ic:"🙏",es:"Estampita de San Charbel",en:"St. Charbel prayer card",d:["Regalo pa' la familia.","A gift for the family."],pr:30,stock:"always",k:"gift",cap:9,likes:["rina","baye","tachi"],ask:"una estampita de San Charbel",fan:["A los mayores de la familia les encanta.","The elders of the family love it."]},
 {id:"quibbe",st:"nelly",ic:"🧆",es:"Quibbe de la esquina",en:"Street kibbeh",d:["Regalo pa' la familia.","A gift for the family."],pr:20,stock:"always",k:"gift",cap:9,likes:["baye","tari","fredo"],ask:"un quibbe",fan:["A Baye, a Tari y a Fredo les encanta.","Baye, Tari and Fredo love it."]},
 {id:"enyucado",st:"nelly",ic:"🍰",es:"Enyucado",en:"Cassava cake",d:["Regalo pa' la familia. Algunos días sí hay, otros no.","A gift for the family. Some days it's in, some days it isn't."],pr:25,stock:"daily",k:"gift",cap:9,likes:["emily","tachi"],ask:"un enyucado",fan:["A Emily y a Tía Tachi les encanta.","Emily and Aunt Tachi love it."]},
 {id:"sardina",st:"chepe",ic:"🐟",es:"Carnada de sardina",en:"Sardine bait",d:["Tus próximas 10 lanzadas: más tiempo pa' reaccionar y la zona verde más ancha.","Your next 10 casts: more time to react and a wider green zone."],pr:20,stock:"always",k:"sardina",cap:30,per:10,unit:["lanzadas","casts"],fresh:"pescar",fan:["El pargo no se le resiste.","Snapper can't resist it."]},
 {id:"nylon",st:"chepe",ic:"🧵",es:"Nylon reforzado",en:"Tough line",d:["Para siempre: aguanta un fallo más al recoger.","Permanent: one more reel miss allowed."],pr:60,stock:"always",one:true,k:"perm",fan:["Los pescadores del espigón lo usan.","The pier fishermen use it."]},
 {id:"nasa",st:"chepe",ic:"🦀",es:"Nasa para cangrejos",en:"Crab trap",d:["Para siempre: desde mañana, un cangrejo te espera cada día en la cesta.","Permanent: from tomorrow, a crab waits in your basket each day."],pr:150,stock:"always",one:true,k:"perm",fan:["Tía Tachi tiene una igualita.","Aunt Tachi has one just like it."]},
 {id:"sombreropes",st:"chepe",ic:"👒",es:"Sombrero de pescador",en:"Fisher's hat",d:["Pinta pa' la cabeza.","A hat look."],pr:80,stock:"always",one:true,k:"look",look:"boonie",fan:["Pa' que el sol no lo tumbe.","So the sun doesn't knock you out."]},
 {id:"mojarra",st:"chepe",ic:"🍽️",es:"Mojarra frita con patacón",en:"Fried mojarra plate",d:["Vida llena. Fuera de la pelea, desde Tu rincón. Algunos días sí hay, otros no.","Full HP. Outside fights, from Your corner. Some days it's in, some days it isn't."],pr:20,stock:"daily",k:"food",heal:1,cap:9,fresh:"comer",fan:["Con arroz con coco, es otra cosa.","With coconut rice, it's something else."]},
 {id:"bajo",st:"chepe",ic:"🧢",es:"Bajo perfil",en:"Low profile (cap and shades)",d:["Los próximos 100 pasos por el monte no arrancan pelea. Máximo 5.","The next 100 tall-grass steps start no wild fight. Max 5."],pr:15,stock:"always",k:"bajo",cap:500,per:100,unit:["pasos","steps"],fan:["Pa' cuando uno no quiere pelear.","For when you don't feel like fighting."]},
 {id:"buseta",st:"chepe",ic:"🎫",es:"Tarjeta de la buseta",en:"Bus pass",d:["Para siempre: las busetas y las lanchas te llevan gratis. Sin tarjeta, el pasaje vale $8.","Permanent: buses and boats are free. Without it a ride is $8."],pr:250,stock:"always",one:true,k:"perm",fan:["Pa' andar toda Cartagena.","For getting all over Cartagena."]},
 {id:"linterna",st:"chepe",ic:"🔦",es:"Linterna de Señor Totumo",en:"Señor Totumo's flashlight",d:["Para siempre: ves brillar los secretos desde más lejos (9 pasos).","Permanent: secrets sparkle from farther away (9 tiles)."],pr:120,stock:"always",one:true,cl:2,k:"perm",fan:["Señor Totumo dice que es mágica.","Señor Totumo says it's magic."]},
 {id:"vitrina2",st:"chepe",ic:"🏺",es:"Vitrina nueva para Tía Tachi",en:"New display case for Aunt Tachi",d:["Una meta grande: Tía Tachi +8 de confianza y una vitrina con dos repisas.","A big goal: Aunt Tachi +8 trust and a two-shelf display case."],pr:1200,stock:"always",one:true,k:"goal",fan:["Tía Tachi la mira cada vez que pasa.","Aunt Tachi looks at it every time she walks by."]},
 {id:"camiseta",st:"yeison",ic:"👕",es:"Camiseta del Real Cartagena",en:"Real Cartagena shirt",d:["Pinta. La camiseta amarilla del equipo de la ciudad.","Outfit. The city club's yellow shirt."],pr:90,stock:"always",k:"look",look:"abu",fit:"la",fan:["Pa' ir al estadio Jaime Morón.","For the Jaime Morón stadium."]},
 {id:"guayabera",st:"yeison",ic:"👔",es:"Guayabera blanca",en:"White guayabera",d:["Pinta. Fredo y Tía Tachi te dicen algo cuando la compras.","Outfit. Fredo and Aunt Tachi say something when you buy it."],pr:150,stock:"always",k:"look",look:"mess",fit:"la",fan:["Pa' las bodas y la misa del domingo.","For weddings and Sunday Mass."]},
 {id:"gafas",st:"yeison",ic:"🕶️",es:"Gafas de Bocagrande",en:"Beach shades",d:["Pinta pa' la cabeza. Algunos días sí hay, otros no.","A head look. Some days they're in, some days they aren't."],pr:70,stock:"daily",k:"look",look:"nvg",fit:"las",fan:["Pa' la playa de Bocagrande.","For Bocagrande beach."]},
 {id:"pintura",st:"yeison",ic:"🎨",es:"Pintura de picó",en:"Picó paint",d:["Pinta el borde y el nombre de tu compa de La Pandilla. Tres colores: tricolor, neón y cumbia. Solo de adorno.","Recolours your Pandilla partner's outline and name chip. Three colours. Cosmetic only."],pr:60,stock:"always",k:"paint",fan:["Así pintan los picós de verdad.","That's how real picós get painted."]},
 {id:"hamaca",st:"yeison",ic:"🛏️",es:"Hamaca sanjacintera",en:"San Jacinto hammock",d:["Decoración en Tu rincón. Una vez al día, descansas y quedas con la vida llena.","Decor in Your corner. Once a day, rest in it for full HP."],pr:120,stock:"always",one:true,k:"perm",fan:["Tejida a mano en San Jacinto.","Hand-woven in San Jacinto."]},
 {id:"calco",st:"yeison",ic:"🏷️",es:"Calcomanía «El Gran Getsemaní»",en:"«El Gran Getsemaní» picó sticker",d:["Decoración. Con 3 queda completa la colección.","Decor. 3 of them complete the set."],pr:40,stock:"always",cl:2,k:"calco",cap:3,fan:["Yeison las colecciona.","Yeison collects them."]},
 {id:"panoleta",st:"yeison",ic:"🧣",es:"Pañoleta de La Pandilla",en:"Crew bandana",d:["Toda tu pandilla lleva pañoleta. Solo de adorno.","Your whole crew wears a bandana. Cosmetic only."],pr:200,stock:"always",one:true,cl:3,k:"perm",fan:["Pa' que se sepa quién es tu gente.","So everyone knows who your people are."]},
 {id:"pico",st:"yeison",ic:"🔊",es:"Picó propio «El Pelao Sound»",en:"Your own sound system",d:["Una meta grande. En Tu rincón, una vez al día: champeta y la gente gritando. Tu compa Vacilón: +1 de combo.","A big goal. In Your corner, once a day: champeta and a cheering crowd. A Vacilón partner gets +1 combo."],pr:2400,stock:"always",one:true,k:"goal",fan:["El sueño de Yeison.","Yeison's dream."]},
 /* ---- s132b: 20 more ---- */
 {id:"llave",st:"nelly",ic:"🗝️",es:"Llave de candado",en:"Padlock key",d:["Al empezar una pelea o una charla con un jefe, rompe uno de sus candados. Una por jefe. Máximo 3.","At the start of a boss fight or boss talk, breaks one of its locks. One per boss. Max 3."],pr:40,stock:"always",k:"llave",cap:3,spice:1,ask:"una llave de candado",fan:["Seño Nelly dice que abre hasta el corazón de un jefe.","Seño Nelly says it opens even a boss's heart."]},
 {id:"tintoc",st:"nelly",ic:"☕",es:"Tinto cargado",en:"Strong coffee",d:["En tu próxima pelea, la movida con estilo dura 600 ms en vez de 400. Si las tienes apagadas, no se gasta. Máximo 3.","Next fight, the stylish-move ring stays open 600 ms instead of 400. Not used up while stylish moves are off. Max 3."],pr:15,stock:"always",k:"tintoc",cap:3,spice:1,ask:"un tinto cargado",fan:["Bien cargado, como lo toma Don Chepe.","Extra strong, the way Don Chepe drinks it."]},
 {id:"cafe",st:"nelly",ic:"🫘",es:"Libra de café de Colombia",en:"Pound of Colombian coffee",d:["Regalo pa' la familia. Un café de la tierra pa' Baye.","A gift for the family. A coffee from home for Baye."],pr:30,stock:"always",k:"gift",cap:9,likes:["baye"],ask:"una libra de café",fan:["A Baye le encanta con cardamomo.","Baye loves it with cardamom."]},
 {id:"rosario",st:"nelly",ic:"📿",es:"Rosario de la Virgen de la Candelaria",en:"Our Lady of Candelaria rosary",d:["Regalo pa' la familia. La Virgen de la Candelaria es la patrona de Cartagena.","A gift for the family. Our Lady of Candelaria is Cartagena's patroness."],pr:30,stock:"always",k:"gift",cap:9,likes:["rina","tachi"],ask:"un rosario",fan:["Bendecido allá arriba, en La Popa.","Blessed up at La Popa."]},
 {id:"canafibra",st:"chepe",ic:"🎣",es:"Caña de fibra",en:"Fibreglass rod",d:["Para siempre: cuando pica, tienes 150 ms más y la zona verde es un poco más ancha.","Permanent: 150 ms more when a fish bites and a slightly wider green zone."],pr:90,stock:"always",one:true,k:"perm",fresh:"pescar",fan:["Más firme que la caña de bambú de Tía Tachi.","Sturdier than Aunt Tachi's bamboo rod."]},
 {id:"canaespigon",st:"chepe",ic:"🎣",es:"Caña del espigón",en:"Jetty rod",d:["Para siempre, en vez de la caña de fibra: 300 ms más cuando pica y la zona verde más ancha.","Permanent, replaces the fibreglass rod: 300 ms more when a fish bites and a wider green zone."],pr:180,stock:"always",one:true,need:"canafibra",k:"perm",fresh:"pescar",fan:["La que usan los duros del espigón.","The one the jetty pros use."]},
 {id:"cava",st:"chepe",ic:"🧊",es:"Cava de icopor",en:"Foam cooler",d:["Para siempre: Don Chepe te paga $2 más por cada pescado que le vendas.","Permanent: Don Chepe pays you $2 more for every fish you sell him."],pr:80,stock:"always",one:true,k:"perm",fan:["Con hielo, el pescado llega fresquecito.","With ice, the fish arrives nice and fresh."]},
 {id:"manilla",st:"yeison",ic:"💛",es:"Manilla de chaquiras",en:"Beaded bracelet",d:["Regalo pa' la familia.","A gift for the family."],pr:25,stock:"always",k:"gift",cap:9,likes:["emily"],fan:["Hecha a mano aquí, en la Torre del Reloj.","Handmade right here by the Clock Tower."]},
 {id:"avioncito",st:"yeison",ic:"✈️",es:"Llavero de avioncito",en:"Little plane keychain",d:["Regalo pa' la familia.","A gift for the family."],pr:20,stock:"always",k:"gift",cap:9,likes:["tari"],fan:["Pa' un duro de la Fuerza Aérea.","For an Air Force pro."]},
 {id:"balon",st:"yeison",ic:"⚽",es:"Balón de microfútbol",en:"Futsal ball",d:["Regalo pa' la familia.","A gift for the family."],pr:30,stock:"always",k:"gift",cap:9,likes:["fredo","tari"],fan:["Pa' jugar en la cancha del barrio.","For the barrio court."]},
 {id:"gorra",st:"yeison",ic:"🧢",es:"Gorra del barrio",en:"Barrio cap",d:["Pinta pa' la cabeza. Orgullo del barrio.","A head look. Barrio pride."],pr:60,stock:"always",k:"look",look:"ball",fit:"la",fan:["Con la visera pa' atrás, como Yeison.","Peak to the back, like Yeison."]},
 {id:"vestido",st:"yeison",ic:"🤵",es:"Vestido de paño",en:"Wool suit",d:["Pinta. Pa' una boda o pa' visitar a la familia bien elegante.","Outfit. For a wedding or a smart family visit."],pr:150,stock:"always",k:"look",look:"blues",fit:"lo",fan:["Con este calor, solo pa' ratos.","In this heat, just for a little while."]},
 {id:"pintura2",st:"yeison",ic:"🖌️",es:"Pintura dorada «La Heroica»",en:"«La Heroica» gold paint",d:["Un color más pa' tu compa de La Pandilla: dorado. Solo de adorno.","One more colour for your Pandilla partner: gold. Cosmetic only."],pr:90,stock:"always",one:true,cl:2,k:"paint2",fan:["Brilla como las murallas al atardecer.","It shines like the city walls at sunset."]},
 {id:"calco2",st:"yeison",ic:"🧜🏽‍♀️",es:"Calcomanía «La Sirena del Caribe»",en:"«La Sirena del Caribe» picó sticker",d:["Decoración. Con 3 queda completa la colección.","Decor. 3 of them complete the set."],pr:40,stock:"always",cl:2,k:"calco",cap:3,set:["¡Completaste La Sirena del Caribe! Tu rincón ya parece un picó de verdad, mi llave.","You completed La Sirena del Caribe! Your corner looks like a real picó now, buddy."],fan:["El picó más bonito de la costa, según Yeison.","The prettiest picó on the coast, says Yeison."]},
 {id:"mangobiche",st:"dionisia",ic:"🥭",es:"Mango biche con sal y limón",en:"Green mango with salt and lime",d:["Cura el 25% de tu vida. Fuera de la pelea, desde Tu rincón.","Heals 25% of your max HP. Outside fights, from Your corner."],pr:12,stock:"always",k:"food",heal:.25,cap:9,ask:"un mango biche",fan:["Ácido y saladito, como le gusta a Cartagena.","Sour and salty, the way Cartagena likes it."]},
 {id:"vasofruta",st:"dionisia",ic:"🍉",es:"Vaso de frutas",en:"Fruit cup",d:["Patilla, piña y papaya. Cura el 50% de tu vida. Fuera de la pelea, desde Tu rincón.","Watermelon, pineapple and papaya. Heals 50% of your max HP. Outside fights, from Your corner."],pr:22,stock:"always",k:"food",heal:.5,cap:9,ask:"un vaso de frutas",fan:["Picadita ahí mismo, delante de usted.","Cut right there in front of you."]},
 {id:"tamarindo",st:"dionisia",ic:"🟤",es:"Bolitas de tamarindo",en:"Tamarind sweets",d:["Cura el 20% de tu vida. Fuera de la pelea, desde Tu rincón. Algunos días sí hay, otros no.","Heals 20% of your max HP. Outside fights, from Your corner. Some days they're in, some days they aren't."],pr:10,stock:"daily",k:"food",heal:.2,cap:9,ask:"unas bolitas de tamarindo",fan:["Dulces y ácidas a la vez.","Sweet and sour at once."]},
 {id:"cocada",st:"dionisia",ic:"🥥",es:"Cocadas pa' la pandilla",en:"Coconut sweets for the crew",d:["Merienda pa' tu compa: tus próximas 3 peleas en la calle con un compa activo arrancan con +1 de combo. Máximo 9.","A crew snack: your next 3 street fights with an active partner start at +1 combo. Max 9."],pr:18,stock:"always",k:"cocada",cap:9,per:3,unit:["peleas","fights"],ask:"unas cocadas",fan:["De coco con panela, recién hechas.","Coconut and panela, freshly made."]},
 {id:"alegria",st:"dionisia",ic:"🍬",es:"Alegrías de millo",en:"Millet-and-coconut sweets",d:["Regalo pa' la familia.","A gift for the family."],pr:25,stock:"always",k:"gift",cap:9,likes:["emily","tachi"],ask:"unas alegrías",fan:["El dulce más palenquero que hay.","The most Palenque sweet there is."]},
 {id:"ponchera",st:"dionisia",ic:"🧺",es:"Ponchera de palenquera",en:"Palenque fruit basin",d:["Decoración en Tu rincón: la ponchera pintada que Seño Dionisia carga en la cabeza.","Decor in Your corner: the painted basin Seño Dionisia carries on her head."],pr:90,stock:"always",one:true,cl:2,k:"perm",fan:["Pintada con los colores de Palenque.","Painted in Palenque's colours."]}];
const S132SH_NEW=["llave","tintoc","cafe","rosario","canafibra","canaespigon","cava","manilla","avioncito","balon","gorra","vestido","pintura2","calco2","mangobiche","vasofruta","tamarindo","cocada","alegria","ponchera"];
const S132SH_BY={};S132SH_ITEMS.forEach((it,i)=>{it.i=i;S132SH_BY[it.id]=it});S132SH_NEW.forEach(id=>{if(S132SH_BY[id])S132SH_BY[id].nu=1});
const S132SH_LOOKBY={};S132SH_ITEMS.forEach(it=>{if(it.look)S132SH_LOOKBY[it.look]=it.id});

/* ---------- state: st.s132shop ---------- */
function s132shS(){if(typeof st==="undefined"||!st)return null;let s=st.s132shop;if(!s||typeof s!=="object")s=st.s132shop={};s.v=1;
  if(!Array.isArray(s.own))s.own=[];if(!Array.isArray(s.paint))s.paint=[];
  if(!s.buy||typeof s.buy!=="object")s.buy={};S132SH_STALLS.forEach(k=>{s.buy[k]=Math.max(0,s.buy[k]|0)});
  if(!("wish" in s))s.wish=null;S132SH_CNT.forEach(k=>{s[k]=Math.max(0,s[k]|0)});
  if(!("nasa" in s))s.nasa=null;if(!("pint" in s))s.pint=null;
  for(const k of ["bag","earn","talk","day","vis","got","sold"])if(!s[k]||typeof s[k]!=="object")s[k]={};
  if(!s.ofd||typeof s.ofd!=="object")s.ofd={d:null,pick:{},bought:[]};if(!Array.isArray(s.ofd.bought))s.ofd.bought=[];if(!s.ofd.pick)s.ofd.pick={};
  if(!s.fr||typeof s.fr!=="object")s.fr={};for(const k of ["last","miss","rot"])if(!s.fr[k]||typeof s.fr[k]!=="object")s.fr[k]={};
  s.n=s.n|0;
  /* «Nuevo»: what you have already seen. An old save has seen the first 30 (so the 20 new ones show «Nuevo»); a fresh save starts with
     everything open seen. Locked items count as unseen until they unlock. */
  if(!s.seen||typeof s.seen!=="object"){s.seen={};const old=s.n>0||Object.keys(s.vis).length>0;
    S132SH_ITEMS.forEach(it=>{const n=s.buy[it.st]|0,lv=n>=S132SH_TH(it.st)[1]?3:n>=S132SH_TH(it.st)[0]?2:1;if((!it.cl||lv>=it.cl)&&(!old||!it.nu))s.seen[it.id]=1})}
  return s}
const s132shLv=stall=>{const s=s132shS(),n=s?s.buy[stall]|0:0;return n>=S132SH_TH(stall)[1]?3:n>=S132SH_TH(stall)[0]?2:1};
function s132shLookOwned(k){try{return !!(st.look&&Array.isArray(st.look.own)&&st.look.own.includes(k))}catch(_){return false}}
function s132shOwned(id,s){s=s||s132shS();const it=S132SH_BY[id];if(!s||!it)return false;
  if(it.k==="look")return s.own.includes(id)||s132shLookOwned(it.look);
  if(it.k==="paint")return S132SH_PBASE.every(c=>s.paint.includes(c));
  return !!it.one&&s.own.includes(id)}
/* units you carry, for the cap */
function s132shHave(id){const it=S132SH_BY[id],s=s132shS();if(!it||!s)return 0;
  if(it.key){try{return Math.max(0,(st.items&&st.items[it.key])|0)}catch(_){return 0}}
  if(it.k==="angel"){try{return Math.max(0,(st.boost&&st.boost.revive)|0)}catch(_){return 0}}
  if(S132SH_CNT.includes(it.k))return s[it.k]|0;
  return Math.max(0,s.bag[id]|0)}
/* Catálogo: an item counts once you have bought it (or own it, or carry some, for saves from before the count) */
function s132shGot(id,s){s=s||s132shS();const it=S132SH_BY[id];if(!s||!it)return false;if((s.got[id]|0)>0||s132shOwned(id,s))return true;
  if(it.k==="paint")return s.paint.some(c=>S132SH_PBASE.includes(c));return s132shHave(id)>0}
function s132shCat(stall){const s=s132shS(),L=S132SH_ITEMS.filter(it=>it.st===stall);return {have:s?L.filter(it=>s132shGot(it.id,s)).length:0,all:L.length}}
/* «Nuevo»: open items of this stall you haven't seen; marks them seen (the badge stays for this visit) */
function s132shMarkSeen(stall){const s=s132shS();if(!s)return [];const lv=s132shLv(stall),out=[];
  S132SH_ITEMS.forEach(it=>{if(it.st!==stall||(it.cl&&lv<it.cl)||s.seen[it.id])return;s.seen[it.id]=1;out.push(it.id)});if(out.length)s132shSave();return out}

/* ---------- Oferta del día (deterministic) ---------- */
function s132shPool(stall,s){return S132SH_ITEMS.filter(it=>it.st===stall&&(it.stock==="daily"||(it.stock==="always"&&!it.one&&!it.cl&&!s132shOwned(it.id,s)))).map(it=>it.id)}
function s132shPickOf(d,idx,pool){if(!pool||!pool.length)return null;return pool[(s132shSeed(d)+idx*97)%pool.length]}
function s132shOfd(){const s=s132shS();if(!s)return {d:null,pick:{},bought:[]};const d=s132shDay();
  if(s.ofd.d!==d){s.ofd={d,pick:{},bought:[]};S132SH_STALLS.forEach((k,i)=>{s.ofd.pick[k]=s132shPickOf(d,i,s132shPool(k,s))});s132shSave()}
  else if(S132SH_STALLS.some(k=>!(k in s.ofd.pick))){S132SH_STALLS.forEach((k,i)=>{if(!(k in s.ofd.pick))s.ofd.pick[k]=s132shPickOf(d,i,s132shPool(k,s))});s132shSave()}   /* a save from before La palenquera */
  return s.ofd}
const s132shIsDeal=id=>{const it=S132SH_BY[id];if(!it)return false;const o=s132shOfd();return o.pick[it.st]===id&&!o.bought.includes(it.st)};
const s132shDealPr=pr=>Math.floor(pr*(1-S132SH_DEAL));
const s132shPrice=id=>{const it=S132SH_BY[id];if(!it)return 0;return s132shIsDeal(id)?s132shDealPr(it.pr):it.pr};
/* daily stock: in on alternate days (by date and item), and always on the day it is the Oferta */
function s132shInStock(it){if(it.stock!=="daily")return true;const o=s132shOfd();if(o.pick[it.st]===it.id)return true;return (s132shDayNum(s132shDay())+it.i)%2===0}

/* what stops a purchase right now: {ok, why: lock|out|own|cap|cash, pr} */
function s132shCheck(id){const it=S132SH_BY[id],s=s132shS();if(!it||!s)return {ok:false,why:"none"};
  if(it.cl&&s132shLv(it.st)<it.cl)return {ok:false,why:"lock",lv:it.cl};
  if(it.need&&!s.own.includes(it.need)&&!s132shOwned(id,s))return {ok:false,why:"need",need:it.need};
  if(it.spice&&!s132shSpiceX())return {ok:false,why:"nohook"};   /* the battle-spice hook is missing: never sell what can't work */
  if(!s132shInStock(it))return {ok:false,why:"out"};
  if(s132shOwned(id,s))return {ok:false,why:"own"};
  if(it.cap){const have=s132shHave(id),per=it.per||1;if(have+per>it.cap)return {ok:false,why:"cap",have}}
  const pr=s132shPrice(id);if(s132shCash()<pr)return {ok:false,why:"cash",pr,need:pr-s132shCash()};
  return {ok:true,pr}}
function s132shWhy(it,c){if(c.ok)return null;const u=it.unit||["",""];
  if(c.why==="lock")return ["Cliente fijo: "+S132SH_TH(it.st)[c.lv===3?1:0]+" compras aquí",S132SH_TH(it.st)[c.lv===3?1:0]+" buys here unlock it"];
  if(c.why==="need"){const n=S132SH_BY[c.need];return ["Primero: "+(n?n.es:c.need),"First: "+(n?n.en:c.need)]}
  if(c.why==="nohook")return ["Todavía no hay","Not available yet"];
  if(c.why==="out")return ["Hoy no hay. Vuelve pasado mañana.","Not in today. Back the day after tomorrow."];
  if(c.why==="own")return ["Ya es tuyo","Yours already"];
  if(c.why==="cap")return ["Ya tienes "+c.have+(u[0]?" "+u[0]:""),"You have "+c.have+(u[1]?" "+u[1]:"")];
  if(c.why==="cash")return ["Te faltan $"+c.need,"You need $"+c.need+" more"];return ["",""]}

/* ---------- effects ---------- */
function s132shNextPaint(s){return S132SH_PBASE.find(c=>!s.paint.includes(c))||null}
function s132shGrant(id){const it=S132SH_BY[id],s=s132shS(),td=s132shDay(),out={id,line:null};if(!it||!s)return out;
  if(it.key){try{st.items=st.items||{};st.items[it.key]=Math.min(it.cap||99,(st.items[it.key]|0)+1)}catch(_){}}
  else if(it.k==="angel"){try{st.boost=st.boost||{};st.boost.revive=Math.min(it.cap,(st.boost.revive|0)+1)}catch(_){}}
  else if(S132SH_CNT.includes(it.k))s[it.k]=Math.min(it.cap,(s[it.k]|0)+(it.per||1));
  else if(it.k==="food"||it.k==="gift"||it.k==="calco")s.bag[id]=Math.min(it.cap||9,(s.bag[id]|0)+1);
  else if(it.k==="paint"){const c=s132shNextPaint(s);if(c){s.paint.push(c);s.pint=c;out.paint=c;s132shPaintCss()}}
  else if(it.k==="paint2"){if(!s.own.includes(id))s.own.push(id);if(!s.paint.includes("oro"))s.paint.push("oro");s.pint="oro";out.paint="oro";s132shPaintCss()}
  else if(it.k==="look"){if(!s.own.includes(id))s.own.push(id);try{const L=(typeof LOOKS!=="undefined"&&LOOKS)?LOOKS[it.look]:null;st.look=st.look||{own:[]};if(!Array.isArray(st.look.own))st.look.own=[];
      if(!st.look.own.includes(it.look))st.look.own.push(it.look);if(L&&L.t)st.look[L.t]=it.look}catch(_){}}
  else if(!s.own.includes(id))s.own.push(id);
  if(id==="nasa")s.nasa=td;   /* the first crab waits from tomorrow */
  if(id==="vitrina2"){try{if(window.HZconfianza129&&HZconfianza129.gain)HZconfianza129.gain("tachi",8,"s132:vitrina2")}catch(_){}
    out.line=["tachi","¡Una vitrina nueva! Ay, mijo, no te hubieras molestado. ¡Ahora sí caben todos mis pescados!","A new display case! Oh, honey, you shouldn't have. Now all my fish fit!"]}
  if(id==="guayabera")out.lines=[["fredo","¡Uy, cuñao, con esa guayabera pareces el novio de la boda!","Whoa, bro-in-law, in that guayabera you look like the groom!"],
    ["tachi","¡Ay, mijo, qué elegante! Así es que se va a misa.","Oh, honey, how elegant! That's how you dress for Mass."]];
  if(id==="pico")out.line=["yeison","¡Mi llave, tu propio picó! El Pelao Sound va a sonar en todo Getsemaní.","Buddy, your own picó! El Pelao Sound will play all over Getsemaní."];
  if(id==="calco"&&(s.bag.calco|0)>=3)out.line=["yeison"].concat(S132SH_V.yeison.heart);
  if(it.set&&(s.bag[id]|0)>=(it.cap||3))out.line=[it.st].concat(it.set);
  if(id==="panoleta")s132shBodyFlags();
  if(s.wish===id&&s132shOwned(id,s))s.wish=null;
  return out}
/* the purchase itself (after the exchange, right or wrong) */
function s132shPay(id){const c=s132shCheck(id);if(!c.ok)return null;const it=S132SH_BY[id],s=s132shS(),deal=s132shIsDeal(id),lv0=s132shLv(it.st);
  try{st.cash=Math.max(0,s132shCash()-c.pr)}catch(_){return null}
  if(deal)s.ofd.bought.push(it.st);s.buy[it.st]=(s.buy[it.st]|0)+1;s.n++;s.got[id]=(s.got[id]|0)+1;
  const g=s132shGrant(id);s132shExt("paid",null,id,g,it);const lv1=s132shLv(it.st);s132shSave();s132shHud();
  return {id,pr:c.pr,deal,lvUp:lv1>lv0?lv1:0,g}}

/* ---------- 💰 Vender: Don Chepe buys spare fish (fx129s state st.s129: bag / don) ---------- */
function s132shFishApi(){try{const T=window.HZpesca129_test,P=window.HZpesca129;if(T&&T.BY&&Array.isArray(T.FISH)&&P&&typeof P.state==="function")return {T,P}}catch(_){}return null}
function s132shFishSt(){const A=s132shFishApi();if(!A)return null;try{const F=A.P.state();return F&&F.bag?F:null}catch(_){return null}}
/* keep the last one of every kind, plus the one Tía Tachi's vitrina still needs (kinds not donated yet); seafood only, never junk */
function s132shSellable(fid){const A=s132shFishApi(),f=A&&A.T.BY[fid],F=s132shFishSt();if(!f||!F||f.k!=="pez")return 0;
  const keep=1+((F.don&&F.don[fid])?0:1);return Math.max(0,((F.bag[fid])|0)-keep)}
function s132shFishPr(fid){const A=s132shFishApi(),f=A&&A.T.BY[fid],s=s132shS();if(!f)return 0;return Math.max(1,Math.round(+f.p||0))+(s&&s.own.includes("cava")?S132SH_CAVA:0)}
function s132shSellList(){const A=s132shFishApi();if(!A)return [];return A.T.FISH.filter(f=>s132shSellable(f.id)>0).map(f=>f.id)}
function s132shSellIt(fid){const A=s132shFishApi(),f=A&&A.T.BY[fid];if(!f)return null;return {id:fid,st:"chepe",ic:f.ic||"🐟",es:s132shCap1(f.es),en:f.en,k:"sell",fes:f.es}}
function s132shSellPay(fid){const s=s132shS(),F=s132shFishSt();if(!s||!F||s132shSellable(fid)<1)return null;const pr=s132shFishPr(fid),lv0=s132shLv("chepe");
  F.bag[fid]=(F.bag[fid]|0)-1;try{st.cash=s132shCash()+pr}catch(_){F.bag[fid]++;return null}
  s132shEarn(pr);s.sold[fid]=(s.sold[fid]|0)+1;s.buy.chepe=(s.buy.chepe|0)+1;s.n++;const lv1=s132shLv("chepe");s132shSave();s132shHud();
  return {id:fid,pr,sell:true,lvUp:lv1>lv0?lv1:0,g:{}}}

/* ---------- the exchange frames ---------- */
function s132shPerm(fid,arr){const s=s132shS(),n=s?s.n:0;return arr.map(o=>[s132shHash(fid+":"+o.t+":"+n),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
function s132shGiftTo(it){const s=s132shS(),L=it.likes||["tachi"];return L[(s?s.n:0)%L.length]}
function s132shFrames(id,pr,deal){const it=S132SH_BY[id],out=[];if(!it)return out;const W=s132shNum(pr),add=(fid,line,en,right,wrong)=>out.push({fid,line,en,right,opts:[{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false})))});
  if(it.likes){const w=s132shGiftTo(it),P=S132SH_FAM[w];add("gift","¿Es pa' regalar?","Is it a gift?","Sí, es para "+P.said+".",["No, es pa' mí, nada más.","Sí, es pa' mi jefe."])}
  if(it.st==="nelly"){
    if(it.ask)add("n_ask","¿Qué le provoca, mijo?","What would you like, son?","Regáleme "+it.ask+", por favor.",["Dame "+it.ask+", ya.","Regáleme otra cosa, por favor."]);
    add("n_price","Son "+W+".","That's "+pr+".","Listo, aquí tiene.",["¿"+s132shCap1(W)+" qué?","No, gracias, chao."]);
    add("n_bag","¿Se lo empaco o se lo lleva así?","Shall I bag it or will you carry it as is?","Así está bien, gracias.",["Así está bien, ¿oíste, Nelly?"]);
    if(deal)add("n_napa","Y le doy su ñapa, ¿oyó?","And here's a little extra for you, hear?","¡Ay, gracias, seño Nelly!",["¿Qué es ñapa, seño Nelly? No quiero."])}
  if(it.st==="chepe"){
    if(it.fresh==="pescar")add("c_fresh","¿Pa' qué la quiere, pa' pescar o pa' comer?","What do you want it for, fishing or eating?","Pa' pescar, en el espigón.",["Pa' comer, en el espigón."]);
    if(it.fresh==="comer")add("c_fresh2","¿Se la come aquí o pa' llevar?","Eating it here or taking it away?","Aquí mismo, que tengo hambre.",["Pa' pescar, en el espigón."]);
    if(deal)add("c_haggle","Eso vale "+s132shNum(it.pr)+", pero a usted se lo dejo en "+W+".","That's "+it.pr+", but for you I'll let it go for "+pr+".","Listo, se lo compro.",["No, muy caro, chao."]);
    if(pr<50)add("c_change","¿Tiene sencillo?","Do you have small change?","No, solo tengo un billete de cincuenta.",["No, ¿qué es sencillo?"]);
    add("c_price","Eso le sale en "+W+", ¿le sirve?","That comes to "+pr+", does that work for you?","Sí, me sirve. Aquí tiene.",["No me sirve, mañana vuelvo.","No, gracias, chao."])}
  if(it.st==="yeison"){
    add("y_greet","¿Qué más, mi llave?","What's up, buddy?","Todo bien, ¿y tú qué más?",["Muy bien, ¿y usted, señor?"]);
    if(it.fit)add(it.fit==="las"?"y_fit2":"y_fit","¿Te "+it.fit+" vas a medir?","Gonna try "+(it.fit==="las"?"them":"it")+" on?","Sí, de una.",["No sé, ¿me lo mide usted, señor?"]);
    add("y_price","Te sale en "+W+", mi llave.","That's "+pr+" for you, buddy.","Listo, toma.",["Tome, señor, con mucho gusto."])}
  if(it.st==="dionisia"){
    if(it.ask)add("d_ask","¿Qué le provoca, mi amor? Todo está fresquecito.","What would you like, love? It's all nice and fresh.","Regáleme "+it.ask+", por favor.",["Dame "+it.ask+", rápido.","Regáleme otra cosa, por favor."]);
    add("d_palenque","Yo soy de San Basilio de Palenque, mi amor. ¿Usted ha ido?","I'm from San Basilio de Palenque, love. Have you been?","Todavía no, pero quiero ir.",["Sí, mañana voy."]);
    if(deal)add("d_napa","Por ser usted, mi amor, se lo dejo en "+W+".","Because it's you, love, I'll let you have it for "+pr+".","¡Ay, gracias, seño Dionisia!",["¿Y por qué tan caro, seño Dionisia?"]);
    add("d_price","Son "+W+", mijo. Que Dios me lo bendiga.","That's "+pr+", dear. God bless you.","Gracias, seño. Aquí tiene.",["¿"+s132shCap1(W)+" qué, seño?","No, gracias, seño, chao."])}
  return s132shExt("frames",out,it,pr,deal,W)}
/* selling to Don Chepe: the same kind of exchange (his offer is the real fixed price) */
function s132shSellFrames(fid,pr){const it=s132shSellIt(fid),out=[];if(!it)return out;const W=s132shNum(pr),add=(fid2,line,en,right,wrong)=>out.push({fid:fid2,line,en,right,opts:[{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false})))});
  add("s_offer","Por "+it.fes+" le doy "+W+". ¿Trato hecho?","For the "+it.en+" I'll give you "+pr+". Deal?","Trato hecho, Don Chepe.",["Sí, Don Chepe, véndame otro.","¿"+s132shCap1(W)+" qué, Don Chepe?"]);
  add("s_fresh","¿Y eso lo sacó usted mismo, pelao?","Did you catch that yourself, kid?","Sí, yo mismo, en el espigón.",["No, me lo regaló un amigo."]);
  return out}
/* never the same frame twice in a row per stall (key); frames you missed come back first; then a fixed rotation */
function s132shRotPick(key,F){const s=s132shS();if(!F||!F.length||!s)return null;
  const last=s.fr.last[key],pool=F.length>1?F.filter(f=>f.fid!==last):F,rot=s.fr.rot[key]|0;
  const sc=pool.map((f,j)=>({f,k:((s.fr.miss[f.fid]|0)>0?100:0)-((j-rot%pool.length+pool.length)%pool.length)})).sort((a,b)=>b.k-a.k);
  const f=sc[0].f;s.fr.rot[key]=rot+1;return Object.assign({},f,{opts:s132shPerm(f.fid,f.opts)})}
function s132shFrame(id){const it=S132SH_BY[id];if(!it)return null;return s132shRotPick(it.st,s132shFrames(id,s132shPrice(id),s132shIsDeal(id)))}
const S132SH_SELLK="chepe:v";

/* ---------- purchase flow ---------- */
function s132shStartEx(id){const c=s132shCheck(id);if(!c.ok)return false;const fr=s132shFrame(id);if(!fr)return false;
  S132SH.ex={id,fr,key:S132SH_BY[id].st,pick:null,res:null,t0:Date.now(),from:S132SH.v==="look"?"look":"stall"};s132shOpen(s132shExView);
  setTimeout(()=>{if(S132SH.ex&&S132SH.ex.fr===fr&&S132SH.ex.pick==null)s132shPlay(fr.line)},250);return true}
function s132shStartSell(fid){if(s132shSellable(fid)<1)return false;const fr=s132shRotPick(S132SH_SELLK,s132shSellFrames(fid,s132shFishPr(fid)));if(!fr)return false;
  S132SH.ex={id:fid,sell:true,fr,key:S132SH_SELLK,pick:null,res:null,t0:Date.now(),from:"sell"};s132shOpen(s132shExView);
  setTimeout(()=>{if(S132SH.ex&&S132SH.ex.fr===fr&&S132SH.ex.pick==null)s132shPlay(fr.line)},250);return true}
const s132shExIt=E=>E?(E.sell?s132shSellIt(E.id):S132SH_BY[E.id]):null;
function s132shReport(fr,ok,ms){try{if(window.HZbr90&&HZbr90.ans)HZbr90.ans("s132:"+fr.fid,2,ok,"recent",fr.opts.length)}catch(_){}
  try{if(window.HZbus)HZbus.emit("p122",{mod:"tienda",pillar:"calle",ok,ms:ms==null?null:ms,chunk:fr.right,dialect:"costeno",said:false,kind:"recent"})}catch(_){}}
function s132shPick(i){const E=S132SH.ex;if(!E||E.pick!=null||!E.fr.opts[i])return null;const it=s132shExIt(E),s=s132shS();const ok=!!E.fr.opts[i].ok;
  E.pick=i;s132shReport(E.fr,ok,E.t0?Date.now()-E.t0:null);
  s.fr.last[E.key||it.st]=E.fr.fid;if(!ok)s.fr.miss[E.fr.fid]=(s.fr.miss[E.fr.fid]|0)+1;else if(s.fr.miss[E.fr.fid])s.fr.miss[E.fr.fid]--;
  E.res=E.sell?s132shSellPay(E.id):s132shPay(E.id);try{ok?sfx.ok(1):sfx.tap()}catch(_){}try{if(E.res)sfx.cash()}catch(_){}
  if(E.res&&E.res.lvUp)s132shToast("⭐ Ya eres cliente fijo de "+S132SH_V[it.st].who+" (nivel "+E.res.lvUp+"): cosas nuevas y más charla. · You're a regular now: new stock, more chat.");
  s132shSave();setTimeout(()=>{if(S132SH.ex===E)s132shPlay(ok?S132SH_V[it.st].ok[0]:E.fr.right)},300);s132shRerender();return ok}
function s132shCancel(){const E=S132SH.ex;if(E&&E.pick!=null)return s132shExDone();S132SH.ex=null;s132shOpen(E&&E.sell?s132shSellView:s132shStallView)}
function s132shExDone(){const E=S132SH.ex;S132SH.ex=null;const it=s132shExIt(E);if(it)S132SH.stall=it.st;s132shOpen(E&&E.sell?s132shSellView:s132shStallView)}

/* ---------- wish (save-up goal) ---------- */
function s132shWish(id){const s=s132shS(),it=S132SH_BY[id];if(!s||!it)return false;if(s132shOwned(id,s)){s132shToast("Ya es tuyo. · Yours already.");return false}
  s.wish=s.wish===id?null:id;s132shSave();s132shToast(s.wish?"📌 Tu meta: "+it.es+" ($"+it.pr+"). · Your goal.":"📌 Meta quitada. · Goal cleared.");s132shRerender();return !!s.wish}
function s132shWishH(){const s=s132shS(),it=s&&s.wish?S132SH_BY[s.wish]:null;if(!it)return "";const c=s132shCash(),pc=Math.min(100,Math.round(c/it.pr*100));
  return `<div class="s132shwish" role="note" aria-label="Tu meta: ${s132shEsc(it.es)}">📌 ${it.ic} ${s132shEsc(it.es)}: <b>$${Math.min(c,it.pr)} / $${it.pr}</b>${c>=it.pr?` · ¡Ya te alcanza!`:""}<span class="s132shbar"><i style="width:${pc}%"></i></span>${s132shGl(c>=it.pr?"Your goal · you can afford it!":"Your save-up goal")}</div>`}

/* ---------- screens ---------- */
const s132shHead=(t,en,backId)=>`<div class="row s132shtop"><h1 class="pix" style="font-size:15px">${t}${en?s132shGl(en):""}</h1><span class="cashpill">$${s132shCash()}</span>`+
  `<button class="btn sm" type="button" data-s132a="back" data-pd130b="1" aria-label="Volver · back">◀ Volver ${s132shChip("B")}${s132shGl("Back")}</button></div>`;
function s132shTabs(cur){return `<div class="s132shtabs" role="tablist" aria-label="Puestos · stalls">${s132shChip("LB")}`+
  S132SH_STALLS.concat(["rincon"]).map(k=>{const V=S132SH_V[k],on=k===cur;return `<button class="s132shtab${on?" on":""}" type="button" role="tab" aria-selected="${on}" data-s132a="tab" data-s132v="${k}">${V?V.ic+" "+s132shEsc(V.tab):"🏠 Tu rincón"}</button>`}).join("")+`${s132shChip("RB")}</div>`}
function s132shRoot(inner){return `<div class="stack s132sh hz-nogl" id="s132shRoot">${inner}</div>`}
/* s147: fx126 re-focuses the first control of a freshly drawn screen (the stall tab) at +40, +220 and +640 ms, which threw the ring off the card you just bought. A second try at +700 ms puts it back, unless you already moved it to something other than a tab. */
function s132shFocus(sel){const v=s132shView();const go=late=>{try{const e=v&&v.querySelector&&(v.querySelector(sel)||v.querySelector(".s132shcard,.s132shopt,.s132shpick")||v.querySelector("[data-s132a]"));
  if(late){const a=document.activeElement;if(a&&a!==document.body&&a!==v&&!(a.classList&&a.classList.contains("s132shtab")))return}
  if(e&&e.focus)e.focus({preventScroll:false})}catch(_){}};setTimeout(()=>go(false),40);setTimeout(()=>go(true),700)}
function s132shRerender(){try{if(!s132shOnScr())return;({picker:s132shPicker,stall:s132shStallView,look:s132shLookView,ex:s132shExView,rincon:s132shRinconView,gift:s132shGiftView,pico:s132shPicoView,sell:s132shSellView})[S132SH.v]()}catch(e){console.warn("s132sh",e)}}

function s132shPicker(){const v=s132shView();if(!v)return;S132SH.v="picker";s132shDaily();
  const row=(a,val,ic,es,en,ed)=>`<button class="btn wide s132shpick" type="button" data-s132a="${a}" data-s132v="${val}">${ic} ${s132shEsc(es)}${ed?`<span class="small" style="display:block;font-weight:400">${s132shEsc(ed)}</span>`:""}${s132shGl(en)}</button>`;
  v.innerHTML=s132shRoot(s132shHead("🛒 La Tienda","The stalls of Cartagena")+s132shWishH()+s132shExt("pickerExtra","")+
    `<div class="win small">¿Pa' dónde vas? Cada puesto tiene su gente y su oferta del día.${s132shGl("Where to? Each stall has its own vendor and a deal of the day.")}</div>`+
    S132SH_STALLS.map(k=>{const V=S132SH_V[k];return row("stall",k,V.ic,V.es,V.sub[1],V.sub[0])}).join("")+
    row("tab","rincon","🏠","Tu rincón","Your corner: use, give, wear, rest","Usar, regalar, ponerte cosas y descansar")+
    row("legacy","1","🧰","Equipo y estilo","Gear, pets, outfits, hats and style (the old shelves)","Equipo, mascotas, ropa y sombreros").replace("<button ","<button data-pd130b=\"1\" ")+
    s132shHint([["DP","elige"],["A","entra"],["B","volver"]]));
  s132shFocus(".s132shpick")}

function s132shCard(it){const c=s132shCheck(it.id),deal=s132shIsDeal(it.id),pr=s132shPrice(it.id),why=s132shWhy(it,c),s=s132shS(),wish=s&&s.wish===it.id;
  const lock=c.why==="lock",nu=(S132SH.nu[it.st]||[]).includes(it.id);return `<button class="s132shcard${c.ok?"":" off"}${deal?" deal":""}${wish?" wish":""}" type="button" data-s132a="card" data-s132v="${it.id}" data-s132i="${it.id}" aria-disabled="${!c.ok}" aria-label="${s132shEsc((nu?"Nuevo: ":"")+(lock?"Bloqueado: ":"")+it.es+" · $"+pr+(why?" · "+why[0]:""))}">`+
   `<span class="s132shic" aria-hidden="true">${lock?"🔒":it.ic}</span><span class="s132shct">${nu?`<span class="s132shnew">✨ Nuevo<span class="hz-gl" data-l96="1">New</span></span>`:""}<b>${s132shEsc(it.es)}</b>${s132shGl(it.en)}`+
   `<span class="s132shpr">${deal?`<s>$${it.pr}</s> $${pr} ⭐`:"$"+pr}${wish?" · 📌":""}</span>`+(why&&why[0]?`<span class="s132shwhy">${s132shEsc(why[0])}${s132shGl(why[1])}</span>`:"")+s132shExt("cardExtra","",it,c)+`</span></button>`}
function s132shOfertaH(stall){const o=s132shOfd(),id=o.pick[stall],it=id&&S132SH_BY[id];if(!it)return "";
  if(o.bought.includes(stall))return `<div class="win s132shof done">⭐ Ya te llevaste la oferta de hoy. Mañana trae otra cosa.${s132shGl("You took today's deal. Tomorrow brings something else.")}</div>`;
  return `<div class="win s132shof"><span class="s132shoft">⭐ Oferta del día · 25% menos${s132shGl("Deal of the day · 25% off")}</span>`+
    `<span><b>${it.ic} ${s132shEsc(it.es)}</b>: precio de siempre $${it.pr}, hoy $${s132shDealPr(it.pr)}.${s132shGl("Usual price $"+it.pr+", today $"+s132shDealPr(it.pr)+".")}</span>`+
    `<span class="small">Mañana trae otra cosa.${s132shGl("Tomorrow brings something else.")}</span></div>`}
function s132shTalkLines(stall){const V=S132SH_V[stall],lv=s132shLv(stall),s=s132shS(),L=V.talk.slice();if(lv>=2)L.push(V.talk2);if(lv>=3)L.push(V.talk3);
  if(stall==="yeison"&&s&&(s.bag.calco|0)>=3)L.push(V.heart);return L}
function s132shTalk(){const st0=S132SH.stall,s=s132shS(),L=s132shTalkLines(st0);if(!s||!L.length)return null;const i=(s.talk[st0]|0)%L.length;s.talk[st0]=(s.talk[st0]|0)+1;
  S132SH.say[st0]=L[i];s132shSave();s132shPlay(L[i][0]);s132shRerender();return L[i]}
/* «Lo más pedido»: one line per stall from fixed rules, first rule whose item you can still get (cash may be short) */
const S132SH_WHYT={hp:["Te queda poca vida.","Your HP is low."],boss:["Se viene un jefe con candados.","A boss with locks is still ahead."],
  coffee:["No llevas tintos pa' la pelea.","You carry no coffee for fights."],gift:["No tienes regalos pa' la familia.","You have no gifts for the family."],
  sell:["Tienes pescados de sobra pa' venderle.","You have spare fish to sell him."],rod:["Ya pescas: una caña mejor te ayuda.","You fish now: a better rod helps."],
  bait:["No tienes carnada.","You have no bait."],paint:["Tu compa de La Pandilla todavía no tiene color.","Your crew partner has no colour yet."],
  snack:["Tu compa de La Pandilla tiene hambre.","Your crew partner is hungry."],any:["Es lo que más se lleva la gente.","It's what people buy most."]};
function s132shLowHP(){try{return st.hp<.4*s132shMax()}catch(_){return false}}
function s132shBossNext(){try{if(typeof ROUTE==="undefined"||!Array.isArray(ROUTE)||!st.boss)return false;return ROUTE.some(ch=>!st.boss[ch]&&(typeof chOpen!=="function"||chOpen(ch)))}catch(_){return false}}
function s132shPartner(){try{return !!(window.HZpandilla129&&HZpandilla129.active&&HZpandilla129.active())}catch(_){return false}}
function s132shFished(){const F=s132shFishSt();return !!(F&&(F.n|0)>0)}
function s132shTip(stall){const s=s132shS();if(!s)return null;const noGift=!S132SH_ITEMS.some(it=>it.k==="gift"&&(s.bag[it.id]|0)>0),hv=id=>s132shHave(id)>0;
  const R={nelly:[[s132shLowHP(),"panela","hp"],[s132shBossNext()&&!hv("llave"),"llave","boss"],[!hv("coffee"),"coffee","coffee"],[noGift,"estampita","gift"],[true,"tintoc","any"]],
   chepe:[[s132shSellList().length>0,"*sell","sell"],[s132shLowHP(),"mojarra","hp"],[s132shFished()&&!s.own.includes("canafibra"),"canafibra","rod"],[s132shFished()&&!s.own.includes("canaespigon"),"canaespigon","rod"],[!hv("sardina"),"sardina","bait"],[true,"bajo","any"]],
   yeison:[[s132shPartner()&&!s.pint,"pintura","paint"],[noGift,"manilla","gift"],[true,"camiseta","any"],[true,"gorra","any"],[true,"calco","any"]],
   dionisia:[[s132shLowHP(),"vasofruta","hp"],[s132shPartner()&&!hv("cocada"),"cocada","snack"],[noGift,"alegria","gift"],[true,"mangobiche","any"]]}[stall]||[];
  for(const [cond,id,w] of R){if(!cond)continue;if(id==="*sell")return {sell:true,why:S132SH_WHYT[w]};const c=s132shCheck(id);if(c.ok||c.why==="cash")return {id,why:S132SH_WHYT[w]}}return null}
function s132shTipH(stall){const t=s132shTip(stall);if(!t)return "";if(t.sell)return `<div class="small s132shtip">💡 Te conviene: 💰 vender pescado · ${s132shEsc(t.why[0])}${s132shGl("Good for you now: selling fish · "+t.why[1])}</div>`;
  const it=S132SH_BY[t.id];return `<div class="small s132shtip">💡 Te conviene: <b>${it.ic} ${s132shEsc(it.es)}</b> · ${s132shEsc(t.why[0])}${s132shGl("Good for you now: "+it.en+" · "+t.why[1])}</div>`}
function s132shCatH(stall){const c=s132shCat(stall);return `<div class="small s132shcat">📒 Catálogo: tienes ${c.have} de ${c.all}${s132shGl("Catalogue · You own "+c.have+" of "+c.all)}</div>`}
function s132shSellBtnH(stall){if(stall!=="chepe"||!s132shFishApi())return "";const n=s132shSellList().length;
  return `<button class="btn wide" type="button" data-s132a="sellv" data-pd130b="1">💰 Venderle pescado a Don Chepe${n?` (${n})`:""}${s132shGl(n?"Sell spare fish: "+n+(n===1?" kind":" kinds"):"Sell spare fish")}</button>`}
function s132shSellView(){const v=s132shView(),A=s132shFishApi();if(!v)return;if(!A){S132SH.stall="chepe";return s132shStallView()}S132SH.v="sell";S132SH.stall="chepe";const F=s132shFishSt()||{bag:{},don:{}};
  const L=s132shSellList();
  v.innerHTML=s132shRoot(s132shHead("💰 Venderle a Don Chepe","Sell your fish to Don Chepe")+
    `<div class="win small">Don Chepe te compra los pescados que te sobran, a precio fijo. Siempre te quedas con uno de cada uno, y con otro pa' la vitrina de Tía Tachi si todavía no lo donaste.${s132shGl("Don Chepe buys your spare fish at fixed prices. You always keep one of each, plus one for Aunt Tachi's display case if you haven't donated it yet.")}</div>`+
    (L.length?`<div class="s132shgrid">${L.map(fid=>{const it=s132shSellIt(fid),n=s132shSellable(fid),pr=s132shFishPr(fid);
      return `<button class="s132shcard" type="button" data-s132a="sellfish" data-s132v="${fid}" aria-label="${s132shEsc("Vender "+it.fes+" · $"+pr)}"><span class="s132shic" aria-hidden="true">${it.ic}</span><span class="s132shct"><b>${s132shEsc(it.es)}</b>${s132shGl(it.en)}`+
       `<span class="s132shpr">$${pr} cada uno</span><span class="s132shwhy">🧺 ${(F.bag[fid])|0} en la cesta · puedes vender ${n}${s132shGl((F.bag[fid]|0)+" in your basket · "+n+" to sell")}</span></span></button>`}).join("")}</div>`
     :`<div class="win small">No tienes pescados de sobra. Ve a pescar al espigón.${s132shGl("No spare fish. Go fishing at the jetty.")}</div>`)+
    s132shExt("sellExtra","")+s132shHint([["DP","elige"],["A","vender"],["B","volver"]]));
  s132shFocus(".s132shcard")}
function s132shStallView(){const v=s132shView();if(!v)return;const k=S132SH.stall,V=S132SH_V[k];if(!V){S132SH.stall="nelly";return s132shStallView()}
  S132SH.v="stall";const s=s132shS(),o=s132shOfd(),lv=s132shLv(k);
  if(S132SH.lastStall!==k){S132SH.lastStall=k;if(s){s.vis[k]=(s.vis[k]|0)+1}S132SH.say[k]=null;S132SH.nu[k]=s132shMarkSeen(k)}
  const greet=S132SH.say[k]||(o.pick[k]&&!o.bought.includes(k)&&(s.vis[k]|0)%2===1?V.of:V.hi[((s.vis[k]|0)+1)%2]);
  const items=S132SH_ITEMS.filter(it=>it.st===k);
  v.innerHTML=s132shRoot(s132shHead(V.ic+" "+s132shEsc(V.es),V.en)+s132shTabs(k)+s132shWishH()+
    `<div class="win s132shsay"><b>${s132shEsc(V.who)}:</b> <span lang="es">«${s132shEsc(greet[0])}»</span>${s132shGl(greet[1])}`+
     `<span class="s132shlv">Cliente fijo: nivel ${lv} de 3${lv<3?` · ${s.buy[k]|0}/${S132SH_TH(k)[lv===1?0:1]} compras`:""}${s132shGl("Regular level "+lv+" of 3")}</span></div>`+
    s132shOfertaH(k)+s132shTipH(k)+s132shExt("stallExtra","",k)+s132shCatH(k)+
    `<div class="s132shgrid">${items.map(s132shCard).join("")}</div>`+s132shSellBtnH(k)+
    `<button class="btn wide" type="button" data-s132a="talk" data-padx="1" data-pd130b="1">💬 Charlar con ${s132shEsc(V.who)}${s132shGl("Chat")}</button>`+
    s132shHint([["DP","elige"],["A","comprar"],["X","mirar de cerca"],["Y","lo quiero"],["LB/RB","otro puesto"],["LT/RT","página"],["B","volver"]])+
    `<div class="small s132shkb">Teclas: Enter compra, X mira de cerca, Y lo quiero, Esc vuelve.${s132shGl("Keys: Enter buys, X closer look, Y pin as goal, Esc back.")}</div>`);
  s132shFocus(S132SH.lastFocus?`[data-s132i="${S132SH.lastFocus}"]`:".s132shcard:not(.off)")}

function s132shLook(id){if(!S132SH_BY[id])return false;S132SH.look=id;S132SH.lastFocus=id;s132shOpen(s132shLookView);return true}
function s132shLookView(){const v=s132shView(),it=S132SH_BY[S132SH.look];if(!v||!it)return s132shStallView();S132SH.v="look";const c=s132shCheck(it.id),why=s132shWhy(it,c),pr=s132shPrice(it.id),s=s132shS(),V=S132SH_V[it.st];
  v.innerHTML=s132shRoot(s132shHead("🔍 Mirar de cerca","A closer look")+
    `<div class="win s132shbig"><span class="s132shbigic" aria-hidden="true">${it.ic}</span><span class="s132shct"><b class="s132shname" lang="es">${s132shEsc(it.es)}</b>${s132shGl(it.en)}`+
    `<span>${s132shEsc(it.d[0])}${s132shGl(it.d[1])}</span><span>💬 ${s132shEsc(it.fan[0])}${s132shGl(it.fan[1])}</span>`+
    `<span class="s132shpr">${s132shIsDeal(it.id)?`<s>$${it.pr}</s> $${pr} ⭐ oferta del día`:"$"+pr} · ${s132shEsc(V.who)}</span>`+(why&&why[0]?`<span class="s132shwhy">${s132shEsc(why[0])}${s132shGl(why[1])}</span>`:"")+`</span></div>`+
    `<button class="btn gold wide" type="button" data-s132a="buy" data-s132v="${it.id}" ${c.ok?"":"disabled"}>🛍 Comprar · $${pr} ${s132shChip("A")}${s132shGl("Buy")}</button>`+
    (s132shOwned(it.id,s)?"":`<button class="btn wide" type="button" data-s132a="wish" data-s132v="${it.id}" data-pady="1" data-pd130b="1">📌 ${s&&s.wish===it.id?"Quitar la meta":"Lo quiero"} ${s132shChip("Y")}${s132shGl(s&&s.wish===it.id?"Clear the goal":"Pin as your save-up goal")}</button>`)+
    s132shHint([["A","comprar"],["Y","lo quiero"],["B","volver"]]));
  s132shFocus(c.ok?'[data-s132a="buy"]':'[data-s132a="wish"]')}

function s132shExView(){const v=s132shView(),E=S132SH.ex;if(!v||!E)return s132shStallView();S132SH.v="ex";const it=s132shExIt(E);if(!it){S132SH.ex=null;return s132shStallView()}const V=S132SH_V[it.st],fr=E.fr;
  let h=s132shHead(V.ic+" "+s132shEsc(V.who),V.en);
  h+=`<div class="win stack"><div class="s132shitem">${E.sell?"💰 ":""}${it.ic} <b>${s132shEsc(it.es)}</b> · $${E.res?E.res.pr:E.sell?s132shFishPr(E.id):s132shPrice(it.id)}${E.sell?s132shGl("Selling"):""}</div>`+
    `<div class="s132shline"><b>${s132shEsc(V.who)}:</b> <span lang="es">«${s132shEsc(fr.line)}»</span></div>${s132shGl(fr.en)}`+
    (s132shHas(fr.line)?`<button class="btn sm" type="button" data-s132a="replay" data-padx="1" data-pd130b="1">🔊 Otra vez ${s132shChip("X")}${s132shGl("Play again")}</button>`:"")+
    `<div class="small">¿Qué le contestas?${s132shGl("What do you answer?")}</div>`+
    `<div class="s132shopts">${fr.opts.map((o,i)=>{let c="";if(E.pick!=null){if(o.ok)c=" ok";else if(i===E.pick)c=" no"}
      return `<button class="s132shopt${c}" type="button" data-s132a="pick" data-s132v="${i}" lang="es" ${E.pick!=null?"disabled":""}><span class="k s132shkb">${"ABC"[i]}</span>${s132shEsc(o.t)}</button>`}).join("")}</div>`;
  if(E.pick==null)h+=s132shHint([["DP","elige"],["A","contesta"],["B",E.sell?"no lo vendo":"no lo compro"]])+`</div>`;
  else{const ok=!!fr.opts[E.pick].ok,r=ok?V.ok:V.re(fr.right);
    h+=`<div class="why ${ok?"ok":"no"} s132shres">`+(ok?`<b>✅ ¡Eso!</b>`:`<b>👂 Así se dice:</b> <span lang="es">«${s132shEsc(fr.right)}»</span>`)+
      `<div><b>${s132shEsc(V.who)}:</b> <span lang="es">«${s132shEsc(r[0])}»</span>${s132shGl(r[1])}</div>`+
      (ok?"":s132shGl(E.sell?"A gentle fix, no penalty: he still buys it.":"A gentle fix, no penalty: you still get it."))+`</div>`;
    if(E.res&&E.res.sell)h+=`<div class="s132shgot">💰 ${s132shEsc(it.es)} · +$${E.res.pr}${s132shGl("Sold")}</div>`;
    else if(E.res){const g=E.res.g||{};h+=`<div class="s132shgot">🛍 ${s132shEsc(it.es)} · −$${E.res.pr}${E.res.deal?" ⭐":""}${s132shGl("Bought")}</div>`;
      const ls=(g.lines||[]).concat(g.line?[g.line]:[]);ls.forEach(L=>{const w=S132SH_FAM[L[0]],nm=w?w.es:S132SH_V[L[0]]?S132SH_V[L[0]].who:L[0];
        h+=`<div class="small"><b>${s132shEsc(nm)}:</b> <span lang="es">«${s132shEsc(L[1])}»</span>${s132shGl(L[2])}</div>`});
      if(g.paint)h+=`<div class="small">🎨 Color nuevo: ${s132shEsc(S132SH_PAINT[g.paint][1])}.${s132shGl("New colour: "+S132SH_PAINT[g.paint][2]+".")}</div>`;
      if(it.k==="look")h+=`<div class="small">👕 Ya lo tienes puesto. Lo cambias en Tu rincón.${s132shGl("You're wearing it now. Change it in Your corner.")}</div>`}
    else h+=E.sell?`<div class="small">Ese ya no te sobra.${s132shGl("That one isn't spare any more.")}</div>`:`<div class="small">No se pudo pagar: ya no te alcanza.${s132shGl("Couldn't pay: not enough pesos now.")}</div>`;
    h+=`</div><button class="btn gold wide" type="button" data-s132a="exdone" data-back="1">▶ Seguir ${s132shChip("A")}${s132shGl("Continue")}</button>`}
  v.innerHTML=s132shRoot(h);s132shFocus(E.pick==null?".s132shopt":'[data-s132a="exdone"]')}

/* ---------- Tu rincón ---------- */
function s132shUse(id){const s=s132shS(),mx=s132shMax();if(!s)return false;let hp0=0;try{hp0=st.hp|0}catch(_){}
  const fi=S132SH_BY[id];
  if(fi&&fi.k==="food"){if(!(s.bag[id]>0)||hp0>=mx)return false;s.bag[id]--;const add=fi.heal>=1?mx:Math.ceil(mx*(fi.heal||.25));st.hp=Math.min(mx,hp0+add);
    s132shToast(fi.ic+" "+fi.es+": "+(st.hp>=mx?"vida llena. · Full HP.":"+"+(st.hp-hp0)+" de vida. · HP up."))}
  else if(id==="mre"){if(!((st.items&&st.items.mre)>0)||hp0>=mx)return false;st.items.mre--;st.hp=mx;s132shToast("🫓 Arepa con huevo: vida llena. · Full HP.")}
  else if(id==="hamaca"){if(!s.own.includes("hamaca")||s.day.hamaca===s132shDay())return false;s.day.hamaca=s132shDay();st.hp=mx;s132shToast("😴 Descansaste en la hamaca. Vida llena. · You rested in the hammock. Full HP.")}
  else return false;try{sfx.ok(1)}catch(_){}s132shSave();s132shHud();s132shRerender();return true}
function s132shGive(id,w){const s=s132shS(),it=S132SH_BY[id],P=S132SH_FAM[w];if(!s||!it||!P||!(s.bag[id]>0))return null;const td=s132shDay();
  let C=null;try{C=window.HZconfianza129&&HZconfianza129.state?HZconfianza129.state():null}catch(_){}
  const p=C&&C.p&&C.p[w];if(p&&p.gift===td)return {already:true,w};
  s.bag[id]--;const liked=(it.likes||[]).includes(w),n=liked?4:2;if(p)p.gift=td;
  try{if(window.HZconfianza129&&HZconfianza129.gain)HZconfianza129.gain(w,n,"gift:s132:"+id)}catch(_){}
  s132shSave();try{liked?sfx.ok(3):sfx.ok(1)}catch(_){}return {w,id,liked,n,said:P.ud?"Esto es para usted.":"Esto es para ti.",re:liked?P.ok:P.meh}}
function s132shRinconView(){const v=s132shView(),s=s132shS();if(!v||!s)return;S132SH.v="rincon";S132SH.lastStall=null;let hp=0;try{hp=st.hp|0}catch(_){}const mx=s132shMax(),td=s132shDay();
  const btn=(a,val,txt,en,dis,extra)=>`<button class="btn wide" type="button" data-s132a="${a}" data-s132v="${val}" ${dis?"disabled":""}${extra||""}>${txt}${s132shGl(en)}</button>`;
  let h=s132shHead("🏠 Tu rincón","Your corner")+s132shTabs("rincon")+s132shWishH()+`<div class="win small">❤️ Vida ${hp}/${mx}${s132shGl("HP")}</div>`;
  const mre=(st.items&&st.items.mre)|0;
  h+=`<div class="win stack"><div class="lbl">🎒 Pa' usar${s132shGl("To use")}</div>`+
    S132SH_ITEMS.filter(it=>it.k==="food"&&((s.bag[it.id]|0)>0||it.id==="panela"||it.id==="mojarra")).map(it=>{const n=s.bag[it.id]|0;
      return btn("use",it.id,`${it.ic} ${S132SH_EAT[it.id]||"Comerme: "+s132shEsc(it.es)} (×${n})`,(it.heal>=1?"Full HP":"Heals "+Math.round(it.heal*100)+"%")+" · outside fights",!n||hp>=mx)}).join("")+
    btn("use","mre",`🫓 Comerme una arepa con huevo (×${mre})`,"Full HP",!mre||hp>=mx)+
    (s.own.includes("hamaca")?btn("use","hamaca",s.day.hamaca===td?"🛏️ Ya descansaste hoy en la hamaca":"🛏️ Descansar en la hamaca",s.day.hamaca===td?"Rested today · again tomorrow":"Full HP, once a day",s.day.hamaca===td):"")+`</div>`;
  const gifts=S132SH_ITEMS.filter(it=>it.k==="gift"&&(s.bag[it.id]|0)>0);
  h+=`<div class="win stack"><div class="lbl">🎁 Pa' regalar${s132shGl("To give · one gift a day per person")}</div>`+(gifts.length?gifts.map(it=>btn("give",it.id,`${it.ic} Regalar: ${s132shEsc(it.es)} (×${s.bag[it.id]})`,"Give "+it.en,false)).join("")
    :`<div class="small">No tienes regalos. Los venden Seño Nelly, Yeison y Seño Dionisia.${s132shGl("No gifts yet. Seño Nelly, Yeison and Seño Dionisia sell them.")}</div>`)+`</div>`;
  const looks=S132SH_ITEMS.filter(it=>it.k==="look"&&s132shOwned(it.id,s));
  if(looks.length)h+=`<div class="win stack"><div class="lbl">🧢 Tu pinta${s132shGl("Your look")}</div>`+looks.map(it=>{let on=false;try{const L=LOOKS[it.look];on=!!(L&&st.look[L.t]===it.look)}catch(_){}
    return btn("wear",it.id,`${it.ic} ${on?"Ya tienes puesto: ":"Ponerme: "}${s132shEsc(it.es)}`,on?"Wearing it":"Wear it",on)}).join("")+`</div>`;
  if(s.paint.length)h+=`<div class="win stack"><div class="lbl">🎨 Pintura de picó pa' tu compa${s132shGl("Paint for your crew partner")}</div>`+
    s.paint.map(c=>btn("paint",c,`<i class="s132shsw" style="background:${S132SH_PAINT[c][0]}"></i> ${s.pint===c?"✓ ":""}${S132SH_PAINT[c][1]}`,S132SH_PAINT[c][2],s.pint===c)).join("")+btn("paint","none",(s.pint?"":"✓ ")+"Sin pintura","No paint",!s.pint)+`</div>`;
  const dec=[];if((s.bag.calco|0)>0)dec.push(`🏷️ Calcomanías de El Gran Getsemaní: ${Math.min(3,s.bag.calco|0)}/3${s132shGl((s.bag.calco|0)>=3?"Set complete!":"Picó stickers")}`);
  if((s.bag.calco2|0)>0)dec.push(`🧜🏽‍♀️ Calcomanías de La Sirena del Caribe: ${Math.min(3,s.bag.calco2|0)}/3${s132shGl((s.bag.calco2|0)>=3?"Set complete!":"Picó stickers")}`);
  if(s.own.includes("ponchera"))dec.push(`🧺 La ponchera de palenquera adorna tu rincón.${s132shGl("The Palenque fruit basin decorates your corner.")}`);
  if(s.own.includes("panoleta"))dec.push(`🧣 Tu pandilla lleva pañoleta.${s132shGl("Your crew wears bandanas.")}`);
  if(s.own.includes("vitrina2"))dec.push(`🏺 Tía Tachi ya tiene su vitrina nueva.${s132shGl("Aunt Tachi has her new display case.")}`);
  const cnt=[];if(s.bajo)cnt.push(`🧢 Bajo perfil: ${s.bajo} pasos${s132shGl(s.bajo+" low-profile steps")}`);if(s.termo)cnt.push(`♨️ Termo: ${s.termo} tintos${s132shGl(s.termo+" coffees")}`);
  if(s.bollo)cnt.push(`🌽 Bollos: ${s.bollo}${s132shGl("corn rolls for your next talks")}`);if(s.sardina)cnt.push(`🐟 Sardina: ${s.sardina} lanzadas${s132shGl(s.sardina+" baited casts")}`);
  if(s.llave)cnt.push(`🗝️ Llaves de candado: ${s.llave}${s132shGl(s.llave+" lock keys · used at the start of a boss")}`);if(s.tintoc)cnt.push(`☕ Tintos cargados: ${s.tintoc}${s132shGl(s.tintoc+" strong coffees · used at the start of a fight")}`);
  if(s.cocada)cnt.push(`🥥 Cocadas: ${s.cocada} peleas${s132shGl(s.cocada+" street fights with +1 combo")}`);
  ["nylon","canaespigon","nasa","cava","buseta","linterna"].concat(s.own.includes("canaespigon")?[]:["canafibra"]).forEach(id=>{if(s.own.includes(id)){const it=S132SH_BY[id];cnt.push(`${it.ic} ${s132shEsc(it.es)}${s132shGl(it.en)}`)}});
  if(dec.length||cnt.length||s.own.includes("pico"))h+=`<div class="win stack"><div class="lbl">🪑 Lo tuyo${s132shGl("Your things")}</div>${dec.concat(cnt).map(x=>`<div class="small">${x}</div>`).join("")}`+
    (s.own.includes("pico")?btn("pico","1",s.day.pico===td?"🔊 El picó ya sonó hoy":"🔊 Prender el picó «El Pelao Sound»",s.day.pico===td?"Played today · again tomorrow":"Once a day: listen to the crowd",s.day.pico===td):"")+`</div>`;
  h+=s132shExt("rinconExtra","")+s132shHint([["DP","elige"],["A","usar"],["LB/RB","puestos"],["B","volver"]]);
  v.innerHTML=s132shRoot(h);s132shFocus('.s132sh .btn.wide:not([disabled])')}
const S132SH_EAT={panela:"Tomarme un agua de panela",mojarra:"Comerme la mojarra frita",mangobiche:"Comerme un mango biche",vasofruta:"Comerme el vaso de frutas",tamarindo:"Comerme unas bolitas de tamarindo"};
function s132shGiftView(){const v=s132shView(),G=S132SH.gift,it=G&&S132SH_BY[G.id];if(!v||!it)return s132shRinconView();S132SH.v="gift";
  let h=s132shHead("🎁 "+s132shEsc(it.es),"Give "+it.en);
  if(G.res){const R=G.res,P=S132SH_FAM[R.w];
    h+=R.already?`<div class="win">Hoy ya le diste un regalo a ${s132shEsc(P.es)}. Mañana otra vez.${s132shGl("You already gave "+P.en+" a gift today. Again tomorrow.")}</div>`
      :`<div class="win stack"><div class="small">Tú: <span lang="es">«${R.said}»</span>${s132shGl("You: This is for you.")}</div><div>${P.ic} <b>${s132shEsc(P.es)}:</b> <span lang="es">«${s132shEsc(R.re[0])}»</span>${s132shGl(R.re[1])}</div>`+
       `<div class="s132shgot">💞 +${R.n} de confianza${s132shGl("+"+R.n+" trust")}</div></div>`;
    h+=`<button class="btn gold wide" type="button" data-s132a="giftdone" data-back="1">▶ Seguir ${s132shChip("A")}${s132shGl("Continue")}</button>`}
  else{h+=`<div class="win small">¿A quién se lo das? Un regalo al día por persona.${s132shGl("Who do you give it to? One gift a day per person.")}</div>`+
    S132SH_FAMO.map(w=>{const P=S132SH_FAM[w];return `<button class="btn wide" type="button" data-s132a="giveto" data-s132v="${w}">${P.ic} ${s132shEsc(P.es)}${s132shGl(P.en)}</button>`}).join("")+
    s132shHint([["DP","elige"],["A","regalar"],["B","volver"]])}
  v.innerHTML=s132shRoot(h);s132shFocus(G.res?'[data-s132a="giftdone"]':'[data-s132a="giveto"]')}
const S132SH_CROWD=[["¡Súbale, que esa es la que me gusta!","Turn it up, that's the one I like!"],["¡Eche, El Pelao Sound sí suena bacano!","Wow, El Pelao Sound really sounds great!"],
  ["¡Ajá, a bailar todo el mundo, que esto se prendió!","Come on, everybody dance, this party's lit!"]];
function s132shPicoStart(){const s=s132shS();if(!s||!s.own.includes("pico")||s.day.pico===s132shDay())return false;s.day.pico=s132shDay();s132shSave();S132SH.pico={i:0};s132shOpen(s132shPicoView);return true}
function s132shPicoView(){const v=s132shView(),P=S132SH.pico;if(!v||!P)return s132shRinconView();S132SH.v="pico";const L=S132SH_CROWD[P.i],last=P.i>=S132SH_CROWD.length-1;
  s132shPlay(L[0]);
  v.innerHTML=s132shRoot(s132shHead("🔊 El Pelao Sound","Your picó")+`<div class="win stack s132shpico"><div class="small">🎶 Suena una champeta. La gente de la plaza se acerca. (${P.i+1}/3)${s132shGl("A champeta plays. The plaza crowd gathers. Just listen and enjoy.")}</div>`+
    `<div class="s132shline"><b>Alguien de la plaza:</b> <span lang="es">«${s132shEsc(L[0])}»</span></div>${s132shGl(L[1])}</div>`+
    `<button class="btn gold wide" type="button" data-s132a="pico" data-s132v="next" ${last?'data-back="1"':""}>${last?"▶ Listo":"▶ Seguir"} ${s132shChip("A")}${s132shGl(last?"Done":"Next")}</button>`);
  s132shFocus('[data-s132a="pico"]')}

/* ---------- actions (one delegated click handler) ---------- */
function s132shOpenStall(k){if(S132SH_V[k])S132SH.stall=k;S132SH.lastFocus=null;s132shOpen(k==="rincon"?s132shRinconView:s132shStallView)}
function s132shAct(a,val){switch(a){
  case "back":return s132shBack();
  case "stall":return s132shOpenStall(val);
  case "tab":return val==="rincon"?s132shOpenStall("rincon"):s132shOpenStall(val);
  case "legacy":return s132shLegacy();
  case "card":{S132SH.lastFocus=val;const c=s132shCheck(val);return c.ok?s132shStartEx(val):s132shLook(val)}
  case "buy":return s132shStartEx(val);
  case "sellv":return s132shOpen(s132shSellView);
  case "sellfish":return s132shStartSell(val);
  case "wish":return s132shWish(val);
  case "talk":return s132shTalk();
  case "replay":return S132SH.ex&&s132shPlay(S132SH.ex.fr.line);
  case "pick":return s132shPick(+val);
  case "exdone":return s132shExDone();
  case "use":return s132shUse(val);
  case "give":S132SH.gift={id:val,res:null};return s132shOpen(s132shGiftView);
  case "giveto":{const G=S132SH.gift;if(!G||G.res)return;G.res=s132shGive(G.id,val);if(!G.res)return s132shOpen(s132shRinconView);return s132shRerender()}
  case "giftdone":S132SH.gift=null;return s132shOpen(s132shRinconView);
  case "wear":{const it=S132SH_BY[val];try{const L=LOOKS[it.look];if(L&&L.t){st.look[L.t]=it.look;s132shSave();s132shToast("👕 Ahora llevas: "+it.es+". · Wearing it now.")}}catch(_){}return s132shRerender()}
  case "paint":{const s=s132shS();s.pint=val==="none"?null:(s.paint.includes(val)?val:s.pint);s132shSave();s132shPaintCss();return s132shRerender()}
  case "pico":if(val==="next"){const P=S132SH.pico;if(P&&P.i<S132SH_CROWD.length-1){P.i++;return s132shRerender()}S132SH.pico=null;return s132shOpen(s132shRinconView)}return s132shPicoStart()}}
function s132shBack(){switch(S132SH.v){
  case "picker":{const f=S132SH.back;S132SH.back=null;S132SH.v=null;if(f)try{return f()}catch(_){}try{return toWorld()}catch(_){return}}
  case "stall":case "rincon":S132SH.lastFocus=null;return s132shOpen(s132shPicker);
  case "look":case "sell":return s132shOpen(s132shStallView);
  case "ex":return s132shCancel();
  case "gift":S132SH.gift=null;return s132shOpen(s132shRinconView);
  case "pico":S132SH.pico=null;return s132shOpen(s132shRinconView)}}
function s132shClick(e){try{const t=e.target&&e.target.closest?e.target.closest("[data-s132a]"):null;if(!t||!t.closest("#s132shRoot")||t.disabled)return;
  e.preventDefault();s132shAct(t.getAttribute("data-s132a"),t.getAttribute("data-s132v"))}catch(err){console.warn("s132sh",err)}}
/* keyboard: Esc back; a/b/c or 1-3 answer; x / y on a focused card */
function s132shKey(e){try{if(!s132shOnScr())return;const k=e.key;if(e.ctrlKey||e.altKey||e.metaKey)return;let used=false;
  if(k==="Escape"){s132shBack();used=true}
  else if(S132SH.v==="ex"&&S132SH.ex&&S132SH.ex.pick==null&&k&&k.length===1){const j="abc123".indexOf(k.toLowerCase());if(j>=0&&S132SH.ex.fr.opts[j%3]){s132shPick(j%3);used=true}}
  else if(S132SH.v==="stall"&&(k==="x"||k==="X"||k==="y"||k==="Y")){const f=document.activeElement,id=f&&f.getAttribute&&f.getAttribute("data-s132i");
    if(id){(k.toLowerCase()==="x"?s132shLook:s132shWish)(id);used=true}}
  if(used){e.preventDefault();e.stopImmediatePropagation()}}catch(_){}}
/* pad X / Y through the shared router hook: X = closer look (or the screen's [data-padx]), Y = pin as goal (or [data-pady]) */
function s132shPad(down,fe){if(!s132shOnScr())return false;const v=s132shView(),root=v.querySelector("#s132shRoot");if(!root)return false;
  const vis=e=>e&&!e.disabled&&(!e.getClientRects||e.getClientRects().length);const id=fe&&fe.getAttribute&&root.contains(fe)?fe.getAttribute("data-s132i"):null;
  if(down(2)){if(id)s132shLook(id);else{const b=[...root.querySelectorAll("[data-padx]")].find(vis);if(b)b.click();else return false}return true}
  if(down(3)){if(id)s132shWish(id);else{const b=[...root.querySelectorAll("[data-pady]")].find(vis);if(b)b.click();else return false}return true}
  return false}

/* ---------- the old shop: «🧰 Equipo y estilo», no Supplies, no San Andresito, no deal card, nothing that sells chance ---------- */
const S132SH_CHANCE=/care package|paquete|scratch|rasca|lotter|loter[ií]a|mystery|misterio|crate|caja sorpresa|gremlin lottery|special pass|pase especial|sorteo|raffle/i;
function s132shLegacy(){S132SH.legacy=true;try{if(typeof shopTab!=="undefined"&&(shopTab==="sup"||shopTab==="bm"))shopTab="gear"}catch(_){}s132shOpen(renderShop)}
function s132shLegacyFix(){const v=s132shView();if(!v||!v.querySelectorAll)return;
  v.querySelectorAll('.seg [data-tab="sup"],.seg [data-tab="bm"],.deal').forEach(e=>e.remove());
  v.querySelectorAll(".win.small.muted").forEach(e=>{if(/Today's deal|deal is sold out/i.test(e.textContent||""))e.remove()});
  v.querySelectorAll(".prod").forEach(c=>{if(c.querySelector("[data-buy]")&&S132SH_CHANCE.test(c.textContent||""))c.remove()});
  const h=v.querySelector("h1.pix");if(h&&!v.querySelector("#s132shToStalls")){h.textContent="🧰 Equipo y estilo";
    h.insertAdjacentHTML("afterend",`<button class="btn sm" id="s132shToStalls" type="button">🛒 A los puestos${s132shGl("To the stalls")}</button>`);
    const b=v.querySelector("#s132shToStalls");if(b)b.onclick=()=>{S132SH.legacy=false;s132shOpen(s132shPicker)}}}

/* ---------- daily and world hooks ---------- */
function s132shDaily(){const s=s132shS();if(!s)return null;const td=s132shDay();s132shOfd();
  if(s.own.includes("nasa")&&s.nasa!==td){s.nasa=td;let ok=false;try{ok=!!(window.HZpesca129&&HZpesca129.give&&HZpesca129.give("cangrejo",1))}catch(_){}
    if(ok)s132shToast("🦀 La nasa atrapó un cangrejo. Está en tu cesta. · Your crab trap caught a crab.");s132shSave();return ok}return null}
function s132shOnGrass(){try{return typeof mode!=="undefined"&&mode==="world"&&typeof P!=="undefined"&&P&&typeof MAP!=="undefined"&&MAP[P.y]&&MAP[P.y][P.x]===","}catch(_){return false}}
/* Bajo perfil: the grass step check only fires every HZK120.enc (12) steps, so a skipped fight spends that many steps */
function s132shBajoSkip(){const s=s132shS();if(!s||!(s.bajo>0)||!s132shOnGrass())return false;let n=12;try{n=(window.HZK120&&HZK120.enc)||12}catch(_){}
  s.bajo=Math.max(0,s.bajo-n);s132shSave();s132shToast("🧢 Bajo perfil: pasaste sin que nadie te viera."+(s.bajo?" Quedan "+s.bajo+" pasos.":" Se acabó.")+" · Low profile: nobody spotted you.");return true}
function s132shFare(){const s=s132shS();if(!s)return 0;if(s.own.includes("buseta")){s132shToast("🎫 Con tu tarjeta, el viaje es gratis. · Free with your bus pass.");return 0}
  if(s132shCash()<S132SH_FARE)return 0;st.cash=s132shCash()-S132SH_FARE;s132shHud();s132shSave();s132shToast("🚌 Pasaje: $"+S132SH_FARE+". Con la tarjeta de Don Chepe, gratis. · Fare: $"+S132SH_FARE+".");return S132SH_FARE}
function s132shEarn(d){if(!(d>0))return;const s=s132shS();if(!s)return;const td=s132shDay();s.earn[td]=(s.earn[td]|0)+Math.round(d);
  const ks=Object.keys(s.earn).sort();while(ks.length>14)delete s.earn[ks.shift()]}

/* Termo: a charge pays the ¿Hablamos? tinto; Bollo: the next talk starts at 1 trust */
function s132shP129(){return window.HZpandilla129_test||null}
function s132shTermo(){const H=s132shP129(),s=s132shS();if(!H||!s||!(s.termo>0)||!H.__s132tinto)return false;const T=H.P129&&H.P129.talk,C=(H.consts&&H.consts.P129_CONF)||3;
  if(!T||T.phase!=="ask"||T.pick!=null||T.tinto||T.conf>=C)return false;const c0=s132shCash(),fee=(H.consts&&H.consts.P129_TINTO)||S132SH_TINTO;
  try{st.cash=c0+fee}catch(_){return false}let r=false;try{r=H.__s132tinto()}catch(_){r=false}
  if(r){s.termo--;s132shSave();s132shToast("♨️ Del termo: gratis. Quedan "+s.termo+". · From your thermos: free.")}else{try{st.cash=c0}catch(_){}}return !!r}
function s132shTermoClick(e){try{const t=e.target&&e.target.closest?e.target.closest("#p129tinto"):null;const s=s132shS();if(!t||!s||!(s.termo>0))return;
  e.preventDefault();e.stopImmediatePropagation();s132shTermo()}catch(_){}}
function s132shTalkTick(){const H=s132shP129(),s=s132shS();if(!H||!s||!H.P129)return;const T=H.P129.talk;
  if(T&&T!==S132SH.talkT){S132SH.talkT=T;if(s.bollo>0&&!T.started&&T.phase==="ask"&&(T.conf|0)<1){T.conf=1;s.bollo--;s132shSave();
    s132shToast("🌽 Le brindaste un bollo limpio: la charla arranca con 1 de confianza. · Your corn roll: the talk starts at 1 trust.");try{if(H.p129talkView)H.p129talkView()}catch(_){}}}
  const v=s132shView(),b=v&&v.querySelector?v.querySelector("#p129tinto"):null;
  if(b&&s.termo>0&&T&&!T.tinto&&T.phase==="ask"&&!b.__s132){b.__s132=1;b.disabled=false;b.innerHTML=`♨️ Ofrecer un tinto del termo · quedan ${s.termo}${s132shGl("From your thermos: free, +1 trust")}`}}
/* fishing: Sardina and Nylon change the cast's parameters as cast() sets them (F.par), never the odds of what bites */
/* rods: Caña del espigón replaces the Caña de fibra (they never stack); Tía Tachi's bamboo rod (fx129s gift at 5) still applies underneath */
function s132shRod(s){s=s||s132shS();if(!s)return null;return s.own.includes("canaespigon")?S132SH_ROD.canaespigon:s.own.includes("canafibra")?S132SH_ROD.canafibra:null}
/* permanent gear (nylon, rod), once per params object: the exported paramsS marks what it already added so the F.par setter won't add it twice */
function s132shGear(o,s){if(!o||o.s132g)return o;o.s132g=1;if(s.own.includes("nylon")&&isFinite(o.slack))o.slack=o.slack+1;
  const r=s132shRod(s);if(r){o.win=(o.win|0)+r.win;o.zone=Math.min(.64,(+o.zone||0)+r.zone);o.s132rod=1}return o}
function s132shFishPar(p){if(!p||typeof p!=="object")return p;const s=s132shS();if(!s)return p;const o=s132shGear(Object.assign({},p),s);
  if(s.sardina>0){o.win=(o.win|0)+300;o.zone=Math.min(.64,(+o.zone||0)+.04);s.sardina--;o.s132bait=1;s132shSave()}return o}
/* Linterna: sparkles for undiscovered secrets 6-9 tiles away (fx129b draws the ones within 5) */
function s132shLamp(cx,camX,camY,sc,t,T){const s=s132shS(),B=window.HZbarrio129_test;if(!cx||!s||!s.own.includes("linterna")||!B||!B.SECB||typeof P==="undefined"||!P)return;
  try{if(typeof mode!=="undefined"&&mode!=="world")return}catch(_){}const b=B.S?B.S():null,now=Date.now(),W=cx.canvas?cx.canvas.width:0,H=cx.canvas?cx.canvas.height:0;
  for(const q of B.SECB){if(b&&b.sec&&b.sec[q.id])continue;const d=Math.max(Math.abs(q.x-P.x),Math.abs(q.y-P.y));if(d<=5||d>9)continue;
    const ph=((now/1000)+(s132shHash(q.id)%97)*.29)%2.8;if(ph>.8)continue;const x=(q.x*T-camX+8)*sc,y=(q.y*T-camY+6)*sc;if(!(x>-20&&x<W+20&&y>-20&&y<H+20))continue;
    const a=Math.sin(Math.PI*ph/.8),r=(1.6+2.2*a)*sc;cx.save();cx.globalAlpha=.85*a;cx.fillStyle="#FFF6C8";cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r*.28,y-r*.28);cx.lineTo(x+r,y);
    cx.lineTo(x+r*.28,y+r*.28);cx.lineTo(x,y+r);cx.lineTo(x-r*.28,y+r*.28);cx.lineTo(x-r,y);cx.lineTo(x-r*.28,y-r*.28);cx.closePath();cx.fill();cx.restore()}}

/* ---------- cosmetics: picó paint on the crew partner, the crew bandana ---------- */
function s132shBodyFlags(){try{const s=s132shS(),b=document.body;if(!s||!b||!b.setAttribute)return;
  if(s.pint&&S132SH_PAINT[s.pint])b.setAttribute("data-s132paint",s.pint);else if(b.removeAttribute)b.removeAttribute("data-s132paint");
  if(s.own.includes("panoleta"))b.setAttribute("data-s132pan","1")}catch(_){}}
function s132shPaintCss(){s132shBodyFlags()}

/* ---------- install: wrappers chained onto whatever is current ---------- */
function s132shInstall(){
  /* renderShop: the stall picker; «Equipo y estilo» runs the original chain, then trims it */
  if(typeof renderShop==="function"&&!renderShop.__s132sh){const f=renderShop;renderShop=function(){if(S132SH.legacy){try{if(shopTab==="sup"||shopTab==="bm")shopTab="gear"}catch(_){}
      const r=f.apply(this,arguments);try{s132shLegacyFix()}catch(e){console.warn("s132sh",e)}return r}
    S132SH.back=null;return s132shPicker()};renderShop.__s132sh=1}
  if(typeof dealCode==="function"&&!dealCode.__s132sh){const f=dealCode;dealCode=function(){if(S132SH.retire)return "";return f.apply(this,arguments)};dealCode.__s132sh=1}
  if(typeof gainCash==="function"&&!gainCash.__s132sh){const f=gainCash;gainCash=function(n){const c0=s132shCash();const r=f.apply(this,arguments);try{s132shEarn(s132shCash()-c0)}catch(_){}return r};gainCash.__s132sh=1}
  if(typeof wildEncounter==="function"&&!wildEncounter.__s132sh){const f=wildEncounter;wildEncounter=function(){try{if(s132shBajoSkip())return}catch(_){}return f.apply(this,arguments)};wildEncounter.__s132sh=1}
  if(typeof arrive98==="function"&&!arrive98.__s132sh){const f=arrive98;arrive98=function(to){const r=f.apply(this,arguments);try{if(to&&to.k==="bus"&&!to.nofare)s132shFare()}catch(_){}return r};arrive98.__s132sh=1}
  if(typeof toWorld==="function"&&!toWorld.__s132sh){const f=toWorld;toWorld=function(){S132SH.legacy=false;S132SH.v=null;const r=f.apply(this,arguments);try{s132shDaily()}catch(_){}return r};toWorld.__s132sh=1}
  if(typeof startBattle==="function"&&!startBattle.__s132sh){const f=startBattle;startBattle=function(){const r=f.apply(this,arguments);try{s132shPicoCombo()}catch(_){}try{s132shSpiceStart()}catch(e){console.warn("s132sh spice",e)}return r};startBattle.__s132sh=1}
  if(typeof renderBattle==="function"&&!renderBattle.__s132sh){const f=renderBattle;renderBattle=function(){const r=f.apply(this,arguments);try{s132shPulse()}catch(_){}return r};renderBattle.__s132sh=1}
  if(typeof renderMenu==="function"&&!renderMenu.__s132sh){const f=renderMenu;renderMenu=function(){const r=f.apply(this,arguments);try{s132shMenuBtn()}catch(_){}return r};renderMenu.__s132sh=1}
  /* ¿Hablamos? tinto: the module's own button calls its inner p129tinto, so a capture-phase click guard spends the termo first;
     the exported p129tinto is wrapped too, for every caller that goes through the test hook */
  const H=s132shP129();if(H&&typeof H.p129tinto==="function"&&!H.p129tinto.__s132sh){const f=H.p129tinto;H.__s132tinto=f;H.p129tinto=function(){try{if(s132shTermo())return true}catch(_){}return f.apply(this,arguments)};H.p129tinto.__s132sh=1}
  /* fishing: the cast's parameters pass through a setter on F.par; the exported paramsS gets the Nylon line too */
  const F=window.HZpesca129_test;if(F&&F.F&&!F.F.__s132sh){try{let cur=F.F.par;Object.defineProperty(F.F,"par",{configurable:true,enumerable:true,get(){return cur},set(p){try{cur=s132shFishPar(p)}catch(_){cur=p}}});
      Object.defineProperty(F.F,"__s132sh",{value:1,enumerable:false})}catch(e){console.warn("s132sh fish",e)}
    if(typeof F.paramsS==="function"&&!F.paramsS.__s132sh){const f=F.paramsS;F.paramsS=function(){const p=f.apply(this,arguments);try{const s=s132shS();if(p&&typeof p==="object"&&s)return s132shGear(Object.assign({},p),s)}catch(_){}return p};F.paramsS.__s132sh=1}}
  /* boss scenes: after fx132spice's own HZscnPost (which sets up the locks), spend a lock key once per boss scene */
  {const f0=window.HZscnPost;if(!(f0&&f0.__s132sh)){const w=function(sc){const r=typeof f0==="function"?f0.apply(this,arguments):undefined;try{s132shSceneKey(sc)}catch(e){console.warn("s132sh scene",e)}return r};w.__s132sh=1;window.HZscnPost=w}}
  {const m0=window.HZmap112;if(!(m0&&m0.__s132sh)){const w=function(){if(m0)try{m0.apply(this,arguments)}catch(_){}try{s132shLamp.apply(this,arguments)}catch(_){}};w.__s132sh=1;window.HZmap112=w}}
  {const prev=window.HZsc77;if(!(prev&&prev.__s132sh)){const w=function(down,fe,setFocus){if(prev&&prev.apply(this,arguments))return true;try{return s132shPad(down,fe)}catch(_){return false}};w.__s132sh=1;window.HZsc77=w}}
  try{document.addEventListener("click",s132shTermoClick,true);document.addEventListener("click",s132shClick,false);addEventListener("keydown",s132shKey,true)}catch(_){}
  try{const v=s132shView();if(v&&typeof MutationObserver!=="undefined"){S132SH.obs=new MutationObserver(()=>{try{s132shTalkTick()}catch(_){}});S132SH.obs.observe(v,{childList:true})}}catch(_){}
  S132SH.retire=true;s132shBodyFlags()}
/* ---------- battle spice (fx132spice): lock key, charged tinto; crew snack ---------- */
function s132shSpiceX(){try{const H=window.HZspice132;return H&&H.shop&&typeof H.shop.breakOne==="function"&&typeof H.shop.setWin==="function"?H:null}catch(_){return null}}
function s132shSpiceStart(){const s=s132shS(),H=s132shSpiceX();let b=null;try{b=typeof battle!=="undefined"?battle:null}catch(_){}if(!s||!b)return null;
  const out={},offer=!!(b.s132&&b.s132.offer);
  if(H&&b.mode==="boss"&&s.llave>0&&!b.s132shKey){b.s132shKey=1;let t=null;try{t=H.shop.breakOne(b)}catch(_){}
    if(t){s.llave--;out.key=t;s132shToast("🗝️ Tu llave rompió un candado del jefe. Te quedan "+s.llave+". · Your key broke one of the boss's locks.")}}
  if(H&&s.tintoc>0&&b.mode!=="medic"&&!offer&&!b.s132shTinto){let on=true;try{const S=H.state?H.state():null;on=!S||S.style!==false}catch(_){}
    if(on){b.s132shTinto=1;let ms=0;try{ms=H.shop.setWin(b,S132SH_WIN2)}catch(_){}if(ms>=S132SH_WIN2){s.tintoc--;out.tinto=ms;
      s132shToast("☕ Tinto cargado: en esta pelea la movida con estilo dura 600 ms. · Strong coffee: the stylish ring stays open 600 ms this fight.")}}}
  if(s.cocada>0&&b.mode==="wild"&&!offer&&!b.s132shCoc&&s132shPartner()){b.s132shCoc=1;b.combo=(b.combo||0)+1;s.cocada--;out.coc=1;
    s132shToast("🥥 Tu compa se comió una cocada: arrancas con +1 de combo. · Your partner ate a cocada: +1 combo to start.");try{renderBattle()}catch(_){}}
  if(out.key||out.tinto||out.coc)s132shSave();return out}
function s132shSceneKey(sc){const B=sc&&sc.s132;if(!B||!B.sc||B.s132shKey||sc.phase==="end")return null;B.s132shKey=1;const s=s132shS(),H=s132shSpiceX();if(!s||!H||!(s.llave>0))return null;
  let t=null;try{t=H.shop.breakOne(sc)}catch(_){}if(!t)return null;s.llave--;s132shSave();
  s132shToast("🗝️ Tu llave rompió un candado del jefe. Te quedan "+s.llave+". · Your key broke one of the boss's locks.");return t}
function s132shPicoCombo(){const s=s132shS();if(!s||!s.own.includes("pico"))return;let b=null;try{b=typeof battle!=="undefined"?battle:null}catch(_){}if(!b||b.mode!=="wild"||b.s132pico)return;
  let m=null;try{m=window.HZpandilla129&&HZpandilla129.active?HZpandilla129.active():null}catch(_){}if(!m||m.t!=="vacilon")return;b.s132pico=1;b.combo=(b.combo||0)+1;try{renderBattle()}catch(_){}}
function s132shPulse(){const v=s132shView();if(!v||!v.querySelector)return;const e=v.querySelector('[data-it="coffee"]');if(!e||!e.classList)return;let low=false;
  try{low=(st.items&&st.items.coffee>0)&&st.hp>0&&st.hp<.4*s132shMax()}catch(_){}e.classList.toggle("s132shpulse",!!low)}
function s132shHub(){try{const h=document.getElementById("hub126");if(!h||document.getElementById("s132shhub"))return;const b=document.createElement("button");
  b.type="button";b.className="btn";b.id="s132shhub";b.innerHTML=`🛒 La Tienda<span class="hz-gl">Shops: Nelly, Chepe, Yeison, Dionisia</span>`;
  b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();s132shOpenPicker(()=>{try{openScreen(renderMenu)}catch(_){try{toWorld()}catch(_){}}})});h.appendChild(b)}catch(_){}}
try{const v0=document.getElementById("view");if(v0&&typeof MutationObserver!=="undefined")new MutationObserver(s132shHub).observe(v0,{childList:true,subtree:true})}catch(_){}
function s132shMenuBtn(){s132shHub();const v=s132shView();if(!v||!v.querySelector||v.querySelector("#s132shmenu"))return;const w=v.querySelector(".stack > .win");if(!w)return;
  w.insertAdjacentHTML("afterend",`<button class="btn wide hz-nogl" id="s132shmenu" type="button">🛒 La Tienda${s132shGl("Four stalls: Seño Nelly, Don Chepe, Yeison, Seño Dionisia")}</button>`);
  const b=v.querySelector("#s132shmenu");if(b)b.onclick=()=>s132shOpenPicker(()=>{try{openScreen(renderMenu)}catch(_){try{toWorld()}catch(_){}}})}
function s132shOpenPicker(back){S132SH.legacy=false;s132shOpen(s132shPicker);S132SH.back=back||null}

/* ---------- style: 12 px minimum at 1280x800, 44 px targets, visible focus ---------- */
function s132shCss(){if(document.getElementById("s132shcss"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s132shcss">
.s132sh .hz-gl,#s132shmenu .hz-gl,#s132shToStalls .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s132sh{font-size:14px}.s132sh .btn,.s132shtab,.s132shcard,.s132shopt{min-height:44px}
.s132shtop{justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.s132shtabs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.s132shtab{min-height:44px;padding:6px 12px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;font-weight:700;cursor:pointer}
.s132shtab.on{border-color:#e9b23c;background:#e9b23c;color:#2a1700}
.s132shgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.s132shcard{display:flex;gap:10px;align-items:flex-start;text-align:left;padding:8px 10px;border-radius:8px;border:2px solid #8a6a3c;background:rgba(58,42,28,.92);color:#f3e6cc;font-size:14px;cursor:pointer}
.s132shcard.off{opacity:.62}.s132shcard.deal{border-color:#e9b23c}.s132shcard.wish{box-shadow:inset 0 0 0 2px rgba(108,195,230,.55)}
.s132shic{font-size:26px;width:34px;text-align:center;flex:none}.s132shct{display:flex;flex-direction:column;gap:2px;min-width:0}
.s132shpr{font-weight:700;color:#e9b23c;font-size:14px}.s132shpr s{opacity:.7;font-weight:400}.s132shwhy{font-size:13px;color:#f3c98b}
.s132shsay,.s132shof{display:flex;flex-direction:column;gap:3px}.s132shof{border:2px solid #e9b23c}.s132shof.done{border-style:dashed;opacity:.85}.s132shoft{font-weight:700;color:#e9b23c}
.s132shlv{font-size:13px;opacity:.9}
.s132shnew{display:inline-block;align-self:flex-start;font-size:12px;font-weight:700;color:#2a1700;background:#6cc3e6;border-radius:6px;padding:0 6px}.s132shnew .hz-gl{display:inline!important;margin-left:4px;color:#2a1700}
.s132shtip,.s132shcat{font-size:13px}.s132shtip b{color:#e9b23c}
.s132shwish{font-size:13px;padding:6px 10px;border:1px solid #6cc3e6;border-radius:8px}.s132shbar{display:block;height:8px;border-radius:4px;background:rgba(255,255,255,.15);overflow:hidden;margin:4px 0}.s132shbar i{display:block;height:100%;background:#6cc3e6}
.s132shbig{display:flex;gap:14px;align-items:flex-start}.s132shbigic{font-size:64px;line-height:1;flex:none}.s132shname{font-size:18px}
.s132shline{font-size:17px;font-weight:700}.s132shitem{font-size:14px;opacity:.9}
.s132shopts{display:flex;flex-direction:column;gap:6px}
.s132shopt{display:flex;gap:8px;align-items:center;text-align:left;padding:8px 12px;border-radius:8px;border:2px solid #8a6a3c;background:#3a2a1c;color:#f3e6cc;font-size:16px;cursor:pointer}
.s132shopt.ok{border-color:#4ade80}.s132shopt.no{border-color:#f87171}.s132shopt .k{font-weight:700;opacity:.8}
.s132shres{margin-top:4px}.s132shgot{font-weight:700;color:#e9b23c}
.s132shsw{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:middle;border:1px solid rgba(255,255,255,.5)}
.s132shcard:focus-visible,.s132shopt:focus-visible,.s132shtab:focus-visible,.s132sh .btn:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.s132shhint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px}.s132shhint span{display:inline-flex;gap:4px;align-items:center}
body:not([data-input=pad]) .s132shpad{display:none!important}body[data-input=pad] .s132shkb{display:none!important}
.s132sh .hz-b{margin-left:4px}
@media (prefers-reduced-motion:no-preference){.s132shpulse{animation:s132shp 1.1s ease-in-out infinite alternate}}
@keyframes s132shp{from{box-shadow:0 0 0 0 rgba(255,201,60,.2)}to{box-shadow:0 0 0 5px rgba(255,201,60,.65)}}
.s132shpulse{outline:2px solid #FFC93C}
body[data-s132paint=tricolor] .p129chip,body[data-s132paint=tricolor] .p129card.on{border-color:#FCD116!important;color:#FCD116}
body[data-s132paint=neon] .p129chip,body[data-s132paint=neon] .p129card.on{border-color:#2EE6D6!important;color:#2EE6D6}
body[data-s132paint=cumbia] .p129chip,body[data-s132paint=cumbia] .p129card.on{border-color:#FF4F6E!important;color:#FF4F6E}
body[data-s132paint=oro] .p129chip,body[data-s132paint=oro] .p129card.on{border-color:#E9B23C!important;color:#E9B23C}body[data-s132paint=oro] .p129card.on canvas{filter:drop-shadow(0 0 2px #E9B23C)}
body[data-s132paint=tricolor] .p129card.on canvas{filter:drop-shadow(0 0 2px #FCD116)}body[data-s132paint=neon] .p129card.on canvas{filter:drop-shadow(0 0 2px #2EE6D6)}body[data-s132paint=cumbia] .p129card.on canvas{filter:drop-shadow(0 0 2px #FF4F6E)}
body[data-s132pan] .p129card{position:relative}body[data-s132pan] .p129card::after{content:"🧣";position:absolute;top:4px;right:6px;font-size:16px}
</style>`)}

try{s132shCss()}catch(_){}
try{s132shInstall()}catch(e){console.warn("s132sh install",e)}
try{setTimeout(()=>{try{s132shDaily()}catch(_){}},1500)}catch(_){}
window.HZshop132={open:s132shOpenPicker,stall:s132shOpenStall,rincon:()=>s132shOpenStall("rincon"),state:()=>s132shS(),oferta:()=>s132shOfd(),sell:()=>{S132SH.stall="chepe";s132shOpen(s132shSellView)},items:()=>S132SH_ITEMS.map(it=>({id:it.id,st:it.st,es:it.es,en:it.en,pr:it.pr}))};
window.HZshop132_test={S132SH,s132shExt,S132SH_ITEMS,S132SH_BY,S132SH_V,S132SH_FAM,S132SH_PAINT,S132SH_CHANCE,s132shS,s132shSeed,s132shPool,s132shPickOf,s132shOfd,s132shPrice,s132shIsDeal,s132shInStock,
  s132shCheck,s132shWhy,s132shHave,s132shOwned,s132shGrant,s132shPay,s132shFrames,s132shFrame,s132shStartEx,s132shPick,s132shCancel,s132shExDone,s132shWish,s132shNum,s132shTalk,s132shTalkLines,
  s132shUse,s132shGive,s132shAct,s132shBack,s132shKey,s132shPad,s132shPicker,s132shStallView,s132shLookView,s132shExView,s132shRinconView,s132shGiftView,s132shPicoStart,s132shLegacy,s132shLegacyFix,
  s132shDaily,s132shBajoSkip,s132shFare,s132shEarn,s132shTermo,s132shTalkTick,s132shFishPar,s132shLamp,s132shPulse,s132shInstall,s132shDay,s132shLv,
  s132shGot,s132shCat,s132shMarkSeen,s132shTip,s132shTipH,s132shBossNext,s132shSellable,s132shFishPr,s132shSellList,s132shSellPay,s132shStartSell,s132shSellFrames,s132shSellView,
  s132shSpiceStart,s132shSceneKey,s132shSpiceX,s132shRod,s132shGear,s132shExIt,S132SH_NEW,S132SH_STALLS,S132SH_CNT,
  consts:{S132SH_TINTO,S132SH_DEAL,S132SH_FARE,S132SH_WIN2,S132SH_CAVA,S132SH_ROD}};
})();
