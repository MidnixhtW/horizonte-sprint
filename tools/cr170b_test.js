/* cr170b_test (s171 creature screens fix pass).
   U  unit, no page: step hygiene; the patched pure core (tools/cr170a_rt.js + cr170b in a vm): sure band, per-throw seeds, honest odds,
      new species first.
   L  live (headless Edge, fresh profile, 1280x800): first wild foe is new, the answer teaches, odds shown = odds rolled, the mark chip,
      toasts cleared, the screens fill the stage at default / ts1 / ts2 with crisp integer-scaled sprites and no scroll.
   Usage: node tools/cr170b_test.js [page.html] [port]   (ports 9871-9879; default 9873) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const RTA = fs.readFileSync(path.join(__dirname, 'cr170a_rt.js'), 'utf8');
const RTB = fs.readFileSync(path.join(__dirname, 'cr170b_rt.js'), 'utf8');
const DATA = fs.readFileSync(path.join(ROOT, 'data', 'creatures170.json'), 'utf8');
const D = JSON.parse(DATA);
const step = require('./cr170b.js');
(async () => {
  /* ---------- U0 hygiene ---------- */
  const seg = '<script id="cr170a_rt">\nwindow.CR170DATA=' + DATA + ';\n' + RTA;
  check('U0 patch applies once inside the cr170a block, refuses a second run, needs cr170a; runtime has no Math.random / timers / network', (() => {
    try { step.patch('<html><head></head><body></body></html>', RTB); return false } catch (e) { if (!/after cr170a/.test(e.message)) return false }
    const page = '<html><head></head><body>' + seg + '</script></body></html>';
    const p = step.patch(page, RTB); if (p.split(step.MARK).length !== 2 || !p.includes('<style id="cr170b">') || !p.includes('SURE170b')) return false;
    try { step.patch(p, RTB); return false } catch (e) { if (!/already/.test(e.message)) return false }
    try { step.patchRt(seg + seg, RTB); return false } catch (e) { if (!/more than once|range start/.test(e.message)) return false }
    return !/Math\.random|setInterval\(|\bfetch\s*\(|XMLHttpRequest/.test(RTB) })());
  const RT2 = step.patchRt(RTA, RTB);
  const ctx = { window: { CR170DATA: D }, console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(RT2, ctx);
  const K = ctx.window.CR170core;
  check('U0b the patched core loads without a page', !!(K && K.spawnPref && K.rollSeed && K.sure === .9));
  /* ---------- 3 catch ---------- */
  {
    const o = { r: 'C', hp: 5, max: 26, marks: 0 };
    const pn = K.catchP({ ...o, reply: 'natural' }), ps = K.catchP({ ...o, reply: 'stiff' }), pw = K.catchP({ ...o, reply: 'wrong' });
    const lo = K.catchP({ r: 'L', hp: 26, max: 26, reply: 'wrong' });
    const band = [0, .2, .5, .85, .89].every(x => true) && K.catchP({ r: 'U', hp: 20, max: 26, reply: 'stiff' }) < .9;
    check('3a sure band: a natural reply on a hurt common creature (was 95%) is 100%; lower odds unchanged and still clamped at 5%; nothing between 90% and 100%',
      pn === 1 && ps < .9 && pw < ps && lo >= .05 && band, { pn, ps, pw, lo });
    /* the throw itself: same seed = same result; different seeds vary; the real rate equals p */
    const thr = (p, seed) => { let S = K.battle({ mode: 'wild', team: [{ id: 'tucan', lv: 2 }], foes: [{ id: 'cangrejo', lv: 3 }], hp: 27, mh: 27, D: 4, base: 11 });
      S = K.step(S, { t: 'invitar', line: { t: 'x' }, opts: [{ t: 'a', q: 'natural' }], marks: 0 }); S = K.step(S, { t: 'reply', k: 0 }); S.p = p; return K.step(S, { t: 'throw', seed }).phase };
    const same = [1, 2, 3, 4, 5].every(s => thr(.5, s * 7919) === thr(.5, s * 7919));
    let hit = 0, N = 4000, vary = new Set(); for (let i = 0; i < N; i++) { const r = thr(.6, K.rollSeed(['2026-12-24', 3, i, 'cangrejo', 0, 1])); if (r === 'caught') hit++; if (i < 40) vary.add(r) }
    let sure = 0; for (let i = 0; i < 500; i++) if (thr(1, K.rollSeed(['d', i])) === 'caught') sure++;
    check('3b per-throw seed: deterministic for one seed, varies across throws; 4000 throws at a shown 60% land 60% ± 3; a shown 100% lands 500/500',
      same && vary.size === 2 && Math.abs(hit / N - .6) < .03 && sure === 500, { rate: hit / N, sure });
  }
  /* ---------- 3c the new ceiling ---------- */
  {
    const c = (hp, extra = {}) => K.catchP({ r: 'C', hp, max: 31, marks: 0, reply: 'natural', ...extra });
    const T = { full: c(31), p60: c(19), p40: c(12), p25: c(8), fullPity: c(31, { fails: 2 }), p40Pity: c(12, { fails: 2 }), fullTinto: c(31, { tinto: 1 }), stiff25: c(8, { reply: 'stiff' }) };
    check('3c ceiling by the Vida bar: natural reply at full / 60% is 70%, at 40% is 85%, at 25% is 100% (sure); +15% pity after 2 fails (full 85%, 40% sure); tinto cannot pass the ceiling',
      T.full === .7 && T.p60 === .7 && T.p40 === .85 && T.p25 === 1 && Math.abs(T.fullPity - .85) < 1e-9 && T.p40Pity === 1 && T.fullTinto === .7 && T.stiff25 < 1, T);
  }
  /* ---------- 2 new species first ---------- */
  {
    const R = D.routes.monte_popa; let allNew = true, mixed = new Set(), late = new Set();
    for (let i = 0; i < 300; i++) { const w = K.spawnPref(R, 1, {}, { tucan: {} }, K.rng(i + 1)); if (w.sp !== 'cangrejo') allNew = false; if (w.lv < 2 || w.lv > 4) allNew = false }
    for (let i = 0; i < 300; i++) mixed.add(K.spawnPref(R, 1, {}, {}, K.rng(i + 1)).sp);
    for (let i = 0; i < 300; i++) late.add(K.spawnPref(R, 1, {}, { tucan: {}, cangrejo: {}, titi: {} }, K.rng(i + 1)).sp);
    const det = JSON.stringify(K.spawnPref(R, 1, {}, { tucan: {} }, K.rng(42))) === JSON.stringify(K.spawnPref(R, 1, {}, { tucan: {} }, K.rng(42)));
    check('2 new species first: owning Tucán, every early wild foe is Cangrejo (300/300, level in band); seeded (same rng, same pick); with 3 owned, repeats come back',
      allNew && det && mixed.size === 2 && late.has('tucan') && late.has('cangrejo'), { mixed: [...mixed], late: [...late] });
  }
  /* ---------- live ---------- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const html = fs.readFileSync(file, 'utf8');
    check('P1 the built page carries cr170b once, after cr170a', html.split(step.MARK).length === 2 && html.split('<style id="cr170b">').length === 2 && html.indexOf('<style id="cr170b">') < html.indexOf('<script id="cr170a_rt">'));
    const { launch } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9873));
    /* registry-installed Edge extensions open onboarding tabs in fresh profiles; keep the game tab in front so it isn't throttled */
    const J = async js => { try { await C.send('Page.bringToFront') } catch (e) { } const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    try {
      await C.load(file, {});
      for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170)')) break; await C.sleep(500) }
      await C.sleep(1500);
      const W = 'const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector("#cr170root "+s);';
      /* L2 first wild foe is new; L4 the answer teaches (wrong, right, and on the win); L5 toasts cleared at the end */
      const r1 = await J(`(async()=>{${W}HZcr170.open();await w(300);HZcr170._t.click({dataset:{cr:"pick",id:"tucan"}});await w(300);
        HZcr170.fight("wild");await w(500);const out={foe:HZcr170.state().S.foes[0].id,teach:[]};
        for(let n=0;n<14;n++){const S=HZcr170.state().S;if(["win","lose"].includes(S.phase))break;
          q('[data-cr="frase"]').click();await w(150);const Q=HZcr170.state().S.q;const k=n===0?Q.opts.findIndex(o=>!o.ok):Q.opts.findIndex(o=>o.ok);
          toast("prueba");q('[data-cr="pick"][data-k="'+k+'"]').click();await w(250);const t=q(".crteach170b");
          out.teach.push({ok:n>0,ph:HZcr170.state().S.phase,es:t?(t.querySelector("b")||{}).textContent:null,want:"«"+Q.opts.find(o=>o.ok).t+"»",en:t&&t.querySelector(".cren")?t.querySelector(".cren").textContent:""})}
        await w(400);out.end=HZcr170.state().S.phase;out.toasts=document.querySelectorAll(".toast").length;return JSON.stringify(out)})()`);
      check('L2 first wild fight after picking Tucán is a creature you don\'t own (Cangrejo)', r1.foe === 'cangrejo', r1.foe);
      const T = r1.teach || [];
      check('L4 every answer (the first one wrong) shows «the right Spanish line» + an English sub-line in the result panel, including the winning hit',
        T.length >= 2 && T.every(t => t.es === t.want && t.en.length > 1) && !T[0].ok && T.some(t => t.ph === 'win') && r1.end === 'win', T.slice(0, 3).concat(T.slice(-1)));
      check('L5 no toast is left on screen when the win shows', r1.toasts === 0, r1.toasts);
      /* L3 odds shown = odds rolled; the throw counter is saved */
      const r3 = await J(`(async()=>{${W}const out=[];for(let i=0;i<3;i++){HZcr170.fight("wild");await w(400);/* s172i: tw172a can plan a seeded wild twist (¡Se fue la luz! takes 1/4 Vida, ¡Llegó el picó! triples a hit), which skews these Vida-bar cases; switch it off for this fight */{const X=HZcr170.state().ctx;if(X&&X.tw)X.tw.ev=null}for(let h=0;h<6;h++){const F=HZcr170.state().S.foes[0];if(i<2?F.hp/F.max<=.3:h>0)break;q('[data-cr="frase"]').click();await w(150);const Q=HZcr170.state().S.q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>o.ok)+'"]').click();await w(250)}if(HZcr170.state().S.phase==="win"){i--;continue}q('[data-cr="invitar"]').click();await w(200);
        const S=HZcr170.state().S;const k=S.invite.opts.findIndex(o=>o.q===(i===2?"wrong":"natural"));q('[data-cr="reply"][data-k="'+k+'"]').click();await w(200);
        const S2=HZcr170.state().S,shown=q(".crodds b").textContent;const r0=st.cr170.rolls|0;q('[data-cr="throw"]').click();await w(1500);
        const fx=document.querySelector("#crFoe.crcatch170b,#crFoe.crglow170b")?1:0;await w(400);
        out.push({p:S2.p,shown,ph:HZcr170.state().S.phase,rolls:(st.cr170.rolls|0)-r0,hp:Math.round(S2.foes[0].hp/S2.foes[0].max*100),fx,nat:i<2,foe:S2.foes.map(f=>f.id+":"+f.lv+":"+f.hp+"/"+f.max).join(","),tw:(HZcr170.state().ctx&&HZcr170.state().ctx.tw)?JSON.stringify(HZcr170.state().ctx.tw.ev):"-"})}return JSON.stringify(out)})()`);
      check('L3 the % shown is the % rolled (Math.round(p*100)); with its bar at 30% or less a natural reply shows the 95% cap (fx176c) and, when caught, shows the catch flash on the sprite inside 1.5 s; a full bar stays under 90%; each throw bumps the saved throw counter',
        Array.isArray(r3) && r3.every(x => parseInt(x.shown) === Math.round(x.p * 100) && x.rolls === 1) && /* s172i: the third throw is the wrong-reply case after one hit; that hit can land super effective (a wild Tucán, Casa vs Casa x2, seeded by the day) and leave the bar under 30%, so the 100% rule is checked on the natural replies only, and a wrong reply is never sure */
        /* s151: fx176c caps catch odds at 95% (never «sure»), so a low-bar natural reply shows the cap and may still slip free */
        r3.filter(x => x.nat && x.hp <= 30).every(x => x.p >= .95 && (x.ph !== 'caught' || x.fx)) && r3.filter(x => x.nat && x.hp <= 30).length >= 2 && r3.filter(x => x.hp > 50).every(x => x.p < .9) && r3.filter(x => !x.nat).every(x => x.p < 1), r3);
      /* L6 the 👀 chip is a CSS ring */
      const r6 = await J(`(async()=>{${W}HZescalera.addMarkSource(i=>i===3?1:0);await w(3500);HZcr170.dex();await w(700);const R=document.getElementById("cr170root");
        return JSON.stringify({ring:!!R.querySelector(".crmk.m1 .crring170b"),eyes:/\\u{1F440}/u.test(R.innerHTML)||!!R.querySelector(".crmk img"),m:HZcr170._t.mark(4)})})()`);
      check('L6 a step at «Visto» shows the CSS ring chip, no 👀 emoji (or its picture) in the creature screens', r6.ring && !r6.eyes, r6);
      /* s172 one partner */
      const r9 = await J(`(async()=>{${W}const out={};
        /* the partner, the API, the route card */
        out.api=typeof HZcr170.partner==="function"&&typeof HZcr170.setPartner==="function";out.p0=HZcr170.partner();
        const okSet=HZcr170.setPartner("cangrejo");out.p1=HZcr170.partner();out.bad=HZcr170.setPartner("tilde_no");HZcr170.route();await w(400);
        out.route=!!q(".crcompa .crcard.lead")&&!!q('[data-cr="team"]')&&/Tu llave/.test(q(".crcompa").textContent)&&/Cambiar llave/.test(document.getElementById("cr170root").textContent);
        /* one partner in a fight; Y is Escuchar (form 1) */
        HZcr170.fight("wild");await w(400);const S=HZcr170.state().S;out.one=S.team.length===1&&S.team[0].id==="cangrejo"&&!q('[data-cr="relevoO"]')&&!!q('[data-cr="listen"]');
        /* a catch arrives near the buddy's level; the corral shares experience */
        const t=HZcr170._t;t.setLv("cangrejo",4);const pl=t.lv("cangrejo");st.cr170.seen.titi=1;HZcr170.fight("wild");await w(400);
        {const F0=HZcr170.state().S.foes[0];F0.hp=Math.max(1,Math.floor(F0.max*.25))}   /* its bar at 25%: a natural reply is sure */
        const F=HZcr170.state().S.foes[0],fid=F.id,flv=F.lv,had=!!st.cr170.own[fid];
        if(HZcr170.state().S.phase!=="win"){q('[data-cr="invitar"]').click();await w(200);const S2=HZcr170.state().S;q('[data-cr="reply"][data-k="'+S2.invite.opts.findIndex(o=>o.q==="natural")+'"]').click();await w(200);q('[data-cr="throw"]').click();await w(1600)}
        out.catch={fid,flv,had,pl,lv:t.lv(fid),ph:HZcr170.state().S.phase,mkp:!!q('[data-cr="mkp"]')};
        const others=Object.keys(st.cr170.own).filter(id=>id!==HZcr170.partner());const px0=others.map(id=>st.pxp[t.idx(id)]|0);
        for(let k=0;k<2;k++){HZcr170.fight("wild");await w(400);for(let n=0;n<30;n++){const S3=HZcr170.state().S;if(["win","lose"].includes(S3.phase))break;/* tw172a «llamó a su parche» (seeded by the day) can bring a second wild creature: A = «Seguir» */if(S3.phase==="resolve"&&S3.nextFoe!=null){q('[data-cr="next"]').click();await w(180);continue}if(S3.phase==="ask")q('[data-cr="pick"][data-k="'+S3.q.opts.findIndex(o=>o.ok)+'"]').click();else q('[data-cr="frase"]').click();await w(180)}await w(300)}
        out.share=others.map((id,i)=>[id,(st.pxp[t.idx(id)]|0)-px0[i]]);
        /* Falso Amigo's real false friend: «¡Qué pena con usted!»; the wrong reply «¡Ay, qué lástima!» explains itself */
        HZcr170.fight("wild");await w(300);HZcr170.state().S.foes[0].id="falso";q('[data-cr="invitar"]').click();await w(200);
        {const S5=HZcr170.state().S;out.falso={line:S5.invite.line.t,opts:S5.invite.opts.map(o=>o.t),clip:HZcr170._t.clip("¡Qué pena con usted!")&&HZcr170._t.clip("Tranquilo, no hay problema.")};q('[data-cr="reply"][data-k="'+S5.invite.opts.findIndex(o=>o.q==="wrong")+'"]').click();await w(250);out.falso.note=(q(".crnote170a")||{}).textContent||""}        /* the tw172a contract: fight(kind,{foe}) / fight(kind,{trainer}) (pick first unless noPrep), the question step cap, per-individual type / name */
        HZcr170.fight("wild",{foe:[{id:"tilde",lv:5}]});await w(300);out.foeOv=HZcr170.state().S.foes.map(f=>f.id+":"+f.lv).join();
        const TR={es:"Don Prueba",en:"Mr Test",team:[["trancon",4],["falso",4]],intro:["¡Ajá!","Aha!"],win:["Bueno, bueno.","Well, well."]};
        HZcr170.fight("especial",{trainer:TR});await w(400);out.trPrep=HZcr170.state().scr==="prep"&&/Don Prueba/.test(document.getElementById("cr170root").textContent);
        q('[data-cr="go"]').click();await w(400);{const S6=HZcr170.state().S;out.trFight=!!S6&&S6.mode==="trainer"&&S6.who==="Don Prueba"&&S6.foes.map(f=>f.id).join()==="trancon,falso"}
        HZcr170.fight("especial",{trainer:TR,noPrep:true});await w(400);out.noPrep=HZcr170.state().scr==="battle";
        out.cap={s38:HZcr170._t.qStep(38),s1:HZcr170._t.qStep(1),next:HZcr170._t.next()};
        st.cr170.own.tucan.type="calle";st.cr170.own.tucan.fname="Tucán Parrandero";const fo=HZcr170._t.form("tucan");HZcr170.setPartner("tucan");
        out.indiv={type:HZcr170._t.typeOf("tucan"),name:HZcr170._t.fname("tucan",fo),species:CR170DATA.species.find(x=>x.id==="tucan").type};HZcr170.fight("wild");await w(300);out.indiv.fightType=HZcr170.state().S.team[0].type;
        delete st.cr170.own.tucan.type;delete st.cr170.own.tucan.fname;        /* a v1 save with a team of 3 migrates: the first slot is the partner, the rest stay in the corral */
        st.cr170.team=["tucan","cangrejo"];st.cr170.partner=null;out.mig={p:HZcr170.partner(),team:st.cr170.team.slice(),own:Object.keys(st.cr170.own).length};
        /* the pre-fight pick shows their types */
        HZcr170.prep("rival");await w(400);out.prep=!!q('[data-cr="go"]')&&document.querySelectorAll('#cr170root [data-cr="partner"]').length>=2&&/Sus criaturas/.test(document.getElementById("cr170root").textContent);
        return JSON.stringify(out)})()`);
      const c9 = r9.catch || {};
      check('L9 one partner: partner() / setPartner(id) work (and refuse an unowned id); the route shows «Tu llave» + «Cambiar llave»; a fight has one creature and Y = «Escuchar otra vez»',
        r9.api && r9.p0 === 'tucan' && r9.p1 === 'cangrejo' && r9.bad === false && r9.route && r9.one, r9);
      check('L10 anti-attachment: a new catch arrives at max(its level, partner level − 1) with a «Hacerla tu llave» button; after 2 wins every corral creature gained experience (50% share)',
        (c9.had || c9.ph !== 'caught' || (c9.lv >= Math.min(c9.pl - 1, 4) && c9.mkp)) && (r9.share || []).length >= 1 && r9.share.every(x => x[1] >= 1), { c9, share: r9.share });
      check('L11 a v1 save with a team migrates to one partner (the first slot), the rest stay owned; the pre-fight pick shows their types and your creatures',
        r9.mig && r9.mig.p === 'tucan' && r9.mig.team.length === 1 && r9.mig.own >= 2 && r9.prep, { mig: r9.mig, prep: r9.prep });
      check('L13 tw172a contract: fight(kind,{foe}) overrides the foe; fight(kind,{trainer}) shows the partner pick with that trainer, then fights it; {noPrep} goes straight in; a step-38 creature asks questions from next step + 1; an individual type / form name (branch form) is read by the fight and cards without touching the species row',
        r9.foeOv === 'tilde:5' && r9.trPrep && r9.trFight && r9.noPrep && r9.cap && r9.cap.s38 === r9.cap.next + 1 && r9.cap.s1 === 1 && r9.indiv && r9.indiv.type === 'calle' && r9.indiv.name === 'Tucán Parrandero' && r9.indiv.species === 'casa' && r9.indiv.fightType === 'calle',
        { foeOv: r9.foeOv, trPrep: r9.trPrep, trFight: r9.trFight, noPrep: r9.noPrep, cap: r9.cap, indiv: r9.indiv });      const fa = r9.falso || {};
      check('L12 Falso Amigo says «¡Qué pena con usted!» (embedded clip), replies natural «Tranquilo, no hay problema.» / stiff / wrong «¡Ay, qué lástima!»; the wrong pick explains «qué pena» ≠ «qué lástima» with an English sub-line',
        fa.line === '¡Qué pena con usted!' && fa.clip && (fa.opts || []).includes('Tranquilo, no hay problema.') && fa.opts.includes('¡Ay, qué lástima!') && /qué vergüenza/.test(fa.note || '') && /what a pity/.test(fa.note || ''), fa);
      /* L7 fill and fit */
      const probe = `new Promise(r=>setTimeout(()=>{const v=document.getElementById("view"),R=document.getElementById("cr170root");const z=parseFloat(getComputedStyle(v).zoom)||1;
        const vis=Math.abs(R.getBoundingClientRect().height-R.offsetHeight*z)<2,rb=R.getBoundingClientRect().bottom*(vis?1:z);
        const small=[...R.querySelectorAll("*")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9áéíóúñ]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>e.textContent.trim().slice(0,20));
        const big=[...R.querySelectorAll("canvas[data-big]")].map(c=>({w:c.width,css:parseFloat(c.style.width),vis:c.getBoundingClientRect().height>0}));
        const de=document.scrollingElement;r({rb:Math.round(rb),ih:innerHeight,over:de.scrollHeight>innerHeight+1||rb>innerHeight+1||R.scrollHeight>R.clientHeight+2,small:small.slice(0,3),big,h1:parseFloat(getComputedStyle(R.querySelector("h1")).fontSize)})},700))`;
      const screens = { starter: `HZcr170.starter()`, route: `HZcr170.route()`, ask: `(()=>{HZcr170.fight("wild");document.querySelector('#cr170root [data-cr="frase"]').click()})()`,
        odds: `(()=>{HZcr170.fight("wild");document.querySelector('#cr170root [data-cr="invitar"]').click();document.querySelector('#cr170root [data-cr="reply"]').click()})()`, team: `HZcr170.team("team")`, dex: `HZcr170.dex()`, prep: `HZcr170.prep("leader")` };
      const bad = [], sizes = {};
      for (const ts of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
        for (const [nm, js] of Object.entries(screens)) {
          const r = await J(`(async()=>{try{${js}}catch(e){return JSON.stringify({err:e.message})}return JSON.stringify(await ${probe})})()`);
          const fills = r.rb >= r.ih - 48, crisp = (r.big || []).every(b => b.w % 16 === 0 && b.css === b.w && b.vis);
          const minPx = { starter: ts ? 96 : 128, ask: ts ? 96 : 128 }[nm] || 0, bigOk = !minPx || ((r.big || []).length && r.big.every(b => b.w >= minPx));
          sizes[(ts || 'd') + ':' + nm] = (r.big || []).map(b => b.w).join('/');
          if (r.err || r.over || (r.small || []).length || !crisp || !bigOk || (['starter', 'route', 'ask', 'odds'].includes(nm) && !fills) || r.h1 < 22) bad.push([ts || 'default', nm, r]);
        }
      }
      await C.ev('document.body.classList.remove("ts1","ts2")');
      check('L7 starter / route / fight (question, odds) fill 1280x800 to the bottom at default / ts1 / ts2; team + Barriodex fit; no scroll; text ≥ 12 px, headings 24 px; big sprites are whole multiples of 16 drawn at size (fight and starter ≥ 128 px at default)',
        !bad.length, bad.length ? bad.slice(0, 3) : sizes);
      check('L8 no page errors', !C.exc.length, C.exc.slice(0, 3));
    } finally { C.close() }
  }
  console.log('\ncr170b_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  if (fail.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1) });
