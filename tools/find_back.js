// find who calls HZback / back63 (pad B leaving scenes)
const s = require('fs').readFileSync(process.argv[2] || 'cur/emp.html', 'utf8');
for (const pat of ['HZback', 'back63(']) {
  let i = s.indexOf(pat), n = 0;
  while (i > 0 && n < 30) {
    console.log(pat, '@', i, s.slice(i - 260, i + 140).replace(/\s+/g, ' '));
    i = s.indexOf(pat, i + 1); n++;
  }
}
