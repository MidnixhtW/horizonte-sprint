/* Builds the game page from the pinned base and the cv builds.

   node tools/cv/chain.js [out.html]                    every build that exists -> out/cv.html
   node tools/cv/chain.js --only cv00,cv01 [out.html]   a subset, so one build can be shown alone
   node tools/cv/chain.js --release 1.57 [out.html]     ship step only: also moves the release string

   The base is out/ship_s157.html and nothing else (SHA-256 in gates.js). Builds are applied in the fixed order
   cv00, cv01, cv02, cv03a, cv03b, cv03c, cv04, cv05a, cv05b, cv06, cv07, cv08, cv09, cv10, cv11, cv12, cv13, cv14,
   whatever order they are named in. cv00 is this file with core_css.js and core_rt.js, and is always applied.

   A build is tools/cv/<id>.js exporting { patch(html, o), anchors, MARK }.
     anchors  every piece of base text the build edits. Each is in the base exactly once and no two builds overlap.
     MARK     '<meta name="<id>" content="applied">'. The chain writes it and refuses a page that carries one.
     patch    returns the edited page. It edits only through o:
       o.rep(html, anchor, replacement, label)   exactly-once replace; throws with the anchor text otherwise
       o.style(id, css)     a style block at the end of <head>
       o.early(id, code)    a script at the end of <head>, before the game's own code runs
       o.script(id, code)   a script at the end of <body>, after the game's own code
       o.voice(manifest)    recorded lines: a list, a json path, or nothing for audio/cv/<id>.json (see voz.js).
                            Not calling it at all also embeds audio/cv/<id>.json when that file exists.
       o.read(name)         text of a file in tools/cv
       o.cnt(html, text)    how many times text occurs
       o.has(id)            true when that build is part of this run
       o.log                free object, printed after the build

   The page a build sees is folded: every long base64 run (clips, music, pictures) is a short placeholder, so a
   build works on 7 MB instead of 238 MB. Placeholders are put back at the end.

   Only the chain touches </head>, </body>, the three voice tables and the release string. */
const fs = require('fs'), path = require('path');
const G = require('./gates.js'), voz = require('./voz.js');
const ROOT = path.resolve(__dirname, '../..');
const BASE = path.join(ROOT, 'out', 'ship_s157.html');
const CORE = 'cv00';
const A_HEAD = '</head>', A_BODY = '</body>', A_REL = 'HZsave150={key:K,release:"1.56"';
const OWN = [A_HEAD, A_BODY, A_REL].concat(voz.ANCHORS);
const { cnt, mark } = G;

function rep(s, a, b, label) {
  const n = cnt(s, a);
  if (n !== 1) throw new Error((label || 'chain') + ': anchor found ' + n + 'x, want 1: ' + a);
  const i = s.indexOf(a);
  return s.slice(0, i) + b + s.slice(i + a.length);
}

/* the builds that exist as tools/cv/<id>.js, in chain order */
function present() {
  return G.ORDER.filter(id => id === CORE || fs.existsSync(path.join(__dirname, id + '.js')));
}

function load(id, mods) {
  const f = path.join(__dirname, id + '.js');
  if (!(mods && mods[id]) && !fs.existsSync(f)) throw new Error('chain: no build ' + id);
  const m = (mods && mods[id]) || require(f);
  if (typeof m.patch !== 'function' || !Array.isArray(m.anchors) || m.MARK !== mark(id))
    throw new Error('chain: ' + id + ' must export patch, anchors and MARK ' + mark(id));
  return { id, m, anchors: m.anchors };
}

function build(opts) {
  opts = opts || {};
  const say = opts.quiet ? () => {} : console.log;
  const want = opts.ids && opts.ids.length ? opts.ids : present();
  for (const id of want) if (!G.ORDER.includes(id)) throw new Error('chain: unknown build ' + id);
  const ids = G.ORDER.filter(id => id === CORE || want.includes(id));
  const steps = ids.filter(id => id !== CORE).map(id => load(id, opts.mods));

  const buf = fs.readFileSync(opts.base || BASE);
  G.base(buf);
  const base = buf.toString('utf8');
  G.fresh(base);
  const { lean, store } = G.fold(base);
  let html = lean;

  /* before any edit: every anchor of every build is in the base once, and no two builds overlap */
  G.once(html, OWN, 'chain');
  for (const s of steps) G.once(html, s.anchors, s.id);
  G.apart(html, steps);

  const styles = [], early = [], late = [], lines = [], embedded = [];
  const put = (list, kind) => (id, text) => {
    if (typeof text !== 'string' || !text.trim()) throw new Error(id + ': empty ' + kind);
    if (/<\/(script|style)/i.test(text)) throw new Error(id + ': ' + kind + ' text holds a closing tag');
    list.push([id, text]); embedded.push([id, text]);
  };
  put(styles, 'style')(CORE, require('./core_css.js'));
  put(early, 'script')(CORE, fs.readFileSync(path.join(__dirname, 'core_rt.js'), 'utf8'));

  steps.forEach((s, k) => {
    const id = s.id; let spoke = false;
    const o = {
      id, log: {}, cnt, root: ROOT,
      rep: (page, a, b, label) => rep(page, a, b, id + (label ? ' ' + label : '')),
      style: (i, css) => put(styles, 'style')(i || id, css),
      early: (i, code) => put(early, 'script')(i || id, code),
      script: (i, code) => put(late, 'script')(i || id, code),
      voice: (manifest, dir) => { spoke = true; lines.push(...voz.read(id, manifest, dir)) },
      read: name => fs.readFileSync(path.join(__dirname, name), 'utf8'),
      has: other => ids.includes(other)
    };
    const r = s.m.patch(html, o);
    html = typeof r === 'string' ? r : r && r.html;
    if (typeof html !== 'string') throw new Error(id + ' returned no page');
    if (html.includes(s.m.MARK)) throw new Error(id + ' wrote its own mark; the chain does that');
    if (!spoke) lines.push(...voz.read(id));
    /* after each build: the chain's anchors and those of the builds still to come are untouched */
    G.once(html, OWN, id + ' broke a chain anchor');
    for (const later of steps.slice(k + 1)) G.once(html, later.anchors, id + ' broke an anchor of ' + later.id);
    say(id + ' ok ' + JSON.stringify(o.log));
  });

  /* banned calls: only the runtime text the builds embed is read, never an anchor */
  const bad = [], allow = {};
  for (const id of ids) for (const f of [id + '_rt.js'].concat(id === CORE ? ['core_rt.js', 'core_css.js'] : [])) {
    const p = path.join(__dirname, f);
    if (fs.existsSync(p)) bad.push(...G.banned(fs.readFileSync(p, 'utf8'), f));
  }
  for (const [id, text] of embedded) {
    bad.push(...G.banned(text, id));
    if (id === 'cv08') allow.speechSynthesis = (allow.speechSynthesis || 0) + (text.match(/\bspeechSynthesis\b/g) || []).length;
  }
  if (bad.length) throw new Error('chain: ' + [...new Set(bad)].join('; '));

  const vlog = {};
  html = voz.embed(html, lines, { log: vlog });
  if (lines.length) say('voz ok ' + JSON.stringify(vlog));

  const names = new Set();
  const tags = (list, kind) => list.map(([id, text]) => {
    let name = id; for (let n = 2; names.has(kind + name); n++) name = id + '-' + n;
    names.add(kind + name);
    return kind === 'css' ? '<style id="hz-' + name + '-css">\n' + text + '\n</style>\n' : '<script id="hz-' + name + '-' + kind + '">\n' + text + '\n</script>\n';
  }).join('');
  html = rep(html, A_HEAD, ids.map(mark).join('\n') + '\n' + tags(styles, 'css') + tags(early, 'early') + A_HEAD);
  if (late.length) html = rep(html, A_BODY, tags(late, 'rt') + A_BODY);
  if (opts.release) {
    if (!/^\d+\.\d+$/.test(opts.release)) throw new Error('chain: odd release ' + opts.release);
    html = rep(html, A_REL, A_REL.replace('1.56', opts.release));
  }

  /* gates on the finished page */
  G.gained(lean, html, allow);
  const res = G.page(html), failed = res.filter(r => !r.ok);
  for (const r of res) say((r.ok ? 'gate ok   ' : 'gate FAIL ') + r.gate + ': ' + r.note);
  if (failed.length) throw new Error('chain: ' + failed.map(r => r.gate + ' (' + r.note + ')').join('; '));

  const done = G.unfold(html, store);
  if (done.lost) throw new Error('chain: ' + done.lost + ' embedded file(s) were dropped by a build');
  const out = path.resolve(opts.out || path.join(ROOT, 'out', 'cv.html'));
  if (path.resolve(opts.base || BASE) === out) throw new Error('chain: the output would overwrite the base');
  if (!opts.dry) fs.writeFileSync(out, done.html);
  say((opts.dry ? 'CHECKED ' : 'BUILT ') + out + ' [' + ids.join(' ') + '] ' + buf.length + ' -> ' + Buffer.byteLength(done.html) + ' bytes');
  return { out, ids, html: opts.keep ? done.html : undefined, voice: vlog, gates: res };
}

module.exports = { build, rep, cnt, present, mark, BASE, ROOT, CORE, OWN };

if (require.main === module) {
  const a = process.argv.slice(2), o = { ids: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--only') o.ids.push(...String(a[++i] || '').split(',').filter(Boolean));
    else if (/^--only=/.test(a[i])) o.ids.push(...a[i].slice(7).split(',').filter(Boolean));
    else if (a[i] === '--release') o.release = a[++i];
    else if (a[i] === '--dry') o.dry = true;
    else if (/\.html$/i.test(a[i])) o.out = a[i];
    else { console.error('chain: unknown argument ' + a[i]); process.exit(2) }
  }
  if (a.includes('--only') && !o.ids.length) o.ids = [CORE];
  try { build(o) } catch (e) { console.error('FAIL ' + e.message); process.exit(1) }
}
