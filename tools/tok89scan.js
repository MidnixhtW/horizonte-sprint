/* scan: token definitions (and how many times each is defined), hard-coded colors / radii / font sizes in <style> blocks */
const fs = require('fs');
const s = fs.readFileSync('cur/emp.html', 'utf8');
const css = [...s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/url\(data:[^)]*\)/g, 'url()');
const defs = {};
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const sel = m[1].trim().split('\n').pop().trim();
  for (const d of m[2].matchAll(/--([\w-]+)\s*:\s*([^;}]+)/g)) (defs[d[1]] = defs[d[1]] || []).push([sel.slice(0, 60), d[2].trim()]);
}
const once = {}, multi = {};
for (const k in defs) { const vals = [...new Set(defs[k].map(x => x[1].toLowerCase()))]; (vals.length === 1 ? once : multi)[k] = defs[k]; }
console.log('tokens', Object.keys(defs).length, 'single-valued', Object.keys(once).length);
console.log('MULTI:', Object.entries(multi).map(([k, v]) => k + '=' + v.map(x => x[0] + '→' + x[1]).join(' | ')).join('\n  '));
const pick = re => Object.entries(once).filter(([k, v]) => re.test(k)).map(([k, v]) => [k, v[0][1]]);
console.log('RADIUS tokens', JSON.stringify(pick(/^(r-|radius)/)));
console.log('FS tokens', JSON.stringify(pick(/^fs-/)));
const colorTok = Object.entries(once).filter(([k, v]) => /^#[0-9a-f]{3,8}$/i.test(v[0][1])).map(([k, v]) => [k, v[0][1].toLowerCase()]);
console.log('COLOR tokens', JSON.stringify(colorTok));
const body = css.replace(/--[\w-]+\s*:[^;}]+/g, '');
const cnt = (re) => { const c = {}; for (const m of body.matchAll(re)) { const v = m[1].trim().toLowerCase(); c[v] = (c[v] || 0) + 1 } return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const hex = cnt(/(#[0-9a-fA-F]{3,8})\b/g);
console.log('HEX total', hex.reduce((a, b) => a + b[1], 0), 'distinct', hex.length);
console.log('HEX top', JSON.stringify(hex.slice(0, 40)));
const tokByHex = {}; colorTok.forEach(([k, v]) => (tokByHex[v] = tokByHex[v] || []).push(k));
console.log('HEX exact token matches', JSON.stringify(hex.filter(h => tokByHex[h[0]]).map(h => [h[0], h[1], tokByHex[h[0]]])));
console.log('RADIUS values', JSON.stringify(cnt(/border-radius\s*:\s*([^;}]+)/g)));
console.log('FS values', JSON.stringify(cnt(/font-size\s*:\s*([^;}]+)/g)));
