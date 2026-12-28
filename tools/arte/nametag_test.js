/* Barrio name tags on a finished page: the Spanish name and its small English sit in one box, neither covers the other,
   and "Escuchar" plays the same clip as the first time.
   node tools/arte/nametag_test.js <finished page> [port] */
const path = require('path'), fs = require('fs'), { launch, sleep } = require('../cdp150.js');
(async () => {
  const C = await launch(+process.argv[3] || 9457); let ok = 0, bad = 0;
  const chk = (n, v, x) => { v ? ok++ : bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : '  ' + JSON.stringify(x))) };
  const J = async e => { const r = await C.ev('JSON.stringify(' + e + ')'); try { return JSON.parse(r) } catch (_) { throw new Error(String(r)) } };
  try {
    await C.load(process.argv[2], {}); await sleep(6000);
    await C.ev(`window.__pl=[];const P0=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){let h=0;const s=this.currentSrc||this.src;for(let i=0;i<s.length;i+=97)h=(h*31+s.charCodeAt(i))|0;__pl.push(h+":"+s.length);return P0.call(this)};1`);
    const who = await J(`(()=>{HZVida.debug.S().enabled=false;HZBarrioRebuild.state();const o={};HZBarrioRebuild.debug.chapters.forEach((c,i)=>c.steps.forEach((s,k)=>{o[s.npc]=o[s.npc]||[i,k]}));return o})()`);
    let glossed = 0, heard = 0; const seen = new Set();
    for (const ts of ['', 'ts1', 'ts2']) for (const id of Object.keys(who)) {
      const [ch, k] = who[id];
      const e=await C.ev(`(()=>{document.body.classList.remove('ts1','ts2');${ts ? `document.body.classList.add('${ts}');` : ''}toWorld();const z=st.barrioRebuild;z.enabled=true;z.ch=${ch};z.step=${k};z.pending=false;__pl.length=0;talkTo(NPCS.find(n=>n.id==='${id}'));return 1})()`);if(e!==1)throw new Error(String(e));
      await sleep(1500);
      const r = await J(`(()=>{const t=document.querySelector('#hzr .hzr-scene-art span');if(!t)return null;const g=t.querySelector('.hz-gl'),R=document.createRange(),tn=[...t.childNodes].find(n=>n.nodeType===3);R.selectNodeContents(tn);
        const a=R.getBoundingClientRect(),b=g&&g.getBoundingClientRect(),q=t.getBoundingClientRect(),p=t.parentElement.getBoundingClientRect();
        return {es:tn.textContent,en:g&&g.textContent,over:g?a.bottom-b.top:0,left:g?Math.abs(a.left-b.left):0,inBox:q.bottom<=p.bottom+1&&(!g||b.bottom<=q.bottom+1),size:g?parseFloat(getComputedStyle(g).fontSize):13}})()`);
      if (r) seen.add(r.es); if (r && r.en) glossed++;
      chk((ts || 'default') + ' ' + id + ': ' + (r && r.es) + ' / ' + (r && r.en), r && r.over <= 1 && r.left < 2 && r.inBox && r.size >= 12, r);
      if (ts) continue;
      const first = await J('__pl');
      await C.ev(`__pl.length=0;document.querySelector('#hzr [data-hzr="listen"]')?.click();1`); await sleep(500);
      const again = await J('__pl');
      if (first.length) { heard++; chk('  Escuchar repeats the same clip, ' + id, again.length && again[again.length - 1] === first[first.length - 1], { first, again }) }
      if (/Rosa/.test(r && r.es)) { const s = await C.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(process.cwd(), 'out/arte186_shots/nametag.png'), Buffer.from(s.result.data, 'base64')) }
    }
    chk('every person was shown',seen.size===Object.keys(who).length,[...seen]);
    chk('names with English seen: ' + glossed + ', first lines heard: ' + heard, glossed >= 6 && heard >= 3, { glossed, heard });
    chk('no page errors', !C.exc.length, C.exc);
  } finally { C.close() }
  console.log('nametag_test: ' + ok + ' ok, ' + bad + ' fail'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
