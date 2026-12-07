/* Where are the style blocks, and what values do they use? (read-only survey) */
const s = require('fs').readFileSync(__dirname + '/../cur/emp.html', 'utf8').replace(/<script type="text\/x-hz-audio"[^]*?<\/script>/g, '');
const headEnd = s.indexOf('</head>');
const re = /<style[^>]*>([^]*?)<\/style>/g; let m, css = '';
while ((m = re.exec(s))) { console.log('style at', m.index, m.index < headEnd ? 'HEAD' : 'BODY', m[1].length + ' chars'); css += m[1]; }
const firstScript = s.indexOf('<script'); console.log('headEnd', headEnd, 'first script', firstScript);
const cnt = (re, t) => { const o = {}; (t.match(re) || []).forEach(x => { x = x.replace(/\s/g, ''); o[x] = (o[x] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
const all = s.replace(/data:[^"')]+/g, '');
console.log('font sizes (whole page):', cnt(/font-size:\s*\d+(\.\d+)?px/g, all).map(x => x.join('x')).join(' '));
console.log('radius:', cnt(/border-radius:\s*\d+px/g, all).map(x => x.join('x')).join(' '));
console.log('z:', cnt(/z-index:\s*\d+/g, all).map(x => x.join('x')).join(' '));
const hx = cnt(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, css); console.log('hex in style blocks unique', hx.length, 'uses', hx.reduce((a, b) => a + b[1], 0));
console.log('vars:', [...new Set(css.match(/--[a-z][\w-]*(?=:)/g))].join(' '));
console.log('focus rules', (css.match(/:focus[^{]*/g) || []).slice(0, 12).join(' | '));
