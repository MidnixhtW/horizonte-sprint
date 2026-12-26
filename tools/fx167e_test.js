/* fx167e test (s167, agent e). Usage: node tools/fx167e_test.js [page.html] [port]   (default out/d167e.html, port 9755)
   U  the step: anchors once, refuses twice, no chance in the runtime or the patched module code
   B  Sin red: borrowed wrong replies come from the boss's own kind of scene (ranks 1-5, at least 90 %); the speaker's name is hidden
      until you answer (listen and pick phases), shown after
   K  Hackeo: every hack round has at least two well-formed options of the trick (you can't pick by the ending); Oído hacker's wrong
      options are words of the same trick that are not in the heard line; with 3 tricks open no trick fills more than 3 rounds;
      the preview round shows the next trick and never counts toward unlocking
   F  Day 1: «Siguiente paso» never points to Repaso while HZdue()==0 (Repaso skipped); a town scene does not tick «✓ Día 1: Frases
      nuevas»; finishing that step does, and the ticked line names it
   R  La Campaña's Repaso: 6 items at most with many phrases due, the rest still due; the flow label says the same size
   W  welcome-back after 5 days away: Emily's warm line on the map, no «La última vez» card, the flow starts with «¿Te acuerdas?»,
      X runs it (audio first, Spanish-only options, fits 800 px), it ends done and the flow moves on; no loss words
   S  shop D-pad: Up from «Charlar» reaches an item card, Down never sticks on «◀»; Mandados: Up from «Jugar» reaches «Mándaselo»
   P  Pensar's opening is Spanish first (English sub-line); D  Daily Op: Spanish-first prompt and labels, no «no do-overs»,
      leaving and coming back keeps your place; A  advisor rows: Chepe «¡Barato, barato!», Baye's tú reply counts with a note */
const path = require('path'), fs = require('fs');
const { launch, sleep } = require('./cdp150.js');
const FILE = process.argv[2] || 'out/d167e.html', PORT = +(process.argv[3] || 9755);
let pass = 0, fail = 0; const bad = [];
const check = (name, ok, info) => { if (ok) { pass++; console.log('ok   ' + name) } else { fail++; bad.push(name); console.log('FAIL ' + name + (info !== undefined ? ' :: ' + JSON.stringify(info).slice(0, 700) : '')) } };

/* ---- U: the step itself ---- */
{
  const { patch, EDITS, MARK, SH } = require('./fx167e.js');
  const rt = fs.readFileSync(path.join(__dirname, 'fx167e_rt.js'), 'utf8');
  check('U1 runtime parses, no Math.random in runtime or patched code', (() => { new Function(rt); return !/Math\.random/.test(rt) && !EDITS.some(e => /Math\.random/.test(e[1])) && !/Math\.random/.test(SH) })());
  const s = fs.readFileSync(FILE, 'utf8');
  check('U2 the page carries fx167e once', s.split(MARK).length === 2 && s.split('<script id="fx167e_rt">').length === 2);
  check('U3 refuses a second run', (() => { try { patch(s, rt); return false } catch (e) { return /already applied/.test(e.message) } })());
  /* s174: un174c's copy pass (data/un174c_copy.json) may rewrite a piece of a new text again (the preview round's practice note now leads in Spanish); then the text with those swaps applied counts */
  const cp174 = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'un174c_copy.json'), 'utf8')).filter(e => e.where === 'src') } catch (e) { return [] } })();
  /* zz180scrub strips every comment from the shipped page (and applies its dead-hook rewrites), so a new text that carried a comment
     is looked for in the same stripped form, with zz180scrub's own lexer */
  const sc180 = (() => { try { return require('./zz180scrub.js') } catch (e) { return null } })();
  const scrub180 = t => { if (!sc180) return t; try { return sc180.rewrite(sc180.stripJS(t, {}), { rw: 0 }) } catch (e) { return t } };
  const in1 = t => s.split(t).length === 2 || (scrub180(t) !== t && s.split(scrub180(t)).length === 2);
  const once174 = t => in1(t) || in1(cp174.reduce((a, e) => a.split(e.old).join(e.new), t));
  check('U4 every new text is in the page once', EDITS.every(e => once174(e[1])), EDITS.filter(e => !once174(e[1])).map(e => e[1].slice(0, 60)));
  check('U5 runtime names end in 167e', [...rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)].every(m => /167e$/.test(m[1])), [...rt.matchAll(/\n(?:function|const|let) ([A-Za-z_$][\w$]*)/g)].map(m => m[1]).filter(n => !/167e$/.test(n)));
}

(async () => {
  const C = await launch(PORT);
  const ev = (js, ms) => C.ev(js, ms);
  const toW = async () => { await ev('(()=>{try{if(typeof dlgOpen!=="undefined"&&dlgOpen){const d=document.getElementById("dlg");d.hidden=true;dlgOpen=false}}catch(_){}try{toWorld()}catch(_){}})()'); await sleep(400) };
  try {
    await C.load(FILE, {}); await sleep(3500);
    /* the fresh-save opening (Emily's first talk) can pop up again after toWorld: answer it with the pad like a player, then settle */
    for (let i = 0; i < 8; i++) { if (await ev('typeof mode!=="undefined"&&mode==="world"&&document.getElementById("view").hidden&&!(typeof dlgOpen!=="undefined"&&dlgOpen)')) { await sleep(1200); if (await ev('typeof mode!=="undefined"&&mode==="world"&&document.getElementById("view").hidden')) break } await C.press(1); await sleep(450) }
    await toW();
    await ev('document.body.dataset.input="pad"');

    /* ---- B ---- */
    const b = await ev(`(()=>{const T=HZp122_boss_test,out={};for(const r of [1,2,3,4,5]){const ts=T.dressMain(r),B=T.BOSS[r];let w=0,th=0,tag=0;ts.forEach(t=>t.opts.forEach(o=>{if(o.ok)return;w++;if(o.src167e)tag++;if(!o.src167e||(B.th167e&&B.th167e.has(o.src167e)))th++}));out[r]=[w,th,tag]}return out})()`);
    check('B1 wrong replies come from the boss\'s kind of scene (>= 90 % each, ranks 1-5)', b && Object.values(b).every(([w, th]) => w > 0 && th / w >= 0.9) && Object.values(b).some(x => x[2] > 0), b);
    const waitFor = async (js, n = 20) => { for (let i = 0; i < n; i++) { if (await ev(js)) return true; await sleep(250) } return false };
    await toW(); await ev('HZboss122(1)'); await waitFor('!!document.getElementById("sr-go")'); await ev('document.getElementById("sr-go").click()'); await waitFor('!!document.getElementById("sr-see")'); await sleep(300);
    const f1 = await ev(`(()=>{const v=document.getElementById("view"),txt=v.innerText,who=["Taxista","Vendedor","Migración","Tintero","Don Chepe","Coco","Señor","Señora","Agente","Mesero"];const T=HZp122_boss_test;return {txt:txt.slice(0,300),listen:!!document.getElementById("sr-see")}})()`);
    const whoNow = await ev(`(()=>{try{const f=[...document.querySelectorAll("#sr122 .small")].map(x=>x.innerText).join("|");return f}catch(e){return String(e)}})()`);
    await ev('document.getElementById("sr-see").click()'); await sleep(500);
    const pickTxt = await ev('document.getElementById("view").innerText');
    await ev('document.querySelector("#sr122 [data-sr]").click()'); await sleep(600);
    const afterTxt = await ev('document.getElementById("view").innerText');
    /* s174: un174b draws the 🗣️ as a pixel icon and keeps the glyph in a hidden .kp174b span, so innerText loses it; textContent keeps it */
    const afterTc = await ev('document.getElementById("view").textContent');
    const whoAfter = (afterTxt.match(/🗣️ (.+?) dijo:/) || afterTc.match(/🗣\uFE0F?\s*([^\n<]+?) dijo:/u) || [])[1] || '';
    /* B3: play on (first option each turn): a miss never shows the next turn's question as «Así te respondería» */
    const leaks = [], rec = [];
    { let lastAns = null; await ev('(()=>{const n=document.getElementById("sr-next");n&&n.click()})()'); await sleep(500);
      for (let i = 0; i < 9; i++) {
        if (await ev('!!document.getElementById("sr-see")')) { await ev('document.getElementById("sr-see").click()'); await sleep(350) }
        if (!(await ev('!!document.querySelector("#sr122 [data-sr]")'))) break;
        await ev('document.querySelector("#sr122 [data-sr]").click()'); await sleep(500);
        const t = await ev('document.getElementById("view").innerText');
        const said = (t.match(/dijo:\s*\n«([^»]+)»/) || [])[1] || null;
        if (lastAns && said && lastAns === said) leaks.push(said);
        rec.push(said); lastAns = /Así te respondería:/.test(t) ? ((t.match(/Así te respondería:\s*\n«([^»]+)»/) || [])[1] || null) : null;
        await ev('(()=>{const n=document.getElementById("sr-next");n&&n.click()})()'); await sleep(500) } }
    check('B3 after a miss, the next turn\'s question is never shown in advance', rec.length >= 4 && leaks.length === 0, { leaks, n: rec.length });
    check('B2 the speaker is hidden while you listen and pick, named after you answer', f1.listen && /Te hablan\. Escucha bien\./.test(whoNow) && !!whoAfter && !pickTxt.includes(whoAfter + '\n') && !pickTxt.includes('🗣️ ' + whoAfter), { whoNow, whoAfter, pick: pickTxt.slice(0, 200) });
    await toW();

    /* ---- K ---- */
    const k = await ev(`(()=>{const H=HZp122_hack_test,S=H.S(),u0=S.u,r0=JSON.stringify(S.r),out={sets:[],bad:[],oido:[],cap:null,pv:null};
      const END={cion:/ción$/,dad:/dad$/,oso:/oso$/};
      for(let n=0;n<6;n++){const set=H.buildSet();out.sets.push(set.map(r=>r.type+(r.pv167e?"*":"")));
        set.forEach(r=>{if(r.type==="hack"&&!r.pv167e){const re=END[r.w.rule];if(re){const good=r.opts.filter(o=>re.test(o.t)).length;if(good<2)out.bad.push(r.opts.map(o=>o.t))}}
          if(r.type==="oido"){const L=r.line.toLowerCase(),wr=r.opts.filter(o=>!o.ok);out.oido.push(wr.every(o=>!L.includes(o.t.toLowerCase()))&&wr.every(o=>/ci[oó]n(es)?$/i.test(o.t)||r.w.rule!=="cion"))}});S.sets++}
      S.u=3;const cnt=[];for(let n=0;n<5;n++){const c={};H.buildSet().forEach(r=>{if(r.w&&!r.pv167e)c[r.w.rule]=(c[r.w.rule]||0)+1});cnt.push(Math.max(...Object.values(c)))}out.cap=cnt;
      S.u=1;const set=H.buildSet(),pv=set.find(r=>r.pv167e);out.pvRule=pv&&pv.w.rule;
      if(pv){const before=(S.r[pv.w.rule]|0);H.grade(pv,true,1000);out.pv=[before,(S.r[pv.w.rule]|0)]}
      S.u=u0;S.r=JSON.parse(r0);S.sets=0;return out})()`);
    check('K1 a hack round never has a single well-formed option (the ending is not the answer)', k && k.bad.length === 0, k && k.bad.slice(0, 3));
    check('K2 Oído hacker: wrong options are same-trick words that are not in the line', k && k.oido.length > 0 && k.oido.every(Boolean), k && k.oido);
    check('K3 with 3 tricks open, one trick fills at most 3 rounds', k && k.cap.every(n => n <= 3), k && k.cap);
    check('K4 the set ends with a preview of the next trick, and it never counts toward unlocking', k && k.pvRule === 'dad' && k.pv && k.pv[0] === k.pv[1], k && { pv: k.pv, rule: k.pvRule, sets: k.sets[0] });
    await ev('HZparcheMods.find(m=>m.id==="hack").open()'); await sleep(500); await ev('document.getElementById("hk-go").click()'); await sleep(700);
    for (let i = 0; i < 5; i++) { await ev('(()=>{const o=document.querySelector("#hk-root .opts .opt:not([disabled])");o&&o.click()})()'); await sleep(300); await ev('(()=>{const n=document.getElementById("hk-next");n&&n.click()})()'); await sleep(400) }
    /* s174: un174b draws the → as a pixel icon (glyph kept in a hidden .kp174b span), so the rule is read from textContent; the practice-only note leads in Spanish */
    const pvT = await ev('(()=>{const p=document.querySelector("#view .pv167e");const s=p&&p.querySelector(".small.muted");return {t:document.getElementById("view").innerText,rule:p?p.textContent:"",note:s?s.innerText:"",sh:document.scrollingElement.scrollHeight}})()');
    check('K5 the preview round reads «Adelanto» with the rule first, and fits 800 px', /Adelanto/.test(pvT.t) && /-ty\s*→\s*-dad/.test(pvT.rule) && /^Solo práctica/.test(pvT.note) && pvT.sh <= 800, pvT);
    await toW();

    /* ---- F ---- */
    const fz = await ev('(()=>({due:HZdue(),n:HZflow164.next().k,lab:HZflow164.label().es,rep:HZflow164.items().find(x=>x.k==="rep")}))()');
    check('F1 nothing due: Siguiente paso is not Repaso, Repaso is skipped', fz.due === 0 && fz.n !== 'rep' && fz.rep.skip === true, fz);
    const f2 = await ev(`(()=>{st.e108=st.e108||{};st.e108.done=st.e108.done||{};st.e108.done.kiosco=today();const p=HZflow164.items().find(x=>x.k==="paso");return {es:p.es,done:p.done}})()`);
    check('F2 a town scene does not tick «Día 1: Frases nuevas»', /^Día 1: Frases nuevas/.test(f2.es) && !f2.done, f2);
    const f3 = await ev(`(()=>{const D=st.p122.campana.days=st.p122.campana.days||{};D[1]=D[1]||{};D[1].st=D[1].st||{};D[1].log=D[1].log||[];D[1].sown=D[1].sown||[];D[1].st.frases=today();const p=HZflow164.items().find(x=>x.k==="paso");return {es:p.es,done:p.done,next:HZflow164.label().es}})()`);
    check('F3 finishing Frases nuevas ticks it, and the ticked line names it', f3.done && /^Día 1: Frases nuevas/.test(f3.es), f3);

    /* ---- R ---- */
    const r = await ev(`(()=>{const T=HZp122_campana_test,c=T.S(),y=(()=>{const d=new Date(Date.parse(today()+"T12:00:00")-864e5);return d.toISOString().slice(0,10)})();
      const ids=[];for(let n=1;n<=6;n++)(T.NP(n)||[]).forEach(id=>ids.push(id));ids.forEach(id=>{c.seen[id]=y;c.queue[id]=y});
      const s0=window.HZcpDue164;window.HZcpDue164=()=>40;const n=T.curDay(),plan=T.repasoPlan(n).length,due=T.dueIds(40).length;window.HZcpDue164=s0;
      ids.forEach(id=>{delete c.seen[id];delete c.queue[id]});return {ids:ids.length,plan,due,n}})()`);
    check('R1 with 40 due, La Campaña\'s Repaso plans at most 6 and the rest stays due', r.ids > 10 && r.plan > 0 && r.plan <= 6 && r.due > r.plan, r);

    /* ---- P ---- */
    await toW(); await sleep(1500); await toW();
    await ev('(()=>{const P=window.HZpick164e2;for(const k in P){if(typeof P[k]==="function"&&/ltStart/.test(String(P[k])))return P[k]()}})()'); await sleep(800);
    const p = await ev('(()=>({t:document.getElementById("view").innerText,sh:document.scrollingElement.scrollHeight}))()');
    check('P1 Pensar opens in Spanish, English as a sub-line, fits', p.t.indexOf('Miles de palabras') >= 0 && p.t.indexOf('Miles de palabras') < p.t.indexOf('Thousands of English') && /Así funciona/.test(p.t) && p.sh <= 800, p);
    await toW();

    /* ---- D ---- */
    await ev('openScreen(renderDailyOp)'); await sleep(700);
    const d1 = await ev('document.getElementById("view").innerText');
    /* s168 (class A): advisor_167 row 10 renamed the label «Reto del día» */
    check('D1 Daily Op: Spanish label, Spanish-first prompt, no «no do-overs»', /Reto del día #/.test(d1) && !/Op del día/.test(d1) && !/do-overs/.test(d1) && /Si sales, sigues donde ibas/.test(d1) && !/^(What does|Say it in Spanish|How do you say)/.test(d1.split('\n')[2] || ''), d1.slice(0, 400));
    await ev('document.querySelector("[data-dk]").click()'); await sleep(500); await ev('document.getElementById("dopn").click()'); await sleep(500);
    await ev('document.querySelector("[data-dk]").click()'); await sleep(500);
    /* s174: un174b draws the ▶ as a pixel icon (glyph kept in a hidden .kp174b span), so the button is read from textContent */
    const d2 = await ev('(()=>({i:dopRun.i,n:dopRun.res.length,t:document.getElementById("view").innerText,btn:[...document.querySelectorAll("#view button")].map(b=>b.textContent.replace(/\\s+/g," ").trim()).filter(x=>/Siguiente/.test(x))}))()');
    check('D2 feedback and buttons in Spanish', /¡Eso|Casi\.|Eso es\./.test(d2.t) && d2.btn.some(x => /^Siguiente ?▶/.test(x)), { t: d2.t.slice(0, 300), btn: d2.btn });
    await toW();
    await C.load(FILE, {}, { keep: true }); await sleep(3500); await toW();
    await ev('openScreen(renderDailyOp)'); await sleep(700);
    const d3 = await ev('(()=>({i:dopRun&&dopRun.i,n:dopRun&&dopRun.res.length,t:document.getElementById("view").innerText.slice(0,80)}))()');
    check('D3 leaving (even a reload) keeps your place: same question, same answers', d3.i === d2.i && d3.n === d2.n, { d2: [d2.i, d2.n], d3 });
    await toW();

    /* ---- A ---- */
    const a = await ev(`(()=>{const T=HZshop132_test.S132SH_V.chepe;const F=HZshop153_test;const s=F.s153S();const m0=JSON.stringify(s.m);s.m={d:today(),w:"baye",i:0,st:"oferta"};
      const fr=F.s153AskFr(s.m);const tu=fr.opts.find(o=>/Yo te .* mando, Baye/.test(o.t));s.m=JSON.parse(m0);return {of:T.of[0],tu:tu&&{ok:tu.ok,note:tu.note167e},right:fr.right}})()`);
    check('A1 Don Chepe says «¡Barato, barato!»', /¡Barato, barato!$/.test(a.of), a.of);
    check('A2 «¡Claro! Yo te lo mando, Baye.» counts as right, with the usted note', a.tu && a.tu.ok && /Con usted suena más respetuoso/.test(a.tu.note[0]), a);

    /* ---- S ---- */
    await ev('st.cash=600;HZshop132.stall("nelly")'); await sleep(900);
    let s1 = null;
    for (let i = 0; i < 4 && !s1; i++) {
      const vis = await ev('(()=>{const c=document.querySelector(\'[data-s132a="talk"]\');if(!c)return false;const r=c.getBoundingClientRect();return r.height>0&&r.top>0&&r.bottom<=innerHeight})()');
      if (vis) { await ev('document.querySelector(\'[data-s132a="talk"]\').focus()'); await sleep(200); await ev('window.__fl167=[];document.addEventListener("focusin",e=>__fl167.push((e.target.textContent||"").trim().slice(0,14)),true)'); await C.press(12); await sleep(750); s1 = await ev('(()=>{const a=document.activeElement;return {card:!!(a&&a.classList.contains("s132shcard")),t:(a&&a.textContent||"").trim().slice(0,30),fl:window.__fl167,sh:document.scrollingElement.scrollHeight,cards:[...document.querySelectorAll(".s132shcard")].filter(c=>c.getBoundingClientRect().height>2).length}})()') }
      else { await ev('(()=>{const b=[...document.querySelectorAll(\"#view button\")].find(b=>/^RB ▶$/.test(b.textContent.trim()));b&&b.click()})()'); await sleep(600) }
    }
    check('S1 La Tienda: Up from «Charlar» reaches the item grid', s1 && s1.card, s1);
    const seq = []; for (let i = 0; i < 7; i++) { await C.press(13); await sleep(380); seq.push(await ev('(document.activeElement&&document.activeElement.textContent||"").trim().replace(/\\s+/g," ").slice(0,16)')) }
    const stuck = seq.some((x, i) => i > 0 && /^◀/.test(x) && seq[i - 1] === x);
    check('S2 La Tienda: Down never sticks on «◀»', !stuck, seq);
    await toW();
    const m = await ev(`(()=>{const F=HZshop153_test,s=F.s153S();const r=F.S153_REQ.baye[0];s.m={d:today(),w:"baye",i:0,st:"pedido"};const sh=HZshop132.state();sh.bag=sh.bag||{};sh.bag[r[0]]=1;save();openScreen(renderOrders);return r[0]})()`);
    await sleep(900);
    const ms = await ev(`(()=>{const v=document.getElementById("view"),g=v.querySelector('[data-s153a="give"]'),j=[...v.querySelectorAll("button")].find(b=>/^Jugar/.test(b.textContent.trim()));return {give:!!g,jugar:!!j,txt:j&&j.textContent.trim().slice(0,20)}})()`);
    let s3 = null;
    if (ms.give && ms.jugar) { await ev('[...document.querySelectorAll("#view button")].find(b=>/^Jugar/.test(b.textContent.trim())).focus()'); await sleep(200); await C.press(12); await sleep(450);
      s3 = await ev('(()=>{const a=document.activeElement;return {give:!!(a&&a.matches(\'[data-s153a="give"]\')),t:(a&&a.textContent||"").trim().slice(0,40)}})()') }
    check('S3 Mandados: Up from «Jugar» reaches «Mándaselo»', s3 && s3.give, { ms, s3 });
    await toW();

    /* ---- W: welcome back after 5 days (throwaway save) ---- */
    await ev(`(()=>{const T=HZp122_campana_test,c=T.S(),d=new Date(Date.parse(today()+"T12:00:00")-5*864e5).toISOString().slice(0,10);
      for(let n=1;n<=2;n++)(T.NP(n)||[]).forEach(id=>{c.seen[id]=d});const D=c.days=c.days||{};D[1]=D[1]||{};D[1].st=D[1].st||{};D[1].log=D[1].log||[];D[1].sown=D[1].sown||[];D[1].st.frases=d;st.ai118=st.ai118||{};st.ai118.lastSeen=d;st.ai118.brief=d;delete st.ai118.ret162;delete st.wb167e;if(st.flow164)st.flow164.d=d;save()})()`);
    await C.load(FILE, {}, { keep: true }); await sleep(2500);
    const w0 = await ev('(()=>({st:HZwb167e.state(),todo:HZwb167e.todo(),n:HZwb167e.items().length}))()');
    check('W1 5 days away: the welcome-back is pending with voiced phrases from last time', w0.st && w0.st.gap >= 3 && w0.todo && w0.n >= 2, w0);
    const w7 = await ev('(()=>{const T=HZfx167e_test;return HZwb167e.items().map((p,i)=>{const o=T.opts(p,i)||[],P=new Set(T.pool(p).concat([p.es]));return {p:p.es,kind:/^cp:/.test(p.id)?"phrase":"family",same:o.every(x=>P.has(x.t)),n:o.length}})})()');
    check('W7 wrong options are the same kind as the line (family question among family questions), 3 options', w7.length >= 2 && w7.every(x => x.same && x.n === 3), w7);
    let dl = ''; for (let i = 0; i < 10 && !/alegría verte/.test(dl); i++) { await sleep(1500); dl = await ev('(document.getElementById("dlg")||{}).innerText||""') }
    const card = await ev('!!document.getElementById("ret162")');
    check('W2 Emily greets you warmly on the map (no second «La última vez» card)', /Qué alegría verte, mi amor/.test(dl) && !card, { dl: dl.slice(0, 200), card });
    await toW(); await sleep(300);
    const w2 = await ev('(()=>({n:HZflow164.next().k,lab:HZflow164.label().es}))()');
    check('W3 the flow starts with «¿Te acuerdas?»', w2.n === 'rec' && /Te acuerdas/.test(w2.lab), w2);
    await ev('HZnext()'); await sleep(900);
    const sizes = [];
    for (let i = 0; i < 4; i++) {
      const q = await ev(`(()=>{const v=document.getElementById("view");if(!document.getElementById("wb167e"))return null;const o=[...v.querySelectorAll("[data-wb167e]")].map(b=>b.textContent.trim());return {o,hid:!!v.querySelector(".sr-hid"),sh:document.scrollingElement.scrollHeight,t:v.innerText.slice(0,120)}})()`);
      if (!q || !q.o.length) break; sizes.push(q);
      await ev('document.querySelector("[data-wb167e]").click()'); await sleep(450); await ev('(()=>{const n=document.getElementById("wbn167e");n&&n.click()})()'); await sleep(500);
    }
    const EN = /\b(the|you|what|is|are|it|my|your|and)\b/i;
    check('W4 X runs it: audio first (text hidden), Spanish-only options, fits 800 px', sizes.length >= 2 && sizes.every(q => q.hid && q.o.length === 3 && q.o.every(t => !EN.test(t.replace(/^[A-C]/, ''))) && q.sh <= 800), sizes);
    const w5 = await ev('(()=>({t:document.getElementById("view").innerText,done:HZwb167e.state().done,todo:HZwb167e.todo(),n:HZflow164.next().k}))()');
    check('W5 it ends warm, done, and the flow moves on; no loss words', w5.done && !w5.todo && w5.n !== 'rec' && /Siguiente paso/.test(w5.t) && !/perdiste|racha|missed|lost|streak|abandon/i.test(w5.t + dl), w5);
    for (const t of ['ts1', 'ts2']) {
      await ev(`document.body.classList.remove("ts1","ts2");document.body.classList.add("${t}");st.wb167e.done=0;HZwb167e.run()`); await sleep(700);
      const z = await ev('(()=>({sh:document.scrollingElement.scrollHeight,ok:!!document.getElementById("wb167e")}))()');
      check('W6 ' + t + ': the recall screen fits 800 px', z.ok && z.sh <= 800, z);
    }
    await ev('document.body.classList.remove("ts1","ts2");st.wb167e.done=1;save()');
    check('X1 no page exceptions', C.exc.length === 0, C.exc.slice(0, 4));
  } catch (e) { check('run', false, e.stack || String(e)) } finally { C.close() }
  console.log(`\nfx167e test: ${pass} ok, ${fail} fail` + (fail ? ' (' + bad.join(', ') + ')' : ''));
  process.exit(fail ? 1 : 0);
})();
