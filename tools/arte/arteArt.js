/* arteArt: the art mechanics of the painted town (Arte layer). Runtime: tools/arte/arteArt_rt.js; data: tools/arte/art/cast.json and the sheets
   next to it (<sheet>.webp + <sheet>.json, made by cutsheet.py). Any sheet may be missing: the step builds and the stand-ins of cast.json are used.
   A  cast: every townsperson has their own body and portrait; an unknown id gets a nameless neighbour in its own colours, never another person
   B  motion: 4x4 walk sheets for the player and Emily (map, rooms, companion); single paintings step, turn and breathe in code
   C  depth: who is past a house's south or east wall is drawn in front; a covered player shows an outline and the wall or tree thins out;
      camera and player share one unrounded position; whoever is spoken to turns to the player
   D  speed: ground painted once in 8x8 plots, shadows, veil, recolours and outlines cached, one reused draw list
   Anchors through rep() / cut() exactly once inside the layer's own script. Refuses to apply twice. Exports patch(s, opts).
   opts.sheets === false builds with the atlases already in the page. Usage: node tools/arte/arteArt.js in.html out.html */
const fs = require('fs'), path = require('path');
const MARK = '<meta name="arteArt" content="applied">';
const ART = path.join(__dirname, 'art');
const fail = m => { throw new Error('arteArt: ' + m) };
const cnt = (s, a) => s.split(a).length - 1;
function rep(s, a, b) { const k = cnt(s, a); if (k !== 1) fail('anchor matched ' + k + 'x (want 1): ' + a.slice(0, 90)); const i = s.indexOf(a); return s.slice(0, i) + b + s.slice(i + a.length) }
/* everything from a up to (not including) b */
function cut(s, a, b, put, size) {
  if (cnt(s, a) !== 1 || cnt(s, b) !== 1) fail('cut anchors matched ' + cnt(s, a) + 'x / ' + cnt(s, b) + 'x: ' + a.slice(0, 60));
  const i = s.indexOf(a), j = s.indexOf(b); if (j < i) fail('cut anchors out of order: ' + a.slice(0, 60));
  if (j - i !== size) fail('the code from "' + a.slice(0, 40) + '" is ' + (j - i) + ' long, expected ' + size + ': an earlier step changed it');
  return s.slice(0, i) + put + s.slice(j)
}
function runtime() {
  const out = {}; let k = null;
  for (const l of fs.readFileSync(path.join(__dirname, 'arteArt_rt.js'), 'utf8').split('\n')) { const m = /^\/\/@@ (\w+)$/.exec(l); if (m) out[k = m[1]] = ''; else if (k) out[k] += l + '\n' }
  return out
}
/* the sheets that exist: {name: {src, rects, tall?, foot?}} */
function sheets(dir) {
  const out = {}; if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).sort()) {
    if (!/\.webp$/.test(f)) continue; const k = f.slice(0, -5), j = path.join(dir, k + '.json'); if (!fs.existsSync(j)) fail(f + ' has no ' + k + '.json');
    const d = JSON.parse(fs.readFileSync(j, 'utf8')), b = fs.readFileSync(path.join(dir, f));
    if (b.toString('latin1', 0, 4) !== 'RIFF' || !d.rects || !Object.keys(d.rects).length) fail(k + ' is not a cut sheet');
    out[k] = Object.assign({ src: 'data:image/webp;base64,' + b.toString('base64') }, d)
  }
  return out
}
/* cast.json against the paintings that are there: first match wins */
function cast(conf, have) {
  const pick = list => { for (const ref of list || []) { const [k, id] = ref.split(':'), a = have[k]; if (!a) continue; if (id) { if (a.rects[id]) return ref } else return k + ':' + Object.keys(a.rects)[0] } return null };
  const stand = q => { const s = q.standin; return s && { body: 'characters:' + s.from, portrait: 'portraits:' + s.from, tint: { cloth: conf.cloth[s.from], hue: s.hue, skin: s.skin || 1 } } };
  const ids = {}, missing = [];
  for (const [id, q] of Object.entries(conf.ids)) {
    const b = pick(q.body), p = pick(q.portrait), w = (q.walk || []).find(k => have[k]), s = stand(q), c = {};
    if (!b || !p) missing.push(id);
    /* body and portrait come from the same source, so nobody has one face on the map and another in the talk */
    if (s && (!b || !p)) Object.assign(c, s); else { if (!b || !p) fail('nothing to draw ' + id + ' with'); c.body = b; c.portrait = p; const t = have[b.split(':')[0]].tall; if (t && t[b.split(':')[1]]) c.tall = t[b.split(':')[1]]; if (s) c.spare = s }
    if (w) c.walk = w; ids[id] = c
  }
  const g = conf.guest, body = pick(g.body), who = body.split(':')[1];
  return { cast: { ids, guest: { body, portrait: pick(g.portrait.filter(p => p.endsWith(':' + who))) || pick(g.portrait), cloth: g.cloth[who] } }, missing }
}
function patch(s, opts = {}) {
  if (s.includes(MARK)) fail('already applied');
  const R = runtime(), conf = JSON.parse(fs.readFileSync(path.join(ART, 'cast.json'), 'utf8')), add = opts.sheets === false ? {} : sheets(opts.dir || ART);
  for (const k in R) if (/Math\.random|\bfetch\s*\(|XMLHttpRequest|<\/script/i.test(R[k])) fail('chance, network or a script end in ' + k);
  const open = '<script id="arte-runtime">', i = s.indexOf(open); if (cnt(s, open) !== 1) fail('no single arte-runtime script');
  const head = 'window.HZArteAssets=', a = s.indexOf(head, i), n = s.indexOf('\n', a), end = s.indexOf('</script>', n); if (a < i || n < a || end < n) fail('the atlas line is not where it was');
  const rects = {}; for (const m of s.slice(a, n).matchAll(/"(\w+)":\{"src":"[^"]*","rects":(\{[^}]*\})/g)) rects[m[1]] = { rects: JSON.parse(m[2]) };
  if (!rects.characters || !rects.portraits || !rects.direction) fail('the page atlases were not read');
  for (const k in add) if (rects[k]) fail('sheet name already used in the page: ' + k);
  const C = cast(conf, Object.assign({}, rects, add));
  let x = s.slice(n, end);
  x = rep(x, '\n/* Horizonte Sprint · Arte', (Object.keys(add).length ? '\nObject.assign(window.HZArteAssets,' + JSON.stringify(add) + ');' : '') + '\nwindow.HZArteCast=' + JSON.stringify(C.cast) + ';\n/* Horizonte Sprint · Arte');
  x = rep(x, 'const pt=A.point,poly', 'const pt=(cam,x,y,z=0)=>[half(cam.x+(x-y)*HW),half(cam.y+(x+y)*HH-z)],poly');
  x = rep(x, 'const get=(sheet,id)=>{let r=assets[sheet]?.rects?.[id],im=sheets[sheet];return im&&r?{im,r}:null};',
    'const kept=new Map(),get=(sheet,id)=>{const im=sheets[sheet];if(!im)return null;let m=kept.get(sheet);if(!m||m.im!==im)kept.set(sheet,m={im,z:{}});const z=m.z[id];if(z)return z;const r=assets[sheet]?.rects?.[id];return r?m.z[id]={im,r}:null};');
  x = rep(x, 'if(!z)return false;let [sx,sy,sw,sh]=z.r;g.save()', 'if(!z)return false;if(hiding)cover(z,shapeOf(sheet,id,z),x,y,w,h,flip,true);let [sx,sy,sw,sh]=z.r;g.save()');
  x = cut(x, 'function shadow(g,x,y,rx,ry,a=.24)', 'function tex(', R.shadow, 306);
  x = cut(x, 'const chars={boone:', 'const buildings={', R.core + R.character, 939);
  x = cut(x, 'function building(g,cam,b,near,t)', 'function focusHalo(', R.building, 1187);
  x = cut(x, 'function ambiance(', 'function light(', R.ambiance, 391);
  x = cut(x, ' const jobs=[];for(const o of objects', ' if(night){g.fillStyle="#15223c46"', R.roomjobs, 286);
  x = cut(x, 'let camSmooth=null;', ' if(opts.target) {', R.ground + R.world, 2676);
  x = cut(x, 'function portrait(canvas,id)', 'function paintPortraits(', R.portrait, 565);
  /* a door's name stands above the player's head, not across the body */
  x = rep(x, 'n.kind==="building"?16:49', 'n.kind==="building"?60:49');
  x = rep(x, 'window.HZArte={room,world,portrait,paintPortraits,', 'window.HZArte={room,world,portrait,paintPortraits,face,');
  x = rep(x, 'loaded++;tiles.clear()}', 'loaded++;forget()}');
  x = rep(x, 'debug:{get,', 'debug:{person,look,walk,motion,state:()=>({hidden:hidden(),show:body.show,at:[body.x,body.y],spoken,cam:camSmooth,moves,used}),get,');
  new Function(x);
  s = s.slice(0, n) + x + s.slice(end);
  s = rep(s, 'function meet(id){if(isPriority(id)', 'function meet(id){window.HZArte?.face?.(id);if(isPriority(id)');
  s = rep(s, '</head>', MARK + '\n</head>');
  patch.report = { sheets: Object.keys(add), standins: C.missing };
  return s
}
module.exports = { patch, MARK, cast, sheets };
if (require.main === module) {
  const [f, o] = process.argv.slice(2); if (!f || !o) fail('usage: node tools/arte/arteArt.js in.html out.html');
  const s = fs.readFileSync(f, 'utf8'), r = patch(s, { sheets: process.argv.includes('--plain') ? false : undefined }); fs.writeFileSync(o, r);
  console.log('arteArt ok: sheets ' + (patch.report.sheets.join(' ') || 'none') + '; stand-ins ' + (patch.report.standins.join(' ') || 'none') + '; ' + s.length + ' -> ' + r.length)
}
