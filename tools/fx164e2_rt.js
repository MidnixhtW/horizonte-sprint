/* fx164e2 runtime «Aprender en el mapa» (s164 Learning on the map). Injected by tools/fx164e2.js.
   Five practices live at a real place with a person: walk up, press A, the practice opens.
     👂 Oído costeño → the picó at Plaza de la Trinidad (Getsemaní)      📻 Escucha → Seño Nubia's terrace radio (Manga)
     🧠 Pensar       → Don Abel's bench on the Muralla, by Las Bóvedas    🁫 Tu entrenador → Don Cayetano's domino table (Santo Domingo)
     🪝 Cazapalabras → Seño Yolanda's stall at Bazurto
   X / «Siguiente paso»: when the next step is one of these (route kinds ci / lt, or a kind fx164e1 returns), the player is walked
   there (auto-walk on the gold trail; any arrow stops it) and the practice opens on arrival. Hoy rows for Escuchar, Tu entrenador
   and Oído costeño walk there too. The direct path stays: «🗺 Aprender en la ciudad» (El Parche list, window.HZanchor164e2.screen())
   has «▶ Aquí» on every row, and every old open() function is untouched.
   Family: Emily and Fredo are met in person; señorita Rina, Tía Tachi, Baye and Tari are video calls on Emily's phone (they don't live in
   Cartagena), then the 💞 Confianza talk opens.
   One shared scope: every top-level name ends in 164e2. No chance, no network, no new interval timers. */
(function () {
  if (window.HZanchor164e2) return;
  const AN164e2 = [
    { id: 'oido', npc: 'e2_pico164', who: 'Wílmer, el del picó', whoEn: 'Wílmer, the sound-system man', c: '#C0392B', x: [[66, 37], [67, 37], [75, 37], [74, 36]],
      place: 'Plaza de la Trinidad', placeEn: 'Trinidad square, Getsemaní', ic: '🔊', es: 'Oído costeño', en: 'Coastal ear: hear how the Coast talks',
      hi: [/* s167 advisor: «¡Epa!» */'¡Epa! Arrímate al picó, que aquí se oye cómo hablamos en la Costa.', "Hey! Come over to the picó: here you hear how we talk on the Coast."],
      open: () => { if (typeof window.HZoidoC === 'function') { window.HZoidoC(); return true } return false } },
    { id: 'escucha', npc: 'e2_radio164', who: 'Seño Nubia', whoEn: 'Seño Nubia', c: '#8E44AD', x: [[16, 45], [16, 44], [15, 45], [17, 44]],
      place: 'su terraza en Manga', placeEn: 'her terrace in Manga', ic: '📻', es: 'Escucha', en: 'Listen: a story on the radio',
      hi: ['Siéntate en la terraza, mijo, que ya va a empezar el cuento en la radio.', 'Sit on the terrace, dear, the radio story is about to start.'],
      open: () => !!(window.HZpick164e2 && window.HZpick164e2.ci()) },
    { id: 'pensar', npc: 'e2_banco164', who: 'Don Abel', whoEn: 'Don Abel', c: '#2E86C1', x: [[62, 21], [62, 22], [63, 22], [62, 23]],
      place: 'la Muralla, junto a Las Bóvedas', placeEn: 'the city wall, by Las Bóvedas', ic: '🧠', es: 'Pensar', en: 'Think it in Spanish',
      hi: ['Aquí en la muralla se piensa sabroso. Piénsalo en español, sin afán.', 'Up here on the wall, thinking comes easy. Think it in Spanish, no rush.'],
      open: () => !!(window.HZpick164e2 && window.HZpick164e2.lt()) },
    { id: 'coach', npc: 'e2_domino164', who: 'Don Cayetano', whoEn: 'Don Cayetano', c: '#1E8449', x: [[86, 9], [85, 10], [80, 9], [86, 10]],
      place: 'la mesa de dominó, Plaza de Santo Domingo', placeEn: 'the domino table, Santo Domingo square', ic: '🁫', es: 'Tu entrenador', en: "Your coach: how you're doing",
      hi: ['Siéntate a la mesa, que te cuento cómo vas.', "Sit down at the table and I'll tell you how you're doing."],
      open: () => { if (typeof window.HZcoach === 'function') { window.HZcoach(); return true } return false } },
    { id: 'caza', npc: 'e2_puesto164', who: 'Seño Yolanda', whoEn: 'Seño Yolanda', c: '#D68910', x: [[54, 41], [54, 40], [53, 42], [52, 42]],
      place: 'su puesto en Bazurto', placeEn: 'her stall at Bazurto market', ic: '🪝', es: 'Cazapalabras', en: "Word catcher: the words you've met",
      hi: [/* s167 advisor: a stallholder says usted */'¡A la orden! En este puesto se cazan palabras. ¿Cuáles ya son suyas?', 'At your service! At this stall we catch words. Which ones are yours already?'],
      open: () => { if (typeof window.HZcaza === 'function') { window.HZcaza(); return true } return false } }
  ];
  const BY164e2 = {}, BYNPC164e2 = {};
  AN164e2.forEach(a => { BY164e2[a.id] = a; BYNPC164e2[a.npc] = a });
  /* route kinds (HZstep72 k) and kinds fx164e1 may return → anchor id */
  const KIND164e2 = { ci: 'escucha', escucha: 'escucha', story: 'escucha', lt: 'pensar', pensar: 'pensar', oido: 'oido', oidoC: 'oido', oidoc: 'oido',
    coach: 'coach', entrenador: 'coach', caza: 'caza', cazapalabras: 'caza' };
  const FAMK164e2 = { fam: 1, family: 1, familia: 1, talk: 1, charla: 1 };
  /* family: in person (npc) or a video call on Emily's phone */
  const FAM164e2 = {
    emily: { es: 'Emily', en: 'Emily', npc: 'boone', hi: ['¡Mi amor! Ven, hablemos un ratico.', "Love! Come, let's talk for a bit."] },
    fredo: { es: 'Fredo', en: 'Fredo', npc: 'torres', hi: ['¡Ey, hermano! Ven, cuéntame algo.', 'Hey, brother! Come, tell me something.'] },
    rina: { es: 'señorita Rina', en: 'Ms Rina', call: 1, hi: ['Toma mi celular, mi mamá está en videollamada desde Florida.', "Take my phone: my mom's on a video call from Florida."] },
    tachi: { es: 'Tía Tachi', en: 'Aunt Tachi', call: 1, hi: ['Toma, mi tía Tachi te quiere saludar desde Florida. ¡Ella habla rapidísimo!', 'Here, my aunt Tachi wants to say hi from Florida. She talks super fast!'] },
    baye: { es: 'Baye', en: 'Baye', call: 1, hi: ['Toma, mi papá está en la llamada. Salúdalo.', "Here, my dad's on the call. Say hi."] },
    tari: { es: 'Tari', en: 'Tari', call: 1, hi: ['Toma, Tari está en la llamada. Dice que te pongas pilas.', 'Here, Tari is on the call. He says get on it.'] }
  };
  const FAMORD164e2 = ['emily', 'fredo', 'rina', 'tachi', 'baye', 'tari'];
  /* English sub-lines for the dialog box (the game's own gloss line under each Spanish line) */
  const EN164e2 = {};
  AN164e2.forEach(a => { EN164e2[a.hi[0]] = a.hi[1] });
  Object.keys(FAM164e2).forEach(k => { const f = FAM164e2[k]; EN164e2[f.hi[0]] = f.hi[1] });
  const esc164e2 = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const toast164e2 = t => { try { if (typeof toast === 'function') toast(t) } catch (_) { } };
  const W164e2 = () => { try { return mode === 'world' } catch (_) { return false } };
  const DLG164e2 = () => { try { return !!dlgOpen } catch (_) { return false } };
  const dbg164e2 = { drawn: 0, opened: [], walks: 0, near: '' };

  /* ---------- the people on the map ---------- */
  function okTile164e2(x, y) {
    try {
      if (!MAP[y] || MAP[y][x] == null || MAP[y][x] === 'D' || blocked(x, y)) return false;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const r = MAP[y + dy] && MAP[y + dy][x + dx]; if (r === 'D') return false }
      if (typeof P !== 'undefined' && P.x === x && P.y === y) return false;
      return true
    } catch (_) { return false }
  }
  function install164e2() {
    if (typeof NPCS === 'undefined' || typeof MAP === 'undefined') return 0; let n = 0;
    AN164e2.forEach(a => {
      try { if (typeof NSTILL !== 'undefined' && !NSTILL.includes(a.npc)) NSTILL.push(a.npc) } catch (_) { }
      if (NPCS.some(o => o.id === a.npc)) return;
      const t = a.x.find(p => okTile164e2(p[0], p[1])) || a.x[0];
      a.hx = t[0]; a.hy = t[1];
      NPCS.push({ id: a.npc, n: a.who, en: a.whoEn, x: t[0], y: t[1], hx: t[0], hy: t[1], c: a.c, dir: 'down', lines: [a.hi[0]], e2: a.id }); n++
    });
    return n
  }
  const npcOf164e2 = a => { try { return NPCS.find(o => o.id === a.npc) || null } catch (_) { return null } };
  /* a person the player nudged aside drifts home once you're 3+ tiles away */
  function home164e2() {
    if (typeof P === 'undefined') return;
    AN164e2.forEach(a => { const n = npcOf164e2(a); if (!n || a.hx == null || (n.x === a.hx && n.y === a.hy)) return;
      if (Math.max(Math.abs(P.x - a.hx), Math.abs(P.y - a.hy)) < 3) return; try { if (npcAt(a.hx, a.hy)) return } catch (_) { }
      n.x = a.hx; n.y = a.hy; n.mt = null; n.dir = 'down' })
  }

  /* ---------- open a practice ---------- */
  function openNow164e2(id) {
    const a = BY164e2[id]; if (!a) return false; let ok = false;
    try { ok = a.open() } catch (e) { console.warn('fx164e2 open', e) }
    dbg164e2.opened.push(id);
    if (!ok) toast164e2(a.ic + ' ' + a.es + ': todavía no hay nada nuevo aquí · nothing new here yet');
    return ok
  }
  function stepNow164e2() { try { const s = window.HZstep ? window.HZstep() : null; return s ? anchorFor164e2(s) : null } catch (_) { return null } }
  let pass164e2 = 0;
  function arriveOpen164e2(a, step) {
    /* a step sent you here: open that exact step (the route's own next item) if it still points here */
    if (step && prevNext164e2 && stepNow164e2() === a.id) { pass164e2 = 1; try { prevNext164e2() } catch (e) { console.warn('fx164e2 step', e); openNow164e2(a.id) } finally { pass164e2 = 0 } dbg164e2.opened.push(a.id + ':step'); return }
    openNow164e2(a.id)
  }
  function greet164e2(who, line, cb) {
    try { if (typeof dialog === 'function') { dialog([{ who, t: line }], cb); return } } catch (_) { }
    cb()
  }

  /* ---------- walk there ---------- */
  function walk164e2(npcId, extra, label, fallback) {
    const run = () => {
      try {
        if (typeof setNav !== 'function') return fallback();
        setNav(Object.assign({ npc: npcId }, extra), label);
        if (!st.nav || (typeof navPath !== 'undefined' && !navPath)) { try { clearNav() } catch (_) { } return fallback() }
        autoWalk = true; try { updHud() } catch (_) { } try { navRefresh() } catch (_) { } try { autoStep() } catch (_) { }
        dbg164e2.walks++
      } catch (e) { console.warn('fx164e2 walk', e); fallback() }
    };
    try { if (!W164e2() && typeof toWorld === 'function') { toWorld(); setTimeout(run, 150) } else run() } catch (_) { run() }
    return true
  }
  function go164e2(id, opt) {
    const a = BY164e2[id]; if (!a) return false; opt = opt || {};
    install164e2(); const n = npcOf164e2(a); if (!n) return openNow164e2(id);
    toast164e2('🧭 ' + a.ic + ' ' + a.es + ' · ' + a.who + ' (' + a.place + ') · toca una flecha para parar · Walking you there; any arrow stops');
    return walk164e2(n.id, { e2: id, e2s: opt.step ? 1 : 0 }, a.who, () => openNow164e2(id))
  }
  function famNpc164e2(k) { const f = FAM164e2[k]; return f ? (f.call ? 'boone' : f.npc) : null }
  function openFam164e2(k) { try { if (typeof window.HZconfianza129 === 'function') { window.HZconfianza129(k); return true } } catch (e) { console.warn('fx164e2 fam', e) } return false }
  function lowFam164e2() {
    try { const C = window.HZconfianza129; if (C && typeof C.pts === 'function') return FAMORD164e2.slice().sort((p, q) => (C.pts(p) || 0) - (C.pts(q) || 0) || FAMORD164e2.indexOf(p) - FAMORD164e2.indexOf(q))[0] } catch (_) { }
    return 'emily'
  }
  function family164e2(k) {
    k = FAM164e2[k] ? k : lowFam164e2(); const f = FAM164e2[k], id = famNpc164e2(k);
    /* s165: one call path. Family who live away (Rina and Tachi in Florida, Baye, Tari) are a video call on Emily's phone: the same
       call card La Campaña uses (fx164b), «Contestar» opens their Confianza talk. No walk to Emily for a phone call. */
    if (f.call) { try { const B = window.HZ164b; if (B && typeof B.callCard === 'function') { B.callCard(k, () => openFam164e2(k)); dbg164e2.calls = (dbg164e2.calls || 0) + 1; return true } } catch (e) { console.warn('fx164e2 call', e) } }
    let ok = false; try { ok = !!NPCS.find(o => o.id === id) } catch (_) { }
    if (!ok) return openFam164e2(k);
    toast164e2((f.call ? '📞 ' + f.es + ' · videollamada en el celular de Emily · a video call on Emily\'s phone' : '💞 ' + f.es) + ' · 🧭 toca una flecha para parar · any arrow stops');
    return walk164e2(id, { e2f: k }, f.call ? 'Emily · 📞 ' + f.es : f.es, () => openFam164e2(k))
  }
  function anchorFor164e2(s) {
    if (!s) return null; const k = typeof s === 'string' ? s : s.k;
    if (s && typeof s === 'object' && s.e2) return BY164e2[s.e2] ? s.e2 : null;
    return KIND164e2[k] || null
  }

  /* ---------- hooks: talkTo, HZnext, HZstep, gloss ---------- */
  function hookTalk164e2() {
    if (typeof talkTo !== 'function' || talkTo.__e2164) return;
    const t0 = talkTo;
    const w = function (n) {
      try {
        const a = n && BYNPC164e2[n.id], nv = st.nav;
        if (a) {
          n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[P.dir] || 'down';
          const step = !!(nv && nv.npc === n.id && nv.e2s); if (nv && nv.npc === n.id) clearNav();
          greet164e2(a.who, a.hi[0], () => arriveOpen164e2(a, step)); return
        }
        if (n && nv && nv.e2f && nv.npc === n.id && FAM164e2[nv.e2f]) {
          const k = nv.e2f, f = FAM164e2[k]; clearNav();
          n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[P.dir] || 'down';
          greet164e2(n.n, f.hi[0], () => openFam164e2(k)); return
        }
      } catch (e) { console.warn('fx164e2 talk', e) }
      return t0.apply(this, arguments)
    };
    w.__e2164 = 1; talkTo = w
  }
  let prevNext164e2 = null;
  function hookNext164e2() {
    const n0 = window.HZnext; if (!n0 || n0.__e2164) return;
    prevNext164e2 = function () { return n0.apply(window, arguments) };
    const w = function () {
      if (pass164e2) return n0.apply(this, arguments);
      try {
        const s = window.HZstep ? window.HZstep() : null, id = anchorFor164e2(s);
        if (id) return go164e2(id, { step: 1 });
        if (s && FAMK164e2[s.k]) return family164e2(s.who);
      } catch (e) { console.warn('fx164e2 next', e) }
      return n0.apply(this, arguments)
    };
    w.__e2164 = 1; window.HZnext = w
  }
  function label164e2(r) {
    try { const id = anchorFor164e2(r), a = id && BY164e2[id];
      if (a && r && typeof r === 'object' && !r.e2) return Object.assign({}, r, { e2: id, es: r.es + ' · ' + a.ic + ' ' + a.who, en: (r.en || '') + ' · walk there' }) } catch (_) { }
    return r
  }
  function hookStep164e2() {
    const s0 = window.HZstep; if (!s0 || s0.__e2164) return;
    const w = function () { return label164e2(s0.apply(this, arguments)) };
    w.__e2164 = 1; window.HZstep = w
  }
  function hookGloss164e2() {
    const g = window.HZGL; if (!g || g.__e2164 || typeof g.line !== 'function') return;
    const l0 = g.line;
    g.line = function (t) { const k = String(t == null ? '' : t).trim(); if (Object.prototype.hasOwnProperty.call(EN164e2, k)) return EN164e2[k]; return l0.apply(this, arguments) };
    g.__e2164 = 1
  }

  /* ---------- map: a small sign over each person + a near card ---------- */
  let fr164e2 = 0;
  function frame164e2(cx, camX, camY, s, t, T) {
    if (!cx || typeof P === 'undefined' || !W164e2()) return;
    fr164e2++; if (fr164e2 % 90 === 0) home164e2(); if (fr164e2 % 8 === 0) near164e2();
    const Wc = cx.canvas.width, Hc = cx.canvas.height, fs = Math.max(12, Math.round(2.4 * s));
    for (const a of AN164e2) {
      const n = npcOf164e2(a); if (!n || Math.abs(n.x - P.x) > 20 || Math.abs(n.y - P.y) > 14) continue;
      const x = (n.x * T - camX + 8) * s, y = (n.y * T - camY - 5) * s - (typeof HD === 'function' && HD() ? 8 * s : 0);
      if (!(x > -80 && x < Wc + 80 && y > -40 && y < Hc + 40)) continue;
      const lab = a.ic + ' ' + a.es;
      cx.save(); cx.font = `600 ${fs}px system-ui, "Segoe UI", sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const w = cx.measureText(lab).width + fs, h = fs * 1.6;
      cx.fillStyle = 'rgba(42,29,20,.92)'; cx.strokeStyle = '#E9B23C'; cx.lineWidth = Math.max(1, s / 2);
      cx.beginPath(); cx.rect(Math.round(x - w / 2), Math.round(y - h), Math.round(w), Math.round(h)); cx.fill(); cx.stroke();
      cx.fillStyle = '#F3E6CC'; cx.fillText(lab, x, y - h / 2); cx.restore(); dbg164e2.drawn++
    }
  }
  function nearCard164e2() {
    let el = document.getElementById('nr164e2'); if (el) return el;
    const w = document.getElementById('world'); if (!w) return null;
    el = document.createElement('div'); el.id = 'nr164e2'; el.className = 'nr164e2'; el.hidden = true; el.setAttribute('aria-live', 'polite'); w.appendChild(el); return el
  }
  function near164e2() {
    const el = nearCard164e2(); if (!el) return;
    let best = null;
    if (W164e2() && !DLG164e2()) for (const a of AN164e2) { const n = npcOf164e2(a); if (!n) continue; const d = Math.max(Math.abs(n.x - P.x), Math.abs(n.y - P.y)); if (d <= 2 && (!best || d < best.d)) best = { a, d } }
    const key = best ? best.a.id : '';
    if (key === dbg164e2.near && el.hidden === !best) return;
    dbg164e2.near = key;
    if (!best) { el.hidden = true; return }
    const a = best.a;
    el.innerHTML = `<b>${a.ic} ${esc164e2(a.es)} · ${esc164e2(a.who)}</b><span class="en154">${esc164e2(a.en)} · ${esc164e2(a.placeEn)} · press Ⓐ</span>`;
    el.hidden = false
  }

  /* ---------- Hoy rows: the default path goes through the map ---------- */
  const HOY164e2 = { hoyS: 'escucha', hoyK46: 'coach', hoyC115: 'oido' };
  function patchHoy164e2() {
    Object.keys(HOY164e2).forEach(bid => {
      const b = document.getElementById(bid); if (!b || b.dataset.e2164) return; const id = HOY164e2[bid], a = BY164e2[id];
      b.dataset.e2164 = id; b.onclick = e => { try { if (e) { e.preventDefault(); e.stopImmediatePropagation() } } catch (_) { } go164e2(id) };
      b.title = a.ic + ' ' + a.es + ' · ' + a.who + ', ' + a.place + ' · walk there';
    })
  }
  function hookMenu164e2() {
    if (typeof renderMenu !== 'function' || renderMenu.__e2164) return;
    const r0 = renderMenu;
    const w = function () { const r = r0.apply(this, arguments); try { patchHoy164e2() } catch (e) { console.warn('fx164e2 hoy', e) } return r };
    w.__e2164 = 1; renderMenu = w
  }

  /* ---------- «🗺 Aprender en la ciudad»: the index, with the direct «▶ Aquí» path ---------- */
  let from164e2 = 'world';
  function screen164e2() {
    const v = document.getElementById('view'); if (!v) return;
    const rows = AN164e2.map(a => `<div class="r164e2"><div class="t164e2"><b>${a.ic} ${esc164e2(a.es)}</b><span class="en154">${esc164e2(a.en)}</span>
      <span class="w164e2">📍 ${esc164e2(a.who)} · ${esc164e2(a.place)}</span></div>
      <button class="btn sm gold hz-nogl" type="button" data-go164e2="${a.id}">🧭 Ir</button>
      <button class="btn sm hz-nogl" type="button" data-here164e2="${a.id}">▶ Aquí<span class="en154">Open here</span></button></div>`).join('');
    const fam = FAMORD164e2.map(k => { const f = FAM164e2[k]; return `<button class="btn sm" type="button" data-fam164e2="${k}">${f.call ? '📞' : '💞'} ${esc164e2(f.es)}<span class="en154">${f.call ? 'Video call' : 'In person'}</span></button>` }).join('');
    v.innerHTML = `<div class="stack hz-nogl ac164e2" id="ac164e2"><div class="row hd164e2"><h2 class="pix">🗺 Aprender en la ciudad<span class="en154">Learning around Cartagena</span></h2>
      <button class="btn sm" type="button" id="bk164e2" data-back>Volver<span class="en154">Back</span></button></div>
      <div class="small muted in164e2">Cada práctica queda en un sitio: camina hasta allá y toca Ⓐ. «▶ Aquí» la abre de una.<span class="en154">Each practice lives at a place: walk there and press A. «Open here» opens it right away.</span></div>
      <div class="win l164e2">${rows}</div>
      <div class="win f164e2"><div class="small"><b>💞 La familia</b><span class="en154">Family: Emily and Fredo in person; the rest call from Emily's phone</span></div><div class="g164e2">${fam}</div></div></div>`;
    const q = s => v.querySelectorAll(s);
    q('[data-go164e2]').forEach(b => b.onclick = () => go164e2(b.dataset.go164e2));
    q('[data-here164e2]').forEach(b => b.onclick = () => openNow164e2(b.dataset.here164e2));
    q('[data-fam164e2]').forEach(b => b.onclick = () => family164e2(b.dataset.fam164e2));
    const bk = v.querySelector('#bk164e2');
    bk.onclick = () => { try { if (from164e2 === 'hub' && typeof window.HZparche122 === 'function') return window.HZparche122() } catch (_) { } try { toWorld() } catch (_) { } };
    setTimeout(() => { try { const f = v.querySelector('[data-go164e2]'); if (f) f.focus({ preventScroll: true }) } catch (_) { } }, 120)
  }
  function openScreen164e2(from) { from164e2 = from || 'world'; try { openScreen(screen164e2) } catch (e) { console.warn('fx164e2 screen', e) } }
  function register164e2() {
    const M = window.HZparcheMods; if (!Array.isArray(M) || M.some(m => m && m.id === 'mapa164e2')) return;
    M.push({ id: 'mapa164e2', icon: '🗺', es: 'Aprender en la ciudad', en: 'Practice at places around Cartagena', rank: 0, available: () => true,
      badge: () => AN164e2.length + ' sitios', open: () => openScreen164e2('hub') })
  }

  /* ---------- CSS (text ≥ 12 px, wood panel) ---------- */
  const B164e2 = 'html body:not(#z164e2)';
  try {
    document.head.insertAdjacentHTML('beforeend', `<style id="fx164e2css">
${B164e2} #nr164e2{position:absolute;left:50%;transform:translateX(-50%);bottom:18px;z-index:30;max-width:min(620px,92%);padding:8px 14px;background:#2a1d14;color:#f3e6cc;border:2px solid #5a3d28;outline:1px solid rgba(233,178,60,.55);outline-offset:-5px;border-radius:4px;box-shadow:0 6px 18px rgba(0,0,0,.45);pointer-events:none;text-align:center;font-size:15px;line-height:1.3}
${B164e2} #nr164e2[hidden]{display:none}
${B164e2} #nr164e2 .en154{display:block;font-size:12px;opacity:.85}
${B164e2} #ac164e2{gap:8px}
${B164e2} #ac164e2 .hd164e2{justify-content:space-between;align-items:center;gap:10px}
${B164e2} #ac164e2 h2{margin:0;font-size:16px}
${B164e2} #ac164e2 .en154{display:block}
${B164e2} #ac164e2 .l164e2{display:flex;flex-direction:column;gap:4px;padding:6px 10px}
${B164e2} #ac164e2 .r164e2{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center;padding:3px 0;border-bottom:1px solid rgba(90,61,40,.6)}
${B164e2} #ac164e2 .r164e2:last-child{border-bottom:0}
${B164e2} #ac164e2 .t164e2{display:flex;flex-direction:column;min-width:0}
${B164e2} #ac164e2 .w164e2{font-size:12px;opacity:.85}
${B164e2} #ac164e2 .r164e2 .btn{margin:0;min-width:112px;min-height:0;padding-top:4px;padding-bottom:4px;display:flex;flex-direction:column;align-items:center;text-transform:none}
${B164e2} #ac164e2 .f164e2{padding:6px 10px}
${B164e2} #ac164e2 .g164e2{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:4px}
${B164e2} #ac164e2 .g164e2 .btn{margin:0;display:flex;flex-direction:column;align-items:center;text-transform:none;padding-left:4px;padding-right:4px}
${B164e2}.ts2 #ac164e2 .r164e2 .btn .en154,${B164e2}.ts2 #ac164e2 .g164e2 .en154{display:none}
${B164e2}.ts2 #ac164e2 .in164e2 .en154,${B164e2}.ts2 #ac164e2 .f164e2 .small .en154,${B164e2}.ts1 #ac164e2 .g164e2 .en154{display:none}
${B164e2}.ts1 #ac164e2 .w164e2,${B164e2}.ts2 #ac164e2 .w164e2{display:none}
${B164e2}.ts1 #ac164e2,${B164e2}.ts2 #ac164e2{gap:4px}
${B164e2}.ts1 #ac164e2 .l164e2,${B164e2}.ts1 #ac164e2 .f164e2,${B164e2}.ts2 #ac164e2 .l164e2,${B164e2}.ts2 #ac164e2 .f164e2{padding:4px 10px}
${B164e2}.ts2 #ac164e2 .r164e2{padding:1px 0}
${B164e2}.ts1 #ac164e2 .r164e2 .btn,${B164e2}.ts2 #ac164e2 .r164e2 .btn{min-width:96px}
</style>`)
  } catch (_) { }

  /* ---------- install ---------- */
  function hookMap164e2() {
    if (window.HZmap112 && window.HZmap112.__e2164) return;
    const m0 = window.HZmap112;
    const w = function (cx, camX, camY, s, t, T) { if (m0) try { m0.apply(this, arguments) } catch (_) { } try { frame164e2(cx, camX, camY, s, t, T) } catch (e) { } };
    w.__e2164 = 1; window.HZmap112 = w
  }
  function all164e2() { try { install164e2() } catch (e) { console.warn('fx164e2 npcs', e) } hookTalk164e2(); hookNext164e2(); hookStep164e2(); hookGloss164e2(); hookMenu164e2(); hookMap164e2(); register164e2() }
  all164e2(); try { setTimeout(all164e2, 0); setTimeout(all164e2, 1600) } catch (_) { }
  window.HZanchor164e2 = { list: AN164e2, family: family164e2, famList: FAM164e2, go: go164e2, open: openNow164e2, forStep: anchorFor164e2, label: label164e2,
    screen: openScreen164e2, near: near164e2, install: install164e2, dbg: dbg164e2 };
  window.HZ164e2ok = true
})();
