/* fx183w_test: static checks on a built page, then a headless run (tools/cdp150.js, port 9398).
   Usage: node tools/fx183w_test.js <page.html> [port] */
const fs = require('fs'), path = require('path');
const X = require('./fx183w.js');
const file = process.argv[2];
if (!file) { console.log('usage: node tools/fx183w_test.js <page.html> [port]'); process.exit(2) }
const PORT = +(process.argv[3] || 9398);
const ok = [], fail = [];
const check = (n, c, d) => { (c ? ok : fail).push(n); console.log((c ? 'ok   ' : 'FAIL ') + n + (c || d === undefined ? '' : '  ' + JSON.stringify(d).slice(0, 400))) };
const cnt = (s, a) => s.split(a).length - 1;
const Q = JSON.stringify;
const R = X.lines(), L = R.lines;

/* ---- patch contract on a small page ---- */
{
  const src = fs.readFileSync(path.join(__dirname, 'fx183w.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  check('P1 no Math.random in the step', !/Math\.random/.test(src));
  const fake = () => 'QUJD'.repeat(400);
  const lines = [
    { id: 'T1', text: 'Uno.', file: 'W183_9_01.mp3', voice: 'ZBwnRDv8bTJaHNXcXHiA', speaker: 'Emily', where: 'x' },
    { id: 'T2', text: 'Dos.', file: 'W183_9_02.mp3', voice: 'Mj3DqkaO7pGoLz6e6049', speaker: 'player', where: 'Islas «A» (a) line 2' },
    { id: 'T3', text: 'Tres.', file: 'W183_9_03.mp3', voice: 'heUagVbSyc7SphaYWFT3', speaker: 'n', where: 'Cuento ci2, sentence 5 (x)' },
    { id: 'T4', text: 'Cuatro.', file: 'W183_9_04.mp3', voice: 'Mj3DqkaO7pGoLz6e6049', speaker: 'player', where: 'Tu vida · your reply to Baye (video call)' }];
  const anchors = X.PLAY.map(([a]) => a instanceof RegExp ? '{toast("No lines here yet.");return}\n  F=base;snd("enc");go(renderFight);nextQ()}' : a).join('\n');
  const page = '<html><head></head><body>' + X.TAG('O1.mp3') + 'QUJD</script>\n' + X.TAG('F001.mp3') + 'QUJD</script>\n<script>' +
    X.LOAD_A + '"O1.mp3","F001.mp3"' + X.LOAD_B + 'VMAP={"Otro.":["O1.mp3",0,1]' + X.VM_A + '\nconst MINE=new Set(["Hola."]);\n' +
    'const VL47=([["Uno.","","Y4HwpMNrBWN5dFKi5Lw8"],["Otro.","","Y4HwpMNrBWN5dFKi5Lw8"]]).filter(x=>VMAP[x[0]]);\n' +
    'window.TZ72={"BARK": {}, "FV": {"O1.mp3": "K"}};\n' + X.ISL_A + '[{"lines":[{"p":true,"es":"Dos.","en":"Two."}]}];\nW_172z.HZci2skip172z={ci2:CI2_172z.skip};\n' +
    X.FIX.map(([a]) => Q(a)).join(',') + '\n' + anchors + '\nshow("Uno.","Tres.","Cuatro.")</script></body></html>';
  const lg = {}, out = X.patch(page, { lines, skipped: [], b64: fake, log: lg });
  check('P2 small page: tags, voice map, loader, FV letters, VL47 voice and speaker, Islas clip, MINE, ci2 fill, screen hooks, text fixes',
    out.includes(X.MARK) && cnt(out, X.TAG('W183_9_01.mp3')) === 1 && out.includes('"Uno.":["W183_9_01.mp3",0,null]') && out.includes('"Cuatro.":["W183_9_04.mp3",0,null]') &&
    out.includes(X.LOAD_A + '"O1.mp3","F001.mp3","W183_9_01.mp3","W183_9_02.mp3","W183_9_03.mp3","W183_9_04.mp3"' + X.LOAD_B) &&
    out.includes('"FV": {"O1.mp3": "K", "W183_9_01.mp3": "E", "W183_9_03.mp3": "J"}}') && out.includes('["Uno.","emily","ZBwnRDv8bTJaHNXcXHiA"]') &&
    out.includes('{"p":true,"es":"Dos.","clip":true,"en":"Two."}') && out.includes('const MINE=new Set(["Cuatro.","Hola."') &&
    out.includes('"18.6":"W183_9_03.mp3"') && lg.play === X.PLAY.length && X.FIX.every(([a, b]) => !out.includes(Q(a)) && out.includes(Q(b))), lg);
  let twice = false; try { X.patch(out, { lines, skipped: [], b64: fake }) } catch (e) { twice = /already/.test(e.message) } check('P3 refuses to apply twice', twice);
  let miss = false; try { X.patch(page.replace('C.msg="";H._t.act', 'C.msg="";H._t.act2'), { lines, skipped: [], b64: fake }) } catch (e) { miss = /anchor matched 0x/.test(e.message) }
  check('P4 throws on a missing anchor', miss);
  let dup = false; try { X.patch(page.replace('"Otro.":["O1.mp3",0,1]', '"Otro.":["O1.mp3",0,1],"Uno.":["O1.mp3",1,2]'), { lines, skipped: [], b64: fake }) } catch (e) { dup = /already has/.test(e.message) }
  check('P5 refuses a text that already has a clip', dup);
  check('P6 the manifests give 530 used lines and 5 not used (4 ñapa ids, the shared player key)', L.length === 530 && R.skipped.length === 5 &&
    Q(R.skipped.map(e => e.id).sort()) === Q(['VB398', 'VB399', 'VB400', 'VB401', 'VB640']), [L.length, R.skipped.map(e => e.id)]);
}

/* ---- static checks on the built page ---- */
const s = fs.readFileSync(file, 'utf8');
/* fx184w (the next step) gives Tía Tachi's Islas line her own clip */
const V184 = s.includes('<meta name="fx184w" content="applied">');
{
  check('S1 marker present', cnt(s, X.MARK) === 1);
  const bad = [];
  for (const e of L) {
    const a = X.TAG(e.file), i = s.indexOf(a);
    const b = i < 0 ? '' : s.slice(i + a.length, s.indexOf('</script>', i));
    if (cnt(s, a) !== 1 || !Buffer.from(b, 'base64').equals(fs.readFileSync(path.join(X.DIR, e.file)))) bad.push(e.file);
  }
  check('S2 one audio tag per used clip, bytes equal the audio/v183 file', !bad.length, bad);
  const li = s.indexOf(X.LOAD_A), keys = JSON.parse('[' + s.slice(li + X.LOAD_A.length, s.indexOf(X.LOAD_B, li)) + ']');
  check('S3 the loader lists each used clip once', L.every(e => keys.filter(k => k === e.file).length === 1));
  const vm = L.filter(e => cnt(s, Q(e.text) + ':[' + Q(e.file) + ',0,null]') !== 1 || cnt(s, Q(e.text) + ':["W183_') !== 1).map(e => e.id);
  check('S4 each text has exactly one voice-map entry, pointing at its clip (0, whole file)', !vm.length, vm);
  const mutes = [];
  for (const m of s.matchAll(/const (MUTE\w*)=\[([\s\S]*?)\];/g)) { try { mutes.push(...JSON.parse('[' + m[2] + ']')) } catch (_) { } }
  for (const m of s.matchAll(/\(function\(\)\{try\{const V=window\.HZvm88;if\(V\)(\[[^\]]*\])\.forEach/g)) { try { mutes.push(...JSON.parse(m[1])) } catch (_) { } }
  const muted = L.filter(e => mutes.includes(e.text)).map(e => e.id);
  check('S5 no recorded text is on a mute list (' + mutes.length + ' muted texts read)', mutes.length >= 25 && !muted.length, muted);
  check('S6 Don Chepe c_tachi shows the advisor words, the old words are gone', X.FIX.every(([a, b]) => cnt(s, Q(a)) === 0 && cnt(s, Q(b)) >= 1) &&
    cnt(s, '¿Sigue pescando en el espigón?') === 0);
  const seenN = t => { const esc = Q(t).slice(1, -1); return esc === t ? cnt(s, t) : cnt(s, t) + cnt(s, esc) };
  const shown = L.filter(e => seenN(e.text) < 2).map(e => e.id);
  check('S7 every recorded text is on a screen besides its voice-map key', !shown.length, shown);
  const fa = s.indexOf(X.FV_A), FV = JSON.parse('{' + s.slice(fa + X.FV_A.length, s.indexOf(X.FV_B, fa)) + '}');
  const fvBad = L.filter(e => (X.VOICES[e.voice].fv || undefined) !== FV[e.file]).map(e => e.file);
  check('S8 TZ72.FV: each clip under its voice letter (none for the player and Seño Yolanda)', !fvBad.length, fvBad);
  const i0 = s.indexOf(X.VL_A), rows = JSON.parse(s.slice(i0 + X.VL_A.length - 1, s.indexOf(X.VL_B, i0) + 1));
  const vlBad = []; for (const e of L) for (const r of rows) if (r[0] === e.text && r[2] !== e.voice) vlBad.push(r);
  check('S9 VL47 rows with a recorded text carry its voice', !vlBad.length, vlBad);
  const hooks = X.PLAY.filter(([a, b]) => cnt(s, b.slice(-70)) !== 1).map(([a]) => String(a).slice(0, 50));
  check('S10 every screen hook is in the page', !hooks.length, hooks);
  const isl = L.filter(e => /^Islas /.test(e.where)), ii = s.indexOf(X.ISL_A), D = s.slice(ii, s.indexOf(';\n', ii));
  check('S11 Islas: 31 recorded lines carry clip:true; Tía Tachi\'s «Muy bien, gracias a Dios. ¿Y usted?» ' + (V184 ? 'has her own clip (fx184w)' : 'does not'), isl.length === 31 &&
    isl.every(e => cnt(D, '"es":' + Q(e.text) + ',"clip":true,') === 1) && D.includes('"es":"Muy bien, gracias a Dios. ¿Y usted?","clip":true') === V184 && (!V184 || D.includes('"es":"Muy bien, gracias a Dios. ¿Y usted?","clip":true,"vk":"Muy bien, gracias a Dios. ¿Y usted? · Tía Tachi"')));
  const mi = s.indexOf('const MINE=new Set(['), MINE = JSON.parse(s.slice(mi + 'const MINE=new Set('.length, s.indexOf(']);', mi) + 1));
  check('S12 the two Tu vida replies to Baye are player lines (MINE)', ['Sí, ayer. ¡Con este calor!', '¡Claro que me provoca! Ya le dije a Tari que me apunto.'].every(t => MINE.includes(t)));
  check('S13 the ci2 fill maps sentence 1 and sentence 5', /HZcifill183w/.test(s) && /"ci2":\{"0":"W183_0_\d+\.mp3","18\.6":"W183_0_\d+\.mp3"\}/.test(s));
  const skipBad = R.skipped.filter(e => cnt(s, X.TAG(e.file)) || cnt(s, Q(e.file))).map(e => e.file);
  check('S14 v183 clips not used stay out of the page', !skipBad.length, skipBad);
  check('S15 the shared key still plays the player clip', s.includes('"Muy bien, gracias a Dios. ¿Y usted?":["V_me4_h.mp3",22.64,25.12]'));
  check('S16 every new tag fits the AppImage splitter pattern', L.every(e => new RegExp(X.TAG(e.file).replace(/[.]/g, '\\.') + '[A-Za-z0-9+/=]+</script>').test(s.slice(s.indexOf(X.TAG(e.file)), s.indexOf(X.TAG(e.file)) + 400000))));
}

/* ---- headless ---- */
(async () => {
  const { launch } = require('./cdp150.js');
  const C = await launch(PORT);
  try {
    await C.load(file, {});
    const J = async (e, ms) => { const r = await C.ev(e, ms); try { return JSON.parse(r) } catch (_) { return r } };
    await C.ev(`(()=>{window.__pl183=[];const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){try{__pl183.push(this.src)}catch(_){}return o.apply(this,arguments)};try{st.prog.voice=true}catch(_){}return 1})()`);
    const size = {}; for (const e of L) { const n = fs.statSync(path.join(X.DIR, e.file)).size; (size[n] = size[n] || []).push(e.file) }
    const played = async ms => J(`(async()=>{await new Promise(z=>setTimeout(z,${ms}));const out=[];for(const u of [...new Set(__pl183)]){try{out.push((await (await fetch(u)).blob()).size)}catch(_){}}__pl183.length=0;return JSON.stringify(out)})()`, 30000);
    const files = n => (n || []).flatMap(k => size[k] || []);
    const byVoice = {}; for (const e of L) if (!byVoice[e.voice]) byVoice[e.voice] = e;
    const S = Object.values(byVoice);
    const v = await J(`JSON.stringify((()=>{const V=window.HZvm88||{};return ${Q(S.map(e => e.text))}.map(t=>V[t]||null)})())`);
    check('H1 HZvm88 resolves one line of each of the ' + S.length + ' voices to its clip (0, whole file)', S.length === 11 && Array.isArray(v) && S.every((e, i) => Q(v[i]) === Q([e.file, 0, null])), v);
    const res = [];
    for (const e of S) {
      const n = fs.statSync(path.join(X.DIR, e.file)).size;
      const r = await J(`(async()=>{__pl183.length=0;const a=HZplayLine(${Q(e.text)});await new Promise(z=>setTimeout(z,900));
        let src="",seen=[];for(const u of [...new Set(__pl183)]){try{const k=(await (await fetch(u)).blob()).size;seen.push(k);if(k===${n})src=u}catch(_){}}
        let dec=0;try{const ab=await (await fetch(src)).arrayBuffer();const ac=new OfflineAudioContext(1,44100,44100);dec=(await ac.decodeAudioData(ab)).duration}catch(_){dec=-1}
        const d72=window.HZvdur72?HZvdur72(${Q(e.text)}):-1;__pl183.length=0;return JSON.stringify({a,ok:!!src,dec,d72})})()`, 60000);
      res.push(Object.assign({ f: e.file }, r || {}));
    }
    check('H2 HZplayLine plays the clip bytes for each voice sample', res.every(r => r.a === true && r.ok), res);
    check('H3 each played clip decodes (0.5-20 s) and HZvdur72 reports its length', res.every(r => r.dec > 0.5 && r.dec < 20 && r.d72 > 0.3 && Math.abs(r.d72 - r.dec) < 1.5), res.map(r => [r.f, r.dec, r.d72]));
    const f = t => L.find(e => e.text === t).file;
    const g = await J(`(async()=>{try{const T=HZf129_test;st.cash=99999;const P=T.S().p;P.emily.gift=null;P.rina.dish=null;__pl183.length=0;
      const k=T.GIFTS.find(x=>T.TASTE.emily.like.indexOf(x.k)>=0).k;T.giveGift("emily",k);return "ok"}catch(e){return "ERR "+e.message}})()`);
    const g1 = files(await played(1500));
    check('H4 Confianza: a gift Emily likes plays her reaction', g === 'ok' && g1.includes(f('¡Ay, qué lindo! Gracias, mi amor.')), { g, g1 });
    await J(`(()=>{try{HZf129_test.eatTogether("rina");return "ok"}catch(e){return "ERR "+e.message}})()`);
    const g2 = files(await played(1500));
    check('H5 Confianza: eating with señorita Rina plays her line', g2.includes(f('Ay, mijo, ven acá. Un abrazo.')), g2);
    await J(`(()=>{try{HZpesca129_test.openV();return "ok"}catch(e){return "ERR "+e.message}})()`);
    const g3 = files(await played(1500));
    check('H6 La vitrina de Tía Tachi plays her line when it opens', g3.includes(f('¡Ajá, mijo! Tráeme lo que saques del mar, que esta vitrina está muy solita.')), g3);
    await J(`(()=>{try{HZpets132_test.s132ptOpenTaller();return "ok"}catch(e){return "ERR "+e.message}})()`);
    const lu = L.filter(e => e.speaker === 'Maestro Lucho').map(e => e.file), g4 = files(await played(4000));
    check('H7 El taller plays Maestro Lucho\'s greeting', g4.some(x => lu.includes(x)), g4);
    await J(`(()=>{try{HZshop132_test.s132shAct("stall","nelly");return "ok"}catch(e){return "ERR "+e.message}})()`);
    const ne = L.filter(e => e.speaker === 'Seño Nelly').map(e => e.file), g5 = files(await played(1800));
    check('H8 La Tienda plays Seño Nelly\'s greeting at her stall', g5.some(x => ne.includes(x)), g5);
    const isl = await J(`JSON.stringify((()=>{const I0=window.ISL175A||{},I=Array.isArray(I0)?I0:(I0.islands||[]);let n=0;I.forEach(x=>(x.lines||[]).forEach(l=>{if(l.clip===true&&window.HZvoiced(l.es))n++}));return n})())`);
    check('H9 live Islas data: ' + (V184 ? 32 : 31) + ' lines with a clip', isl === (V184 ? 32 : 31), isl);
    const ci = await J(`typeof window.HZcifill183w`);
    check('H10 the ci2 fill is installed', ci === 'function', ci);
    check('H11 no page exceptions', !C.exc.length, C.exc.slice(0, 3));
  } finally { C.close() }
  console.log(`\nfx183w_test: ${ok.length} ok, ${fail.length} failed`); process.exit(fail.length ? 1 : 0);
})().catch(e => { console.log('FAIL headless: ' + e.message); process.exit(1) });
