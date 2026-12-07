/* Runtime: small English lines under Spanish titles and non-test dialogue. Test questions (.q, .opt, .opts) are never touched. */
var HZGL = (() => {
  const T = __TITLES__, LS = __LINES__;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const TL = {}; for (const k in T) TL[norm(k).toLowerCase()] = T[k];
  const LL = {}; for (const k in LS) LL[norm(k)] = LS[k];
  const keys = Object.keys(T).filter(k => k.length >= 5).sort((a, b) => b.length - a.length);
  const isL = c => !!c && /[a-záéíóúñü]/i.test(c);
  function title(s) { return s ? TL[norm(s).toLowerCase()] || null : null; }
  function line(s) { if (!s) return null; const n = norm(s); return LL[n] || title(n); }
  function inShort(s) {
    let rest = s.toLowerCase(); const hits = [];
    for (const k of keys) {
      const kl = k.toLowerCase(), i = rest.indexOf(kl);
      if (i < 0 || isL(rest[i - 1]) || isL(rest[i + kl.length])) continue;
      hits.push([i, T[k]]); rest = rest.slice(0, i) + ' '.repeat(kl.length) + rest.slice(i + kl.length);
    }
    return hits.length ? hits.sort((a, b) => a[0] - b[0]).map(h => h[1]).join(' · ') : null;
  }
  const SKIP = '.opts,.opt,.q,#dlg,.hz-gl,script,style,textarea,input,button.opt';
  function scan(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), todo = []; let n;
    while ((n = w.nextNode())) {
      const t = n.nodeValue; const p = n.parentElement;
      if (!p || !t || t.trim().length < 3 || p.closest(SKIP)) continue;
      const sib = n.nextSibling, has = sib && sib.nodeType === 1 && sib.classList.contains('hz-gl');
      if (has && sib.dataset.src === t) continue;
      let en = line(t); if (!en && t.length < 70) en = inShort(t);
      if (has) todo.push([n, null, sib]);
      if (en && norm(en).toLowerCase() !== norm(t).toLowerCase()) todo.push([n, en]);
    }
    for (const [n, en, old] of todo) {
      if (old) { old.remove(); continue; }
      const s = document.createElement('span'); s.className = 'hz-gl'; s.textContent = en; s.dataset.src = n.nodeValue;
      n.parentNode.insertBefore(s, n.nextSibling);
    }
  }
  const css = document.createElement('style');
  css.textContent = '.hz-gl{display:block;font-size:.68em;line-height:1.25;font-weight:400;opacity:.75;text-transform:none;letter-spacing:0;font-family:system-ui,-apple-system,sans-serif;margin-top:2px;white-space:normal}';
  document.head.appendChild(css);
  let queued = false;
  const opts = { childList: true, subtree: true, characterData: true };
  const mo = new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; mo.disconnect(); try { scan(document.body); } finally { mo.observe(document.body, opts); } });
  });
  const start = () => { scan(document.body); mo.observe(document.body, opts); };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
  return { title, line };
})();
