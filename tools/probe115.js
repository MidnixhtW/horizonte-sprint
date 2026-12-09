/* probe115: run a list of page steps on a fresh profile at 1280x800, print results, optional screenshots.
   node tools/probe115.js steps.js [html] [shotdir]; steps.js exports [{name, js, wait, shot}] (js is an async function body returning a value) */
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const steps = require(path.resolve(process.argv[2])), file = path.resolve(process.argv[3] || 'cur/emp.html'), out = path.resolve(process.argv[4] || 'out/probe115');
fs.mkdirSync(out, { recursive: true });
const port = 9340 + Math.floor(Math.random() * 50);
const ud = path.join(process.env.TEMP || '.', 'hzprobe' + Date.now());
const ed = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--remote-debugging-port=' + port, '--autoplay-policy=no-user-gesture-required', '--user-data-dir=' + ud, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.log('timed out'); try { ed.kill() } catch (e) { } process.exit(1) }, 170000);
(async () => {
  let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (tabs.length) break } catch (e) { } await sleep(250) }
  const t = tabs.find(x => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {}, exc = [];
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })) });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] }
    if (d.method === 'Runtime.exceptionThrown') exc.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text || '').slice(0, 200)) };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
  for (let i = 0; i < 120; i++) { await sleep(500); const r = await send('Runtime.evaluate', { expression: '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view"))', returnByValue: true }); if (r.result && r.result.result && r.result.result.value) break }
  await sleep(2000);
  for (const s of steps) {
    const r = await send('Runtime.evaluate', { expression: '(async()=>{try{' + s.js + '}catch(e){return "ERR "+(e&&e.stack||e)}})()', awaitPromise: true, returnByValue: true });
    await sleep(s.wait || 700);
    const v = r.result && r.result.result ? r.result.result.value : r;
    console.log('## ' + s.name + '\n' + (typeof v === 'string' ? v : JSON.stringify(v, null, 1)));
    if (s.shot) { const p = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, s.name + '.png'), Buffer.from(p.result.data, 'base64')) }
  }
  console.log('## exceptions\n' + JSON.stringify(exc));
  try { ed.kill() } catch (e) { } process.exit(0)
})();
