/* cv04 on the real page.
   node tools/cv/cv04_test.js [page] [port]      SHOTS=folder for pictures, DRAWS=40 for a shorter question sweep
   A state that takes an hour to reach is set by script and the check says so. What is judged is done with the pad. */
const fs = require('fs'), path = require('path');
const { start, sleep, BASE, ROOT } = require('./t.js');
const G = require('./gates.js'), { rep } = require('./chain.js');
const A = 0, X = 2, LT = 6, MENU = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const OFFER = 'Mi amor, te guardé unas frases para hoy. Cuando quieras, vamos.';

/* page side: every dialog that opens, and every moment a campaign route stands before the first job is done */
const WATCH = `(()=>{window.__dlg=[];window.__early=[];const d0=dialog;dialog=function(l){(l||[]).forEach(x=>__dlg.push(x.t));return d0.apply(this,arguments)};
setInterval(()=>{try{if(st.nav&&st.nav.cp124&&st.vida.step<2&&!window.__allow)__early.push(Math.round(performance.now()))}catch(e){}},40);return 1})()`;

/* the previous release with this build's edits and nothing else: no shared helpers, no style, no other build */
function solo() {
  const { lean, store } = G.fold(fs.readFileSync(BASE, 'utf8')), out = path.join(ROOT, 'out', 'cv04_solo.html');
  let code = '';
  const html = require('./cv04.js').patch(lean, { log: {}, rep, style() {}, script: (id, js) => { code = js }, read: n => fs.readFileSync(path.join(__dirname, n), 'utf8') });
  fs.writeFileSync(out, G.unfold(rep(html, '</body>', '<script>\n' + code + '\n</script>\n</body>'), store).html);
  return out;
}

(async () => {
  const T = await start('cv04', 9504), C = T.C, K = T.KEY;
  const until = async (expr, ms) => { const t0 = Date.now(); do { if (await T.J(expr)) return Date.now() - t0; await sleep(80) } while (Date.now() - t0 < (ms || 5000)); return -1 };
  const map = async () => { for (let i = 0; i < 14; i++) { const s = await T.state(); if (s.dlg) await T.tap(A); else if (s.mode !== 'world') await T.ev('try{toWorld()}catch(e){}1'); else return true; await sleep(250) } return false };
  const settle = async () => { await sleep(2600); await map(); await sleep(300); await map(); await T.ev('try{if(st.nav)clearNav()}catch(e){}autoWalk=false;1') };
  const padTo = async (pred, max, dir) => { for (let i = 0; i < (max || 16); i++) { if (await T.J(pred)) return true; await T.tap(dir != null ? dir : i % 6 === 5 ? RIGHT : DOWN); await sleep(140) } return !!(await T.J(pred)) };
  const on = sel => `(a=>!!a&&a.matches(${JSON.stringify(sel)}))(document.activeElement)`;
  /* moves the pad focus towards a button by where the two are on screen; a press that goes nowhere turns to the other axis.
     A presses the button with the ring, .hzr-focus, which after a redraw is not always the active element */
  const aim = async sel => {
    let was = '', across = false; const path = [];
    for (let i = 0; i < 24; i++) {
      const d = await T.J(`(()=>{const a=document.querySelector("#hzr .hzr-focus")||document.activeElement,b=document.querySelector(${JSON.stringify(sel)});if(!b||b.disabled)return null;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return {on:a===b,id:a.dataset.hzr||a.tagName,x:Math.round(q.left+q.width/2-p.left-p.width/2),y:Math.round(q.top+q.height/2-p.top-p.height/2)}})()`);
      if (!d) return [sel, 'not there'];
      if (d.on) return null;
      across = d.id === was ? !across : Math.abs(d.y) < 20;
      if (across && !d.x) across = false;
      was = d.id; path.push(d.id);
      await T.tap(across ? d.x > 0 ? RIGHT : LEFT : d.y > 0 ? DOWN : UP); await sleep(150);
    }
    return path;
  };
  const menuRepaso = async () => {
    const row = t => `(a=>!!a&&${t}.test((a.innerText||"").trim()))(document.activeElement)`;
    await T.tap(MENU); await sleep(700);
    const one = await padTo(row('/^Practicar/'), 9); await T.tap(A); await sleep(600);
    const two = one && await padTo(row('/^Repaso/'), 8); await T.tap(A); await sleep(900);
    return two;
  };
  /* the campaign question on screen: phase, whether it waits for an answer, and which option is right */
  const question = () => T.J('(()=>{const P=HZp122_campana_test.CP,k=P.chk,q=k&&k.q[k.i],o=[...view.querySelectorAll(".opt")].filter(e=>e.getClientRects().length&&!e.disabled);return {scr:P.scr,ph:P.ph,ask:!!q&&k.got==null&&o.length>1,n:o.length,ans:q?q.ans:-1,pid:q?q.pid:"",total:k&&k.q?k.q.length:0}})()');
  const answer = async q => { await padTo(`(a=>!!a&&[...view.querySelectorAll(".opt")].filter(e=>e.getClientRects().length).indexOf(a)===${q.ans})(document.activeElement)`, 8); await T.tap(A); await sleep(420) };
  const quietFor = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await T.J('dlgOpen||mode!=="world"')) return false; await sleep(250) } return true };
  const seen = () => T.J(`({mode,dlg:!!dlgOpen,nav:st.nav,walk:!!autoWalk,step:st.vida&&st.vida.step,at:[P.x,P.y],head:[...document.querySelectorAll("#view h1,#view h2")].filter(e=>e.getClientRects().length).map(e=>e.innerText.trim()).slice(0,3),text:view.hidden?"":view.innerText.slice(0,500)})`);
  const bar = () => T.J(`(b=>b&&b.getClientRects().length?{t:(b.querySelector("b")||{innerText:""}).innerText.trim(),all:b.innerText.trim()}:{t:"",all:""})(document.querySelector("#hzcvBar [data-slot=goal]"))`);
  const vida = js => T.ev(`(()=>{const d=HZVida.debug.S();${js};try{updHud()}catch(e){}return 1})()`);
  const errors = n => T.chk('no page errors ' + n, !C.exc.length, C.exc);

  /* a new game played to the map, then "what the player does" every 500 ms for 6 s, then on until Emily opens her scene */
  const firstLaunch = async (page, act) => {
    await T.load(page, {}); await T.ev(WATCH);
    await until('!!document.querySelector(".hzi-opt")', 9000);
    for (let i = 0; i < 3; i++) { await T.tap(A); await sleep(650) }
    await until('mode==="world"', 3000);
    const at = await T.J('[P.x,P.y]'), t0 = Date.now();
    let opened = -1;
    const look = async () => { if (opened < 0 && await T.J('mode==="screen"&&/Noche de los Faroles/.test(view.innerText)')) opened = Date.now() - t0 };
    while (Date.now() - t0 < 6000) { await act(); await sleep(450); await look() }
    while (opened < 0 && Date.now() - t0 < 16000 && !(await T.J('__early.length'))) { await act(); await sleep(450); await look() }
    return Object.assign({ opened, from: at, early: await T.J('__early.length'), brief: await T.J('__dlg.filter(t=>/de 30/.test(t)).length') }, await seen());
  };
  const ways = [['the pad X', () => T.tap(X)], ['a click on the route button', () => T.ev('document.getElementById("hudNext").click();1')], ['HZnext() called directly', () => T.ev('HZnext();1')]];

  try {
    /* ---- first launch ---- */
    /* there it depends on whether a press falls while the greeting is open, so it gets three tries */
    let old, tries = 0; do old = await firstLaunch(T.BASE, ways[0][1]); while (!old.early && ++tries < 3);
    T.chk('the watch can fail: on the previous release the same X presses set a campaign route', old.early > 0, old);
    await map(); const oldSave = await T.saved();
    for (const [name, act] of ways) {
      const r = await firstLaunch(T.page, act);
      T.chk('new game, ' + name + ' every 500 ms: «La invitación» opens (' + r.opened + ' ms) and no campaign route is ever set', r.opened >= 0 && r.early === 0 && r.brief === 0 && r.step === 0, r);
    }
    await T.shot('cv04_invitacion'); errors('on first launch');
    const bare = solo();
    try {
      for (const [name, act] of ways) {
        const r = await firstLaunch(bare, act);
        T.chk('the same with this build\'s edits alone, ' + name + ': «La invitación» opens (' + r.opened + ' ms), no campaign route', !(await T.J('!!window.HZcv')) && r.opened >= 0 && r.early === 0 && r.brief === 0 && r.step === 0, r);
      }
      errors('with the edits alone');
    } finally { fs.unlinkSync(bare) }
    await firstLaunch(T.page, ways[0][1]);

    /* ---- the first job, then the offer ---- */
    await padTo(`(a=>!!a&&/choice0|c0|vamos/i.test((a.dataset.hzr||"")+a.innerText))(document.activeElement)`, 6);
    await T.tap(A); await until('st.vida.step===1', 4000); await sleep(600); await T.tap(A); await until('mode==="world"', 4000);
    T.chk('one reply later the café is the goal', (await bar()).t === 'Tres tintos y un secreto' && await T.J('st.vida.step===1'), [await bar(), await seen()]);
    await sleep(4500);
    T.chk('4.5 s on the free map with the café still to do: no day greeting', await T.J('!dlgOpen&&!__dlg.some(t=>/de 30|unas frases/.test(t))'), await T.J('__dlg'));
    const S1 = await T.saved();
    await T.tap(X);
    const cafe = await until('mode==="screen"&&!!st.vida.activity&&st.vida.activity.kind==="cafe"', 25000);
    T.chk('one X walks to Doña Rosa and the café shift opens (' + cafe + ' ms)', cafe >= 0, await seen());
    const SM = await T.saved();
    const missed = [];
    for (let i = 0; i < 12 && await T.J('st.vida.step') < 2; i++) {
      const items = await T.J('(()=>{const s=st.vida.activity,o=s&&s.kind==="cafe"&&!s.last&&HZVida.debug.ORDERS.find(x=>x.id===s.orders[s.index]);return o?o.items:null})()');
      if (items) for (const g of items.map(x => 'item-' + x).concat('serve')) { const lost = await aim('#hzr [data-hzr="' + g + '"]'); if (lost) missed.push(lost); else await T.tap(A); await sleep(260) }
      else { let done = false; for (const g of ['next', 'continue', 'done']) if (!done && !await aim('#hzr [data-hzr="' + g + '"]')) { await T.tap(A); done = true } if (!done) missed.push(['next']); await sleep(400) }
    }
    T.chk('the shift, every order put together right and served with the pad, is finished', !missed.length && await T.J('st.vida.step===2') && +((await seen()).text.match(/\+\$(\d+)/)||[])[1] > 30, [missed, await seen(), await T.J('[...document.querySelectorAll("#hzr [data-hzr]")].map(b=>b.dataset.hzr)')]);
    const S2 = await T.saved();
    await T.ev('try{toWorld()}catch(e){}try{if(st.nav)clearNav()}catch(e){}autoWalk=false;1');
    const off = await until(`dlgOpen&&document.getElementById("dlgTxt").dataset.full===${JSON.stringify(OFFER)}`, 9000);
    await sleep(700); await T.shot('cv04_oferta');
    T.chk('after the first job Emily offers the day\'s phrases, with its English', off >= 0 && /saved you some phrases/.test(await T.J('document.getElementById("dlgEn").textContent')), await T.J('[__dlg,(document.getElementById("dlgEn")||{}).textContent]'));
    T.note('recorded clip for the offer: ' + (await T.J(`HZcv.voiced(${JSON.stringify(OFFER)})`) ? 'yes' : 'not yet, it stands as text'));
    await map(); await sleep(6500);
    T.chk('the offer is made once and the old greeting not at all', await T.J(`__dlg.filter(t=>t===${JSON.stringify(OFFER)}).length===1&&!__dlg.some(t=>/de 30/.test(t))`), await T.J('__dlg'));
    T.chk('the phrases prompt stays off while cv03c is not in the page', await T.J('HZcv.has("cv03c")||HZcv.bar("prompt")===""'), await T.J('HZcv.bar("prompt")'));
    await map();
    const b0 = await T.J('(()=>{const h=HZcv.has;HZcv.has=i=>i==="cv03c"||h(i);updHud();const a=HZcv.bar("prompt"),d=st.p122.campana.days[1]=st.p122.campana.days[1]||{st:{},sown:[]};d.st.frases="x";updHud();const b=HZcv.bar("prompt");delete d.st.frases;updHud();return [a,b]})()');
    T.chk('with cv03c (said by script) the bar shows «LT Frases de hoy» until the phrases are done', /LT.*Frases de hoy/.test(b0[0]) && b0[1] === '', b0);
    await sleep(200); await T.fits('the map with goal and prompt'); await T.text12('the map bar', '#hzcvBar'); await T.shot('cv04_barra');
    errors('up to the offer');

    /* ---- the bar and X, six states, each also with a dialog open ---- */
    let s;
    const states = [
      ['story not begun (step set by script)', 'd.step=0;d.started=true', 'La invitación', s => s.nav && s.nav.vida && s.nav.npc === 'boone'],
      ['after the invitation', 'd.step=1', 'Tres tintos y un secreto', s => s.nav && s.nav.vida && s.nav.npc === 'marsh'],
      ['with a campaign route', 'd.step=2;setNav({npc:"marsh",cp124:"frases",cpd:1},"Doña Rosa")', 'Doña Rosa', s => s.nav && s.nav.cp124 === 'frases' && s.nav.label === 'Doña Rosa'],
      ['with a side job', 'd.step=9;d.side={id:"cafe",found:[]}', 'Turno de café', s => s.nav && s.nav.vida && s.nav.npc === 'marsh'],
      ['with a favour', 'd.step=9;d.event={from:"vet",to:"marsh",phase:0,line:"¿Me ayudas?",en:"Will you help me?"};setNav({vida:true,npc:"vet",vidaEvent:true},"Favor")', 'Favor inesperado', s => s.nav && s.nav.vidaEvent && s.nav.npc === 'vet'],
      ['story done', 'd.step=9', 'Encargos del barrio', s => s.mode === 'screen' && s.head[0] === 'Encargos del barrio']
    ];
    await T.ev('window.__allow=1');
    for (const [name, js, title, did] of states) {
      const set = async () => { await map(); await T.place(18, 20); await vida('d.side=null;d.event=null;d.activity=null;try{clearNav()}catch(e){};' + js); await sleep(150); await map() };
      await set();
      const b1 = await bar(), n1 = await T.J('st.nav');
      await T.ev('dialog([{who:"Emily",t:"Hola, mi amor."},{who:"Emily",t:"Dale, pues."}]);1'); await sleep(500);
      let presses = 0; while (presses < 6 && await T.J('dlgOpen')) { await T.tap(X); presses++; await sleep(presses < 2 ? 500 : 260) }
      await sleep(500);
      const s1 = await seen();
      T.chk(name + ', dialog open: X runs it to its end in ' + presses + ' presses and the route is unchanged', presses >= 2 && presses < 6 && s1.mode === 'world' && !s1.dlg && JSON.stringify(s1.nav) === JSON.stringify(n1) && !s1.walk, { presses, n1, s1 });
      await set();
      const p0 = await T.J('[P.x,P.y]'), t0 = Date.now(); await T.tap(X);
      const ok = await until(`mode!=="world"||P.x!==${p0[0]}||P.y!==${p0[1]}`, 3000) >= 0, ms = ok ? Date.now() - t0 : -1, s2 = await seen();
      T.chk(name + ': the bar says «' + title + '» and one X does it (' + ms + ' ms)', b1.t === title && did(s2) && ms >= 0 && ms < 1000, { b1, s2, ms });
    }
    await map(); await vida('d.side=null;d.event=null;d.step=2;try{clearNav()}catch(e){}');
    await T.place(18, 20); await T.ev('HZVida.debug.S().step=1;setNav({vida:true,npc:"boone"},"viejo");1'); await T.tap(X); await sleep(300);
    T.chk('a story route that no longer leads to the goal is replaced by X', (await T.J('st.nav&&st.nav.npc')) === 'marsh', await seen());
    await map(); await T.place(18, 20); await vida('d.step=9;d.event={from:"boone",to:"marsh",phase:1,line:"¿Me ayudas?",en:"Will you help me?"};setNav({vida:true,npc:"boone",vidaEvent:true},"Favor")');
    await T.tap(X); await sleep(300); s = await seen();
    T.chk('a favour already picked up (set by script): X goes to the neighbour who waits for it', s.nav && s.nav.vidaEvent && s.nav.npc === 'marsh' && s.walk, s);
    await T.tap(X); await sleep(300);
    T.chk('a second X does not stop the walk', await T.J('autoWalk'), await seen());
    await map(); await vida('d.event=null;d.step=2;try{clearNav()}catch(e){}');

    /* ---- «te llevo» ---- */
    const gone = async (e, ms) => await until(e, ms) < 0 ? -1 : Date.now() - t1;
    await T.place(18, 20); await T.tap(LT);
    await until('mode==="screen"&&/La Campaña/.test(view.innerText)', 5000);
    const onGo = await padTo(on('[data-cp="go"]')); let p1 = await T.J('[P.x,P.y]'), t1 = Date.now(); await T.tap(A);
    let took = await gone(`mode==="world"&&(P.x!==${p1[0]}||P.y!==${p1[1]})`, 3000); await sleep(700);
    s = await seen();
    T.chk('«Te llevo» with A: walking ' + took + ' ms after the press', onGo && took >= 0 && took < 1000 && s.nav && s.nav.cp124 && s.walk, { onGo, took, s });
    await T.ev('clearNav();1'); await T.place(18, 20); await T.tap(LT); await until('mode==="screen"', 5000); await sleep(400);
    p1 = await T.J('[P.x,P.y]'); t1 = Date.now(); await T.tap(X); took = await gone(`mode==="world"&&(P.x!==${p1[0]}||P.y!==${p1[1]})`, 3000); await sleep(700); s = await seen();
    T.chk('«Te llevo» with X walks too and the page\'s own second X does not stop it', took >= 0 && took < 1000 && s.nav && s.nav.cp124 && s.walk, { took, s });
    const route = await T.J('st.nav');
    await T.tap(LT); await until('mode==="screen"', 5000); await sleep(400);
    await T.ev(`HZp122_campana_test.DR(${route.cpd}).st[${JSON.stringify(route.cp124)}]=today();1`); await map();
    const b2 = await bar(), goal = await T.J('HZVida.objective()');
    T.chk('the step of a standing route is finished (marked by script): the route is dropped and the bar shows the story', !(await T.J('st.nav')) && b2.t === goal.title, { route, b2, goal });
    await T.tap(X); await sleep(400); s = await seen();
    T.chk('and X goes to the story', s.mode === 'screen' || !!(s.nav && s.nav.vida && !s.nav.cp124 && s.walk), s);
    await map(); await T.place(18, 20); await T.ev(`st.nav=${JSON.stringify(route)};navRefresh();1`); await T.tap(X); await sleep(400); s = await seen();
    T.chk('X alone drops it too, before the bar was drawn again', s.mode === 'screen' || !!(s.nav && s.nav.vida && !s.nav.cp124 && s.walk), s);
    await T.ev(`delete HZp122_campana_test.DR(${route.cpd}).st[${JSON.stringify(route.cp124)}];1`); await map();
    await T.ev('try{clearNav()}catch(e){}1');
    await vida('d.enabled=false');
    T.chk('with the story switched off the game\'s own goal text comes back', await T.J('HZcv.bar("goal")===""&&!!document.getElementById("almaMapQuest").getClientRects().length'), await T.J('HZcv.bar("goal")'));
    await vida('d.enabled=true');
    errors('after the X checks');

    /* ---- a relaunch before the first job is done: nothing is pressed ---- */
    const canvas = () => T.rect('#cv');
    for (const [name, save, title] of [['after the invitation', S1, 'Tres tintos y un secreto'], ['in the middle of the shift', SM, 'Tres tintos y un secreto']]) {
      await T.load(T.page, { [K]: save }); await T.ev(WATCH);
      const r = { b: await bar(), old: await T.J('!!document.getElementById("almaMapQuest").getClientRects().length'), c0: await canvas(), mode: await T.J('mode') };
      T.chk('relaunch ' + name + ': the goal is in the bar at once and the old goal box is not shown', r.mode === 'world' && r.b.t === title && !r.old, r);
      const still = await quietFor(13500);
      T.chk('relaunch ' + name + ': 14 s on the map and no study offer or greeting opens', still && await T.J('!__dlg.length'), [await seen(), await T.J('__dlg')]);
      r.x = await T.J('P.x+","+P.y');
      for (const d of [DOWN, LEFT, UP, RIGHT]) if (await T.J('P.x+","+P.y') === r.x) { await T.tap(d, 160); await sleep(500) }
      T.chk('relaunch ' + name + ': the first step does not move the map picture', await T.J('P.x+","+P.y') !== r.x && JSON.stringify(await canvas()) === JSON.stringify(r.c0), [r, await canvas()]);
      await T.tap(X);
      T.chk('relaunch ' + name + ': X goes on to the café', await until('mode==="screen"&&!!st.vida.activity&&st.vida.activity.kind==="cafe"&&!!document.querySelector("#hzr [data-hzr=serve]")', 25000) >= 0, await seen());
      if (save === S1) await T.shot('cv04_relanzar');
    }
    errors('after the relaunches');

    /* ---- a finished batch is kept ---- */
    await T.load(T.page, { [K]: S1 }); await settle();
    const tanda = () => T.J('(view.innerText.match(/tanda \\d de \\d/)||[""])[0]');
    const openFrases = async () => { await T.tap(LT); await until('mode==="screen"&&/La Campaña/.test(view.innerText)', 5000); await padTo(on('[data-cp="open"][data-v="frases"]'), 10, UP); await T.tap(A); await until('/tanda \\d de \\d/.test(view.innerText)', 5000); return tanda() };
    const first = await openFrases();
    for (let i = 0; i < 40 && await tanda() !== 'tanda 2 de 2'; i++) {
      const q = await question();
      if (q.ask) { await answer(q); continue }
      if (q.ph === 'cards') await padTo(on('[data-cp="chk"]'), 12);
      await T.tap(A); await sleep(420);
    }
    T.chk('Frases nuevas opens on tanda 1 of 2 and the first check, played with the pad, leads to tanda 2', first === 'tanda 1 de 2' && await tanda() === 'tanda 2 de 2', [first, await seen()]);
    const S3 = await T.saved();
    await T.load(T.page, { [K]: S3 }); await settle();
    T.chk('after a relaunch it comes back on tanda 2 de 2', await openFrases() === 'tanda 2 de 2', await seen());

    /* ---- all of today's phrases before the café ---- */
    for (let i = 0; i < 40; i++) {
      const q = await question();
      if (q.scr !== 'step') break;
      if (q.ask) { await answer(q); continue }
      if (q.ph === 'cards') await padTo(on('[data-cp="chk"]'), 12);
      await T.tap(A); await sleep(420);
    }
    T.chk('Frases nuevas played with the pad to «Listo», before the café', /^Listo/.test((await seen()).text) && await T.J('!!st.p122.campana.days[1].st.frases&&st.vida.step===1'), await seen());
    await map();
    let there = await menuRepaso(); const metIds = await T.J('Object.keys(st.p122.campana.seen)');
    let q1 = await question(); s = await seen(); await T.shot('cv04_repaso_corto');
    T.chk('Menu, Practicar, Repaso then asks about today\'s phrases', there && /Repaso/.test(s.text) && !/Nada que repasar/.test(s.text) && q1.ask && q1.n > 2 && q1.total >= 3 && metIds.includes(q1.pid), { there, q1, s });
    T.chk('it says it is a short check, not something due', /Un repaso corto de lo que ya viste/.test(s.text) && !/Lo que toca repasar hoy/.test(s.text), s.text);
    await T.fits('the short check'); await T.text12('the short check', '#view');
    const pids = [];
    for (let i = 0; i < 30; i++) {
      q1 = await question();
      if (q1.scr !== 'step') break;
      if (q1.ask) { pids.push(q1.pid); await answer(q1) } else { await T.tap(A); await sleep(420) }
    }
    s = await seen();
    T.chk('played to its end it closes with «Listo», every question about a phrase already met, and the day\'s own Repaso step stays open', /^Listo/.test(s.text) && pids.length >= 3 && pids.every(p => metIds.includes(p)) && await T.J('!st.p122.campana.days[1].st.repaso&&!st.p122.campana.days[1].done'), { pids, s });
    await map(); const S4 = await T.saved();
    const single = await T.J(`(async()=>{const c=HZp122_campana_test.S(),keep=JSON.stringify(st.p122),bad=[];let n=0;for(const p of HZmi124.phrases){if(/\\[/.test(p.es||"["))continue;c.seen={[p.id]:today()};c.queue={};c.tq=[];n++;const ok=HZcampana124.corto(),q=ok&&HZp122_campana_test.CP.chk.q;if(!q||q.length!==1||q[0].o.length<3||q[0].pid!==p.id)bad.push(p.id+" "+p.es);if(n%40===0)await new Promise(r=>setTimeout(r,0))}c.seen={};const empty=HZcampana124.corto();st.p122=JSON.parse(keep);return {n,bad:bad.slice(0,8),empty}})()`);
    T.chk('any one of the ' + single.n + ' phrases, met alone, is enough for a question; none met opens nothing', single.n > 100 && !single.bad.length && single.empty === false, single);
    await map(); errors('after the short check');

    await T.load(T.page, { [K]: S4 }); await T.ev(WATCH); await vida('d.step=2;d.activity=null');
    const greeted = await until('JSON.stringify(st).includes(\'"brief":"\'+today()+\'"\')', 12000); await sleep(4000);
    T.chk('phrases done, café done (step set by script): the day counts as greeted (' + greeted + ' ms) and neither the old greeting nor the offer is said', greeted >= 0 && await T.J('!__dlg.some(t=>/de 30|unas frases para hoy/.test(t))'), [greeted, await T.J('__dlg')]);
    errors('after the relaunch');

    /* ---- Repaso ---- */
    await T.load(T.page, { [K]: S1 }); await settle();
    await T.ev('HZrepaso();1'); await sleep(700);
    T.chk('nothing played yet: Repaso says so', /Nada que repasar/.test((await seen()).text), await seen());
    await T.load(T.page, { [K]: S2 }); await settle();
    const met = await T.J('HZVida.debug.reviewItems().filter(i=>st.vida.mem[i.id]&&st.vida.mem[i.id].heard>0).map(i=>i.line)');
    const viaMenu = await menuRepaso();
    await until('/^Repaso/.test((view.querySelector("h1")||{innerText:""}).innerText)', 5000); s = await seen(); await T.shot('cv04_repaso');
    const line = t => String(t || '').replace(/[«»]/g, '');
    T.chk('after only the café shift, Menu, Practicar, Repaso asks one of its orders', viaMenu && met.length === 3 && s.head[0] === 'Repaso' && met.includes(line(s.head[1])), { viaMenu, met, s });
    const asked = [];
    for (let i = 0; i < 4; i++) {
      const l = line((await seen()).head[1]); asked.push(l);
      const ans = await T.J(`(HZVida.debug.reviewItems().find(x=>x.line===${JSON.stringify(l)})||{}).answer||""`);
      await padTo(`(a=>!!a&&/^rv-/.test(a.dataset.hzr||"")&&a.innerText.trim()===${JSON.stringify(ans)})(document.activeElement)`, 10); await T.tap(A); await sleep(400);
      if (i === 0) T.chk('the right basket, picked with the pad, is accepted', /¡Bien hecho!/.test((await seen()).text), await seen());
      await padTo(on('[data-hzr="next"]'), 8); await T.tap(A); await sleep(400);
    }
    T.chk('the questions that follow stay with what was met', asked.every(l => met.includes(l)) && new Set(asked).size > 1, asked);
    await T.fits('Repaso'); await T.text12('Repaso', '#view'); await map();
    const due = await T.J('(()=>{const H=HZp122_campana_test,c=H.S(),y=new Date(Date.parse(today())-864e5).toISOString().slice(0,10);c.d0=y;H.NP(1).slice(0,4).forEach(id=>{c.seen[id]=y});return HZcampana124.due(6).length})()');
    await T.ev('HZrepaso();1'); await sleep(900); s = await seen();
    T.chk('with campaign phrases due (dated yesterday by script) Repaso opens those first, with a question', due >= 3 && await T.J('HZp122_campana_test.CP.step==="repaso"&&view.querySelectorAll(".opt").length>1'), { due, s });

    /* ---- a right greeting is never marked wrong ---- */
    const DRAWS = +process.env.DRAWS || 200;
    const sweep = (draws, again) => T.J(`(async()=>{const H=HZp122_campana_test,keep=JSON.stringify(st.p122),R={asked:0,sit1:0,sit2:0,none1:0,none2:0,bad1:0,bad2:0,ex:[]},job={};
      HZmi124.phrases.forEach(p=>{(job[p.es]=job[p.es]||new Set()).add(p.fn)});const byId={};HZmi124.phrases.forEach(p=>{byId[p.id]=p});
      const look=(q,k)=>{if(!q||q.mode!=="sit")return;R["sit"+k]++;const fn=byId[q.pid].fn;q.o.forEach((o,i)=>{if(i!==q.ans&&job[o.es]&&job[o.es].has(fn)&&job[o.es].size===1){R["bad"+k]++;if(R.ex.length<4)R.ex.push([k,fn,q.o[q.ans].es,o.es])}})};
      for(let n=1;n<=30;n++){const day=H.NP(n).concat(H.LP(n));if(!day.length)continue;let pool=day.slice();for(let d=1;d<n;d++)pool=pool.concat(H.NP(d));
        for(let k=0;k<${draws};k++){const q=H.mkQ(day[k%day.length],pool,{pic:k%2===0,say:true,audio:k%3===0,avoid:new Set()});R.asked++;if(!q){R.none1++;continue}look(q,1);
          if(k<${again}){H.CP.day=n;H.CP.step="frases";H.CP.scr="step";H.CP.ph="chk";H.CP.chk={q:[q],i:0,got:null,t0:Date.now(),pool};H.act("pick",(q.ans+1)%q.o.length);const r=H.CP.chk.q.find(x=>x.rv);if(!r)R.none2++;else look(r,2)}}
        await new Promise(r=>setTimeout(r,0))}
      st.p122=JSON.parse(keep);return R})()`);
    await T.ev('window.__one=HZcv04.oneJob;HZcv04.oneJob=(p,d)=>d;1'); const loose = await sweep(12, 12); await T.ev('HZcv04.oneJob=__one;1');
    T.note('filter off: ' + JSON.stringify(loose));
    T.chk('the sweep can fail: with the filter off it finds two answers of one job', loose.bad1 + loose.bad2 > 0, loose);
    const tight = await sweep(DRAWS, 14);
    T.note('filter on: ' + JSON.stringify(tight));
    T.chk('days 1 to 30, ' + DRAWS + ' draws each, first chance: no wrong option does the answer\'s job', tight.sit1 > 60 && tight.bad1 === 0, tight);
    T.chk('second chance after a wrong pick: none either', tight.sit2 > 60 && tight.bad2 === 0, tight);
    T.chk('a caller that only wants the situation text still gets it', await T.J('(()=>{const H=HZp122_campana_test,q=H.NP(1).map(id=>H.mkQ(id,[],{})).filter(Boolean);return q.length===H.NP(1).length&&q.every(x=>x.sit&&x.sit[0])})()'));
    await map(); errors('after the questions');

    /* ---- quiet fishing ---- */
    await T.ev('HZCasa.debug.openFishing();1'); await sleep(700);
    const rec = () => T.J('({fish:HZCasa.debug.S().inv.fish,heard:Object.values(st.vida.mem).reduce((n,m)=>n+(Number(m&&m.heard)||0),0),row:st.vida.mem["casa-pescar"]||null})');
    const f0 = await rec(); let casts = 0;
    for (let i = 0; i < 4; i++) if (await padTo(on('[data-hzr="calm"]'), 3, RIGHT) || await padTo(on('[data-hzr="calm"]'), 4, DOWN)) { await T.tap(A); casts++; await sleep(350) }
    const f1 = await rec();
    T.chk('four quiet casts catch fish and add nothing to the Spanish record', casts === 4 && f1.fish >= f0.fish + 4 && !f1.row && f1.heard === f0.heard, { casts, f0, f1 });
    await map();

    /* ---- Las Tierras ---- */
    await T.ev('TZdebug.Z.intro=true;tzOpen();1'); await sleep(700);
    for (let i = 0; i < 3; i++) { await T.tap(A); await sleep(700) }
    await padTo(on('[data-n="1"]'), 8); await T.tap(A);
    const inFight = await until('!!document.getElementById("tz-fight")&&!!TZdebug.F&&!!TZdebug.F.q', 6000) >= 0;
    await T.ev('(()=>{const Z=TZdebug.Z;Z.hp=Math.max(10,Z.hp-30);Z.fl=3})()');
    const fight = () => T.J('(()=>{const F=TZdebug.F,Z=TZdebug.Z,a=document.activeElement,t=document.getElementById("tzFl");return {fl:Z.fl,hp:Z.hp,locked:!!(F&&F.locked),ok:!!(F&&F.log&&F.log.ok),on:a?a.id||a.className:"",tinto:t?!t.disabled:null,q:F&&F.q?F.q.q:""}})()');
    const pick = right => padTo(`(()=>{const F=TZdebug.F,a=document.activeElement;if(!a||!a.classList.contains("opt"))return false;const t=F.q.opts[+a.dataset.k],good=t===F.q.ans||t===F.q.prec;return ${right ? 'good' : '!good'}})()`, 8);
    if (await T.J('!!document.getElementById("tzRv")')) { await T.tap(A); await sleep(300) }
    await sleep(700); /* the fight ignores a press made as the question appears */
    const g0 = await pick(true); await T.tap(A); await until('!!TZdebug.F&&TZdebug.F.locked', 1500); await sleep(120);
    const g1 = await fight(); await T.shot('cv04_tierras');
    T.chk('after a right answer the focus is on Continue and the tinto is off', inFight && g0 && g1.locked && g1.ok && g1.on === 'tzNext' && g1.tinto === false, { inFight, g0, g1 });
    await T.text12('the fight', '#tz-root'); await T.fits('the fight');
    let held = 0, g2 = g1;
    for (let i = 0; i < 3; i++) { await T.tap(A); await sleep(130); g2 = await fight(); if (g2.locked && g2.q === g1.q && g2.on === 'tzNext') held++ }
    T.chk('three more A presses do nothing: same question, three tintos, same health', held === 3 && g2.fl === 3 && g2.hp === g1.hp, { held, g1, g2 });
    const nextAt = await until('!!TZdebug.F&&!TZdebug.F.locked', 9000);
    await sleep(700);
    if (await T.J('!!document.getElementById("tzRv")')) { await T.tap(A); await sleep(300) }
    const g3 = await pick(false); await T.tap(A); await until('!!TZdebug.F&&TZdebug.F.locked', 3000); await sleep(200);
    g2 = await fight();
    T.chk('the next question comes by itself; after a wrong answer the focus is on Continue', nextAt >= 0 && g3 && g2.locked && !g2.ok && g2.on === 'tzNext' && g2.fl === 3, { nextAt, g3, g2 });
    await T.tap(A);
    T.chk('and there A goes on, with every tinto still there', await until('!TZdebug.F||!TZdebug.F.locked', 5000) >= 0 && (await fight()).fl === 3, await fight());
    await map(); errors('at the end');
    const mine = await T.saved();

    /* ---- saves, both ways ---- */
    await T.load(T.page, { [K]: oldSave }); await settle();
    const o0 = JSON.parse(oldSave), o1 = await T.J('st');
    T.chk('a save made in the previous release opens here with the same story step, money and keys', !C.exc.length && o1.vida.step === o0.vida.step && o1.cash === o0.cash && Object.keys(o0).every(k => k in o1), { exc: C.exc, step: [o0.vida.step, o1.vida.step], cash: [o0.cash, o1.cash] });
    await T.load(T.BASE, { [K]: S1 }); const said = new Set();
    for (let i = 0; i < 40; i++) { const t = await T.J('dlgOpen?document.getElementById("dlgTxt").dataset.full||"":""'); if (t) { said.add(t); await T.tap(A) } await sleep(400) }
    T.chk('the relaunch check can fail: the previous release opens its study offer there', [...said].some(t => /un cuento/.test(t)), [...said]);
    await T.load(T.BASE, { [K]: S3 }); await sleep(2000);
    T.chk('the save with the kept batch opens in the previous release, no error, field kept', !C.exc.length && await T.J('st.p122.campana.days[1].cvBi===1'), C.exc);
    await T.load(T.page, { [K]: mine }); await settle();
  } catch (e) { T.fail(e) }
  await T.finish();
})();
