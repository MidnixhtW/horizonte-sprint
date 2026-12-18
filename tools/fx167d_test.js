/* fx167d_test (s167 Dre fix loop 2, agent d: Spanish text and story logic). Locks in tools/fx167d.js + fx167d_rt.js and the s167 edits
   to fx164b_rt.js / fx164e2_rt.js / fx166a_rt.js / fx166c(.js, _rt.js) as they show in a built page.
   U  unit: runtime parses, no chance / network, CSS, needs fx166c, refuses a second run, a duplicate anchor throws; HZpray167d,
      HZmile167d (one stat name, warm line at ≤ 2), the Paisa helper.
   P  page text: every advisor row applied, old text gone; lines a recorded clip speaks are unchanged.
   L  live (headless Edge, fresh profile, fake pad):
      G  the Paisa visitor: «hospedada» for a woman, usted + «hermano», never «mi llave»; a coastal neighbour keeps «mi llave»
      K  the call card: none before Día 1 Parte 2's Escucha (no family line), Rina on Parte 1's Escucha and on the Árbol
      V  «Comida y mesa» (day 4, and in Semana libre) is señorita Rina's 🏠 visit, not a call; other Semana libre Rina talks are calls
      R  prayers never show as misses: the day report and the fight report
      S  campaign situations: «Con permiso.», «Gracias.», «Listo.» get a moment that fits; «La señorita Rina» in narration
      E  the event «Visita de la señorita Rina» with its English sub-line; Emily's milestone line in the page
      M  ☰ Más «Otro» is a full-width row in the D-pad's down path
   Usage: node tools/fx167d_test.js [page.html] [port]   (default port 9744; agent d uses 9741-9749) */
const fs = require('fs'), path = require('path');
const fx = require('./fx167d.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx167d_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 600) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); new Function(fx.PAISA); return !/Math\.random/.test(RT + fx.PAISA) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  const mk = extra => '<html><head></head><body><script id="fx166c_rt"></script>' + fx.EDITS.map(e => e[0]).join('\n') + '\n' + fx.EDITS_N.map(e => Array(e[2]).fill(e[0]).join('\n')).join('\n') + (extra || '') + '</body></html>';
  check('U3 patch needs fx166c and refuses a second run', (() => { try { fx.patch('<html><head></head><body></body></html>', RT); return false } catch (e) { if (!/after fx166c/.test(e.message)) return false }
    const p = fx.patch(mk(), RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U4 a duplicate anchor throws', (() => { try { fx.patch(mk(fx.EDITS[3][0]), RT); return false } catch (e) { return /more than once/.test(e.message) } })());
  const W = {}; try { new Function('window', RT)(W) } catch (e) { }
  const pr = W.HZpray167d || (() => null);
  check('U5 HZpray167d: the table blessing and Mass prayers are prayers; «Gracias a Dios» and «¿Me da la bendición?» are not',
    pr({ es: 'Con gusto. Oh Cristo Dios, bendice la comida y la bebida de tus siervos, porque Tú eres santo. Amén.' }) === true && pr({ q: '¿Qué oíste?', right: 'Padre nuestro, que estás en el cielo' }) === true &&
    pr({ es: 'Bien, gracias a Dios. ¿Y usted?' }) === false && pr({ es: 'Buenas tardes, padre. ¿Me da la bendición?' }) === false && pr({ es: 'Bien.', pk: 'Amén.' }) === false);
  const mi = W.HZmile167d || (() => '');
  const m7lo = mi(7, { cold: 0 }, 'Turista'), m7hi = mi(7, { cold: 5 }, 'Turista'), m30lo = mi(30, { cold: 2 }, 'Turista'), m30hi = mi(30, { cold: 9, prod: 3 }, 'Parcero');
  /* s168 (class A): advisor_167 rows 2-3 renamed the stat «frases de memoria» and his own lines «tú solito» */
  const m30one = mi(30, { cold: 9, prod: 1 }, 'Parcero');
  check('U6 Emily milestones: ≤ 2 → warm line with no number; above → «frases de memoria» (one name, never «sellos» or «recuerdos de memoria»)',
    /^¡Día 7, mi amor! Vas bien\. Hoy eres «Turista»/.test(m7lo) && !/\d+ (recuerdos|frases)|sellos/.test(m7lo) && /^¡Treinta días, mi amor! Llegaste hasta el final\. ¡Mi familia va a notar el esfuerzo!/.test(m30lo) && !/\d+ (recuerdos|frases)/.test(m30lo) &&
    /Ya van 5 frases recordadas de memoria/.test(m7hi) && /Ya recordaste 9 frases de memoria y 3 frases que dijiste tú solito/.test(m30hi) && /y una frase que dijiste tú solito/.test(m30one) &&
    ![m7lo, m7hi, m30lo, m30hi, m30one].some(x => /sellos|recuerdos de memoria/.test(x)), [m7lo, m30lo, m7hi, m30hi, m30one]);
  const PA = (() => { try { return new Function(fx.PAISA + ';return paisa167d')() } catch (e) { return null } })();
  /* s168 (class A): advisor_167 rows 4-5: the Paisa says his own word for buddy (not «hermano») and usted everywhere */
  check('U7 Paisa helper: his line goes usted + his Paisa word; a coastal NPC keeps «mi llave»', !!PA &&
    PA({ pers: 'paisa' }, ['Huele a fritanga desde aquí. ¿Te provoca {c}?', 'Smells like fried food from here. Do you feel like {c}?', 'a'])[0] === 'Huele a fritanga desde acá. ¿Le provoca {c}?' &&
    PA({ pers: 'paisa' }, ['Bueno, mi llave, me voy que se me hace tarde. ¡Nos vemos!', 'Well buddy, I\'m off', 'Dale, mi llave, por aquí ando.'])[0] === 'Bueno, parce, me voy que se me hace tarde. ¡Nos vemos!' &&
    PA({ pers: 'paisa' }, ['¿Y tú qué haces para aguantar este calor?', 'x'])[0] === '¿Y usted qué hace pa\' aguantar este calor?' &&
    PA({ pers: 'paisa' }, ['Si vas al mercado de Bazurto, coge una buseta y bájate donde veas mucha gente, ¿me entiendes?', 'x'])[0] === 'Si va pa\' Bazurto, coja una buseta y bájese donde vea mucha gente, ¿sí me entiende?' &&
    PA({ pers: 'paisa' }, ['¡Ajá, mi llave, volviste! La otra vez hablamos de el calor.', 'Hey buddy, you came back!'])[0] === '¡Ey, parce, volvió! La otra vez hablamos de el calor.' &&
    PA({ pers: 'paisa' }, ['x', 'y', 'Dale, mi llave, por aquí ando.'])[2] === 'Dale, mi llave, por aquí ando.' && PA({ pers: 'chismosa' }, ['Bueno, mi llave, me voy', 'x'])[0] === 'Bueno, mi llave, me voy');
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    const has = t => html.includes(t), n = t => html.split(t).length - 1;
    check('P1 the built page carries fx167d once', n('<script id="fx167d_rt">') === 1 && n('<style id="fx167d">') === 1 && n('function paisa167d(') === 1);
    const gone = ['(hospedado en "+c.barrio', '["Ay, ¡qué sonrisa', '"Y con tu espíritu.","That answers the priest', 'Tu primo te cuenta algo. ¿Cómo reaccionas?', '["Rina te dice algo y no lo oíste bien."',
      'Hablaste con Rina, Tachi,', 'n:"Visita de la suegra"', 'Cada vez que aprendes, tacho uno.', '"Menu ("+passReady()', 'about yourself sounds like', 'Bienvenido a la costa, forastero', 'Recién aterrizas',
      '"Morning. Can I get a coffee, please?"', '¡Golpe! Pulsa cuando quieras', 'Every time you practise', 'por la ciudad amurallada! Lucero', 'casa:"del almuerzo en casa de Rina"', 'empiezas por: ',
      'de memoria (en frío)', '¡Eepa! Arrímate', '¿Cuáles ya son tuyas?', 'mango {jugo}', 'Los primos te cuentan', 'Los primos ponen', 'Los primos arman', 'en el Modo Juego con el esquema',
      'de todas las batallas', 'a veces vuelve al revés', 'de cambiar de equipo', 'oye suficientes frases', 'justo dónde vas', 'está ahorita). Piensa', 'Suena una campanita', 'They open the door of the house',
      'Fredo cracks a joke', 'Almuerzo en casa de Señorita Rina','Remember ${E(c.E.title)}?'];
    const left = gone.filter(has);
    check('P2 every advisor row is applied (the old text is gone)', !left.length, left);
    const want = ['hospedada', '¡Ay, qué sonrisa tan bonita!', '["De nada.","That answers «gracias».', 'Fredo te cuenta algo increíble.', 'Vas a pasar por delante de alguien mayor de la familia. ¿Qué dices?',
      'La señorita Rina te dice algo y no la oíste bien.', 'Visita de la señorita Rina', 'Miss Rina is visiting (Emily', 'Cada vez que te aprendes uno, lo tacho.', '"Menú ("+passReady()', 'Para el clima se dice «tengo calor».',
      'Bienvenido a la Costa, forastero', 'Acabas de aterrizar: el primer tinto, migración y el taxi.', 'Hi. Can I get a coffee, please?', 'Here you win luck by understanding. Pick your game!',
      '¡Golpe! Dale cuando quieras: en la zona dorada pega más duro.', 'Strike! No rush, hit it any time: the gold zone hits harder.', 'Every time you practice', '¡Paseo en coche por la Ciudad Amurallada!',
      'del almuerzo en la casa de la familia', 'empiezas con ', '¡Epa! Arrímate al picó', '¿Cuáles ya son suyas?', 'mango juice', 'Fredo y Tari te cuentan un chisme', 'Fredo y Tari ponen champeta', "Fredo y Tari arman plan pa'l sábado",
      'La señorita Rina está de visita y te pregunta si quieres más', 'juega en Modo de juego con la plantilla', 'de todas las peleas', 'puede volver al revés', 'Saca una copia de tu partida o recupérala',
      'escucha suficientes frases en español', 'exactamente por dónde vas', 'en este momento). Piensa', 'Suenan una campanita', 'la consola portátil de píxeles', 'Las Tierras son tu próxima aventura.',
      "Hey! So, what's up?", "«e'tá», «mi'mo», «e'to»", 'Más costeño: suelta la s final: «', 'Hey, man! Know where to get good food around here?', 'Hablaste con la señorita Rina, la tía Tachi, Fredo, Tari y Baye.'];   /* s168: advisor_167 row 1 */
    const miss = want.filter(t => !has(t));
    check('P3 the new text is in the page', !miss.length, miss);
    /* recorded clips: these voiced lines stay as recorded (listed for the user, not changed) */
    const clip = ['"Mi familia habla español. ¿Empezamos?"', 'En la tradición ortodoxa nos santiguamos de derecha a izquierda.', '"¿Qué más, mi llave?"', 'Quédese con el cambio.', 'Nos provocan dos limonadas de coco bien frías.', '"Y con tu espíritu.":'];
    check('P4 voiced lines are untouched (clip text and keys still there)', clip.every(t => has(t)), clip.filter(t => !has(t)));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9744));
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ167dok&&window.HZ164b&&window.HZp122_campana_test&&window.HZp122_gente_test)';
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 10 && await C.ev('mode') !== 'world'; i++) { await C.ev('__press(0,250)'); await sleep(900) }
      check('L1 the opening reaches the barrio', await C.ev('mode') === 'world');
      /* G: the Paisa visitor */
      const g = await J(`(()=>{const T=HZp122_gente_test;let fem=null,mal=null,coast=null;for(let s=1;s<40000&&!(fem&&mal&&coast);s++){const c=T.genChar(s);if(c.pers==="paisa"){if(c.f&&!fem)fem=c;if(!c.f&&!mal)mal=c}else if(!coast&&c.pers!=="rolo")coast=c}
        const en=[];const lines=c=>{const out=[];for(let k=0;k<80;k++){const ch=T.buildChat(c,{seed:k});ch.turns.forEach(t=>t.variants.forEach(v=>{if(v&&v.npc){out.push(v.npc.es);if(t.topic==="hola")en.push(v.npc.en)}}))}return out};
        const L=fem?lines(fem):[],K=coast?lines(coast):[];
        return JSON.stringify({rf:fem&&T.recipe(fem),rm:mal&&T.recipe(mal),llave:L.filter(x=>/mi llave/.test(x)).length,usted:L.some(x=>/¿Le provoca/.test(x)),tu:L.some(x=>/¿Te provoca/.test(x)),herm:L.some(x=>/\\bparce\\b/.test(x)),noHerm:!L.some(x=>/hermano/.test(x)),tuForms:L.filter(x=>/¿Y tú |¿Tú |\\b(Si vas|Si buscas|Si te pierdes|¿Quieres que te|volviste|Sigue practicando)\\b/.test(x)).slice(0,3),vendor:L.filter(x=>/^(.*\\s)?(¿Lo quiere con todo|Si compras dos|Para ti, que eres de la casa|Gracias por comprar|¿Necesitas algo más\\?|¿Y para tomar\\?|Aquí tiene\\.|Ten cuidado, que viene calientico)/.test(x)).slice(0,3),n:L.length,coastLlave:K.some(x=>/mi llave/.test(x)),hey:en.some(x=>/^Hey, man! Know where to get good food/.test(x)),en0:en[0]})})()`);
      check('G1 «Superpaisa de visita»: «hospedada» for a woman, «hospedado» for a man', /hospedada en/.test(g.rf) && /hospedado en/.test(g.rm), g);
      /* s168 (class A): advisor_167 rows 4-5 */
      check('G2 his lines never say «mi llave» or «hermano», use «¿Le provoca…?», usted and his Paisa word, no vendor rows; a coastal neighbour keeps «mi llave»', g.n > 100 && g.llave === 0 && g.usted && !g.tu && g.herm && g.noHerm && !g.tuForms.length && !g.vendor.length && g.coastLlave && g.hey, g);
      /* K: the call card names who speaks next */
      const k = await J(`(()=>{const T=HZp122_campana_test,c=T.S(),t=today();c.d0=t;c.days[1]={st:{},sown:[],log:[],res:0};save();const p1={es:HZ164b.famWho(1,"escucha"),ar:HZ164b.famWho(1,"arbol"),part:T.partOf(1)};
        c.days[1]={st:{frases:t,escucha:t,oido:t},sown:[],log:[],res:0,p1:t,p1s:"old"};save();const p2={es:HZ164b.famWho(1,"escucha"),ar:HZ164b.famWho(1,"arbol"),part:T.partOf(1),lines:T.escuchaLines(1).filter(l=>l.who!=="hear").length};
        c.days[1]={st:{},sown:[],log:[],res:0};save();return JSON.stringify({p1,p2})})()`);
      check('K1 Parte 1 Escucha and the Árbol: señorita Rina\'s call; Parte 2 Escucha (no family line): no call card', k.p1.part === 1 && k.p1.es === 'rina' && k.p1.ar === 'rina' && k.p2.part === 2 && k.p2.lines === 0 && k.p2.es === null, k);
      /* V: «Comida y mesa» is a visit */
      const v = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test;const out={};try{toWorld()}catch(_){}await W(300);
        out.t4=T.treeOf(4)&&T.treeOf(4).id;HZ164b.call(4,"arbol","rina");await W(1200);let e=document.getElementById("call164b");out.d4=e?{v:e.dataset.visit167||"",t:e.innerText.replace(/\\s+/g," ").slice(0,200)}:null;
        try{toWorld()}catch(_){}await W(300);HZ164b.call(1,"arbol","rina");await W(1200);e=document.getElementById("call164b");out.d1=e?{v:e.dataset.visit167||"",t:e.innerText.replace(/\\s+/g," ").slice(0,120)}:null;
        try{toWorld()}catch(_){}await W(300);
        /* Semana libre: day 30 done yesterday → today's talk is FW[1] = t06 (Comida y mesa); two days ago → t04 (Emily, a mixed table: no Florida speaker leads) */
        const c=T.S(),day=k=>new Date(Date.parse(today()+"T12:00:00Z")-k*864e5).toISOString().slice(0,10);c.days[30]=Object.assign(c.days[30]||{st:{},sown:[],log:[],res:0},{done:day(1)});save();
        out.fw=HZ164b.fw().tid;HZcampana124(30);await W(1200);const b=document.getElementById("fwTalk164b");out.fwBtn=!!b;out.fwTxt=(document.getElementById("fw164b")||{}).innerText||"";if(b){b.click();await W(1200)}
        e=document.getElementById("call164b");out.fwCard=e?{v:e.dataset.visit167||"",who:e.dataset.who}:null;
        c.days[30].done=day(0);save();out.fw0=HZ164b.fw().tid;try{toWorld()}catch(_){}await W(300);HZcampana124(30);await W(1200);const b0=document.getElementById("fwTalk164b");if(b0){b0.click();await W(1200)}
        e=document.getElementById("call164b");out.fw0Card=e?{v:e.dataset.visit167||"",who:e.dataset.who,t:e.innerText.replace(/\\s+/g," ").slice(0,80)}:null;
        delete c.days[30];save();try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
      check('V1 day 4 «Comida y mesa»: señorita Rina is visiting (🏠, at the family house), not living there and not a call', v.t4 === 't06' && v.d4 && v.d4.v === '1' && /está de visita en Cartagena/.test(v.d4.t) && /casa de la familia/.test(v.d4.t) && !/te llama/.test(v.d4.t), v.d4);
      check('V2 day 1 Árbol stays the video call from Florida', v.d1 && v.d1.v === '' && /señorita Rina te llama desde la Florida/.test(v.d1.t), v.d1);
      check('V3 Semana libre «Comida y mesa» opens the visit card (it opened straight at the table); its line names Las Tierras in Spanish', v.fw === 't06' && v.fwCard && v.fwCard.v === '1' && v.fwCard.who === 'rina' && /Las Tierras son tu próxima aventura/.test(v.fwTxt), v);
      check('V4 Semana libre «Saludo» (t01, Rina leads) is the video call', v.fw0 === 't01' && v.fw0Card && v.fw0Card.v === '' && /te llama desde la Florida/.test(v.fw0Card.t), v.fw0Card);
      /* R: prayers are never misses */
      const r = await J(`(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const T=HZp122_campana_test,c=T.S();const R=c.days[2]=c.days[2]||{st:{},sown:[],log:[],res:0};
        const bl="Con gusto. Oh Cristo Dios, bendice la comida y la bebida de tus siervos, porque Tú eres santo. Amén.";
        R.log=[{ok:false,es:bl,pk:"¿Me repite, por favor?"},{ok:false,es:"Me fue bien, gracias.",pk:"Largo, pero bien."},{ok:true,es:"¡Hola!"}];R.done=today();save();
        try{toWorld()}catch(_){}await W(300);HZcampana124(2);await W(800);T.CP.day=2;T.CP.scr="recap";T.render();await W(1200);
        const m=[...document.querySelectorAll("#view .cpMiss")].map(e=>e.textContent);const res=(document.getElementById("view").innerText.match(/(\\d+) de (\\d+) bien/)||[]).slice(1).join("/");
        delete c.days[2];save();try{toWorld()}catch(_){}
        let aar="";try{aar=HZaar167d({mode:"wild",title:"Prueba",aar47:{a:{ok:false,sk:"comp",q:"¿Qué oíste?",pick:"Gracias.",right:bl,why:""},b:{ok:false,sk:"usar",q:"¿Cómo estás?",pick:"Estoy de Estados Unidos.",right:"Bien, gracias a Dios. ¿Y usted?",why:""},c:{ok:true,sk:"usar",q:"q",pick:"",right:"Listo.",why:""},d:{ok:true,sk:"usar",q:"q2",pick:"",right:"Sí.",why:""}}})}catch(e){aar="ERR "+e}
        return JSON.stringify({m,res,aar:aar.replace(/<[^>]+>/g," ").replace(/\\s+/g," ").slice(0,900)})})()`);
      check('R1 day report: the table blessing is not in «Para oír otra vez» (nor counted as a miss); a real miss still is', r.m.length === 1 && !/Cristo/.test(r.m.join()) && /Me fue bien/.test(r.m.join()) && r.res === '1/2', r);
      check('R2 fight report: the blessing is not a miss; a real miss is', !/Cristo Dios/.test(r.aar) && /Bien, gracias a Dios/.test(r.aar) && !/^ERR/.test(r.aar), r.aar);
      /* S: campaign situations */
      const s = await J(`(()=>{const T=HZp122_campana_test,d=HZmi124,id=es=>(d.phrases.find(p=>p.es===es)||{}).id;const out={};
        for(const es of ["Con permiso.","Gracias.","Listo.","¿Me repite, por favor?","¡Eche, qué locura!"]){const pid=id(es);if(!pid){out[es]="no phrase";continue}const K=T.buildCheck(1,[pid],false);const q=(K.q||[]).find(x=>x&&x.pid===pid)||K.q[0];out[es]=q&&q.sit?q.sit[0]:(q&&q.cue?"cue:"+(q.cue.es||q.cue):"none")}
        return JSON.stringify(out)})()`);
      check('S1 «Con permiso.» → passing an older relative; «Gracias.» / «Listo.» get their own moment; «La señorita Rina» in narration; a reaction → Fredo\'s story',
        /pasar por delante de alguien mayor/.test(s['Con permiso.']) && /jugo/.test(s['Gracias.']) && /a las ocho/.test(s['Listo.']) && /^La señorita Rina te dice algo y no la oíste/.test(s['¿Me repite, por favor?']) && (/Fredo te cuenta algo increíble/.test(s['¡Eche, qué locura!']) || /^cue:/.test(s['¡Eche, qué locura!'])), s);
      /* E: the event and Emily */
      const e = await J(`JSON.stringify({ev:EVENTS.find(x=>x.id==="uei").n,mi:typeof HZmile167d==="function"&&HZmile167d(7,{cold:1},"Turista")})`);
      check('E1 the event is «Visita de la señorita Rina»; Emily\'s day-7 line with 1 recall is the warm line', e.ev === 'Visita de la señorita Rina' && /Vas bien/.test(e.mi), e);
      /* M: ☰ Más «Otro» */
      await C.ev('try{toWorld()}catch(_){}'); await sleep(400); await C.ev('openScreen(renderMenu)'); await sleep(1800); await C.ev('HZmenu164.open("mas")'); await sleep(1500);
      for (let i = 0; i < 5 && !(await C.ev('!!(document.getElementById("tipNext")||{}).offsetWidth')); i++) { await C.press(5); await sleep(700) }
      const m = await J(`(()=>{const t=document.getElementById("tipNext"),b=document.getElementById("tipBox");if(!t||!b)return JSON.stringify({none:1});const h=b.querySelector("b");
        return JSON.stringify({tw:t.offsetWidth,bw:b.clientWidth,below:t.getBoundingClientRect().top>(h?h.getBoundingClientRect().bottom:0)-1})})()`);
      await C.ev('try{toWorld()}catch(_){}');
      check('M1 ☰ Más · Truco del día: «Otro» is a full-width row under the tip title (in the D-pad\'s down path)', !m.none && m.tw > 0 && m.tw >= m.bw * 0.8 && m.below, m);
      check('L9 no page errors', !C.exc.length, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log(`\n${ok.length} ok, ${fail.length} failed`); if (fail.length) { fail.forEach(f => console.log('FAIL ' + f)); process.exit(1) }
})().catch(e => { console.error(e); process.exit(1) });
