/* cdp150: tiny headless-Edge driver shared by tools/savecompat_test.js and tools/fx150safe_test.js (fresh profile each launch; never the real save).
   launch(port) -> C with C.load(file, seedObj, opts), C.ev(js), C.press(btn) (fake Xbox pad), C.exc / C.cons (exceptions, console errors since the last load), C.close() */
const { spawn } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* HZ_BROWSER overrides the browser (Claude cloud: a Chromium path); Windows defaults to Edge, Linux to chromium */
const EDGE = process.env.HZ_BROWSER || (process.platform === 'win32' ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : (['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(p => { try { return require('fs').existsSync(p) } catch (e) { return false } }) || 'chromium'));
const PAD = `window.__pb=Array.from({length:17},()=>({pressed:false,value:0}));window.__gp={id:'Xbox 360 Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:window.__pb,timestamp:0};navigator.getGamepads=()=>[window.__gp];window.__press=async(i,ms=90)=>{__pb[i].pressed=true;__pb[i].value=1;await new Promise(r=>setTimeout(r,ms));__pb[i].pressed=false;__pb[i].value=0;await new Promise(r=>setTimeout(r,90))};`;
async function launch(port) {
  /* refuse a port that a stale browser still holds, so a test never attaches to someone else's page */
  try { await fetch('http://127.0.0.1:' + port + '/json/version'); throw new Error('cdp150: port ' + port + ' is already in use by another browser; close it first') } catch (e) { if (/already in use/.test(e.message)) throw e }
  const ud = path.join(process.env.TEMP || os.tmpdir(), 'hz150' + Date.now() + '_' + port);
  const ed = spawn(EDGE, ['--headless=new', '--remote-debugging-port=' + port, '--autoplay-policy=no-user-gesture-required', '--disable-extensions', '--disable-component-extensions-with-background-pages', '--no-first-run', '--user-data-dir=' + ud, '--window-size=1280,800', 'about:blank'], { stdio: 'ignore' });
  let tabs; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (tabs.length) break } catch (e) { } await sleep(250) }
  const t = tabs.find(x => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  const C = { ed, exc: [], cons: [], sleep, loadMs: 0 };
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })) });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id] }
    if (d.method === 'Runtime.exceptionThrown') C.exc.push(((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text || '').slice(0, 200));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') C.cons.push(d.params.args.map(a => a.value || a.description || '').join(' ').slice(0, 200)) };
  await new Promise(r => ws.onopen = r); await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  C.send = send;
  C.ev = async (e, ms) => { const r = await Promise.race([send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }), sleep(ms || 90000).then(() => { throw new Error('page did not answer for ' + ((ms || 90000) / 1000) + ' s: ' + String(e).slice(0, 60)) })]);
    if (r.result && r.result.exceptionDetails) return 'ERR ' + JSON.stringify(r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description || r.result.exceptionDetails.text);
    return r.result && r.result.result ? r.result.result.value : null };
  C.press = i => C.ev('__press(' + i + ')');
  let prev = null;
  /* seed: {localStorageKey: string|null}; written once per load token, before the page's own scripts (opts.keep leaves the existing storage). ready: JS expression. Returns ms until ready. */
  C.load = async (file, seed, opts = {}) => {
    if (prev) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: prev });
    const tok = 't' + Date.now() + Math.random();
    const src = PAD + `try{if(sessionStorage.__tok!==${JSON.stringify(tok)}){sessionStorage.__tok=${JSON.stringify(tok)};${opts.keep ? '' : 'localStorage.clear();'}const S=${JSON.stringify(seed || {})};for(const k in S)if(S[k]!==null)localStorage.setItem(k,S[k])}}catch(e){}`;
    prev = (await send('Page.addScriptToEvaluateOnNewDocument', { source: src })).result.identifier;
    C.exc.length = 0; C.cons.length = 0; const t0 = Date.now();
    await send('Page.bringToFront'); await send('Emulation.setFocusEmulationEnabled', { enabled: true });
    await send('Page.navigate', { url: 'file:///' + path.resolve(file).replace(/\\/g, '/') });
    const ready = opts.ready || '!!(window.HZ81ok&&window.TZdebug&&document.getElementById("view")&&typeof toWorld==="function")';
    let ok = false; for (let i = 0; i < 400 && !ok; i++) { await sleep(500); try { const r = await send('Runtime.evaluate', { expression: ready, returnByValue: true }); ok = !!(r.result && r.result.result && r.result.result.value) } catch (e) { } }
    C.loadMs = Date.now() - t0; if (!ok) throw new Error('page not ready after ' + C.loadMs + ' ms'); return C.loadMs };
  /* close the whole browser: Browser.close over CDP, then kill the process tree (ed.kill() alone left Edge children holding the port) */
  C.close = () => { try { ws.send(JSON.stringify({ id: ++id, method: 'Browser.close' })) } catch (e) { } try { ws.close() } catch (e) { } try { require('child_process').execSync('taskkill /PID ' + ed.pid + ' /T /F', { stdio: 'ignore' }) } catch (e) { } try { ed.kill() } catch (e) { } /* remove the throwaway profile so test runs do not fill the disk */ const rm = n => setTimeout(() => { try { fs.rmSync(ud, { recursive: true, force: true }) } catch (e) { if (n) rm(n - 1) } }, 800); rm(5) };
  return C;
}
module.exports = { launch, sleep };
