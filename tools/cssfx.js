/* Count paint-heavy CSS: infinite animations, backdrop-filter, blur filters, big shadows. */
const s = require('fs').readFileSync(__dirname + '/../cur/emp.html', 'utf8').replace(/<script type="text\/x-hz-audio"[^]*?<\/script>/g, '');
const css = []; const re = /<style[^>]*>([^]*?)<\/style>/g; let m; while ((m = re.exec(s))) css.push(m[1]);
const all = css.join('\n');
const rules = all.split('}').map(r => r.trim()).filter(Boolean);
const show = (label, test) => { const hits = rules.filter(r => test.test(r)); console.log('== ' + label + ': ' + hits.length); hits.slice(0, 25).forEach(h => console.log('  ' + h.replace(/\s+/g, ' ').slice(0, 170))); };
show('infinite animations', /animation[^;]*infinite/);
show('backdrop-filter', /backdrop-filter\s*:\s*(?!none)/);
show('filter blur/drop-shadow', /[^-]filter\s*:[^;]*(blur|drop-shadow)/);
