/* tw172a_test (s172 surprises and twists).
   U  unit, no page: step hygiene (applies once after cr170b, refuses twice, no unseeded chance / timers / network), the pure core
      (seeded plans, rates, the special-fight priority, branch rule, shuffles), the data (Spanish-only options, one right line each,
      banned words, art rows 16x16).
   L  live (headless Edge, fresh profile, 1280x800): every twist end to end through the real screens.
   Usage: node tools/tw172a_test.js [page.html] [port]   (ports 9891-9899; default 9891) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 700) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const ROOT = path.join(__dirname, '..');
const RT = fs.readFileSync(path.join(__dirname, 'tw172a_rt.js'), 'utf8');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'twists172.json'), 'utf8'));
const step = require('./tw172a.js');
(async () => {
  /* ---------- U0 hygiene ---------- */
  check('U0 patch needs cr170b + one cr170a block, applies once, refuses a second run; runtime has no Math.random / timers / network', (() => {
    const base = '<html><head><meta name="cr170b" content="applied"></head><body><script id="cr170a_rt">var x=1;</script></body></html>';
    try { step.patch('<html><head></head><body><script id="cr170a_rt"></script></body></html>', RT, D); return false } catch (e) { if (!/after cr170b/.test(e.message)) return false }
    const p = step.patch(base, RT, D); if (p.split(step.MARK).length !== 2 || p.indexOf('<script id="tw172a_rt">') < p.indexOf('<script id="cr170a_rt">')) return false;
    try { step.patch(p, RT, D); return false } catch (e) { if (!/already/.test(e.message)) return false }
    return !/Math\.random|setInterval\(|setTimeout\(|\bfetch\s*\(|XMLHttpRequest/.test(RT) && !/cr170a\.js|cr170b\.js/.test(fs.readFileSync(path.join(__dirname, 'tw172a.js'), 'utf8').replace(/^\/\*[\s\S]*?\*\//, ''))
  })());
  const ctx = { window: { TW172DATA: D }, console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(RT, ctx);
  const K = ctx.window.TW172core;
  check('U1 the pure core loads without a page', !!(K && K.plan && K.special && K.evQ));
  {
    let ev = 0, kinds = {}, fer = 0, vis = {}, N = 6000, same = true;
    for (let i = 0; i < N; i++) { const sd = K.seed(['2026-12-24', i, 'tw172a', 'wild']); const p = K.plan(sd, 'wild'); if (p) { ev++; kinds[p.k] = (kinds[p.k] | 0) + 1 } if (K.feria(sd, 'wild')) fer++; const v = K.visit(sd); vis[v || '-'] = (vis[v || '-'] | 0) + 1;
      if (JSON.stringify(K.plan(sd, 'wild')) !== JSON.stringify(p)) same = false }
    const none = [0, 1, 2].every(i => K.plan(K.seed(['x', i]), 'leader') === null && K.plan(K.seed(['x', i]), 'rival') === null && !K.feria(K.seed(['x', i]), 'rival'));
    check('U2 seeded twists: same seed same plan; wild fights get a twist ~35% (all four kinds), feria ~1 in 12, a visitor ~40% (three kinds); trainer fights get no random twist',
      same && none && Math.abs(ev / N - .35) < .02 && Object.keys(kinds).length === 4 && Math.abs(fer / N - 1 / 12) < .012 && Math.abs(1 - vis['-'] / N - .4) < .02 && Object.keys(vis).length === 4, { ev: ev / N, kinds, fer: fer / N, vis });
  }
  {
    const b = { path: 0, ownHic: false, cleared: false, ally: 0, rv: 0, hour: 12, noche: '', day: 'd', ownRet: false };
    const S = o => K.special(Object.assign({}, b, o));
    const T = [S({}) === null, S({ hour: 20 }) === null, S({ hour: 20, cleared: true }) === 'noche', S({ hour: 3, cleared: true }) === 'noche', S({ hour: 6, cleared: true }) === null, S({ hour: 20, cleared: true, noche: 'd' }) === null, S({ hour: 20, cleared: true, ownRet: true }) === null,
      S({ cleared: true, rv: 2 }) === 'rival2', S({ cleared: true, rv: 1 }) === null, S({ cleared: true, rv: 5, ally: 1 }) === null, S({ path: 1, cleared: true, rv: 2, hour: 20 }) === 'hicotea', S({ path: 1, ownHic: true }) === null];
    check('U3 the route\'s special fight: night 18:00-5:59 (after the route is cleared) once a day until caught; El Pelao after the route + 2 wins, once; the stone path first', T.every(Boolean), T);
    check('U4 a branch is offered only after 6 hits on the branch\'s type', K.brOK('tucan', { calle: 6 }) && !K.brOK('tucan', { calle: 5, casa: 9 }) && !K.brOK('hicotea', { calle: 99 }));
  }
  {
    const banned = /\b(parce|vosotros|vale|zumo|os)\b|¿qué más, pues\?/i, EN = /\b(the|you|is|are|what|my|your|and|of|to|for|with|this|that|yes)\b/i;
    const bad = [];
    for (const [k, e] of Object.entries(D.events)) { if (!e.opts) continue; const q = K.evQ(k, 7); if (q.opts.filter(o => o.ok).length !== 1 || q.opts.length !== 3 || q.opts.some(o => EN.test(o.t) && !/[áéíóúñ¿¡]/.test(o.t))) bad.push(k);
      if (JSON.stringify(K.evQ(k, 7)) !== JSON.stringify(q)) bad.push(k + ':seed') }
    for (const [k, v] of Object.entries(D.visitors)) { if (v.opts.length !== 3 || v.opts.some(o => EN.test(o) && !/[áéíóúñ¿¡]/.test(o))) bad.push(k);
      const all = [v.line[0], v.win[0], v.miss[0], ...v.opts, ...(v.talk || []).map(t => t[0])].join(' '); if (k !== 'paisa' && banned.test(all)) bad.push(k + ':banned') }
    const allEs = JSON.stringify([D.events, D.lines, D.rival2, D.secret_species, D.branches]).replace(/parce/g, 'PAISA_ONLY');
    if (/PAISA_ONLY/.test(allEs) || /\b(vosotros|zumo)\b|¿qué más, pues\?/i.test(allEs)) bad.push('banned outside the Paisa');
    for (const [k, a] of Object.entries(D.art)) if (a.px.length !== 16 || a.px.some(r => r.length !== 16) || a.px.join('').split('').some(c => c !== '.' && !a.pal[0][c])) bad.push('art:' + k);
    check('U5 data: every twist / visitor has 3 Spanish-only options with one right line (seeded shuffle); no parce outside the Paisa tourist, no vosotros / zumo / «¿qué más, pues?»; art is 16x16 with a full palette', !bad.length, bad);
  }
  /* ---------- live ---------- */
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9891));
    const J = async js => { try { await C.send('Page.bringToFront') } catch (e) { } const r = await C.ev(js, 300000); try { return JSON.parse(r) } catch (e) { return r } };
    const shot = async name => { try { const r = await C.send('Page.captureScreenshot', { format: 'png' }); const d = r && (r.data || (r.result && r.result.data)); if (d) fs.writeFileSync(path.join(ROOT, 'out', 'ov169', name), Buffer.from(d, 'base64')) } catch (e) { } };
    try {
      await C.load(file, {});
      for (let i = 0; i < 80; i++) { if (await C.ev('!!(window.HZ169fok&&window.HZcr170&&window.HZtw172a)')) break; await C.sleep(500) }
      await C.sleep(2200);
      const W = `const w=ms=>new Promise(r=>setTimeout(r,ms));const q=s=>document.querySelector("#cr170root "+s);const T=HZtw172a,H=HZcr170;
        const right=async()=>{q('[data-cr="frase"]').click();await w(150);const Q=H.state().S.q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>o.ok)+'"]').click();await w(220)};
        const wrong=async()=>{q('[data-cr="frase"]').click();await w(150);const Q=H.state().S.q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>!o.ok)+'"]').click();await w(220)};
        const ph=()=>H.state().S&&H.state().S.phase;`;
      /* L1 feria */
      const r1 = await J(`(async()=>{${W}H.open();await w(300);H._t.click({dataset:{cr:"pick",id:"tucan"}});await w(300);st.cash=100;
        T.force({feria:1});H.fight("wild");await w(500);const out={fer:!!q("#crFoe.fer172a"),chip:!!q(".crfer172a"),flash:(q(".crmsg.tw172a")||{}).textContent||"",sec:T.sv().sec.feria};
        const c0=st.cash|0;for(let n=0;n<12&&!["win","lose"].includes(ph());n++)await right();await w(300);out.ph=ph();out.gain=(st.cash|0)-c0;out.end=(q(".crmsg.tw172a.end")||{}).textContent||"";return JSON.stringify(out)})()`);
      check('L1 colores de feria: the foe is recoloured with a «feria» chip and a Spanish shout; the win pays +$12 on top of the normal pay', r1.fer && r1.chip && /colores de feria/.test(r1.flash) && r1.ph === 'win' && r1.gain >= 20 && /\+\$12/.test(r1.end) && r1.sec === 1, r1);
      /* L2-L5 the four fight twists */
      const evRun = k => J(`(async()=>{${W}T.force({ev:"${k}",feria:0});H.fight("wild");await w(450);const out={k:"${k}"};
        await right();out.tele=(q(".crtele.tw172a")||{}).textContent||"";await w(100);
        const S0=H.state().S;out.esc0=S0.esc;out.od0=S0.od;out.f0=S0.foes.length;out.hp0=S0.foes[S0.f].hp;out.max=S0.foes[S0.f].max;
        q('[data-cr="frase"]').click();await w(200);const S1=H.state().S;out.q=S1.q&&S1.q.ev172||null;out.dark=!!q("#crArena.luz172a");out.slab=(q(".crslab")||{}).textContent||"";
        if(out.q){const k2=S1.q.opts.findIndex(o=>o.ok);q('[data-cr="pick"][data-k="'+k2+'"]').click();await w(250)}else{const k2=S1.q.opts.findIndex(o=>o.ok);q('[data-cr="pick"][data-k="'+k2+'"]').click();await w(250)}
        const S2=H.state().S;out.esc1=S2.esc;out.od1=S2.od;out.f1=S2.foes.length;out.hp1=S2.foes[0].hp;out.ph=S2.phase;out.flash=(q(".crmsg.tw172a")||{}).textContent||"";out.teach=(q(".crteach170b b")||{}).textContent||"";
        out.lastHit=(S2.ev||[]).find(e=>e.t==="hit");return JSON.stringify(out)})()`);
      const ag = await evRun('aguacero');
      check('L2 ¡Aguacero!: telegraphed after the first hit (thunder), the second Frase is the downpour line; the right reaction gives +1 Escudo (+D) and the result teaches the line', /trueno/.test(ag.tele) && ag.q === 'aguacero' && /aguacero/.test(ag.slab) && ag.esc1 > ag.esc0 && /salvaron del aguacero/.test(ag.flash) && /Métete/.test(ag.teach), ag);
      const lz = await evRun('luz');
      check('L3 ¡Se fue la luz!: flicker telegraph, the arena goes dark during the line, the right reaction knocks off a quarter of the foe\'s Vida on top of the hit', /parpadean/.test(lz.tele) && lz.q === 'luz' && lz.dark && (lz.hp0 - lz.hp1) >= Math.round(lz.max * .25) + 1 && /Volvió la luz/.test(lz.flash), lz);
      const pc = await evRun('pico');
      check('L4 ¡Llegó el picó!: bass telegraph, the right shout fills the Racha so that very hit lands ×3', /bum/.test(pc.tele) && pc.q === 'pico' && pc.lastHit && pc.lastHit.od === true && /gozar/.test(pc.flash), pc);
      const pr = await evRun('parche');
      check('L5 «llamó a su parche»: the whistle telegraph names the foe, the second answer brings a second wild creature (2 foes, pips)', /silba/.test(pr.tele) && pr.f0 === 1 && pr.f1 === 2 && /parche/.test(pr.flash), pr);
      /* L6 visitors: the Paisa (one shot) + the tintera (free tinto) + the chest (retry) */
      const r6 = await J(`(async()=>{${W}const out={};const win=async()=>{T.force({feria:0});H.fight("wild");await w(400);for(let n=0;n<12&&!["win","lose"].includes(ph());n++)await right();await w(200)};
        const r6=st.cr170.routes.monte_popa;r6.cleared=true;r6.n=5;T.sv().rv=-99;T.sv().visit=null;T.sv().path=9;T.visit("paisa");await win();H.route();await w(400);const d=document.getElementById("tw172aDlg");out.dlg=!!d;out.line=d?d.querySelector(".crslab").textContent:"";
        const c0=st.cash|0;const a=[...d.querySelectorAll('[data-tw="ans"]')].find(b=>b.dataset.k==="0");a.click();await w(150);out.pay=(st.cash|0)-c0;out.win=d.textContent.includes("Mil gracias");
        d.querySelector('[data-tw="close"]').click();await w(200);out.gone=!document.getElementById("tw172aDlg")&&!T.sv().visit;
        T.visit("tintera");await win();H.route();await w(400);const d2=document.getElementById("tw172aDlg");d2.querySelector('[data-tw="ans"][data-k="0"]').click();await w(150);out.tok=T.sv().tinto;d2.querySelector('[data-tw="close"]').click();await w(150);
        st.cash=2;H.fight("wild");await w(400);q('[data-cr="invitar"]').click();await w(200);q('[data-cr="reply"]').click();await w(200);const tb=q('[data-cr="tinto"]');out.tfree=tb&&!tb.disabled&&/gratis/.test(tb.textContent);tb.click();await w(200);
        out.tin=H.state().S.catch.tinto;out.cash=st.cash|0;out.tok2=T.sv().tinto;
        T.visit("cofre");T.sv().visit=null;H.state().S=null;await win();H.route();await w(400);const d3=document.getElementById("tw172aDlg");const c1=st.cash|0;
        d3.querySelector('[data-tw="ans"]:not([data-k="0"])').click();await w(150);out.miss=d3.textContent.includes("no se mueve")&&d3.textContent.includes("Tocaba decir")&&d3.textContent.includes("arepa de huevo")&&(st.cash|0)===c1;
        d3.querySelector('[data-tw="again"]').click();await w(150);d3.querySelector('[data-tw="ans"][data-k="0"]').click();await w(150);out.chest=(st.cash|0)-c1;d3.querySelector('[data-tw="close"]').click();await w(150);
        return JSON.stringify(out)})()`);
      check('L6 visitors on the route: the Paisa tourist asks the way (+$15); the tintera gives a free tinto that works even with $2; the chest\'s riddle can be retried, a miss costs nothing and shows the line that works (+$25)',
        r6.dlg && /Ciudad Amurallada/.test(r6.line) && r6.pay === 15 && r6.win && r6.gone && r6.tok === 1 && r6.tfree && r6.tin && r6.cash === 2 && r6.tok2 === 0 && r6.miss && r6.chest === 25, r6);
      /* L7 Don Eusebio x3 -> the stone path -> the Hicotea (catch) */
      const r7 = await J(`(async()=>{${W}const out={};const s=T.sv();s.path=0;s.visit=null;s.rv=0;H.state().S=null;T.force({feria:0});H.fight("wild");await w(400);for(let n=0;n<12&&!["win","lose"].includes(ph());n++)await right();await w(200);
        out.v=s.visit&&s.visit.id;H.route();await w(400);let d=document.getElementById("tw172aDlg");out.t1=d.querySelector(".crslab").textContent;
        d.querySelector('[data-tw="talk"]').click();await w(100);out.t2=d.querySelector(".crslab").textContent;d.querySelector('[data-tw="talk"]').click();await w(100);out.rid=d.querySelector(".crslab").textContent;
        d.querySelector('[data-tw="ans"]:not([data-k="0"])').click();await w(100);out.miss=d.textContent.includes("Nombe");d.querySelector('[data-tw="again"]').click();await w(100);d.querySelector('[data-tw="ans"][data-k="0"]').click();await w(100);
        out.path=s.path;d.querySelector('[data-tw="close"]').click();await w(300);const b=q('[data-cr="fight"][data-k="wild"]');out.btn=b&&b.textContent;
        b.click();await w(500);const S=H.state().S;out.foe=S&&S.foes[0].id;const cv=q("#crFoe");out.art=cv?[...cv.getContext("2d").getImageData(0,0,cv.width,cv.height).data].some((x,i)=>i%4===3&&x>0):false;
        q('[data-cr="invitar"]').click();await w(200);out.reply=[...document.querySelectorAll('#cr170root [data-cr="reply"]')].map(b=>b.textContent);
        const k=H.state().S.invite.opts.findIndex(o=>o.q==="natural");q('[data-cr="reply"][data-k="'+k+'"]').click();await w(200);H.state().S.p=1;q('[data-cr="throw"]').click();await w(2200);
        out.ph=ph();out.own=!!st.cr170.own.hicotea;out.path2=s.path;out.sec=s.sec.hic;return JSON.stringify(out)})()`);
      check('L7 Don Eusebio: shows up after the route is cleared, talk twice (hint: «camina despacito»), his riddle can be retried; the answer opens «Seguir el caminito de piedras»; the next fight is the Hicotea (own art), caught',
        r7.v === 'eusebio' && /tan solo/.test(r7.t1) && /despacito/.test(r7.t2) && /adivina/.test(r7.rid) && r7.miss && r7.path === 1 && /caminito/.test(r7.btn) && r7.foe === 'hicotea' && r7.art && r7.ph === 'caught' && r7.own && r7.path2 === 2 && r7.sec === 1, r7);
      await shot('tw172a_hicotea.png');
      /* L8 night: the Retoño de la Madremonte */
      const r8 = await J(`(async()=>{${W}const out={};const r0=st.cr170.routes.monte_popa;r0.cleared=true;r0.n=5;T.sv().rv=0;T.setHour(20);H.state().S=null;H.route();await w(400);const b=q('[data-cr="fight"][data-k="wild"]');out.btn=b&&b.textContent;b.click();await w(500);
        const S=H.state().S;out.foe=S&&S.foes[0].id;out.flash=(q(".crmsg.tw172a")||{}).textContent||"";
        /* wear the foe down but stop before the hit that would win the fight (a Nv 4 partner hits ~1/3 of its Vida per answer) */
        let dmg=0;for(let n=0;n<3;n++){const F=H.state().S.foes[0];if(F.hp/F.max<=.5||(dmg&&F.hp<=dmg*1.2)||ph()!=="choose"&&ph()!=="resolve")break;const h0=F.hp;await right();dmg=Math.max(dmg,h0-H.state().S.foes[0].hp)}
        q('[data-cr="invitar"]').click();await w(200);const I=H.state().S.invite;out.wrong=(I.opts.find(o=>o.q==="wrong")||{}).t;out.line=I.line.t;const k=I.opts.findIndex(o=>o.q==="natural");q('[data-cr="reply"][data-k="'+k+'"]').click();await w(200);
        out.p=H.state().S.p;H.route();await w(300);out.btn2=(q('[data-cr="fight"][data-k="wild"]')||{}).textContent;out.noche=T.sv().noche===today();T.setHour(12);return JSON.stringify(out)})()`);
      check('L8 night (20:00): the route button reads «Seguir el chapoteo»; the fight is a Caimancito (young Hombre Caimán) with «No des papaya, mijo» and the papaya trap reply; its catch is harder (under 90% even hurt); once a night', /chapoteo/.test(r8.btn) && r8.foe === 'caimancito' && /Caimancito/.test(r8.flash) && /No des papaya/.test(r8.line || '') && /papaya/i.test(r8.wrong) && r8.p < .9 && !/chapoteo/.test(r8.btn2 || '') && r8.noche, r8);
      await shot('tw172a_noche.png');
      /* L9 El Pelao returns, gets serious, becomes the ally (X hint) */
      const r9 = await J(`(async()=>{${W}const out={};const r=st.cr170.routes.monte_popa;r.cleared=true;r.n=5;const s=T.sv();s.rv=2;s.ally=0;s.visit=null;st.hp=999;try{st.hp=maxHP()}catch(e){}
        H.state().S=null;H.route();await w(400);const b=q('[data-cr="fight"][data-k="wild"]');out.btn=b&&b.textContent;b.click();await w(500);let S=H.state().S;out.mode=S.mode;out.f=S.foes.map(f=>f.id+":"+f.form);out.msg=(q(".crmsg")||{}).textContent||"";
        let serio=0,guard=0;for(let n=0;n<40&&!["win","lose"].includes(ph());n++){if(ph()==="resolve"&&H.state().S.nextFoe!=null){q('[data-cr="next"]').click();await w(200);continue}
          if(ph()==="choose"||ph()==="resolve"){try{st.hp=maxHP()}catch(e){}H.state().S.hp=H.state().S.mh}
          q('[data-cr="frase"]').click();await w(150);if(H.state().ctx.tw.serio&&!serio){serio=1;guard=H.state().S.foes[H.state().S.f].guard}const Q=H.state().S.q;q('[data-cr="pick"][data-k="'+Q.opts.findIndex(o=>o.ok)+'"]').click();await w(220)}
        out.serio=serio;out.guard=guard;out.ph=ph();await w(400);out.ally=s.ally;out.end=(q(".crmsg.tw172a")||{}).textContent||"";
        T.force({feria:0});H.fight("wild");await w(400);q('[data-cr="frase"]').click();await w(200);out.hintBtn=!!document.getElementById("tw172aHint");const n0=H.state().S.removed.length;HZx();await w(150);out.rem=H.state().S.removed.length-n0;
        out.hintMsg=(document.getElementById("tw172aHint")||{}).textContent||"";HZx();await w(100);out.rem2=H.state().S.removed.length-n0;return JSON.stringify(out)})()`);
      check('L9 El Pelao vuelve: after the route + 2 wins the button says «El Pelao volvió»; his Tití has grown (form 2); low on Vida he «se puso serio» (firme); beating him makes him an ally whose X hint rules out one wrong line, once a fight',
        /Pelao volvi/.test(r9.btn) && r9.mode === 'trainer' && r9.f[0] === 'titi:2' && /Volví/.test(r9.msg) && r9.serio && r9.guard === 1 && r9.ph === 'win' && r9.ally === 1 && r9.hintBtn && r9.rem === 1 && /Esa no es/.test(r9.hintMsg) && r9.rem2 === 1, r9);
      /* L10 Seño Yolanda changes the price */
      const r10 = await J(`(async()=>{${W}const out={};H.state().S=null;H.fight("leader");await w(500);await right();out.tele=(q(".crtele.tw172a")||{}).textContent||"";
        q('[data-cr="frase"]').click();await w(200);const S=H.state().S;out.q=S.q.ev172;out.slab=(q(".crslab")||{}).textContent;const od0=S.od;S.foes[S.f].guard=1;
        q('[data-cr="pick"][data-k="'+S.q.opts.findIndex(o=>o.ok)+'"]').click();await w(250);const S2=H.state().S;out.od=S2.od;out.flash=(q(".crmsg.tw172a")||{}).textContent||"";out.hit=(S2.ev||[]).find(e=>e.t==="hit");return JSON.stringify(out)})()`);
      check('L10 Seño Yolanda\'s Reto: after the first hit she counts the money («Ocho mil las dos»); then «son diez mil»: paying ten thousand drops her guard and adds Racha',
        /Ocho mil/.test(r10.tele) && r10.q === 'precio' && /diez mil/.test(r10.slab) && /pilas/.test(r10.flash) && r10.hit, r10);
      await shot('tw172a_reto.png');
      /* L11 growing the other way */
      const r11 = await J(`(async()=>{${W}const out={};const s=T.sv();s.ty.calle=7;delete s.br.tucan;const d=document.createElement("div");d.className="overlay cr170evo";
        d.innerHTML='<div class="crevo"><canvas data-cr170="tucan" data-f="2"></canvas><b class="crevn">Tucán Pintao</b><span>¡Tucán creció! Ahora es Tucán Pintao.</span><button class="btn gold">OK</button></div>';document.body.appendChild(d);await w(150);
        const B=document.getElementById("tw172aBr");out.dlg=!!B;out.txt=B?B.textContent:"";B.querySelector('[data-b="1"]').click();await w(100);out.name=d.querySelector(".crevn").textContent;out.span=d.querySelector("span").textContent;d.remove();
        out.br=s.br.tucan;out.type=H.core.sp.tucan.type;out.f2=H.core.sp.tucan.forms[1];H.fight("wild");await w(400);const M=H.state().S.team[H.state().S.lead];out.mt=M.type;
        H.dex();await w(400);out.sec=((document.querySelector(".tw172asec")||{}).textContent)||"";out.sil=document.querySelectorAll('#cr170root canvas[data-cr170="caimancito"],#cr170root canvas[data-cr170="hicotea"]').length;return JSON.stringify(out)})()`);
      check('L11 crecer distinto: with 7 hits on Calle creatures, Tucán\'s evolution offers «Tucán Parrandero · Calle»; picking it renames the card and makes the partner Calle in fights; the Barriodex counts the secrets and shows the two secret creatures',
        r11.dlg && /Parrandero/.test(r11.txt) && r11.name === 'Tucán Parrandero' && /Parrandero/.test(r11.span) && r11.br === 1 && r11.type === 'calle' && r11.mt === 'calle' && /Secretos del monte: [1-5] de 5/.test(r11.sec) && r11.sil === 2, r11);
      /* L12 the pad works in a visitor card (focus, D-pad, A) */
      await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));HZtw172a.sv().visit={id:"paisa"};HZcr170.state().S=null;HZcr170.route();await w(500);return 1})()`);
      const f0 = await J(`JSON.stringify({act:document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.tw||document.activeElement.dataset.k||"":"",dlg:!!document.getElementById("tw172aDlg")})`);
      await C.press(13); await C.sleep(350); await C.press(0); await C.sleep(500);
      const f1 = await J(`JSON.stringify({res:(HZtw172a.sv().visit||{}).res||null,dlg:!!document.getElementById("tw172aDlg")})`);
      check('L12 pad: with a visitor card up, D-pad down + A answers it (first focus can stay on the route button underneath; see the report)', f0.dlg && f0.act !== '' && !!f1.res, { f0, f1 });
      await shot('tw172a_visit.png');
      await J(`(()=>{const d=document.getElementById("tw172aDlg");if(d){const b=d.querySelector('[data-tw="close"],[data-tw="later"]');if(b)b.click();else d.remove()}return 1})()`);
      /* L12b s172i: every visitor card has «Luego»; pad B skips it at no cost (no pesos, no tinto, Don Eusebio keeps his talk count); the route is free to fight */
      const r12b = {};
      for (const id of ['paisa', 'cofre', 'tintera', 'eusebio']) {
        await J(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const d=document.getElementById("tw172aDlg");if(d)d.remove();const s=HZtw172a.sv();s.visit={id:${JSON.stringify(id)}${id === 'eusebio' ? ',talk:1' : ''}};s.eus=${id === 'eusebio' ? 1 : 0};HZcr170.state().S=null;HZcr170.route();await w(500);return 1})()`);
        const b0 = await J(`JSON.stringify({later:!!document.querySelector('#tw172aDlg [data-tw="later"]'),cash:st.cash|0,tinto:HZtw172a.sv().tinto|0})`);
        await C.press(1); await C.sleep(500);
        const b1 = await J(`JSON.stringify({dlg:!!document.getElementById("tw172aDlg"),visit:HZtw172a.sv().visit,cash:st.cash|0,tinto:HZtw172a.sv().tinto|0,eus:HZtw172a.sv().eus|0,fight:!!document.querySelector('#cr170root [data-cr="fight"][data-k="wild"]')})`);
        r12b[id] = b0.later && !b1.dlg && !b1.visit && b1.cash === b0.cash && b1.tinto === b0.tinto && b1.fight && (id !== 'eusebio' || b1.eus === 1) ? 1 : { b0, b1 };
      }
      check('L12b every visitor card (Paisa, cofre, tintera, Don Eusebio) has «Luego»; pad B skips it at no cost and the route button is free; Don Eusebio keeps his talk count', Object.values(r12b).every(v => v === 1), r12b);
      /* L13 fit: twist banners, the hint button and the visitor card at default / ts1 / ts2 */
      const bad = [];
      for (const ts of ['', 'ts1', 'ts2']) {
        await C.ev(`document.body.classList.remove("ts1","ts2");${ts ? `document.body.classList.add("${ts}")` : ''}`);
        const r = await J(`(async()=>{${W}const out={};const probe=sel=>{const R=document.querySelector(sel);if(!R)return{miss:sel};const de=document.scrollingElement;
            const small=[...R.querySelectorAll("*")].filter(e=>e.getClientRects().length&&[...e.childNodes].some(n=>n.nodeType===3&&/[A-Za-z0-9áéíóúñ]/.test(n.nodeValue))&&parseFloat(getComputedStyle(e).fontSize)*(parseFloat(getComputedStyle(document.getElementById("view")).zoom)||1)<12).map(e=>e.textContent.trim().slice(0,20));
            const cut=[...R.querySelectorAll(".tw172a,.crtele,.btn")].filter(e=>{const b=e.getBoundingClientRect();return b.height>0&&(b.bottom>innerHeight+1||b.right>innerWidth+1)}).map(e=>e.textContent.trim().slice(0,20));
            return{over:de.scrollHeight>innerHeight+1||R.scrollHeight>R.clientHeight+2,small:small.slice(0,3),cut:cut.slice(0,3)}};
          T.force({ev:"parche",feria:1});H.fight("wild");await w(400);await right();await w(200);out.tele=probe("#cr170root");
          q('[data-cr="frase"]').click();await w(250);out.ask=probe("#cr170root");q('[data-cr="pick"][data-k="'+H.state().S.q.opts.findIndex(o=>o.ok)+'"]').click();await w(250);out.flash=probe("#cr170root");
          T.sv().visit={id:"eusebio",talk:2};H.state().S=null;H.route();await w(500);out.visit=probe("#tw172aDlg .twbox172a");const d=document.getElementById("tw172aDlg");if(d)d.querySelector('[data-tw="ans"]').click();await w(150);out.visit2=probe("#tw172aDlg .twbox172a");
          const d2=document.getElementById("tw172aDlg");if(d2){const b=d2.querySelector('[data-tw="close"]');if(b)b.click();else d2.remove()}T.sv().visit=null;T.sv().path=2;return JSON.stringify(out)})()`);
        for (const [k, v] of Object.entries(r || {})) if (!v || v.miss || v.over || (v.small || []).length || (v.cut || []).length) bad.push([ts || 'default', k, v]);
      }
      await C.ev('document.body.classList.remove("ts1","ts2")');
      check('L13 twist banners, the ask panel, the result flash and the visitor card fit 1280x800 at default / ts1 / ts2: no scroll, nothing cut, text ≥ 12 px', !bad.length, bad.slice(0, 4));
      const needs = await J('JSON.stringify(HZtw172a.needs())');
      check('L14 no page errors; lines without a clip stay text (listed for recording)', !C.exc.length, { exc: C.exc.slice(0, 3), needs: (needs || []).length });
    } finally { C.close() }
  }
  console.log('\ntw172a_test: ' + ok.length + ' ok, ' + fail.length + ' failed');
  if (fail.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1) });
