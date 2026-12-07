/* Final audit fixes on the built page (2026-12-05). Runs after notype.js:  node tools/final73.js [html]
   1. Gloss injector: a short line only gets an English gloss when the matched words cover at least half of it.
      ("¿Me regala un tinto, por favor?" used to get "Black coffee" under it from the one word "tinto".)
   2. "Listening so far" shows seconds under a minute instead of "0 min".
   3. No accent-key bar on read-only boxes. */
const fs = require('fs'), path = require('path');
const f = path.resolve(process.argv[2] || path.join(__dirname, '../cur/emp.html'));
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) { console.error('final73: expected ' + n + ' of: ' + a.slice(0, 90) + ' (found ' + c + ')'); process.exit(1) } s = s.split(a).join(b) };
rep('hits.push([i, T[k]]);', 'hits.push([i, T[k], kl.replace(/[^a-záéíóúüñ]/g, "").length]);');
rep('return hits.length ? hits.sort((a, b) => a[0] - b[0]).map(h => h[1]).join(\' · \') : null;',
  'const cov = hits.reduce((a, h) => a + h[2], 0), all = (s.toLowerCase().match(/[a-záéíóúüñ]/g) || []).length;\n    return hits.length && cov * 2 >= all ? hits.sort((a, b) => a[0] - b[0]).map(h => h[1]).join(\' · \') : null;');
rep('const min=Math.round(((st.ci&&st.ci.sec)||0)/60);x.nodeValue=x.nodeValue.replace(m[0],"Listening so far: "+(min<60?min+" min":(min/60).toFixed(1)+" h"))',
  'const sc=Math.round((st.ci&&st.ci.sec)||0),min=Math.round(sc/60);x.nodeValue=x.nodeValue.replace(m[0],"Listening so far: "+(sc<60?sc+" s":min<60?min+" min":(min/60).toFixed(1)+" h"))');
/* 3. The accent-key bar is a typing aid: never attach it to a read-only box (the backup screen's save code) */
rep('if(inp.dataset.accents||inp.id==="bkin")return;', 'if(inp.dataset.accents||inp.id==="bkin"||inp.readOnly||inp.disabled)return;');
fs.writeFileSync(f, s);
console.log('final73 ok: gloss coverage rule, listening seconds, no accent bar on read-only boxes');
