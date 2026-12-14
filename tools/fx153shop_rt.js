/* fx153shop runtime (s153): a family Mandado a day, los regalos grandes, more talk at the stalls, la ñapa and Seño Nelly's cuaderno.
   Loaded by tools/fx153shop.js before </body>, after fx134gear, so Don Ruperto is in and these extension handlers chain after his.
   1. 📝 Mandado de la familia: part of the game's existing Mandados (the Y screen; ui96 says «Mandados son encargos de la familia»).
      One family member a day (hashed from today(), no rolls) asks you for one thing from a stall, in Spanish (Emily, Tía Tachi, Tari,
      Señorita Rina, Fredo, Baye; 3 requests each, all always-in-stock gifts or food). Rina lives in Florida and Baye in Lebanon, so they
      ask by message and you send it («se lo mando»); Tachi, Emily, Tari and Fredo are in Cartagena and you hand it over. You accept with a
      Spanish reply (usted with Rina / Baye / Tachi, tú with Emily / Tari / Fredo), buy it (the vendor asks «¿es un encargo?»), then
      deliver it from Mandados, Tu rincón or the stall picker: they ask «¿lo que te pedí?» and you name the right thing (the delivery
      buttons never name it). Reward: the price back (only if you bought it for them), $5 «las vueltas», and +3 Confianza that uses that
      person's one-gift-a-day slot (no slot left today: the money still comes, no extra trust). An accepted Mandado never expires; an
      offer you never opened is replaced the next day. No timer, no penalty: a miss shows the right line and the Mandado goes on.
      The Mandados screen shows it in a «📝 Mandado de la familia» box under its own title (renderOrders is wrapped, not replaced).
   2. Los regalos grandes: six one-time family gifts ($500-$1,000, open at Cliente fijo 2), handed over (or sent, for Rina and Baye) from
      Tu rincón with one Spanish reply (usted / tú): +6 Confianza, using that day's gift slot.
   3. Más charla: the existing «Son …» price frames (n_price, c_price, y_price, d_price) now make you echo the number the vendor said
      (you read it; a clip plays only where one exists), against two look-alike numbers; the English sub-line no longer shows the digits.
      Two frames per stall open at Cliente fijo 2 and 3. All through s132shExt("frames").
   4. La ñapa: every 5th purchase at a stall the vendor adds one small thing (panela, mojarra on days Chepe has it, a keychain, mango
      biche). Fixed, not chance. A Mandado item you already carried pays only «las vueltas», never its price.
   5. 📔 Cuaderno de Seño Nelly ($40, one time; not the game's 📓 Libreta): every exchange you answer at the stalls and on Mandados is
      logged (from install, even before you buy it): a page per vendor, ✅ / 👂 per line, a 🌟 and a vendor line when a page is all ✅.
   Hooks (chained, never replaced): s132shExt frames / cardExtra / rinconExtra / pickerExtra / stallExtra / paid, renderOrders,
   HZbus "p122" (listen only), HZconfianza129.gain / state, HZbr90.ans, HZshop132_test (adds the cuaderno and big-gift items).
   Rules: no chance, no rolls, no timers, no typing, tiles, mic or device TTS (recorded clips only when HZvm88 has the exact line),
   Spanish-only replies, 12 px minimum. Names start with s153 / S153. State: st.s153. API: window.HZshop153. Test hook: HZshop153_test. */
(function(){
"use strict";
if(window.HZshop153)return;
const S153={v:null,back:null,ex:null,inst:false,logged:{}};
const S153_VUELTAS=5,S153_CONF=3,S153_NAPAN=5;
const s153Log=(k,e)=>{if(S153.logged[k])return;S153.logged[k]=1;try{console.warn("fx153shop: "+k,e||"")}catch(_){}};

/* ---------- helpers ---------- */
const s153Esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const s153Gl=en=>`<span class="hz-gl" data-l96="1">${s153Esc(en)}</span>`;
const s153Day=()=>{try{if(typeof today==="function"){const d=today();if(d)return String(d)}}catch(_){}const n=new Date();return n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0")};
const s153Hash=str=>{let h=2166136261>>>0;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h>>>0};
const s153Save=()=>{try{save()}catch(_){}};
const s153Toast=t=>{try{toast(t)}catch(_){}};
const s153Hud=()=>{try{updHud()}catch(_){}};
const s153View=()=>{try{if(typeof view!=="undefined"&&view)return view}catch(_){}try{return document.getElementById("view")}catch(_){return null}};
const s153Open=fn=>{try{openScreen(fn)}catch(_){try{fn()}catch(e){s153Log("open",e)}}};
const s153OnScr=()=>{try{const v=s153View();return !!(v&&!v.hidden&&v.querySelector&&v.querySelector("#s153Root"))}catch(_){return false}};
const s153Cash=()=>{try{return Math.max(0,Math.floor(+st.cash||0))}catch(_){return 0}};
const s153T=()=>{const T=window.HZshop132_test;return T&&T.S132SH_BY&&typeof T.s132shS==="function"?T:null};
const s153Sh=()=>{const T=s153T();try{return T?T.s132shS():null}catch(_){return null}};
const s153Num=n=>{const T=s153T();try{return T.s132shNum(n)}catch(_){return String(n)}};
const s153Cap1=t=>{t=String(t||"");return t.charAt(0).toUpperCase()+t.slice(1)};
const s153Vm=()=>{try{if(window.HZvm88)return window.HZvm88}catch(_){}try{if(typeof VMAP!=="undefined"&&VMAP)return VMAP}catch(_){}return {}};
const s153Has=t=>!!(t&&s153Vm()[String(t).trim()]);
const s153Play=t=>{if(!s153Has(t)||!window.HZplaySeq)return false;try{return window.HZplaySeq([String(t).trim()])!==false}catch(_){return false}};
const S153_CH={A:["A","a","✕"],B:["B","b","○"],DP:["✚","","✚"]};
const s153Chip=k=>{const g=S153_CH[k]||[k,"",k];return `<span class="hz-b ${g[1]} s153pad" aria-hidden="true">${window.HZPS?g[2]:g[0]}</span>`};
const s153Hint=parts=>`<div class="s153hint s153pad" aria-hidden="true">${parts.map(([k,es])=>`<span>${s153Chip(k)} ${s153Esc(es)}</span>`).join("")}</div>`;
const s153Vendor=k=>{const T=s153T(),V=T&&T.S132SH_V[k];return V?V.who:k};

/* ---------- 1. family Mandados: data ---------- */
const S153_W=["emily","tachi","tari","rina","fredo","baye"];   /* one person a day; only one person is ever on screen */
const S153_UD={rina:1,baye:1,tachi:1};                          /* the player says usted to these three, tú to the rest */
/* Rina lives in Florida and Baye in Lebanon: they write to you and you send it (fx129f: «vive en Florida», «vive en el Líbano») */
const S153_FAR={rina:["📱 La señorita Rina te escribe desde Florida.","Miss Rina messages you from Florida."],
 baye:["📱 Baye te escribe desde el Líbano.","Baye messages you from Lebanon."]};
/* in narration («… te pide un mandado») */
const S153_DE={rina:"la señorita Rina",baye:"Baye",tachi:"tía Tachi",emily:"Emily",tari:"Tari",fredo:"Fredo"};
/* the name inside a wrong-register reply: elders keep their proper name (only the verb is wrong), peers get a stiff title */
const S153_NM={rina:"señorita Rina",baye:"Baye",tachi:"tía Tachi",emily:"señorita Emily",tari:"don Tari",fredo:"don Fredo"};
/* how they call you when they ask «¿… lo que te pedí?» */
const S153_VOC={rina:"mijo",baye:"mijo",tachi:"mijo",emily:"mi amor",tari:"cuñao",fredo:"cuñao"};
/* [item id, the thing with its article, its English, the request (they say tú to you), English] · gifts or food, always in stock,
   never locked. Rina's and Baye's can travel by post (no fresh food). */
const S153_REQ={
 rina:[["rosario","el rosario","the rosary","Mijo, ¿me haces un favor? Cómprame un rosario de la Candelaria donde Seño Nelly y me lo mandas a Florida.","Son, would you do me a favour? Buy me a Candelaria rosary at Seño Nelly's and send it to me in Florida."],
  ["estampita","la estampita","the prayer card","Mijo, ¿me mandas una estampita de San Charbel? Seño Nelly las vende. La mía ya está viejita.","Son, will you send me a St. Charbel card? Seño Nelly sells them. Mine is getting old."],
  ["alegria","las alegrías","the alegrías","Ay, mijo, extraño los dulces de Cartagena. ¿Me mandas unas alegrías de donde Seño Dionisia?","Oh, son, I miss Cartagena's sweets. Will you send me some alegrías from Seño Dionisia's?"]],
 baye:[["cafe","el café","the coffee","Mijo, se me acabó el café de Colombia. ¿Me mandas una libra de donde Seño Nelly?","Son, I ran out of Colombian coffee. Will you send me a pound from Seño Nelly's?"],
  ["estampita","la estampita","the prayer card","¿Me haces un mandado, mijo? Cómprame una estampita de San Charbel donde Seño Nelly y me la mandas.","Will you run an errand for me, son? Buy me a St. Charbel card at Seño Nelly's and send it to me."],
  ["avioncito","el llavero","the keychain","Mijo, mándame un llavero de avioncito de donde Yeison, pa' acordarme de Cartagena.","Son, send me a little plane keychain from Yeison's, so I remember Cartagena."]],
 tachi:[["panela","el agua de panela","the panela water","Mijo, tráeme un agua de panela con limón de donde Seño Nelly. ¡Qué calor!","Honey, bring me a lime panela water from Seño Nelly's. So hot!"],
  ["alegria","las alegrías","the alegrías","A mí me encantan las alegrías, mijo. ¿Me traes unas de donde Seño Dionisia?","I love alegrías, honey. Will you bring me some from Seño Dionisia's?"],
  ["rosario","el rosario","the rosary","Mijo, ¿me traes un rosario de la Candelaria? Seño Nelly los vende.","Honey, will you bring me a Candelaria rosary? Seño Nelly sells them."]],
 emily:[["manilla","la manilla","the bracelet","Mi amor, ¿me compras una manilla de chaquiras donde Yeison? Las de la Torre del Reloj son las más lindas.","Love, will you buy me a beaded bracelet at Yeison's? The Clock Tower ones are the prettiest."],
  ["alegria","las alegrías","the alegrías","Amor, me provocan unas alegrías. ¿Me traes unas de donde Seño Dionisia?","Babe, I'm craving alegrías. Will you bring me some from Seño Dionisia's?"],
  ["mangobiche","el mango biche","the green mango","Mi amor, tráeme un mango biche con sal y limón de donde Seño Dionisia, porfa.","Love, bring me a green mango with salt and lime from Seño Dionisia's, please."]],
 tari:[["avioncito","el llavero","the keychain","Cuñao, ¿me consigues un llavero de avioncito donde Yeison? Pa' las llaves del carro.","Bro-in-law, can you get me a little plane keychain at Yeison's? For my car keys."],
  ["balon","el balón","the ball","Cuñao, se nos pinchó el balón. ¿Me traes uno de donde Yeison?","Bro-in-law, our ball got a puncture. Will you bring me one from Yeison's?"],
  ["quibbe","el quibbe","the kibbeh","Cuñao, ¿me traes un quibbe de donde Seño Nelly? Me muero de hambre.","Bro-in-law, will you bring me a kibbeh from Seño Nelly's? I'm starving."]],
 fredo:[["balon","el balón","the ball","Cuñao, ¿me compras un balón de microfútbol donde Yeison? Esta tarde hay partido en la cancha.","Bro-in-law, will you buy me a futsal ball at Yeison's? There's a game at the court this afternoon."],
  ["quibbe","el quibbe","the kibbeh","Cuñao, tráeme un quibbe de donde Seño Nelly, ¿sí? Después te lo pago.","Bro-in-law, bring me a kibbeh from Seño Nelly's, okay? I'll pay you back after."],
  ["vasofruta","el vaso de frutas","the fruit cup","Cuñao, ¡qué calor! Tráeme un vaso de frutas de donde Seño Dionisia.","Bro-in-law, so hot! Bring me a fruit cup from Seño Dionisia's."]]};
const S153_THX={rina:["Gracias, mijo. Dios te lo pague.","Thank you, son. God bless you for it."],
 baye:["Gracias, mijo. Me avisas cuando lo mandes.","Thanks, son. Let me know when you send it."],
 tachi:["¡Ay, mijo, gracias! Aquí te espero.","Oh, honey, thanks! I'll wait for you here."],
 emily:["¡Gracias, mi amor! Eres un sol.","Thanks, love! You're a sweetheart."],
 tari:["¡Bacano, cuñao! Gracias.","Cool, bro-in-law! Thanks."],
 fredo:["¡Uy, gracias, cuñao!","Whoa, thanks, bro-in-law!"]};
const S153_PAY={rina:["Gracias, mijo. Ahí te mandé la plata. Quédate con las vueltas.","Thank you, son. I sent you the money. Keep the change."],
 baye:["Gracias, mijo. Ya te mandé la plata, y las vueltas son tuyas.","Thanks, son. I've sent you the money, and the change is yours."],
 tachi:["¡Qué juicioso, mijo! Toma la plata y quédate con las vueltas.","How responsible, honey! Take the money and keep the change."],
 emily:["¡Gracias, mi amor! Toma, y quédate con las vueltas.","Thanks, love! Here, and keep the change."],
 tari:["¡Bacano, cuñao! Toma la plata, y las vueltas pa' ti.","Cool, bro-in-law! Here's the money, and the change is yours."],
 fredo:["¡Uy, qué nota, cuñao! Ahí está la plata. Quédate con las vueltas.","Whoa, awesome, bro-in-law! There's the money. Keep the change."]};
/* the vendor's question when you buy the Mandado item: [frame id, line, English, a silly wrong reply] */
const S153_EF={nelly:["e_nelly","¿Y eso es pa' usted o es un encargo, mijo?","Is that for you, or an errand for someone, son?","Es pa' botarlo, seño."],
 yeison:["e_yeison","¿Eso es pa' ti o es un encargo, mi llave?","Is that for you, or an errand, buddy?","Es pa' botarlo, mi llave."],
 dionisia:["e_dionisia","¿Y eso pa' quién es, mi amor? ¿Es un encargo?","And who's that for, love? An errand?","Es pa' botarlo, seño."]};

/* ---------- 2. más charla: data ---------- */
/* the existing price frame of each stall, upgraded: [its frame id, the echo you answer with] · {W} is the price in words */
const S153_NUM={nelly:["n_price","¿{W}? Listo, seño Nelly, aquí tiene."],
 chepe:["c_price","¿{W}? Sí, me sirve. Aquí tiene."],
 yeison:["y_price","¿{W}? Listo, toma."],
 dionisia:["d_price","¿{W}? Gracias, seño. Aquí tiene."]};
const S153_NUMEN="The price, in Spanish. Say it back to check it.";
/* frames that open with Cliente fijo: [level, id, vendor line, English, right reply, wrong replies] */
const S153_LV={
 nelly:[[2,"n_fiao","¿Me paga ahora o se lo apunto en el cuaderno?","Paying now, or shall I write it in my notebook?","Ahora mismo, seño Nelly. Aquí tiene.",["Apúntamelo, Nelly, que mañana te pago.","Sí, el cuaderno está muy bonito."]],
  [3,"n_familia","¿Y cómo está la señorita Rina? Salúdemela, ¿oyó?","And how's Miss Rina? Say hi to her for me, okay?","Bien, gracias. Yo se la saludo.",["Sí, seño, yo me saludo.","Bien, ¿y tú qué más, Nelly?"]]],
 chepe:[[2,"c_tachi","¿Y Tachi qué? ¿Sigue pescando en el espigón?","And Tachi? Still fishing at the jetty?","Sí, don Chepe. Ella le manda saludos.",["Sí, pelao, ella te manda saludos.","Sí, Don Chepe. Ella es un pescado."]],
  [3,"c_madrugar","Mañana el pargo llega a las cinco. ¿Usted madruga?","Tomorrow the snapper comes in at five. Do you get up early?","Si usted me espera, yo madrugo.",["Sí, yo madrugo a las cinco de la tarde."]]],
 yeison:[[2,"y_pico","¿Viste mi bafle nuevo? Ya casi completo el picó.","Did you see my new speaker? My picó is almost complete.","¡Qué nota, mi llave! Te quedó bacano.",["Sí, señor. Su bafle está muy bonito."]],
  [3,"y_fiesta","El sábado hay verbena en el barrio. ¿Vas a ir?","There's a street party in the barrio on Saturday. You coming?","¡De una! ¿A qué hora?",["Sí, ¿y usted me recoge, señor?","No, el sábado es martes."]]],
 dionisia:[[2,"d_dulce","¿Usted es de dulce o de salado, mijo?","Are you a sweet or a salty person, dear?","De dulce, seño. Me encantan las cocadas.",["De salado, seño. Me encantan las cocadas."]],
  [3,"d_novia","Mi amor, ¿y usted ya tiene novia aquí en Cartagena?","Love, do you have a girlfriend here in Cartagena?","Sí, seño. Se llama Emily.",["Sí, seño. Se llama Cartagena.","Sí, mi amor. Se llama Emily."]]]};

/* ---------- 3. la ñapa: [bag item, vendor line, English] ---------- */
const S153_NAPA={nelly:["panela","¡Y tenga su ñapa, mijo: un agua de panela pa'l calor!","And here's your ñapa (a free extra), son: a panela water for the heat!"],
 chepe:["mojarra","¡Eche, pelao, ahí le va su ñapa: una mojarrita frita!","Hey kid, here's your ñapa (a free extra): a little fried mojarra!"],   /* only on days he has it */
 yeison:["avioncito","¡Y de ñapa, mi llave, un llavero de avioncito!","And as a ñapa (a free extra), buddy, a little plane keychain!"],
 dionisia:["mangobiche","Y su ñapa, mi amor: un mango biche bien saladito.","And your ñapa (a free extra), love: a green mango, nice and salty."]};

/* ---------- los regalos grandes: one-time items, handed over (or sent) from Tu rincón ---------- */
/* [person, item] · cl:2 = open at Cliente fijo 2 at that stall · k:"big153" lands in st.s132shop.own (fx132shop's default branch) */
const S153_BIG=[
 ["rina",{id:"big_virgen",st:"nelly",ic:"🖼️",es:"Cuadro de la Virgen de la Candelaria",en:"Our Lady of Candelaria picture",pr:900,ask:"el cuadro de la Virgen",
   d:["Un regalo grande pa' la señorita Rina. Se lo mandas a Florida desde Tu rincón.","A big gift for Miss Rina. You send it to her in Florida from Your corner."]}],
 ["baye",{id:"big_radio",st:"nelly",ic:"📻",es:"Radio de pilas",en:"Battery radio",pr:700,ask:"un radio de pilas",
   d:["Un regalo grande pa' Baye. Se lo mandas al Líbano desde Tu rincón.","A big gift for Baye. You send it to him in Lebanon from Your corner."]}],
 ["tachi",{id:"big_atarraya",st:"chepe",ic:"🕸️",es:"Atarraya nueva",en:"New cast net",pr:800,
   d:["Un regalo grande pa' tía Tachi. Se lo das en Tu rincón.","A big gift for Aunt Tachi. You give it to her from Your corner."]}],
 ["emily",{id:"big_mochila",st:"yeison",ic:"👜",es:"Mochila wayuu",en:"Wayuu bag",pr:1000,fit:"la",
   d:["Un regalo grande pa' Emily. Se lo das en Tu rincón.","A big gift for Emily. You give it to her from Your corner."]}],
 ["tari",{id:"big_reloj",st:"yeison",ic:"⌚",es:"Reloj de aviador",en:"Pilot's watch",pr:600,fit:"lo",
   d:["Un regalo grande pa' Tari. Se lo das en Tu rincón.","A big gift for Tari. You give it to him from Your corner."]}],
 ["fredo",{id:"big_guayos",st:"yeison",ic:"👟",es:"Guayos de microfútbol",en:"Futsal boots",pr:500,fit:"los",
   d:["Un regalo grande pa' Fredo. Se lo das en Tu rincón.","A big gift for Fredo. You give them to him from Your corner."]}]];
const S153_BIGCONF=6;
/* their question: [line, English] · Rina and Baye answer the package you sent */
const S153_BIGQ={rina:["¡Mijo, me llegó un paquete de Cartagena! ¿Y esto?","Son, a package from Cartagena just arrived! What's this?"],
 baye:["Mijo, me llegó un paquete de Cartagena. ¿Lo mandaste tú?","Son, a package from Cartagena arrived. Is it from you?"],tachi:["¿Y ese paquete, mijo?","And that package, honey?"],
 emily:["¿Y ese paquete, mi amor?","And that package, love?"],tari:["¿Y ese paquete, cuñao?","And that package, bro-in-law?"],fredo:["¿Y ese paquete, cuñao?","And that package, bro-in-law?"]};
/* who you name in the reply: usted forms for elders */
const S153_BIGTO={rina:"la señorita Rina",baye:"Baye",tachi:"tía Tachi",emily:"Emily",tari:"Tari",fredo:"Fredo"};
const S153_BIGTHX={rina:["¡Ay, mijo! La Virgen de la Candelaria aquí en mi casa de Florida. Dios te lo pague, de verdad.","Oh, son! Our Lady of Candelaria here in my house in Florida. God bless you for it, truly."],
 baye:["¡Un radio, mijo! Ahora oigo las noticias en el patio, como en Cartagena.","A radio, son! Now I can listen to the news in the yard, like in Cartagena."],
 tachi:["¡Una atarraya nueva! Ay, mijo, con esto saco más pescado que Chepe.","A new cast net! Oh, honey, with this I'll catch more fish than Chepe."],
 emily:["¡Mi amor, una mochila wayuu! Está lindísima. La estreno mañana mismo.","Love, a Wayuu bag! It's gorgeous. I'm using it tomorrow."],
 tari:["¡Uy, cuñao, un reloj de aviador! Bacanísimo.","Whoa, bro-in-law, a pilot's watch! So cool."],
 fredo:["¡Qué nota, cuñao! Con estos guayos meto tres goles el sábado.","Awesome, bro-in-law! With these boots I'll score three goals on Saturday."]};

/* ---------- el cuaderno: pages and the lines each page holds ---------- */
const S153_LIB=[["nelly",["n_ask","n_price","n_bag","n_napa","n_fiao","n_familia","e_nelly"]],
 ["chepe",["c_fresh","c_fresh2","c_haggle","c_change","c_price","c_tachi","c_madrugar","s_offer","s_fresh"]],
 ["yeison",["y_greet","y_fit","y_fit2","y_price","y_pico","y_fiesta","e_yeison"]],
 ["dionisia",["d_ask","d_palenque","d_napa","d_price","d_dulce","d_novia","e_dionisia"]],
 ["familia",["gift","e_acepta_ud","e_acepta_tu","e_entrega_ud","e_entrega_tu","e_manda_ud","e_regalo_ud","e_regalo_tu"]],
 ["ruperto",["r_ask","r_invent","r_price","r_garantia"]]];
/* a full page: [who says it, name, line, English] */
const S153_STAMP={nelly:["nelly","Seño Nelly","¡Ay, mijo, ya habla como uno de aquí! Eso lo apunto en mi cuaderno.","Oh, son, you talk like a local now! I'm writing that in my notebook."],
 chepe:["chepe","Don Chepe","¡Eche, pelao! Ya usted habla como la gente de Bazurto.","Hey, kid! You talk like the Bazurto folks now."],
 yeison:["yeison","Yeison","¡Mi llave, ya hablas más costeño que yo!","Buddy, you sound more costeño than me now!"],
 dionisia:["dionisia","Seño Dionisia","Mi amor, usted ya habla bonito, bonito. ¡Que Dios me lo bendiga!","Love, you speak so, so nicely now. God bless you!"],
 familia:["emily","Emily","Mi amor, mi familia ya te entiende todo. ¡Estoy orgullosa!","Love, my family understands everything you say now. I'm proud of you!"],
 ruperto:["ruperto","Don Ruperto","Joven, eso que usted habla funciona mejor que mis inventos.","Young man, the way you talk works better than my inventions."]};
const S153_LIBIT={id:"cuaderno153",st:"nelly",ic:"📔",es:"Cuaderno de Seño Nelly",en:"Seño Nelly's notebook",
 d:["Apunta cada frase que contestas en los puestos y en los mandados. Lo abres en Tu rincón. Ya viene con lo que has contestado.","Logs every line you answer at the stalls and on Mandados. Open it in Your corner. It already holds what you've answered."],
 pr:40,stock:"always",one:true,k:"perm153",ask:"un cuaderno",fan:["Igualito al cuaderno donde ella apunta el fiado.","Just like the notebook where she writes down what people owe."],nu:1};

/* ---------- state: st.s153 ---------- */
function s153S(){if(typeof st==="undefined"||!st)return null;let s=st.s153;if(!s||typeof s!=="object")s=st.s153={};s.v=1;
  if(!s.m||typeof s.m!=="object")s.m={d:null,w:null,i:0,st:"none"};
  if(!s.lib||typeof s.lib!=="object")s.lib={};if(!s.stamp||typeof s.stamp!=="object")s.stamp={};if(!s.big||typeof s.big!=="object")s.big={};
  s.done=Math.max(0,s.done|0);s.napa=Math.max(0,s.napa|0);return s}
/* today's Mandado, from the date only */
function s153Today(d){const h=s153Hash("s153:"+d),w=S153_W[h%S153_W.length];return {w,i:(h>>>8)%S153_REQ[w].length}}
function s153M(){const s=s153S();if(!s)return null;const m=s.m,d=s153Day();
  if(m.st==="pedido"&&S153_REQ[m.w]&&S153_REQ[m.w][m.i])return m;   /* accepted: it waits for you, however long */
  if(m.d!==d){const p=s153Today(d);s.m={d,w:p.w,i:p.i,st:"oferta"};s153Save()}
  return s.m}
const s153Req=m=>m&&S153_REQ[m.w]?S153_REQ[m.w][m.i]||null:null;
const s153It=m=>{const r=s153Req(m),T=s153T();return r&&T?T.S132SH_BY[r[0]]||null:null};
const s153Bag=id=>{const s=s153Sh();return s&&s.bag?Math.max(0,s.bag[id]|0):0};
const s153Who=w=>{const T=s153T(),P=T&&T.S132SH_FAM[w];return P||{es:w,en:w,ic:"🙂",said:w}};
const s153Far=w=>!!S153_FAR[w];
/* the one-gift-a-day slot fx129f and the shop's 🎁 Regalar share: {p, used} */
function s153Slot(w){let p=null;try{const C=window.HZconfianza129&&typeof HZconfianza129.state==="function"?HZconfianza129.state():null;p=C&&C.p?C.p[w]||null:null}catch(_){}
  return {p,used:!!(p&&p.gift===s153Day())}}
/* Mandados show (on the Y screen) once ui96 has introduced them (stage 2; a save without ob96 counts as 3) and after a first purchase */
function s153Ready(){try{const ob=st.ob96,stg=ob&&ob.s!=null?ob.s|0:3,sh=s153Sh();if(stg<2||!sh||!sh.buy)return false;
  return Object.keys(sh.buy).some(k=>(sh.buy[k]|0)>0)}catch(_){return false}}

/* ---------- the family exchanges ---------- */
function s153Opts(fid,right,wrong){const n=(s153S()||{}).done|0;
  return [{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false}))).map(o=>[s153Hash(fid+":"+o.t+":"+n),o]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
function s153AskFr(m){const r=s153Req(m);if(!r)return null;const ud=!!S153_UD[m.w],far=s153Far(m.w),nm=S153_NM[m.w],fid=ud?"e_acepta_ud":"e_acepta_tu";
  const k=s153Clit(r[1]);   /* Dre s141 + advisor: «se las traigo» for «las alegrías» */
  const right=far?"¡Claro que sí! Yo se "+k+" mando.":ud?"¡Claro que sí! Ya se "+k+" traigo.":"¡De una! Ya te "+k+" traigo.";
  const wrong=far?["¡Claro! Yo te "+k+" mando, "+nm+".","No, cómprelo usted."]:ud?["¡Claro! Ya te "+k+" traigo, "+nm+".","No, hágalo usted."]:["¡Claro! Ya se "+k+" traigo, "+nm+".","No, hazlo tú."];
  return {fid,line:r[3],en:r[4],right,opts:s153Opts(fid,right,wrong)}}
/* «el rosario» → lo, «la estampita» → la, «las alegrías» → las */
const s153Clit=thing=>{const a=String(thing).split(" ")[0];return a==="la"?"la":a==="las"?"las":a==="los"?"los":"lo"};
const s153Pl=thing=>/^(las|los) /.test(thing);
/* delivery: «¿… lo que te pedí?» You name the thing (the delivery buttons never show it). Each wrong reply changes one thing:
   another of their requests (same register) or the right thing with the wrong register. */
function s153GiveFr(m){const r=s153Req(m);if(!r)return null;const L=S153_REQ[m.w],o=L[(m.i+1)%L.length],ud=!!S153_UD[m.w],far=s153Far(m.w),nm=S153_NM[m.w];
  if(far){const say=(x,tu)=>"Sí, ya tengo "+x[1]+". Ahorita "+(tu?"te ":"se ")+s153Clit(x[1])+" mando"+(tu?", "+nm:"")+".";
    const right=say(r,false);return {fid:"e_manda_ud",line:"Mijo, ¿ya tienes lo que te pedí?",en:"Son, do you have what I asked for yet?",right,opts:s153Opts("e_manda_ud",right,[say(o,false),say(r,true)])}}
  const fid=ud?"e_entrega_ud":"e_entrega_tu";
  const say=(x,vb,nmx)=>"Sí, aquí est"+(s153Pl(x[1])?"án ":"á ")+x[1]+" que me "+vb+(nmx?", "+nmx:"")+".";
  const v1=ud?"pidió":"pediste",v2=ud?"pediste":"pidió",right=say(r,v1);
  return {fid,line:"¿Me trajiste lo que te pedí, "+S153_VOC[m.w]+"?",en:"Did you bring me what I asked for?",right,opts:s153Opts(fid,right,[say(o,v1),say(r,v2,nm)])}}
const s153BigOf=id=>S153_BIG.find(b=>b[1].id===id)||null;
/* big gifts you own and haven't handed over yet */
function s153BigReady(){const sh=s153Sh(),s=s153S();if(!sh||!s||!Array.isArray(sh.own))return [];return S153_BIG.filter(([,it])=>sh.own.includes(it.id)&&!s.big[it.id]).map(b=>b[1].id)}
function s153BigFr(id){const b=s153BigOf(id);if(!b)return null;const w=b[0],ud=!!S153_UD[w],to=S153_BIGTO[w],fid=ud?"e_regalo_ud":"e_regalo_tu";
  const right=ud?"Es un regalo pa' usted, "+(w==="rina"?"señorita Rina":to)+".":"Es un regalo pa' ti, "+to+".";
  const wrong=ud?["Es un regalo pa' ti, "+(w==="rina"?"señorita Rina":to)+".","Es pa' mí, nada más."]:["Es un regalo pa' usted, señor"+(w==="emily"?"ita":"")+" "+to+".","Es pa' mí, nada más."];
  return {fid,line:S153_BIGQ[w][0],en:S153_BIGQ[w][1],right,opts:s153Opts(fid,right,wrong)}}
function s153CanGive(m){const r=s153Req(m);return !!(m&&r&&m.st==="pedido"&&s153Bag(r[0])>0)}
function s153Start(kind,back,id){if(kind==="big"){const b=s153BigOf(id);if(!b||!s153BigReady().includes(id)||!s153T()||s153Slot(b[0]).used)return false;const fr=s153BigFr(id);
    S153.ex={kind,fr,w:b[0],big:id,pick:null,res:null,t0:Date.now()};S153.back=typeof back==="function"?back:null;s153Open(s153ExView);
    setTimeout(()=>{if(S153.ex&&S153.ex.fr===fr&&S153.ex.pick==null)s153Play(fr.line)},250);return true}
  const m=s153M();if(!m||!s153T())return false;
  if(kind==="ask"&&m.st!=="oferta")return false;if(kind==="give"&&!s153CanGive(m))return false;
  const fr=kind==="ask"?s153AskFr(m):s153GiveFr(m);if(!fr)return false;
  S153.ex={kind,fr,w:m.w,pick:null,res:null,t0:Date.now()};S153.back=typeof back==="function"?back:null;
  s153Open(s153ExView);setTimeout(()=>{if(S153.ex&&S153.ex.fr===fr&&S153.ex.pick==null)s153Play(fr.line)},250);return true}
function s153Report(fr,ok,ms){try{if(window.HZbr90&&HZbr90.ans)HZbr90.ans("s153:"+fr.fid,2,ok,"recent",fr.opts.length)}catch(_){}
  try{if(window.HZbus&&HZbus.emit)HZbus.emit("p122",{mod:"tienda",pillar:"calle",ok,ms:ms==null?null:ms,chunk:fr.right,dialect:"costeno",said:false,kind:"recent"})}catch(_){}}
/* trust through the shared one-gift-a-day slot: nothing extra when it is already used today */
function s153Trust(w,n,why){const S=s153Slot(w);if(S.used)return 0;if(S.p)S.p.gift=s153Day();
  try{if(window.HZconfianza129&&HZconfianza129.gain)HZconfianza129.gain(w,n,why)}catch(_){}return n}
function s153Deliver(m){const r=s153Req(m),T=s153T(),sh=s153Sh(),s=s153S();if(!r||!T||!sh||!s||!s153CanGive(m))return null;
  const it=T.S132SH_BY[r[0]],pr=(m.paid?((it&&it.pr)|0):0)+S153_VUELTAS;   /* the price back only if you bought it for this Mandado */
  sh.bag[r[0]]=(sh.bag[r[0]]|0)-1;try{st.cash=s153Cash()+pr}catch(_){}
  const conf=s153Trust(m.w,S153_CONF,"s153:mandado");
  m.st="hecho";m.d=s153Day();s.done++;try{sfx.cash()}catch(_){}
  return {pay:S153_PAY[m.w],pr,conf}}
/* a pick: graded, logged, and the Mandado always moves on (a miss only shows the right line) */
function s153Answer(i){const E=S153.ex,s=s153S();if(!E||E.pick!=null||!E.fr.opts[i]||!s)return null;const ok=!!E.fr.opts[i].ok,m=s153M();
  E.pick=i;s153Report(E.fr,ok,E.t0?Date.now()-E.t0:null);s153Rec(E.fr,ok);
  if(E.kind==="ask"){if(m&&m.st==="oferta")m.st="pedido";E.res={thx:S153_THX[E.w]}}
  else if(E.kind==="big"){let conf=0;if(!s.big[E.big]){s.big[E.big]=1;conf=s153Trust(E.w,S153_BIGCONF,"s153:regalo")}
    E.res={thx:S153_BIGTHX[E.w],conf}}
  else E.res=s153Deliver(m);
  try{ok?sfx.ok(1):sfx.tap()}catch(_){}s153Save();s153Hud();
  setTimeout(()=>{const L=E.kind==="ask"?S153_THX[E.w]:E.kind==="big"?S153_BIGTHX[E.w]:S153_PAY[E.w];if(S153.ex===E&&L)s153Play(ok?L[0]:E.fr.right)},300);
  s153Rerender();return ok}

/* ---------- 2. más charla: frames ---------- */
/* two numbers a learner mixes up with n (doce / dos, sesenta / setenta, veinticinco / cincuenta y dos …), never n itself */
function s153Near(n){n=Math.max(1,Math.floor(+n||1));const c=[],add=x=>{x=Math.floor(x);if(x>0&&x<10000&&x!==n&&!c.includes(x))c.push(x)};
  const t=Math.floor(n/10)%10,u=n%10;
  if(n>=11&&n<=15)add(n-10);if(n>=16&&n<=19){add(n-10);add(n+10)}if(n>=2&&n<=5)add(n+10);if(n<10)add(n*10);
  if(n>=20&&n<100){if(t===6||t===4)add(n+10);if(t===7)add(n-10);if(u&&u!==t)add(u*10+t);add(t===2?n+10:n-10)}
  if(n>=100&&n<1000){add(n+100);add(n-100)}if(n>=1000){add(n+1000);add(n-1000)}
  add(n+1);add(n+2);return c.slice(0,2)}
function s153Frames(out,it,pr,deal,W){if(!it||!Array.isArray(out))return out;const T=s153T();if(!T)return out;W=W||s153Num(pr);
  const m=s153M(),ef=S153_EF[it.st];
  if(ef&&m&&m.st==="pedido"){const r=s153Req(m);if(r&&r[0]===it.id){const right="Es un encargo de "+s153Who(m.w).said+".";
    return [{fid:ef[0],line:ef[1],en:ef[2],right,opts:[{t:right,ok:true},{t:"Es un encargo de mi jefe.",ok:false},{t:ef[3],ok:false}]}]}}
  const add=(fid,line,en,right,wrong)=>out.push({fid,line,en,right,opts:[{t:right,ok:true}].concat(wrong.map(t=>({t,ok:false})))});
  const N=S153_NUM[it.st],pf=N&&out.find(f=>f&&f.fid===N[0]);   /* upgrade the stall's own price frame in place: echo the number */
  if(pf){const echo=n=>N[1].replace("{W}",s153Cap1(s153Num(n)));pf.en=S153_NUMEN;pf.right=echo(pr);
    pf.opts=[{t:pf.right,ok:true}].concat(s153Near(pr).map(n=>({t:echo(n),ok:false})))}
  const L=S153_LV[it.st];if(L){let lv=1;try{lv=T.s132shLv(it.st)|0}catch(_){}L.forEach(f=>{if(lv>=f[0])add(f[1],f[2],f[3],f[4],f[5])})}
  return out}

/* ---------- 3. la ñapa (after the purchase is paid) ---------- */
function s153Paid(d,id,g,it){try{const m=s153M(),r=s153Req(m);if(m&&r&&m.st==="pedido"&&r[0]===id)m.paid=1;   /* bought for the Mandado */
  const N=it&&S153_NAPA[it.st],sh=s153Sh(),s=s153S(),T=s153T();if(!N||!sh||!s||!g||!T)return;
  const n=sh.buy[it.st]|0;if(!n||n%S153_NAPAN)return;const f=T.S132SH_BY[N[0]],cap=(f&&f.cap)||9;if(!f||(sh.bag[N[0]]|0)>=cap)return;
  try{if(typeof T.s132shInStock==="function"&&!T.s132shInStock(f))return}catch(_){return}   /* never hand out what the stall doesn't have today */
  sh.bag[N[0]]=(sh.bag[N[0]]|0)+1;s.napa++;g.lines=(g.lines||[]).concat([[it.st,N[1],N[2]]])}catch(e){s153Log("napa",e)}}

/* ---------- 4. el cuaderno ---------- */
function s153Pages(){const T=s153T(),S=T&&Array.isArray(T.S132SH_STALLS)?T.S132SH_STALLS:[];return S153_LIB.filter(([p])=>p==="familia"||S.includes(p))}
function s153PageOf(fid){for(const [p,L] of S153_LIB)if(L.includes(fid))return p;return null}
function s153PageDone(p){const s=s153S(),P=S153_LIB.find(x=>x[0]===p);return !!(s&&P&&P[1].every(f=>s.lib[f]&&(s.lib[f].ok|0)>0))}
function s153LibCount(){const s=s153S()||{lib:{}};let have=0,all=0;s153Pages().forEach(([,L])=>{all+=L.length;have+=L.filter(f=>s.lib[f]).length});return {have,all}}
function s153Rec(fr,ok){const s=s153S();if(!s||!fr||!fr.fid)return;const e=s.lib[fr.fid]||(s.lib[fr.fid]={n:0,ok:0});
  e.l=String(fr.line||"").slice(0,160);e.e=String(fr.en||"").slice(0,160);e.r=String(fr.right||"").slice(0,120);e.n=(e.n|0)+1;if(ok)e.ok=(e.ok|0)+1;e.last=ok?1:0;
  const p=s153PageOf(fr.fid);if(p&&!s.stamp[p]&&s153PageDone(p)){s.stamp[p]=1;const L=S153_STAMP[p];if(L)s153Toast("📔 ¡Página completa! "+L[1]+": «"+L[2]+"» · Page complete: "+L[3])}
  s153Save()}
/* the stalls report every answer on HZbus "p122" while their exchange is still open: log that frame */
function s153OnBus(p){try{if(!p||p.mod!=="tienda")return;const T=s153T(),E=T&&T.S132SH?T.S132SH.ex:null;if(!E||!E.fr||E.fr.right!==p.chunk)return;s153Rec(E.fr,!!p.ok)}catch(e){s153Log("bus",e)}}
function s153LibOwned(){const sh=s153Sh();return !!(sh&&Array.isArray(sh.own)&&sh.own.includes("cuaderno153"))}
function s153PageName(p){if(p==="familia")return ["La familia","The family","👪"];const T=s153T(),V=T&&T.S132SH_V[p];return V?[V.who,V.en,V.ic]:[p,p,"📔"]}

/* ---------- the Mandado note: one renderer for the picker, Tu rincón and the Mandados screen ---------- */
/* from: "picker" | "rincon" | "mand". While you still have to buy it, the note says what and where; once you have it, the delivery
   button only says who (the delivery exchange asks you what it was). */
function s153NoteH(m,from){const it=s153It(m);if(!m||!it)return "";const P=s153Who(m.w),D=S153_DE[m.w],far=s153Far(m.w);
  if(m.st==="oferta")return `<button class="btn wide s153note" type="button" data-s153a="ask" data-s153v="${from}">📝 ${P.ic} ${s153Esc(s153Cap1(D))} te pide un mandado${s153Gl(P.en+(far?" messages you: an errand":" asks you for an errand"))}</button>`;
  if(m.st==="pedido"){if(s153CanGive(m)){const used=s153Slot(m.w).used;
      return `<button class="btn wide s153note" type="button" data-s153a="give" data-s153v="${from}">📝 Mandado de ${s153Esc(D)}: ya lo tienes. ${far?"Mándaselo":"Dáselo"}${s153Gl((far?"You have it: send it to ":"You have it: hand it to ")+P.en+(used?" · you already gave a gift today, so no extra trust today":""))}</button>`}
    const go=from==="rincon"?"":` data-s153a="stall" data-s153v="${s153Esc(it.st)}"`,tag=from==="rincon"?"div":"button";
    return `<${tag} class="${tag==="button"?"btn wide ":"small "}s153note"${tag==="button"?' type="button"':""}${go}>📝 Mandado de ${s153Esc(D)}: ${it.ic} ${s153Esc(it.es)} · donde ${s153Esc(s153Vendor(it.st))}${s153Gl((far?"Errand for "+P.en+": buy the "+it.en+" at "+s153Vendor(it.st)+"'s and send it":"Errand for "+P.en+": buy the "+it.en+" at "+s153Vendor(it.st)+"'s"))}</${tag}>`}
  return `<div class="small s153note">📝 Mandado de hoy listo. Mañana alguien de la familia te pide otro.${s153Gl("Today's family errand is done. Tomorrow someone else asks.")}</div>`}

/* ---------- extension handlers inside fx132shop's screens ---------- */
function s153PickerX(h){return h+s153NoteH(s153M(),"picker")}
function s153StallX(h,k){const m=s153M(),it=s153It(m);if(!m||!it||m.st!=="pedido"||s153CanGive(m))return h;const D=S153_DE[m.w];
  if(it.st===k)return h+`<div class="small s153note">📝 Aquí está el mandado de ${s153Esc(D)}: ${it.ic} ${s153Esc(it.es)}.${s153Gl("The errand item is here: "+it.en+".")}</div>`;
  return h+`<div class="small s153note">📝 El mandado de ${s153Esc(D)} no es aquí: es donde ${s153Esc(s153Vendor(it.st))}.${s153Gl("The errand isn't here: it's at "+s153Vendor(it.st)+"'s.")}</div>`}
function s153CardX(h,it){const m=s153M(),r=s153Req(m);if(!it||!m||!r||m.st!=="pedido"||r[0]!==it.id)return h;
  return h+`<span class="s153tag">📝 Mandado de ${s153Esc(S153_DE[m.w])}${s153Gl("Errand for "+s153Who(m.w).en)}</span>`}
function s153RinconX(h){const m=s153M();let x=s153NoteH(m,"rincon");
  /* Rina and Baye never side by side: while one of them shows here, the other's big gift waits */
  const shown={};if(m&&m.st!=="hecho"&&x)shown[m.w]=1;
  s153BigReady().forEach(id=>{const b=s153BigOf(id),w=b[0],P=s153Who(w),far=s153Far(w);if((w==="baye"&&shown.rina)||(w==="rina"&&shown.baye))return;shown[w]=1;
    const used=s153Slot(w).used,vb=far?"📦 Mandárselo a ":"🎁 Dárselo a ";
    x+=`<button class="btn wide s153note" type="button" data-s153a="big" data-s153v="${s153Esc(id)}" ${used?"disabled":""}>${vb}${s153Esc(S153_DE[w])}: ${b[1].ic} ${s153Esc(b[1].es)}${used?" · mañana":""}${s153Gl(used?"You already gave "+P.en+" a gift today: again tomorrow":(far?"Send ":"Give ")+P.en+" the "+b[1].en)}</button>`});
  if(s153LibOwned()){const c=s153LibCount();x+=`<button class="btn wide" type="button" data-s153a="lib" data-s153v="1">📔 Mi cuaderno de frases (${c.have}/${c.all})${s153Gl("Seño Nelly's notebook: every line you've answered")}</button>`}
  return x?h+`<div class="win stack s153"><div class="lbl">📝 Mandados, regalos y cuaderno${s153Gl("Family errands, gifts and notebook")}</div>${x}</div>`:h}
/* the Mandados screen (Y): the family Mandado under the screen's own title, added after renderOrders draws (its buttons keep their handlers) */
function s153MandX(){try{const v=s153View();if(!v||!v.querySelector||v.querySelector("#s153Mand"))return;const m=s153M();
  if(!m||!(m.st==="pedido"||s153Ready()))return;const h=s153NoteH(m,"mand");if(!h)return;const s0=v.querySelector(".stack");if(!s0)return;
  const hd=s0.querySelector?s0.querySelector(":scope > .row"):null;
  (hd||s0).insertAdjacentHTML(hd?"afterend":"beforeend",`<div id="s153Mand" class="win stack s153"><div class="lbl">📝 Mandado de la familia${s153Gl("Family errand · they pay you back")}</div>${h}</div>`)}catch(e){s153Log("mand",e)}}

/* ---------- screens ---------- */
const s153Root=inner=>`<div class="stack s153 hz-nogl" id="s153Root">${inner}</div>`;
const s153Head=(t,en)=>`<div class="row s153top"><h1 class="pix" style="font-size:15px">${t}${en?s153Gl(en):""}</h1><span class="cashpill">$${s153Cash()}</span>`+
  `<button class="btn sm" type="button" data-s153a="back" data-pd130b="1" aria-label="Volver · back">◀ Volver ${s153Chip("B")}${s153Gl("Back")}</button></div>`;
/* fx126 re-focuses the first control of a new screen a few times; a second try at +700 ms puts the ring back where it belongs */
function s153Focus(sel){const v=s153View();const go=late=>{try{const e=v&&v.querySelector&&(v.querySelector(sel)||v.querySelector("#s153Root button:not([disabled])"));
    if(late){const a=document.activeElement;if(a&&a!==document.body&&a!==v&&!(a.getAttribute&&a.getAttribute("data-s153a")==="back"))return}
    if(e&&e.focus){e.focus({preventScroll:false});try{window.PD130pad&&PD130pad.setFocus&&PD130pad.setFocus(e)}catch(_){}}}catch(_){}};
  setTimeout(()=>go(false),40);setTimeout(()=>go(true),700)}
function s153Rerender(){try{if(!s153OnScr())return;const f={ex:s153ExView,lib:s153LibView}[S153.v];if(f)f()}catch(e){s153Log("render",e)}}
function s153ExView(){const v=s153View(),E=S153.ex;if(!v||!E)return s153Back();S153.v="ex";const P=s153Who(E.w),fr=E.fr,far=s153Far(E.w);
  let h=s153Head(`${E.kind==="big"?(far?"📦":"🎁"):"📝"} ${P.ic} ${s153Esc(P.es)}`,E.kind==="ask"?"An errand for "+P.en:E.kind==="big"?"A big gift for "+P.en:"Deliver the errand");
  h+=`<div class="win stack">`+(far?`<div class="small s153far">${s153Esc(S153_FAR[E.w][0])}${s153Gl(S153_FAR[E.w][1])}</div>`:"")+
    `<div class="s153line"><b>${s153Esc(P.es)}:</b> <span lang="es">«${s153Esc(fr.line)}»</span></div>${s153Gl(fr.en)}`+
    `<div class="small">¿Qué le contestas?${s153Gl("What do you answer?")}</div><div class="s153opts">`+
    fr.opts.map((o,i)=>{let c="";if(E.pick!=null){if(o.ok)c=" ok";else if(i===E.pick)c=" no"}
      return `<button class="btn wide s153opt${c}" type="button" data-s153a="pick" data-s153v="${i}" lang="es" ${E.pick!=null?"disabled":""}>${s153Esc(o.t)}</button>`}).join("")+`</div>`;
  if(E.pick==null)h+=s153Hint([["DP","elige"],["A","contesta"],["B","volver"]])+`</div>`;
  else{const ok=!!fr.opts[E.pick].ok,R=E.res||{},L=E.kind==="give"?R.pay:R.thx;
    h+=`<div class="why ${ok?"ok":"no"} s153res">`+(ok?`<b>✅ ¡Eso!</b>`:`<b>👂 Así se dice:</b> <span lang="es">«${s153Esc(fr.right)}»</span>${s153Gl(E.kind==="big"?"A gentle fix, no penalty: the gift still lands.":"A gentle fix, no penalty: the errand goes on.")}`)+`</div>`;
    if(L)h+=`<div><b>${s153Esc(P.es)}:</b> <span lang="es">«${s153Esc(L[0])}»</span>${s153Gl(L[1])}</div>`;
    const tr=n=>n?`💞 +${n} de confianza`:`💞 Hoy ya le diste un regalo: la confianza sube mañana`,trEn=n=>n?"+"+n+" trust":"One gift a day each: no extra trust today";
    if(E.kind==="ask"){const it=s153It(s153M());if(it)h+=`<div class="small">📝 Tu mandado: ${it.ic} ${s153Esc(it.es)} · donde ${s153Esc(s153Vendor(it.st))}. Lo tienes en Mandados.${s153Gl("Your errand: "+it.en+" at "+s153Vendor(it.st)+"'s. It's on your Mandados list.")}</div>`}
    else if(E.kind==="big")h+=`<div class="s153got">${tr(R.conf)}${s153Gl(trEn(R.conf))}</div>`;
    else if(R.pr)h+=`<div class="s153got">💰 +$${R.pr} · ${tr(R.conf)}${s153Gl((R.pr>S153_VUELTAS?"Money back plus $"+S153_VUELTAS+" change":"$"+S153_VUELTAS+" change")+" · "+trEn(R.conf))}</div>`;
    h+=`</div><button class="btn gold wide" type="button" data-s153a="done" data-back="1">▶ Seguir ${s153Chip("A")}${s153Gl("Continue")}</button>`}
  v.innerHTML=s153Root(h);s153Focus(E.pick==null?".s153opt":'[data-s153a="done"]')}
function s153LibView(){const v=s153View(),s=s153S();if(!v||!s||!s153T())return s153Back();S153.v="lib";const c=s153LibCount();
  let h=s153Head("📔 El cuaderno de Seño Nelly","Seño Nelly's notebook")+
    `<div class="win small">Aquí queda cada frase que contestaste en los puestos y en los mandados. ✅ la dijiste bien la última vez · 👂 vale la pena repasarla · 🔊 tiene audio.${s153Gl("Every line you answered at the stalls and on errands. ✅ right last time · 👂 worth another look · 🔊 has a recording.")}</div>`+
    `<div class="small s153cnt">📔 Tienes ${c.have} de ${c.all} frases${s153Gl("You've answered "+c.have+" of "+c.all+" lines")}</div>`;
  s153Pages().forEach(([p,L])=>{const nm=s153PageName(p),done=!!s.stamp[p],n=L.filter(f=>s.lib[f]).length,ST=S153_STAMP[p];
    h+=`<section class="win stack s153pg" aria-label="${s153Esc(nm[0])}"><div class="lbl">${nm[2]} ${s153Esc(nm[0])} · ${n}/${L.length}${done?" 🌟":""}${s153Gl(nm[1])}</div>`+
      L.map(f=>{const e=s.lib[f];if(!e)return `<div class="small s153unk">❔ Todavía no la has contestado${s153Gl("Not answered yet")}</div>`;
        return `<button class="btn wide s153ent" type="button" data-s153a="say" data-s153v="${s153Esc(f)}"><span lang="es">${e.last?"✅":"👂"}${s153Has(e.l)||s153Has(e.r)?" 🔊":""} «${s153Esc(e.l)}» → «${s153Esc(e.r)}»</span>${s153Gl(e.e)}<span class="s153n">${e.n|0} veces · ${e.ok|0} bien</span></button>`}).join("")+
      (done&&ST?`<div class="small">🌟 ${s153Esc(ST[1])}: <span lang="es">«${s153Esc(ST[2])}»</span>${s153Gl(ST[3])}</div>`:"")+`</section>`});
  h+=s153Hint([["DP","elige"],["A","oír si hay 🔊"],["B","volver"]]);v.innerHTML=s153Root(h);s153Focus(".s153ent")}

/* ---------- actions ---------- */
function s153Back(){S153.v=null;S153.ex=null;const f=S153.back;S153.back=null;if(f)try{return f()}catch(e){s153Log("back",e)}
  try{if(window.HZshop132&&HZshop132.rincon)return HZshop132.rincon()}catch(_){}try{toWorld()}catch(_){}}
function s153ToPicker(){const T=s153T();if(T&&typeof T.s132shPicker==="function")s153Open(T.s132shPicker);else try{HZshop132.open()}catch(_){}}   /* keeps the picker's own Ⓑ target */
function s153ToRincon(){try{HZshop132.rincon()}catch(_){}}
function s153ToMand(){try{if(typeof renderOrders==="function")return s153Open(renderOrders)}catch(_){}s153ToRincon()}
function s153Act(a,val){switch(a){
  case "back":case "done":return s153Back();
  case "ask":case "give":return s153Start(a,val==="picker"?s153ToPicker:val==="mand"?s153ToMand:s153ToRincon);
  case "big":return s153Start("big",s153ToRincon,val);
  case "stall":try{return HZshop132.stall(val)}catch(_){return}
  case "pick":return s153Answer(+val);
  case "lib":S153.back=s153ToRincon;return s153Open(s153LibView);
  case "say":{const s=s153S(),e=s&&s.lib[val];if(!e)return;if(!s153Play(e.l)&&!s153Play(e.r))s153Toast("Esta frase todavía no tiene audio. · No recording of this line yet.");return}}}
function s153Click(e){try{const t=e.target&&e.target.closest?e.target.closest("[data-s153a]"):null;if(!t||t.disabled||!(t.closest("#s153Root")||t.closest("#s132shRoot")||t.closest("#s153Mand")))return;
  e.preventDefault();e.stopPropagation();s153Act(t.getAttribute("data-s153a"),t.getAttribute("data-s153v"))}catch(err){s153Log("click",err)}}
function s153Key(e){try{if(!s153OnScr()||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.key;let used=false;
  if(k==="Escape"){s153Back();used=true}
  else if(S153.v==="ex"&&S153.ex&&S153.ex.pick==null&&k&&k.length===1){const j="abc123".indexOf(k.toLowerCase());if(j>=0&&S153.ex.fr.opts[j%3]){s153Answer(j%3);used=true}}
  if(used){e.preventDefault();e.stopImmediatePropagation()}}catch(_){}}

/* ---------- install ---------- */
function s153Ext(name,o){const H=window[name]&&typeof window[name]==="object"?window[name]:(window[name]={});
  for(const k of Object.keys(o)){const prev=H[k],mine=o[k];H[k]=typeof prev==="function"?function(d,...a){const r=prev.call(this,d,...a);return mine.call(this,r===undefined||r===null?d:r,...a)}:mine}}
function s153Vendor0(){const T=s153T();if(!T||!Array.isArray(T.S132SH_ITEMS))return false;
  const put=o=>{if(T.S132SH_BY[o.id])return;const it=Object.assign({},o);it.i=T.S132SH_ITEMS.length;T.S132SH_ITEMS.push(it);T.S132SH_BY[it.id]=it};
  put(S153_LIBIT);S153_BIG.forEach(([w,o])=>put(Object.assign({stock:"always",one:true,cl:2,k:"big153",nu:1},o,{fan:["Pa' "+S153_BIGTO[w]+".","For "+s153Who(w).en+"."]})));return true}
/* renderOrders is a page-level function; chain it once (the page's own _roX wrapper stays in the chain) */
function s153WrapOrders(){try{if(typeof renderOrders!=="function"||renderOrders.__s153)return;const g=renderOrders;
  renderOrders=function(){const r=g.apply(this,arguments);s153MandX();return r};renderOrders.__s153=1}catch(e){s153Log("orders",e)}}
function s153Css(){try{if(document.getElementById("s153css"))return;document.head.insertAdjacentHTML("beforeend",`<style id="s153css">
.s153 .hz-gl,.s153note .hz-gl,.s153tag .hz-gl{display:block;font-size:12px!important;opacity:.82;font-weight:400}
.s153{font-size:14px}.s153 .btn{min-height:44px}.s153top{justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center}
.s153line{font-size:16px;line-height:1.4}.s153opts{display:flex;flex-direction:column;gap:6px}.s153opt{text-align:left;font-size:15px}
.s153opt.ok{border-color:#5fbf6a}.s153opt.no{border-color:#c9654f}.s153far{opacity:.9;font-style:italic}
.s153note{text-align:left;border-color:#e9b23c}.s153tag{display:block;font-size:13px;color:#ffe7a8;font-weight:700}
.s153ent{text-align:left;font-size:14px}.s153n{display:block;font-size:12px;opacity:.8}.s153unk{opacity:.6;padding:6px 10px}
.s153got{font-weight:700;color:#ffe7a8}.s153cnt{font-weight:700}
.s153 button:focus-visible,.s153note:focus-visible{outline:3px solid #FFC93C;outline-offset:2px}
.s153hint{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:13px;opacity:.9;margin-top:4px}.s153hint span{display:inline-flex;gap:4px;align-items:center}
body:not([data-input=pad]) .s153pad{display:none!important}.s153 .hz-b{margin-left:4px}
</style>`)}catch(_){}}
function s153Install(){if(S153.inst)return;S153.inst=true;
  if(!s153T()){s153Log("HZshop132_test missing: fx153shop is off");return}
  s153Vendor0();
  s153Ext("HZshop132_ext",{frames:s153Frames,cardExtra:s153CardX,rinconExtra:s153RinconX,pickerExtra:s153PickerX,stallExtra:s153StallX,paid:s153Paid});
  s153WrapOrders();
  try{if(window.HZbus&&typeof HZbus.on==="function")HZbus.on("p122",s153OnBus);else s153Log("HZbus.on missing: the cuaderno logs Mandados only")}catch(_){}
  try{document.addEventListener("click",s153Click,false);addEventListener("keydown",s153Key,true)}catch(_){}
  s153Css()}
try{s153Install()}catch(e){s153Log("install",e)}

/* ---------- API and test hook ---------- */
window.HZshop153={state:()=>s153S(),mandado:()=>{const m=s153M(),r=s153Req(m);return m?Object.assign({},m,{item:r?r[0]:null}):null},
  ask:()=>s153Start("ask",null),give:()=>s153Start("give",null),regalo:id=>s153Start("big",null,id),cuaderno:()=>{S153.back=null;s153Open(s153LibView)},count:()=>s153LibCount()};
window.HZshop153_test={S153,S153_W,S153_UD,S153_FAR,S153_DE,S153_NM,S153_VOC,S153_REQ,S153_THX,S153_PAY,S153_EF,S153_NUM,S153_NUMEN,S153_LV,S153_NAPA,S153_LIB,S153_STAMP,S153_LIBIT,S153_BIG,S153_BIGTHX,S153_BIGQ,s153BigReady,s153BigFr,
  s153S,s153Today,s153M,s153Req,s153It,s153Bag,s153Slot,s153Ready,s153AskFr,s153GiveFr,s153CanGive,s153Start,s153Answer,s153Deliver,s153Near,s153Frames,s153Paid,
  s153Pages,s153PageOf,s153PageDone,s153LibCount,s153Rec,s153OnBus,s153LibOwned,s153NoteH,s153PickerX,s153StallX,s153CardX,s153RinconX,s153MandX,s153WrapOrders,
  s153ExView,s153LibView,s153Back,s153Act,s153Click,s153Key,s153Vendor0,s153Install,consts:{S153_VUELTAS,S153_CONF,S153_NAPAN,S153_BIGCONF}};
})();
