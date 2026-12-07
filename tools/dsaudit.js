const s = require('fs').readFileSync(__dirname + '/../cur/emp.html', 'utf8').replace(/<script type="text\/x-hz-audio"[^]*?<\/script>/g, '').replace(/data:[^"')]+/g, '');
const u = a => new Set(a || []).size, m = re => s.match(re) || [], n = x => x.replace(/\s/g, '');
const hex = m(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g), fz = m(/font-size:\s*\d+px/g), vars = m(/--[a-z][a-z0-9-]*:/g), rad = m(/border-radius:\s*\d+px/g), z = m(/z-index:\s*\d+/g);
console.log('style blocks', m(/<style/g).length, '| !important', m(/!important/g).length);
console.log('hex uses', hex.length, 'unique', u(hex), '| css vars defined', u(vars));
console.log('font-size px uses', fz.length, 'unique', u(fz.map(n)));
console.log('radius unique', u(rad.map(n)), '| z-index unique', u(z.map(n)), 'max', Math.max(...z.map(x => +x.match(/\d+/)[0])));
console.log('reduced-motion', m(/prefers-reduced-motion/g).length, '| transition:all', m(/transition:\s*all/g).length);
console.log('shop price defs', m(/price:\d+/g).length, '| scratch/lotto/crate defs', m(/scratch[a-z]*:\{|lotto[a-z0-9]*[:=]\{|crate[a-z]*:\{/g).length);
