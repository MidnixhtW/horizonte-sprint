/* zz180scrub: last build step. Strips comments from inline JS and CSS and HTML comments from markup, then fails
   the build if the page still carries tooling or authorship text. Data blocks (non-JS script types) and base64
   payloads stay byte-identical; /*! license headers stay. Safe to run twice (the second run changes nothing).
   Usage: node tools/zz180scrub.js [page.html]   (default cur/emp.html)   --check  gate only, write nothing */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const KW_REGEX = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
const KW_PAREN = new Set(['if', 'while', 'for', 'with']);
const isWord = c => (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95 || c === 36 || c === 35 || c >= 128 || c === 92;
const isSp = ch => ch === ' ' || ch === '\t';
const isNl = ch => ch === '\n' || ch === '\r';
const HTML_CMT = /<!--(?!\[if|\s*\[endif)[\s\S]*?-->/g;
/* A CSS comment inside JS string or template text (style sheets built at run time). It must open a CSS statement
   (start of text, a line break, real or written as \n, or after { } ; >) so "image/*" style text never matches. */
const CSS_IN_LIT = /(^|\\r\\n|\\n|\r\n|\n|[{};>])([ \t]*)\/\*(?!!)(?:(?!\*\/)[^])*\*\/[ \t]*(\\r\\n|\\n|\r\n|\n)?/g;

function Out() {
  const a = [];
  return {
    a,
    push(p) { if (p) a.push(p) },
    trimTail() { let t = ''; while (a.length) { const p = a[a.length - 1]; let k = p.length; while (k > 0 && isSp(p[k - 1])) k--; t = p.slice(k) + t; if (k === 0) { a.pop(); continue } a[a.length - 1] = p.slice(0, k); break } return t },
    atLineStart() { if (!a.length) return true; const p = a[a.length - 1]; return isNl(p[p.length - 1]) },
    lastChar() { if (!a.length) return ''; const p = a[a.length - 1]; return p[p.length - 1] },
    str() { return a.join('') },
  };
}

/* Glue left after a removed comment. lead: whitespace trimmed before it; s/j: source and index just past it.
   Returns the new source index. A comment alone on its line takes its line break with it. */
function glue(o, lead, s, j, hadNl, css) {
  let k = j; while (k < s.length && isSp(s[k])) k++;
  const lineEnd = k >= s.length || isNl(s[k]);
  if (o.atLineStart()) {
    if (lineEnd) { if (s[k] === '\r' && s[k + 1] === '\n') k++; return k < s.length ? k + 1 : k }
    o.push(lead); return k;
  }
  if (lineEnd) return k;
  if (hadNl && !css) { o.push('\n'); return k }
  if (css) {
    const p = o.lastChar(), n = s[k];
    if (lead || k > j || hadNl) o.push(' ');
    else if (!/[{}();,:>~+\s]/.test(p) && !/[{}();,:>~+\s]/.test(n)) o.push('/**/');
    return k;
  }
  o.push(' '); return k;
}

/* JS comment stripper with a real lexer: strings, template literals with nested ${}, regex literals vs division
   (by the previous significant token), HTML comments inside string and template text. Throws on unterminated input. */
function stripJS(s, st) {
  st = st || {};
  st.js = st.js || 0; st.jsKept = st.jsKept || 0; st.htmlInJs = st.htmlInJs || 0; st.console = st.console || 0; st.consoleBy = st.consoleBy || {}; st.cssInJs = st.cssInJs || 0;
  const o = Out(), n = s.length;
  let i = 0, run = 0, regexOK = true, lastWord = '', lastSig = '', depth = 0;
  const tpl = [], paren = [];
  const flush = e => { if (e > run) o.push(s.slice(run, e)) };
  const lit = (a, b) => {
    let t = s.slice(a, b);
    if (t.indexOf('<!--') >= 0 && /<[A-Za-z\/]/.test(t.replace(HTML_CMT, ''))) t = t.replace(HTML_CMT, () => { st.htmlInJs++; return '' });
    if (t.indexOf('/*') >= 0 && /\{[^]*:[^]*\}/.test(t)) t = t.replace(CSS_IN_LIT, (m, pre, ind, post) => { st.cssInJs++; return /^(\\n|\n|\r\n|\\r\\n)?$/.test(pre) ? pre : pre + (post || '') });
    o.push(t);
  };
  const tplText = a => { /* scans template text from a (the opening ` or the } that ends a ${}) to the next ` or ${ ; returns the index after it */
    let k = a + 1;
    for (;;) {
      if (k >= n) throw new Error('unterminated template literal at ' + a);
      const c = s[k];
      if (c === '\\') { k += 2; continue }
      if (c === '`') { lit(a, k + 1); regexOK = false; lastSig = '`'; return k + 1 }
      if (c === '$' && s[k + 1] === '{') { lit(a, k + 2); tpl.push(depth); depth++; regexOK = true; lastSig = '{'; return k + 2 }
      k++;
    }
  };
  while (i < n) {
    const ch = s[i], c = ch.charCodeAt(0);
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue }
    if (ch === '/') {
      const nx = s[i + 1];
      if (nx === '*') {
        const j = s.indexOf('*/', i + 2); if (j < 0) throw new Error('unterminated block comment at ' + i);
        if (s[i + 2] === '!') { st.jsKept++; i = j + 2; continue }
        flush(i); const lead = o.trimTail(); const body = s.slice(i, j + 2); if (st.removed) st.removed.push(body);
        i = glue(o, lead, s, j + 2, /[\n\r]/.test(body), false); run = i; st.js++; continue;
      }
      if (nx === '/') {
        let j = i + 2; while (j < n && !isNl(s[j])) j++;
        flush(i); const lead = o.trimTail(); if (st.removed) st.removed.push(s.slice(i, j));
        i = glue(o, lead, s, j, false, false); run = i; st.js++; continue;
      }
      if (regexOK) {
        let k = i + 1, cls = false, okRe = false;
        for (; k < n; k++) {
          const d = s[k];
          if (d === '\\') { k++; continue }
          if (isNl(d)) break;
          if (cls) { if (d === ']') cls = false; continue }
          if (d === '[') cls = true; else if (d === '/') { okRe = true; break }
        }
        if (okRe) { k++; while (k < n && isWord(s.charCodeAt(k))) k++; i = k; regexOK = false; lastSig = '/'; lastWord = ''; continue }
      }
      i += s[i + 1] === '=' ? 2 : 1; regexOK = true; lastSig = '/'; lastWord = ''; continue;
    }
    if (ch === '"' || ch === "'") {
      let k = i + 1;
      for (; k < n; k++) { const d = s[k]; if (d === '\\') { k += s[k + 1] === '\r' && s[k + 2] === '\n' ? 2 : 1; continue } if (d === ch) break; if (d === '\n') throw new Error('unterminated string at ' + i) }
      if (k >= n) throw new Error('unterminated string at ' + i);
      flush(i); lit(i, k + 1); i = run = k + 1; regexOK = false; lastSig = ch; lastWord = ''; continue;
    }
    if (ch === '`') { flush(i); i = run = tplText(i); lastWord = ''; continue }
    if (isWord(c)) {
      let k = i + 1; const num = c >= 48 && c <= 57;
      while (k < n) { const d = s.charCodeAt(k); if (isWord(d) || (num && (d === 46 || ((d === 43 || d === 45) && /[eE]/.test(s[k - 1]) && !/^0[xX]/.test(s.slice(i, k)))))) k++; else break }
      const w = s.slice(i, k);
      if (w === 'console' && s[k] === '.' && lastSig !== '.') { st.console++; const f = (s.slice(k + 1, k + 12).match(/^\w+/) || [''])[0]; st.consoleBy[f] = (st.consoleBy[f] || 0) + 1 }
      regexOK = !num && lastSig !== '.' && KW_REGEX.has(w); lastWord = lastSig === '.' ? '' : w; lastSig = 'w'; i = k; continue;
    }
    if (ch === '.' && /[0-9]/.test(s[i + 1] || '')) { let k = i + 1; while (k < n && /[\w.]/.test(s[k])) k++; i = k; regexOK = false; lastSig = 'w'; lastWord = ''; continue }
    if (ch === '(') { paren.push(lastSig === 'w' && KW_PAREN.has(lastWord)); regexOK = true }
    else if (ch === ')') regexOK = !!paren.pop();
    else if (ch === ']') regexOK = false;
    else if (ch === '{') { depth++; regexOK = true }
    else if (ch === '}') {
      if (tpl.length && tpl[tpl.length - 1] === depth - 1) { tpl.pop(); depth--; flush(i); i = run = tplText(i); lastWord = ''; continue }
      depth--; regexOK = true;
    }
    else if ((ch === '+' || ch === '-') && s[i + 1] === ch) { i += 2; regexOK = false; lastSig = ch; lastWord = ''; continue }
    else if (ch === '.' && s[i + 1] === '.' && s[i + 2] === '.') { i += 3; regexOK = true; lastSig = '…'; lastWord = ''; continue }
    else regexOK = ch !== '.';
    lastSig = ch; lastWord = ''; i++;
  }
  if (tpl.length) throw new Error('unterminated template expression');
  flush(n);
  return o.str();
}

/* CSS comment stripper: strings and unquoted url() are opaque; /*! stays. */
function stripCSS(s, st) {
  st = st || {}; st.css = st.css || 0; st.cssKept = st.cssKept || 0;
  const o = Out(), n = s.length; let i = 0, run = 0;
  while (i < n) {
    const ch = s[i];
    if (ch === '"' || ch === "'") { let k = i + 1; for (; k < n; k++) { if (s[k] === '\\') { k++; continue } if (s[k] === ch || s[k] === '\n') break } i = k + 1; continue }
    if ((ch === 'u' || ch === 'U') && /^url\(\s*[^"'\s)]/i.test(s.substr(i, 64))) { const k = s.indexOf(')', i); i = k < 0 ? n : k + 1; continue }
    if (ch === '/' && s[i + 1] === '*') {
      const j = s.indexOf('*/', i + 2); if (j < 0) throw new Error('unterminated CSS comment at ' + i);
      if (s[i + 2] === '!') { st.cssKept++; i = j + 2; continue }
      flush(); const lead = o.trimTail(); if (st.removed) st.removed.push(s.slice(i, j + 2));
      i = glue(o, lead, s, j + 2, /[\n\r]/.test(s.slice(i, j)), true); run = i; st.css++; continue;
    }
    i++;
  }
  flush(); return o.str();
  function flush() { if (i > run) o.push(s.slice(run, i)) }
}

const parses = code => { try { new vm.Script(code); return true } catch (e) { return false } };
const utf8 = b => Buffer.from(b, 'latin1').toString('utf8');

/* Whole page. Works on a latin1 string (one char per byte) so every untouched byte is copied as is. */
function scrub(h, opts) {
  opts = opts || {};
  const st = { removed: opts.removed, js: 0, jsKept: 0, css: 0, cssKept: 0, html: 0, htmlInJs: 0, console: 0, rw: 0, scripts: 0, styles: 0, data: 0, kept: [] };
  const out = []; let pos = 0;
  const re = /<(script|style)\b([^>]*)>|<!--/gi; let m;
  while ((m = re.exec(h))) {
    if (m[0] === '<!--') {
      const e = h.indexOf('-->', m.index + 4); if (e < 0) break;
      if (/^<!--\s*\[(if|endif)/i.test(h.substr(m.index, 16))) { re.lastIndex = e + 3; continue }
      out.push(h.slice(pos, m.index)); let k = e + 3;
      if (/\n[ \t]*$/.test(h.slice(Math.max(0, m.index - 200), m.index))) { while (isSp(h[k])) k++; if (h[k] === '\r') k++; if (h[k] === '\n') k++ }
      pos = k; re.lastIndex = k; st.html++; continue;
    }
    const tag = m[1].toLowerCase(), a = m.index + m[0].length, z = h.indexOf('</' + tag, a);
    if (z < 0) break;
    re.lastIndex = z + tag.length + 2;
    const ty = (m[2].match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [, ''])[1].toLowerCase();
    if (tag === 'script' && ty && !/^(text|application)\/(java|ecma)script$|^module$/.test(ty)) { st.data++; continue }
    if (tag === 'script' && /\bsrc\s*=/i.test(m[2])) continue;
    const body = h.slice(a, z);
    let nb = body;
    if (tag === 'script' || /\/\*/.test(body)) {
      try { nb = tag === 'script' ? stripJS(body, st) : stripCSS(body, st) } catch (e) { st.kept.push(tag + '@' + a + ': ' + e.message); continue }
    }
    if (tag === 'script') nb = rewrite(nb, st);
    if (tag === 'script' && opts.verify !== false && parses(utf8(body)) && !parses(utf8(nb))) { st.kept.push('script@' + a + ': stripped copy does not parse, left as is'); continue }
    if (nb !== body) { out.push(h.slice(pos, a), nb); pos = z }
    tag === 'script' ? st.scripts++ : st.styles++;
  }
  out.push(h.slice(pos));
  return { out: out.join(''), st };
}

/* Exact rewrites of dead host hooks and tool notes, applied inside JS only. Each one is a no-op in the shipped game:
   window.claude exists only in the artifact preview host, never in a browser or on the Deck; no code reads "_note";
   "khi" and "dre" never occur in any line the name filter sees; the two console lines only print, their arguments are
   plain values. */
const REWRITES = [
  [/console\.log\("Horizonte improvements loaded"\);?/g, ''],
  [/if\(why&&prev!==t\)console\.info\("\[governor\] tier",prev,"[^"]{1,8}",t,why\)/g, ''],
  ['dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null', 'dl=null'],
  ['window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot();', 'boot();'],
  [' khi dre".split(" ")', '".split(" ")'],
  [/"_note":"(?:[^"\\\n]|\\.)*"/g, '"_note":""'],
];
function rewrite(js, st) {
  for (const [a, b] of REWRITES) {
    if (typeof a === 'string') { const p = js.split(a); if (p.length > 1) { st.rw += p.length - 1; js = p.join(b) } }
    else js = js.replace(a, x => { if (x !== b) st.rw++; return b });
  }
  return js;
}

/* Tell gate on non-data text: x-hz-audio blocks and base64 runs are skipped. */
const TELL = /claude|anthropic|scratchpad|c:[\\\/]+users|appdata[\\\/]+local[\\\/]+temp|\bdre\b|brief|orchestrator|sub-?agents?\b|co-authored/gi;
/* Allowed: "brief" as the game's own lesson-briefing code and copy (openBrief, renderBriefRoom, the "brief" building id,
   the "briefer" perk, the "Debrief" label, a lesson's "0800 briefing"). The whole word passes only as code: after an
   operator or bracket and before one, or after a space when it is used (brief.x, brief=, brief(), brief!=).
   Prose such as "the brief says", "read the brief.", "the brief, then" or "Brief: <path>" fails. */
const ALLOW = [
  (w, p, n, n2) => /^brief$/i.test(w) && (/[\w$]/.test(p) || /[\w$]/.test(n) ||
    (/\s/.test(p) ? /[=(]/.test(n) || (n === '.' && /[A-Za-z_$]/.test(n2)) || (n === '!' && n2 === '=')
      : /[.&|(){}\[\],;:=!+?"']/.test(p) && (/[.=&;,)\]}(!?|+"']/.test(n) || (n === ':' && !/\s/.test(n2))))),
];
function gate(h, max) {
  max = max || 10; const hits = []; let total = 0;
  const segs = []; let pos = 0; const re = /<script\b[^>]*type\s*=\s*["']?text\/x-hz-audio[^>]*>/gi; let m;
  while ((m = re.exec(h))) {
    const a = m.index + m[0].length, z = h.indexOf('</script', a);
    if (z < 0 || /[^A-Za-z0-9+\/=\s]/.test(h.slice(a, z))) continue; /* only a pure base64 body is skipped */
    segs.push([pos, a]); pos = z; re.lastIndex = z;
  }
  segs.push([pos, h.length]);
  for (const [a, b] of segs) {
    const t = h.slice(a, b).replace(/base64,[A-Za-z0-9+\/=\\]{16,}/g, x => 'base64,' + '\0'.repeat(x.length - 7));
    let r; TELL.lastIndex = 0;
    while ((r = TELL.exec(t))) {
      const e = r.index + r[0].length;
      if (ALLOW.some(f => f(r[0], t[r.index - 1] || '', t[e] || '', t[e + 1] || ''))) continue;
      const ctx = utf8(t.slice(Math.max(0, r.index - 70), e + 70)).replace(/\s+/g, ' ');
      total++; if (hits.length < max) hits.push({ at: a + r.index, word: r[0], ctx });
    }
  }
  return { total, hits };
}

module.exports = { stripJS, stripCSS, rewrite, scrub, gate, TELL, ALLOW, REWRITES };

if (require.main === module) {
  const f = path.resolve(process.argv.slice(2).find(x => !x.startsWith('--')) || path.join(__dirname, '..', 'cur', 'emp.html'));
  const t0 = Date.now(), h = fs.readFileSync(f, 'latin1');
  let page = h;
  if (!process.argv.includes('--check')) {
    const { out, st } = scrub(h);
    console.log('zz180scrub: JS comments ' + st.js + ' (kept /*! ' + st.jsKept + '), CSS comments ' + st.css + ' (kept ' + st.cssKept + '), HTML comments ' + st.html + ' + ' + st.htmlInJs + ' in JS text, CSS comments in JS text ' + st.cssInJs + '; dead hooks, notes and debug logs rewritten ' + st.rw);
    console.log('  blocks: ' + st.scripts + ' script, ' + st.styles + ' style, ' + st.data + ' data left byte-identical; console calls left in code ' + st.console + ' ' + JSON.stringify(st.consoleBy));
    st.kept.forEach(k => console.log('  LEFT AS IS ' + k));
    if (out !== h) { fs.writeFileSync(f, out, 'latin1'); console.log('  bytes ' + h.length + ' -> ' + out.length) } else console.log('  already clean, nothing written');
    page = out;
  }
  const g = gate(page);
  console.log('  ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  if (g.total) { console.log('TELL GATE FAIL: ' + g.total + ' hit(s)'); g.hits.forEach(x => console.log('  @' + x.at + ' [' + x.word + '] ' + x.ctx)); process.exit(1) }
  console.log('TELL GATE OK');
}
