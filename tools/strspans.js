/* Find string-literal and template-text spans in JS source. Returns [[start,end,kind]] where text = src.slice(start,end) (no quotes). */
const KW = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await']);
function spans(src) {
  const out = []; let i = 0, n = src.length, lastSig = '', lastWord = '';
  const stack = []; // template nesting: brace depth counters
  let depth = 0;
  function regexOK() { if (!lastSig) return true; if (/[\w$]/.test(lastSig)) return KW.has(lastWord); return !/[\])}]/.test(lastSig); }
  function readTemplate() { // at char after `
    let s = i;
    while (i < n) {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '`') { out.push([s, i, 'tpl']); i++; return; }
      if (c === '$' && src[i + 1] === '{') { out.push([s, i, 'tpl']); i += 2; stack.push(depth); depth = 0; return 'expr'; }
      i++;
    }
  }
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
    if (c === '"' || c === "'") { const s = ++i; while (i < n && src[i] !== c) { if (src[i] === '\\') i++; i++; } out.push([s, i, 'str']); i++; lastSig = '"'; lastWord = ''; continue; }
    if (c === '`') { i++; readTemplate(); lastSig = '"'; lastWord = ''; continue; }
    if (c === '{') { depth++; i++; lastSig = c; continue; }
    if (c === '}') { if (stack.length && depth === 0) { depth = stack.pop(); i++; readTemplate(); lastSig = '"'; continue; } depth--; i++; lastSig = c; continue; }
    if (c === '/' && regexOK()) { i++; let cls = false; while (i < n) { const d = src[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; else if (d === '\n') break; i++; } i++; while (/[a-z]/.test(src[i] || '')) i++; lastSig = '"'; continue; }
    if (/[\w$]/.test(c)) { const s = i; while (i < n && /[\w$]/.test(src[i])) i++; lastWord = src.slice(s, i); lastSig = 'a'; continue; }
    if (!/\s/.test(c)) { lastSig = c; lastWord = ''; }
    i++;
  }
  return out;
}
module.exports = { spans };
