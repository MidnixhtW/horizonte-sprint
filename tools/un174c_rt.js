/* un174c_rt (s150 un-AI pass, interface copy). Runs in the page after every earlier step.
   1  Exact swaps (data/un174c_copy.json, where:"rt"): a text node whose trimmed text equals «old» becomes «new».
   2  The chrome cleaner: in toasts, headings, labels and buttons that carry an English sub-line, «¡…!» and «!» go
      (a calm full stop when a sentence follows). Text inside «…» or "…" is speech and stays; so does any element whose
      text has a recorded clip, the dialogue box, and quiz options (they are Spanish only, so a button without an
      English part is never touched).
   It runs 200 ms after a change, just after fx164d's text pass (180 ms), so that pass still finds the text it knows. */
(function () {
  var NEXTP174c = /^[\s]*[^\s·)»\]]/;
  /* one text piece; q = inside a quote when the piece starts. Returns [text, q] */
  function piece174c(t, q) {
    var out = '', i = 0, n = t.length;
    while (i < n) {
      var c = t.charAt(i);
      if (q) { out += c; if (c === '»' || c === '”' || (q === '"' && c === '"')) q = false; i++; continue }
      if (c === '«') { q = '«'; out += c; i++; continue }
      if (c === '“') { q = '“'; out += c; i++; continue }
      if (c === '"') { q = '"'; out += c; i++; continue }
      if (c === '¡') { i++; continue }
      if (c === '!') {
        while (i < n && t.charAt(i) === '!') i++;
        var rest = t.slice(i);
        if (/[?.]$/.test(out)) continue;
        out += NEXTP174c.test(rest) ? '.' : '';
        continue;
      }
      out += c; i++;
    }
    return [out, q];
  }
  function clean174c(t) { return piece174c(String(t), false)[0] }
  if (typeof document === 'undefined') { if (typeof module !== 'undefined') module.exports = { clean174c: clean174c, piece174c: piece174c }; return }

  var D = document, COPY174c = window.UN174C_COPY || [], EX174c = {};
  COPY174c.forEach(function (e) { if (e.where === 'rt') EX174c[e.old.trim()] = e.new });
  var SKIP174c = '#dlg,#dlgTxt,#dlgEn,.opts,.opt,.q,.choice,[data-cr="pick"],[data-cr="frase"],[data-cr="reply"],.old164d,script,style,textarea,input';
  var CHROME174c = '.toast,#toast126,h1,h2,h3,.lbl,.kk162a';
  var dbg174c = { swaps: 0, cleaned: 0, skipped: 0 };
  function vm174c() { try { if (window.HZvm88) return window.HZvm88 } catch (_) { } try { if (typeof VMAP !== 'undefined' && VMAP) return VMAP } catch (_) { } return null }
  function hasClip174c(el) {
    var M = vm174c(); if (!M) return false;
    var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), x;
    while ((x = w.nextNode())) { var k = x.nodeValue.trim(); if (k && (M[k] || M[k.replace(/[.]$/, '')])) return true }
    var all = (el.textContent || '').trim(); return !!(all && M[all]);
  }
  /* the element to clean around a text node, or null when the node is not chrome */
  function scope174c(p) {
    if (!p || p.closest(SKIP174c)) return null;
    var c = p.closest(CHROME174c); if (c) return c;
    var b = p.closest('button,.btn'); if (!b) return null;
    /* a button is chrome when it has an English part; quiz options are Spanish only */
    if (b.querySelector('.en154,.hz-gl,.s129en,.en71,.b129en,[lang=en]') || / · [A-Za-z]/.test(b.textContent || '')) return b;
    return null;
  }
  function swap174c(n) {
    var t = n.nodeValue; if (!t) return;
    var k = t.trim(); if (!k || !Object.prototype.hasOwnProperty.call(EX174c, k)) return;
    var p = n.parentElement; if (!p || p.closest(SKIP174c)) return;
    n.nodeValue = t.replace(k, EX174c[k]); dbg174c.swaps++;
  }
  function oldText174c(el) { var c = el.cloneNode(true); c.querySelectorAll('.old164d').forEach(function (e) { e.remove() }); return (c.textContent || '').trim() }
  function cleanEl174c(el) {
    if (el.__c174c === el.textContent) return;
    if (/["“]/.test(el.textContent || '') || hasClip174c(el)) { dbg174c.skipped++; el.__c174c = el.textContent; return }
    var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = [], x; while ((x = w.nextNode())) a.push(x);
    var q = false, was = null;
    for (var i = 0; i < a.length; i++) {
      var pe = a[i].parentElement; if (pe && pe.closest(SKIP174c)) continue;
      var r = piece174c(a[i].nodeValue, q); q = r[1];
      if (r[0] !== a[i].nodeValue) { if (was === null) was = oldText174c(el); a[i].nodeValue = r[0]; dbg174c.cleaned++ }
    }
    /* other steps find a screen or toast by its old words (fx164f looks for «¡Listo!»): they stay in the DOM, hidden, as fx164d does */
    if (was !== null && !el.querySelector(':scope > .old174c')) { var o = D.createElement('span'); o.className = 'old164d old174c'; o.setAttribute('aria-hidden', 'true'); o.style.display = 'none'; o.textContent = ' ' + was; el.appendChild(o) }
    el.__c174c = el.textContent;
  }
  function walk174c(root) {
    if (!root) return;
    var els = new Set();
    var add = function (n) { swap174c(n); var s = scope174c(n.parentElement); if (s) els.add(s) };
    if (root.nodeType === 3) add(root);
    else if (root.nodeType === 1 || root.nodeType === 11) {
      if (root.nodeType === 1 && root.closest && root.closest('script,style')) return;
      var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), x, a = []; while ((x = w.nextNode())) a.push(x);
      for (var i = 0; i < a.length; i++) add(a[i]);
    }
    els.forEach(function (e) { try { cleanEl174c(e) } catch (_) { } });
  }
  var Q174c = new Set(), T174c = null;
  function flush174c() { T174c = null; var a = Array.from(Q174c); Q174c.clear(); for (var i = 0; i < a.length; i++) { try { if (a[i].isConnected) walk174c(a[i]) } catch (_) { } } }
  var MO174c = new MutationObserver(function (rs) {
    for (var i = 0; i < rs.length; i++) { var r = rs[i]; if (r.type === 'characterData') Q174c.add(r.target); else for (var j = 0; j < r.addedNodes.length; j++) Q174c.add(r.addedNodes[j]) }
    if (!T174c) T174c = setTimeout(flush174c, 200);
  });
  function boot174c() { try { walk174c(D.body) } catch (_) { } MO174c.observe(D.body, { childList: true, subtree: true, characterData: true }) }
  if (D.body) boot174c(); else D.addEventListener('DOMContentLoaded', boot174c);
  window.HZun174c = { clean: clean174c, walk: walk174c, dbg: dbg174c, copy: COPY174c };
})();
