/* cv14 on the real page: Tía Tachi says tú, the player still says usted to her, nobody else changed.
   node tools/cv/cv14_test.js [page] [port]
   Her lines sit behind a week of friendship, a campaign day or a boss, so each screen is opened by script and the
   check reads what the screen then shows. A second page is built here with her eight lines marked as recorded (a
   stand-in clip under each file name) to hear that each new sentence plays its own clip; it is deleted at the end. */
const fs = require('fs'), os = require('os'), path = require('path');
const { start, sleep, BASE, ROOT } = require('./t.js');
const G = require('./gates.js'), chain = require('./chain.js'), cv14 = require('./cv14.js');
const A = 0, TACHI = 'Tía Tachi', VOICE = 'aYQAm4rWuigkeuRA5i92';
const MANIFEST = path.join(ROOT, 'audio', 'cv', 'cv14.json');
const HELLO = "¡Hola! ¿Qué más? (Hi! What's up?) Play a story or a scene and I'll have words for you.";
const Q = JSON.stringify;

/* every usted form she used to say to the player */
const USTED = ['usted', '¿Ya comió?', 'Está flaquito', 'está flaquito', '¿Me trae', 'Venga montado', 'su nave', '¿Le gustó', 'le está sonando', 'su celular', 'Conteste',
  'me quiere preguntar', 'verlo', 'lo que hizo', 'le ha ido', 'Escuche', 'juegue', 'le enseño', 'dijo, mijito', 'escuche bien'];
const formal = t => USTED.filter(u => String(t).includes(u));

/* old sentence, new sentence, the clip the old one had */
const LINES = [
  ['¡Ay, mijo! Está flaquito. ¿Ya comió?', '¡Ay, mijo! Estás flaquito. ¿Ya comiste?', 'W183_1_62.mp3'],
  ['¡Ay, mijo, usted está flaquito! ¿Ya comió?', '¡Ay, mijo, estás flaquito! ¿Ya comiste?', 'W184_0_033.mp3'],
  ['Mijo, ¿me quiere preguntar algo?', 'Mijo, ¿me quieres preguntar algo?', 'W183_1_84.mp3'],
  ['Muy bien, gracias a Dios. ¿Y usted? · Tía Tachi', 'Muy bien, gracias a Dios. ¿Y tú?', 'W184_0_054.mp3'],
  ['¡Qué alegría verlo! No se me olvida lo que hizo por nosotros. ¿Cómo le ha ido? · Tía Tachi', cv14.ALEGRIA[0], 'B186_081.mp3'],
  ['¡Ajá! ¿Qué más? Escuche un cuento o juegue una escena y le enseño palabras nuevas. · Tía Tachi', cv14.CUENTO[0], 'C186_005.mp3'],
  ['¿Cómo dijo, mijito?', '¿Cómo dijiste, mijito?', 'V72_T2.mp3'],
  ['No, no, escuche bien.', 'No, no, escucha bien.', 'V72_T2.mp3']
];
const PHONE = '¡Mijo, te está sonando el celular! Es la señorita Rina. Contesta, pues.';
const INVITE = "¡Mijo, tu celular está sonando! Es la señorita Rina. Contesta, pues. (Your phone is ringing! It's Señorita Rina. Answer it.)";
const CARMEN = { coffee: '¿Me trae 2 tintos? Que el día está largo.', mre: '¿Me trae una arepa? Que no almorcé.', ride: 'Venga montado en algo, que quiero ver su nave nueva.' };
const TU = { coffee: 'Tráeme 2 tintos, que el día está largo.', mre: 'Tráeme una arepa, que no almorcé.', ride: 'Ven montado en algo, que quiero ver tu nave nueva.' };
const VERLO = '¡Qué alegría verlo! No se me olvida lo que hizo por nosotros. ¿Cómo le ha ido?';
const REPLY = 'Muy bien, gracias. ¿Y usted?';

/* text in the source: [what, how often in the previous release, how often now] */
const SOURCE = [
  ['Carmen\'s coffee favour', CARMEN.coffee, 1, 1], ['Carmen\'s arepa favour', CARMEN.mre, 1, 1], ['Carmen\'s ride favour', CARMEN.ride, 1, 1],
  ['the list of who gets usted favours', 'const USTED161a=["bell"]', 0, 1],
  ['the street list that picks the player\'s reply', '"tate","bell","cook","lee","brooks"', 1, 1],
  ['the player\'s morning reply to her', '[1,"¿Cómo amaneciste, mijo?",["Muy bien, gracias a Dios. ¿Y usted?"', 1, 1],
  ['the player\'s question to her on the island', '"es":"Sí. ¿Cómo está usted, Tía Tachi?"', 1, 1],
  ['the shared usted greeting', ':us?["' + VERLO + '"', 1, 1],
  ['the shared usted sentence of the older talk', '"¡Ajá! ¿Qué más? Escuche un cuento o juegue una escena y le enseño palabras nuevas."],\n "¡Mijo', 1, 1],
  ['another voice\'s «escuche» in Las Tierras', '["No, amigo, escuche.", "No, friend, listen."]', 1, 1],
  ['the family\'s last word at La Gran Sobremesa', 'die:["Bienvenido a la familia. Aquí siempre hay un plato para usted."', 1, 1],
  ['the phone line as the scene has it', 'invite:' + Q(INVITE), 0, 1],
  ['her old street line', 'lee:[["¡Ay, mijo! Está flaquito. ¿Ya comió?"', 1, 0],
  ['the older copy of it', '¡Ay, mijo! You look thin. ¿Ya comió?', 2, 0],
  ['her old Vecinos line', 'lee:["¡Ay, mijo, usted está flaquito! ¿Ya comió?"', 1, 0],
  ['the old dish question', '«¿Le gustó, mijo?»', 1, 0],
  ['the old phone line', 'le está sonando el celular', 1, 0],
  ['the old phone line underneath', 'su celular está sonando', 2, 0],
  ['her old island lines', '"es":"Mijo, ¿me quiere preguntar algo?"', 1, 0],
  ['her hidden key on the island', '"vk":', 1, 0],
  ['her old no in Las Tierras', '["¿Cómo dijo, mijito?", "What did you say, sweetie?"]', 1, 0],
  ['her other old no', '["No, no, escuche bien.", "No, no, listen carefully."]', 1, 0]
];

/* page side: which clip is sounding. A clip is known by its size, read from the page before the game takes it. */
const SPY = files => `(()=>{if(window.__aud)return 1;window.__aud=new Set();window.__sz={};
for(const f of ${Q(files)}){const el=document.querySelector('script[type="text/x-hz-audio"][data-f="'+f+'"]');if(el){const t=el.textContent.trim();__sz[f]=Math.floor(t.length*3/4)-(t.endsWith("==")?2:t.endsWith("=")?1:0)}}
const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){__aud.add(this);return p.apply(this,arguments)};
window.__playing=async()=>{const out=[];for(const a of __aud){if(a.paused||a.ended||!/^blob:/.test(a.src))continue;const n=(await(await fetch(a.src)).blob()).size;out.push(Object.keys(__sz).find(k=>__sz[k]===n)||"?"+n)}return out};
window.__hush=()=>{for(const a of __aud)try{a.pause()}catch(e){}};return 1})()`;

/* the same builds as the page under test, with her manifest read as recorded; each file is a different stand-in clip */
function voiced(ids, list) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv14voz')), out = path.join(ROOT, 'out', 'cv14_voz.html');
  const ok = list.map((e, i) => { fs.copyFileSync(path.join(ROOT, 'audio', 'cv', 'cv02_0' + (i + 1) + '.mp3'), path.join(dir, e.file)); return Object.assign({}, e, { status: 'ok' }) });
  const mod = { anchors: cv14.anchors, MARK: cv14.MARK, patch: (html, o) => { o.voice(ok, dir); return cv14.patch(html, o) } };
  const r = chain.build({ ids, mods: { cv14: mod }, out, quiet: true });
  fs.rmSync(dir, { recursive: true, force: true });
  return { out, voice: r.voice };
}

(async () => {
  const list = JSON.parse(fs.readFileSync(MANIFEST, 'utf8').replace(/^\uFEFF/, ''));
  const T = await start('cv14', 9550), C = T.C;
  let voz = null;
  const lee = 'NPCS.find(n=>n.id==="lee")', bell = 'NPCS.find(n=>n.id==="bell")';
  const map = async () => { await T.ev('try{toWorld()}catch(e){}1'); await sleep(350); return T.ready() };
  const FILES = list.map(e => e.file).concat([...new Set(LINES.map(l => l[2]))]);
  const spy = async () => { const n = await T.J(SPY(FILES) + '&&Object.keys(__sz).length'); return n };
  const playing = () => T.J('__playing()');
  const hears = async (file, ms) => { const t0 = Date.now(); let p = []; do { p = await playing(); if (p.includes(file)) return true; await sleep(120) } while (Date.now() - t0 < (ms || 5000)); return false };
  const quiet = async () => { await T.ev('try{HZvoz.stop()}catch(e){}__hush();1'); await sleep(700) };
  /* the dialog box, line by line, as it is written out */
  const box = async () => {
    const out = [], read = () => T.J('({open:!!dlgOpen&&!dlg.hidden,who:(dlgWho.firstChild||{}).nodeValue||dlgWho.textContent,t:dlgTxt.dataset.full||"",done:dlgTxt.textContent===dlgTxt.dataset.full,en:(document.getElementById("dlgEn")||{}).textContent||""})');
    await sleep(400);
    for (let i = 0; i < 10; i++) {
      let d = await read();
      for (let k = 0; k < 40 && d.open && !d.done; k++) { await sleep(150); d = await read() }
      if (!d.open) break;
      out.push(d);
      for (let k = 0; k < 4; k++) { await T.tap(A); await sleep(350); const e = await read(); if (!e.open || e.t !== d.t) break }
    }
    return out;
  };
  const says = async lines => { await map(); await T.ev('dialog(' + lines + ');1'); return box() };
  const street = async (id, n) => {
    await map(); await T.ev('HZVida.debug.S().affinity.' + id + '=' + n + ';1');
    const went = await T.J('HZVida.talkInside(' + Q(id) + ')'); await sleep(1300);
    const s = await T.J('(()=>{const h=document.getElementById("hzr");if(!h)return null;const L=h.innerText.split("\\n").map(x=>x.trim()),q=L.find(t=>/^«[^«»]+»$/.test(t))||"";return {line:q.slice(1,-1),who:L.includes("Tía Tachi")?"Tía Tachi":L.includes("Abuela Carmen")?"Abuela Carmen":"",btn:[...h.querySelectorAll("button")].map(b=>(b.innerText||"").split("\\n")[0].trim()),listen:!!h.querySelector(\'[data-hzr="listen"]\')}})()');
    return Object.assign({ went }, s || {});
  };
  const island = async k => {
    await T.ev('(()=>{const U=HZisl175a.state();HZisl175a.open();U.scr="isl";U.i=ISL175A.islands.findIndex(x=>x.id==="preguntas");U.ph="listen";U.k=' + k + ';HZisl175a.render()})();1'); await sleep(1100);
    return T.J('view.innerText');
  };
  const friend = async () => { await map(); await T.ev('frNow=' + lee + ';frQuiz=null;openScreen(renderFriend);1'); await sleep(1200); return T.J('view.innerText') };

  try {
    /* 1. the source: what is shared is kept, what was hers is gone */
    const was = G.fold(fs.readFileSync(BASE, 'utf8')).lean, now = G.fold(fs.readFileSync(T.page, 'utf8')).lean;
    for (const [what, text, a, b] of SOURCE) T.chk('source: ' + what + (b ? ' is there' + (a ? ' as before' : '') : ' is gone'), G.cnt(was, text) === a && G.cnt(now, text) === b, { text, was: G.cnt(was, text), now: G.cnt(now, text) });
    T.chk('the manifest has her eight new lines, in her voice, one file each', list.length === 8 && list.every((e, i) => e.speaker === TACHI && e.voice_id === VOICE && e.file === 'cv14_0' + (i + 1) + '.mp3' && e.text === LINES[i][1] && /^(todo|ok)$/.test(e.status)), list.map(e => [e.file, e.status, e.text]));
    T.chk('each new sentence is in the page once, as written in the manifest', list.every(e => G.cnt(now, Q(e.text)) === (e.status === 'ok' ? 2 : 1)), list.map(e => [e.file, G.cnt(now, Q(e.text))]));

    /* 2. her lines as recorded: every new sentence plays its own clip */
    voz = voiced(G.marks(now), list);
    T.chk('with the eight lines recorded the page takes eight clips with her face', voz.voice.clips >= 8 && voz.voice.faces >= 8, voz.voice);
    T.chk('the recorded page reaches the map', await T.fresh(voz.out));
    T.chk('the recorded page holds her eight new clips beside the seven old ones', await spy() === FILES.length && new Set(Object.values(await T.J('__sz'))).size === FILES.length, await T.J('__sz'));
    const keys = await T.J(Q(LINES) + '.map(([old,t])=>({t,clip:(HZvm88[t]||[])[0]||"",face:TZ72.FV[(HZvm88[t]||[])[0]]||"",can:HZvoz.can(t,"Tía Tachi"),ask:HZvoz.ask(t,"Tía Tachi"),carmen:HZvoz.can(t,"Abuela Carmen"),fredo:HZvoz.ask(t,"Fredo"),voiced:HZvoiced(t)}))');
    keys.forEach((k, i) => T.chk('recorded: «' + k.t.slice(0, 34) + '» goes by ' + list[i].file + ', hers alone', k.clip === list[i].file && k.face === 'T' && k.can && k.ask === k.t && !k.carmen && !k.fredo && k.voiced, k));
    for (let i = 0; i < LINES.length; i++) {
      await quiet();
      const ok = await T.J('HZplayLine(' + Q(LINES[i][1]) + ')!==false');
      T.chk('recorded: ' + list[i].file + ' is heard for its sentence and the old clip is not', ok && await hears(list[i].file) && !(await playing()).includes(LINES[i][2]), await playing());
    }
    await quiet();
    let s = await street('lee', 10);
    T.chk('recorded: her warm greeting in the street is heard in her new clip', s.line === cv14.ALEGRIA[0] && await hears('cv14_05.mp3', 7000), [s, await playing()]);
    await quiet(); await map();
    await T.ev('dialog([{who:"Tía Tachi",t:' + Q(HELLO) + '}]);1');
    T.chk('recorded: her greeting in the older talk is heard in her new clip', await hears('cv14_06.mp3', 7000), await playing());
    await box(); await quiet(); await map();
    await island(0);
    T.chk('recorded: her first island line is heard in her new clip', await hears('cv14_03.mp3', 7000), await playing());
    await quiet(); await island(2);
    T.chk('recorded: her second island line is heard in her new clip, not the one of the hidden key', await hears('cv14_04.mp3', 7000) && !(await playing()).includes('W184_0_054.mp3'), await playing());
    await quiet(); await friend();
    T.chk('recorded: her Vecinos line is heard in her new clip', await hears('cv14_02.mp3', 9000), await playing());
    await quiet(); await map();
    T.chk('the recorded page raises no errors', !C.exc.length, C.exc);

    /* 3. the page under test */
    T.chk('a fresh save reaches the map', await T.fresh());
    await spy();
    const heard = [];   /* every sentence of hers that was read off a screen or out of the game's own tables */
    const N = await T.J(lee + '.lines');
    T.chk('her street lines are the tú ones', N[0] === LINES[0][1] && N.length === 2, N); heard.push(...N);
    let b = await says('[{who:"Tía Tachi",t:' + lee + '.lines[0]},{who:"Tía Tachi",t:' + lee + '.lines[1]}]');
    T.chk('on screen: the dialog box shows «¿Ya comiste?»', b.length === 2 && b[0].t === LINES[0][1] && b[0].who === TACHI, b); heard.push(...b.map(x => x.t));

    const fr = await friend();
    T.chk('on screen: her Vecinos page quotes the tú line', fr.includes('«' + LINES[1][1] + '»') || fr.includes('“' + LINES[1][1] + '”'), fr.slice(0, 400)); heard.push(...fr.split('\n').filter(x => /[«“]/.test(x)));
    const fav = await T.J('FAVT.map(x=>[x.k,x.t(' + lee + ',FRIENDS.lee),x.t(' + bell + ',FRIENDS.bell)])');
    T.chk('her favours are the tú ones', ['coffee', 'mre', 'ride'].every(k => fav.find(x => x[0] === k)[1] === TU[k]), fav); heard.push(...fav.map(x => x[1]));
    T.chk('Abuela Carmen\'s favours are still the usted ones', ['coffee', 'mre', 'ride'].every(k => fav.find(x => x[0] === k)[2] === CARMEN[k]), fav);
    await map(); await T.ev('frNow=' + lee + ';openScreen(renderDilemma);1'); await sleep(1000);
    const dil = await T.J('view.innerText');
    T.chk('on screen: her dish question is «¿Te gustó, mijo?»', dil.includes('asks: «¿Te gustó, mijo?»'), dil.slice(0, 300)); heard.push('¿Te gustó, mijo?');

    b = await says('[{who:"Tía Tachi",t:' + Q(INVITE) + '}]');
    T.chk('on screen: the phone line of the scene is shown as «te está sonando el celular… Contesta, pues.»', b.length === 1 && b[0].t === PHONE && /^Your phone/.test(b[0].en), b); heard.push(...b.map(x => x.t), INVITE);
    b = await says('[{who:"Tía Tachi",t:' + Q(HELLO) + '}]');
    T.chk('on screen: her greeting in the older talk is her own tú sentence, with its English', b.length === 1 && b[0].t === cv14.CUENTO[0] && b[0].en === cv14.CUENTO[1], b); heard.push(...b.map(x => x.t));
    const other = await T.J('[["Ingeniero Ortega"],["Fredo"]].map(([who])=>HZ164d.dline({who,t:' + Q(HELLO) + '}).t)');
    T.chk('the other neighbours keep their sentence in the older talk', /Escuche un cuento o juegue una escena y le enseño/.test(other[0]) && other[1] === '¡Ajá! ¿Qué más? Escucha un cuento o juega una escena y te enseño palabras nuevas.', other);

    for (const n of [0, 5, 10]) {
      s = await street('lee', n);
      T.chk('on screen: in the street at friendship ' + n + ' she says tú and the player answers «¿Y usted?»', s.went && s.who.includes(TACHI) && !!s.line && !formal(s.line).length && s.btn.includes(REPLY) && (n < 10 || s.line === cv14.ALEGRIA[0]), s);
      heard.push(s.line);
    }
    s = await street('bell', 10);
    T.chk('on screen: Abuela Carmen still greets with «¡Qué alegría verlo!»', s.line === VERLO && s.btn.includes(REPLY), s);
    await map();
    /* played: the street chat, then its third answer, which leads to what she has for the day */
    const more = async () => {
      await street('lee', 10);
      await T.ev('(()=>{const x=[...document.querySelectorAll("#hzr button")].find(b=>/^Más conversaciones/.test(b.innerText.trim()));if(x)x.click()})();1');
      const L = await box(); await sleep(500); const after = await T.J('(view.hidden?"":view.innerText).slice(0,200)'); await map(); return { L, after };
    };
    let m = await more();
    T.chk('played: «Más conversaciones» with her brings the phone call, in tú', m.L.length > 0 && m.L[0].who === TACHI && m.L[0].t === PHONE && m.L.every(x => !formal(x.t).length) && /Una llamada de la señorita Rina/.test(m.after), m); heard.push(...m.L.map(x => x.t));
    const m2 = await more(), m3 = await more(), talk = m2.L.concat(m3.L).map(x => x.t);
    T.chk('played: asked twice more, her older talk says «¿Ya comiste?» and her own greeting, and no usted', talk.includes(LINES[0][1]) && talk.includes(cv14.CUENTO[0]) && !talk.includes(PHONE) && talk.every(t => !formal(t).length), [m2, m3]); heard.push(...talk);

    const isl = await T.J('ISL175A.islands.find(x=>x.id==="preguntas").lines.map(l=>({who:l.p?"P":l.s,es:l.es,vk:l.vk||""}))');
    T.chk('her island lines are the tú ones and none goes by a hidden key', isl[0].es === LINES[2][1] && isl[2].es === LINES[3][1] && isl.every(l => !l.vk), isl); heard.push(...isl.filter(l => l.who === 'Ta').map(l => l.es));
    T.chk('the player\'s island lines to her are still usted', isl[1].es === 'Sí. ¿Cómo está usted, Tía Tachi?' && isl[3].es === 'Bien, gracias. ¿De dónde es usted?' && isl[5].es === '¿Y qué le gusta hacer?', isl);
    let v = await island(0);
    T.chk('on screen: the island opens with «Mijo, ¿me quieres preguntar algo?»', v.includes(LINES[2][1]) && !v.includes('quiere preguntar'), v.slice(0, 300));
    v = await island(2);
    T.chk('on screen: the island goes on with «Muy bien, gracias a Dios. ¿Y tú?»', v.includes(LINES[3][1]) && v.includes('Sí. ¿Cómo está usted, Tía Tachi?'), v.slice(0, 400));
    await map();

    const bark = await T.J('({T:TZ72.BARK.T,all:Object.keys(TZ72.BARK).map(k=>TZ72.BARK[k].no.length+TZ72.BARK[k].ok.length)})');
    T.chk('Las Tierras: her two «no» are the tú ones, in the voice group that is hers', bark.T.no[1][0] === LINES[6][1] && bark.T.no[2][0] === LINES[7][1] && bark.T.no.length === 3 && bark.T.ok.length === 7, bark);
    heard.push(...bark.T.ok.map(x => x[0]), ...bark.T.no.map(x => x[0]));

    const bad = heard.filter(t => formal(t).length);
    T.chk('none of the ' + heard.length + ' sentences of hers that were read holds an usted form', heard.length >= 28 && !bad.length, bad);

    /* 4. clips on the page under test: a new sentence has its own clip or none, never the old one */
    const st0 = await T.J(Q(LINES) + '.map(([old,t,f])=>({t,clip:(HZvm88[t]||[])[0]||"",ask:HZvoz.ask(t,"Tía Tachi"),can:HZvoz.can(t,"Tía Tachi"),oldClip:(HZvm88[old]||[])[0]||""}))');
    st0.forEach((k, i) => { const ok = list[i].status === 'ok'; T.chk('«' + k.t.slice(0, 34) + '» ' + (ok ? 'plays ' + list[i].file : 'has no clip yet and stays text') + '; the old clip stays under the old words', (ok ? k.clip === list[i].file && k.can : !k.clip && !k.can && !k.ask) && k.oldClip === LINES[i][2], k) });
    await quiet();
    if (list[4].status !== 'ok') {
      s = await street('lee', 10); await sleep(1800);
      T.chk('on screen: her unrecorded greeting plays nothing and offers no Escuchar', !s.listen && !(await playing()).length, [s, await playing()]);
    }
    const mine = await T.J('(HZvm88["Muy bien, gracias a Dios. ¿Y usted?"]||[])[0]');
    T.chk('the player\'s own «Muy bien, gracias a Dios. ¿Y usted?» keeps its clip', mine === 'V_me4_h.mp3', mine);
    await map();
  } catch (e) { T.fail(e) }
  if (voz) try { fs.rmSync(voz.out, { force: true }) } catch (e) { }
  await T.finish();
})();
