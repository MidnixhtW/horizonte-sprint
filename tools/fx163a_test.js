/* fx163a_test (s149 «Vida en juego»): unit checks of tools/fx163a.js + fx163a_rt.js, and with a page argument live checks in
   headless Edge (fake Xbox pad, fresh save in a throwaway profile):
   H  a real fight is not safe and has no timer; a miss lowers HP (6 for a fresh boss); the foe's attack panel costs HP too;
      a safe practice drill costs nothing and shows no bar; the «Vida» bar is visible and inside 1280x800 at default / ts1 / ts2.
   K  misses until 0 HP end the fight softly: «Te quedaste sin vida», FP, rank, items, pesos and XP untouched, «Reintentar» focused
      and starting the same fight again.
   R  Cuerda de oración (+5 after 3 in a row), Huevo rojo (+10 once, only when hurt), Escapulario del Carmen (first miss free),
      Vela (one wrong option ruled out on the first question, no timer), Relicario descriptions match.
   C  the church candle restores full HP with visible feedback.
   Usage: node tools/fx163a_test.js [page.html] [port]   (page = a build with fx163a applied; default port 9631) */
const fs = require('fs'), path = require('path');
const fx = require('./fx163a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx163a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
/* in-page helpers: start fights, miss / hit through the real answer paths (attack panel included), advance */
const HELP = `window.__t163={
 W:ms=>new Promise(r=>setTimeout(r,ms)),
 its(n){return ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,n||8)},
 boss(){startBattle({mode:"boss",ch:1,title:"Prueba 163",items:this.its(10),requeue:true,atk:8,qtime:20,bossHP:900,intro:"¿Listo?"});return battle},
 wild(){startBattle({mode:"wild",title:"El potrero",items:this.its(8),requeue:true,atk:4});return battle},
 drill(){startBattle({mode:"train",title:"Repaso",items:this.its(6),requeue:true,atk:2,safe:true});return battle},
 async act(right){const b=battle;if(!b||!b.active)return "off";
   if(b.A98&&b.A98.pick==null){const k=b.A98.o.findIndex(o=>right?o.ok:!o.ok);answer(k);await this.W(250);return "a98"}
   const q=b.queue[b.i];const k=q.opts.findIndex((o,i)=>(right?o.ok:!o.ok)&&!(b.removed||[]).includes(i));answer(k);await this.W(250);return "q"},
 async next(){const b=battle;if(!b||!b.active)return;if(b.A98&&b.A98.pick!=null){const g=document.getElementById("a98go");if(g)g.click();await this.W(300);return}
   if(b.phase==="timing"){strike(.5);await this.W(250)}if(battle&&battle.phase==="result"){nextQ();await this.W(300)}},
 calm(){let x=st.xp;for(let i=0;i<400&&level(x+400)!==level(x);i++)x+=50;st.xp=x;return level(x)},   /* no level-up heal during the relic checks */
 snap(){const P=window.HZparche122&&HZparche122.state?HZparche122.state():{fp:-1,rank:-1};return {fp:P.fp,rank:P.rank,cash:st.cash,xp:st.xp,items:JSON.stringify(st.items),relics:JSON.stringify(st.relics.own),seen:Object.keys(st.seen||{}).length}},
 fit(){const de=document.scrollingElement,e=document.getElementById("hp163a");const r=e&&e.getBoundingClientRect();
   return {bar:!!(e&&e.getClientRects().length&&getComputedStyle(e).display!=="none"),r:r?[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]:null,h:de.scrollHeight,w:de.scrollWidth,
     row:e&&e.parentElement?[...e.parentElement.children].map(c=>(c.id||c.className||c.tagName).slice(0,20)+":"+Math.round(c.getBoundingClientRect().width)).join(","):"",en:!!(e&&e.querySelector(".en154")&&e.querySelector(".en154").getClientRects().length),small:e?[...e.querySelectorAll("*")].filter(x=>x.childNodes.length&&parseFloat(getComputedStyle(x).fontSize)<12).length:-1}}
};true`;
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 Vela no longer adds a timer (no time key, text says no seconds)', fx.EDITS.some(e => /vela:\{time:3\}/.test(e[0]) && !/vela/.test(e[1])) && !/second|segundo|reloj|timer/i.test(fx.VELA_EN + fx.VELA_ES));
  check('U4 new text avoids banned words and ILR', ![fx.VELA_EN, fx.VELA_ES, fx.HUEVO_EN, fx.HUEVO_ES, RT].some(b => /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina/i.test(b)));
  check('U5 patch refuses a second run', (() => { const h = '<html><head></head><body>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { return /already/.test(e.message) } })());
  check('U6 section 48 HP restore and forced safe are removed by the edits', fx.EDITS.some(e => /hp0=st\.hp/.test(e[0]) && !/hp0/.test(e[1])) && fx.EDITS.some(e => /cfg\.safe=true/.test(e[0]) && !/safe/.test(e[1]) && /qtime=0/.test(e[1])));
  check('U7 new timer-gear texts never mention a timer; every old «boss timers» string is replaced', Object.values(fx.TX).every(([en, es]) => !/second|timer|segundo|reloj/i.test(en + es)) && fx.EDITS.filter(e => /boss timers|extra seconds|second on timed/.test(e[0])).every(e => !/boss timers|extra seconds|second on timed|reloj/.test(e[1])) && fx.EDITS.filter(e => /boss timers|extra seconds|second on timed/.test(e[0])).length >= 9);
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9631));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ163aok)';
    const E = js => C.ev(js);
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const ts = c => E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
      check('L0 the opening reaches the barrio', await E('mode') === 'world');
      /* let the opening settle (under load its last step can still land after «world» shows and close a fight started too soon) */
      for (let i = 0; i < 6; i++) { await sleep(700); if (await E('mode') === 'world' && await E('!document.querySelector("#view *")')) break }
      await E(HELP);
      /* s164 (fx164a, when built in): one shield pool («escudo») soaks before HP and damage is a flat share of max HP.
         The checks below run uneased (campaign past day 7, no struggle mode) and expect the pool's numbers instead. */
      const F164 = await E('!!window.HZ164aok') === true;
      if (F164) await E('HZease164a=()=>({f:1,why:[]});true');
      /* ---- H: HP in a real fight ---- */
      await E('st.relics.on=[];st.hp=maxHP();save();true');
      const S0 = await J('JSON.stringify(__t163.snap())');
      await E('__t163.boss();true'); await sleep(1500);
      const b0 = await J('battle.p129m=null;JSON.stringify({safe:!!battle.safe,qtime:battle.qtime,hp:st.hp,mh:maxHP(),d:HZdmg163a(battle,fx())})');
      check('H1 a boss fight is real: not safe, no timer', b0 && typeof b0 === 'object' && !b0.safe && !b0.qtime, b0);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(700); const f = await J('JSON.stringify(__t163.fit())');
        check(`H2 Vida bar visible with en154 line, inside 1280x800, no scroll (${c || 'default'})`, f.bar && f.en && f.small === 0 && f.r && f.r[0] >= 0 && f.r[1] >= 0 && f.r[2] <= 1280 && f.r[3] <= 800 && f.h <= 800 && f.w <= 1280, f) }
      await ts(''); await sleep(400);
      const m1 = await J(`(async()=>{const h0=st.hp,ag=battle.ag163a|0;const via=await __t163.act(false);return JSON.stringify({via,h0,ag,h1:st.hp,bar:document.querySelector('#hp163a .n163a').textContent})})()`);
      check('H3 a miss lowers HP (fresh boss: 6; with fx164a 7 less the 2 escudo) and the bar follows', (F164 ? b0.d === 7 && m1.ag === 2 && m1.h1 === m1.h0 - 5 : m1.h1 === m1.h0 - b0.d && b0.d === 6) && m1.bar === m1.h1 + '/' + b0.mh, m1);
      /* a miss in the foe's «¡Te ataca!» panel costs HP too */
      const m2 = await J(`(async()=>{for(let i=0;i<4&&!(battle.A98&&battle.A98.pick==null);i++){await __t163.next();if(!(battle.A98&&battle.A98.pick==null)){await __t163.act(true);await __t163.next()}}const h0=st.hp;const via=await __t163.act(false);return JSON.stringify({via,h0,h1:st.hp})})()`);
      check('H4 a wrong reply in the foe attack panel costs HP', m2.via === 'a98' && m2.h1 === m2.h0 - b0.d, m2);
      /* ---- K: misses to 0 HP ---- */
      const k = await J(`(async()=>{let n=2;for(let i=0;i<30&&battle&&battle.active;i++){await __t163.next();if(!battle||!battle.active)break;await __t163.act(false);n++;if(st.hp<=0){await __t163.next();break}}await __t163.W(600);
        const h=document.querySelector('#view h1'),re=document.getElementById('re163a');return JSON.stringify({n,active:!!(battle&&battle.active),h:h&&h.textContent,re:!!re,foc:document.activeElement===re,hp:st.hp,mh:maxHP(),txt:(document.querySelector('#view .stack>p.muted')||{}).textContent})})()`);
      check('K1 a fresh player survives 4 boss misses, the 5th ends the fight', k.n === 5 && !k.active, k);
      check('K2 soft end screen: «Te quedaste sin vida», nothing lost, «Reintentar» focused', /Te quedaste sin vida/.test(k.h) && k.re && k.foc && /No pierdes nada|Lo que aprendiste cuenta/.test(k.txt || ''), k);
      const S1 = await J('JSON.stringify(__t163.snap())');
      check('K3 0 HP keeps FP, rank, items, relics, pesos, XP and seen words', S1.fp >= S0.fp && S1.rank === S0.rank && S1.items === S0.items && S1.relics === S0.relics && S1.cash >= S0.cash && S1.xp >= S0.xp && S1.seen >= S0.seen, { S0, S1 });
      check('K4 HP comes back after the knockout', k.hp > 0, k.hp);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(600); const f = await J(`JSON.stringify((()=>{const de=document.scrollingElement;const off=[...document.querySelectorAll('#view button')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).length;return {h:de.scrollHeight,off}})())`);
        check(`K5 the knockout screen fits (${c || 'default'})`, f.off === 0, f) }
      await ts('');
      await E('document.getElementById("re163a").click();true'); await sleep(1500);
      check('K6 «Reintentar» starts the same fight again', await J('JSON.stringify(!!(battle&&battle.active&&battle.mode==="boss"&&battle.title==="Prueba 163"&&document.getElementById("hp163a")))') === true);
      await E('clearTimers();battle.active=false;toWorld();true'); await sleep(800);
      /* safe practice drill: no HP loss, no bar */
      const sd = await J(`(async()=>{st.hp=maxHP();__t163.drill();await __t163.W(1200);const h0=st.hp;await __t163.act(false);await __t163.W(300);const r={h0,h1:st.hp,bar:!!document.getElementById('hp163a')};clearTimers();battle.active=false;toWorld();return JSON.stringify(r)})()`);
      check('H5 a safe practice drill costs no HP and shows no bar', sd.h1 === sd.h0 && !sd.bar, sd);
      /* ---- R: relics ---- */
      const own = '["komboskini","rosario","cedro","carmen","claver","jorge","vela","charbel","huevo"]';
      const kb = await J(`(async()=>{st.relics.own=${own};st.relics.on=["komboskini"];__t163.calm();st.hp=maxHP()-12;st.quick=true;__t163.wild();await __t163.W(1200);const h0=st.hp;let r=0;
        for(let i=0;i<12&&r<3&&battle.active;i++){const v=await __t163.act(true);if(v==="q")r++;await __t163.next()}const out={h0,h1:st.hp,r};clearTimers();battle.active=false;toWorld();return JSON.stringify(out)})()`);
      check('R1 Cuerda de oración: 3 right in a row restore 5 HP', kb.r === 3 && kb.h1 === kb.h0 + 5, kb);
      const hv = await J(`(async()=>{st.relics.on=["huevo"];__t163.calm();st.hp=maxHP()-20;__t163.wild();await __t163.W(1200);const h0=st.hp;let r=0,h1=0;
        for(let i=0;i<12&&r<2&&battle.active;i++){const v=await __t163.act(true);if(v==="q"){r++;if(r===1)h1=st.hp}await __t163.next()}const out={h0,h1,h2:st.hp};clearTimers();battle.active=false;
        st.hp=maxHP();__t163.wild();await __t163.W(1200);const f0=st.hp;await __t163.act(true);out.full=[f0,st.hp,!!battle._egg];clearTimers();battle.active=false;toWorld();return JSON.stringify(out)})()`);
      check('R2 Huevo rojo: first right answer while hurt heals 10, only once', hv.h1 === hv.h0 + 10 && hv.h2 === hv.h1 && hv.full[1] === hv.full[0] && !hv.full[2], hv);
      const cm = await J(`(async()=>{st.relics.on=["carmen"];st.hp=maxHP();__t163.boss();await __t163.W(1200);const h0=st.hp;await __t163.act(false);const h1=st.hp;await __t163.next();
        if(battle.A98&&battle.A98.pick==null){await __t163.act(true);await __t163.next()}await __t163.act(false);const out={h0,h1,h2:st.hp,d:HZdmg163a(battle,fx())};clearTimers();battle.active=false;toWorld();return JSON.stringify(out)})()`);
      check('R3 Escapulario del Carmen blocks the next HP loss, once per fight', cm.h1 === cm.h0 && (F164 ? cm.h2 < cm.h1 : cm.h2 === cm.h1 - cm.d), cm);
      const vl = await J(`(async()=>{st.relics.on=["vela"];st.hp=maxHP();const t0=fx().time||0;__t163.boss();await __t163.W(1500);const b=battle,q=b.queue[b.i];
        const out={t0,t1:fx().time||0,qtime:b.qtime,rem:b.removed.slice(),wrong:b.removed.every(k=>!q.opts[k].ok),dis:[...document.querySelectorAll('#view button.opt')].filter(o=>o.disabled||o.classList.contains('gone')).length,flag:!!b._vela163a};
        await __t163.act(true);await __t163.next();if(battle.A98&&battle.A98.pick==null){await __t163.act(true);await __t163.next()}out.rem2=battle.removed.length;clearTimers();battle.active=false;toWorld();return JSON.stringify(out)})()`);
      check('R4 Vela: first question has one wrong option ruled out (shown greyed), no timer', vl.rem.length === 1 && vl.wrong && vl.dis >= 1 && vl.flag && !vl.qtime && vl.t1 === vl.t0, vl);
      check('R5 Vela fires once per fight', vl.rem2 === 0, vl.rem2);
      await E('st.relics.on=[];openScreen(renderRelics);true'); await sleep(900);
      let rt = await E('document.getElementById("view").innerText');
      /* page with the pager's own «RB ▶» button (headless Edge drops pad presses under load); only visible text counts */
      for (let p = 0; p < 8 && !(rt.includes(fx.VELA_ES) && rt.includes(fx.HUEVO_ES)); p++) {
        if (await E('(()=>{const b=[...document.querySelectorAll("#view button")].find(b=>b.getClientRects().length&&/RB\\s*▶/.test(b.textContent)&&!b.disabled);if(b){b.click();return true}return false})()') !== true) await E('__press(5,250)');
        await sleep(900); rt += '\n' + await E('document.getElementById("view").innerText') }
      check('R6 Relicario: Vela and Huevo descriptions match their effect (Spanish first), no timer text', rt.includes(fx.VELA_ES) && rt.includes(fx.HUEVO_ES) && !/\+3 segundos|boss timer/.test(rt), rt.slice(0, 200));
      check('R7 Cuerda, Carmen texts still say what they do', /Cada 3 aciertos seguidos te devuelven 5 de vida/.test(rt) && /tu primer error no te quita vida/.test(rt));
      /* ---- G: gear that used to add timer seconds ---- */
      const gt = await J(`JSON.stringify((()=>{const L=[].concat(Object.entries(GEAR).map(([k,x])=>["gear",k,x]),Object.entries(PETS).map(([k,x])=>["pet",k,x]),Object.entries(typeof PERKS==="object"?PERKS:{}).map(([k,x])=>["perk",k,x]));
        const timer=L.filter(([,,x])=>/boss timer|timed question|extra second|\d ?s(econds?)? on|reloj/i.test(String(x.d||""))).map(r=>r[1]);
        const silent=L.filter(([,,x])=>x.fx&&x.fx.time>0&&!/stamina|aguante|shield|escudo/i.test(String(x.d||""))&&String(x.d||"")!=="").map(r=>r[1]);
        const eq0=JSON.stringify(st.gear.eq);const e=st.gear.eq;Object.keys(e).forEach(k=>delete e[k]);const t0=fx().time|0;st.gear.eq=JSON.parse(eq0);
        return {timer,silent,fxt:fxText({time:3}),t0,pc:typeof PERKS==="object"&&PERKS.time?PERKS.time.d:null}})())`);
      check('G0 no gear, pet or perk text mentions a timer; every «time» item says stamina/aguante (fx164a: shield/escudo)', gt.timer.length === 0 && gt.silent.length === 0 && (F164 ? /^\+3 stamina/.test(gt.fxt) : gt.fxt === '+3 stamina'), gt);
      check('G1 the fluency level adds no hidden stamina (no gear: 0)', gt.t0 === 0, gt.t0);
      const GEARRUN = (eq, body) => `(async()=>{await __t163.W(1500);const eq0=JSON.stringify(st.gear.eq);st.relics.on=[];const e=st.gear.eq;Object.keys(e).forEach(k=>delete e[k]);Object.assign(e,${JSON.stringify(eq)});st.hp=maxHP();
        const out={};try{${body}}finally{try{clearTimers();battle.active=false}catch(_){}st.gear.eq=JSON.parse(eq0);toWorld()}return JSON.stringify(out)})()`;
      const ag = await J(GEARRUN({ charm: 'hourglass' }, `__t163.boss();await __t163.W(1200);out.ag=battle.ag163a;out.t=fx().time;out.d=HZdmg163a(battle,fx());const h0=st.hp;await __t163.act(false);out.h1=h0-st.hp;out.ag1=battle.ag163a;
        out.chip=(document.querySelector('#hp163a .ag163a')||{}).textContent;await __t163.next();if(battle.A98&&battle.A98.pick==null){await __t163.act(true);await __t163.next()}const h2=st.hp;await __t163.act(false);out.h2=h2-st.hp;`));
      check('G2 Pocket Hourglass: +5 aguante soaks 5 of the first miss, then misses cost full (fx164a: +5 into the 2-point escudo pool)', F164 ? ag.t === 5 && ag.ag === 7 && ag.h1 === ag.d - 7 && ag.ag1 === 0 && /🛡️ 0/.test(ag.chip || '') : ag.t === 5 && ag.ag === 5 && ag.h1 === ag.d - 5 && ag.ag1 === 0 && ag.h2 === ag.d && /🛡️ 0/.test(ag.chip || ''), ag);
      const cap = await J(GEARRUN({ weapon: 'lmr', armor: 'lpu', charm: 'hourglass' }, `__t163.boss();await __t163.W(1200);out.t=fx().time;out.ag=battle.ag163a;out.max=HZagmax163a;out.cap=window.HZescCap164a?HZescCap164a():0;out.mh=maxHP();document.body.classList.add("ts2");await __t163.W(700);out.fit=__t163.fit();{const e=document.getElementById("hp163a"),rw=e.parentElement.getBoundingClientRect(),r=e.getBoundingClientRect();out.inrow=r.top>=rw.top-1&&r.bottom<=rw.bottom+1&&rw.height<110}out.top=[...document.querySelectorAll("#view>*,#view .bt>*")].slice(0,4).map(x=>(x.id||x.className).slice(0,30)+":"+Math.round(x.getBoundingClientRect().top)+":"+Math.round(x.getBoundingClientRect().height)).join(" ");out.pp=st.perkPending;document.body.classList.remove("ts2");`));
      /* s169: with fx169g the s147 stats sum to 13 (Radio 2, Chaleco 2+2, Hourglass 5, base 2) instead of the sidegrades' 15 */
      const G169g3 = fs.readFileSync(file, 'utf8').includes('<meta name="fx169g"');
      check('G3 Radio +2, Chaleco +2, Hourglass +5 stack only to the cap of 8 (fx164a: one escudo pool, capped at 45 % of max HP)', F164 ? cap.ag === Math.min(cap.cap, G169g3 ? 13 : 15) && cap.cap === Math.round(cap.mh * .45) : cap.t === 9 && cap.ag === 8 && cap.max === 8, cap);
      { const f = cap.fit || {}; check('G3b Vida bar with the aguante chip stays on one top-bar line, in bounds at ts2, and the boss fight (top HUD shown, voice bubble) has no scroll', f.bar && cap.inrow && f.r && f.r[0] >= 0 && f.r[2] <= 1280 && f.r[3] <= 800 && f.small === 0 && f.h <= 800 && f.w <= 1280, Object.assign({ inrow: cap.inrow, top: cap.top }, f)) }
      const rv = await J(GEARRUN({ weapon: 'lmr' }, `__t163.boss();await __t163.W(1200);out.ag=battle.ag163a;`));
      const vv = await J(GEARRUN({ armor: 'lpu' }, `__t163.boss();await __t163.W(1200);out.ag=battle.ag163a;`));
      /* s169: with fx169g the s147 gear stats are back (Radio time 2 = +2, Chaleco def 2 + time 2 = +4, on top of the base 2) */
      const G169 = fs.readFileSync(file, 'utf8').includes('<meta name="fx169g"');
      check('G4 Radio de taxista and Chaleco salvavidas each give +2 aguante (fx164a sidegrades: +3 / +5 escudo on top of 2; s169 s147 stats: 4 / 6)', F164 ? (G169 ? rv.ag === 4 && vv.ag === 6 : rv.ag === 5 && vv.ag === 7) : rv.ag === 2 && vv.ag === 2, { rv, vv });
      const wh = await J(GEARRUN({ charm: 'whistle' }, `__t163.boss();await __t163.W(1200);out.d=HZdmg163a(battle,fx());const h0=st.hp;await __t163.act(false);out.h1=h0-st.hp;await __t163.next();
        if(battle.A98&&battle.A98.pick==null){await __t163.act(true);await __t163.next()}const h2=st.hp;await __t163.act(false);out.h2=h2-st.hp;out.t=fx().time;`));
      check('G5 Pito de árbitro stops the first hit once per fight, no timer', wh.h1 === 0 && (F164 ? wh.h2 > 0 : wh.h2 === wh.d) && wh.t === 0, wh);
      const cp = await J(GEARRUN({ charm: 'compass' }, `__t163.boss();await __t163.W(1200);out.seq=[];
        for(let n=0;n<14&&battle.active&&out.seq.length<4;n++){const b=battle;if(b.phase==="q"&&!(b.A98&&b.A98.pick==null))out.seq.push([b.i,b.removed.length,!!b._bru163a]);await __t163.act(true);await __t163.next()}`));
      const firstCut = cp.seq.findIndex(s => s[1] === 1);
      check('G6 Brújula: nothing before the 3rd question, then one wrong answer ruled out, once', cp.seq.length >= 3 && firstCut >= 0 && cp.seq[firstCut][0] >= 2 && cp.seq.slice(0, firstCut).every(s => s[1] === 0) && cp.seq.slice(firstCut + 1).every(s => s[1] === 0), cp.seq);
      /* ---- C: the church candle ---- */
      const cd = await J(`(async()=>{st.relics.cand={};st.hp=3;const bo=window.bOpen;window.bOpen=()=>true;curB=BUILD.find(x=>x.id==="ct_sanjorge");enterBuilding(curB);window.bOpen=bo;await __t163.W(900);const c=document.getElementById("candle");if(!c)return JSON.stringify({none:true,t:document.getElementById("view").innerText.slice(0,200)});
        c.click();await __t163.W(500);const c2=document.getElementById("candle");const tt=[...document.querySelectorAll('.toast,#toast,[class*=toast]')].map(e=>e.textContent).join(' | ');return JSON.stringify({hp:st.hp,mh:maxHP(),fb:c2&&c2.textContent,dis:c2&&c2.disabled,tt:tt.slice(0,200)})})()`);
      check('C1 the church candle restores full HP with visible feedback', cd.hp === cd.mh && /Vida \d+\/\d+ \(\+\d+\)/.test(cd.fb || '') && cd.dis, cd);
      check('L9 no page errors', C.exc.length === 0, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e).slice(0, 300)) }
    finally { C.close() }
  }
  console.log(`\nfx163a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exitCode = fail.length ? 1 : 0;
})();
