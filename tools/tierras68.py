# Build cur/tierras68_rt.js from the user's Tierras script (tools/user/tierras_src_2026-12-04.js).
# Section 68 "Las Tierras de la Costa" (2026-12-04): the user said "Yes, merge the shell".
#  - keep: fogged map, Sitios de Gracia, levels, dropped pesos, field foes, elites, two-phase bosses, boss lines, Ciclo+,
#    the family finale, its feel layer;
#  - regions move to Cartagena and the Caribbean coast (Costeño only);
#  - fights are listening: a person speaks a recorded line, you pick the reply that fits (your recorded voice answers);
#  - Modo tranquilo (no attack timer) is on by default;
#  - Telaraña, El Mazo and Modo Detective are left out of the hub and the region path (their code stays, unreachable);
#  - no font download (Cinzel falls back to Georgia).
import sys, re, os
D = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(D, 'user', 'tierras_src_2026-12-04.js'), encoding='utf-8').read()
s = src
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)
def block(start, end, new):
    global s
    i = s.index(start); j = s.index(end, i)
    assert s.count(start) == 1, start[:60]
    s = s[:i] + new + s[j:]

rep('/* ===== Las Tierras de Colombia (4 Dec 2026) =====',
    '/* ===== 68. Las Tierras de la Costa (merged 4 Dec 2026 from the user\'s Tierras version) =====\n'
    '   Changes on merge: Cartagena + Caribbean coast regions, listening fights with recorded voices, Modo tranquilo on by\n'
    '   default, Telaraña / El Mazo / Modo Detective not reachable, no web font. Original notes follow.')
rep('const T0={lv:1,hp:null,fl:3,pesos:0,grace:"bog",', 'const T0={lv:1,hp:null,fl:3,pesos:0,grace:"getse",')
rep('ng:0,calm:false,', 'ng:0,calm:true,')
rep('Z.grace="bog";', 'Z.grace="getse";')

REG = r'''const REG=[
 {id:"getse",n:"Getsemaní",sub:"Los murales · the mural district",tier:0,chs:[],need:[],x:112,y:150,tags:[],ctx:[],
  foes:["Vendedor de Raspao","Turista Perdido"],elite:"El Guía Insistente",
  boss:{n:"El Muralista",t:"Dueño de las paredes · owner of the walls",art:"🎨",
   intro:["¡Eche, mi llave! Si quiere pasar por mi calle, tiene que entenderme.","Hey, buddy! If you want through my street, you have to understand me."],
   p2:["¡Ajá! ¿Me entendiste? Ahora hablo más rápido, ¿oíste?","Okay! You got me? Now I talk faster, hear?"],
   die:["Bacano, mi llave. Pinto tu cara en el próximo mural.","Cool, buddy. I'll paint your face on the next mural."]}},
 {id:"bazurto",n:"Bazurto",sub:"El mercado · the market",tier:1,chs:[],need:["getse"],x:128,y:176,tags:[],ctx:[],
  foes:["Pescadero Gritón","Vendedora de Frutas"],elite:"El Picó de Bazurto",
  boss:{n:"Doña Bendición",t:"Reina de Bazurto · queen of the market",art:"🥭",
   intro:["¡Ajá, mi amor! ¿Qué es la que hay? Aquí se regatea en español.","Hey, love! What's up? Here we haggle in Spanish."],
   p2:["¡Eche! Ya entiende el precio. Ahora le hablo como a los de aquí.","Hey! You get the price now. Now I'll talk to you like a local."],
   die:["Ay, qué hombre tan educado. Llévese este mango de regalo.","Oh, what a polite man. Take this mango as a gift."]}},
 {id:"boca",n:"Bocagrande",sub:"La playa · the beach",tier:1,chs:[],need:["getse"],x:88,y:164,left:1,tags:[],ctx:[],
  foes:["Vendedor de Gafas","Masajista de la Playa"],elite:"El Vendedor de Ostras",
  boss:{n:"Don Wilson",t:"Capitán de la lancha · boat captain",art:"⛵",
   intro:["¿Pa' las islas, cachaco? Si no me entiende, se queda en la arena.","To the islands, city boy? If you don't understand me, you stay on the sand."],
   p2:["¡Se puso brava la mar! Agárrese y póngame cuidado.","The sea got rough! Hold on and pay attention to me."],
   die:["¡Ese es! Súbase, que lo llevo a Barú gratis.","That's it! Hop on, I'll take you to Barú for free."]}},
 {id:"palenque",n:"San Basilio de Palenque",sub:"El tambor · the drum",tier:2,chs:[],need:["bazurto","boca"],x:140,y:236,tags:[],ctx:[],
  foes:["Niño del Tambor","Vendedora de Alegrías"],elite:"El Boxeador Palenquero",
  boss:{n:"Seño Dominga",t:"Guardiana del tambor · keeper of the drum",art:"🥁",
   intro:["Aquí se escucha con el corazón, mijo. ¿Usté sí está oyendo?","Here you listen with your heart, son. Are you really listening?"],
   p2:["Ahora el tambor va más rápido. ¡No se me pierda!","Now the drum goes faster. Don't lose me!"],
   die:["Usté tiene buen oído. Vuelva cuando quiera.","You have a good ear. Come back whenever you want."]}},
 {id:"barranquilla",n:"Barranquilla",sub:"El Carnaval · the carnival",tier:3,chs:[],need:["palenque"],x:186,y:104,tags:[],ctx:[],
  foes:["Marimonda","Torito del Carnaval"],elite:"La Reina del Carnaval",
  boss:{n:"El Rey Momo",t:"Señor del Carnaval · lord of the carnival",art:"🎭",
   intro:["¡Quien lo vive es quien lo goza! A ver si me sigue el paso.","Those who live it are those who enjoy it! Let's see if you keep up."],
   p2:["¡Ahora sí arrancó la Batalla de Flores! Más rápido, compadre.","Now the Battle of Flowers has started! Faster, buddy."],
   die:["¡Usted es más barranquillero que la arepa 'e huevo!","You're more barranquillero than an egg arepa!"]}},
 {id:"santamarta",n:"Santa Marta",sub:"Taganga y la Sierra · Taganga and the Sierra",tier:4,chs:[],need:["barranquilla"],x:246,y:72,left:1,tags:[],ctx:[],
  foes:["Mochilero de Tayrona","Vendedor de Coco"],elite:"El Guardaparques",
  boss:{n:"Don Ramiro",t:"Pescador de Taganga · Taganga fisherman",art:"🎣",
   intro:["Buenas, compa. En Taganga se habla rápido y se come pescao fresco.","Hi, pal. In Taganga people talk fast and eat fresh fish."],
   p2:["Se metió la brisa. ¡Póngame cuidado, que no repito!","The wind picked up. Pay attention, I won't repeat!"],
   die:["Bien hecho, compa. Llévese esta mojarra pa' la casa.","Well done, pal. Take this mojarra home."]}},
 {id:"fin",n:"La Gran Sobremesa",sub:"Manga · la casa de la familia · the family's house",tier:5,chs:[],need:["getse","bazurto","boca","palenque","barranquilla","santamarta"],all:true,x:100,y:198,tags:[],ctx:[],
  foes:["Primo Bromista","Vecina Chismosa"],elite:"Tío Jairo, Rey del Dominó",
  boss:{n:"La Familia",t:"La Gran Sobremesa · the big after-dinner talk",art:"🌳",phases:["Rina","Baye","Tachi"],
   intro:["Siéntese, mijo. Hoy toda la familia quiere conocerlo de verdad.","Sit down, son. Today the whole family wants to really know you."],
   p2:["Ahora le toca a Baye. ¡Prepárese, que él pregunta de todo!","Now it's Baye's turn. Get ready, he asks about everything!"],
   p3:["Y por último, Tachi. Ella fue la que crió a todos aquí.","And last, Tachi. She's the one who raised everyone here."],
   die:["Bienvenido a la familia. Aquí siempre hay un plato para usted.","Welcome to the family. Here there's always a plate for you."]}}
];
'''
block('const REG=[', 'const RBY={};', REG)
rep('const NODES=[{k:"grace",n:"Sitio de Gracia"},{k:"foe",i:0},{k:"case",n:"Escena del crimen"},{k:"foe",i:1},{k:"elite"},{k:"boss"}];',
    'const NODES=[{k:"grace",n:"Sitio de Gracia"},{k:"foe",i:0},{k:"foe",i:1},{k:"elite"},{k:"boss"}];')

# listening fights: lines people really say in the game's scenes, with their recordings
LISTEN = r'''function deckOf(r,kind){const own=sh(scRounds(RSC[r.id]||[]));const prev=sh(REG.filter(x=>x.tier<r.tier).flatMap(x=>scRounds(RSC[x.id]||[])));const q=a=>a.map(qFromRound);
  if(kind==="foe")return q(own);
  if(kind==="elite")return q(mix([own,prev.length?prev:own],[.7,.3]));
  return{p1:q(own),p2:q(mix([own,prev.length?prev:own],[.6,.4]))}}
/* listening: someone says a recorded line; you pick the reply that fits. Wrong choices are real replies from other
   conversations (they make sense, just not here), so you win by understanding, not by spotting broken grammar. */
const RSC={
 getse:["e_ct_muralista","e_ct_guia","e_ct_champeta","e_ct_tintero","e_ct_sombrerero","e_ct_moto","lt_trinidad","lt_torre","lt_catedral","lt_santodomingo","lt_bovedas","lt_castillo","lt_popa","cafe","p_claver","ev_claver","f_taxi","b_heritage","b_bmt"],
 bazurto:["c_bazurto","restaurante","boss_5","e_ct_palenquera","lt_kiosco"],
 boca:["c_lancha","e_ct_coco","comoasi","ev_carmen","boss_12","boss_9"],
 palenque:["ev_indep","ev_velitas","ev_novena","boss_8","boss_7"],
 barranquilla:["ev_carnaval","b_fin","b_sq","b_hq","boss_20","boss_11","boss_15"],
 santamarta:["e_ct_pescador","boss_24","boss_17","llamada","b_pme","boss_14","f_air","b_clinic","b_eoc","b_mpf"],
 fin:["parents","familia","f_dinner","c_almuerzo","f_mesa","f_sobremesa","f_qurbono","f_pascua","misa","boss_0","boss_1","boss_18","boss_19","boss_22","ev_navidad","ev_semanasanta","ev_pascha","p_charbel","e_ct_vecina","p_andres","p_nectario","b_gym"]};
const voiced=t=>!window.HZvoiced||HZvoiced(t);
const SRC_={};function scRounds(keys){const out=[];keys.forEach(k=>{const S=window.SCN&&SCN[k];if(!S||!S.rounds)return;S.rounds.forEach(x=>{if(x&&x.say&&x.ok&&!/^\(/.test(x.say)&&voiced(x.say)&&voiced(x.ok))out.push({k,who:x.who||S.title||"",say:x.say,ok:x.ok,en:x.en||""})})});return out}
let OKS_=null;function allOks(){if(OKS_)return OKS_;const m={};scRounds(Object.keys(window.SCN||{})).forEach(x=>{if(!m[x.ok])m[x.ok]=x.k});OKS_=Object.entries(m);return OKS_}
function qFromRound(x){const L=x.ok.length,pool=allOks().filter(([o,k])=>o!==x.ok&&k!==x.k).map(([o])=>o).sort((a,b)=>Math.abs(a.length-L)-Math.abs(b.length-L)).slice(0,12);
  return{q:"«"+x.say+"»",ctx:x.who,voice:x.say,opts:sh([x.ok,...sh(pool).slice(0,3)]),ans:x.ok,why:x.en?"«"+x.say+"» = "+x.en:"",tag:"Escucha · Listen"}}
'''
block('function deckOf(r,kind){', 'function mix(lists,w){', LISTEN)

# coast map in place of the Colombia map
MAP = r'''function colombiaSVG(){const coast="0,222 30,196 56,172 80,154 104,140 130,124 160,108 186,92 214,76 246,58 272,48 300,40 300,400 0,400";
  const river="M186,96 C192,140 200,190 210,240 C220,300 232,350 240,400";const fin=RBY.fin;
  const reg=REG.map(r=>{const o=open(r),b=Z.beat[r.id],cur=Z.grace===r.id;const col=b?"#f4dc8f":o?"#d9b45a":"#3a3f52";
   return `<g class="rg" tabindex="0" role="button" data-rg="${r.id}" aria-label="${E(r.n)}${o?"":" (locked)"}">
   ${o?"":`<circle cx="${r.x}" cy="${r.y}" r="26" fill="#05060a" opacity=".75" filter="url(#tzBlur)"/>`}
   <circle class="ring" cx="${r.x}" cy="${r.y}" r="${r.id==="fin"?12:9}" fill="${o?"rgba(217,180,90,.18)":"#141621"}" stroke="${col}" stroke-width="2"/>
   ${b?`<path d="M${r.x-5},${r.y} l4,4 l7,-8" stroke="#f4dc8f" stroke-width="2.4" fill="none"/>`:o?`<circle cx="${r.x}" cy="${r.y}" r="3.5" fill="${col}"><animate attributeName="r" values="3;5;3" dur="2s" repeatCount="indefinite"/></circle>`:`<text x="${r.x}" y="${r.y+4}" text-anchor="middle" font-size="10" fill="#555">?</text>`}
   ${cur?`<circle cx="${r.x}" cy="${r.y}" r="16" fill="none" stroke="#f4dc8f" stroke-dasharray="3 4" opacity=".8"><animateTransform attributeName="transform" type="rotate" from="0 ${r.x} ${r.y}" to="360 ${r.x} ${r.y}" dur="12s" repeatCount="indefinite"/></circle>`:""}
   <text x="${r.x+(r.left?-15:15)}" y="${r.y+4}" text-anchor="${r.left?"end":"start"}" font-family="Cinzel,Georgia,serif" font-size="11" fill="${o?"#f4dc8f":"#5a5f72"}" letter-spacing=".5">${E(o?r.n:"???")}</text></g>`}).join("");
  const waves=Array.from({length:9},(_,i)=>{const x=14+(i*37)%200,y=40+((i*53)%120);return y<222-x*.9?`<path d="M${x},${y} q6,-4 12,0 t12,0" stroke="#1d4a6e" stroke-width="1.2" fill="none" opacity=".7"><animateTransform attributeName="transform" type="translate" values="0 0;4 0;0 0" dur="${5+i%3}s" repeatCount="indefinite"/></path>`:""}).join("");
  return `<svg class="tz-map" viewBox="0 0 300 400" role="img" aria-label="Mapa de la Costa">
  <defs><filter id="tzBlur"><feGaussianBlur stdDeviation="6"/></filter><linearGradient id="tzFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a6a" stop-opacity="0"/><stop offset=".55" stop-color="#3a4a6a" stop-opacity=".12"/><stop offset="1" stop-color="#3a4a6a" stop-opacity=".38"/></linearGradient><radialGradient id="tzTree" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4dc8f" stop-opacity=".5"/><stop offset="1" stop-color="#f4dc8f" stop-opacity="0"/></radialGradient><linearGradient id="tzSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2a44"/><stop offset="1" stop-color="#061423"/></linearGradient></defs>
  <rect width="300" height="400" fill="url(#tzSea)"/>${RM.matches?"":waves}
  <polygon points="${coast}" fill="#10131c" stroke="#3b3424" stroke-width="1.5" stroke-linejoin="round"/>
  <rect x="0" y="250" width="300" height="150" fill="url(#tzFog)" pointer-events="none"/>
  <path d="${river}" stroke="#1f4a66" stroke-width="2" fill="none" opacity=".8"/>
  <circle cx="${fin.x}" cy="${fin.y}" r="58" fill="url(#tzTree)"><animate attributeName="opacity" values=".6;1;.6" dur="5s" repeatCount="indefinite"/></circle>
  <text x="26" y="96" font-family="Cinzel,Georgia,serif" font-size="9" fill="#2f6a92" letter-spacing="2">MAR CARIBE</text>
  <text x="226" y="128" font-family="Cinzel,Georgia,serif" font-size="7" fill="#2c3040" letter-spacing="1.5">SIERRA NEVADA</text>
  <text x="210" y="300" font-family="Cinzel,Georgia,serif" font-size="7" fill="#1d3550" letter-spacing="1.5" transform="rotate(72 210 300)">RÍO MAGDALENA</text>
  ${reg}${RM.matches?"":Array.from({length:14},(_,i)=>{const x=40+(i*53)%250,y=330+((i*37)%70),d=9+(i%5)*3,r=.8+(i%3)*.6;return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4dc8f" opacity="0" pointer-events="none"><animate attributeName="cy" values="${y};${y-220}" dur="${d}s" begin="-${i*1.3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.6;0" dur="${d}s" begin="-${i*1.3}s" repeatCount="indefinite"/></circle>`}).join("")}</svg>`}
'''
block('function colombiaSVG(){', 'function renderHub(){', MAP)

# hub: no side modes; calm on by default
i = s.index('  <div class="tz-modes">'); j = s.index('</div>\n  <div class="tz-card stack" style="gap:8px">', i)
s = s[:i] + s[j+len('</div>\n'):]
rep('$t("#tzWeb").onclick=()=>go(webIntro);$t("#tzDeck").onclick=()=>go(deckHub);$t("#tzCase").onclick=()=>go(()=>caseStart(null));\n', '')
rep('page("Las Tierras",`de Colombia${', 'page("Las Tierras",`de la Costa · the coast${')
rep('<div class="small muted">No attack timer in fights. Same rewards.</div>', '<div class="small muted">No attack timer in fights. On by default. Turn it off for a faster, harder fight.</div>')
rep('page("Levántate, extranjero","Las Tierras de Colombia",', 'page("Levántate, extranjero","Las Tierras de la Costa · rise, stranger",')
rep('''<p style="margin:0">Travel the map from Bogotá to the coast. Each region has a <b>Sitio de Gracia</b>, field enemies, a crime scene, an elite, and a two phase boss.</p>
  <p style="margin:0">Right answers hit. Wrong answers get you hit. Answer fast for a <b>crítico</b>. Drink a <b>tinto</b> to heal. Rest at Gracia to refill and spend <b>pesos</b> on levels.</p>''',
'''<p style="margin:0">Travel the coast from Getsemaní to Santa Marta. Each place has a <b>Sitio de Gracia</b>, field enemies, an elite, and a two phase boss.</p>
  <p style="margin:0">People talk to you in Spanish, in their own voices. <b>Understand them and pick the reply that fits: that's your attack.</b> Pick one that doesn't fit and they hit you. Drink a <b>tinto</b> to heal. Rest at Gracia to refill and spend <b>pesos</b> on levels.</p>''')
rep('Beat all six regions to reach <b>La Gran Sobremesa</b> under the golden ceiba.', 'Beat all six places to reach <b>La Gran Sobremesa</b> at the family\'s house in Manga.')
rep('<p class="small muted" style="margin:0">Everything is tap or button. Keys 1 to 4 pick answers.</p>', '<p class="small muted" style="margin:0">Everything is tap or button. Keys 1 to 4 pick answers. 🔊 replays a line, 🐢 plays it slower. Modo tranquilo (no timer) is on; turn it off on the map screen for crits.</p>')
# region page: no grammar chapter list; no crime-scene node
rep('''  <div class="small muted">Chapters: ${r.chs.map(ch=>E(typeof chNm==="function"?chNm(ch):CHN[ch]||ch)).slice(0,6).join(", ")}${r.chs.length>6?" and more":""}</div>\n''', '')
rep('if(n.k==="elite")return["💀",r.elite,"Elite · recall questions mixed in"]', 'if(n.k==="elite")return["💀",r.elite,"Élite · lines from earlier places come back"]')
rep('else if(k==="case")go(()=>caseStart(r.id));else startFight(r.id,i)', 'else startFight(r.id,i)')
# listening needs a little more time when the timer is on
rep('xpw:15,secs:14})', 'xpw:15,secs:20})'); rep('xpw:30,secs:15})', 'xpw:30,secs:22})'); rep('xpw:120,secs:16,', 'xpw:120,secs:24,')
# fight screen: replay / slower, play the line once per question
rep('<div class="q">${E(q.q)}</div>${optsHTML(q,f.locked)}', '<div class="q">${E(q.q)}</div>${q.voice?`<div class="row" style="gap:8px"><button class="btn sm" id="tzRep">🔊 Otra vez</button><button class="btn sm" id="tzSlow">🐢 Despacio</button></div>`:""}${optsHTML(q,f.locked)}')
rep('  const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();\n  if(!f.locked)armTimer(true)}',
    '  const n=$t("#tzNext");if(n)n.onclick=()=>afterTurn();\n'
    '  if(q&&q.voice){const rp=$t("#tzRep");if(rp)rp.onclick=()=>{try{HZplayLine(q.voice)}catch(e){}};const sl=$t("#tzSlow");if(sl)sl.onclick=()=>{const r0=window.HZrate;window.HZrate=()=>.72;try{HZplayLine(q.voice)}catch(e){}setTimeout(()=>{window.HZrate=r0},300)};\n'
    '    if(!f.locked&&f.vq!==q){f.vq=q;setTimeout(()=>{if(F===f&&f.q===q&&window.HZplayLine)try{HZplayLine(q.voice)}catch(e){}},300)}}\n'
    '  if(!f.locked)armTimer(true)}')
# a right answer: you hear yourself say it; wait for the line before the next one
rep('f.hp-=d;emit("impact",{crit});', 'f.hp-=d;emit("impact",{crit});if(q.voice&&window.HZplayLine)setTimeout(()=>{try{HZplayLine(q.ans)}catch(e){}},120);')
rep('renderFight();setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()},q.why?1700:900)}', 'renderFight();setTimeout(()=>{if(F===f&&f.locked&&onScr("tz-fight"))nextQ()},q.voice?2800:q.why?1700:900)}')
rep('''  <div class="small muted">Every miss from that fight is waiting in the Clinic for review.</div></div>''', '''</div>''')
# no web font; names
rep('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&display=swap">', '')
s = s.replace('b.title="Las Tierras de Colombia"', 'b.title="Las Tierras de la Costa"').replace('b.textContent="⚔ Las Tierras de Colombia"', 'b.textContent="⚔ Las Tierras de la Costa"')
s = s.replace('window.TZdebug={', 'window.HZ68ok=true;window.TZdebug={RSC,scRounds,')

# ---- S69 fixes from Dre's S1 (2026-12-04) ----
import json
REN = json.load(open(os.path.join(D, '..', 'cur', 'replies_en69.json'), encoding='utf-8'))
# 1  the people speaking are the fight: encounters are places, the speaker is the one you face
NAMES = {
 'getse': (['Calle de la Media Luna', 'Plaza de la Trinidad'], 'La Torre del Reloj'),
 'bazurto': (['Los puestos de pescado', 'Los puestos de fruta'], 'El corazón de Bazurto'),
 'boca': (['La playa', 'El kiosco'], 'El muelle de la Bodeguita'),
 'palenque': (['La entrada del pueblo', 'El patio del tambor'], 'La plaza de Benkos'),
 'barranquilla': (['El desfile', 'La Batalla de Flores'], 'La Vía 40 en Carnaval'),
 'santamarta': (['El camino a Tayrona', 'El muelle de Taganga'], 'La bahía'),
 'fin': (['La sala', 'La cocina'], 'La mesa del domingo')}
for rid, (foes, elite) in NAMES.items():
    i = s.index('{id:"%s",' % rid); j = s.index('boss:{', i)
    seg = s[i:j]
    seg2 = re.sub(r'foes:\[[^\]]*\],elite:"[^"]*"', lambda m: 'foes:%s,elite:%s' % (json.dumps(foes, ensure_ascii=False), json.dumps(elite, ensure_ascii=False)), seg)
    assert seg2 != seg, rid
    s = s[:i] + seg2 + s[j:]
rep('return["⚔️",r.foes[n.i],"Field enemy"]', 'return["🗣️",r.foes[n.i],"Encuentro · people who talk to you here"]')
rep('if(n.k==="elite")return["💀",r.elite,"Élite · lines from earlier places come back"]', 'if(n.k==="elite")return["💀",r.elite,"Élite · voices from earlier places come back"]')
# the foe card names whoever is talking right now
rep('<b style="font-family:var(--tzf)">${E(f.boss?f.name:f.name)}</b>', '<b style="font-family:var(--tzf)">${E(f.boss?f.name:(q&&q.ctx?q.ctx:f.name))}</b>${!f.boss&&q&&q.ctx?`<span class="small muted" style="margin-left:6px">${E(f.name)}</span>`:""}')
rep('${q?`<div class="tz-card stack" style="gap:10px">${q.ctx?`<div class="tz-ctx">${E(q.ctx)}</div>`:q.tag?`<div class="tz-ctx">${E(q.tag)}</div>`:""}', '${q?`<div class="tz-card stack" style="gap:10px">${f.boss&&q.ctx?`<div class="tz-ctx">${E(q.ctx)}</div>`:""}')
rep('page("Enemigo derrotado",E(r.n),', 'page("¡Superado! · cleared",E(r.n),')
rep('banner("ENEMIGO DERROTADO",true);', 'banner("¡SUPERADO!",true);')
# 2  wrong replies share words with the line too (no echo tell); both sides get English after the answer
a = s.index('function qFromRound(x){'); b = s.index('tag:"Escucha · Listen"}}', a) + len('tag:"Escucha · Listen"}}')
QF = ('const STOP_=new Set("para pero como este esta esto estas aquí allí ahora hace muchas mucho mucha todos todas tiene tienen quiere usted ustedes nosotros entonces porque cuando donde dónde cómo qué cuál quién señor señora gracias favor bueno buena buenas".split(" "));\n'
      'const toks_=t=>String(t).toLowerCase().replace(/[^a-záéíóúüñ ]/g," ").split(/\\s+/).filter(w=>w.length>=4&&!STOP_.has(w));\n'
      'const SEEN68=new Set();\n'
      'function qFromRound(x){const L=x.ok.length,kw=toks_(x.say),okw=toks_(x.ok);const others=allOks().filter(([o,k])=>o!==x.ok&&k!==x.k).map(([o])=>o);\n'
      '  const share=others.filter(o=>toks_(o).some(w=>kw.includes(w)||okw.includes(w)));\n'
      '  const byLen=others.slice().sort((p,q)=>Math.abs(p.length-L)-Math.abs(q.length-L)).slice(0,14);\n'
      '  const pick=sh(share).slice(0,2);sh(byLen).forEach(o=>{if(pick.length<3&&!pick.includes(o))pick.push(o)});\n'
      '  const en2=(window.HZREN||{})[x.ok]||"";\n'
      '  return{q:"«"+x.say+"»",ctx:x.who,voice:x.say,opts:sh([x.ok,...pick]),ans:x.ok,why:(x.en?"«"+x.say+"» = "+x.en:"")+(en2?"  ·  «"+x.ok+"» = "+en2:""),tag:"Escucha · Listen"}}')
s = s[:a] + QF + s[b:]
# 3  fewer repeats: unseen lines first, marked when shown; phase 2 gets fresh lines, a bit faster
rep('function deckOf(r,kind){const own=sh(scRounds(RSC[r.id]||[]));const prev=sh(REG.filter(x=>x.tier<r.tier).flatMap(x=>scRounds(RSC[x.id]||[])));',
    'function deckOf(r,kind){const fresh=a=>a.sort((p,q)=>(SEEN68.has(p.say)?1:0)-(SEEN68.has(q.say)?1:0));const own=fresh(sh(scRounds(RSC[r.id]||[])));const prev=fresh(sh(REG.filter(x=>x.tier<r.tier).flatMap(x=>scRounds(RSC[x.id]||[]))));')
rep('  f.q=q;f.locked=false;f.log=null;', '  if(q&&q.voice)SEEN68.add(q.voice);f.q=q;f.locked=false;f.log=null;')
rep('function phaseUp(){const f=F;f.phase++;f.i=0;f.combo=0;', 'function phaseUp(){const f=F;f.phase++;f.i=0;f.combo=0;if(f.qs2){const fr=f.qs2.filter(x=>!SEEN68.has(x.voice));if(fr.length>=4)f.qs2=fr}')
rep("if(!f.locked&&f.vq!==q){f.vq=q;setTimeout(()=>{if(F===f&&f.q===q&&window.HZplayLine)try{HZplayLine(q.voice)}catch(e){}},300)}}",
    "if(!f.locked&&f.vq!==q){f.vq=q;setTimeout(()=>{if(F===f&&f.q===q&&window.HZplayLine){const fast=f.boss&&f.phase>=2,r0=window.HZrate;if(fast)window.HZrate=()=>1.12;try{HZplayLine(q.voice)}catch(e){}if(fast)setTimeout(()=>{window.HZrate=r0},300)}},300)}}")
# 4  one health bar: hide the game's top HUD while a Tierras screen is up
rep('<style id="tz-feel">', '<style id="tz-onehp">body:has(#tz-root) #hzTop{display:none!important}</style><style id="tz-feel">')
# 5  Siguiente paso brings a new player here once, after their first story
s = s.replace('window.HZ68ok=true;', 'window.HZ68ok=true;\n{const nx68=window.HZnext;window.HZnext=function(){try{const ci=st.ci&&st.ci.done?Object.keys(st.ci.done).length:0;if(!Z.offered&&!Z.intro&&ci>=1&&!Object.keys(Z.beat).length){Z.offered=true;sv();return go(renderIntro)}}catch(e){}return nx68&&nx68.apply(this,arguments)};const h=document.getElementById("hudNext");if(h)h.onclick=()=>HZnext()}\n', 1)
exec(open(os.path.join(D, 'road72_tz.py'), encoding='utf-8').read())
exec(open(os.path.join(D, 'coach73_tz.py'), encoding='utf-8').read())
s = 'window.HZREN=' + json.dumps(REN, ensure_ascii=False) + ';\n' + s
out = os.path.join(D, '..', 'cur', 'tierras68_rt.js')
open(out, 'w', encoding='utf-8').write(s)
print('ok', len(src), '->', len(s))
