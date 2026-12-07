/* Builds wrong-answer explanations (EXPL) and hand-picked flashcard distractors (CARDW). */
const C = require('./loadchr.js')();
const PERS = C.PERS, TENSES = ['pres', 'pret', 'imp', 'fut', 'cond', 'subj'];
const TNAME = { pres: 'present', pret: 'preterite', imp: 'imperfect', fut: 'future', cond: 'conditional', subj: 'present subjunctive' };
const TMEAN = {
  pres: 'present tense (happens now or regularly)',
  pret: 'preterite (a finished action at a set point in the past)',
  imp: 'imperfect ("was ___ing" or "used to", background and habits in the past)',
  fut: 'future ("will")',
  cond: 'conditional ("would")',
  subj: 'present subjunctive (used after que with wishes, needs, doubt, or feelings)'
};
const NAMEMAP = { present: 'pres', preterite: 'pret', imperfect: 'imp', future: 'fut', conditional: 'cond', 'present subjunctive': 'subj' };
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const norm = s => s.toLowerCase().replace(/[¡!¿?.,«»"]/g, '').trim();

/* Extra verbs used by new lessons, added to the conjugator */
Object.assign(C.VERBS, require('./extraverbs.js'));

/* reverse form index: form -> [{inf,t,p}] */
const FORMS = {};
const addF = (f, o) => { const k = f.toLowerCase(); (FORMS[k] = FORMS[k] || []).push(o); };
for (const inf of Object.keys(C.VERBS)) {
  for (const t of TENSES) for (let p = 0; p < 5; p++) { try { const f = C.conj(inf, t, p); if (f) addF(f, { inf, t, p }); } catch (e) { } }
  addF(inf, { inf, t: 'inf' });
  const st = inf.slice(0, -2), ty = inf.slice(-2);
  addF(ty === 'ar' ? st + 'ando' : (/[aeo]$/.test(st) ? st + 'yendo' : st + 'iendo'), { inf, t: 'ger' });
  addF(ty === 'ar' ? st + 'ado' : st + 'ido', { inf, t: 'part' });
}
const EN = inf => (C.VERBS[inf] || {}).en || '';

/* glossary es<->en */
const ES2EN = {}, EN2ES = {};
const gl = (es, en) => { if (!es || !en) return; es = es.trim(); en = en.trim(); if (!ES2EN[norm(es)]) ES2EN[norm(es)] = en; if (!EN2ES[norm(en)]) EN2ES[norm(en)] = es; };
C.VOCAB.forEach(v => gl(v.es, v.en)); C.PHRASES.forEach(v => gl(v.es, v.en)); C.SENT.forEach(v => gl(v.es, v.en));
function harvest(L) {
  for (const l of L) {
    for (const [q, a] of l.cards) {
      let m;
      if ((m = q.match(/^«(.+)» means\?$/))) gl(m[1], a);
      else if ((m = q.match(/^Say it in Spanish: "(.+)"$/))) gl(a, m[1]);
      else if ((m = q.match(/^"(.+)" in Colombian Spanish\?$/))) gl(a, m[1]);
    }
    for (const [q, o] of l.mcq) {
      let m;
      if ((m = q.match(/^What does «(.+)» mean\?$/))) gl(m[1], o[0]);
      else if ((m = q.match(/^How do you say "(.+)"\?$/))) gl(o[0], m[1]);
      else if ((m = q.match(/^What does this mean\? «(.+)»$/))) gl(m[1], o[0]);
    }
  }
}
const enOf = es => ES2EN[norm(es)] || ES2EN[norm(es.replace(/^(el|la|los|las) /i, ''))];
const esOf = en => EN2ES[norm(en)];

/* function words */
const WORD = {
  el: 'the masculine singular article', la: 'feminine singular (the article "la", or the object pronoun "her / it")', los: 'masculine plural (the article "los", or the object pronoun "them")', las: 'feminine plural (the article "las", or the object pronoun "them")',
  un: 'the masculine "a"', una: 'the feminine "a"', unos: 'masculine "some"', unas: 'feminine "some"',
  lo: 'the direct object pronoun for a masculine thing or person ("it / him")', le: 'the indirect object pronoun ("to him / to her / to you")', les: 'the plural indirect object pronoun ("to them")',
  se: 'the reflexive pronoun, or what le/les turns into before lo/la', me: '"me / to me"', te: '"you / to you" (tú)', nos: '"us / to us"',
  hay: '"there is / there are"', ha: 'haber for él/ella ("has")', has: 'haber for tú ("have")', he: 'haber for yo ("I have")',
  por: 'por (cause, through, exchange, duration, "per")', para: 'para (purpose, destination, deadline, recipient)', a: '"to / at"', de: '"of / from"', en: '"in / on / at"', con: '"with"',
  que: '"that / than"', como: '"like / as"', muy: '"very"', más: '"more"', menos: '"less"', tan: '"so / as" (used with como)', mejor: '"better"', peor: '"worse"',
  tú: 'informal "you", for friends and people your age', usted: 'formal "you", for elders, in-laws, and strangers', ustedes: 'plural "you" (all plural "you" in Colombia)', vosotros: 'the Spain-only plural "you", not used in Colombia', vos: '"vos", a regional "you" (used in Medellín among friends, but not with elders)',
  mi: '"my" for one thing', mis: '"my" for plural things', tu: '"your" (tú) for one thing', tus: '"your" for plural things', su: '"his / her / your (usted) / their" for one thing', sus: '"his / her / their" for plural things',
  'mío': 'the stand-alone "mine" (masculine), used after the noun or on its own: es mío', 'mía': 'the stand-alone "mine" (feminine), used after the noun or on its own: es mía',
  nosotros: 'the subject pronoun "we". After gustar you need the object pronoun nos', yo: 'the subject pronoun "I"', 'él': 'the subject pronoun "he"', ella: 'the subject pronoun "she"',
  'más bueno': 'not standard for "better" (bueno has its own comparative: mejor)', 'más mejor': 'a double comparative, which Spanish doesn\'t allow'
};
const DESC_EXTRA = {
  ser: 'ser, used for identity, origin, time, and what something is made of', estar: 'estar, used for states, feelings, location, and actions in progress',
  tener: 'tener ("to have"), used for age and set phrases like tener hambre', ir: 'ir ("to go")'
};

function describeForm(w) {
  const k = w.toLowerCase().trim();
  if (WORD[k]) return '«' + w + '» is ' + WORD[k] + '.';
  const f = FORMS[k];
  if (f && f.length) {
    const o = f[0];
    if (o.t === 'inf') return '«' + w + '» is the infinitive (' + EN(o.inf) + '), the unconjugated form.';
    if (o.t === 'ger') return '«' + w + '» is the gerund of ' + o.inf + ' ("-ing"). It goes after estar.';
    if (o.t === 'part') return '«' + w + '» is the past participle of ' + o.inf + '. It goes after haber (he, ha, has).';
    const base = DESC_EXTRA[o.inf] ? 'a form of ' + DESC_EXTRA[o.inf] : o.inf + ' (' + EN(o.inf) + ')';
    return '«' + w + '» is ' + base + ' (' + TNAME[o.t] + ', ' + PERS[o.p] + ').';
  }
  return null;
}

/* tense clues */
const CLUES = [
  [/\b(ayer|anoche|la semana pasada|el (sábado|domingo|lunes|año|mes) pasado|en 20\d\d|de repente|por fin|una vez|tres veces|dos veces|esta mañana)\b/i, 'pret'],
  [/\b(antes|siempre|en esa época|hace años|a menudo|cuando era niñ[oa]|de niñ[oa]|de pequeñ[oa]s?|todos los veranos|cada (mañana|día|domingo)|mientras)\b/i, 'imp'],
  [/\b(todos los días|normalmente|los fines de semana|ahora|hoy|los domingos)\b/i, 'pres'],
  [/\b(mañana|la próxima semana|el año que viene|el próximo)\b/i, 'fut'],
  [/\b(con más dinero|con más tiempo|en ese caso|si tuviera|si fuera|si pudiera)\b/i, 'cond'],
  [/\b(quiere que|quiero que|es importante que|ojalá|espero que|necesito que|para que|antes de que|no creo que|dudo que|cuando .* termine)\b/i, 'subj']
];
function clueIn(q) { for (const [re, t] of CLUES) { const m = q.match(re); if (m) return { t, w: m[0] }; } return null; }

function subjectWord(p) { return ['yo', 'tú', 'él/ella/usted', 'nosotros', 'ellos/ustedes'][p]; }

/* explain one wrong option for a verb item */
function explainVerb(q, ans, wrong, why, inf) {
  const wf = (FORMS[wrong.toLowerCase()] || []).filter(o => !inf || o.inf === inf);
  const af = (FORMS[ans.toLowerCase()] || []).filter(o => !inf || o.inf === inf);
  if (!wf.length || !af.length) return null;
  // prefer an interpretation of the wrong form that shares the answer's person or tense
  const a = af[0];
  if (!inf && wf.every(o => o.inf !== a.inf)) { const d = describeForm(wrong); return d ? d + (why ? ' ' + why : '') : null; }
  const w = wf.find(o => o.t === a.t) || wf.find(o => o.p === a.p) || wf[0];
  if (w.t === 'inf') return '«' + wrong + '» is the infinitive. The blank needs a conjugated verb: «' + ans + '».';
  if (w.t === 'ger') return '«' + wrong + '» is the gerund ("-ing"), which only works after estar. Here you need «' + ans + '».';
  if (w.t === 'part') return '«' + wrong + '» is the past participle, which needs haber in front of it. Here you need «' + ans + '».';
  if (a.t && TENSES.includes(a.t) && w.t === a.t && w.p !== a.p)
    return 'Right tense, wrong person. «' + wrong + '» is the ' + subjectWord(w.p) + ' form. This sentence needs ' + subjectWord(a.p) + ': «' + ans + '».';
  if (TENSES.includes(w.t)) {
    const clue = clueIn(q);
    let s = '«' + wrong + '» is the ' + TMEAN[w.t] + (w.p !== a.p ? ', and it\'s the ' + subjectWord(w.p) + ' form' : '') + '.';
    if (clue && clue.t === a.t) s += ' «' + clue.w + '» calls for the ' + TNAME[a.t] + ': «' + ans + '».';
    else if (TENSES.includes(a.t)) s += ' This sentence needs the ' + TNAME[a.t] + ': «' + ans + '».';
    return s;
  }
  return null;
}

function infFromWhy(why, q) {
  let m = why.match(/\((\w+) = /); if (m) return m[1];
  m = q.match(/\((\w+r(?:se)?)\)/); if (m) return m[1].replace(/se$/, '');
  return null;
}

/* main per-item explanation */
function explainItem(it, sibs) {
  const out = {};
  for (const w of it.wrong) {
    let s = null;
    const inf = infFromWhy(it.why || '', it.q);
    // a different question's answer in the same lesson
    const sib = sibs.find(x => x !== it && x.a === w);
    let m;
    if ((m = it.q.match(/^What does «(.+)» mean\?$/)) || (m = it.q.match(/^«(.+)» means\?$/))) {
      const es = esOf(w);
      s = es && norm(es) !== norm(m[1]) ? '"' + w + '" is «' + es + '». «' + m[1] + '» means "' + it.a + '".' : 'Not this one. «' + m[1] + '» means "' + it.a + '".';
    } else if ((m = it.q.match(/^How do you say "(.+)"\?$/)) || (m = it.q.match(/^"(.+)" in Colombian Spanish\?$/))) {
      const en = enOf(w);
      s = en && norm(en) !== norm(m[1]) ? '«' + w + '» means "' + en + '". For "' + m[1] + '" you want «' + it.a + '».' : '«' + w + '» doesn\'t mean "' + m[1] + '". You want «' + it.a + '».';
    } else if ((m = it.q.match(/^What does this mean\? «(.+)»$/))) {
      const es = esOf(w);
      s = es ? 'That\'s the meaning of a different line: «' + es + '».' : 'That\'s not what the sentence says. «' + m[1] + '» means "' + it.a + '".';
    } else if ((m = it.q.match(/^Say it in Spanish: "(.+)"$/))) {
      const en = enOf(w);
      s = en ? 'That line means "' + en + '".' : null;
    } else if ((m = it.q.match(/^(\w+): ([^,]+), ([a-z ]+)\?$/)) && NAMEMAP[m[3]]) {
      s = explainVerb('', it.a, w, '', m[1]);
      if (s) s = s.replace(/This sentence needs/, 'The card asks for');
    }
    if (!s && inf) s = explainVerb(it.q, it.a, w, it.why, inf);
    if (!s && FORMS[w.toLowerCase()] && FORMS[it.a.toLowerCase()]) s = explainVerb(it.q, it.a, w, it.why, null);
    if (!s && sib) s = 'That\'s the answer to a different question: “' + sib.q + '”';
    if (!s && !/\s/.test(w) && !/\s/.test(it.a) && strip(w).slice(0, 4) === strip(it.a).slice(0, 4) && /(o|a|os|as)$/.test(strip(w)) && strip(w) !== strip(it.a)) {
      const e = strip(w).match(/(os|as|o|a)$/)[1]; const g = { o: 'masculine singular', a: 'feminine singular', os: 'masculine plural', as: 'feminine plural' }[e];
      s = '«' + w + '» is the ' + g + ' form.' + (it.why ? ' ' + it.why : '');
    }
    if (!s) { const d = describeForm(w); if (d) s = d + (it.why ? ' ' + it.why : ''); }
    if (!s && HAND[it.q] && HAND[it.q][w]) s = HAND[it.q][w];
    if (!s) { const en = enOf(w); if (en) s = '«' + w + '» means "' + en + '".' + (it.why ? ' ' + it.why : ''); }
    if (HAND[it.q] && HAND[it.q][w]) s = HAND[it.q][w];
    out[w] = s;
  }
  return out;
}
const HAND = require('./hand.js');

/* Flashcard distractors */
function cardWrong(it, lessonCards, allCards) {
  let m;
  if ((m = it.q.match(/^(\w+): ([^,]+), ([a-z ]+)\?$/)) && NAMEMAP[m[3]] && C.VERBS[m[1]]) {
    const inf = m[1], t = NAMEMAP[m[3]], p = PERS.indexOf(m[2]);
    const c = new Set([it.a]), out = [];
    const tryAdd = f => { if (f && !c.has(f)) { c.add(f); out.push(f); } };
    const others = TENSES.filter(x => x !== t);
    tryAdd(C.conj(inf, t, (p + 1) % 5));                       // same tense, next person
    tryAdd(C.conj(inf, others[(p + inf.length) % others.length], p)); // same person, other tense
    tryAdd(C.conj(inf, t === 'pret' ? 'imp' : t === 'imp' ? 'pret' : t === 'subj' ? 'pres' : t === 'fut' ? 'cond' : t === 'cond' ? 'fut' : 'subj', p)); // the classic mix-up
    for (let k = 2; out.length < 3 && k < 5; k++) tryAdd(C.conj(inf, t, (p + k) % 5));
    return out.slice(0, 3);
  }
  // same-lesson answers of similar length and the same language
  const isEs = s => /[áéíóúñ¿¡]/.test(s) || !!enOf(s) || /^(el|la|los|las|un|una|me|te|se|lo|le|que|por|para|de|en|con|mi|tu|su)\b/i.test(s);
  const want = isEs(it.a);
  const pool = lessonCards.filter(x => x.a !== it.a && x.a.length < 160 && isEs(x.a) === want);
  const more = allCards.filter(x => x.lid !== it.lid && x.ch === it.ch && x.a !== it.a && isEs(x.a) === want);
  const sc = x => -Math.abs(x.a.length - it.a.length) / 12 - Math.abs(x.a.split(' ').length - it.a.split(' ').length) * 0.4;
  const cand = [...pool.sort((a, b) => sc(b) - sc(a)), ...more.sort((a, b) => sc(b) - sc(a))].map(x => x.a);
  const out = [];
  for (const c of cand) { if (out.length >= 3) break; if (!out.includes(c) && c.toLowerCase() !== it.a.toLowerCase()) out.push(c); }
  return out.length === 3 ? out : null;
}

module.exports = { explainItem, cardWrong, harvest, C, FORMS, enOf, esOf };
