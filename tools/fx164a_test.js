/* fx164a_test (s164 «Una sola vida»): unit checks of tools/fx164a.js + fx164a_rt.js, and with a page argument live checks in
   headless Edge (fake Xbox pad, fresh save in a throwaway profile):
   H  damage numbers (uneased boss 7 / KO on the 5th miss; eased 3 / KO on the 10th; Tierras 15 %), one shield pool (cap 45 %),
      no level-up heal in or out of a fight, no clinic heal, fixed counter, «−N», one bar, 2x2 answers >= 44 px in both phases,
      a miss panel of <= 30 words with «Casi» only for near misses, the voice bubble's English line, foe tag contrast, no scroll.
   K  a knockout pays nothing (XP, pesos, items, looks; s172 with dz172a: pesos, items and looks are kept, XP is not), one gold button, «Informe de la pelea», no XP / pesos rows, the HUD matches
      st.hp, «Reintentar» starts at full HP, «Repetir los fallos» opens the calm review (no fight); a win pays the held XP.
   T  Las Tierras: a miss costs vida, breaks the combo, does not hit the foe, «✗ No es esa»; the intro is honest.
   G  gear: one price per slot, no item strictly better than another in its slot, Spanish text for every gear line.
   Usage: node tools/fx164a_test.js [page.html] [port]   (page = a build with fx164a applied; default port 9661) */
const fs = require('fs'), path = require('path');
const fx = require('./fx164a.js');
const RT = fs.readFileSync(path.join(__dirname, 'fx164a_rt.js'), 'utf8');
const ok = [], fail = [];
const check = (n, p, info) => { const s = n + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : ''); (p ? ok : fail).push(s); console.log((p ? '  ok   ' : '  FAIL ') + s) };
const BAN = /(?<![\wáéíóúñ])(parce|vosotros|vale(?! (más|la pena))|zumo|ILR)(?![\wáéíóúñ])|qué más, pues|(señora|doña) Rina|after-action/i;
const HELP = `window.__t164={
 W:ms=>new Promise(r=>setTimeout(r,ms)),
 its(n){return ITEMS.filter(x=>x.ch===1&&!x.recall).slice(0,n||8)},
 boss(){startBattle({mode:"boss",ch:1,title:"Prueba 164",items:this.its(10),requeue:true,atk:8,bossHP:900,intro:"¿Listo?"});return battle},
 wild(n){startBattle({mode:"wild",title:"El potrero",items:this.its(n||8),requeue:true,atk:4});return battle},
 off(){try{clearTimers();battle.active=false;toWorld()}catch(_){}},
 ease(on){if(!this.e0)this.e0=HZease164a;HZease164a=on?this.e0:()=>({f:1,why:[]})},
 async act(right){const b=battle;if(!b||!b.active)return "off";
   if(b.A98&&b.A98.pick==null){const k=b.A98.o.findIndex(o=>right?o.ok:!o.ok);answer(k);await this.W(250);return "a98"}
   const q=b.queue[b.i];const k=q.opts.findIndex((o,i)=>(right?o.ok:!o.ok)&&!(b.removed||[]).includes(i));answer(k);await this.W(250);return "q"},
 async next(){const b=battle;if(!b||!b.active)return;if(b.A98&&b.A98.pick!=null){const g=document.getElementById("a98go");if(g)g.click();await this.W(300);return}
   if(b.phase==="timing"){strike(.5);await this.W(250)}if(battle&&battle.phase==="result"){nextQ();await this.W(300)}},
 async toQ(){for(let i=0;i<6&&battle&&battle.active;i++){if(battle.phase==="q"&&!(battle.A98&&battle.A98.pick==null))return;if(battle.A98&&battle.A98.pick==null){await this.act(true)}await this.next()}},
 fit(){const de=document.scrollingElement,v=document.getElementById("view");const o=[...v.querySelectorAll(".opts .opt")].map(e=>e.getBoundingClientRect());
   return {low:[...document.body.querySelectorAll("*")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).slice(0,4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,24)+":"+Math.round(e.getBoundingClientRect().bottom)),h:de.scrollHeight,w:de.scrollWidth,cols:o.map(r=>r.left).sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>30).length,minH:o.length?Math.round(Math.min(...o.map(r=>r.height))):0,n:o.length,
     small:[...v.querySelectorAll(".bt *")].filter(x=>x.childNodes.length&&x.getClientRects().length&&[...x.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())&&parseFloat(getComputedStyle(x).fontSize)>0&&parseFloat(getComputedStyle(x).fontSize)<12).length}}
};true`;
const lum = c => { const m = c.match(/\d+(\.\d+)?/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4) }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2] };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
(async () => {
  check('U1 runtime parses, no chance, no network', (() => { try { new Function(RT); return !/Math\.random/.test(RT) && !/\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/.test(RT) } catch (e) { return false } })());
  check('U2 CSS keeps text >= 12 px, no transition:all', !/font-size:\s*(?:[0-9]|1[01])(?:\.\d+)?px/.test(fx.CSS + RT) && !/transition:\s*all/.test(fx.CSS + RT));
  check('U3 new copy avoids banned words, ILR and military jargon', ![fx.TZ_INTRO_ES, fx.TZ_INTRO_EN, fx.TZ_DIE_ES, fx.TZ_DIE_EN, fx.BARK_ES, fx.BARK_EN, fx.VOICE_ES, fx.VOICE_EN, RT].some(b => BAN.test(b)));
  check('U4 patch refuses a second run and needs fx163a', (() => { const h = '<html><head></head><body><style id="fx163a"></style>' + fx.EDITS.map(e => e[0]).join('\n') + '</body></html>'; const p = fx.patch(h, RT); try { fx.patch(p, RT); return false } catch (e) { if (!/already/.test(e.message)) return false } try { fx.patch(h.replace('<style id="fx163a"></style>', ''), RT); return false } catch (e) { return /after fx163a/.test(e.message) } })());
  check('U5 every hidden full heal edit drops st.hp=maxHP() / the level-up heal', fx.EDITS.filter(e => /st\.hp=maxHP\(\)|\(l1-l0\)\*3\+5/.test(e[0])).length === 6 && fx.EDITS.every(e => !/st\.hp=maxHP\(\)|\(l1-l0\)\*3/.test(e[1])));
  check('U6 the dishonest «no cost» lines and «Nunca pierdes vida» are replaced', fx.EDITS.some(e => /no cuestan nada/.test(e[0]) && !/no cuestan nada/.test(e[1])) && fx.EDITS.some(e => /no le duele a nadie/.test(e[0]) && !/no le duele/.test(e[1])) && fx.EDITS.some(e => /Nunca pierdes vida/.test(e[0]) && !/Nunca pierdes/.test(e[1])));
  const file = process.argv[2] && path.resolve(process.argv[2]);
  if (file) {
    const src = fs.readFileSync(file, 'utf8');
    /* s165: fx164d's text table keeps a /…Nunca pierdes vida ni pesos\./ search pattern (it rewrites that line if it ever shows); a regex source is not copy */
    check('U7 built page: no «no cuestan nada», «no le duele a nadie», «Nunca pierdes vida ni pesos»', !/no cuestan nada|no le duele a nadie|Nunca pierdes vida ni pesos(?!\\\.)/.test(src));
    const { launch, sleep } = require('./cdp150.js');
    const C = await launch(+(process.argv[3] || 9661));
    const READY = 'document.readyState==="complete"&&!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function"&&window.HZ164aok)';
    const E = js => C.ev(js);
    const J = async js => { const r = await C.ev(js); try { return JSON.parse(r) } catch (e) { return r } };
    const ts = c => E(`document.body.classList.remove('ts1','ts2');${c ? `document.body.classList.add('${c}')` : ''}`);
    try {
      await C.load(file, {}, { ready: READY }); await sleep(1500);
      for (let i = 0; i < 8 && await E('mode') !== 'world'; i++) { await E('__press(0,250)'); await sleep(900) }
      check('L0 the opening reaches the barrio', await E('mode') === 'world');
      for (let i = 0; i < 6; i++) { await sleep(700); if (await E('mode') === 'world' && await E('!document.querySelector("#view *")')) break }
      await E(HELP);
      /* ---- H: damage and the pool ---- */
      const d = await J(`(async()=>{const T=__t164;st.relics.on=[];st.hp=maxHP();const o={mh:maxHP()};T.ease(false);T.boss();await T.W(1300);o.D=HZdmg163a(battle);o.pool=battle.ag163a;o.cap=HZescCap164a();
        let n=0;for(let i=0;i<40&&battle&&battle.active;i++){await T.toQ();if(!battle||!battle.active)break;await T.act(false);n++;if(st.hp<=0)break}o.koAt=n;T.off();await T.W(600);
        T.ease(true);st.hp=maxHP();T.boss();await T.W(1300);o.De=HZdmg163a(battle);o.why=HZease164a().why;n=0;for(let i=0;i<60&&battle&&battle.active;i++){await T.toQ();if(!battle||!battle.active)break;await T.act(false);n++;if(st.hp<=0)break}o.koAtE=n;T.off();await T.W(600);
        T.ease(false);st.hp=maxHP();T.wild();await T.W(1300);o.Dw=HZdmg163a(battle);T.off();T.ease(true);return JSON.stringify(o)})()`);
      check('H1 uneased: fresh boss miss costs 7 (25 % of 27), 2 escudo, KO on the 5th miss; wild 4', d.mh === 27 && d.D === 7 && d.pool === 2 && d.koAt === 5 && d.Dw === 4 && d.cap === 12, d);
      check('H2 eased (campaign day 1-7): boss miss costs 3, KO on the 10th miss', d.De === 3 && d.koAtE === 10 && d.why.includes('dia'), d);
      const pl = await J(`(async()=>{const T=__t164;const o={};const eq0=JSON.stringify(st.gear.eq);const e=st.gear.eq;T.ease(false);
        const run=async(eq,rel)=>{Object.keys(e).forEach(k=>e[k]="");Object.assign(e,eq);st.relics.on=rel||[];st.hp=maxHP();T.boss();await T.W(1200);const r={pool:battle.ag163a,D:HZdmg163a(battle),esc:battle.esc164a};T.off();await T.W(400);return r};
        o.hour=await run({charm:"hourglass"});o.whistle=await run({charm:"whistle"});o.max=await run({charm:"whistle",armor:"vest"},["carmen"]);
        Object.keys(e).forEach(k=>e[k]="");Object.assign(e,JSON.parse(eq0));st.relics.on=[];T.ease(true);return JSON.stringify(o)})()`);
      check('H3 one shield pool: Hourglass +5 (7), Pito a whole hit (2+7), everything stacked stops at the 45 % cap (12)', pl.hour.pool === 7 && pl.whistle.pool === 9 && pl.max.pool === 12 && pl.max.esc.raw > 12, pl);
      const sk = await J(`(async()=>{const T=__t164;st.relics.on=[];st.hp=maxHP();T.ease(false);T.boss();await T.W(1200);battle.p129m=null;await T.toQ();const h0=st.hp,p0=battle.ag163a,d0=HZdmg163a(battle),e0=HZease164a().why.join();await T.act(false);const a=st.hp,l1=battle.dmg164a&&battle.dmg164a.hp,s1=battle.dmg164a&&battle.dmg164a.esc,dA=HZdmg163a(battle);battle.shield=true;await T.next();await T.toQ();await T.act(false);const o={l1,s1,dA,l2:battle.dmg164a&&battle.dmg164a.hp,first:h0-a,afterShield:a-st.hp,pool:battle.ag163a,p0,d0,e0};T.off();T.ease(true);return JSON.stringify(o)})()`);
      check('H4 the first miss spends the 2 escudo (7-2=5 lost), a skill shield soaks one whole hit through the same pool', sk.s1 === 2 && sk.l1 === sk.dA - 2 && sk.l2 === 0 && sk.afterShield <= 0 && sk.pool === 0, sk);
      const lv = await J(`(async()=>{const T=__t164;st.relics.on=[];let x=st.xp;while(level(x+60)===level(x))x+=5;st.xp=x;const lv0=level(st.xp);st.hp=maxHP()-10;const h0=st.hp;gainXP(80);const out={lv0,lv1:level(st.xp),h0,h1:st.hp};
        x=st.xp;while(level(x+40)===level(x))x+=5;st.xp=x;st.hp=maxHP();T.wild();await T.W(1200);await T.toQ();await T.act(false);const hm=st.hp;const xp0=st.xp;for(let i=0;i<3&&battle.active;i++){await T.next();await T.toQ();if(!battle.active)break;await T.act(true)}
        out.mid={hm,max:st.hp,xpSame:st.xp===xp0,held:battle.xpHeld164a};
        for(let i=0;i<30&&battle&&battle.active;i++){await T.next();await T.toQ();if(!battle||!battle.active)break;await T.act(true)}await T.W(800);out.end={xp:st.xp>xp0,lvUp:level(st.xp)>level(xp0)};T.off();return JSON.stringify(out)})()`);
      check('H5 no level-up heal out of a fight (HP stays, max grows)', lv.lv1 > lv.lv0 && lv.h1 === lv.h0, lv);
      check('H6 in a fight XP is held: no level-up, no heal above the post-miss HP until it ends; a win pays the XP after', lv.mid.max <= lv.mid.hm && lv.mid.xpSame && lv.mid.held > 0 && lv.end.xp, lv);
      const cl = await J(`(async()=>{st.hp=maxHP()-9;const h0=st.hp;openScreen(renderClinic);await __t164.W(700);const h1=st.hp;try{toWorld()}catch(_){}return JSON.stringify({h0,h1})})()`);
      check('H7 the Café clinic no longer heals silently', cl.h1 === cl.h0, cl);
      /* in-battle UI at three text sizes */
      for (const c of ['', 'ts1', 'ts2']) {
        await ts(c); const u = await J(`(async()=>{const T=__t164;st.hp=maxHP();T.ease(false);T.wild(8);await T.W(1300);await T.toQ();const v=document.getElementById("view");const o={q:T.fit(),crest0:v.querySelector(".crest").textContent};
          await T.act(false);await T.W(500);o.r=T.fit();o.crest1=v.querySelector(".crest").textContent;o.chip=(v.querySelector("#hp163a .dm164a")||{}).textContent;o.bar=(v.querySelector("#hp163a .n163a")||{}).textContent;o.hp=st.hp+"/"+maxHP();
          o.hn=(v.querySelector(".hcard.active .hn")||{}).textContent;o.hpg=getComputedStyle(v.querySelector(".hcard.active .fbar.hpg")).display;
          const w=v.querySelector(".why.no");o.words=w?w.innerText.trim().split(/\\s+/).length:-1;o.verdict=w&&w.querySelector("b").textContent;o.tag=w&&w.dataset.m164a;o.why=w&&w.innerText.slice(0,160);
          const fill=getComputedStyle(v.querySelector("#hp163a .t163a>i")).backgroundColor;o.fill=fill;
          T.off();T.ease(true);return JSON.stringify(o)})()`);
        const n = c || 'default';
        check(`H8 ${n}: counter stays put after a miss, «−N» next to one Vida bar that matches st.hp, the squad card shows no second HP`, u.crest0 === u.crest1 && /^PREGUNTA 1 \/ \d+$/.test(u.crest1) && /^−\d+$/.test(u.chip || '') && u.bar === u.hp && u.hn === 'Tú' && u.hpg === 'none', u);
        check(`H9 ${n}: answers 2x2 in both phases, rows >= 44 px, no text under 12 px, no scroll`, u.q.cols === 2 && u.r.cols === 2 && u.q.minH >= 44 && u.r.minH >= 44 && u.q.small === 0 && u.r.small === 0 && u.q.h <= 800 && u.r.h <= 800 && u.r.w <= 1280, u);
        check(`H10 ${n}: miss panel is verdict + right line + one short why (<= 30 words)`, u.words > 2 && u.words <= 30 && /^(Casi|No es esa)\.$/.test(u.verdict || '') && /Era:/.test(u.why || ''), u);
        if (!c) check('H11 the one Vida bar is warm (no green / teal)', (() => { const m = (u.fill || '').match(/\d+/g); if (!m) return false; const [r, g, b] = m.map(Number); return r > g && g > b && r > 150 })(), u.fill);
      }
      await ts('');
      const nr = await J(`JSON.stringify([["está","esta"],["estoy","está"],["le dije","la dije"],["tengo","soy"],["Me gusta el café.","Me gusta el pan."],["Hay","Está"],["Mucho gusto, señorita Rina.","Mucho gusto, señorita Rina"]].map(([a,b])=>HZnear164a(a,b)))`);
      check('H12 «Casi» only for near misses (accent, same root, one small word); far misses get «No es esa»', JSON.stringify(nr) === JSON.stringify([true, true, true, false, false, false, false]), nr);
      const vc = await J(`(async()=>{const T=__t164;st.hp=maxHP();T.boss();await T.W(1300);await T.toQ();const V=HZspice132.voice,B=battle.s132;if(!B)return JSON.stringify({none:1});const S=HZspice132.state();S.voices=true;B.mute=false;B.voice={id:V.LINES[0].id,qi:battle.i};renderBattle();await T.W(400);
        const t=document.querySelector("#view .s132v .s132vt");const box=document.querySelector("#view .s132v");const o={gl:!!(t&&t.querySelector(".hz-gl,.en154")),txt:t&&t.textContent.slice(0,120),bl:box&&getComputedStyle(box).borderLeftColor};T.off();return JSON.stringify(o)})()`);
      check('H13 the inner-voice bubble carries its English line and a warm border', vc.gl && (() => { const m = (vc.bl || '').match(/\d+/g); return m && +m[0] > +m[2] })(), vc);
      const fc = await J(`(async()=>{const T=__t164;T.wild();await T.W(1300);const n=document.querySelector("#view .foe-spot .fname"),e=n&&n.querySelector(".hz-el");const o={nc:getComputedStyle(n).color,nb:getComputedStyle(n).backgroundColor,ec:e&&getComputedStyle(e).color,eb:e&&getComputedStyle(e).backgroundColor};T.off();return JSON.stringify(o)})()`);
      const solid = c => { const m = (c || '').match(/[\d.]+/g); return !!m && (m.length < 4 || +m[3] >= .85) };
      check('H14 foe name and element tag sit on a dark plate with contrast >= 4.5:1', solid(fc.nb) && solid(fc.eb) && contrast(fc.nc, fc.nb) >= 4.5 && contrast(fc.ec, fc.eb) >= 4.5, Object.assign({ cn: fc.nb && contrast(fc.nc, fc.nb).toFixed(2), ce: fc.eb && contrast(fc.ec, fc.eb).toFixed(2) }, fc));
      /* ---- K: knockout ---- */
      const k = await J(`(async()=>{const T=__t164;st.relics.on=[];T.ease(false);st.hp=maxHP();const S0={xp:st.xp,cash:st.cash,items:JSON.stringify(st.items),look:JSON.stringify(st.look.own)};T.boss();await T.W(1300);
        for(let i=0;i<4;i++){await T.toQ();await T.act(true);await T.next()}
        for(let i=0;i<40&&battle&&battle.active;i++){await T.toQ();if(!battle||!battle.active)break;await T.act(false);if(st.hp<=0){await T.next();break}}await T.W(2500);
        const v=document.getElementById("view");const S1={xp:st.xp,cash:st.cash,items:JSON.stringify(st.items),look:JSON.stringify(st.look.own)};
        const gold=[...v.querySelectorAll(".btn.gold")].filter(b=>b.getClientRects().length).map(b=>b.id);const rows=[...v.querySelectorAll("table.br td:first-child")].map(t=>t.textContent.trim());
        return JSON.stringify({S0,S1,gold,rows,h1:(v.querySelector("h1")||{}).textContent,inf:(v.querySelector("#aar47>b")||{}).textContent,msg:(v.querySelector(".stack>p.muted")||{}).textContent,hp:st.hp+"/"+maxHP(),top:(document.getElementById("hzTopHp")||{}).textContent,wh:(document.getElementById("hzWH")||{}).textContent,go:(document.getElementById("aarGo47")||{}).textContent})})()`);
      /* s172: the lead's dz172a decision («a miss never costs earned items» wins): a knockout keeps the fight's pesos, items and looks; the XP stays held back */
      if (src.includes('<meta name="dz172a"')) check('K1 (s172) a knockout keeps the pesos, items and looks won in the fight; no XP for it', k.S1.xp === k.S0.xp && k.S1.cash >= k.S0.cash && k.S1.look === k.S0.look && Object.entries(JSON.parse(k.S0.items)).every(([i, n]) => (JSON.parse(k.S1.items)[i] | 0) >= n), { S0: k.S0, S1: k.S1 });
      else check('K1 a knockout pays nothing: XP, pesos, items and looks as before the fight', k.S1.xp === k.S0.xp && k.S1.cash === k.S0.cash && k.S1.items === k.S0.items && k.S1.look === k.S0.look, { S0: k.S0, S1: k.S1 });
      check('K2 KO screen: one gold button («Reintentar»), «Informe de la pelea», no XP / Pesos rows, honest message', k.gold.length === 1 && k.gold[0] === 're163a' && /^Informe de la pelea/.test(k.inf || '') && !k.rows.includes('XP') && !k.rows.includes('Pesos') && /^Lo que aprendiste cuenta/.test(k.msg || '') && (!src.includes('<meta name="dz172a"') || /los pesos que ganaste en la pelea son tuyos/.test(k.msg || '')) /* s172 */ && /sin vida/i.test(k.h1 || ''), k);
      check('K3 the world HUD matches st.hp after the knockout', k.top === k.hp && (k.wh || '').includes(k.hp), k);
      for (const c of ['', 'ts1', 'ts2']) { await ts(c); await sleep(600); const f = await J(`JSON.stringify((()=>{const de=document.scrollingElement;return {low:[...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>800).slice(0,4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,24)+':'+Math.round(e.getBoundingClientRect().bottom)),h:de.scrollHeight,off:[...document.querySelectorAll('#view button')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().bottom>801).length}})())`);
        check(`K4 the knockout screen fits (${c || 'default'})`, f.off === 0 && f.h <= 800, f) }
      await ts('');
      const rv = await J(`(async()=>{const g=document.getElementById("aarGo47");if(!g)return JSON.stringify({none:1});g.click();await __t164.W(1200);const v=document.getElementById("view");const o={fight:!!(battle&&battle.active),t:v.innerText.slice(0,160)};try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('K5 «Repetir los fallos» after a KO opens the calm review (no HP), not a fight', !rv.fight && /Repaso de la pelea|No HP, nothing to lose|sin vida en juego/.test(rv.t || ''), rv);
      const rt = await J(`(async()=>{const T=__t164;T.ease(false);st.hp=maxHP();T.boss();await T.W(1300);for(let i=0;i<40&&battle&&battle.active;i++){await T.toQ();if(!battle||!battle.active)break;await T.act(false);if(st.hp<=0){await T.next();break}}await T.W(1200);
        const h0=st.hp;const re=document.getElementById("re163a");re.click();await T.W(1300);const o={h0,h1:st.hp,mh:maxHP(),fight:!!(battle&&battle.active&&battle.title==="Prueba 164"),bar:(document.querySelector("#hp163a .n163a")||{}).textContent};T.off();T.ease(true);return JSON.stringify(o)})()`);
      check('K6 «Reintentar» starts the same fight at full HP', rt.fight && rt.h1 === rt.mh && rt.h0 < rt.mh && rt.bar === rt.mh + '/' + rt.mh, rt);
      /* ---- T: Las Tierras ---- */
      const tz = await J(`(async()=>{const W=__t164.W;const Z=TZdebug.Z;Z.intro=1;Z.clr=Z.clr||{};Z.clr.getse=Math.max(1,Z.clr.getse||0);tzOpen();await W(900);const v=document.getElementById("view");
        const rg=v.querySelector("#tz-root .rg[tabindex]");if(rg)rg.dispatchEvent(new MouseEvent("click",{bubbles:true}));await W(900);const nodes=[...v.querySelectorAll("#tz-root .tz-node:not([disabled])")];if(nodes[1])nodes[1].click();await W(1500);
        const F=TZdebug.F;if(!F||!F.q)return JSON.stringify({nofight:1});const opts=[...v.querySelectorAll("#tz-root .opt")];const hp0=Z.hp,fh0=F.hp;
        const wrong=opts.find(o=>{const k=+o.dataset.k;return F.q.opts[k]!==F.q.ans&&!(F.q.prec&&F.q.opts[k]===F.q.prec)});wrong.click();await W(700);
        const o={hp0,hp1:Z.hp,fh0,fh1:F.hp,combo:F.combo,log:F.log&&F.log.h,after:getComputedStyle(v.querySelector("#tz-root .opt.no"),"::after").content,vida:(v.innerText.match(/Vida \\d+\\/\\d+/)||[""])[0]};try{toWorld()}catch(_){}return JSON.stringify(o)})()`);
      check('T1 Las Tierras: a miss costs vida (eased 6 of 100), breaks the combo, never hits the foe, says «✗ No es esa»', tz.hp0 - tz.hp1 === 6 && tz.fh1 === tz.fh0 && tz.combo === 0 && /Pierdes 6 de vida/.test(tz.log || '') && /No es esa/.test(tz.after || '') && tz.vida === 'Vida ' + tz.hp1 + '/100', tz);
      /* ---- G: gear ---- */
      const g = await J(`JSON.stringify((()=>{const L=Object.entries(GEAR).filter(([k])=>HZgear164a.MAP[k]);const bad=[];const S=["atk","def","crit","cash","xp","time","block","find","cap","res"];
        const dom=(a,b)=>Object.keys(b.fx||{}).length&&S.every(s=>(a.fx[s]||0)>=(b.fx[s]||0))&&S.some(s=>(a.fx[s]||0)>(b.fx[s]||0))&&a.price<=b.price&&!a.el&&!b.el&&a.slot===b.slot;
        L.forEach(([ka,a])=>L.forEach(([kb,b])=>{if(ka!==kb&&dom(a,b))bad.push(ka+">"+kb)}));
        const prices={};L.forEach(([,x])=>{(prices[x.slot]=prices[x.slot]||new Set()).add(x.price)});
        const noEs=L.filter(([,x])=>!HZgd164a(x.d)).map(([k])=>k);const ft=fxText({def:2,time:3,atk:.15});
        return {n:L.length,all:Object.keys(GEAR).length,bad:bad.slice(0,6),prices:Object.fromEntries(Object.entries(prices).map(([k,s])=>[k,[...s]])),noEs,ft,fte:HZfx164a(ft)}})())`);
      /* s169: fx169g brings back the s147 shop (the user: «Bring back the old Shop»), so gear keeps its s147 prices and stats (several prices per slot,
         later gear is stronger); the honest text and the one shield rule stay. Without fx169g the sidegrade rule is still checked. */
      if (src.includes('<meta name="fx169g"')) check('G1 (s169) every gear item still gets the fx164a text; s147 prices are back (more than one price per slot)', g.n === g.all && Object.values(g.prices).every(p => p.length > 1), g);
      else check('G1 every gear item is remapped; one price per slot; none strictly better than another in its slot', g.n === g.all && g.bad.length === 0 && Object.values(g.prices).every(p => p.length === 1), g);
      check('G2 gear text is Spanish first: every line has a Spanish twin; the loadout line says «escudo»', g.noEs.length === 0 && /\+5 stamina/.test(g.ft) && /\+5 de aguante/.test(g.fte || '') && /aguante máx\. \d+ por pelea/.test(g.fte || ''), g);
      check('L9 no page errors', C.exc.length === 0, C.exc.slice(0, 3));
    } catch (e) { check('live run', false, String(e && e.stack || e).slice(0, 300)) }
    finally { C.close() }
  }
  console.log(`\nfx164a_test: ${ok.length} ok, ${fail.length} fail`);
  process.exitCode = fail.length ? 1 : 0;
})();
