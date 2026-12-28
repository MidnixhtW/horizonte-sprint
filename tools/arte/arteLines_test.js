/* arteLines_test: unit checks of tools/arte/arteLines.js, then the built page in headless Edge (fresh throwaway profile, fake pad, 1280x800).
   A  Baye has no place: map, rooms, café, follow list, today's favours
   B  the nine Vida steps and the six Barrio chapters played to the end with the screens' own buttons; every other neighbour has a path to walk
   C  the call opens from the X button, the journal, the friends pages, a room, and from an old save that had a route to him
   D  every town line on screen is the new one and has English; nobody mixes tú and usted
   E  call screens fit without scrolling at default / ts1 / ts2, text 12 px or larger
   Usage: node tools/arte/arteLines_test.js page.html [port]   (default 9414). SHOTS=<dir> writes screenshots */
const fs = require('fs'), path = require('path');
const X = require('./arteLines.js');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 1200) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const done = () => { console.log(`\narteLines_test: ${ok.length} ok, ${fail.length} fail`); process.exitCode = fail.length ? 1 : 0; setTimeout(() => process.exit(), 5000) };

(async () => {
  const file = process.argv[2] && path.resolve(process.argv[2]); if (!file) throw new Error('usage: node tools/arte/arteLines_test.js page.html [port]');
  const src = fs.readFileSync(file, 'utf8');
  const thr = f => { try { f(); return '' } catch (e) { return e.message } };
  check('U1 refuses a second run', /already/.test(thr(() => X.patch(src))));
  const L = src.slice(src.indexOf('<script id="hzr-runtime">'));
  check('U2 no word the coast does not use, no writing test names', !/\bparce\b|vosotros|\bzumo\b|(?<![\wáéíóú])vale\b(?! mucho)|¿Qué más, pues/i.test(L.slice(0, L.indexOf('<script id="arte-runtime">'))));
  check('U3 no base talk', !/Atención, soldado|Tu sargento|(?:¡Firme![^"]*|¡Misión cumplida, soldado!|Objetivo asegurado\.)"(?!:)/.test(src));
  check('U4 text 12 px or larger', !/font-size:(?:[0-9]|1[01])px/.test(X.CSS));

  /* the recording list: same characters on screen, unique ids in order, no wording that was replaced */
  const REC = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'data', 'arte186_lines.json'), 'utf8')), here = src.normalize('NFC');
  const off = REC.filter(e => e.text !== e.text.normalize('NFC') || e.chars !== e.text.length || !(here.includes(JSON.stringify(e.text)) || here.includes('«' + e.text + '»')));
  check('U5 every recording text is in the page character for character (' + REC.length + ')', REC.length === 413 && !off.length && REC.every((e, i) => e.id === 'A' + String(i + 1).padStart(3, '0')), off.map(e => [e.id, e.text]));
  const NEWP = L.slice(0, L.indexOf('<script id="arte-runtime">')), old = ['testimonios', 'pasó con los faroles', 'cayeran los faroles', 'cayeron los faroles', 'por producto', 'jalar la cuerda', 'al aire libre', 'dará fuerzas', 'va la aventura', 'haga calor. ', 'Me acuerdo de lo que', 'Jairo puede saber', 'que la perdimos', 'Quién robó', 'robó nada', 'quizá le cobraron', 'a la clínica?', 'demasiado de una vez', 'todo golpe es igual', 'onseguirlo?', 'mi mamá. ¿Vamos', 'Original c'].filter(w => NEWP.includes(w));
  check('U6 none of the replaced wording is left in the layers', !old.length && !/ya puedes tutearme|Ya eres uno más de la familia/.test(src), old);

  const { launch, sleep } = require('../cdp150.js'), C = await launch(+process.argv[3] || 9414);
  const J = async js => { const r = await C.ev(js, 120000); try { return JSON.parse(r) } catch (e) { return { bad: String(r).slice(0, 600) } } };
  const shot = async n => { if (!process.env.SHOTS) return; const r = await C.send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(process.env.SHOTS, { recursive: true }); fs.writeFileSync(path.join(process.env.SHOTS, n + '.png'), Buffer.from(r.result.data, 'base64')) };
  /* helpers living in the page */
  const LIB = `window.TK=(()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=(s,r=document)=>r.querySelector(s),b=id=>q('#hzr [data-hzr="'+id+'"]:not([disabled])');
    const click=async id=>{for(let i=0;i<30&&!b(id);i++)await w(50);const e=b(id);if(!e)throw new Error("no button "+id+" on "+(q("#hzr")?.innerText||mode).slice(0,160));e.click();await w(60)};
    const quiet=async()=>{for(let i=0;i<60&&dlgOpen;i++){advanceDlg();await w(20)}};
    const world=async()=>{await quiet();if(mode!=="world"){try{HZCasa.isInteriorSession()&&HZCasa.exitForRoute()}catch(_){}toWorld();await w(60)}await quiet()};
    const text=()=>(q("#hzr")?.innerText||"").replace(/\\s+/g," ");
    const next=async()=>{await world();const n=HZnext();await w(150);return n};
    return {w,q,b,click,quiet,world,text,next}})();true`;
  const start = async (seed, opts) => { await C.load(file, seed || {}, opts); await sleep(2200); await C.ev(LIB); /* the day's chance visit could open a chat in the middle of a step */ await C.ev('st.evd={d:today()};TK.quiet()') };
  try {
    await start();
    /* a new game asks for the route by itself about a second after the map first opens */
    await C.ev('TK.world()'); await sleep(1600); await C.ev('TK.world()');
    /* ---------- A ---------- */
    const a = await J(`(async()=>{const n=NPCS.find(x=>x.id==="okafor"),rooms={};for(const b of BUILD)for(const p of HZCasa.debug.layout(b.id).actors)if(p.id==="okafor")rooms[b.id]=1;
      const seen=[];const W0=HZArte.world;HZArte.world=function(g,w,h,m,b,people){people.forEach(p=>{if(p.id==="okafor")seen.push(1)});return W0.apply(this,arguments)};await TK.world();
      P.x=51;P.y=22;await TK.w(600);const drawn=seen.length;HZArte.world=W0;
      const fav=[];const d0=st.fav;for(let i=0;i<1;i++)fav.push(...favorsToday().map(x=>x.id));
      return JSON.stringify({here:npcHere(n),x:n.x,at:NPCS.some(q=>npcHere(q)&&q.id==="okafor"),rooms,drawn,cafe:HZVida.debug.ORDERS.map(o=>o.who).filter(w=>/Baye/.test(w)),fav:fav.includes("okafor")})})()`);
    check('A1 no body on the map, in a room, at the café or in the favours', a.here === false && a.x < -50 && !a.at && a.rooms && !Object.keys(a.rooms).length && a.drawn === 0 && a.cafe.length === 0 && !a.fav, a);

    /* ---------- B: Vida ---------- */
    await C.ev('TK.world()');
    const vida = await J(`(async()=>{const D=HZVida.debug,S=D.S,out=[];try{
      const go=async id=>{await TK.world();try{clearNav()}catch(_){}const o=HZVida.objective();HZnext();await TK.w(120);
        if(o.npc==="okafor")return {call:!!TK.q("#hzr .call186"),nav:st.nav};
        const r={npc:o.npc,spot:o.spot,path:!!navPath};if(o.spot)return r;try{clearNav()}catch(_){}talkTo(NPCS.find(n=>n.id===o.npc));await TK.w(120);return r};
      let guard=0;while(S().step<9&&guard++<40){const step=S().step,r=await go();r.step=step;r.sub=HZVida.objective()?.subtitle;out.push(r);
        if(step===1){for(let i=0;i<3;i++){const o=D.ORDERS.find(x=>x.id===S().activity.orders[S().activity.index]);for(const k of o.items)await TK.click("item-"+k);await TK.click("serve");await TK.click("next")}}
        else if(step===3){const p=S().spots.lantern;D.collect("lantern")}
        else if(step===4){await TK.click("polite");for(const k of ["vela","vela","cuerda"])await TK.click("buy-"+k);await TK.click("pay")}
        else if(step===7){for(let i=0;i<60&&S().activity;i++){const b=S().activity;if(b.finished){await TK.click("finish");continue}if(b.last){await TK.click("next");continue}const k=D.intent(b);await TK.click({charge:"guard",guard:"focus",open:b.energy>2&&b.morale>=3?"parley":"strike"}[k]||"guard")}}
        else{r.line=TK.q("#hzr .vida-line")?.textContent;r.who=TK.q("#hzr .vida-speaker")?.textContent;await TK.click("choice0")}
        r.after=S().step;r.clues=S().clues.slice()}
      }catch(e){out.push({err:String(e)})}
      return JSON.stringify({step:S().step,medals:S().medals,out})})()`);
    const wit = (vida.out || []).filter(r => r.call);
    check('B1 all nine Vida steps played through with the real buttons', vida.step === 9, vida.step === 9 ? { steps: vida.out.length, medals: vida.medals } : vida);
    check('B2 the witness step reaches Baye by a call, once, and leaves no route behind', wit.length === 1 && wit[0].step === 5 && !wit[0].nav && /me llamó esa noche/.test(wit[0].line), wit);
    check('B3 every other goal has a path to walk', vida.out && vida.out.filter(r => !r.call).every(r => r.path), vida.out && vida.out.map(r => [r.step, r.npc || r.spot || 'call', !!r.path]));

    /* ---------- B: Barrio ---------- */
    const barrio = await J(`(async()=>{const G=HZBarrioRebuild,out=[];try{HZVida.debug.S().enabled=false;let guard=0;
      while(G.debug.current()&&guard++<60){const c=G.debug.current(),r={key:c.key,npc:c.node.npc};out.push(r);await TK.world();try{clearNav()}catch(_){}HZnext();await TK.w(130);
        if(c.node.npc==="okafor"){r.call=!!TK.q("#hzr .call186");r.nav=st.nav}else{r.path=!!navPath;try{clearNav()}catch(_){}talkTo(NPCS.find(n=>n.id===c.node.npc));await TK.w(130)}
        const want=c.node.options.find(o=>o[2]===1)[0];const bt=[...document.querySelectorAll('#hzr .hzr-options button')].find(b=>b.textContent.includes(want));if(!bt)throw new Error("no option "+want);
        if(!r.shown){const e=TK.b("english");if(e&&!TK.q("#hzr .hzr-translation"))e.click();await TK.w(40);r.shown=1}
        [...document.querySelectorAll('#hzr .hzr-options button')].find(b=>b.textContent.includes(want)).click();await TK.w(60);r.en=document.querySelectorAll("#hzr .hzr-reaction .hzr-translation").length;
        await TK.click("continue");
        if(c.node.duel!=null){for(let i=0;i<90&&TK.q("#hzr .hzr-duel");i++){if(TK.b("next")){await TK.click("next");continue}if(TK.b("move-strike")){await TK.click(/ataque fuerte/.test(TK.text())?"move-guard":"move-strike");continue}
          const l=TK.q("#hzr .hzr-battle-question .hzr-line").textContent,q=G.debug.duels.find(x=>x.line===l);[...document.querySelectorAll('#hzr .hzr-options button')].find(b=>b.textContent.includes(q.opts[0])).click();await TK.w(40)}}
        r.now=G.debug.current()?.key||"end"}
      }catch(e){out.push({err:String(e)})}
      const s=G.state();HZVida.debug.S().enabled=true;save();return JSON.stringify({done:s.done,out})})()`);
    check('B4 all six Barrio chapters played through', barrio.done && barrio.done.length === 6, barrio.done && barrio.done.length === 6 ? barrio.done : barrio);
    const bc = (barrio.out || []).filter(r => r.npc === 'okafor');
    check('B5 both Barrio scenes with Baye are calls and leave no route', bc.length === 2 && bc.every(r => r.call && !r.nav), bc);
    check('B6 every other Barrio person has a path; every answer shows English when asked', barrio.out && barrio.out.every(r => (r.npc === 'okafor' || r.path) && r.en === 1), barrio.out && barrio.out.filter(r => !(r.npc === 'okafor' || r.path) || r.en !== 1));

    /* ---------- C ---------- */
    const five = `(async()=>{const s=HZVida.debug.S();s.enabled=true;s.step=5;s.clues=[];s.activity=null;s.side=null;s.event=null;save();return true})()`;
    await C.ev('TK.world()'); await C.ev(five);
    const c1 = await J(`(async()=>{const r={};setNav({b:"fin"},"otra ruta");r.other=!!st.nav;HZVida.open();await TK.w(150);r.label=TK.b("route")?.textContent;r.sub=TK.text().includes("Call Baye")||TK.text().includes("Llama a Baye");await TK.click("route");await TK.w(150);r.call=!!TK.q("#hzr .call186");
      await TK.world();HZCasa.debug.enterRoom("orderly");await TK.w(250);r.room=mode;HZcall186.open();await TK.w(150);r.fromRoom=!!TK.q("#hzr .call186");
      await TK.world();openScreen(renderFriends);await TK.w(500);const f=[...document.querySelectorAll('[data-find="okafor"]')][0];r.find=f.textContent;r.row=f.closest(".item").innerText.replace(/\\s+/g," ");f.click();await TK.w(200);r.friends=!!TK.q("#hzr .call186");
      await TK.world();setNav({npc:"okafor"},"x");await TK.w(200);r.generic=!!TK.q("#hzr .call186");r.nav=st.nav;return JSON.stringify(r)})()`);
    check('C1 the journal button (with another route already set), a café room, the friends page and any old route call open the call', c1.other && c1.call && c1.fromRoom && c1.friends && c1.generic && !c1.nav && /Llamar/.test(c1.label) && /Llamar/.test(c1.find) && /Por teléfono/.test(c1.row), c1);
    await C.ev('TK.world().then(()=>{if(st.nav)clearNav()})');
    await C.ev('__press(2,120)'); await sleep(500);
    check('C2 X on the pad opens the call from the map', await C.ev('!!TK.q("#hzr .call186")') === true);
    await shot('call_vida');
    await C.ev('__press(0,120)'); await sleep(500);
    check('C3 A on the pad takes the clue', (await J('JSON.stringify(HZVida.debug.S().clues)')).includes('okafor'));

    const fit = async tag => J(`(()=>{const h=document.querySelector("#hzr"),v=document.getElementById("view");const small=[...h.querySelectorAll("*")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.slice(0,30));
      const d=document.scrollingElement;return JSON.stringify({tag:${JSON.stringify(tag)},over:Math.max(d.scrollHeight-innerHeight,v.scrollHeight-v.clientHeight,0),bottom:Math.round(h.getBoundingClientRect().bottom),top:Math.round(h.getBoundingClientRect().top),gaps:h.getBoundingClientRect().top<30?undefined:(()=>{const o=[];for(let e=h;e&&e!==document;e=e.parentElement){const c=getComputedStyle(e);o.push(e.tagName+'#'+e.id+'.'+String(e.className).slice(0,160)+' '+Math.round(e.getBoundingClientRect().top)+' p'+c.paddingTop+' m'+c.marginTop+' prev:'+(e.previousElementSibling?e.previousElementSibling.tagName+'#'+e.previousElementSibling.id+' '+Math.round(e.previousElementSibling.getBoundingClientRect().bottom):''))}return o})(),small})})()`);
    for (const ts of ['', 'ts1', 'ts2']) {
      await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}");` : ''}true`);
      await C.ev('TK.world()'); await C.ev(five); await C.ev('HZcall186.open()'); await sleep(300);
      if (!await C.ev('!!TK.q("#hzr .vida-en")')) await C.ev('TK.click("english")'); await C.ev('TK.click("hint")'); await sleep(200);
      const f = await fit(ts || 'default'); await shot('call_vida_' + (ts || 'default'));
      check(`E1 ${ts || 'default'}: the Vida call with English and hint fits, text 12 px or larger`, f.bottom <= 801 && f.small && !f.small.length, f);
      await C.ev('TK.world()');
      await C.ev('(()=>{HZVida.debug.S().enabled=false;const b=st.barrioRebuild;b.ch=1;b.step=2;b.pending=false;return true})()'); await C.ev('if(st.nav)clearNav();HZnext()'); await sleep(300);
      if (!await C.ev('!!TK.q("#hzr .hzr-translation")')) await C.ev('TK.click("english")'); await sleep(200);
      const g = await fit(ts || 'default'); await shot('call_barrio_' + (ts || 'default'));
      check(`E2 ${ts || 'default'}: the Barrio call with English fits, text 12 px or larger`, g.bottom <= 801 && g.small && !g.small.length, g);
      await C.ev('TK.world()'); await C.ev('HZBarrioRebuild.open()'); await sleep(250); const k = await fit(ts || 'default'); await shot('barrio_journal_' + (ts || 'default'));
      check(`E3 ${ts || 'default'}: the Barrio journal with its Spanish summary fits`, k.bottom <= 801 && !k.small.length, k);
      await C.ev('(()=>{HZVida.debug.S().enabled=true;HZVida.debug.S().step=9;return true})()');
      for (const page of ['sidePage', 'character']) { await C.ev('TK.world()'); await C.ev(page === 'character' ? 'HZVida.character()' : 'openScreen(HZVida.debug.sidePage)'); await sleep(350); const m = await fit(ts || 'default'); await shot(page + '_' + (ts || 'default')); check(`E4 ${ts || 'default'}: ${page} fits`, m.bottom <= 801 && !m.small.length, m) }
    }
    await C.ev('document.body.classList.remove("ts1","ts2");true');

    /* ---------- D ---------- */
    const lines = await J(`(async()=>{await TK.world();const out={};for(const id of ["boone","rivera","okafor","marsh","hayes","ruiz","tate","bell","vega","vet","kennel","cook"]){const n=NPCS.find(x=>x.id===id);out[id]={n:n.n,l:n.lines.map(t=>[t,HZGL.line(t)||""])};
        const q=QUESTS.find(q=>q.id===n.quest);if(q)out[id].q=[false,true].map(d=>{const t=HZerrand186(n,q,d);return [t,HZGL.line(HZ164d.es(t))||""]})}
      HZVida.debug.S().enabled=false;st.barrioRebuild.enabled=false;st.talked={};const box=[];
      for(const id of ["okafor","cook"]){await TK.world();const d0=dialog;let got=null;dialog=function(l){got=l.map(x=>x.t);return d0.apply(this,arguments)};if(id==="okafor")HZcall186.open();else talkTo(NPCS.find(n=>n.id===id));dialog=d0;const el=document.getElementById("dlg");const row={id,got,badge:el.classList.contains("call186"),tag:getComputedStyle(el,"::before").content};row.en=[];
        for(let i=0;i<20&&dlgOpen;i++){if(typing){advanceDlg();continue}row.en.push([document.getElementById("dlgTxt").dataset.full,document.getElementById("dlgEn").textContent]);if(id==="okafor"&&i<2)window.__hold=1;advanceDlg();await TK.w(20)}box.push(row)}
      return JSON.stringify({out,box})})()`);
    const flat = lines.out ? Object.entries(lines.out).flatMap(([id, o]) => [...o.l, ...(o.q || [])].map(x => [id, ...x])) : [];
    check('D1 every town line and errand has English', flat.length > 45 && flat.every(x => x[2]), flat.filter(x => !x[2]));
    const table = Object.keys(X.TOWN).every(k => X.TOWN[k].every((t, i) => lines.out && lines.out[k].l[i] && lines.out[k].l[i][0] === t[0]));
    check('D2 the rewritten lines are the ones the neighbours say', table, table ? undefined : lines.out);
    const US = /\b(usted|venga|escuche|pregunte|oiga|d[ií]game|ll[aá]meme|cu[ée]nteme|h[aá]gal|mire,|le (?:provoca|guardo|preparo)|cu[ií]dese|sent[aá]rse|siéntese|quiere (?:sentarse|quedarse))/i, TU = /\b(t[uú]|ti|contigo|te|oye|eres|tienes|quieres|puedes|vienes|ven|mira,|dime|cu[ée]ntame|sabes|vas a)\b/i;
    const Tset = ['boone', 'rivera', 'vega', 'vet', 'kennel'];
    const layer = await J(`JSON.stringify([].concat(...HZBarrioRebuild.debug.chapters.map(c=>c.steps.flatMap(s=>[[s.npc,s.line],...s.options.map(o=>[s.npc,o[1]])])),...Object.entries(CasaData.chats).map(([id,c])=>[[id,c.line[0]],...c.choices.flatMap(z=>[[id,z[2]],[id,z[4][0]]])]),CasaData.favors.map(f=>[f.npc,f.line])))`);
    const vsrc = L.slice(L.indexOf('<script id="vida-runtime">'), L.indexOf('<script id="casa-runtime">'));
    const chats = [...vsrc.slice(vsrc.indexOf('const CHATS={'), vsrc.indexOf('function casual(')).matchAll(/^\s*(?:const CHATS=\{)?(\w+):\["([^"]+)"/gm)].map(m => [m[1], m[2]]);
    const clean = s => s.replace(/«[^»]*»/g, '').replace(/que lo inviten|se oye/g, '');
    const mixed = [...layer, ...chats, ...flat.map(x => [x[0], x[1]])].filter(([id, t]) => Tset.includes(id) ? US.test(clean(t)) : TU.test(clean(t)));
    check('D3 nobody mixes tú and usted (' + (layer.length + chats.length + flat.length) + ' lines)', layer.length > 90 && chats.length === 12 && !mixed.length, mixed);
    check('D4 the dialogue box of a call says so, a street talk does not', lines.box && lines.box[0].badge && /En llamada/.test(lines.box[0].tag) && !lines.box[1].badge && lines.box.every(b => b.en.length && b.en.every(e => e[1])), lines.box);

    /* ---------- F: the lines that depend on who speaks ---------- */
    const f1 = await J(`(async()=>{const r={};const S=HZVida.debug.S();S.enabled=true;S.step=9;S.side=null;S.activity=null;S.event=null;save();
      /* people with a Casa chat only reach this small talk inside a room */const say=async(id,a)=>{await TK.world();S.affinity[id]=a;HZCasa.debug.enterRoom("orderly");await TK.w(200);HZVida.talkInside(id);await TK.w(150);return (TK.q("#hzr .vida-line")?.textContent||"").replace(/[«»]/g,"")};
      r.boone=[await say("boone",12),await say("boone",3)];r.rivera=[await say("rivera",12),await say("rivera",3)];r.bell=await say("bell",12);
      r.favour={};for(const [item,from,to] of [["flores","kennel","bell"],["agua","hayes","marsh"],["cuaderno","tate","vet"]]){await TK.world();S.event={from,to,item,line:"x",en:"x",phase:1};talkTo(NPCS.find(n=>n.id===to));await TK.w(120);const l=TK.q("#hzr .vida-line").textContent;await TK.click("choice0");await TK.w(60);r.favour[item]=[l,S.event===null]}
      const E=NPCS.find(n=>n.id==="boone"),q=QUESTS.find(q=>q.id===E.quest)||QUESTS[0],R=Math.random;Math.random=()=>.99;r.done=[HZerrand186(E,q,true),HZerrand186(NPCS.find(n=>n.id==="rivera"),q,true)];Math.random=R;r.doneEn=HZGL.line(r.done[0]);
      r.baye=["Mijo, déjese de tanto «señor». Dígame Baye, no más.","Usted ya es uno más de la familia. Bienvenido, mijo."].map(t=>HZGL.line(t));
      await TK.world();S.side={id:"hunt",found:[]};talkTo(NPCS.find(n=>n.id==="vet"));await TK.w(120);r.hunt=TK.q("#hzr .vida-line").textContent;await TK.click("choice0");await TK.w(80);for(const h of ["hunt1","hunt2","hunt3"])HZVida.debug.collect(h);r.huntOver=S.side===null;await TK.world();if(st.nav)clearNav();
      return JSON.stringify(r)})()`);
    check('F1 Emily has her own lines, the others keep theirs', f1.boone && /^¡Amor, qué alegría verte! No se me olvida/.test(f1.boone[0]) && /^¡Hola, amor!/.test(f1.boone[1]) && /^¡Qué alegría verte! No se me olvida/.test(f1.rivera[0]) && /^¡Buenas! Gracias/.test(f1.rivera[1]) && /^¡Qué alegría verlo! No se me olvida/.test(f1.bell) && /^Gracias, amor/.test(f1.done[0]) && /^Así me gusta/.test(f1.done[1]) && /count on you/.test(f1.doneEn), f1);
    check('F2 each favour gets its own thanks and ends', f1.favour && /Qué detalle/.test(f1.favour.flores[0]) && /mi botella/.test(f1.favour.agua[0]) && /mi cuaderno/.test(f1.favour.cuaderno[0]) && Object.values(f1.favour).every(x => x[1]), f1.favour);
    check('F3 the lantern errand starts and ends with the third lantern; Baye\'s two lines have English', /buscarlos/.test(f1.hunt) && f1.huntOver && f1.baye.every(Boolean), [f1.hunt, f1.huntOver, f1.baye]);

    /* ---------- C: an old save on its way to him ---------- */
    const key = await C.ev('KEY'), raw = await C.ev(`(()=>{const s=JSON.parse(JSON.stringify(st));s.nav={vida:true,npc:"okafor",label:"Habla con Baye"};s.vida.enabled=true;s.vida.step=5;s.vida.clues=[];s.vida.activity=null;s.barrioRebuild.enabled=true;s.fav={d:today(),list:[{id:"okafor",k:"coffee",done:false},{id:"marsh",k:"coffee",done:false},{id:"vet",k:"heal",done:false}]};return JSON.stringify(s)})()`);
    const ex1 = C.exc.slice(), co1 = C.cons.slice();
    await start({ [key]: raw });
    const c4 = await J(`(async()=>{const r={nav:st.nav,fav:st.fav.list.map(x=>x.id),step:HZVida.debug.S().step};await TK.world();HZnext();await TK.w(200);r.call=!!TK.q("#hzr .call186");await TK.click("choice0");r.clues=HZVida.debug.S().clues;return JSON.stringify(r)})()`);
    check('C4 an old save with a route to him loads, drops the route and the next press calls him', !c4.nav && c4.step === 5 && c4.call && c4.clues && c4.clues.includes('okafor') && !c4.fav.includes('okafor'), c4);
    /* the pending fight after his scene, saved half way */
    const raw2 = await C.ev('(()=>{const s=JSON.parse(JSON.stringify(st));s.nav={hzr:true,npc:"okafor",label:"Baye"};s.vida.enabled=false;Object.assign(s.barrioRebuild,{enabled:true,ch:1,step:2,pending:true});return JSON.stringify(s)})()');
    await start({ [key]: raw2 });
    const c5 = await J('(async()=>{await TK.world();HZnext();await TK.w(250);return JSON.stringify({nav:st.nav,duel:!!TK.q("#hzr .hzr-duel")})})()');
    check('C5 an old save stopped before the fight of his scene goes on to the fight', !c5.nav && c5.duel, c5);
    check('Z no exceptions', !ex1.length && !C.exc.length, [...ex1, ...C.exc, ...co1.slice(0, 3)]);
  } catch (e) { check('run', false, String(e && e.stack || e)) } finally { C.close() }
  done();
})();
