/* copy79: player-facing copy fixes from the 2026-12-05 copy review (runs after polish78).
   Rule breaks (CEFR tags, device-voice button, typing and betting words), stale promises, developer text,
   naming (wounds -> echoes, Lv, neighbor), em dashes, small grammar. Every string must be found. */
const fs = require('fs');
const F = 'cur/emp.html';
const MD = process.argv[2];
let s = fs.readFileSync(F, 'utf8');
if (s.includes('copy79-applied')) throw new Error('copy79 already applied');
const rows = [];
for (const line of fs.readFileSync(MD, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\| `(.+?)` \| (?:`(.*?)`|\(empty string\)) \| /);
  if (m) rows.push([m[1].replace(/\\\|/g, '|'), (m[2] || '').replace(/\\\|/g, '|')]);
}
if (rows.length !== 40) throw new Error('copy79: expected 40 table rows, parsed ' + rows.length);
// override: the Lucky Streak mod stays in saves (removing it could break the locker), but says the truth
for (const r of rows) if (r[0] === 'Hot streak XP bonuses start at 3 in a row instead of 5.') r[1] = 'Hot streaks no longer give bonus XP, so this mod does nothing now. Skip it.';
rows.push(
  ['>Palteca progress</h1>', '>Tu progreso · Progress</h1>'],
  ['" LV "+pLv(k)', '" Lv "+pLv(k)'],
  ['A new neighbour every time', 'A new neighbor every time'],
  ['Hit a 25 answer hot streak', 'Get 25 right in a row'],
  ['A 3 minute shift', 'A 3-minute shift'],
  ['A five minute break', 'A five-minute break'],
  ['two phase boss', 'two-phase boss'],
  ['everything here is a bonus, never a chore.', 'everything here is optional bonus play.'],
  ['is a superpower.', 'gets results.']
);
const log = [];
for (const [a, b] of rows) {
  const c = s.split(a).length - 1;
  if (!c) throw new Error('copy79: not found ' + JSON.stringify(a.slice(0, 90)));
  s = s.split(a).join(b); log.push(c);
}
s = s.replace('</head>', '<meta name="hz-copy" content="copy79-applied"></head>');
fs.writeFileSync(F, s);
console.log('copy79 ok', rows.length, 'rows, hits', log.join(','));
