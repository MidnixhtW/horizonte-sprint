// unit check of fx93's drill93 against fake items: dedupe by prompt, recent lines sit out when 5+ others remain
const s = require('fs').readFileSync('cur/emp.html', 'utf8');
const i = s.indexOf('function drill93('), j = s.indexOf('\nfunction startDrill(', i);
const src = s.slice(i, j);
const now = Date.now();
const st = { mem: {} };
const mk = (id, q, a, ago) => { if (ago != null) st.mem[id] = { t: now - ago }; return { id, q, a } };
const drill93 = new Function('st', src + '\nreturn drill93;')(st);
const its = [mk('a', 'Hi', 'Hola', 60e3), mk('b', 'Hi', 'Hola', 9e9), mk('c', 'Bye', 'Chao', 120e3),
  mk('d', 'Q1', 'A1', 9e9), mk('e', 'Q2', 'A2', 9e9), mk('f', 'Q3', 'A3', 9e9), mk('g', 'Q4', 'A4', 9e9), mk('h', 'Q5', 'A5', 9e9)];
const r1 = drill93('pd', its).map(x => x.id).join('');
const r2 = drill93('pd', its.slice(0, 5)).map(x => x.id).join('');
const r3 = drill93('lo', its).length;
console.log('5+ old: ' + r1 + (r1 === 'defgh' ? ' PASS' : ' FAIL'));
console.log('few old, deduped only: ' + r2 + (r2 === 'acde' ? ' PASS' : ' FAIL'));
console.log('misses review untouched: ' + r3 + (r3 === 8 ? ' PASS' : ' FAIL'));
const r4 = drill93('pd', [mk('x', "It's hot out.", 'Hace calor. Mucho calor.', 9e9), mk('y', 'A hot day:', 'Hace calor, mucho calor', 9e9), mk('z', 'Please', 'Por favor', 9e9)]).map(x => x.id).join('');
console.log('same answer, other prompt: ' + r4 + (r4 === 'xz' ? ' PASS' : ' FAIL'));
