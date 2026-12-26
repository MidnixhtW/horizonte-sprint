/* fx177a (s177 algorithm upgrades): frequency-ranked new-phrase queue for La Campaña. Late step, after un174d.
   Before: each course day brought a fixed hand-written say / listen list (data/mi_espanol.json days[]), in syllabus order; the
   phrase «freq» tags and the es_50k list were read by nothing at runtime. After: inside each week, on the days the player has not
   reached, the same phrases are re-dealt over the same slots by coverage gain per new word family (greedy set cover, i+1 tier);
   see the header of tools/fx177a_rt.js for the rule, the deadlines and the save record.
   Build time:
     1  The lexicon: every phrase -> its word families (tools/vocab.js fam(), names left out), every family -> its share of the
        es_50k token mass (freq/es_50k.txt). Only families the course uses are embedded.
     2  Deadlines: a phrase that the authored content of day m uses (that day's tree reply, curveball and ask-back exactly as
        p122 treeTurns() picks them, the day's story lines, «quotes» in the Emily card and in the weekly mission) and that is
        taught on day <= m may not move after day m. Rescue-kit lines never move later.
     3  window.HZlex177a and the runtime go in right after the course data script (mi124), before fx125, so fx164b's ORIG
        snapshot and every other reader see the new order. One anchor through rep(), exactly once.
   Refuses to apply twice. Exports patch(s), lex177a(data), deadlines177a(data). Usage: node tools/fx177a.js [page.html] (default cur/emp.html) */
const fs = require('fs'), path = require('path');
const V = require('./vocab.js');
const ROOT = path.join(__dirname, '..');
const MARK = '<meta name="fx177a" content="applied">';
const RT = fs.readFileSync(path.join(__dirname, 'fx177a_rt.js'), 'utf8');
const ANCHOR = '</script>\n<script id="fx125">';
const NAMES = new Set(('claustro gabriel garcia marquez gabo universal colera diego merced caribe benkos bioho unesco palenque basilio america espana navidad barranquilla islas shakira super bowl cartageneros cartagenero cartagenera centenario rosario felipe samuel julio coco emily rina baye fredo tari tachi camilo carmen jairo cartagena bocagrande getsemani manga junior colombia bazurto popa medellin bogota claudia mechi santi paola valentina andres rosa lucia juan valencia transcaribe rafael nunez maria dios cristo jesus florida georgia texas italia florencia libano roma pisa miami').split(' '));
const NORM = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:«»"()]/g, ' ').replace(/\s+/g, ' ').trim();
const clean = es => String(es || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const words = es => V.tok(clean(es).replace(/\[[^\]]*\]/g, ' ')).filter(w => !NAMES.has(V.strip(w.toLowerCase())));
function rel(f) { return path.join(ROOT, f) }

let FREQ = null;
function freq() {
  if (FREQ) return FREQ;
  const mass = {}, rank = {}, form = {}; let tot = 0, i = 0;
  fs.readFileSync(rel('freq/es_50k.txt'), 'utf8').split('\n').forEach(line => {
    const [w, c] = line.trim().split(' '); if (!w) return; i++; const n = +c || 0; tot += n;
    const f = V.fam(w); mass[f] = (mass[f] || 0) + n; if (!(f in rank)) rank[f] = i; form[w] = i; });
  FREQ = { mass, rank, form, tot }; return FREQ;
}
/* {fams:[name], w:[weight], r:[rank], f:{id:[idx]}} */
function lex177a(d) {
  const Q = freq(), idx = {}, fams = [], w = [], r = [], f = {};
  d.phrases.forEach(p => {
    const s = [...new Set(words(p.es).map(x => V.fam(x)))];
    f[p.id] = s.map(fm => { if (!(fm in idx)) { idx[fm] = fams.length; fams.push(fm); w.push(+((Q.mass[fm] || 0) / Q.tot).toPrecision(4)); r.push(Q.rank[fm] || 99999) } return idx[fm] }); });
  return { fams, w, r, f };
}
/* replicates p122 treeOf / qTurn / cbTurn / abTurn picks and storySched for day n */
const DINNER = ['t01', 't06', 't05', 't04', 't03', 't08', 't09', 't07', 't02', 't10'];
function usesOf(d, n) {
  const r = d.days[n - 1], out = [], tb = id => d.trees.find(t => t.id === id), wk = r.week;
  const t = r.tree === 'all' ? null : tb(r.tree);
  if (r.tree === 'all') {
    DINNER.forEach((id, k) => { const T = tb(id); if (!T) return; const i = k % T.questions.length, q = T.questions[i]; out.push(q.answers[(n + i) % q.answers.length].es) });
    const t1 = tb('t10') || tb('t01'); if (n >= 4 && t1 && t1.curveballs.length) out.push(t1.curveballs[n % t1.curveballs.length].move.es);
    const ab = (tb('t01') || {}).ask_back || []; if (wk >= 2 && ab.length) out.push(ab[n % ab.length].es);
  } else if (t) {
    t.questions.forEach((q, i) => out.push(q.answers[(n + i) % q.answers.length].es));
    if (n >= 4 && t.curveballs.length) out.push(t.curveballs[n % t.curveballs.length].move.es);
    if (wk >= 2 && (t.ask_back || []).length) out.push(t.ask_back[n % t.ask_back.length].es);
  }
  if (r.story && r.story !== 'any') String(r.story).split(',').map(s => s.trim()).filter(Boolean).forEach(x => {
    const [id, v] = x.split(':'), so = d.stories.find(s => s.id === id); if (!so) return;
    const ver = v === '25' ? 'day25' : v === '7' ? 'day7' : (n >= 25 ? 'day25' : 'day7'); (so[ver].es || []).forEach(l => out.push(l)) });
  quotes(r.emily_card).forEach(x => out.push(x));
  return out;
}
const quotes = s => (String(s || '').match(/«([^»]+)»/g) || []).map(x => x.slice(1, -1));
function deadlines177a(d) {
  const by = {}, day = {}; d.phrases.forEach(p => { by[NORM(clean(p.es))] = p.id });
  d.days.forEach(r => (r.say || []).concat(r.listen || []).forEach(id => day[id] = r.day));
  const dl = {}, why = {};
  const set = (id, m, w) => { if (day[id] == null || day[id] > m) return; if (dl[id] == null || m < dl[id]) { dl[id] = m; why[id] = w } };
  d.phrases.forEach(p => { if (p.rescue_kit && day[p.id] != null) set(p.id, day[p.id], 'rescue') });
  /* the mission of a week is due on its first mission_due day */
  const due = {}; d.days.forEach(r => { if (r.mission_due && !due[r.week]) due[r.week] = r.day });
  for (let n = 1; n <= d.days.length; n++) {
    const r = d.days[n - 1], uses = usesOf(d, n);
    if (due[r.week] === n && d.missions) quotes(d.missions[String(r.week)]).forEach(x => uses.push(x));
    uses.forEach(es => { const id = by[NORM(clean(es))]; if (id) set(id, n, 'd' + n) });
  }
  /* review fix: family calls (p122 passTurns / famTurns162, fx168f) reuse any tree already met (tree.day <= n) on day n >= 4, with
     the reply qTurn picks for n, plus those trees' curveball moves. A line taught by then keeps its «Dilo en voz alta» gate there. */
  for (let n = 4; n <= d.days.length; n++) (d.trees || []).forEach(t => { if (!(t.day <= n)) return;
    (t.questions || []).forEach((q, i) => { const A = q.answers || []; if (!A.length) return; const id = by[NORM(clean(A[(n + i) % A.length].es))]; if (id) set(id, n, 'call' + n) });
    (t.curveballs || []).forEach(c => { const id = c && c.move && by[NORM(clean(c.move.es))]; if (id) set(id, n, 'call' + n) }); });
  return { dl, why };
}
/* fx164b's day-1 rewrite: the runtime copies its lists; they must still be the ones in tools/fx164b_rt.js */
const RTM = require('./fx177a_rt.js');
function fx164bCheck() {
  const src = fs.readFileSync(path.join(__dirname, 'fx164b_rt.js'), 'utf8'), D = RTM.D1_177a, q = a => a.map(x => '"' + x + '"').join(',');
  const want = ['const D1_164b={p1say:[' + q(D.slice(0, 7)) + '],p1hear:[' + q(D.slice(10, 11)) + '],p2say:[' + q(D.slice(7, 10)) + '],p2hear:[' + q(D.slice(11)) + '],',
    'moved:{' + Object.keys(RTM.MOVED_177a).map(k => k + ':' + RTM.MOVED_177a[k]).join(',') + '}};', 'r1.say.join()!=="' + RTM.S125D1_177a + '"', 'r6.say=r6.say.filter(x=>x!=="p087")'];
  const miss = want.filter(w => !src.includes(w)); if (miss.length) throw new Error('fx177a: fx164b day-1 rewrite changed, update D1_177a / MOVED_177a: ' + miss[0].slice(0, 80));
  const m = /const NEWP164b=\{id:"p164a",en:"[^"]*",es:"([^"]+)"/.exec(src); if (!m) throw new Error('fx177a: fx164b p164a not found');
  return { es164a: m[1] };
}
function lexFor(d) {
  const L = lex177a(d), D = deadlines177a(d), k = fx164bCheck(), Q = freq();
  /* p164a «¿Cómo estás?» is added by fx164b at runtime: give it its families too */
  const idx = {}; L.fams.forEach((f, i) => idx[f] = i);
  L.f.p164a = [...new Set(words(k.es164a).map(x => V.fam(x)))].map(fm => { if (!(fm in idx)) { idx[fm] = L.fams.length; L.fams.push(fm); L.w.push(+((Q.mass[fm] || 0) / Q.tot).toPrecision(4)); L.r.push(Q.rank[fm] || 99999) } return idx[fm] });
  return { w: L.w, f: L.f, dl: D.dl } }
function rep(s, a, b, n) {
  const k = s.split(a).length - 1;
  if (k !== (n || 1)) throw new Error('fx177a: anchor matched ' + k + 'x (want ' + (n || 1) + '): ' + a.slice(0, 90));
  return s.split(a).join(b);
}
function patch(s, data) {
  if (s.includes(MARK) || s.includes('<script id="fx177a_rt">')) throw new Error('fx177a already applied');
  if (!s.includes('<script id="mi124">')) throw new Error('fx177a: no course data script (mi124)');
  const d = data || JSON.parse(fs.readFileSync(rel('data/mi_espanol.json'), 'utf8'));
  const lex = lexFor(d);
  const js = ('window.HZlex177a=' + JSON.stringify(lex) + ';').replace(/<\/script/gi, '<\\/script');
  const rt = RT.replace(/<\/script/gi, '<\\/script');
  new Function(js); new Function(rt);
  /* the runtime must run after mi124 and before fx125: check the anchor sits right after the data script */
  const i = s.indexOf('<script id="mi124">'), j = s.indexOf(ANCHOR);
  if (j < i || s.slice(i + 1, j).includes('<script')) throw new Error('fx177a: fx125 does not follow mi124 directly');
  s = rep(s, ANCHOR, '</script>\n<script id="fx177a_lex">' + js + '</script>\n<script id="fx177a_rt">\n' + rt + '\n</script>\n<script id="fx125">');
  const h = s.indexOf('</head>'); if (h < 0) throw new Error('fx177a: no </head>');
  patch.last = { fams: lex.w.length, phrases: Object.keys(lex.f).length, deadlines: Object.keys(lex.dl).length };
  return s.slice(0, h) + MARK + '\n' + s.slice(h);
}
module.exports = { patch, lex177a, deadlines177a, lexFor, usesOf, words, NORM, clean, freq, MARK, ANCHOR };
if (require.main === module) {
  const f = process.argv[2] || 'cur/emp.html';
  const s = fs.readFileSync(f, 'utf8');
  const o = patch(s);
  fs.writeFileSync(f, o); console.log('fx177a ok: ' + JSON.stringify(patch.last) + '; ' + s.length + ' -> ' + o.length);
}
