/* zz179base_test: node tools/zz179base_test.js [page.html]
   unit: every anchor once, a second apply refused, a missing or doubled anchor throws.
   page (optional, e.g. a chain copy before or after zz180scrub): the step applies in memory, each new string is there once, the old ones are gone,
   and every inline script the step touched still parses. Nothing is written. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./zz179base.js');
const ok = [], fail = [];
const check = (n, p, info) => { (p ? ok : fail).push(n); console.log((p ? '  ok   ' : '  FAIL ') + n + (info !== undefined && !p ? ' (' + (typeof info === 'string' ? info : JSON.stringify(info)) + ')' : '')) };
const thrown = f => { try { f(); return '' } catch (e) { return e.message } };
const count = (s, a) => s.split(a).length - 1;

/* ---------- unit ---------- */
const fixture = '<html><head><meta charset="utf-8"></head><body><script>' + fx.EDITS.map(([a]) => 'x(`' + a + '`);').join('\n') + '</script></body></html>';
const p1 = fx.patch(fixture);
check('U1 every anchor is rewritten once', fx.EDITS.every(([a, b]) => count(p1, b) === 1 && count(p1, a) === 0));
check('U2 the marker is added once', count(p1, fx.MARK) === 1 && /<meta name="zz179base" content="applied">/.test(fx.MARK));
check('U3 a second apply is refused', /already applied/.test(thrown(() => fx.patch(p1))));
check('U4 a missing anchor throws', /found 0 times/.test(thrown(() => fx.patch(fixture.replace(fx.EDITS[0][0], 'x')))));
check('U5 a doubled anchor throws', /found 2 times/.test(thrown(() => fx.patch(fixture.replace('</script>', 'y(`' + fx.EDITS[1][0] + '`)</script>')))));
const XPE = fx.XP_EDITS || [], OLD = fx.EDITS.filter(e => !XPE.includes(e));
check('U6 nothing new uses chance, build ids or emoji leads', OLD.every(([, b]) => !/Math\.random|\b(peso67|dash70|cont72|HZafter)\b|[\u{1F300}-\u{1FAFF}\u2700-\u27BF]/u.test(b)) &&
  XPE.every(([a, b]) => !/Math\.random|\b(peso67|dash70|cont72|HZafter)\b/.test(b) && [...b.matchAll(/[\u{1F300}-\u{1FAFF}\u2700-\u27BF]/gu)].every(m => a.includes(m[0]))));
check('U10 every XP edit removes an «XP» the player could see, and no new string shows «XP»', XPE.length >= 40 && XPE.every(([a, b]) => /\bXP\b/.test(a.replace(/\/Bonus XP\|Carta\//, '')) && !/\bXP\b/.test(b.replace(/\/Bonus XP\|Carta\//, ''))), XPE.filter(([a, b]) => /\bXP\b/.test(b.replace(/\/Bonus XP\|Carta\//, ''))).map(e => e[1]));
check('U11 no XP edit adds an «!» to an English half', XPE.every(([, b]) => !/· [^"]*!/.test(b)));
check('U12 the «70%» note and both of its rewrites use the same new text', XPE.filter(([a]) => /70% earns the XP/.test(a)).length === 3 && XPE.filter(([, b]) => b.includes('Con el 70 % te llevas el premio · 70% earns the reward. ')).length === 3);
check('U7 the Spanish half comes first in every chooser label', fx.EDITS.filter(([a]) => /pi51|pv51go/.test(a)).every(([, b]) => /(Nada todavía|Un poquito|Bastante|Listo, a practicar)( · |<span class="hz-gl" data-l96="1" data-src=")/.test(b)));
check('U8 the preview back button reads Spanish first with an English sub-line', fx.EDITS.some(([a, b]) => /pv51go/.test(a) && /data-back>Volver al barrio<span class="hz-gl" data-l96="1" data-src="Volver al barrio">Back to the barrio<\/span><\/button>$/.test(b) && /pv51go">Listo, a practicar<span class="hz-gl" data-l96="1" data-src="Listo, a practicar">Ready, let's practice<\/span>/.test(b)));
check('U9 the controller toast reads «Control conectado» first, never «mando» or «Gamepad Active»', fx.EDITS.some(([a, b]) => /Gamepad Active/.test(a) && /^toast\('Control conectado: ' \+ padName\(e\.gamepad\) \+ ' · Controller connected'\);$/.test(b)) && fx.EDITS.every(([, b]) => !/mando|Gamepad Active/i.test(b)));

/* ---------- page ---------- */
const page = process.argv[2];
if (page) {
  const s = fs.readFileSync(path.resolve(page), 'utf8');
  if (s.includes(fx.MARK)) check('P0 page not patched yet', false, 'the page already carries zz179base');
  else {
    const anchors = fx.EDITS.map(([a]) => count(s, a));
    check('P1 each anchor occurs exactly once in the page', anchors.every(n => n === 1), anchors);
    let o = null; const e = thrown(() => { o = fx.patch(s) });
    check('P2 the step applies to the page', !e && !!o, e);
    if (o) {
      check('P3 each new string is there once and each old one is gone', fx.EDITS.every(([a, b]) => count(o, b) === 1 && count(o, a) === 0));
      check('P4 no console tag with a build id is left from the base', !/console\.warn\("(peso67|dash70|cont72|HZafter )/.test(o));
      /* every inline script holding a rewritten line still parses */
      const bad = [], seen = new Set();
      for (const [, b] of fx.EDITS) {
        const i = o.indexOf(b), a = o.lastIndexOf('<script', i), z = o.indexOf('</script>', i);
        if (o.indexOf('</script>', a) < i) continue; /* plain markup (the HUD bar), not inside a script */
        if (seen.has(a)) continue; seen.add(a);
        const head = o.slice(a, o.indexOf('>', a) + 1), body = o.slice(o.indexOf('>', a) + 1, z);
        if (/type=["']?(module|text\/x-)/.test(head)) continue;
        try { new vm.Script(body, { filename: 'script@' + a }) } catch (x) { bad.push(head + ' ' + x.message) }
      }
      check('P5 every touched inline script still parses (' + seen.size + ' scripts)', !bad.length, bad);
      check('P6 the marker sits in the head', o.indexOf(fx.MARK) < o.indexOf('</head>') && count(o, fx.MARK) === 1);
    }
  }
}
console.log(fail.length ? 'ZZ179BASE FAILED: ' + fail.length + ' of ' + (ok.length + fail.length) : 'ZZ179BASE OK: ' + ok.length + ' checks');
process.exit(fail.length ? 1 : 0);
