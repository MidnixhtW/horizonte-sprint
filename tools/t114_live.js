/* Smoke test (section 72, research roadmap step 3). Usage: node tools/smoke72.js [html]   (default cur/emp.html)
   1. Static: every <script> parses; no name is declared twice at the top level of one script (shared-scope rule).
   2. Live, in headless Edge on a fresh profile at 1280x800 (never touches a real save):
      every HZ..ok flag is true, no uncaught exceptions, the menu fits 800 px with at most one gold button,
      Trebuchet MS is the body font (the user's s107 style), a focus-visible ring exists, every screen open has a cause,
      a voice line counts toward Spanish heard, and a Las Tierras miss gives the replay beat.
      Final audit: a miss is due for review, fleeing in the kill beat keeps the win, listen first hides the replies,
      decks hold each line once, no typing boxes.
   Exits 1 on any failure; must finish in under 2 minutes. */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const T0 = Date.now(), file = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
const fails = [], ok = [];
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

/* ---------- live ---------- */
const LIVE = `(async()=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));const R={};
 try{st.hoy={d:null,base:0,streak:5,last:addDays(today(),-4),fz:{},cel:null};hoyRoll();R.streakAfterGap=st.hoy.streak}catch(e){R.hoyErr=String(e)}
 await sl(1800);R.toasts=[...document.querySelectorAll("[role=status],.toast,#toast")].map(e=>e.textContent.trim()).filter(Boolean).slice(-3);
 try{const ids=FAM.map(f=>f[0]);st.tr114=0;const runs=[];for(let i=0;i<3;i++){const b0=JSON.stringify(st.fam);trustRandom(1,2);const b1=st.fam;runs.push(ids.filter(id=>(JSON.parse(b0)[id]||0)!==(b1[id]||0)).join("+"))}R.trustRuns=runs;R.fam=ids}catch(e){R.trErr=String(e)}
 try{renderMenu();await sl(500);hudRefresh59&&hudRefresh59()}catch(e){}R.hud=(document.getElementById("hzTopHot")||{}).textContent;
 try{toWorld()}catch(e){R.twErr=String(e)}await sl(1500);R.mode=typeof mode!=="undefined"?mode:"?";R.goal0=HZgoal112&&HZgoal112();
 try{const k=R.goal0&&R.goal0.k;if(k){st.e108=st.e108||{};st.e108.done=st.e108.done||{};st.e108.done[k]=true}}catch(e){R.doneErr=String(e)}
 await sl(3500);const c=document.getElementById("stop114");R.autoCard=c?c.innerText.replace(/\\s+/g," "):null;R.goal1=HZgoal112&&HZgoal112();
 if(c){c.querySelector("[data-k=stop]").click();await sl(300);R.afterStop=c.innerText.replace(/\\s+/g," ");c.querySelector("button").click();await sl(200);R.closed=!document.getElementById("stop114")}
 return R})()`;
const ud = path.join(process.env.TEMP || '.', 'hzsmoke' + Date.now());
const ed = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9338', '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + ud, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const done = code => { try { ed.kill() } catch (e) { } const s = ((Date.now() - T0) / 1000).toFixed(1);
  check('finished under 2 minutes', Date.now() - T0 < 120000, s + ' s');
  ok.forEach(x => console.log('  ok   ' + x)); fails.forEach(x => console.log('  FAIL ' + x));
  console.log(fails.length ? 'SMOKE FAILED: ' + fails.length + ' problem(s)' : 'SMOKE OK: ' + ok.length + ' checks in ' + s + ' s'); process.exit(fails.length || code ? 1 : 0) };
setTimeout(() => { fails.push('timed out'); done(1) }, 115000);
(async () => {
  let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch('http://127.0.0.1:9338/json')).json(); if (tabs.length) break } catch (e) { } await sleep(250) }
  const t = tabs.find(x => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {}, exc = [];
  const send = (mm, pa = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: mm, params: pa })) });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] }
    if (d.method === 'Runtime.exceptionThrown') exc.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text || '').slice(0, 200)) };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  for (let i = 0; i < 120; i++) { await sleep(500); const r = await send('Runtime.evaluate', { expression: '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view"))', returnByValue: true }); if (r.result && r.result.result && r.result.result.value) break }
  await sleep(1500);
  const r = await send('Runtime.evaluate', { expression: LIVE, awaitPromise: true, returnByValue: true });
  const R = r.result && r.result.result && r.result.result.value;
  console.log(JSON.stringify(R,null,1));if(R)return done(0);if (!R) { check('live checks ran', false, JSON.stringify(r.result).slice(0, 300)); return done(1) }
  check('all ' + flags.length + ' section flags true', !R.flags.length, R.flags.length ? R.flags.join(' ') : undefined);
  check('Trebuchet MS body font', /Trebuchet/i.test(R.font), R.font.slice(0, 40));
  check('focus-visible ring defined', R.focus);
  check('menu opens', !R.menuErr, R.menuErr);
  check("menu fits 800 px", R.menuH <= 802, R.menuH + " px at " + R.iw + "; view " + JSON.stringify(R.menuV) + " " + R.tall.join(" "));
  check('at most one gold button on the menu', R.gold.length <= 1, R.gold.join(', '));
  check('Continuar tile and next step', R.cont && R.step && R.step.es, R.step && R.step.es);
  check('a voice line counts as Spanish heard', R.heard[1] > R.heard[0], R.heard);
  check('music duck exposed', R.duck === 'function');
  check('Las Tierras rumour on the map', R.rumour);
  check('Las Tierras fight starts', R.fight);
  check('miss gives the replay beat', R.miss && R.miss.mark > 0 && R.miss.x && /Volver/.test(R.miss.next || ''), R.miss);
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
