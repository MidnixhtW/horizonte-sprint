/* Word ledger for Horizonte Sprint.
   Groups word forms into rough families (comí, comer, comiendo -> com), ranks them with a subtitle frequency list
   (hermitdave FrequencyWords es_50k), and records where the game first teaches each one and how often stories use it.
   Usage: node tools/vocab.js [report]   -> writes vocab/ledger.json and prints the coverage report. */
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..') + '/';
const strip = w => w.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ñ/g, 'ñ');
/* irregular forms -> family; anything not here goes through suffix stripping */
const IRR = {};
const add = (lemma, forms) => { IRR[strip(lemma)] = lemma; forms.split(' ').forEach(f => IRR[f] = lemma); };
add('ser', 'soy eres es somos son era eras eramos eran fui fuiste fue fuimos fueron sea seas sean seamos fuera fueras fueran sido siendo sere sera seran seria serian sé');
add('ir', 'voy vas va vamos van iba ibas ibamos iban vaya vayas vayan vayamos ido yendo ire ira iremos iran iria ve vete vámonos vamonos');
add('estar', 'estoy estas esta estamos estan estaba estabas estabamos estaban estuve estuvo estuvimos estuvieron este esten estado estando estare estara estaria');
add('tener', 'tengo tienes tiene tenemos tienen tenia tenias teniamos tenian tuve tuvo tuvimos tuvieron tenga tengas tengan tuviera tendre tendra tendria ten tenido teniendo');
add('hacer', 'hago haces hace hacemos hacen hacia hacian hice hizo hicimos hicieron haga hagas hagan hiciera hare hara haria haz hecho haciendo');
add('poder', 'puedo puedes puede podemos pueden podia podian pude pudo pudimos pudieron pueda puedas puedan pudiera podre podra podria podido pudiendo');
add('querer', 'quiero quieres quiere queremos quieren queria querian quise quiso quisimos quisieron quiera quieras quisiera querre querra querria querido');
add('decir', 'digo dices dice decimos dicen decia decian dije dijo dijimos dijeron diga digas digan dijera dire dira diria di dime dicho diciendo');
add('saber', 'se sabes sabe sabemos saben sabia sabian supe supo supimos supieron sepa sepas sepan supiera sabre sabra sabria sabido');
add('venir', 'vengo vienes viene venimos vienen venia venian vine vino vinimos vinieron venga vengas vengan viniera vendre vendra vendria ven venido viniendo');
add('ver', 'veo ves ve vemos ven veia veian vi vio vimos vieron vea veas vean viera vere vera veria visto viendo');
add('dar', 'doy das da damos dan daba daban di dio dimos dieron de des den diera dare dara daria dado dando');
add('haber', 'he has ha hemos han habia habian hubo hubiera haya hayas hayan habra habria hay');
add('poner', 'pongo pones pone ponemos ponen ponia puse puso pusimos pusieron ponga pongas pongan pon puesto pondre pondra pondria');
add('salir', 'salgo sales sale salimos salen salia sali salio salimos salieron salga salgas salgan sal saldre saldra saldria');
add('oir', 'oigo oyes oye oimos oyen oia oi oyo oyeron oiga oigan oyendo');
add('traer', 'traigo traes trae traemos traen traia traje trajo trajimos trajeron traiga traigan trayendo');
add('dormir', 'duermo duermes duerme dormimos duermen dormia dormi durmio durmieron duerma durmiendo');
add('pedir', 'pido pides pide pedimos piden pedia pedi pidio pidieron pida pidan pidiendo');
add('seguir', 'sigo sigues sigue seguimos siguen seguia segui siguio siguieron siga sigan siguiendo');
add('sentir', 'siento sientes siente sentimos sienten sentia senti sintio sintieron sienta sintiendo');
add('volver', 'vuelvo vuelves vuelve volvemos vuelven volvia volvi volvio volvieron vuelva vuelvan vuelto');
add('jugar', 'juego juegas juega jugamos juegan jugaba jugue jugo jugaron juegue');
add('empezar', 'empiezo empiezas empieza empezamos empiezan empezaba empece empezo empezaron empiece');
add('pensar', 'pienso piensas piensa pensamos piensan pensaba pense penso piense');
add('encontrar', 'encuentro encuentras encuentra encontramos encuentran encontre encontro encuentre');
add('contar', 'cuento cuentas cuenta contamos cuentan conte conto cuente');
add('costar', 'cuesta cuestan costo costaba');
add('llover', 'llueve llovio llovia llueva');
add('morir', 'muero muere murio murieron muerto');
add('reir', 'rio rieron rie rien reirse riendo riendose rei rei');
add('conocer', 'conozco conoces conoce conocemos conocen conocia conoci conocio conozca');
add('el', 'el la los las lo');
add('un', 'un una unos unas uno');
add('yo', 'yo me mi mis mio mia conmigo');
add('tu', 'tu tus te ti contigo tuyo tuya');
add('el_pron', 'ella ellos ellas le les se su sus');
add('nosotros', 'nosotros nosotras nos nuestro nuestra nuestros nuestras');
add('usted', 'usted ustedes');
add('este', 'esto estos estas ese esa esos esas eso aquel aquella');
const SUF = ['ábamos','íamos','aríamos','eríamos','iríamos','aremos','eremos','iremos','asteis','isteis','aron','ieron','aban','ían','aste','iste','ando','iendo','yendo','ados','idas','idos','adas','amos','emos','imos','aba','ías','ía','ará','erá','irá','aría','ería','iría','ado','ido','ada','ida','ar','er','ir','an','en','as','es','os','a','e','o','é','í','ó','io','s','mente'].map(strip).sort((a,b)=>b.length-a.length);
function fam(w) {
  w = w.toLowerCase(); const b = strip(w);
  if (IRR[b] || IRR[w]) return IRR[b] || IRR[w];
  { const e = b.replace(/(ar|er|ir|ando|iendo)((me|te|se|lo|la|le|nos)(lo|la|los|las)?|los|las|les)$/, '$1'); if (e !== b && e.length >= 4) return fam(e); }
  if (/ces$/.test(b) && b.length > 4) return b.slice(0, -3) + 'z';
  for (const s of SUF) if (b.endsWith(s) && b.length - s.length >= 3) return b.slice(0, -s.length).replace(/qu$/, 'c').replace(/gu$/, 'g').replace(/z$/, 'c');
  return b;
}
const tok = t => (String(t).match(/[A-Za-zÁÉÍÓÚáéíóúÑñÜü]+/g) || []);
const NAMES = new Set('claustro gabriel garcia marquez gabo universal colera diego merced caribe benkos bioho unesco palenque basilio america espana navidad barranquilla islas shakira super bowl cartageneros cartagenero cartagenera centenario rosario felipe samuel julio coco emily rina baye fredo tari tachi camilo carmen jairo cartagena bocagrande getsemani manga junior colombia bazurto popa caribe barranquilla medellin bogota claudia mechi santi paola valentina andres rosa lucia juan valencia transcaribe rafael nunez maria dios cristo jesus'.split(' '));
const known0 = w => NAMES.has(strip(w.toLowerCase()));

function load() {
  const h = fs.readFileSync(D + 'cur/emp.html', 'utf8');
  const re = /\{"id":"([0-9]+[A-Z])","ch":(\d+),"t":"/g; let m; const L = [];
  while ((m = re.exec(h))) { let d = 0, j = m.index, q = false; for (; j < h.length; j++) { const c = h[j]; if (q) { if (c === '\\') j++; else if (c === '"') q = false; continue; } if (c === '"') q = true; else if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } } try { L.push(JSON.parse(h.slice(m.index, j + 1))); } catch (e) {} }
  const CHLV = JSON.parse('{' + /CHLV=\{([^}]*)\}/.exec(h)[1].replace(/(\d+):/g, '"$1":') + '}');
  const EARLY = JSON.parse(/const EARLY=(\[[^\]]*\])/.exec(h)[1]);
  const LATE = JSON.parse(/const LATE=(\{[^}]*\})/.exec(h)[1]);
  const lv = l => EARLY.includes(l.id) ? 1 : (LATE[l.id] || CHLV[l.ch] || 1);
  return { L, lv };
}
function freq() {
  const r = {}; let i = 0;
  fs.readFileSync(D + 'freq/es_50k.txt', 'utf8').split('\n').forEach(line => { const w = line.split(' ')[0]; if (!w) return; i++; const f = fam(w); if (!(f in r)) r[f] = i; });
  return r;
}
function build(storiesFile) {
  const { L, lv } = load(); const FR = freq();
  const S = JSON.parse(fs.readFileSync(storiesFile || D + 'audio/stories.json', 'utf8'));
  const led = {};
  const get = (f, w) => led[f] || (led[f] = { f, ex: w, rank: FR[f] || 99999, lessonLv: null, lessons: [], storyFirst: null, storyN: 0 });
  L.forEach(l => { const v = lv(l); const ws = []; (l.cards || []).forEach(c => ws.push(...tok(c[1]))); (l.mcq || []).forEach(q => ws.push(...tok(q[1][0])));
    ws.forEach(w => { if (known0(w)) return; const e = get(fam(w), w.toLowerCase()); if (e.lessonLv == null || v < e.lessonLv) e.lessonLv = v; if (!e.lessons.includes(l.id)) e.lessons.push(l.id); }); });
  const rows = []; const seen = new Set();
  S.slice().sort((a, b) => a.lv - b.lv || S.indexOf(a) - S.indexOf(b)).forEach(x => {
    const ws = x.s.flatMap(tok); const pre = new Set((x.nw || []).flatMap(p => tok(p[0])).map(fam));
    let kn = 0; const nf = new Map();
    ws.forEach(w => { const f = fam(w); const e = get(f, w.toLowerCase()); const ok = known0(w) || seen.has(f) || (e.lessonLv != null && e.lessonLv <= x.lv) || pre.has(f);
      if (ok) kn++; else nf.set(f, (nf.get(f) || 0) + 1); });
    ws.forEach(w => { const f = fam(w); const e = get(f, w.toLowerCase()); e.storyN++; if (!e.storyFirst) e.storyFirst = x.id; seen.add(f); });
    rows.push({ id: x.id, lv: x.lv, tokens: ws.length, cov: +(kn / ws.length * 100).toFixed(1), newFam: [...nf.keys()].map(f => led[f].ex + (led[f].rank < 99999 ? '#' + led[f].rank : '')), pre: [...pre].length });
  });
  return { led, rows };
}
module.exports = { fam, tok, build, strip, IRR, SUF };
if (require.main === module) {
  const file = process.argv[2] && process.argv[2] !== 'report' ? process.argv[2] : null;
  const { led, rows } = build(file);
  fs.mkdirSync(D + 'vocab', { recursive: true });
  fs.writeFileSync(D + 'vocab/ledger.json', JSON.stringify(Object.values(led).sort((a, b) => a.rank - b.rank)));
  const byLv = {}; rows.forEach(r => (byLv[r.lv] = byLv[r.lv] || []).push(r.cov));
  rows.forEach(r => console.log(r.id, 'lv' + r.lv, r.tokens + 'w', r.cov + '%', 'new:' + r.newFam.length, r.newFam.slice(0, 14).join(' ')));
  console.log('avg coverage by level', Object.fromEntries(Object.entries(byLv).map(([k, v]) => [k, +(v.reduce((a, b) => a + b) / v.length).toFixed(1)])));
  const fams = Object.values(led); const taught = fams.filter(e => e.lessonLv != null);
  const per = {}; taught.forEach(e => per[e.lessonLv] = (per[e.lessonLv] || 0) + 1);
  console.log('families taught in lessons per level', per, 'total', taught.length);
  const gaps = fams.filter(e => e.rank <= 1000 && e.lessonLv == null && !e.storyFirst).length;
  console.log('top-1000 families never taught nor in stories:', gaps, '| top-1000 in game:', fams.filter(e => e.rank <= 1000 && (e.lessonLv != null || e.storyFirst)).length);
}
