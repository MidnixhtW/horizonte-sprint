/* Register the family memory stories (section 45) as voice lines. */
const fs = require('fs'), A = __dirname + '/../audio/';
const g = JSON.parse(fs.readFileSync(A + 'vgroups.json', 'utf8')), v = JSON.parse(fs.readFileSync(A + 'vsegs.json', 'utf8'));
if (!fs.existsSync(A + 'vgroups.before_mem.json')) { fs.copyFileSync(A + 'vgroups.json', A + 'vgroups.before_mem.json'); fs.copyFileSync(A + 'vsegs.json', A + 'vsegs.before_mem.json'); }
const M = require(A + 'memstories.json');
const VO = { rina: 'lwdhRScZZDhJwqDafsVP', baye: 'XcXHoiygRdQvgfZ3z16a', fredo: 'MFczlrjgpEos5t8Rwlto', tari: 'LAVrBh3I6l6Gchfdid84', tachi: 'aYQAm4rWuigkeuRA5i92' };
const SEG = { rina: [[0, 7.76], [9.41, 19.54], [20.97, 31.1], [32.63, 44.39]], baye: [[0, 5.7], [7.23, 13.26], [14.61, 22.32], [23.59, 31.87]], fredo: [[0, 6.22], [8.01, 14.9], [16.25, 22.72], [24.15, 34.23]], tari: [[0, 6.64], [8.65, 15.98], [17.65, 26.26], [27.77, 36.49]], tachi: [[0.01, 7.38], [10.05, 19.04], [21.25, 29.08], [31.11, 42.57]] };
for (const p in M) { g['V_mem_' + p] = { v: VO[p], who: p, lines: M[p].map(x => x[0]) }; v['V_mem_' + p] = SEG[p]; }
fs.writeFileSync(A + 'vgroups.json', JSON.stringify(g)); fs.writeFileSync(A + 'vsegs.json', JSON.stringify(v));
console.log('groups', Object.keys(g).length);
