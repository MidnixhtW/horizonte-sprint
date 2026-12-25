/* fx164d_test (s164 «Text»): unit checks of tools/fx164d.js + fx164d_rt.js and, with a page argument, live checks in headless
   Edge (fake Xbox pad, fresh save in a throwaway profile):
   N  base NPC lines are Spanish first (0 lines with 3+ English function words), each new line has an English gloss through
      HZGL.line, talking to Doña Rosa shows Spanish in the box and English under it; renamed civilians, friendly Camilo.
   T  the text pass: developer strings, Huir, «la señorita», «1,5 %», «$1.200», «(x)», military words, el combo, Apagón, and
      «Español · English» pairs split into Spanish + en154 with the « · » still in textContent.
   S  sub-lines are never bigger than the Spanish above them on the ☰ hub at default / ts1 / ts2; the hub fits 1280x800.
   Q  no quiz option says vosotros; flashcards whose answer is Spanish have no English distractors.
   K  no on-screen keyboard button appears next to a text input.  P  the paisa visitor says no «parce».
   A  arena and building names are Caribbean / civilian.  X  toast and dialogue wrappers.
   Usage: node tools/fx164d_test.js [page.html] [port]   (page = a build with fx164d applied; default port 9664) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164d.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164d_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 400) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BANNED = /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i;
const MIL = /\b(sargento|teniente|capitana?|operación|órdenes|briefing|officer|base\b|after-action|supply drop)/i;
const FW = /\b(the|and|you|your|is|are|to|of|it|in|on|with|for|I|I'm|my|we|they|that|this|what|at|be|an|don't|can|will|here|every|each|out|up|one)\b/g;
(async () => {
  /* ---------- unit ---------- */
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  /* new Spanish strings in the runtime: every "…" literal that is the first item of a [es,en] pair or a map value */
  const esLines = [];
  { const re = /\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)"\]/g; let m; while ((m = re.exec(RT))) esLines.push(m[1]) }
  check('U3 new Spanish lines avoid banned words (parce, vosotros, vale, zumo, «qué más, pues», señora Rina, ILR)', esLines.length > 60 && !esLines.some(s => BANNED.test(s)), esLines.filter(s => BANNED.test(s)));
  check('U4 new NPC lines carry no military words and are not English-first', (() => { const m = RT.match(/var NPC164d=\{[\s\S]*?\n\};/); if (!m) return false; const pairs = [...m[0].matchAll(/\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)"\]/g)]; return pairs.length >= 50 && pairs.every(p => !MIL.test(p[1]) && (p[1].match(FW) || []).length < 3 && p[2].length <= 120) })());
  check('U5 patch removes the keyboard hook once and refuses a second run', (() => { const h = '<html><head></head><body>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = fx.patch(h, RT); if (/Escribir con el control/.test(p) || !/fx164d_rt/.test(p)) return false; try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U6 the runtime never renames save keys (species list, building ids, NPC ids stay)', !/SPECIES\[[^\]]*\]\.n\s*=|\.id\s*=\s*"/.test(RT));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9664));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164dok)';
    const E = js => C.ev(js);
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const ts = c => E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''};true`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
      check('L0 the opening reaches the barrio, runtime booted without errors', await E('mode') === 'world' && !(await E('window.HZ164derr||""')), await E('window.HZ164derr||""'));
      for (let i = 0; i < 6; i++) { await sleep(700); if (await E('mode') === 'world' && await E('!document.querySelector("#view *")')) break }
      /* ---- N: NPC lines ---- */
      const N = await J(`JSON.stringify((()=>{const FW=${FW.toString()};const bad=[],nog=[];let n=0;
        NPCS.forEach(p=>{let L=[];try{L=p.lines||[]}catch(e){}L.forEach(t=>{t=String(t);n++;if((t.match(FW)||[]).length>=3)bad.push(p.id+': '+t.slice(0,60));if(HZ164d.NPC[p.id]&&!HZGL.line(t))nog.push(p.id+': '+t.slice(0,50))})});
        const names=NPCS.map(p=>p.n).join('|');return {n,bad,nog,mil:/Sargento|Teniente|Capitana|Profe Lucía|Coach /.test(names),cam:(NPCS.find(p=>p.id==='vega')||{}).lines}})())`);
      check('N1 every base NPC line is Spanish first', N.n >= 80 && N.bad.length === 0, N.bad);
      check('N2 every rewritten line has an English gloss', N.nog.length === 0, N.nog);
      check('N3 no military or school titles on barrio NPCs', !N.mil);
      check('N4 Camilo is a friendly rival in Spanish', Array.isArray(N.cam) && N.cam.length === 3 && !/keep up|Just saying|Enjoy it/i.test(N.cam.join(' ')) && /primo|juntos|alcanzas/.test(N.cam.join(' ')), N.cam);
      await E('talkTo(NPCS.find(n=>n.id==="marsh"));true'); await sleep(1800);
      const T1 = await J('JSON.stringify({t:document.getElementById("dlgTxt").textContent,en:(document.getElementById("dlgEn")||{}).textContent,who:document.getElementById("dlgWho").textContent})');
      check('N5 Doña Rosa speaks Spanish with an English line under it', /^¡A la orden, mijo! La fila/.test(T1.t) && /café line/.test(T1.en || ''), T1);
      for (let i = 0; i < 8 && await E('dlgOpen'); i++) { await E('advanceDlg();advanceDlg();true'); await sleep(250) }
      await E('try{if(typeof closeScreen==="function")closeScreen()}catch(e){};toWorld&&toWorld();true'); await sleep(600);
      /* ---- X: dialog + toast wrappers ---- */
      /* s172t: fx171b (Costeño advisor) changed the llamada invite to «Es la señorita Rina» and re-keyed fx164d's re-voiced line to it:
         feed the line the game now shows (the old «Es Señorita Rina» text no longer exists in the page) */
      await E('dialog([{who:"Profe Lucía",t:"¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)"}],()=>{});true'); await sleep(1500); await E('advanceDlg();true'); await sleep(200);
      const T2 = await J('JSON.stringify({t:document.getElementById("dlgTxt").textContent,en:(document.getElementById("dlgEn")||{}).textContent,who:document.getElementById("dlgWho").textContent})');
      const voiced = await E('(()=>{const V=window.HZvm88||(typeof VMAP!=="undefined"?VMAP:{});return !!V["¡Mijo, su celular está sonando! Es la señorita Rina. Conteste, pues. (Your phone is ringing! It\'s Señorita Rina. Answer it.)"]})()');
      check('X1 dialogue: names change; an unvoiced line gets «la señorita» and its English under it; a voiced line keeps its words',
        /^Doña Lucía/.test(T2.who) && (voiced ? /^¡Mijo, su celular está sonando!/.test(T2.t) : (/^¡Mijo, le está sonando el celular! Es la señorita Rina\. Conteste\.$/.test(T2.t) && /phone/.test(T2.en || ''))), { voiced, T2 });
      const T2b = await J('JSON.stringify((()=>{const l=HZ164d.dline({who:"Sargento Ríos",t:"Gracias, Señorita Rina. Te enseño una palabra (a word for you)."});l.gl=HZGL.line(l.t);return l})())');
      check('X1b an unvoiced line: «señorita», parentheses English moved to the gloss', T2b.t === 'Gracias, señorita Rina. Te enseño una palabra.' && T2b.who === 'Celador Ríos' && T2b.gl === 'a word for you', T2b);
      for (let i = 0; i < 4 && await E('dlgOpen'); i++) { await E('advanceDlg();true'); await sleep(200) }
      /* toast(): the text it passes on, and the English line once a toast element with that text is drawn */
      const T3 = await J('JSON.stringify([HZ164d.toast("Navigation canceled."),HZ164d.toast("Souvenir coin earned: Ch 3 La familia! +$100")])');
      await E('toast("Navigation canceled.");(()=>{const d=document.createElement("div");d.className="toast";d.textContent="Ruta cancelada.";document.body.appendChild(d);setTimeout(()=>d.remove(),2000)})();true'); await sleep(600);
      const T4 = await E('[...document.querySelectorAll(".toast")].map(t=>t.textContent).join("|")');
      check('X2 toast: «Ruta cancelada.» / «Moneda de recuerdo» with an English sub-line', T3[0][0] === 'Ruta cancelada.' && T3[0][1] === 'Route cancelled.' && /^¡Moneda de recuerdo: cap\. 3, La familia! \+\$100$/.test(T3[1][0]) && /Ruta cancelada\.Route cancelled\./.test(T4), [T3, T4]);
      /* ---- T: the text pass ---- */
      const IN = ['EX = Extras, after the toast', 'Retirarse', 'promedio 10% · ahora 1.5%, sube cada vez que no sale', 'Rasca y gana: de $0 a $1,200 en pesos', '( Sombra o Pena )',
        'Es Señorita Rina.', 'Una llamada de Señorita Rina', 'Gracias, Señorita Rina.', 'Señorita Rina preguntó por ti.', '¡Eche, qué nota! Ya es de la pandilla.', 'El Bug de Red va lento.',
        '📋 Informe · After-action review', 'Otro · Next tip', '🌉 Operación Puente 2 · lista', 'Órdenes de hoy', 'Las Tierras te esperan. Siete jefes. Un solo idioma.', 'Tinto: +15 HP.', 'Volver al barrio · Back to the barrio', '> Emily · 30 pasos  [x · B]'];
      await E(`(()=>{const v=document.createElement("div");v.id="t164d";v.style.cssText="position:fixed;left:0;top:0;z-index:99999;background:#000;color:#fff;font-size:14px";v.innerHTML=${JSON.stringify(IN.map((s, i) => '<div class="r' + i + '">' + s.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</div>').join(''))};document.body.appendChild(v);return true})()`);
      await sleep(700);
      const OUT = await J('JSON.stringify([...document.querySelectorAll("#t164d>div")].map(d=>({tc:d.textContent,vis:d.innerText.replace(/\\n/g," | ")})))');
      const want = [/^EX = extras$/, /^Huir$/, /promedio 10 % · ahora 1,5 %/, /\$1\.200/, /^\(Sombra o Pena\)/, /^Es la señorita Rina\./, /^Una llamada de la señorita Rina/, /^Gracias, señorita Rina\./, /^Señorita Rina preguntó/, /Ya es del combo\./,
        /^El Apagón va lento\.$/, /Resumen del día/, /^Otro/, /El Puente 2/, /El plan de hoy/, /^Siete jefes te esperan por la costa/, /\+15 de vida/, /^Volver al barrio/, /Emily · 30 pasos · B cancela$/];
      const bad = OUT.map((o, i) => want[i].test(o.vis) ? null : i + ': ' + o.vis).filter(Boolean);
      check('T1 text pass: developer strings, Huir, la señorita, numbers, combo, Apagón, civilian words', bad.length === 0 && OUT.length === IN.length, bad);
      check('T2 «Español · English» pairs: Spanish + en154 line, « · » kept in textContent', OUT[12].tc === 'Otro · Next tip' && /^Otro \| Next tip$/.test(OUT[12].vis) && OUT[17].tc === 'Volver al barrio · Back to the barrio' && /^Volver al barrio \| Back to the barrio$/.test(OUT[17].vis), [OUT[12], OUT[17]]);
      await E('document.getElementById("t164d").remove();true');
      /* ---- S: hub sub-lines and fit ---- */
      const hub = [];
      for (const c of ['', 'ts1', 'ts2']) {
        await ts(c); await E('openScreen(renderMenu);true'); await sleep(1300);
        hub.push(await J(`JSON.stringify((()=>{const v=document.getElementById("view");const big=[];v.querySelectorAll(".en154,.hz-gl,.s129en,.en71").forEach(e=>{if(!e.getClientRects().length)return;const p=e.parentElement;const fe=parseFloat(getComputedStyle(e).fontSize),fp=parseFloat(getComputedStyle(p).fontSize);if(fe>fp+0.01||fe<12)big.push((p.id||p.className||p.tagName).toString().slice(0,20)+':'+fe+'/'+fp)});
          const m=document.querySelector("#more48");const door=[...v.querySelectorAll("[data-pane164]")].find(x=>x.getClientRects().length&&/^\s*Más\s*$/.test(x.textContent));const de=document.scrollingElement;return {c:"${c}",big,mv:door?door.innerText:(m&&m.getClientRects().length?m.innerText:""),mt:m?m.textContent:"",h:de.scrollHeight,w:de.scrollWidth}})())`));
      }
      await ts('');
      check('S1 hub: no English sub-line is bigger than its Spanish or under 12 px (default, ts1, ts2)', hub.every(h => h.big.length === 0), hub.map(h => h.c + ':' + h.big.slice(0, 6).join(',')));
      /* s165: fx164e1 rebuilt the menu; the visible «Más» is its door tile, the old #more48 lives on (hidden) for wrappers that read its text */
      check('S2 «Más» tile is short and keeps its old textContent hooks', hub.every(h => h.mv && h.mv.replace(/\s+/g, ' ').trim().length <= 12 && /Más · More/.test(h.mt) && /reto/.test(h.mt)), hub.map(h => [h.mv, h.mt]));
      check('S3 hub fits 1280x800 at every text size', hub.every(h => h.h <= 800 && h.w <= 1280), hub.map(h => [h.c, h.h, h.w]));
      /* ---- Q: quiz data ---- */
      const Q = await J(`JSON.stringify((()=>{const vos=[];(L||[]).forEach(l=>(l.mcq||[]).forEach(m=>{if(Array.isArray(m[1])&&m[1].includes("vosotros"))vos.push(m[0])}));
        ITEMS.forEach(i=>{if(Array.isArray(i.wrong)&&i.wrong.includes("vosotros"))vos.push(i.id)});
        const sc=JSON.stringify([typeof SCN!=="undefined"?SCN:0,typeof FAITH!=="undefined"?FAITH:0]);const enc=[];
        ITEMS.forEach(it=>{if(it.kind!=="c"||HZ164d.isEn(it.a))return;try{const q=makeQ(it,true,true);if(q&&q.opts&&q.opts.some(o=>HZ164d.isEn(o.t)))enc.push(it.id)}catch(e){}});
        return {vos,scvos:${JSON.stringify(Object.keys(fx.VOS))}.filter(k=>sc.includes(JSON.stringify(k))).length,enc}})())`);
      const page = fs.readFileSync(file, 'utf8'); const left = Object.keys(fx.VOS).filter(k => page.includes(JSON.stringify(k)));
      check('Q1 no quiz option says vosotros (lessons, items, scenes, holiday events)', Q.vos.length === 0 && Q.scvos === 0 && left.length === 0, { Q, left });
      check('Q2 flashcards with a Spanish answer show no English options', Q.enc.length === 0, Q.enc.slice(0, 12));
      /* ---- K, P, A ---- */
      await E('openScreen(renderMenu);true'); await sleep(800);
      await E('(()=>{const i=document.createElement("input");i.type="text";i.id="k164d";document.getElementById("view").appendChild(i);return true})()'); await sleep(500);
      check('K1 no on-screen keyboard button next to a text input', await E('!document.querySelector("#view button")||![...document.querySelectorAll("#view button")].some(b=>/Escribir con el control|Type with controller/.test(b.textContent))'));
      await E('document.getElementById("k164d").remove();true');
      check('P1 the paisa visitor says no «parce»', await E('!/parce/i.test(JSON.stringify(PERS.paisa))'));
      const A = await J('JSON.stringify({ar:Object.values(ARENAS).map(a=>a.n).join("|"),b:BUILD.map(b=>b.n).join("|")})');
      check('A1 arenas are Caribbean (no Cocora, Nevado, Tatacoa)', !/Cocora|Nevado|Tatacoa/.test(A.ar) && /Totumo/.test(A.ar) && /Rosario/.test(A.ar), A.ar);
      check('A2 buildings: no school or English names', !/Escuelita|Colegio|Drill Hall|Quiz Night|Assessment|Library|The Spire/.test(A.b) && /La Caseta/.test(A.b), A.b);
      check('A3 map labels get English from HZGL.title', await E('HZGL.title("La Caseta")==="The caseta (neighborhood hall)"&&HZGL.title("Islas del Rosario")==="Rosario Islands"'));
      await E('closeScreen&&closeScreen();true').catch(() => {});
      check('L9 no page exceptions', C.exc.length === 0, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log('\nfx164d_test: ' + ok.length + ' ok, ' + fail.length + ' fail');
  if (fail.length) { console.log(fail.join('\n')); process.exitCode = 1 }
})();
