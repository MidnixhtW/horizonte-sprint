/* Install section 47 (Operaciones: debrief, gear, locks, bridge ops, many-voice listening, patterns, 30-day campaign). Run after addcoach.js. */
const fs = require('fs'), dir = __dirname + '/../cur/', AD = __dirname + '/../audio/';
let s = fs.readFileSync(dir + 'emp_rt.js', 'utf8');
const M = '/* ---------- 47. Operaciones'; const i = s.indexOf(M);
if (i >= 0) { const k = s.lastIndexOf('})();'); s = s.slice(0, i) + s.slice(k); }
/* recorded lines for Oído costeño: [text, who, voiceId], never the player's own voice */
const VG = JSON.parse(fs.readFileSync(AD + 'vgroups.json', 'utf8')), VSG = JSON.parse(fs.readFileSync(AD + 'vsegs.json', 'utf8'));
const GR = JSON.parse(fs.readFileSync(AD + 'groups.json', 'utf8')), SG = JSON.parse(fs.readFileSync(AD + 'segs.json', 'utf8'));
const whoByV = {}, seen = new Set(), out = [];
Object.values(VG).forEach(o => { if (o.who && o.who !== 'me' && o.v && !whoByV[o.v]) whoByV[o.v] = o.who; });
const ok = t => t && t.length >= 8 && t.length <= 90 && t.split(/\s+/).length >= 2 && !seen.has(t);
Object.entries(VG).forEach(([g, o]) => { if (o.who === 'me') return; o.lines.forEach((t, j) => { if (VSG[g] && VSG[g][j] && ok(t)) { seen.add(t); out.push([t, o.who || '', o.v || g]); } }); });
Object.entries(GR).forEach(([g, o]) => { if (o.v === 'Mj3DqkaO7pGoLz6e6049') return; o.lines.forEach((t, j) => { if (SG[g] && SG[g][j] && ok(t)) { seen.add(t); out.push([t, '', o.v || g]); } }); });
const add = fs.readFileSync(dir + 'ops_rt.js', 'utf8').replace('__VLINES47__', () => JSON.stringify(out));
const k = s.lastIndexOf('})();'); s = s.slice(0, k) + add + '\n' + s.slice(k);
fs.writeFileSync(dir + 'emp_rt.js', s); console.log('ok, listening lines', out.length, 'voices', new Set(out.map(x => x[2])).size);
