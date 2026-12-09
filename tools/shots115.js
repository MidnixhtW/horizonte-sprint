/* shots115: screenshots of key screens at 1280x800 on a fresh profile (never touches a real save). node tools/shots115.js [html] [outdir] */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const file = path.resolve(process.argv[2] || 'cur/emp.html'), out = path.resolve(process.argv[3] || 'out/shots115');
fs.mkdirSync(out, { recursive: true });
const ud = path.join(process.env.TEMP || '.', 'hzshots' + Date.now());
const ed = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=9339', '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + ud, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.log('timed out'); try { ed.kill() } catch (e) { } process.exit(1) }, 150000);
(async () => {
  let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch('http://127.0.0.1:9339/json')).json(); if (tabs.length) break } catch (e) { } await sleep(250) }
  const t = tabs.find(x => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })) });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] } };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  for (let i = 0; i < 120; i++) { await sleep(500); const r = await send('Runtime.evaluate', { expression: '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view"))', returnByValue: true }); if (r.result && r.result.result && r.result.result.value) break }
  await sleep(2000);
  const ev = async (x, w) => { const r = await send('Runtime.evaluate', { expression: '(async()=>{try{' + x + '}catch(e){return "ERR "+e}})()', awaitPromise: true, returnByValue: true }); await sleep(w || 900); return r.result && r.result.result && r.result.result.value };
  const shot = async n => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(r.result.data, 'base64')); console.log('shot', n) };
  await shot('01_boot');
  console.log(await ev('renderMenu();return "menu"')); await shot('02_menu');
  console.log(await ev('toWorld();return "world"', 1800)); await shot('03_world');
  console.log(await ev('const g=HZgoal112();return HZenc108?(HZenc108(g.k),"enc "+g.k):"no HZenc108"', 1500)); await shot('04_encounter');
  console.log(await ev('const b=document.querySelector(".e108 button.opt, .e108 button");if(b)b.click();return b?"picked":"no btn"', 1500)); await shot('05_encounter_after');
  console.log(await ev('toWorld();HZstop114("El kiosco de la playa");return "stop"', 900)); await shot('06_stopcard');
  console.log(await ev('document.getElementById("stop114")&&document.getElementById("stop114").remove();quickReview();return "battle"', 1800)); await shot('07_battle');
  console.log(await ev('const Z=TZdebug.Z;Z.intro=true;Z.calm=true;tzOpen();return "tierras"', 1200)); await shot('08_tierras_map');
  console.log(await ev('document.querySelector(\'[data-rg="getse"]\').dispatchEvent(new MouseEvent("click",{bubbles:true}));await new Promise(r=>setTimeout(r,500));document.querySelector(\'[data-n="0"]\').click();await new Promise(r=>setTimeout(r,500));document.getElementById("tzOn").click();await new Promise(r=>setTimeout(r,500));document.querySelector(\'[data-n="1"]\').click();return "fight"', 1800)); await shot('09_tierras_fight');
  try { ed.kill() } catch (e) { } process.exit(0)
})();
