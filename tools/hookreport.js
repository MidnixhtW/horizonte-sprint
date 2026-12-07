/* Counts how many times key game functions are re-wrapped in the runtime (a maintenance health check). */
const r = require('fs').readFileSync(__dirname + '/../cur/emp_rt.js', 'utf8');
const names = ['renderMenu', 'hoyBox', 'answer', 'startScene', 'routeNodes', 'endBattle', 'record', 'startBattle', 'renderBrief', 'check48', 'chkDraw48'];
for (const fn of names) {
  const re = new RegExp('(?<![A-Za-z0-9_$.])' + fn + '\\s*=\\s*(function|\\(function)', 'g');
  console.log(fn.padEnd(12), (r.match(re) || []).length);
}
console.log("(section 54+ hooks go through HZafter: one wrapper per function, see window.HZhooks())");
