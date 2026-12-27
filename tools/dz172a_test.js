/* dz172a_test (s172 lead decisions): unit checks of tools/dz172a.js + dz172a_rt.js, and with a page argument live checks in headless
   Edge (fake Xbox pad, fresh save in a throwaway profile; never the real save):
   C  crates: «Seño Toña» stall, two crates with contents + exact odds + guarantee before buying, consumables/cosmetics only, pesos
      only, guarantee after 4 commons, short open animation (no reels), pad A buys / A continues, no scratch card or lottery on any
      shelf (every stall and the old shelves), fits 1280x800 at default / ts1 / ts2.
   K  a knockout keeps the fight's pesos (and items, looks); the KO copy says so; Las Tierras no longer resets its pesos.
   F  family framing: c_almuerzo, boss_22, b_heritage, parents (+ every scene in the list) open with «… de visita desde Florida»,
      the parents scene's señor is «Don Rafael, el vecino», recorded lines are unchanged, the screens still fit.
   Usage: node tools/dz172a_test.js [page.html] [port]   (page = a build with dz172a applied; default port 9914) */
const fs = require('fs'), path = require('path');
const dz = require('./dz172a.js');
const RT = fs.readFileSync(path.join(__dirname, 'dz172a_rt.js'), 'utf8');
const LINES = path.join(__dirname, '..', 'out', 'ov169', 'dz172a_lines.md');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const CHANCE = /raspa y gana|rasca|scratch|loter[ií]a|lotter|lotto|sorteo|raffle|mystery crate/i;
(async () => {
  check('U1 runtime parses, no network, names end in _172z', (() => { try { new Function(RT); return !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) && /HZ172zok/.test(RT) } catch (e) { return false } })());
  check('U2 CSS: no text under 12 px, no transition:all, no gradient text', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(dz.CSS) && !/transition:\s*all/.test(dz.CSS) && !/background-clip:\s*text/.test(dz.CSS));
  check('U3 patch refuses a second run and needs fx164a + the s132 shop', (() => { const h = '<html><head></head><body><script id="fx164a_rt"></script><script>window.HZshop132_test={}</script>' + dz.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = dz.patch(h); try { dz.patch(p); return false } catch (e) { if (!/already/.test(e.message)) return false } try { dz.patch(h.replace('<script id="fx164a_rt"></script>', '')); return false } catch (e) { return /run after/.test(e.message) } })());
  check('U4 the KO restore and the Las Tierras reset are removed by the edits', dz.EDITS.some(e => /st\.cash=S\.cash/.test(e[0]) && !/st\.cash=S\.cash/.test(e[1])) && dz.EDITS.some(e => /Z\.pesos=f\.pz164a/.test(e[0]) && !/Z\.pesos=f\.pz164a/.test(e[1])));
  check('U5 no Rina/Baye pairing words, no «señora Rina», no banned forms in the new copy', !/se[ñn]ora\s+Rina|doña\s+Rina|\b(marido|pareja|husband|wife|casados)\b|h[áa]gale|\bparce\b|vosotros|\bpuls(a|ar)\b/i.test(RT + dz.KO_ES + dz.TZ_DIE_ES + dz.TZ_IN_ES));
  const md = fs.existsSync(LINES) ? fs.readFileSync(LINES, 'utf8') : '';
  const ES = [dz.KO_ES, dz.TOAST2_ES, dz.TOAST3_ES, dz.TZ_DIE_ES, dz.TZ_IN_ES,'La señorita Rina vino de visita desde Florida.', 'La tía Tachi vino de visita desde Florida.', 'La señorita Rina y la tía Tachi vinieron de visita desde Florida.', 'Almuerzo en casa de Don Rafael, el vecino.', 'Don Rafael, el vecino', 'Las cajas de Seño Toña', 'Caja del mercado', 'Caja de La Heroica', '¡Buenas, mi amor! Cada caja dice lo que trae. Mire bien antes de comprar.', 'Yo vendo en Bazurto desde que era una pelada.', 'Tras 4 comunes seguidas, la próxima es poco común o rara'];
  check('U6 out/ov169/dz172a_lines.md lists the new Spanish lines for the advisor', ES.every(t => md.includes(t)), ES.filter(t => !md.includes(t)));
  {
    const t3 = dz.EDITS.find(e => e[0].startsWith('["Rina y Baye",'));
    const t2 = dz.EDITS.find(e => e[1].includes(dz.TOAST2_ES));
    check('U7 El brindis: step 3 is «La señorita Rina y Baye», every option opens «Señorita Rina, Baye:», line 3 says «recibirme en su familia»; line 2 is the new thanks',
      !!t3 && t3[1].startsWith('["La señorita Rina y Baye",["' + dz.TOAST3_ES + '"') && (t3[1].match(/"Señorita Rina, Baye: /g) || []).length === 3 && !/"Rina, Baye/.test(t3[1]) && !!t2);
    const V = { [dz.MUTE172z[0]]: ['V_me5_h.mp3', 34.2, 38.48], 'Otra.': ['x.mp3', 0, 1] }; const w = { HZvm88: V };
    new Function('window', dz.MUTE_JS)(w);
    check('U8 the old line-3 clip key (Rina and Baye thanked for a meal) is dropped from the voice map at load; other keys stay; the new lines have no key',
      !(dz.MUTE172z[0] in V) && 'Otra.' in V && !dz.MUTE172z.includes(dz.TOAST2_ES) && !dz.MUTE172z.includes(dz.TOAST3_ES));
    /* round 6: after the toast Baye speaks through the call; Tari says «hermano» and his old «cuñado» clip is muted */
    const eb = dz.EDITS.find(e => e[0] === '{who:"Baye",t:"¡Erda, qué discurso! ¡Salud!"}');
    const et = dz.EDITS.find(e => e[0] === '{who:"Tari",t:"' + dz.TARI_OLD + '"}');
    const V2 = { [dz.TARI_OLD]: ['V_tari2.mp3', 31.78, 34.47], 'Otra.': ['x.mp3', 0, 1] };
    new Function('window', dz.MUTE_JS)({ HZvm88: V2 });
    check('U9 El brindis table dialog: Baye\'s line is labelled «📱 Baye, por videollamada» (text and clip unchanged); Tari says «¡Salud, hermano!…»; the old «cuñado» clip key is dropped at load',
      !!eb && eb[1] === '{who:"📱 Baye, por videollamada",t:"¡Erda, qué discurso! ¡Salud!"}' && !!et && et[1] === '{who:"Tari",t:"¡Salud, hermano! Eso merece otra ronda."}' &&
      dz.MUTE172z.includes(dz.TARI_OLD) && !(dz.TARI_OLD in V2) && 'Otra.' in V2 && !dz.MUTE172z.includes(dz.TARI_NEW) && !/cu[ñn]ad?o/.test(dz.TARI_NEW));
    /* the early filter (where the family scenes are added to SCN) drops what the runtime drops, and is idempotent */
    const mkS = () => ({ c_almuerzo: { pick: 6, rounds: [{ who: 'Señorita Rina', say: 'a' }, { who: 'Baye', say: 'b' }, { who: 'Fredo', say: 'Ey, ¿después jugamos dominó con mi papá?' }, { who: 'Tari', say: 'c' }] },
      f_dinner: { pick: 3, rounds: [{ who: 'Tía Tachi', say: 'x' }, { who: 'Baye', say: 'y' }, { who: 'Emily', say: 'z' }] }, f_sobremesa: { rounds: [{ who: 'Baye', say: 'q' }, { who: 'Emily', say: 'r' }] },
      f_qurbono: { rounds: [{ who: 'Baye', say: 'q' }, { who: 'Fredo', say: 'con mi papá' }] }, other: { rounds: [{ who: 'Baye', say: 'kept' }] } });
    const w1 = { SCN: mkS() }; new Function('window', dz.EARLY_NOBAYE_JS)(w1); const once = JSON.stringify(w1.SCN); new Function('window', dz.EARLY_NOBAYE_JS)(w1);
    const w2 = { SCN: mkS() }; { const fn = new Function('SCN', 'const window={SCN};' + RT.slice(RT.indexOf('const NOBAYE_172z='), RT.indexOf('/* ev_novena')) + 'NOBAYE_172z.forEach(k=>noBaye1_172z(k,SCN[k]));'); fn(w2.SCN) }
    check('U10 early SCN filter: no Baye round and no «…con mi papá» in c_almuerzo, pick clamped, other scenes untouched, a second run changes nothing, same result as the runtime filter',
      once === JSON.stringify(w1.SCN) && once === JSON.stringify(w2.SCN) && w1.SCN.c_almuerzo.rounds.length === 2 && w1.SCN.c_almuerzo.pick === 2 && w1.SCN.f_dinner.pick === 2 &&
      w1.SCN.f_qurbono.rounds.length === 1 && w1.SCN.other.rounds.length === 1 && w1.HZnobaye172z === 1, once);
    const ed = dz.EDITS.find(e => e[0] === dz.SCN_ANCHOR);
    check('U11 the early filter is placed right after the family scenes are added to SCN, and the runtime also runs it at load', !!ed && ed[1] === dz.SCN_ANCHOR + dz.EARLY_NOBAYE_JS && /\nscenes_172z\(\);/.test(RT));
  }
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const src = fs.readFileSync(file, 'utf8');
    check('S1 built page: dz172a applied once, the KO restore and the Las Tierras reset are gone, new TZ copy in place', src.split('<script id="dz172a_rt">').length === 2 && !src.includes('if((st.cash|0)>S.cash)st.cash=S.cash') && !src.includes('Z.pesos>f.pz164a)Z.pesos=f.pz164a') && src.includes(dz.TZ_DIE_ES) && src.includes(dz.TZ_IN_ES));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9914));
    const E = js => C.ev(js);
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const ts = c => E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    const FIT = `(()=>{const de=document.scrollingElement;return {h:de.scrollHeight,w:de.scrollWidth,low:[...document.querySelectorAll('#view *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).slice(0,4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,24)+':'+Math.round(e.getBoundingClientRect().bottom))}})()`;
    try {
      await C.load(file, {}, { ready: 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ172zok&&window.HZshop132_test)' });
      /* ---- P: right at the ready signal, before any scene is opened, SCN holds no in-person Baye round ---- */
      const p0 = await J(`JSON.stringify({flag:window.HZnobaye172z||0,pre:window.__pre172z||null,now:${JSON.stringify(dz.NOBAYE_KEYS)}.map(k=>{const S=SCN[k];return S?{k,n:S.rounds.length,who:S.rounds.filter(r=>r&&/\\bBaye\\b/.test(r.who||"")).length,papa:S.rounds.some(r=>r&&/con mi papá/.test(r.say||""))}:{k,miss:1}}),
        orig:typeof ORIG!=="undefined"?Object.keys(ORIG).filter(k=>${JSON.stringify(dz.NOBAYE_KEYS)}.includes(k)&&ORIG[k].rounds.some(r=>r&&/\\bBaye\\b/.test(r.who||""))):[]})`);
      check('P1 at the ready signal (no scene opened yet) the family scenes hold no Baye round and no «…con mi papá»; the early filter ran', p0.flag === 1 && p0.now.every(x => !x.miss && x.n >= 1 && x.who === 0 && !x.papa) && !p0.orig.length, p0);
      if (Array.isArray(p0.pre)) check('P2 test probe placed just before the emp-rt script: the scenes are already clean when the load-time readers start', p0.pre.every(x => !x.miss && !x.who.some(w => /\bBaye\b/.test(w || '')) && !x.papa), p0.pre);
      await sleep(1500);
      for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
      check('L0 the opening reaches the barrio', await E('mode') === 'world');
      for (let i = 0; i < 6; i++) { await sleep(700); if (await E('mode') === 'world' && await E('!document.querySelector("#view *")')) break }
      await E(`window.__W=ms=>new Promise(r=>setTimeout(r,ms));window.__stall=async k=>{const T=HZshop132_test;T.S132SH.stall=k;openScreen(T.s132shStallView);await __W(900)};true`);
      /* ---- C: crates ---- */
      const c1 = await J(`(async()=>{st.cash=1000;await __stall("cajas");const v=document.getElementById("view");const cards=[...v.querySelectorAll(".cr172z-card")];
        return JSON.stringify({tab:[...v.querySelectorAll(".s132shtab")].map(t=>t.textContent.trim()),n:cards.length,t:cards.map(c=>c.innerText.replace(/\\s+/g," ")),act:(document.activeElement||{}).getAttribute&&document.activeElement.getAttribute("data-cr172z")})})()`);
      const pc = t => /60\s?% \/ 30\s?% \/ 10\s?%/.test(t) && /Común 60\s?%/.test(t) && /Poco común 30\s?%/.test(t) && /Rara 10\s?%/.test(t);
      check('C1 «Seño Toña» stall: two crates, each shows what it can bring and the exact odds (60% / 30% / 10%) before you buy, plus price', c1.tab.some(t => /Seño Toña/.test(t)) && c1.n === 2 && c1.t.every(t => /Puede traer/.test(t) && pc(t) && /\$\d+/.test(t)), c1);
      check('C2 the guarantee shows on each crate (after 4 commons in a row · 0/4); the ring starts on a crate', c1.t.every(t => /Tras 4 comunes seguidas, la próxima es poco común o rara · 0\/4/.test(t)) && c1.act === 'mercado', c1);
      const sh = await J(`(async()=>{const T=HZshop132_test,o={};for(const k of T.S132SH_STALLS){await __stall(k);o[k]=document.getElementById("view").innerText}
        T.s132shLegacy();await __W(1200);o.legacy=document.getElementById("view").innerText;const tabs=[...document.querySelectorAll("#view .seg [data-tab]")].map(b=>b.dataset.tab);
        const out={};for(const k of Object.keys(o))out[k]=(o[k].match(${CHANCE})||[null])[0];out.tabs=tabs;out.n=Object.keys(o).length;try{toWorld()}catch(_){}return JSON.stringify(out)})()`);
      check('C3 no scratch card, lottery or old mystery crate on any shelf (every stall and the old «Equipo y estilo» shelves)', sh.n >= 7 && Object.entries(sh).filter(([k]) => k !== 'tabs' && k !== 'n').every(([, v]) => v === null) && !(sh.tabs || []).includes('sup') && !(sh.tabs || []).includes('bm'), sh);
      const c4 = await J(`(async()=>{const X=HZcrate172z,T=HZshop132_test;const keep=X.rng;st.cash=1000;
        const snap=()=>{const o={};for(const k of Object.keys(st))if(!["items","look","cash","s132shop","cr172z","savedAt"].includes(k))o[k]=JSON.stringify(st[k]);return o};
        const ls0=Object.keys(localStorage).sort().join(),s0=snap(),c0=st.cash,xp0=st.xp;X.rng=()=>0;const tiers=[],pity=[];
        await __stall("cajas");for(let i=0;i<4;i++){document.querySelector('#view [data-cr172z="mercado"]').click();await __W(300);tiers.push(st.cr172z.log.slice(-1)[0][1]);pity.push(st.cr172z.pity.mercado);document.getElementById("cr172zOk").click();await __W(300)}
        const on=document.querySelector('#view [data-cr172z="mercado"]').innerText;
        document.querySelector('#view [data-cr172z="mercado"]').click();await __W(300);tiers.push(st.cr172z.log.slice(-1)[0][1]);pity.push(st.cr172z.pity.mercado);
        const v=document.getElementById("view"),box=v.querySelector(".cr172z-box");const res={txt:v.querySelector(".cr172z-res").innerText.replace(/\\s+/g," "),anim:box&&getComputedStyle(box).animationDuration,
          spin:v.querySelectorAll('[class*="reel"],[class*="spin"],[class*="slot"],[id*="reel"]').length,focus:(document.activeElement||{}).id};
        const s1=snap(),diff=Object.keys(s1).filter(k=>s1[k]!==s0[k]).concat(Object.keys(s0).filter(k=>!(k in s1)));
        X.rng=keep;return JSON.stringify({tiers,pity,on,res,spent:c0-st.cash,xp:st.xp===xp0,diff,ls:Object.keys(localStorage).sort().join()===ls0})})()`);
      check('C4 four commons in a row turn the guarantee on; the 5th crate is uncommon or better; the counter resets', JSON.stringify(c4.tiers) === '["c","c","c","c","u"]' && JSON.stringify(c4.pity) === '[1,2,3,4,0]' && /Seguro activo/.test(c4.on), c4);
      check('C5 pesos only: exactly 5 × $45 spent; nothing but items, looks, pesos and the shop counters change (no XP, no creatures, no Nivel or rank)', c4.spent === 225 && c4.xp && c4.diff.length === 0 && c4.ls, c4);
      check('C6 opening: one short animation (<= 0.6 s), no reels or slots, then the result with its tier; «Seguir» has the ring', /Sorpresa (común|poco común|rara)/.test(c4.res.txt) && parseFloat(c4.res.anim) <= 0.6 && c4.res.spin === 0 && c4.res.focus === 'cr172zOk', c4.res);
      const c7 = await J(`(async()=>{const X=HZcrate172z,T=HZshop132_test;const keep=X.rng;const s=T.s132shS();const own0=s.own.slice(),lo0=st.look.own.slice();X.rng=()=>0.95;st.cash=1000;
        document.getElementById("cr172zOk")&&document.getElementById("cr172zOk").click();await __W(300);document.querySelector('#view [data-cr172z="heroica"]').click();await __W(300);
        const g=st.cr172z.log.slice(-1)[0];const it=T.S132SH_BY[g[2]];X.rng=keep;document.getElementById("cr172zOk").click();await __W(300);
        st.cash=10;await __stall("cajas");const c0=st.cash,n0=st.cr172z.n;const off=document.querySelector('#view [data-cr172z="mercado"]');off.click();await __W(300);
        return JSON.stringify({tier:g[1],k:it&&it.k,newOwn:s.own.filter(x=>!own0.includes(x)),newLook:st.look.own.filter(x=>!lo0.includes(x)),offCls:off.className,cash:st.cash===c0,n:st.cr172z.n===n0,res:!!document.querySelector("#view .cr172z-res")})})()`);
      check('C7 a rare result is a cosmetic (an outfit you did not have), added to your looks', c7.tier === 'r' && c7.k === 'look' && c7.newOwn.length === 1 && c7.newLook.length === 1, c7);
      check('C8 short of pesos: the crate is greyed, nothing is charged, nothing opens', /off/.test(c7.offCls) && c7.cash && c7.n && !c7.res, c7);
      const pad = await J(`(async()=>{st.cash=1000;await __stall("cajas");await __W(900);const a0=document.activeElement&&document.activeElement.getAttribute("data-cr172z");const c0=st.cash;await __press(0,220);await __W(900);
        const r1={res:!!document.querySelector("#view .cr172z-res"),f:(document.activeElement||{}).id,spent:c0-st.cash};await __press(0,220);await __W(1000);
        const r2={list:!!document.querySelector("#view .cr172z-list"),f:document.activeElement&&document.activeElement.getAttribute("data-cr172z")};return JSON.stringify({a0,r1,r2})})()`);
      check('C9 pad: the ring starts on a crate, A buys and opens it, A on «Seguir» goes back to the crates with the ring on the same crate', pad.a0 === 'mercado' && pad.r1.res && pad.r1.f === 'cr172zOk' && pad.r1.spent === 45 && pad.r2.list && pad.r2.f === 'mercado', pad);
      for (const c of ['', 'ts1', 'ts2']) {
        await ts(c); const f = await J(`(async()=>{st.cash=1000;await __stall("cajas");await __W(500);const a=${FIT};document.querySelector('#view [data-cr172z="mercado"]').click();await __W(900);const b=${FIT};document.getElementById("cr172zOk").click();await __W(300);return JSON.stringify({a,b})})()`);
        check(`C10 ${c || 'default'}: the crate stall and the result fit 1280x800 with no scroll`, f.a.h <= 800 && f.a.w <= 1280 && f.b.h <= 800 && f.b.w <= 1280, f);
      }
      await ts(''); await E('try{toWorld()}catch(_){}'); await sleep(600);
      /* ---- K: knockout ---- */
      const k = await J(`(async()=>{const W=__W;const its=ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,10);st.relics.on=[];try{if(window.HZease164a){window.__e0=HZease164a;HZease164a=()=>({f:1,why:[]})}}catch(_){}
        st.hp=maxHP();const S0={xp:st.xp,cash:st.cash,items:JSON.stringify(st.items),look:JSON.stringify(st.look.own)};startBattle({mode:"boss",ch:1,title:"Prueba 172",items:its,requeue:true,atk:8,bossHP:900,intro:"¿Listo?"});await W(1300);
        const act=async right=>{const b=battle;if(!b||!b.active)return;if(b.A98&&b.A98.pick==null){const k=b.A98.o.findIndex(o=>right?o.ok:!o.ok);answer(k);await W(250);return}const q=b.queue[b.i];const k=q.opts.findIndex((o,i)=>(right?o.ok:!o.ok)&&!(b.removed||[]).includes(i));answer(k);await W(250)};
        const next=async()=>{const b=battle;if(!b||!b.active)return;if(b.A98&&b.A98.pick!=null){const g=document.getElementById("a98go");if(g)g.click();await W(300);return}if(b.phase==="timing"){strike(.5);await W(250)}if(battle&&battle.phase==="result"){nextQ();await W(300)}};
        const toQ=async()=>{for(let i=0;i<6&&battle&&battle.active;i++){if(battle.phase==="q"&&!(battle.A98&&battle.A98.pick==null))return;if(battle.A98&&battle.A98.pick==null)await act(true);await next()}};
        for(let i=0;i<4;i++){await toQ();await act(true);await next()}const mid=st.cash;
        for(let i=0;i<40&&battle&&battle.active;i++){await toQ();if(!battle||!battle.active)break;await act(false);if(st.hp<=0){await next();break}}await W(2500);
        try{if(window.__e0)HZease164a=window.__e0}catch(_){}
        const v=document.getElementById("view");const S1={xp:st.xp,cash:st.cash,items:JSON.stringify(st.items),look:JSON.stringify(st.look.own)};
        return JSON.stringify({S0,S1,mid,msg:(v.querySelector(".stack>p.muted")||{}).textContent,h1:(v.querySelector("h1")||{}).textContent})})()`);
      check('K1 a knockout keeps the pesos won in the fight (and items, looks); no XP for it', k.S1 && k.S1.cash >= k.mid && k.S1.cash >= k.S0.cash && k.S1.xp === k.S0.xp && k.S1.look === k.S0.look && Object.entries(JSON.parse(k.S0.items)).every(([i, n]) => (JSON.parse(k.S1.items)[i] | 0) >= n), k);
      check('K2 the KO copy is honest: the pesos are yours, no end prize without a win, a retry starts at full health, and it never says XP', /sin vida/i.test(k.h1 || '') && /los pesos que ganaste en la pelea son tuyos/.test(k.msg || '') && /Si no ganas, no hay premio final/.test(k.msg || '') && !/\bXP\b/.test(k.msg || ''), k);
      await E('try{clearTimers();battle.active=false;toWorld()}catch(_){}'); await sleep(800);
      /* ---- F: family framing ---- */
      const fk = await J(`JSON.stringify({miss:Object.keys(HZframe172z.FK).filter(k=>!SCN[k]),n:Object.keys(HZframe172z.FK).length})`);
      check('F0 every framed scene exists (' + fk.n + ' scenes)', fk.miss.length === 0 && fk.n >= 4, fk);
      for (const key of ['c_almuerzo', 'boss_22', 'b_heritage', 'parents']) {
        for (const c of ['', 'ts1', 'ts2']) {
          await ts(c);
          const f = await J(`(async()=>{try{toWorld()}catch(_){}await __W(600);const S=SCN["${key}"];const say0=JSON.stringify((S.rounds||[]).map(r=>[r.say,r.ok,r.en]));
            startScene("${key}");await __W(1500);const v=document.getElementById("view");const o={pre:!!v.querySelector("#ml169d")};const fr=()=>{const e=v.querySelector(".fr172z");return e?e.innerText:""};
            o.f1=fr();o.fit1=${FIT};o.t1=v.innerText;const go=document.getElementById("ml169go");if(go){go.click();await __W(1500)}
            o.f2=fr();o.fit2=${FIT};o.t2=v.innerText;o.toast=(window.HZ164f&&HZ164f.log||[]).filter(t=>/de visita desde Florida/.test(t)).length;
            /* the scene may pick or reorder its rounds when it starts; every line it shows must be one of the original lines, word for word */
            {const b=new Set(JSON.parse(say0).map(x=>JSON.stringify(x)));o.same=(SCN["${key}"].rounds||[]).every(r=>b.has(JSON.stringify([r.say,r.ok,r.en])))&&!(SCN["${key}"].rounds||[]).some(r=>/Florida/.test(r.say||""))}o.dad=/El papá de Emily/.test(o.t1+o.t2);o.vec=/Don Rafael, el vecino/.test(o.t1+o.t2);delete o.t1;delete o.t2;
            try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
          const shown = f2 => /de visita desde Florida\./.test(f2);
          check(`F1 ${key} ${c || 'default'}: the scene opens with «… de visita desde Florida» (caption, header line or toast), recorded lines unchanged, no scroll added`,
            (shown(f.f1) || shown(f.f2) || f.toast > 0) && f.same && f.fit2.w <= 1280 && (f.fit2.h <= 800 || key === 'boss_22' && c === 'ts2'), f);
          if (key === 'parents') check(`F2 parents ${c || 'default'}: the señor is «Don Rafael, el vecino», never «El papá de Emily»; «Almuerzo en casa de Don Rafael»`, !f.dad && (f.vec || !f.pre) && (/Don Rafael, el vecino\./.test(f.f1 + f.f2) || f.toast > 0), f);
        }
      }
      await ts('');
      /* ---- B: Baye is never placed (lead, s172) ---- */
      for (const key of ['c_almuerzo', 'f_dinner', 'f_sobremesa', 'f_qurbono']) {
        const b = await J(`(async()=>{try{toWorld()}catch(_){}await __W(600);startScene("${key}");await __W(1400);const v=document.getElementById("view");const seen=[v.innerText];const go=document.getElementById("ml169go");if(go){go.click();await __W(1400)}
          const R=SCN["${key}"].rounds;const o={who:R.map(r=>r.who),papa:R.some(r=>/con mi papá/.test(r.say||"")),labels:[]};
          for(let i=0;i<14;i++){seen.push(v.innerText);const lbl=(v.querySelector(".lbl")||{}).textContent||"";const m=lbl.match(/(\\d+) de (\\d+)/);if(m)o.labels.push(m[1]+"/"+m[2]);
            const opts=[...v.querySelectorAll(".opts .opt")];const ok=m&&R[+m[1]-1]?R[+m[1]-1].ok:null;const t=opts.find(x=>ok&&x.textContent.includes(ok));
            if(t&&!v.querySelector(".opt.ok,.opt.no")){t.click();await __W(800);continue}
            const nx=[...v.querySelectorAll("button")].find(x=>/Siguiente|Terminar/.test(x.textContent));if(nx){nx.click();await __W(800);continue}break}
          o.end=(v.innerText.match(/Conversación completa[^\\n]*\\n?[^\\n]*/)||[""])[0];o.baye=seen.some(t=>/\\bBaye\\b/.test(t));o.n=R.length;try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
        check(`B1 ${key}: no Baye round (and in c_almuerzo no «…con mi papá»), no «Baye» on screen, round count «de ${b.n}» matches, the scene still completes and scores`,
          !b.who.some(w => /Baye/.test(w || '')) && !b.papa && !b.baye && b.n >= 1 && b.labels.length && b.labels.every(l => l.endsWith('/' + b.n)) && new RegExp(b.n + ' de ' + b.n).test(b.end), b);
      }
      /* ---- R: ci2 story, ev_novena ---- */
      const ci = await J(`(async()=>{try{toWorld()}catch(_){}await __W(500);const H=HZci172z;H.start("ci2");await __W(1000);for(let i=0;i<3&&!H.cis;i++){const e=[...document.querySelectorAll("#view button")].find(x=>/Escuchar el cuento/.test(x.textContent));if(e)e.click();await __W(1000)}const v=document.getElementById("view");const S=H.cis.S;const ciAud=H.aud;const o={txt:v.innerText,n:[S.s.length,S.pics.length,S.seg.length],s0:S.s[0],s4:S.s[4],aud:!!ciAud};
          if(ciAud){ciAud.muted=true;const at=async t=>{ciAud.currentTime=t;try{await ciAud.play()}catch(_){}await __W(400);return Math.round(ciAud.currentTime*100)/100};o.j=[await at(0.2),await at(9.3),await at(19.2),await at(13)];ciAud.pause()}
          o.baye=/vive en otra casa/.test(o.txt);o.rina=/casa de la señorita Rina/.test(o.txt);delete o.txt;try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('R1 ci2: «Él vive en otra casa» is gone; «la casa de la familia (en Cartagena)» replaces «la casa de la señorita Rina»; pictures and timings stay aligned', !ci.baye && !ci.rina && ci.n[0] === 10 && ci.n[1] === 10 && ci.n[2] === 10 && /casa de la familia en Cartagena/.test(ci.s0) && /Todos están en la casa de la familia\./.test(ci.s4), ci);
      check('R2 ci2: the old audio under the changed or removed sentences is skipped (it never plays under text it contradicts); the rest plays', !ci.aud || (ci.j[0] >= 4.86 && ci.j[1] >= 11.4 && ci.j[2] >= 21.76 && ci.j[3] >= 13 && ci.j[3] < 14), ci);
      const nv = await J(`(async()=>{const r=SCN.ev_novena.rounds[0];const o={say:r.say,en:r.en,voiced:typeof HZvoiced==="function"?HZvoiced(r.say):null,clip:((window.HZvm88||{})[r.say]||[])[0]||null};try{toWorld()}catch(_){}await __W(400);startScene("ev_novena");await __W(1400);const go=document.getElementById("ml169go");if(go){go.click();await __W(1400)}
          const t=document.getElementById("view").innerText;o.shown=/casa de la familia/.test(t);o.tachi=/casa de Tía Tachi/.test(t);try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('R3 ev_novena: «…en la casa de la familia…», no «casa de Tía Tachi», and the old clip is not matched to the new text', /en la casa de la familia\. Después hay natilla y buñuelos\./.test(nv.say) && /family's house/.test(nv.en) && (nv.voiced !== true || nv.clip === 'W183_3_79.mp3') && !nv.tachi, nv);
      /* ---- S: no Raspa y gana in the luck games; crate stall hints ---- */
      const su = await J(`(async()=>{try{toWorld()}catch(_){}await __W(400);HZsuerte123.open();await __W(1000);const v=document.getElementById("view");const o={menu:[...v.querySelectorAll("button")].map(b=>b.textContent.trim().slice(0,30)),raspa:/Raspa y gana/.test([...v.querySelectorAll("button")].map(b=>b.textContent).join(" "))};
          try{openScreen(HZp122_suerte_test.screens.scratchHome)}catch(_){}await __W(1200);o.after=!!v.querySelector("#suBuy");o.back=/Raspa y gana/.test([...v.querySelectorAll("button")].map(b=>b.textContent).join(" "));
          st.cash=500;await __stall("cajas");await __W(300);o.hint=(v.querySelector(".s132shhint")||{}).textContent||"";try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('S1 the luck-games menu has no «Raspa y gana» entry, and a direct route into it lands back on the menu', !su.raspa && su.menu.length > 2 && !su.after && !su.back, su);
      check('S2 the crate stall hints drop «mirar de cerca», «lo quiero» and «página»', su.hint && !/mirar de cerca|lo quiero|página/.test(su.hint) && /comprar/.test(su.hint), su.hint);
      /* ---- T: El brindis lines 2 and 3 are text-only until re-recorded ---- */
      const tb = await J(`(()=>{const V=window.HZvm88||{};let T=null;try{T=typeof TOAST!=="undefined"?TOAST:null}catch(_){}
        if(!T)for(const sc of document.scripts){const x=sc.text,i=x.indexOf("const TOAST=[");if(i<0)continue;const j=x.indexOf("];\\nlet TST",i);if(j>i){try{T=new Function("return "+x.slice(i+12,j+1))()}catch(_){}}break}const L=[${JSON.stringify(dz.TOAST2_ES)},${JSON.stringify(dz.TOAST3_ES)}];
        const nk=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-zñ0-9 ]+/g," ").replace(/\\s+/g," ").trim();const norm=new Set(Object.keys(V).map(nk));
        return JSON.stringify({lbl:T&&T[2][0],o3:T&&T[2][1],o2:T&&T[1][1][0],key:L.map(t=>Object.prototype.hasOwnProperty.call(V,t)),nkey:L.map(t=>norm.has(nk(t))),clip:L.map(t=>(V[t]||[])[0]||null),old:Object.prototype.hasOwnProperty.call(V,${JSON.stringify(dz.MUTE172z[0])}),
          play:L.map(t=>window.HZplayLine?HZplayLine(t):null),rina:Object.keys(V).filter(k=>/^Rina, Baye/.test(k)).length})})()`);
      check('T1 El brindis on the page: step 3 «La señorita Rina y Baye» with the three «Señorita Rina, Baye:» options; line 2 is the new thanks', tb.lbl === 'La señorita Rina y Baye' && tb.o3 && tb.o3[0] === dz.TOAST3_ES && tb.o3.every(t => /^Señorita Rina, Baye: /.test(t)) && tb.o2 === dz.TOAST2_ES, tb);
      check('T2 toast lines 2 and 3 play their own fx183w clips, or none before that step; the old «tanta comida rica» key is gone', (tb.clip.join() === 'W183_3_59.mp3,W183_3_60.mp3' || tb.key.every(x => !x) && tb.nkey.every(x => !x) && tb.play.every(x => x !== true)) && !tb.old && tb.rina === 0, tb);
      /* ---- T3: the table dialog after «Levantar la copa» ---- */
      const td = await J(`(async()=>{try{toWorld()}catch(_){}await __W(500);const V=window.HZvm88||{};const o={lines:[],key:{old:Object.prototype.hasOwnProperty.call(V,${JSON.stringify(dz.TARI_OLD)}),nw:Object.prototype.hasOwnProperty.call(V,${JSON.stringify(dz.TARI_NEW)}),baye:Object.prototype.hasOwnProperty.call(V,"¡Erda, qué discurso! ¡Salud!"),clip:(V[${JSON.stringify(dz.TARI_NEW)}]||[])[0]||null}};
        o.play=[window.HZplayLine?HZplayLine(${JSON.stringify(dz.TARI_NEW)}):null,window.HZplayLine?HZplayLine(${JSON.stringify(dz.TARI_OLD)}):null];
        let A=null;for(const sc of document.scripts){const x=sc.text,i=x.indexOf("document.getElementById(\\"tbRaise\\").onclick=()=>{toWorld();setTimeout(()=>dialog(");if(i<0)continue;const a=x.indexOf("[",i),j=x.indexOf("],()=>openScreen(toastEnd)",a);if(a>i&&j>a){try{A=new Function("return "+x.slice(a,j+1))()}catch(_){}}break}
        o.raise=Array.isArray(A);o.src=A;if(A)dialog(A);await __W(900);
        for(let i=0;i<10;i++){const d=document.getElementById("dlg");if(!d||d.hidden)break;const w=document.getElementById("dlgWho"),t=document.getElementById("dlgTxt");
          o.lines.push([(w&&w.firstChild&&w.firstChild.nodeType===3?w.firstChild.nodeValue:(w||{}).textContent||"").trim(),(t&&t.dataset.full)||""]);try{showLine()}catch(_){break}await __W(500)}
        try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      if (!td || !Array.isArray(td.lines)) throw new Error('T3 probe: ' + String(td).slice(0, 300));
      const tbaye = td.lines.filter(l => /Baye/.test(l[0]) || /Baye/.test(l[1]));
      check('T3 after the toast: every Baye line comes through the call («📱 Baye, por videollamada»), Tari says «¡Salud, hermano! Eso merece otra ronda.», no «cuñado/cuñao» from Tari or Fredo; Tari\'s old clip is gone and the new text plays its fx183w clip, or none before that step',
        td.raise && td.lines.length >= 6 && tbaye.length >= 1 && tbaye.every(l => l[0] === dz.BAYE_CALL_WHO) && td.lines.some(l => l[0] === 'Tari' && l[1] === dz.TARI_NEW) &&
        !td.lines.some(l => /^(Tari|Fredo)$/.test(l[0]) && /cu[ñn]ad?o/i.test(l[1])) && !td.key.old && td.play[1] !== true && (td.key.clip === 'W183_3_152.mp3' || !td.key.nw && td.play[0] !== true), td);
      check('L9 no page errors', C.exc.length === 0, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e).slice(0, 300)) }
    finally { C.close() }
  }
  console.log(`\ndz172a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exitCode = fail.length ? 1 : 0;
})();
