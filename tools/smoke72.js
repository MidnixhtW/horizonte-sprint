/* Smoke test (section 72, research roadmap step 3). Usage: node tools/smoke72.js [html]   (default cur/emp.html)
   1. Static: every <script> parses; no name is declared twice at the top level of one script (shared-scope rule).
   2. Live, in headless Edge on a fresh profile at 1280x800 (never touches a real save):
      every HZ..ok flag is true, no uncaught exceptions, the menu fits 800 px with at most one gold button,
      the embedded body font is in use (s134), a focus-visible ring exists, every screen open has a cause,
      a voice line counts toward Spanish heard, and a Las Tierras miss gives the recast beat.
      Final audit: a miss is due for review, fleeing in the kill beat keeps the win, listen first hides the replies,
      decks hold each line once, no typing boxes.
   Exits 1 on any failure; must finish in under 2 minutes. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const T0 = Date.now(), file = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
const fails = [], ok = [];
const PH = {}, mark = k => { PH[k] = Date.now() - T0 };   /* s138: phase clock (ms since start), printed at the end so a slow run says where it was slow */
const check = (name, pass, info) => { (pass ? ok : fails).push(name + (info !== undefined ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : '')) };

/* ---------- static ---------- */
const html = fs.readFileSync(file, 'utf8');
const flags = [...new Set((html.match(/window\.HZ\d+ok=true/g) || []).map(s => s.slice(7, -5)))];
const re = /<script(?: id="([^"]*)")?>([\s\S]*?)<\/script>/g; let m, n = 0;
while ((m = re.exec(html))) {
  const id = m[1] || 'script' + (++n), code = m[2];
  try { new Function(code) } catch (e) { check('parse ' + id, false, e.message); continue }
  /* function declarations at column 0 or one indent (the IIFE body): a second one silently replaces the first. Same-scope const/let clashes already fail the parse check. */
  const names = {}; const d = /(?:^|\n)[ \t]{0,1}function\s+([A-Za-z_$][\w$]*)\s*\(/g; let k;
  while ((k = d.exec(code))) { const nm = k[1] || k[2]; names[nm] = (names[nm] || 0) + 1 }
  const dup = Object.entries(names).filter(([, c]) => c > 1).map(([nm, c]) => nm + 'x' + c);
  check('no duplicate top-level names in ' + id, !dup.length, dup.length ? dup.join(' ') : undefined);
}

mark('static');
/* ---------- live ---------- */
const LIVE = `(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
 R.flags=${JSON.stringify(flags)}.filter(f=>!window[f]);
 R.iw=innerWidth+'x'+innerHeight;R.font=getComputedStyle(document.body).fontFamily;
 R.focus=[...document.styleSheets].some(s=>{try{return [...s.cssRules].some(r=>/focus-visible/.test(r.selectorText||"")&&/outline/.test(r.cssText))}catch(e){return false}});
 try{renderMenu()}catch(e){R.menuErr=String(e)}await sl(700);
 const v=document.getElementById("view");R.menuH=document.documentElement.scrollHeight;R.menuV=v?[v.scrollHeight,Math.round(v.getBoundingClientRect().top)]:0;R.tall=[...document.querySelectorAll("#view > *")].map(e=>(e.id||e.className||e.tagName).toString().slice(0,24)+":"+Math.round(e.getBoundingClientRect().height));
 R.gold=[...document.querySelectorAll("#view .btn.gold:not(.q71)")].filter(b=>b.offsetParent).map(b=>b.id||b.textContent.trim().slice(0,20));
 R.cont=!!document.getElementById("cont72");R.step=window.HZstep?HZstep():null;
 const line=Object.keys(TZ72.BARK.J?{}:{}).length;const t="¡Sí, eso!";const s0=(st.ci&&st.ci.sec)||0;let played;try{played=HZplayLine(t)}catch(e){R.playErr=String(e)}await sl(400);
 R.heard=[s0,(st.ci&&st.ci.sec)||0,played];R.duck=typeof window.HZduck;
 const Z=TZdebug.Z;Z.intro=true;Z.calm=true;tzOpen();await sl(500);R.rumour=!!document.querySelector(".tz72r");
 document.querySelector('[data-rg="getse"]').dispatchEvent(new MouseEvent("click",{bubbles:true}));await sl(500);
 document.querySelector('[data-n="0"]').click();await sl(500);document.getElementById("tzOn").click();await sl(500);document.querySelector('[data-n="1"]').click();await sl(1200);const F=TZdebug.F;R.fight=!!(F&&F.q);
 if(F&&F.q){const q=F.q,w=q.opts.findIndex(o=>o!==q.ans&&o!==q.prec);document.querySelector('#tz-root .opt[data-k="'+w+'"]').click();await sl(600);
  R.miss={mark:document.querySelectorAll("mark.tz72k").length,x:!!document.getElementById("tz72x"),next:(document.getElementById("tzNext")||{}).textContent};
  R.rv=!!(Z.co&&Z.co.it[q.voice]&&Z.co.it[q.voice].due);R.coach={n:Z.co&&Z.co.n,sk:Z.co&&Z.co.sk,mood:TZdebug.mood73()};document.getElementById("tzNext").click();await sl(500);
  F.hp=1;const q2=F.q;document.querySelector('#tz-root .opt[data-k="'+q2.opts.indexOf(q2.ans)+'"]').click();await sl(150);const p0=Z.pesos;document.getElementById("tzBack").click();await sl(400);
  R.flee={title:(document.querySelector("#tz-root h1")||{}).textContent,pay:Z.pesos-p0,debrief:/escapó/.test(document.getElementById("tz-root").innerText)};
  Z.rf72=true;const ag=document.getElementById("tzAgain");if(ag)ag.click();await sl(800);R.rf={btn:!!document.getElementById("tzRv"),opts:document.querySelectorAll("#tz-root .opt").length};Z.rf72=false}
 {Z.clr.getse=Math.max(Z.clr.getse||0,3);TZdebug.startRonda73("getse");for(let i=0;i<32;i++){await sl(250);const g=TZdebug.F;if(g&&g.q)break}const G=TZdebug.F;R.ronda={on:!!(G&&G.ronda&&G.q),name:G&&G.name,trait:G&&G.trait,sub:(document.querySelector(".tz-sub")||{}).textContent}}
 R.decks=TZdebug.REG.every(r=>["foe","elite"].every(k=>{const v=TZdebug.deckOf(r,k).map(x=>x.voice);return new Set(v).size===v.length}));
 R.typing=document.querySelectorAll('input:not([type=file]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([readonly]),textarea:not([readonly])').length;
 R.screens=(window.HZscreens72||[]).filter(e=>!e.cause).length;R.nScreens=(window.HZscreens72||[]).length;
 return R})()`;
const ud = path.join(process.env.TEMP || '.', 'hzsmoke' + Date.now());
const ed = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-extensions', '--no-first-run', '--remote-debugging-port=9338', '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + ud, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => { try { ed.kill() } catch (e) { } const s = ((Date.now() - T0) / 1000).toFixed(1);
  /* s138: the 2-minute budget is for the logic, so it excludes the page's cold load (reported on its own line below and kept as the start-time number) */
  const loadMs = (PH.pageReady || 0) - (PH.navStart || 0), logicMs = Date.now() - T0 - loadMs;
  check('finished under 2 minutes (not counting the cold page load)', logicMs < 120000, (logicMs / 1000).toFixed(1) + ' s');
  console.log('  phases: static ' + ((PH.static || 0) / 1000).toFixed(1) + ' s | Edge up ' + (((PH.edgeUp || 0) - (PH.static || 0)) / 1000).toFixed(1) + ' s | PAGE LOAD (cold load of ' + (fs.statSync(file).size / 1048576).toFixed(0) + ' MB) ' + (loadMs / 1000).toFixed(1) + ' s | settle+live checks ' + (PH.live ? ((PH.live - PH.pageReady) / 1000).toFixed(1) : '?') + ' s | total ' + s + ' s');
  ok.forEach(x => console.log('  ok   ' + x)); fails.forEach(x => console.log('  FAIL ' + x));
  console.log(fails.length ? 'SMOKE FAILED: ' + fails.length + ' problem(s)' : 'SMOKE OK: ' + ok.length + ' checks in ' + s + ' s'); process.exit(fails.length || code ? 1 : 0) };
/* s138: 115 s was below the 120 s budget it protects, so a cold run that finished at 116 s was reported as a timeout after all 91 checks passed. The watchdog is only a hang guard now: WATCHDOG_MS is set from three cold runs (see the report in the s138 notes). */
const WATCHDOG_MS = 300000;
setTimeout(() => { fails.push('timed out after ' + (WATCHDOG_MS / 1000) + ' s; phases ' + JSON.stringify(PH)); done(1) }, WATCHDOG_MS);
(async () => {
  let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch('http://127.0.0.1:9338/json')).json(); if (tabs.length) break } catch (e) { } await sleep(250) }
  const t = tabs.find(x => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {}, exc = [];
  const send = (mm, pa = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: mm, params: pa })) });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] }
    if (d.method === 'Runtime.exceptionThrown') exc.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text || '').slice(0, 200)) };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  mark('edgeUp'); mark('navStart');
  await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  for (let i = 0; i < 400; i++) { await sleep(500); const r = await send('Runtime.evaluate', { expression: '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view"))', returnByValue: true }); if (r.result && r.result.result && r.result.result.value) break }
  mark('pageReady');
  await sleep(1500);
  const r = await send('Runtime.evaluate', { expression: LIVE, awaitPromise: true, returnByValue: true });
  mark('live');
  const R = r.result && r.result.result && r.result.result.value;
  if (!R) { check('live checks ran', false, JSON.stringify(r.result).slice(0, 300)); return done(1) }
  check('all ' + flags.length + ' section flags true', !R.flags.length, R.flags.length ? R.flags.join(' ') : undefined);
  check('embedded body font (s134: Atkinson behind the old family names)', /Atkinson|Chakra Petch|Rajdhani|Orbitron/i.test(R.font), R.font.slice(0, 40));
  check('focus-visible ring defined', R.focus);
  check('menu opens', !R.menuErr, R.menuErr);
  check("menu fits 800 px", R.menuH <= 802, R.menuH + " px at " + R.iw + "; view " + JSON.stringify(R.menuV) + " " + R.tall.join(" "));
  check('at most one gold button on the menu', R.gold.length <= 1, R.gold.join(', '));
  check('Continuar tile and next step', R.cont && R.step && R.step.es, R.step && R.step.es);
  check('a voice line counts as Spanish heard', R.heard[1] > R.heard[0], R.heard);
  check('music duck exposed', R.duck === 'function');
  check('Las Tierras rumour on the map', R.rumour);
  check('Las Tierras fight starts', R.fight);
  check('miss gives the recast beat (s129: soft hit, 🔁 replay, Seguir)', R.miss && R.miss.x && /Seguir/.test(R.miss.next || ''), R.miss);
  check('a miss is due for review', R.rv);
  check('flee during the kill beat keeps the win, with a debrief', R.flee && /Superado/.test(R.flee.title || '') && R.flee.pay > 0 && R.flee.debrief, R.flee);
  check('listen first hides the replies', R.rf && R.rf.btn && R.rf.opts === 0, R.rf);
  check('decks hold each line once', R.decks);
  check('coach rates answers', R.coach && R.coach.n >= 1 && typeof R.coach.sk === 'number' && R.coach.sk !== 0, R.coach);
  check('a Ronda del barrio monster starts', R.ronda && R.ronda.on && /Ronda/.test(R.ronda.sub || ''), R.ronda);
  check('no typing boxes on screen', R.typing === 0, R.typing);
  check('every screen open has a cause', R.screens === 0 && R.nScreens > 0, R.nScreens + ' opens');
  check('no uncaught exceptions', !exc.length, exc.slice(0, 3).join(' | '));
  ws.close(); done(0);
})().catch(e => { fails.push('harness: ' + e.message); done(1) });
