/* zz180scrub_test: unit checks for the comment scrubber and the tell gate. node tools/zz180scrub_test.js
   Optional: node tools/zz180scrub_test.js <page.html> also checks that page is already clean and passes the gate. */
'use strict';
const fs = require('fs'), vm = require('vm');
const Z = require('./zz180scrub.js');
const ok = [], fail = [];
const check = (n, p, info) => { (p ? ok : fail).push(n); console.log((p ? '  ok   ' : '  FAIL ') + n + (p || info === undefined ? '' : '  ' + JSON.stringify(info))) };
const js = s => Z.stripJS(s, {});
const css = s => Z.stripCSS(s, {});
const page = (body, head) => '<!DOCTYPE html><html><head>' + (head || '') + '</head><body>' + body + '</body></html>';
const run = code => { const c = { out: [] }; vm.runInNewContext(code, c); return c.out };

/* strings */
check('L1 string holding /* and // is left alone', js('const a="/* x */ // y";') === 'const a="/* x */ // y";', js('const a="/* x */ // y";'));
check('L2 single-quoted URL keeps its //', js("const u='https://ex.example/a'; // note") === "const u='https://ex.example/a';");
check('L3 escaped quote inside a string', js('const s="a\\"//b"; /* c */ x()') === 'const s="a\\"//b"; x()', js('const s="a\\"//b"; /* c */ x()'));
/* regex vs division */
check('L4 regex literal with a slash and // inside', js('const r=/https?:\\/\\//g; // c') === 'const r=/https?:\\/\\//g;');
check('L5 regex char class with /* inside', js('x=s.replace(/[/*]+/g,"");/* gone */') === 'x=s.replace(/[/*]+/g,"");', js('x=s.replace(/[/*]+/g,"");/* gone */'));
check('L6 division is not a regex', js('const q=a/b/c; // half') === 'const q=a/b/c;');
check('L7 regex after return and after (', js('function f(s){return /\\/\\*/.test(s)||(/a\\/b/).test(s)} // t') === 'function f(s){return /\\/\\*/.test(s)||(/a\\/b/).test(s)}');
check('L8 regex after if(...)', js('if(ok)/x\\/\\/y/.test(s); // z') === 'if(ok)/x\\/\\/y/.test(s);');
check('L9 property named return then division', js('a=o.return/2; // c') === 'a=o.return/2;');
/* templates */
check('L10 template literal with // and /* text', js('t=`a // b /* c */ d`; // e') === 't=`a // b /* c */ d`;');
check('L11 nested ${} with a comment and a template inside', js('t=`x${ /* c */ f(`y${z/2}`) }w`;') === 't=`x${ f(`y${z/2}`) }w`;', js('t=`x${ /* c */ f(`y${z/2}`) }w`;'));
check('L12 object braces inside ${}', js('t=`${ {a:1}.a } // k`; // z') === 't=`${ {a:1}.a } // k`;');
check('L13 HTML comment inside template text goes', js('v=`<div><!-- note --><b>x</b></div>`;') === 'v=`<div><b>x</b></div>`;');
check('L14 CSS comment inside a style template goes, image/* stays', js('a=`.x{color:red}\n/* old */\n.y{top:0}`; b="image/*, audio/*";') === 'a=`.x{color:red}\n.y{top:0}`; b="image/*, audio/*";', js('a=`.x{color:red}\n/* old */\n.y{top:0}`; b="image/*, audio/*";'));
/* layout and ASI */
check('L15 whole-line comments take their line', js('a=1\n  // one\n  /* two */\nb=2') === 'a=1\nb=2', js('a=1\n  // one\n  /* two */\nb=2'));
check('L16 block comment with a line break keeps ASI', run(js('out.push(1)/* a\n b */out.push(2)')).join() === '1,2');
check('L17 inline block comment becomes one space', js('return/**/x') === 'return x' && js('f(a, /* b */ c)') === 'f(a, c)');
check('L18 /*! license header is kept', js('/*! lib v1 (MIT) */\nvar a=1;') === '/*! lib v1 (MIT) */\nvar a=1;');
check('L19 sourceURL line goes', js('x();\n//# sourceURL=C:/Users/me/a.js') === 'x();\n');
check('L20 unterminated input throws (block is left as is)', (() => { try { js('a="x'); return false } catch (e) { return true } })());
check('L21 string line continuation with CRLF', js('x="a\\\r\nb"// c') === 'x="a\\\r\nb"');
check('L22 HTML comment text used as a needle stays', js('i=s.indexOf("<!-- marker -->") // c') === 'i=s.indexOf("<!-- marker -->")');
check('L23 regex after ) ] } and keywords, division after ) ]', js('if(a){}/x\\/\\//.test(s);q=f(a)/2/3;r=b[0]/2/1;t=typeof /y\\/\\//; // c') === 'if(a){}/x\\/\\//.test(s);q=f(a)/2/3;r=b[0]/2/1;t=typeof /y\\/\\//;');
check('L24 nested templates with braces and comment-like text', js('x=`${`${`/*`}`}`+`${(function(){return `}`})()}` // c') === 'x=`${`${`/*`}`}`+`${(function(){return `}`})()}`');
/* CSS */
check('C1 CSS comment goes, url() and strings keep their slashes', css('a{background:url(http://x/y.png)} /* c */ b{content:"/* k */"}') === 'a{background:url(http://x/y.png)} b{content:"/* k */"}', css('a{background:url(http://x/y.png)} /* c */ b{content:"/* k */"}'));
check('C2 comment between two tokens never glues them', css('a{margin:1px/**/2px}') === 'a{margin:1px/**/2px}' && css('a{margin:1px /*x*/ 2px}') === 'a{margin:1px 2px}');
check('C3 unquoted url() with spaces keeps its /*', css('a{background:url(  x/*y)} /* c */') === 'a{background:url(  x/*y)}');
/* page level */
const P = page('<!-- tool note -->\n<div id="hud" data-k="1">x</div>' +
  '<script type="text/x-hz-audio" data-f="a.mp3">SUQz/*Zm9v*/YmFy//==</script>' +
  '<script type="application/json" id="d">{"u":"https://a/b","c":"/* k */"}</script>' +
  '<script>window.HZt=function(){return 1}; // hook\nconst r=/\\/\\//;</script><style>/* s */ #hud{color:red}</style>',
  '<meta name="zz-test" content="applied">');
const S1 = Z.scrub(P);
check('P1 HTML, JS and CSS comments removed', !/tool note|\/\/ hook|\/\* s \*\//.test(S1.out), S1.out);
check('P2 audio and JSON data blocks are byte-identical', S1.out.includes('SUQz/*Zm9v*/YmFy//==') && S1.out.includes('{"u":"https://a/b","c":"/* k */"}'));
check('P3 meta markers, ids, data-* and window.HZ hooks stay', S1.out.includes('<meta name="zz-test" content="applied">') && S1.out.includes('id="hud" data-k="1"') && S1.out.includes('window.HZt=function(){return 1};'));
const S2 = Z.scrub(S1.out);
check('P4 idempotent: a second run changes nothing', S2.out === S1.out && S2.st.js === 0 && S2.st.css === 0 && S2.st.html === 0);
check('P5 every rewritten script still parses', (() => { const m = S1.out.match(/<script>([^]*?)<\/script>/); try { new vm.Script(m[1]); return true } catch (e) { return false } })());
/* dead host hooks */
const H = Z.rewrite('let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null}catch(e){}', { rw: 0 });
check('R1 artifact-host download hook reduced to null', H === 'let dl=null;try{dl=null}catch(e){}', H);
check('R2 "_note" values emptied, other keys kept', Z.rewrite('X={"v":1,"_note":"phase 1 (s170). Brief: out/briefs/a.md","reg_note":"Usted: elder"}', { rw: 0 }) === 'X={"v":1,"_note":"","reg_note":"Usted: elder"}');
/* tell gate */
const g = s => Z.gate(page(s)).total;
check('G1 clean page passes', g('<p>Buenas, ¿qué más?</p>') === 0);
['Claude', 'ANTHROPIC', 'scratchpad', 'C:/Users/x', 'C:\\\\Users\\\\x', 'AppData/Local/Temp', 'Ask Dre first', 'the brief says', 'Brief: out/briefs/x.md', 'Brief:out/x', 'read the brief.', 'see the brief, then', 'orchestrator', 'sub-agent', 'Co-Authored-By']
  .forEach(w => check('G2 tell caught: ' + w, g('<p>' + w + '</p>') === 1, g('<p>' + w + '</p>')));
check('G3 game words that contain "brief" pass', g('<script>function openBrief(l){brief={l};renderBriefRoom();if(b.brief)x(a.brief===t)}const B={id:"brief",brief:true};</script><p>Debrief</p><p>the 0800 briefing</p><p>Tertuliano (briefer)</p>') === 0,
  Z.gate(page('<script>function openBrief(l){brief={l};renderBriefRoom();if(b.brief)x(a.brief===t)}const B={id:"brief",brief:true};</script><p>Debrief</p><p>the 0800 briefing</p><p>Tertuliano (briefer)</p>')).hits);
check('G4 padre, madre, Andrés pass (no "dre" word)', g('<p>padre madre Andrés compadre</p>') === 0);
check('G6 an audio tag written inside JS text does not hide the rest of that script', g('<script>const t=\'<script type="text/x-hz-audio">\'; x="claude"</script>') === 1);
const PL = Z.scrub(page('<script>/* claude */ var a="Claude";</script>')).out;
check('G7 planted tell: the comment goes, the string is caught', !/\/\* claude/.test(PL) && Z.gate(PL).total === 1, PL);
check('G5 audio and base64 are never searched', g('<script type="text/x-hz-audio">Q2xhdWRlclaude</script><img src="data:image/png;base64,QUJDclaudeREVGR0hJSktMTU5PUFFSU1RVVldY">') === 0);

if (process.argv[2]) {
  const h = fs.readFileSync(process.argv[2], 'latin1'), t0 = Date.now(), r = Z.scrub(h);
  check('F1 page is already scrubbed (no comment left to strip)', r.out === h && r.st.js === 0 && r.st.css === 0, r.st);
  check('F2 page passes the tell gate', Z.gate(h).total === 0, Z.gate(h).hits);
  check('F3 scrub of the full page runs under 60 s', Date.now() - t0 < 60000, Date.now() - t0);
}
console.log('\nzz180scrub_test: ' + ok.length + ' ok, ' + fail.length + ' fail');
process.exitCode = fail.length ? 1 : 0;
