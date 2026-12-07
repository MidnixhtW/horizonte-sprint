
/* Content and verb engine carried over from Horizonte */
function xoloSvg(mood = 'chill') {
  const isFire = mood === 'fire' || mood === 'streak';
  const isHype = mood === 'hype' || isFire;
  const isMiss = mood === 'miss';
  const isSleep = mood === 'sleepy';

  const gillCol = isFire ? '#ffd485' : isMiss ? '#7b93a8' : '#3de8ff';
  const bodyCol = isFire ? '#ffe5b8' : '#c9d6e0';
  const bodyShade = isFire ? '#f3bd68' : '#8fa3b5';
  const auraCol = isFire ? 'rgba(255,212,133,0.32)' : isHype ? 'rgba(75,225,219,0.25)' : 'rgba(61,232,255,0.22)';

  let eyes = `<circle cx="39" cy="48" r="4.2" fill="#0b1520"/><circle cx="61" cy="48" r="4.2" fill="#0b1520"/>
              <circle cx="37.5" cy="46.3" r="1.5" fill="#fff"/><circle cx="59.5" cy="46.3" r="1.5" fill="#fff"/>`;
  if (isHype) {
    eyes = `<path d="M35 48 Q39 42 43 48" stroke="#0b1520" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            <path d="M57 48 Q61 42 65 48" stroke="#0b1520" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  } else if (isMiss) {
    eyes = `<circle cx="39" cy="49" r="3.8" fill="#0b1520"/><circle cx="61" cy="49" r="3.8" fill="#0b1520"/>
            <path d="M34 42 L43 45" stroke="#0b1520" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M66 42 L57 45" stroke="#0b1520" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (isSleep) {
    eyes = `<path d="M35 49 Q39 52 43 49" stroke="#0b1520" stroke-width="2.6" fill="none" stroke-linecap="round"/>
            <path d="M57 49 Q61 52 65 49" stroke="#0b1520" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  }

  let mouth = `<path d="M45 55 Q50 59 55 55" stroke="#0b1520" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if (isHype) {
    mouth = `<path d="M43 54 Q50 63 57 54 Z" fill="#1fb8d6" stroke="#0b1520" stroke-width="2"/>`;
  } else if (isMiss) {
    mouth = `<path d="M46 57 Q50 54 54 57" stroke="#0b1520" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }

  return `<svg viewBox="0 0 100 100" role="img" aria-label="Xolo the Axolotl">
    <!-- Bioluminescent Aura -->
    <circle cx="50" cy="52" r="42" fill="${auraCol}" filter="blur(6px)"/>
    <!-- Tail fin behind -->
    <path d="M68 78 Q88 72 90 56 Q82 64 70 70 Z" fill="${bodyShade}" opacity="0.85"/>
    <!-- Left Gills -->
    <g class="xolo-gills-l">
      <path d="M27 36 C12 26, 8 34, 22 42" fill="${gillCol}"/>
      <path d="M25 45 C7 41, 6 51, 22 51" fill="${gillCol}"/>
      <path d="M27 54 C12 56, 13 65, 26 59" fill="${gillCol}"/>
      <circle cx="13" cy="31" r="2.2" fill="#ffd485"/>
      <circle cx="10" cy="46" r="2.2" fill="#ffd485"/>
      <circle cx="15" cy="60" r="2.2" fill="#ffd485"/>
    </g>
    <!-- Right Gills -->
    <g class="xolo-gills-r">
      <path d="M73 36 C88 26, 92 34, 78 42" fill="${gillCol}"/>
      <path d="M75 45 C93 41, 94 51, 78 51" fill="${gillCol}"/>
      <path d="M73 54 C88 56, 87 65, 74 59" fill="${gillCol}"/>
      <circle cx="87" cy="31" r="2.2" fill="#ffd485"/>
      <circle cx="90" cy="46" r="2.2" fill="#ffd485"/>
      <circle cx="85" cy="60" r="2.2" fill="#ffd485"/>
    </g>
    <!-- Torso -->
    <path d="M33 64 C31 82, 69 82, 67 64 Z" fill="${bodyShade}"/>
    <ellipse cx="50" cy="72" rx="11" ry="7" fill="${bodyCol}" opacity="0.7"/>
    <!-- Studio Headphones around neck -->
    <path d="M32 64 Q50 73 68 64" stroke="#182b3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="34" cy="65" rx="5.5" ry="4" fill="#4be1db" stroke="#0b1520" stroke-width="1.6"/>
    <ellipse cx="66" cy="65" rx="5.5" ry="4" fill="#4be1db" stroke="#0b1520" stroke-width="1.6"/>
    <!-- Head -->
    <rect x="24" y="26" width="52" height="40" rx="21" fill="${bodyCol}" stroke="#0b1520" stroke-width="2"/>
    <!-- Blush cheeks -->
    <ellipse cx="32" cy="53" rx="4.5" ry="2.4" fill="#3de8ff" opacity="0.65"/>
    <ellipse cx="68" cy="53" rx="4.5" ry="2.4" fill="#3de8ff" opacity="0.65"/>
    <!-- Forehead Crown Gem -->
    <polygon points="50,31 53,36 50,41 47,36" fill="#4be1db" opacity="0.85"/>
    <!-- Eyes & Mouth -->
    <g class="xolo-eyes">${eyes}</g>
    ${mouth}
    ${isFire ? `<path d="M46 16 Q50 6 54 16 Q58 12 55 22 L45 22 Q42 12 46 16 Z" fill="#ffd485"/>` : ''}
  </svg>`;
}
const PERS=['yo','tú','él/ella/usted','nosotros','ellos/ustedes'];
const SUBJ=['yo','tú','ella','nosotros','ellos'];
const TLABEL={pres:'present',pret:'preterite',imp:'imperfect',fut:'future',cond:'conditional',subj:'present subjunctive'};

const VERBS={
hablar:{en:'to speak'},trabajar:{en:'to work'},estudiar:{en:'to study'},caminar:{en:'to walk'},comprar:{en:'to buy'},llamar:{en:'to call'},necesitar:{en:'to need'},ayudar:{en:'to help'},mirar:{en:'to look at'},escuchar:{en:'to listen to'},esperar:{en:'to wait / hope'},preguntar:{en:'to ask'},viajar:{en:'to travel'},cocinar:{en:'to cook'},limpiar:{en:'to clean'},tomar:{en:'to take / drink'},bailar:{en:'to dance'},cantar:{en:'to sing'},
llegar:{en:'to arrive'},buscar:{en:'to look for'},pagar:{en:'to pay'},tocar:{en:'to touch / play'},practicar:{en:'to practice'},
empezar:{en:'to begin',st:'ie'},pensar:{en:'to think',st:'ie'},cerrar:{en:'to close',st:'ie'},
recordar:{en:'to remember',st:'ue'},encontrar:{en:'to find',st:'ue'},contar:{en:'to count / tell',st:'ue'},jugar:{en:'to play',st:'ue'},
comer:{en:'to eat'},beber:{en:'to drink'},aprender:{en:'to learn'},vender:{en:'to sell'},correr:{en:'to run'},comprender:{en:'to understand'},
entender:{en:'to understand',st:'ie'},perder:{en:'to lose',st:'ie'},volver:{en:'to return',st:'ue'},
leer:{en:'to read',y:1},creer:{en:'to believe',y:1},
vivir:{en:'to live'},escribir:{en:'to write'},abrir:{en:'to open'},recibir:{en:'to receive'},decidir:{en:'to decide'},compartir:{en:'to share'},
pedir:{en:'to ask for / order',st:'i',pst:'i'},servir:{en:'to serve',st:'i',pst:'i'},repetir:{en:'to repeat',st:'i',pst:'i'},
preferir:{en:'to prefer',st:'ie',pst:'i'},sentir:{en:'to feel',st:'ie',pst:'i'},
dormir:{en:'to sleep',st:'ue',pst:'u'},
conocer:{en:'to know (people, places)',yo:'conozco'},
tener:{en:'to have',st:'ie',yo:'tengo',ps:'tuv',fs:'tendr'},
venir:{en:'to come',st:'ie',yo:'vengo',ps:'vin',fs:'vendr'},
hacer:{en:'to do / make',yo:'hago',ps:'hic',fs:'har'},
decir:{en:'to say / tell',st:'i',yo:'digo',ps:'dij',fs:'dir'},
poner:{en:'to put',yo:'pongo',ps:'pus',fs:'pondr'},
salir:{en:'to leave / go out',yo:'salgo',fs:'saldr'},
traer:{en:'to bring',yo:'traigo',ps:'traj'},
saber:{en:'to know (facts)',yo:'sé',ps:'sup',fs:'sabr',subj:['sepa','sepas','sepa','sepamos','sepan']},
querer:{en:'to want',st:'ie',ps:'quis',fs:'querr'},
poder:{en:'to be able to',st:'ue',ps:'pud',fs:'podr'},
estar:{en:'to be (state, location)',ps:'estuv',pres:['estoy','estás','está','estamos','están'],subj:['esté','estés','esté','estemos','estén']},
ser:{en:'to be (identity)',pres:['soy','eres','es','somos','son'],pret:['fui','fuiste','fue','fuimos','fueron'],imp:['era','eras','era','éramos','eran'],subj:['sea','seas','sea','seamos','sean']},
ir:{en:'to go',pres:['voy','vas','va','vamos','van'],pret:['fui','fuiste','fue','fuimos','fueron'],imp:['iba','ibas','iba','íbamos','iban'],subj:['vaya','vayas','vaya','vayamos','vayan']},
dar:{en:'to give',pres:['doy','das','da','damos','dan'],pret:['di','diste','dio','dimos','dieron'],subj:['dé','des','dé','demos','den']},
ver:{en:'to see / watch',yo:'veo',pres:['veo','ves','ve','vemos','ven'],pret:['vi','viste','vio','vimos','vieron'],imp:['veía','veías','veía','veíamos','veían']},
rezar:{en:'to pray'},orar:{en:'to pray'},grabar:{en:'to record'},cenar:{en:'to have dinner'},arreglar:{en:'to fix'},
extrañar:{en:'to miss (someone)'},reiniciar:{en:'to restart'},prender:{en:'to turn on / light'},mezclar:{en:'to mix'},
dejar:{en:'to leave / let'},celebrar:{en:'to celebrate'},sonar:{en:'to ring / sound',st:'ue'},
caer:{en:'to fall',yo:'caigo',y:1},componer:{en:'to compose',yo:'compongo',ps:'compus',fs:'compondr'}
};
const VLIST=Object.keys(VERBS);

function changeLast(s,f,t){const i=s.lastIndexOf(f);return i<0?s:s.slice(0,i)+t+s.slice(i+1);}
function stemChange(v,s){if(!v.st)return s;if(v.st==='ie')return changeLast(s,'e','ie');if(v.st==='i')return changeLast(s,'e','i');return s.lastIndexOf('o')>=0?changeLast(s,'o','ue'):changeLast(s,'u','ue');}
function pretChange(v,s){if(!v.pst)return s;return v.pst==='i'?changeLast(s,'e','i'):changeLast(s,'o','u');}
function spell(s){if(s.endsWith('c'))return s.slice(0,-1)+'qu';if(s.endsWith('g'))return s+'u';if(s.endsWith('z'))return s.slice(0,-1)+'c';return s;}

function conj(inf,t,p){
  const v=VERBS[inf];if(v[t])return v[t][p];
  const ty=inf.slice(-2),st=inf.slice(0,-2),ar=ty==='ar';
  switch(t){
    case 'pres':{if(p===0&&v.yo)return v.yo;const s=p===3?st:stemChange(v,st);
      const E=ar?['o','as','a','amos','an']:ty==='er'?['o','es','e','emos','en']:['o','es','e','imos','en'];return s+E[p];}
    case 'pret':{
      if(v.ps){if(inf==='hacer'&&p===2)return 'hizo';const s=v.ps;return s+['e','iste','o','imos',s.endsWith('j')?'eron':'ieron'][p];}
      if(v.y)return st+['í','íste','yó','ímos','yeron'][p];
      if(ar){if(p===0)return spell(st)+'é';return st+['é','aste','ó','amos','aron'][p];}
      const s=(p===2||p===4)?pretChange(v,st):st;return s+['í','iste','ió','imos','ieron'][p];}
    case 'imp':return st+(ar?['aba','abas','aba','ábamos','aban']:['ía','ías','ía','íamos','ían'])[p];
    case 'fut':return (v.fs||inf)+['é','ás','á','emos','án'][p];
    case 'cond':return (v.fs||inf)+['ía','ías','ía','íamos','ían'][p];
    case 'subj':{let s;if(v.yo)s=v.yo.slice(0,-1);else if(p===3)s=ty==='ir'?pretChange(v,st):st;else s=stemChange(v,st);
      if(ar)s=spell(s);return s+(ar?['e','es','e','emos','en']:['a','as','a','amos','an'])[p];}
  }
}
function irr(inf,t,p){const v=VERBS[inf];if(v[t])return true;switch(t){
  case 'pres':return !!(v.yo&&p===0)||(!!v.st&&p!==3);
  case 'pret':return !!v.ps||((!!v.pst||!!v.y)&&(p===2||p===4))||(p===0&&/(car|gar|zar)$/.test(inf));
  case 'imp':return false;case 'fut':case 'cond':return !!v.fs;
  case 'subj':return !!v.yo||!!v.st||/(car|gar|zar)$/.test(inf);}return false;}
const CBASE={pres:-1.3,pret:-0.5,imp:-0.8,fut:0.1,cond:0.4,subj:1.0};
function conjDiff(inf,t,p){return CBASE[t]+(irr(inf,t,p)?0.5:0)+(p===3?-0.1:0);}

/* sentence frames */
const TPL={hablar:'español con los vecinos',trabajar:'en la base',estudiar:'en la biblioteca',comer:'en un restaurante',vivir:'cerca del centro',escribir:'un correo largo',leer:'el periódico',ir:'al gimnasio',hacer:'la tarea',tener:'mucho trabajo',jugar:'al fútbol',dormir:'ocho horas',pedir:'tacos',volver:'a casa tarde',decir:'la verdad',venir:'a la fiesta',poner:'la mesa',salir:'con amigos',ver:'una película',dar:'un paseo',querer:'ir a la playa',poder:'terminar el proyecto',saber:'la respuesta',conocer:'a gente nueva',traer:'comida',buscar:'las llaves',llegar:'temprano',empezar:'a las ocho',pensar:'en el futuro',cocinar:'la cena',escuchar:'música',viajar:'a México',limpiar:'la casa',correr:'en el parque',entender:'la lección',preferir:'el té',recibir:'buenas noticias',beber:'café',comprar:'pan',llamar:'a la familia',practicar:'el vocabulario',servir:'la comida',cerrar:'la puerta',abrir:'la ventana',perder:'el autobús',encontrar:'un buen apartamento',ayudar:'a los vecinos',cantar:'en la iglesia',bailar:'salsa',aprender:'algo nuevo'};
const MARK={pres:[['','normalmente'],['Todos los días,',''],['Los fines de semana,','']],
pret:[['Ayer,',''],['Anoche,',''],['La semana pasada,',''],['El sábado pasado,','']],
imp:[['Antes,','siempre'],['En esa época,','normalmente'],['Hace años,','a menudo']],
fut:[['Mañana,',''],['La próxima semana,',''],['El año que viene,','']],
cond:[['Con más dinero,',''],['Con más tiempo,',''],['En ese caso,','']],
subj:[['Mi mamá quiere que',''],['Es importante que',''],['Ojalá que','']]};
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function conjSentence(inf,t,p,seed){
  if(!TPL[inf])return null;const ms=MARK[t];const m=ms[(seed??Math.floor(Math.random()*ms.length))%ms.length];
  const parts=[m[0],SUBJ[p],m[1],'___',TPL[inf]].filter(Boolean);return cap(parts.join(' '))+'.';
}

/* Preterite vs imperfect bank */
const PVI=[
['Ayer yo ___ tres horas en la biblioteca.','estudiar',0,'pret','lim',-1.0],
['Cuando era niño, yo ___ al fútbol todos los sábados.','jugar',0,'imp','hab',-1.2],
['Anoche nosotros ___ en un restaurante mexicano.','comer',3,'pret','comp',-1.3],
['Mi abuela siempre ___ tortillas los domingos.','hacer',2,'imp','hab',-1.0],
['Eran las diez de la noche cuando ella ___.','llegar',2,'pret','int',-0.3],
['Yo ___ la tele cuando sonó el teléfono.','ver',0,'imp','bg',-0.2],
['De pequeños, mis primos ___ en Puerto Rico.','vivir',4,'imp','hab',-0.8],
['El sábado pasado ellos ___ a la playa.','ir',4,'pret','comp',-1.1],
['La casa ___ grande y tenía un jardín bonito.','ser',2,'imp','desc',-0.7],
['Esta mañana me levanté, ___ un café y salí de casa.','tomar',0,'pret','seq',-0.5],
['Mientras tú ___, yo cocinaba la cena.','limpiar',1,'imp','simul',0.0],
['Nosotros ___ en Alemania por dos años.','vivir',3,'pret','lim',0.3],
['Cuando salimos del cine, ___ mucho frío.','hacer',2,'imp','desc',0.2],
['Ella ___ veinte años cuando se mudó a Atlanta.','tener',2,'imp','time',0.0],
['Ayer por fin yo ___ a la familia de mi novia.','conocer',0,'pret','meaning',0.6],
['Yo ya ___ a su hermano; éramos amigos de la escuela.','conocer',0,'imp','meaning',0.9],
['Ellos ___ la verdad ayer, cuando leyeron la carta.','saber',4,'pret','meaning',1.0],
['Traté de abrir la puerta, pero no ___.','poder',0,'pret','meaning',1.1],
['Todos los veranos, nosotros ___ a la casa de mis tíos.','ir',3,'imp','hab',-0.9],
['De repente, el perro ___ a ladrar.','empezar',2,'pret','start',0.2],
['El niño ___ cansado, así que se durmió temprano.','estar',2,'imp','desc',0.1],
['Yo ___ esa película tres veces el año pasado.','ver',0,'pret','lim',-0.2],
['Mi papá ___ en la Fuerza Aérea durante veinte años.','trabajar',2,'pret','lim',0.5],
['___ la una de la tarde cuando terminamos.','ser',2,'imp','time',0.2],
['Cuando yo ___ en la base, siempre comía en el comedor.','vivir',0,'imp','hab',0.0],
['Ella ___ la puerta, entró y se sentó.','abrir',2,'pret','seq',-0.4],
['Los niños ___ en el parque cuando empezó a llover.','jugar',4,'imp','bg',-0.1],
['Nosotros ___ muy felices en esa época.','ser',3,'imp','desc',0.3],
['El concierto ___ a las ocho y terminó a las once.','empezar',2,'pret','start',-0.2],
['Ayer mi mamá me ___ por teléfono dos veces.','llamar',2,'pret','lim',-0.6],
['Antes yo no ___ hablar español, pero ahora sé un poco.','saber',0,'imp','meaning',0.7],
['La semana pasada ellos ___ una fiesta para mi cumpleaños.','hacer',4,'pret','comp',-0.7],
['Mientras ella ___, él llegó con flores.','cocinar',2,'imp','bg',0.1],
['El hotel ___ cerca de la playa y tenía piscina.','estar',2,'imp','desc',-0.1],
['En 2019, yo ___ a México por primera vez.','viajar',0,'pret','comp',-0.4],
['Cada mañana mi abuelo ___ el periódico en el patio.','leer',2,'imp','hab',-0.5],
['Esa noche no ___ nada porque había mucho ruido.','dormir',3,'pret','comp',0.6],
['Ayer ella me ___ que estaba enferma.','decir',2,'pret','comp',0.4],
['Hacía sol y los pájaros ___.','cantar',4,'imp','desc',0.4],
['Cuando entré, todos ___ y nadie me vio.','hablar',4,'imp','bg',0.3]
];
const RULES={
lim:'Preterite: the action has a clear limit, like a set number of times or a closed span of time ("tres horas", "por dos años").',
hab:'Imperfect: a repeated or habitual action in the past (English "used to" or "would"). Clues: siempre, todos los..., cada, de niño.',
comp:'Preterite: one completed action at a specific point in the past (ayer, anoche, el sábado pasado, en 2019).',
seq:'Preterite: a chain of events, one after another, that moves the story forward.',
int:'Preterite: the action that interrupts something already in progress.',
bg:'Imperfect: the action that was already in progress (the background) when something else happened.',
simul:'Imperfect: two actions going on at the same time, often joined by "mientras".',
desc:'Imperfect: describing people, places, weather, feelings, or how things were.',
time:'Imperfect: clock time and age in the past (era la una, tenía veinte años).',
start:'Preterite: the start or end of an action (empezó, terminó), often with "de repente".',
meaning:'Some verbs shift meaning: conocí = I met, conocía = I knew; supe = I found out, sabía = I knew; no pude = I tried and failed.'
};

/* Grammar */
const GRAM=[
['Yo ___ de Georgia.',['soy','estoy','tengo','hay'],-1.6,'Ser for origin.'],
['Ella ___ cansada hoy.',['está','es','tiene','va'],-1.3,'Estar for temporary states and feelings.'],
['___ libro es interesante.',['El','La','Los','Las'],-1.6,'Libro is masculine singular.'],
['___ casa es grande.',['La','El','Los','Un'],-1.6,'Casa is feminine singular.'],
['Me ___ la música latina.',['gusta','gustan','gusto','gustas'],-1.0,'Gustar agrees with the thing liked: la música is singular.'],
['Me ___ los tacos.',['gustan','gusta','gusto','gustamos'],-0.9,'Los tacos is plural, so gustan.'],
['¿Cuántos años ___ tú?',['tienes','eres','estás','haces'],-1.3,'Age uses tener.'],
['___ muchas personas en la fiesta.',['Hay','Es','Está','Tiene'],-1.1,'Hay means "there is / there are".'],
['Las chicas son ___.',['simpáticas','simpático','simpáticos','simpática'],-1.2,'Adjectives match gender and number.'],
['Voy ___ comer ahora.',['a','de','en','por'],-0.6,'Ir a + infinitive talks about the near future.'],
['¿Dónde ___ el baño?',['está','es','hay','son'],-0.9,'Estar for the location of a specific thing.'],
['La fiesta ___ en mi casa.',['es','está','hay','tiene'],0.6,'Events use ser for where they take place.'],
['Compré flores ___ mi mamá.',['para','por','a','de'],-0.3,'Para marks the recipient.'],
['Gracias ___ tu ayuda.',['por','para','de','a'],-0.4,'Gracias por: thanks for.'],
['Caminamos ___ el parque.',['por','para','en','a'],0.2,'Por means through or around.'],
['¿El libro? Sí, ___ compré ayer.',['lo','la','le','me'],0.0,'Direct object, masculine: lo.'],
['A mi hermana ___ doy un regalo.',['le','la','lo','les'],0.3,'Indirect object (to her): le.'],
['¿Las llaves? No ___ encuentro.',['las','les','los','la'],0.0,'Direct object, feminine plural: las.'],
['Estoy ___ español ahora mismo.',['hablando','hablado','hablar','hablo'],-0.6,'Estar + gerund for an action in progress.'],
['Ya ___ comido.',['he','ha','has','hay'],0.1,'Present perfect with yo: he + participle.'],
['Ella es ___ alta ___ su hermano.',['más / que','más / de','tan / que','muy / que'],-0.2,'Comparisons: más ... que.'],
['¿___ ayudarme, por favor?',['Puedes','Puedo','Pueden','Podemos'],-0.8,'You are asking the other person: tú puedes.'],
['Quiero que tú ___ conmigo.',['vengas','vienes','venir','vendrás'],0.6,'Querer que + different subject takes the subjunctive.'],
['Espero que ellos ___ bien.',['estén','están','estar','estuvieron'],0.7,'Wishes with esperar que take the subjunctive.'],
['Creo que ella ___ razón.',['tiene','tenga','tener','tuviera'],0.9,'Affirmative creer que takes the indicative.'],
['No creo que él ___ la verdad.',['diga','dice','decir','dijo'],1.0,'Doubt (no creo que) takes the subjunctive.'],
['Cuando ___ a casa, te llamo.',['llegue','llego','llegar','llegaré'],1.2,'Cuando about a future moment takes the subjunctive.'],
['Busco un apartamento que ___ barato.',['sea','es','está','será'],1.2,'Describing something not yet found takes the subjunctive.'],
['Es importante que nosotros ___ temprano.',['lleguemos','llegamos','llegar','llegaremos'],0.7,'Es importante que takes the subjunctive.'],
['Si tengo tiempo, ___ al gimnasio.',['iré','iría','fuera','iba'],0.5,'Real condition: si + present, then future.'],
['¿Se lo diste? Sí, ___ di.',['se lo','le lo','lo le','se le'],1.0,'Le becomes se before lo.'],
['Hace dos años que ___ aquí.',['vivo','viví','vivía','viviré'],0.8,'Hace + time + que + present for something still going on.'],
['Si ___ más dinero, viajaría por el mundo.',['tuviera','tengo','tendría','tenga'],1.5,'Hypothetical: si + imperfect subjunctive, then conditional.'],
['Ojalá que ___ buen tiempo mañana.',['haga','hace','hará','hizo'],1.0,'Ojalá takes the subjunctive.'],
['Me alegré de que ___ a la fiesta.',['vinieras','vengas','vienes','viniste'],1.8,'Past emotion trigger takes the imperfect subjunctive.'],
['Si hubiera estudiado, ___ el examen.',['habría aprobado','aprobaría','aprobé','había aprobado'],2.0,'Past hypothetical: pluperfect subjunctive, then conditional perfect.'],
['Aunque ___ mañana, iremos a la playa.',['llueva','llueve','llovió','lloverá'],1.6,'Aunque meaning "even if" takes the subjunctive.'],
['Le pedí que me ___ con la mudanza.',['ayudara','ayuda','ayude','ayudaría'],1.7,'Past request trigger takes the imperfect subjunctive.'],
['Actúa como si ___ el jefe.',['fuera','es','sea','será'],1.7,'Como si always takes the imperfect subjunctive.'],
['Mi hermano y yo ___ altos.',['somos','son','estamos','sois'],-1.2,'Mi hermano y yo = nosotros.'],
['Los domingos ___ a misa.',['vamos','fuimos','iremos','íbamos'],-0.7,'Habitual present action.']
];

/* Vocabulary */
const VOCAB_RAW=`hola|hello|1;gracias|thank you|1;por favor|please|1;casa|house|1;agua|water|1;comida|food|1;familia|family|1;madre|mother|1;padre|father|1;hermano|brother|1;hermana|sister|1;hijo|son|1;hija|daughter|1;amigo|friend|1;perro|dog|1;gato|cat|1;libro|book|1;mesa|table|1;silla|chair|1;puerta|door|1;ventana|window|1;día|day|1;noche|night|1;hoy|today|1;ayer|yesterday|1;semana|week|1;mes|month|1;año|year|1;hora|hour|1;ciudad|city|1;país|country|1;calle|street|1;coche|car|1;trabajo|work / job|1;escuela|school|1;dinero|money|1;nombre|name|1;hombre|man|1;mujer|woman|1;niño|boy / child|1;grande|big|1;pequeño|small|1;bueno|good|1;malo|bad|1;nuevo|new|1;viejo|old|1;bonito|pretty|1;feliz|happy|1;triste|sad|1;rojo|red|1;azul|blue|1;verde|green|1;blanco|white|1;negro|black|1;pan|bread|1;leche|milk|1;carne|meat|1;pollo|chicken|1;fruta|fruit|1;mucho|a lot|1;poco|a little|1;siempre|always|1;nunca|never|1;aquí|here|1;ahora|now|1;también|also|1;muy|very|1;pero|but|1;porque|because|1;cuando|when|1;dónde|where|1;quién|who|1;
cocina|kitchen|2;baño|bathroom|2;dormitorio|bedroom|2;ropa|clothes|2;zapatos|shoes|2;tienda|store|2;mercado|market|2;iglesia|church|2;playa|beach|2;montaña|mountain|2;río|river|2;lluvia|rain|2;nieve|snow|2;cuerpo|body|2;cabeza|head|2;mano|hand|2;corazón|heart|2;médico|doctor|2;enfermo|sick|2;cansado|tired|2;hambre|hunger|2;sed|thirst|2;abuelo|grandfather|2;abuela|grandmother|2;tío|uncle|2;tía|aunt|2;primo|cousin|2;novia|girlfriend|2;esposa|wife|2;vecino|neighbor|2;cumpleaños|birthday|2;regalo|gift|2;fiesta|party|2;viaje|trip|2;avión|airplane|2;boleto|ticket|2;llave|key|2;pregunta|question|2;respuesta|answer|2;idioma|language|2;palabra|word|2;fácil|easy|2;difícil|difficult|2;rápido|fast|2;lento|slow|2;caro|expensive|2;barato|cheap|2;temprano|early|2;cerca|near|2;lejos|far|2;antes|before|2;después|after|2;todavía|still / yet|2;ya|already|2;juntos|together|2;mejor|better|2;peor|worse|2;preocupado|worried|2;ocupado|busy|2;suegra|mother in law|2;despacio|slowly|2;
sin embargo|however|3;por eso|that's why|3;aunque|although|3;mientras|while|3;de repente|suddenly|3;por fin|finally|3;a menudo|often|3;a veces|sometimes|3;además|besides|3;salud|health|3;ley|law|3;empresa|company|3;sueldo|salary|3;mudanza|move (relocation)|3;alquiler|rent|3;cita|appointment / date|3;boda|wedding|3;orgullo|pride|3;vergüenza|embarrassment|3;confianza|trust|3;recuerdo|memory|3;consejo|advice|3;costumbre|custom / habit|3;ruido|noise|3;herramienta|tool|3;reto|challenge|3;lograr|to achieve|3;mejorar|to improve|3;olvidar|to forget|3;quedarse|to stay|3;darse cuenta|to realize|3;acostumbrarse|to get used to|3;enojarse|to get angry|3;extrañar|to miss (someone)|3;parecer|to seem|3;conseguir|to get / obtain|3;dejar|to leave / let|3;sentirse|to feel|3;acordarse|to remember|3;preocuparse|to worry|3;aprovechar|to make the most of|3;agradecer|to be grateful for|3;sabroso|tasty|3;orgulloso|proud|3;amable|kind|3;cariñoso|affectionate|3;apenas|barely|3;
desafío|challenge|4;amenaza|threat|4;despliegue|deployment|4;madrugada|early morning hours|4;agotamiento|exhaustion|4;sobremesa|after meal conversation|4;malentendido|misunderstanding|4;añoranza|longing|4;desempeño|performance|4;jerarquía|hierarchy|4;imprescindible|essential|4;agobiado|overwhelmed|4;ponerse de acuerdo|to agree|4;echar de menos|to miss|4;a pesar de|despite|4;en cuanto|as soon as|4;de hecho|in fact|4;por lo tanto|therefore|4;a lo mejor|maybe|4;tener en cuenta|to keep in mind|4;llevarse bien|to get along|4;hacer falta|to be needed|4;soportar|to put up with|4;desenvolverse|to get by|4;comprometerse|to commit|4`;
const VOCAB=VOCAB_RAW.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const [es,en,l]=s.split('|');return {es,en,l:+l};});
const LVLD={1:-1.5,2:-0.5,3:0.5,4:1.4};
const LISTD={1:-1.3,2:-0.3,3:0.7,4:1.5};

/* text helpers */
const stripAcc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const normTxt=s=>String(s).toLowerCase().replace(/[¿?¡!.,;:"“”()]/g,' ').replace(/\s+/g,' ').trim();
const dropArt=s=>s.replace(/^(el|la|los|las|un|una)\s+/,'');
function words(s){return normTxt(s).split(' ').filter(Boolean);}
function lcs(a,b){const m=a.length,n=b.length,d=Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=a[i-1]===b[j-1]?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);return d[m][n];}

/* ===== PERSONAL CONTENT LAYER: Colombian Spanish ===== */
const TOPICS={fam:'Emily & Family',music:'Music',faith:'Faith',af:'Air Force',you:'Talk Like You',core:'Everyday'};

const TPLT={};
const TPL2={trabajar:['en la base','af'],arreglar:['la red','af'],reiniciar:['el computador','af'],llegar:['temprano a la base','af'],
 grabar:['una canción nueva','music'],componer:['una canción','music'],mezclar:['la pista','music'],escribir:['la letra de una canción','music'],escuchar:['música colombiana','music'],cantar:['en el coro','music'],
 rezar:['por la familia','faith'],orar:['en silencio','faith'],prender:['una vela','faith'],ir:['a la Divina Liturgia','faith'],leer:['los salmos','faith'],
 cenar:['con la familia de Emily','fam'],llamar:['a Emily','fam'],extrañar:['a la familia','fam'],comer:['arepas con la familia','fam'],hablar:['español con sus papás','fam'],celebrar:['el cumpleaños de Emily','fam'],traer:['flores para su mamá','fam'],
 dormir:['ocho horas','core'],salir:'con amigos',correr:['en el parque','core'],tomar:['un tinto','core']};
for(const k in TPL2){if(Array.isArray(TPL2[k])&&VERBS[k]){TPL[k]=TPL2[k][0];TPLT[k]=TPL2[k][1];}}
for(const k in TPL)if(!TPLT[k])TPLT[k]='core';

const RETAG={suegra:'fam',novia:'fam',boda:'fam',sobremesa:'fam',extrañar:'fam',esposa:'fam',abuela:'fam',abuelo:'fam',tío:'fam',tía:'fam',primo:'fam',despliegue:'af',jerarquía:'af',desempeño:'af',iglesia:'faith',madrugada:'music',añoranza:'music',desafío:'af'};
VOCAB.forEach(w=>w.t=RETAG[w.es]||'core');
const VOCAB2=`suegro|father in law|2|fam;cuñado|brother in law|2|fam;el anillo|ring|2|fam;casarse|to get married|2|fam;la cena|dinner|1|fam;el almuerzo|lunch|1|fam;¡buen provecho!|enjoy your meal|2|fam;mi amor|my love|1|fam;los papás|parents|1|fam;invitar|to invite|2|fam;la arepa|arepa (corn cake)|1|fam;el ajiaco|ajiaco (Bogotá soup)|3|fam;la bandeja paisa|Antioquia platter|3|fam;sentirse en casa|to feel at home|3|fam;pedir la mano|to ask for her hand|4|fam;el yerno|son in law|3|fam;consentir|to pamper / spoil|3|fam;mijo|my son (affectionate)|2|fam;
la canción|song|1|music;la letra|lyrics|2|music;el ritmo|rhythm|2|music;la pista|track / beat|3|music;el coro|chorus / hook|2|music;la estrofa|verse|3|music;grabar|to record|2|music;el estudio|studio|1|music;el micrófono|microphone|1|music;la voz|voice|1|music;la melodía|melody|2|music;componer|to compose|3|music;lanzar|to release|3|music;el oyente|listener|3|music;la mezcla|mix|3|music;la rima|rhyme|2|music;el desamor|heartbreak|4|music;el insomnio|insomnia|3|music;ahogarse|to drown|3|music;la cicatriz|scar|3|music;el eco|echo|3|music;el fantasma|ghost|2|music;la tormenta|storm|2|music;el desvelo|sleeplessness|4|music;la sudadera|hoodie|3|music;
Dios|God|1|faith;rezar|to pray|2|faith;la oración|prayer|2|faith;la Divina Liturgia|the Divine Liturgy|3|faith;el sacerdote|priest|2|faith;el santo|saint|2|faith;el ícono|icon|2|faith;la vela|candle|2|faith;la fe|faith|1|faith;la esperanza|hope|2|faith;el perdón|forgiveness|2|faith;perdonar|to forgive|2|faith;la gracia|grace|3|faith;el alma|soul|2|faith;la cruz|cross|2|faith;bendecir|to bless|3|faith;la bendición|blessing|2|faith;la Eucaristía|the Eucharist|3|faith;el arcángel|archangel|4|faith;ayunar|to fast|3|faith;la Pascua|Pascha / Easter|3|faith;Señor, ten piedad|Lord, have mercy|2|faith;si Dios quiere|God willing|2|faith;gracias a Dios|thank God|1|faith;el salmo|psalm|3|faith;
la base|base|1|af;el turno|shift|2|af;la Fuerza Aérea|Air Force|1|af;el uniforme|uniform|1|af;el entrenamiento|training|2|af;la red|network|2|af;la contraseña|password|2|af;el computador|computer (Colombia)|1|af;el portátil|laptop|2|af;reiniciar|to restart|3|af;la impresora|printer|2|af;el usuario|user|2|af;la cuenta|account|2|af;el jefe|boss|1|af;el sargento|sergeant|2|af;el ascenso|promotion|3|af;la misión|mission|1|af;arreglar|to fix|2|af;el teclado|keyboard|2|af;la pantalla|screen|2|af;conectar|to connect|2|af;descargar|to download|3|af;actualizar|to update|3|af;la falla|outage / fault|4|af;el soporte técnico|tech support|3|af;el servidor|server|3|af;estar de turno|to be on shift|3|af;
chévere|cool|2|core;bacano|awesome|2|core;parce|buddy|2|core;¿qué más?|what's up?|1|core;¡qué pena!|sorry / how embarrassing|2|core;de una|for sure / right away|2|core;listo|okay / deal|1|core;regálame|can I get (ordering)|3|core;el tinto|black coffee|2|core;la plata|money|2|core;la vaina|thing / stuff|3|core;berraco|tough / impressive|4|core;juicioso|diligent|3|core;rumbear|to party|3|core;camellar|to work hard|4|core;estar mamado|to be exhausted|4|core;a la orden|at your service|2|core;con mucho gusto|my pleasure|1|core;¿sí o qué?|right?|3|core`;
VOCAB2.split(';').map(s=>s.trim()).filter(Boolean).forEach(s=>{const [es,en,l,t]=s.split('|');if(!VOCAB.some(w=>w.es===es))VOCAB.push({es,en,l:+l,t});});

const SENT2=`¿Qué más? ¿Cómo estás?|What's up? How are you?|1|core;Hablo un poco de español.|I speak a little Spanish.|1|core;¿Me lo puede repetir, por favor?|Can you repeat that for me, please?|1|core;Mucho gusto, señora.|Nice to meet you, ma'am.|1|fam;¡Qué rica está la comida!|The food is so good!|1|fam;Te amo, mi amor.|I love you, my love.|1|fam;Trabajo en la Fuerza Aérea.|I work in the Air Force.|1|af;Hoy estoy de turno.|Today I'm on shift.|1|af;La red no funciona.|The network isn't working.|1|af;Hago música por la noche.|I make music at night.|1|music;Escucha mi canción nueva.|Listen to my new song.|1|music;Voy a la iglesia los domingos.|I go to church on Sundays.|1|faith;Gracias a Dios por todo.|Thank God for everything.|1|faith;Rezo todas las noches.|I pray every night.|1|faith;
Estoy aprendiendo español para hablar con tu familia.|I'm learning Spanish to talk with your family.|2|fam;Ayer cenamos en la casa de sus papás.|Yesterday we had dinner at her parents' house.|2|fam;Su mamá cocinó arepas y estaban deliciosas.|Her mom made arepas and they were delicious.|2|fam;Señor, ¿usted quiere un tinto?|Sir, would you like a coffee?|2|fam;Mi trabajo es arreglar computadores y redes.|My job is fixing computers and networks.|2|af;Ayer reinicié el servidor tres veces.|Yesterday I restarted the server three times.|2|af;Cuando estaba desplegado, extrañaba mucho a mi novia.|When I was deployed, I really missed my girlfriend.|2|af;¿Ya intentó apagar y prender el computador?|Did you already try turning the computer off and on?|2|af;Anoche grabé el coro de una canción nueva.|Last night I recorded the hook of a new song.|2|music;Cuando era niño, escuchaba música todo el tiempo.|When I was a kid, I listened to music all the time.|2|music;Escribo canciones sobre el amor y la fe.|I write songs about love and faith.|2|music;El domingo pasado fuimos juntos a la Divina Liturgia.|Last Sunday we went to the Divine Liturgy together.|2|faith;Prendí una vela y recé por mi familia.|I lit a candle and prayed for my family.|2|faith;Señor, ten piedad de mí.|Lord, have mercy on me.|2|faith;Qué pena, llegué tarde por el tráfico.|Sorry, I got here late because of traffic.|2|core;
Me alegra mucho que ustedes me reciban en su casa.|I'm really glad you all welcome me into your home.|3|fam;Espero que sus papás estén orgullosos de nosotros.|I hope her parents are proud of us.|3|fam;Si Dios quiere, nos casaremos pronto.|God willing, we'll get married soon.|3|fam;Estaba trabajando cuando se cayó la red.|I was working when the network went down.|3|af;Es importante que todos cambien la contraseña hoy.|It's important that everyone change their password today.|3|af;Durante el despliegue, aprendí a confiar en Dios.|During deployment, I learned to trust God.|3|af;Estaba escribiendo la letra cuando se me ocurrió el coro.|I was writing the lyrics when the hook came to me.|3|music;Quiero que la gente sienta lo que siento cuando canto.|I want people to feel what I feel when I sing.|3|music;No podía dormir, así que me puse a escribir.|I couldn't sleep, so I started writing.|3|music;Aunque estaba lejos de la iglesia, nunca dejé de rezar.|Even though I was far from church, I never stopped praying.|3|faith;Me cuesta entender cuando hablan muy rápido.|It's hard for me to understand when people talk really fast.|3|core;
Si me hubieras dicho que venían tus tíos, habría traído algo.|If you had told me your uncles were coming, I would have brought something.|4|fam;Le quiero pedir la mano de su hija con todo respeto.|With all respect, I'd like to ask for your daughter's hand.|4|fam;En cuanto termine el turno, te llamo.|As soon as my shift ends, I'll call you.|4|af;Ojalá no se caiga el sistema durante la inspección.|Hopefully the system doesn't go down during the inspection.|4|af;Por mucho que lo intente, no logro terminar esta estrofa.|No matter how hard I try, I can't finish this verse.|4|music;Le pedí al ingeniero que mezclara mi voz más baja.|I asked the engineer to mix my vocal lower.|4|music;Me quedé en silencio hasta que sentí paz en el alma.|I stayed in silence until I felt peace in my soul.|4|faith;Echo de menos la Liturgia cuando estoy lejos de casa.|I miss the Liturgy when I'm away from home.|4|faith`;
const SENT=SENT2.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const [es,en,l,t]=s.split('|');return {es,en,l:+l,t};});

PVI.forEach(x=>{if(!x[6])x[6]='core';});
PVI.push(
['Cuando estaba desplegado, yo ___ a Emily todas las noches.','llamar',0,'imp','hab',-0.6,'af'],
['Durante el despliegue siempre ___ mucho calor.','hacer',2,'imp','hab',-0.4,'af'],
['Ayer yo ___ el servidor tres veces.','reiniciar',0,'pret','lim',-0.5,'af'],
['Yo ___ un ticket cuando el sargento me llamó.','arreglar',0,'imp','bg',0.0,'af'],
['Anoche yo ___ el coro de una canción nueva.','grabar',0,'pret','comp',-1.0,'music'],
['Cuando era niño, yo ___ canciones en mi cuarto.','escribir',0,'imp','hab',-0.7,'music'],
['Yo ___ la letra cuando se me ocurrió el coro.','escribir',0,'imp','bg',0.1,'music'],
['La canción ___ triste, pero tenía esperanza al final.','ser',2,'imp','desc',0.0,'music'],
['El ingeniero ___ la pista en dos horas.','mezclar',2,'pret','lim',-0.2,'music'],
['El domingo pasado nosotros ___ a la Divina Liturgia.','ir',3,'pret','comp',-1.1,'faith'],
['La abuela de Emily ___ todas las noches antes de dormir.','rezar',2,'imp','hab',-0.6,'faith'],
['Durante el despliegue, yo ___ todas las noches aunque no había sacerdote.','orar',0,'imp','hab',-0.2,'faith'],
['Mientras el coro ___, yo prendí una vela.','cantar',2,'imp','bg',0.2,'faith'],
['Ese domingo yo ___ la Eucaristía después de muchos meses.','recibir',0,'pret','comp',0.0,'faith'],
['Ayer yo ___ a los papás de Emily por primera vez.','conocer',0,'pret','meaning',0.5,'fam'],
['Su mamá ___ arepas mientras nosotros hablábamos.','cocinar',2,'imp','simul',0.0,'fam'],
['La casa ___ llena de fotos y olía a café.','estar',2,'imp','desc',-0.2,'fam'],
['Su papá me ___ un tinto y nos sentamos a hablar.','dar',2,'pret','seq',-0.3,'fam'],
['Cuando Emily ___ niña, vivía cerca del mar.','ser',2,'imp','desc',-0.4,'fam'],
['Nosotros ___ en la sobremesa hasta la medianoche.','hablar',3,'pret','lim',0.4,'fam'],
['Yo ___ nervioso, pero su familia fue muy amable.','estar',0,'imp','desc',0.2,'fam']
);

GRAM.forEach(g=>{if(!g[4])g[4]='core';});
GRAM.push(
['Señor, ¿___ quiere un tinto?',['usted','tú','vos','ustedes'],-0.5,'With elders and in laws, Colombians usually use usted.','fam'],
['¿Me ___ un tinto, por favor?',['regala','regalas','regalo','regalan'],0.4,'In Colombia, "¿me regala...?" is the polite way to order something (usted form).','core'],
['Emily y yo ___ a la iglesia juntos.',['vamos','van','va','voy'],-1.2,'Emily y yo = nosotros.','fam'],
['Ustedes ___ muy amables.',['son','están','es','somos'],-0.8,'Ustedes takes the ellos form. Colombia uses ustedes for every plural "you".','fam'],
['Necesito que usted ___ el computador.',['reinicie','reinicia','reiniciar','reiniciará'],0.8,'Necesitar que + another person takes the subjunctive.','af'],
['Rezo ___ mi familia.',['por','para','a','de'],-0.2,'Rezar por: pray for someone.','faith'],
['Escribí esta canción ___ ti.',['para','por','de','en'],0.0,'Para marks who it is meant for.','music'],
['Mi sargento quiere que yo ___ el examen.',['tome','tomo','tomar','tomé'],0.7,'Querer que + different subject takes the subjunctive.','af'],
['Cuando ___ la canción, te la mando.',['termine','termino','terminar','terminé'],1.1,'Cuando about something that has not happened yet takes the subjunctive.','music'],
['Ojalá que Dios ___ a tu familia.',['bendiga','bendice','bendecir','bendijo'],1.0,'Ojalá takes the subjunctive.','faith']
);

const PHRASES_RAW=`Hey! What's up?|¡Hola! ¿Qué más?|¿Qué más? is the classic Colombian "what's up".|core;For sure.|¡De una!|Means yes, right now, no hesitation.|core;Bet.|Listo.|Your all purpose "okay, deal".|core;That's fire.|¡Qué bacano!|Bacano is very Colombian for awesome.|music;I'm exhausted.|Estoy mamado.|Casual. Use with friends, not with her parents.|core;No worries.|Tranquilo, no pasa nada.|Calm, friendly reassurance.|core;My bad.|Qué pena.|Also works as "excuse me".|core;Real talk...|Hablando en serio...|Use before saying something honest.|core;It is what it is.|Es lo que hay.|Same energy as English.|core;I got you.|Cuente conmigo.|Usted form, respectful. With friends: cuenta conmigo.|core;Hit me up.|Escríbeme.|Literally "write me".|core;I'm locked in.|Estoy enfocado.|Focused, dialed in.|core;Lowkey I'm nervous.|La verdad, estoy un poco nervioso.|"La verdad" softens an honest admission.|fam;No way!|¡No puede ser!|Surprise or disbelief.|core;Let's go!|¡Dale!|Hype or agreement.|core;Can you say that slower?|¿Me lo puede repetir más despacio?|Your most useful survival line.|core;How do you say...?|¿Cómo se dice...?|Ask this a lot. People love helping.|core;Nice to meet you, sir.|Mucho gusto, señor.|Firm handshake, eye contact.|fam;Thank you for having me.|Gracias por recibirme en su casa.|Huge points with her parents.|fam;The food is amazing.|¡Qué rico! Está deliciosa.|Compliment the cook. Always.|fam;Enjoy your meal.|¡Buen provecho!|Said when someone starts eating.|fam;My pleasure.|Con mucho gusto.|Colombians say this constantly.|fam;Can I get a coffee?|¿Me regala un tinto?|Tinto = black coffee in Colombia.|core;I love your daughter very much.|Quiero mucho a su hija.|Respectful usted form.|fam;I love you.|Te amo.|Deep, serious love.|fam;I miss you.|Te extraño.|Colombia uses extrañar more than echar de menos.|fam;Good night, my love.|Buenas noches, mi amor.|Your nightly line.|fam;I'm learning Spanish for your family.|Estoy aprendiendo español por tu familia.|Por = because of / for the sake of.|fam;I'm in the Air Force.|Estoy en la Fuerza Aérea.|Estar en for where you serve.|af;I fix computers and networks.|Arreglo computadores y redes.|Colombians say el computador.|af;I'm on shift.|Estoy de turno.|Turno = shift.|af;Let me take a look.|Déjeme revisar.|Usted form for users and officers.|af;Did you try restarting it?|¿Ya intentó reiniciarlo?|The classic help desk line.|af;The network is down.|La red está caída.|Caída = down.|af;I'll be there in five.|Llego en cinco.|Short and direct.|af;I make music as Empathik.|Hago música como Empathik.|Your intro line.|music;I'm working on a new song.|Estoy trabajando en una canción nueva.|Nueva after the noun.|music;Check out my new track.|Escucha mi canción nueva.|Command with tú.|music;I couldn't sleep, so I wrote.|No podía dormir, así que escribí.|Imperfect for the state, preterite for the action.|music;God willing.|Si Dios quiere.|Used all the time in Colombia.|faith;Glory to God.|¡Gloria a Dios!|Praise.|faith;Thank God.|Gracias a Dios.|Relief or gratitude.|faith;Pray for me.|Rece por mí.|Usted form for elders and priests. Friends: reza por mí.|faith;Lord, have mercy.|Señor, ten piedad.|The Jesus Prayer energy.|faith;God bless you.|Que Dios te bendiga.|Abuelas say this to everyone.|faith;See you at Liturgy.|Nos vemos en la Liturgia.|Nos vemos = see you.|faith`;
const PHRASES=PHRASES_RAW.split(';').map(s=>s.trim()).filter(Boolean).map(s=>{const [en,es,note,t]=s.split('|');return {en,es,note,t};});

const BARS=[
['Tu número sigue guardado en mi cel','Por si un día me llamas, yo sigo fiel','Your number is still saved in my phone / In case you call one day, I stay faithful'],
['Le di todo a Dios, pero el dolor no se va','Cada noche lo mismo, y el sueño no está','I gave it all to God, but the pain won’t leave / Every night the same, and sleep isn’t there'],
['Me ahogo en silencio, nadie me escucha','Sonrío por fuera, por dentro la lucha','I’m drowning in silence, nobody hears me / I smile on the outside, inside the fight'],
['Te deseo lo mejor, aunque me hiciste mal','Que Dios te bendiga, que encuentres tu paz','I wish you the best, even though you hurt me / May God bless you, may you find your peace'],
['Construí estas paredes de vidrio y de miedo','Para no caer de nuevo, pero aquí me quedo','I built these walls out of glass and fear / So I won’t fall again, but here I stay'],
['Señor, ten piedad de mi corazón','Lo dejo en tus manos, sin explicación','Lord, have mercy on my heart / I leave it in your hands, no explanation'],
['Antes eras mi calma, ahora soy la tormenta','Me miro en el espejo y nadie se da cuenta','You used to be my calm, now I’m the storm / I look in the mirror and nobody notices'],
['Creo que quiero amar otra vez','Mis mañanas son mejores desde que te encontré','I think I wanna love again / My mornings are better since I found you'],
['Si te llega esta canción algún día','Que sepas que te perdono todavía','If this song ever reaches you / Know that I still forgive you'],
['Cada día era una prueba que yo no pasaba','Le hablaba a la luna y nadie contestaba','Every day was a test I didn’t pass / I talked to the moon and no one answered'],
['Me dijiste que me amabas, no sabías qué era amar','Ahora cuento las noches y no puedo descansar','You told me you loved me, you didn’t know what love was / Now I count the nights and I can’t rest'],
['Hasta Jesús lloró, ¿por qué no voy a llorar?','Le entrego mis heridas y aprendo a sanar','Even Jesus wept, so why wouldn’t I cry? / I hand Him my wounds and I learn to heal']
];

const STORY=[
{id:'cena',title:'La primera cena',sub:'Meeting Emily’s parents',t:'fam',lvl:'A2',beats:[
['n','Era viernes por la noche. Emily y yo llegamos a la casa de sus papás a las siete.','It was Friday night. Emily and I got to her parents’ house at seven.'],
['n','Yo estaba nervioso. La casa olía a café y a comida casera.','I was nervous. The house smelled like coffee and home cooking.'],
['x','Su mamá nos ___ en la puerta con un abrazo.','recibir',2,'pret','comp'],
['s','Her dad shakes your hand. What do you say?',['Mucho gusto, señor. Gracias por recibirme.','¿Qué más, parce?','Te amo, señor.','Estoy mamado.'],'With her dad, keep it respectful with usted. Save parce for your boys.'],
['n','Nos sentamos a la mesa. Su mamá había cocinado ajiaco, una sopa típica de Bogotá.','We sat down at the table. Her mom had made ajiaco, a classic soup from Bogotá.'],
['q','¿Qué cocinó la mamá de Emily?',['Ajiaco','Arepas','Bandeja paisa','Tacos'],'Ajiaco, the Bogotá soup with chicken, potatoes, and corn.'],
['x','Mientras comíamos, su papá ___ de su juventud en Colombia.','hablar',2,'imp','simul'],
['s','Her mom offers you more soup. You want it.',['¡Sí, con mucho gusto! Está deliciosa.','Sí, dame más.','No, qué asco.','Listo, parce.'],'"Con mucho gusto" plus a compliment wins the room. "Dame" is too blunt with her mom.'],
['n','Después de la cena hubo sobremesa. Hablamos hasta la medianoche.','After dinner there was sobremesa. We talked until midnight.'],
['q','¿Qué es la sobremesa?',['Staying at the table talking after the meal','Dessert','Washing the dishes','A second dinner'],'Sobremesa is a big deal in Colombian families. Stay seated, keep talking.'],
['w','Tell it back: yesterday you had dinner with Emily’s family and you were nervous.','Ayer cené con la familia de Emily y estaba nervioso.'],
['n','Al final, su papá me miró y me dijo: «Bienvenido a la familia, mijo.»','At the end, her dad looked at me and said: "Welcome to the family, son."']]},
{id:'estudio',title:'Las dos de la mañana',sub:'A late night in the studio',t:'music',lvl:'A2',beats:[
['n','Eran las dos de la mañana y no podía dormir.','It was two in the morning and I couldn’t sleep.'],
['n','Agarré el micrófono y abrí el proyecto en FL Studio.','I grabbed the mic and opened the project in FL Studio.'],
['x','Mientras ___ el beat, pensaba en todo lo que había pasado.','escuchar',0,'imp','bg'],
['q','¿Por qué estaba en el estudio a las dos de la mañana?',['Porque no podía dormir','Porque tenía turno','Porque Emily lo llamó','Porque había una fiesta'],'"No podía dormir": imperfect for an ongoing state.'],
['n','Escribí una estrofa sobre el desvelo y otra sobre la fe.','I wrote one verse about sleeplessness and another about faith.'],
['x','De repente, ___ a cantar el coro sin pensarlo.','empezar',0,'pret','start'],
['s','A friend hears the track and asks what it’s about.',['Es sobre perdonar y seguir adelante.','Es sobre una impresora.','Estoy de turno.','Mucho gusto.'],'Seguir adelante = to keep moving forward.'],
['n','Grabé la voz tres veces. La tercera fue la buena.','I recorded the vocal three times. The third one was the keeper.'],
['q','¿Cuántas veces grabó la voz?',['Tres','Una','Dos','Diez'],'Tres veces: a set number of times, so preterite.'],
['w','Your turn: last night you recorded a new song.','Anoche grabé una canción nueva.'],
['n','Cuando terminé, ya salía el sol. Le di gracias a Dios y por fin me dormí.','When I finished, the sun was already coming up. I thanked God and finally fell asleep.']]},
{id:'turno',title:'Un turno en la base',sub:'Help desk, Monday morning',t:'af',lvl:'A2',beats:[
['n','Era lunes y llovía mucho en Warner Robins.','It was Monday and it was pouring in Warner Robins.'],
['n','Llegué a la oficina a las siete y media.','I got to the office at seven thirty.'],
['x','Yo ___ un tinto cuando sonó el teléfono.','tomar',0,'imp','bg'],
['n','Era el coronel. Su computador no prendía y tenía una reunión en diez minutos.','It was the colonel. His computer wouldn’t turn on and he had a meeting in ten minutes.'],
['s','You answer the colonel. What do you say?',['Señor, déjeme revisar. ¿Ya intentó reiniciarlo?','Oye, ¿qué más?','Tranquilo, parce.','No sé, señor.'],'Usted forms (déjeme, intentó) keep it professional.'],
['x','Yo ___ a su oficina y revisé los cables.','ir',0,'pret','seq'],
['n','El cable de red estaba desconectado.','The network cable was unplugged.'],
['q','¿Cuál era el problema?',['El cable de red estaba desconectado','La impresora estaba rota','No tenía contraseña','Se fue la luz'],'Estaba desconectado: imperfect to describe the state things were in.'],
['n','Lo conecté, el computador prendió y el coronel llegó a tiempo a su reunión.','I plugged it in, the computer turned on, and the colonel made it to his meeting on time.'],
['w','Your turn: you fixed the colonel’s computer.','Arreglé el computador del coronel.'],
['n','Mi sargento me dijo: «Buen trabajo.» Fue un buen día.','My sergeant told me: "Good work." It was a good day.']]},
{id:'lejos',title:'Lejos de casa',sub:'Looking back on deployment',t:'af',lvl:'B1',beats:[
['n','Hace un año, estaba desplegado lejos de casa.','A year ago, I was deployed far from home.'],
['n','Hacía mucho calor y los días eran largos.','It was really hot and the days were long.'],
['x','Todas las noches, yo ___ a Emily por video.','llamar',0,'imp','hab'],
['x','No había sacerdote, así que yo ___ solo en mi cuarto.','rezar',0,'imp','hab'],
['q','¿Qué hacía todas las noches?',['Llamaba a Emily por video','Iba a la Liturgia','Grababa en un estudio','Dormía temprano'],'Todas las noches = habit, so imperfect.'],
['n','Fueron meses difíciles, pero no dejé de orar.','They were hard months, but I didn’t stop praying.'],
['x','Un domingo, un sacerdote ___ a la base y celebró la Liturgia.','venir',2,'pret','comp'],
['s','After Liturgy, the priest asks how you’re holding up. You answer honestly.',['Ha sido difícil, padre, pero Dios me ha sostenido.','Estoy de turno.','¡Qué bacano, parce!','No sé qué es eso.'],'Me ha sostenido = He has held up.'],
['n','Ese día sentí paz por primera vez en mucho tiempo.','That day I felt peace for the first time in a long time.'],
['w','Your turn: when you were deployed, you prayed every night.','Cuando estaba desplegado, rezaba todas las noches.'],
['n','Ahora estoy en casa, y cada domingo le doy gracias a Dios.','Now I’m home, and every Sunday I thank God.']]},
{id:'liturgia',title:'El domingo',sub:'Divine Liturgy with Emily',t:'faith',lvl:'A2',beats:[
['n','El domingo, Emily y yo fuimos juntos a la Liturgia.','On Sunday, Emily and I went to Liturgy together.'],
['n','La iglesia estaba llena de íconos y velas.','The church was full of icons and candles.'],
['x','Cuando entramos, el coro ya ___.','cantar',2,'imp','bg'],
['s','Emily’s grandmother greets you: «¡Que Dios lo bendiga, mijo!» You say:',['Amén. Igualmente, señora.','¿Qué más?','Estoy mamado.','Listo.'],'"Igualmente" = likewise. Señora shows respect.'],
['n','Prendí una vela y recé por mi familia y por la familia de Emily.','I lit a candle and prayed for my family and for Emily’s family.'],
['q','¿Por quién rezó?',['Por su familia y la familia de Emily','Por su sargento','Por nadie','Por el coro'],'Rezar por = pray for.'],
['x','Después de la Liturgia, todos ___ café y hablaron en el salón.','tomar',4,'pret','seq'],
['w','Your turn: on Sunday you went to church together.','El domingo fuimos juntos a la iglesia.'],
['n','La abuela me dijo que mi español había mejorado mucho. ¡Gloria a Dios!','The grandmother told me my Spanish had improved a lot. Glory to God!']]},
{id:'medellin',title:'Rumbo a Medellín',sub:'Planning the trip to Colombia',t:'fam',lvl:'B1',beats:[
['n','Emily y yo estamos planeando un viaje a Colombia.','Emily and I are planning a trip to Colombia.'],
['n','Si Dios quiere, iremos a Medellín el próximo verano.','God willing, we’ll go to Medellín next summer.'],
['q','¿Adónde van a ir?',['A Medellín','A Bogotá','A México','A Atlanta'],'Iremos = we will go (future).'],
['q','Emily dice: «Quiero que tú ___ a mis tíos.»',['conozcas','conoces','conocer','conociste'],'Querer que + someone else takes the subjunctive: conozcas.'],
['n','Sus tíos nos invitaron a comer bandeja paisa.','Her uncles invited us to eat bandeja paisa.'],
['s','At the café, order a coffee the Colombian way.',['¿Me regala un tinto, por favor?','Dame café.','Quiero un coche.','Te amo, tinto.'],'"¿Me regala...?" is how Colombians order. Tinto = black coffee.'],
['n','Cuando lleguemos, visitaremos la catedral y caminaremos por el centro.','When we arrive, we’ll visit the cathedral and walk around downtown.'],
['q','¿Por qué dice «cuando lleguemos» y no «cuando llegamos»?',['Cuando about a future moment takes the subjunctive','Because it is in the past','Because of usted','No reason'],'Future time with cuando = subjunctive.'],
['w','Your turn: God willing, you will go to Colombia next year.','Si Dios quiere, iremos a Colombia el próximo año.'],
['n','Ya estoy contando los días.','I’m already counting the days.']]}
];

