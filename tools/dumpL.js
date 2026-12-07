// node tools/dumpL.js <name> [file]: extract a top-level `const <name>=` literal with a bracket matcher, print summary as JSON
const fs = require('fs');
const [name, file = 'cur/emp.html', mode = 'pos'] = process.argv.slice(2);
const s = fs.readFileSync(file, 'utf8');
function grab(nm) {
  const re = new RegExp('(?:const|let|var)\\s+' + nm + '\\s*=\\s*');
  const m = re.exec(s); if (!m) throw new Error('no ' + nm);
  let i = m.index + m[0].length, st = i, depth = 0, q = null;
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') { i++; continue } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === '[' || c === '{' || c === '(') depth++;
    else if (c === ']' || c === '}' || c === ')') { depth--; if (depth === 0) { i++; break; } }
  }
  return { start: st, end: i, src: s.slice(st, i) };
}
const g = grab(name);
if (mode === 'pos') { console.log(JSON.stringify({ start: g.start, end: g.end, len: g.src.length, head: g.src.slice(0, 600) })); }
else { const v = eval('(' + g.src + ')'); fs.writeFileSync('out/' + name + '.json', JSON.stringify(v, null, 1)); console.log('wrote out/' + name + '.json', Array.isArray(v) ? v.length : Object.keys(v).length); }
