/* Register the 79 recorded answer lines (section 65, 2026-12-01) as player-voice groups V_me10..V_me16.
   Reads audio/vgroups65.json and audio/vsegs65.json (from the silence splitter), merges into vgroups/vsegs. */
const fs = require('fs'), A = __dirname + '/../audio/';
if (!fs.existsSync(A + 'vgroups.before_65.json')) { fs.copyFileSync(A + 'vgroups.json', A + 'vgroups.before_65.json'); fs.copyFileSync(A + 'vsegs.json', A + 'vsegs.before_65.json'); }
const g = JSON.parse(fs.readFileSync(A + 'vgroups.before_65.json', 'utf8')), v = JSON.parse(fs.readFileSync(A + 'vsegs.before_65.json', 'utf8'));
const G = JSON.parse(fs.readFileSync(A + 'vgroups65.json', 'utf8')), S = JSON.parse(fs.readFileSync(A + 'vsegs65.json', 'utf8'));
for (const k in G) { if (!S[k] || S[k].length !== G[k].lines.length) throw new Error('segments missing or wrong count for ' + k); if (!fs.existsSync(A + 'clips/' + k + '.mp3')) throw new Error('no clip ' + k); g[k] = G[k]; v[k] = S[k]; }
fs.writeFileSync(A + 'vgroups.json', JSON.stringify(g)); fs.writeFileSync(A + 'vsegs.json', JSON.stringify(v));
console.log('groups', Object.keys(g).length, 'added', Object.keys(G).join(' '));
