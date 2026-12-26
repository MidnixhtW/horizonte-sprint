/* fx175a runtime (s175 «Islas» + «Frases marco»). Runtime half of tools/fx175a.js; data in window.ISL175A (data/fx175a_islas.json).
   One shared scope: every top-level name ends in 175a. No chance, no timers for the player, no typing, no microphone, no device voice.
   A  Islas: 4 scripted talks with the family. Escucha (lines one at a time, A to go on) -> Ensayo (pick your reply from 3 Spanish lines;
      a miss costs nothing, the right line is shown in character) -> Dilo (your line hidden, say it aloud, see it, rate yourself 1-3).
      Finishing pays a small peso reward once per day per island; «Isla dominada» after a good run on two different days.
   B  Frases marco: 10 chunk frames; D-pad Left/Right (or the stick, or the arrow keys) swaps the slot filler with 120 ms feedback,
      then a 3-question «¿Qué dice?» check (Spanish options only).
   C  Entry: a 9th door tile «Islas» on the ☰ menu (#m164 .g164). B backs out one level (island/frame -> Islas -> menu).
   D  Graded answers: HZbr90.ans(id, level, ok, kind, opts). Ensayo and ¿Qué dice? are pick-from-3 right after the input: kind "recent",
      opts 3. Dilo is kind "prod", opts 0, logged only for «Lo dije bien» (ok) and «No me salió» (miss); «Casi» is not graded.
      Each item is graded at most once per day; only the first finished run of the day can count toward «Isla dominada»; the option
      order turns with the calendar day (no chance). Audio only for lines the data opts in (clip: true): the clip must be the speaker's. */
(function () {
  "use strict";
  if (window.HZ175aok) return; window.HZ175aok = 1;
  const D175a = window.ISL175A; if (!D175a) return;
  const E175a = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const V175a = () => document.getElementById("view");
  const td175a = () => { try { return today() } catch (_) { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") } };
  const sv175a = () => { try { save() } catch (_) { } };
  const tap175a = () => { try { sfx.tap() } catch (_) { } };
  const ico175a = k => { try { return window.HZun174b ? HZun174b.svg(k) : "" } catch (_) { return "" } };
  const kc175a = k => '<kbd class="key174b">' + k + "</kbd>";
  const reduce175a = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("rm") } catch (_) { return false } };
  const LOG175a = [];
  /* audio: only a recorded clip whose voice-map key is exactly this line AND whose voice is this speaker's. The voice map has no speaker,
     so a line plays only when the data opts it in (clip: true, checked by ear). Example of why: «Muy bien, gracias a Dios. ¿Y usted?»
     exists, but in the player's voice (V_me4), so Tía Tachi must not use it. Otherwise the line stays text (no device voice). */
  const NEEDS175a = [];
  function say175a(t, mine) { let ok = false; try { if (mine && window.HZvoiced && HZvoiced(t) && typeof window.HZplaySeq === "function") ok = HZplaySeq([t]) !== false } catch (_) { }
    if (!ok && t && NEEDS175a.indexOf(t) < 0) NEEDS175a.push(t); return ok }
  function S175a() { let s; try { s = st.isl175 } catch (_) { return { pay: {}, well: {}, fr: {}, lg: {} } } if (!s || typeof s !== "object") { s = st.isl175 = { pay: {}, well: {}, fr: {}, lg: {} } } s.pay = s.pay || {}; s.well = s.well || {}; s.fr = s.fr || {}; s.lg = s.lg || {}; return s }
  const mastered175a = id => { const w = S175a().well[id] || []; return new Set(w).size >= 2 };
  /* about $10: gainCash cuts income outside fights to a tenth when fx164f is in the build (100 -> $10); without it, pay 10 */
  const PAY175a = () => { let k = 100; try { k = window.HZpay164f ? HZpay164f(100) : 100 } catch (_) { } return k < 100 ? { give: 100, shown: k } : { give: 10, shown: 10 } };
  /* honest record: each item is graded at most once per day. A repeat run the same day is practice (the answer was on screen minutes
     ago), so it is not sent to the coach again */
  function ans175a(id, ok, kind, n) { const s = S175a(), t = td175a(); if (s.lg.d !== t) s.lg = { d: t, ids: {} }; s.lg.ids = s.lg.ids || {};
    if (s.lg.ids[id]) { LOG175a.push({ id, ok: !!ok, kind, n, skip: 1 }); return } s.lg.ids[id] = 1;
    LOG175a.push({ id, ok: !!ok, kind, n }); try { if (window.HZbr90 && HZbr90.ans) HZbr90.ans(id, window.HZFL ? HZFL() : 1, !!ok, kind, n) } catch (_) { } }
  /* stable option order (no chance): rotate by the line / question index and by the calendar day, so a second day is not a
     memory of button positions */
  const dayN175a = () => { const t = td175a(), ms = Date.parse(t); if (!isNaN(ms)) return Math.round(ms / 864e5); let h = 0; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) % 9973; return h };
  const order175a = (n, k, d) => { const a = [0, 1, 2]; const r = (k * 2 + n + (d == null ? dayN175a() : d)) % 3; return a.slice(r).concat(a.slice(0, r)) };

  /* ---------- state of the screen ---------- */
  const U175a = { scr: "hub", i: 0, ph: "listen", k: 0, pick: -1, miss: 0, rates: [], rev: false, f: 0, fi: 0, fph: "see", q: 0, qpick: -1, qright: 0, end: null, hubFocus: null };
  let want175a = null, payNow175a = 0;
  const isl175a = () => D175a.islands[U175a.i];
  const pl175a = () => isl175a().lines.map((l, j) => l.p ? j : -1).filter(j => j >= 0);   /* indices of the player's lines */
  const who175a = l => l.p ? (D175a.speakers.P || "Tú") : (D175a.speakers[l.s] || l.s);

  function open175a() { U175a.scr = "hub"; try { openScreen(render175a) } catch (_) { } }
  function backToMenu175a() { try { if (window.HZmenu164 && HZmenu164.open) { HZmenu164.open(); return } } catch (_) { } try { openScreen(renderMenu) } catch (_) { try { toWorld() } catch (__) { } } }
  function back175a() {
    tap175a();
    if (U175a.scr === "hub") { backToMenu175a(); return }
    if (U175a.scr === "frm" && U175a.fph !== "see") { U175a.fph = "see"; return render175a() }
    U175a.hubFocus = U175a.scr === "isl" ? "i" + U175a.i : "f" + U175a.f; U175a.scr = "hub"; render175a();
  }

  /* ---------- pieces ---------- */
  const head175a = (es, en, backEs, backEn) => `<div class="hd175a"><div class="ht175a"><h1 class="pix">${E175a(es)}</h1>${en ? `<span class="en154">${E175a(en)}</span>` : ""}</div>
    <button type="button" class="btn sm bk175a" data-back data-b175a="back"><span class="s164">${E175a(backEs)}</span><span class="en154">${E175a(backEn)}</span></button></div>`;
  const btn175a = (cls, act, es, en, extra) => `<button type="button" class="btn ${cls}" data-a175a="${act}"${extra || ""}><span class="s164">${String(es).trim()}</span>${en ? `<span class="en154">${E175a(en)}</span>` : ""}</button>`;

  function hub175a() {
    const s = S175a(), t = td175a();
    const cards = D175a.islands.map((I, n) => {
      const paid = s.pay[I.id] === t, dom = mastered175a(I.id);
      const mark = dom ? `<span class="mk175a dm175a">${ico175a("star")}Isla dominada</span>` : paid ? `<span class="mk175a">${ico175a("check")}Hoy</span>` : "";
      return `<button type="button" class="btn ic175a hz-nogl" data-a175a="isl" data-n="${n}" data-f175a="i${n}"><span class="in175a">${E175a(I.es)}</span><span class="en154">${E175a(I.en)}</span><span class="ps175a">Escucha · Ensayo · Dilo</span><span class="nl175a">${I.lines.length} frases<span class="en154"> · ${I.lines.length} lines</span></span><span class="iw175a">Con ${E175a(I.who)}<span class="en154"> · ${E175a(I.whoEn)}</span></span>${mark}</button>`;
    }).join("");
    const frames = D175a.frames.map((F, n) => `<button type="button" class="btn fc175a hz-nogl" data-a175a="frm" data-n="${n}" data-f175a="f${n}"><span class="fn175a">${E175a(fr175a(F.es))}</span><span class="en154">${E175a(fr175a(F.en))}</span>${s.fr[F.id] ? `<span class="fk175a" aria-label="hecho">${ico175a("check")}</span>` : ""}</button>`).join("");
    return `<div id="isl175a" class="hz-nogl stack hb175a" data-scr="hub">${head175a("Islas", "Talks you'll have again and again", "Volver al menú", "Back to the menu")}
      <p class="lead175a">Pocas palabras, muchas charlas. Ensaya lo que vas a decir con la familia.<span class="en154">A few hundred words carry most everyday talk. Rehearse what you'll say with the family.</span></p>
      <h2 class="sc175a">Islas de conversación<span class="en154">Language islands</span></h2><div class="ig175a">${cards}</div>
      <h2 class="sc175a">Frases marco<span class="en154">One frame, many sentences</span></h2><div class="fg175a">${frames}</div></div>`;
  }

  function phases175a() {
    const P = [["listen", "Escucha", "Listen"], ["rehearse", "Ensayo", "Rehearse"], ["say", "Dilo", "Say it"]], at = P.findIndex(p => p[0] === U175a.ph);
    return `<ol class="ph175a">${P.map((p, j) => `<li class="${j === at ? "on" : j < at || U175a.ph === "end" ? "dn" : ""}">${j + 1} ${p[1]}<span class="en154"> · ${p[2]}</span></li>`).join("")}</ol>`;
  }
  const lineCard175a = (l, cls) => `<div class="lc175a ${cls || ""} ${l.p ? "me175a" : ""}"><span class="wh175a">${E175a(who175a(l))}</span><p class="ln175a" lang="es">${E175a(l.es)}</p><p class="le175a">${E175a(l.en)}</p></div>`;

  function island175a() {
    const I = isl175a(), L = I.lines, ph = U175a.ph;
    let stage = "", acts = "", count = "";
    if (ph === "listen") {
      const k = U175a.k, prev = L.slice(Math.max(0, k - 2), k);
      stage = `<div class="lg175a">${prev.map(l => `<p class="pv175a"><b>${E175a(who175a(l))}</b> <span lang="es">${E175a(l.es)}</span></p>`).join("")}</div>${lineCard175a(L[k], "big175a")}`;
      count = `${k + 1} / ${L.length}`;
      acts = k < L.length - 1 ? btn175a("gold wide pr175a", "next", "Siguiente ", "Next line") : btn175a("gold wide pr175a", "toRehearse", "Al ensayo ", "Now you answer");
    } else if (ph === "rehearse") {
      const P = pl175a(), j = P[U175a.k], me = L[j], them = L[j - 1];
      count = `${U175a.k + 1} / ${P.length}`;
      const opts = [me.es, me.wrong[0], me.wrong[1]], ord = order175a(U175a.i, U175a.k), picked = U175a.pick;
      const ob = ord.map((o, x) => {
        const st = picked < 0 ? "" : o === 0 ? " ok175a" : o === picked ? " no175a" : " dim175a";
        return `<button type="button" class="btn op175a${st}" data-a175a="pick" data-o="${o}" lang="es"${picked >= 0 ? " disabled" : ""}><span class="ox175a">${x + 1}</span>${E175a(opts[o])}</button>`;
      }).join("");
      stage = (them ? lineCard175a(them, "") : "") + (picked < 0 ? `<p class="ask175a">¿Qué le contestas?<span class="en154">What do you answer?</span></p>`
        : `<div class="lc175a me175a ${picked === 0 ? "ok175a" : "fx175a"}"><span class="wh175a">${picked === 0 ? "Tú" : "Tú · así se dice"}</span><p class="ln175a" lang="es">${E175a(me.es)}</p><p class="le175a">${E175a(me.en)}</p></div>`);
      acts = `<div class="ops175a" role="group" aria-label="Tu respuesta">${ob}</div>` + (picked >= 0 ? btn175a("gold wide pr175a", "rnext", (U175a.k < P.length - 1 ? "Siguiente" : "Ahora dilo tú"), U175a.k < P.length - 1 ? "Next" : "Now say it yourself") : "");
    } else if (ph === "say") {
      const P = pl175a(), j = P[U175a.k], me = L[j], them = L[j - 1];
      count = `${U175a.k + 1} / ${P.length}`;
      stage = (them ? lineCard175a(them, "") : "") + (U175a.rev
        ? `<div class="lc175a me175a"><span class="wh175a">Tú</span><p class="ln175a" lang="es">${E175a(me.es)}</p><p class="le175a">${E175a(me.en)}</p></div>`
        : `<div class="lc175a me175a hid175a"><span class="wh175a">Tu turno · dilo en voz alta</span><p class="cue175a">${E175a(me.en)}</p><p class="le175a">Say it out loud in Spanish, then check</p></div>`);
      acts = !U175a.rev ? btn175a("gold wide pr175a", "reveal", "Ya lo dije · ver la frase ", "I said it, show me the line")
        : `<p class="ask175a">¿Cómo te salió?<span class="en154">How did it go?</span></p><div class="rt175a" role="group" aria-label="Cómo te salió">${btn175a("rb175a", "rate", "Lo dije bien", "Got it", ' data-r="3"')}${btn175a("rb175a", "rate", "Casi", "Almost", ' data-r="2"')}${btn175a("rb175a", "rate", "No me salió", "Didn't come out", ' data-r="1"')}</div>`;
    } else {
      const R = U175a.end || {};
      stage = `<div class="lc175a big175a en175a"><span class="wh175a">${E175a(I.es)}</span><p class="ln175a">Isla completa</p>
        <p class="le175a">Ensayo: ${R.right} de ${R.of} a la primera · Dilo: ${R.good} de ${R.of} bien</p>
        <p class="rw175a">${R.paid ? `<b id="pd175a">+$${R.paid}</b> por la isla de hoy` : "Ya cobraste esta isla hoy"}<span class="en154">${R.paid ? "Today's island reward" : "One reward per island per day; come back tomorrow"}</span></p>
        <p class="rw175a">${R.dom ? `${ico175a("star")}<b>Isla dominada</b><span class="en154">Done well on two different days</span>` : R.well ? `Buen ensayo hoy. Otro día así y queda dominada<span class="en154">One more good run on another day masters it</span>` : `Repítela otro día para dominarla<span class="en154">Run it again on another day to master it</span>`}</p></div>`;
      acts = btn175a("gold wide pr175a", "hub", "Listo", "Back to the islands") + btn175a("wide", "again", "Repetir esta isla", "Run it once more");
    }
    return `<div id="isl175a" class="hz-nogl stack is175a" data-scr="isl" data-ph="${ph}">${head175a(I.es, I.en, "Volver a las islas", "Back to the islands")}
      <div class="br175a">${phases175a()}<span class="ct175a">${count}</span><span class="wo175a">Con ${E175a(I.who)}<span class="en154"> · ${E175a(I.whoEn)}</span></span></div>
      <div class="stg175a">${stage}</div><div class="ac175a">${acts}</div></div>`;
  }

  const fr175a = t => t.replace("___.", "…").replace("___", "…");
  const sent175a = (F, fi) => { const f = F.fill[fi], [a, b] = F.es.split("___"); return { a, b, w: f.es, en: F.en.replace("___", f.en) } };
  function frame175a() {
    const F = D175a.frames[U175a.f], n = D175a.frames.length;
    let body = "";
    if (U175a.fph === "see") {
      const s = sent175a(F, U175a.fi);
      body = `<div class="stg175a fs175a"><p class="fr175a" lang="es">${E175a(s.a)}<span class="sl175a" id="sl175a">${E175a(s.w)}</span>${E175a(s.b)}</p>
        <p class="le175a fe175a" id="fe175a">${E175a(s.en)}</p>
        <div class="ch175a" id="ch175a">${F.fill.map((f, j) => `<span class="cp175a${j === U175a.fi ? " on" : ""}" data-fi="${j}" lang="es">${E175a(f.es)}<i>${E175a(f.en)}</i></span>`).join("")}</div>
        <p class="hn175a">${kc175a(ico175a("playl") || "&lt;")}${kc175a(ico175a("play") || "&gt;")} cambia la palabra<span class="en154">D-pad left / right swaps the word in the slot</span></p></div>
        <div class="ac175a">${btn175a("gold wide pr175a", "check", "¿Qué dice? · prueba de 3 ", "Quick check: 3 questions")}${btn175a("wide", "fnext", "Siguiente frase", "Next frame")}</div>`;
    } else if (U175a.fph === "q") {
      const q = U175a.q, m = F.fill.length, ans = [0, 2, m > 4 ? 4 : 1][q] % m, ds = [(ans + 1) % m, (ans + 2) % m], cand = [ans, ds[0], ds[1]], ord = order175a(U175a.f, q), pk = U175a.qpick;
      const en = F.en.replace("___", F.fill[ans].en);
      const ob = ord.map((o, x) => { const fi = cand[o], s = sent175a(F, fi), st = pk < 0 ? "" : o === 0 ? " ok175a" : o === pk ? " no175a" : " dim175a";
        return `<button type="button" class="btn op175a${st}" data-a175a="qpick" data-o="${o}" lang="es"${pk >= 0 ? " disabled" : ""}><span class="ox175a">${x + 1}</span>${E175a(s.a + s.w + s.b)}</button>` }).join("");
      body = `<div class="stg175a"><p class="ask175a">¿Qué dice? · ${q + 1} de 3<span class="en154">${E175a(en)}</span></p></div>
        <div class="ac175a"><div class="ops175a" role="group" aria-label="Opciones">${ob}</div>${pk >= 0 ? btn175a("gold wide pr175a", "qnext", (q < 2 ? "Siguiente" : "Ver resultado "), q < 2 ? "Next" : "See how it went") : ""}</div>`;
    } else {
      body = `<div class="stg175a"><div class="lc175a big175a"><span class="wh175a">${E175a(fr175a(F.es))}</span><p class="ln175a">${U175a.qright} de 3</p><p class="le175a">${U175a.qright === 3 ? "La frase ya es tuya" : "Cambia la palabra otra vez y vuelve a probar"}</p></div></div>
        <div class="ac175a">${btn175a("gold wide pr175a", "fnext", "Siguiente frase ", "Next frame")}${btn175a("wide", "fagain", "Repetir esta frase", "Repeat this frame")}</div>`;
    }
    return `<div id="isl175a" class="hz-nogl stack fm175a" data-scr="frm" data-fph="${U175a.fph}">${head175a("Frases marco", "Frame " + (U175a.f + 1) + " of " + n + " · " + fr175a(F.en),"Volver a las islas", "Back to the islands")}${body}</div>`;
  }

  /* ---------- render + wiring ---------- */
  function render175a() {
    const v = V175a(); if (!v) return;
    v.innerHTML = U175a.scr === "isl" ? island175a() : U175a.scr === "frm" ? frame175a() : hub175a();
    const root = v.querySelector("#isl175a");
    root.addEventListener("click", click175a);
    if (U175a.scr === "isl" && U175a.ph === "listen") { const l = isl175a().lines[U175a.k]; if (l) say175a(l.es, l.clip === true) }
    const bk = root.querySelector("[data-b175a=back]"); if (bk) bk.onclick = e => { e.preventDefault(); e.stopPropagation(); back175a() };
    let f = null;
    if (U175a.scr === "hub" && U175a.hubFocus) { f = root.querySelector('[data-f175a="' + U175a.hubFocus + '"]'); U175a.hubFocus = null }
    if (!f) f = root.querySelector(".pr175a") || root.querySelector(".op175a:not([disabled])") || root.querySelector(".rb175a") || root.querySelector(".ic175a");
    if (f) { want175a = f; try { f.focus({ preventScroll: true }) } catch (_) { }
      /* a payout / stamp elsewhere can pull the ring to the back button a moment later: put it back once if the player has not moved */
      [250, 700].forEach(ms => setTimeout(() => { try { const a = document.activeElement; if (f.isConnected && root.isConnected && (!a || a === document.body || (a.matches && a.matches("[data-b175a=back]")))) { want175a = f; f.focus({ preventScroll: true }) } } catch (_) { } }, ms)) }
  }
  function click175a(e) {
    const ch = e.target.closest && e.target.closest(".cp175a"); if (ch) { setFill175a(+ch.dataset.fi); return }
    const b = e.target.closest && e.target.closest("[data-a175a]"); if (!b || b.disabled) return;
    const a = b.dataset.a175a; tap175a();
    if (a === "isl") { U175a.scr = "isl"; U175a.i = +b.dataset.n; U175a.ph = "listen"; U175a.k = 0; U175a.pick = -1; U175a.miss = 0; U175a.rates = []; U175a.rev = false; U175a.end = null; return render175a() }
    if (a === "frm") { U175a.scr = "frm"; U175a.f = +b.dataset.n; U175a.fi = 0; U175a.fph = "see"; return render175a() }
    if (a === "hub") { U175a.hubFocus = "i" + U175a.i; U175a.scr = "hub"; return render175a() }
    if (a === "next") { U175a.k++; return render175a() }
    if (a === "toRehearse") { U175a.ph = "rehearse"; U175a.k = 0; U175a.pick = -1; return render175a() }
    if (a === "pick") { const o = +b.dataset.o, I = isl175a(); U175a.pick = o; if (o !== 0) U175a.miss++; ans175a("isl175:" + I.id + ":" + pl175a()[U175a.k], o === 0, "recent", 3); return render175a() }
    if (a === "rnext") { U175a.pick = -1; if (U175a.k < pl175a().length - 1) U175a.k++; else { U175a.ph = "say"; U175a.k = 0; U175a.rev = false } return render175a() }
    if (a === "reveal") { U175a.rev = true; return render175a() }
    if (a === "rate") { const r = +b.dataset.r, I = isl175a(); U175a.rates.push(r);
      if (r !== 2) ans175a("dilo175:" + I.id + ":" + pl175a()[U175a.k], r === 3, "prod", 0);
      if (U175a.k < pl175a().length - 1) { U175a.k++; U175a.rev = false } else finish175a();
      render175a();
      /* the payout runs after the end card is up and focused, so its popup hands the focus back to the card */
      if (payNow175a) { const g = payNow175a; payNow175a = 0; setTimeout(() => { try { if (typeof gainCash === "function") { const c0 = +st.cash || 0; gainCash(g); const d = Math.round((+st.cash || 0) - c0);
        /* the card says what really landed (gainCash applies boosts and the pay rules) */
        if (d > 0) { if (U175a.end) U175a.end.paid = d; const el = document.getElementById("pd175a"); if (el) el.textContent = "+$" + d } } } catch (_) { } }, 60) }
      return }
    if (a === "again") { U175a.ph = "listen"; U175a.k = 0; U175a.pick = -1; U175a.miss = 0; U175a.rates = []; U175a.rev = false; U175a.end = null; return render175a() }
    if (a === "check") { U175a.fph = "q"; U175a.q = 0; U175a.qpick = -1; U175a.qright = 0; return render175a() }
    if (a === "qpick") { const o = +b.dataset.o, F = D175a.frames[U175a.f]; U175a.qpick = o; if (o === 0) U175a.qright++; ans175a("frm175:" + F.id + ":" + U175a.q, o === 0, "recent", 3); return render175a() }
    if (a === "qnext") { U175a.qpick = -1; if (U175a.q < 2) U175a.q++; else { U175a.fph = "end"; const s = S175a(); s.fr[D175a.frames[U175a.f].id] = td175a(); sv175a() } return render175a() }
    if (a === "fnext") { U175a.f = (U175a.f + 1) % D175a.frames.length; U175a.fi = 0; U175a.fph = "see"; return render175a() }
    if (a === "fagain") { U175a.fi = 0; U175a.fph = "see"; return render175a() }
  }
  function finish175a() {
    const I = isl175a(), s = S175a(), t = td175a(), of = pl175a().length;
    const right = of - U175a.miss, good = U175a.rates.filter(r => r === 3).length, well = U175a.miss <= 1 && !U175a.rates.includes(1);
    /* only the first finished run of the day can count toward «Isla dominada» (a repeat minutes later is memory, not mastery) */
    const first = s.pay[I.id] !== t;
    let paid = 0;
    if (first) { s.pay[I.id] = t; const p = PAY175a(); paid = p.shown; payNow175a = p.give; }
    if (well && first) { const w = s.well[I.id] = s.well[I.id] || []; if (!w.includes(t)) w.push(t); if (w.length > 10) w.splice(0, w.length - 10) }
    sv175a();
    U175a.end = { right, good, of, paid, well: (s.well[I.id] || []).includes(t), dom: mastered175a(I.id) }; U175a.ph = "end";
  }
  /* the frame slot: one word swaps in place, 120 ms feedback, no full redraw */
  function setFill175a(fi) {
    const F = D175a.frames[U175a.f], m = F.fill.length; U175a.fi = ((fi % m) + m) % m;
    const v = V175a(), sl = v && v.querySelector("#sl175a"); if (!sl) return render175a();
    const s = sent175a(F, U175a.fi); sl.textContent = s.w; v.querySelector("#fe175a").textContent = s.en;
    v.querySelectorAll("#ch175a .cp175a").forEach((c, j) => c.classList.toggle("on", j === U175a.fi));
    tap175a();
    if (!reduce175a()) try { sl.animate([{ transform: "translateY(-5px)", opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 120, easing: "ease-out" }) } catch (_) { }
    LOG175a.push({ swap: U175a.fi });
  }
  const swap175a = d => setFill175a(U175a.fi + d);
  const seeing175a = () => { const r = document.getElementById("isl175a"); return !!r && U175a.scr === "frm" && U175a.fph === "see" };

  /* ---------- pad: outermost HZsc77 while an Islas screen is up ---------- */
  let pre175a = null, ax175a = 0, stick175a = null;
  function hook175a(down, fe, setFocus) {
    const root = document.getElementById("isl175a"), v = V175a();
    if (!root || !v || v.hidden || !v.contains(root)) return null;
    if (want175a) { if (want175a.isConnected && typeof setFocus === "function") setFocus(want175a); stick175a = { el: want175a, t: performance.now() + 1500 }; want175a = null }
    /* for 1.5 s after a screen change the ring stays on the screen's main button unless the player moves it (a payout or stamp elsewhere
       can pull it to the back button) */
    if (stick175a) { if (down(12) || down(13) || down(14) || down(15) || performance.now() > stick175a.t || !stick175a.el.isConnected) stick175a = null;
      else if (fe !== stick175a.el && (!fe || (fe.matches && fe.matches("[data-b175a=back]"))) && typeof setFocus === "function") setFocus(stick175a.el) }
    const P = window.HZpadM, ax = P && P.axes ? +P.axes[0] || 0 : 0, axE = Math.abs(ax) > .6 && Math.abs(ax175a) <= .6 ? Math.sign(ax) : 0; ax175a = ax;
    const L = down(14) || axE < 0, R = down(15) || axE > 0;
    if (seeing175a() && (L || R)) { swap175a(L ? -1 : 1); if (pre175a && pre175a.isConnected && typeof setFocus === "function") setFocus(pre175a); return true }
    if (!down(12) && !down(13) && !down(14) && !down(15) && !axE) pre175a = fe;
    if (down(2) || down(3) || down(4) || down(5) || down(6) || down(7)) return true;   /* X / Y / bumpers / triggers do nothing here */
    return false;
  }
  function install175a() {
    const prev = window.HZsc77; if (prev && prev.__175a) return;
    const w = function (down, fe, setFocus) { let r = null; try { r = hook175a(down, fe, setFocus) } catch (_) { r = null } if (r !== null) return r; return prev ? prev.apply(this, arguments) : false };
    w.__175a = 1; window.HZsc77 = w;
  }
  install175a(); [900, 2600, 6500].forEach(ms => setTimeout(install175a, ms));
  /* keyboard: arrows swap, Escape backs out (window capture, before the page's own handlers) */
  window.addEventListener("keydown", e => {
    const root = document.getElementById("isl175a"); if (!root || !root.isConnected) return;
    if (seeing175a() && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); e.stopImmediatePropagation(); swap175a(e.key === "ArrowLeft" ? -1 : 1); return }
    if (e.key === "Escape" || e.key === "Backspace") { e.preventDefault(); e.stopImmediatePropagation(); back175a() }
  }, true);

  /* ---------- the ☰ menu door ---------- */
  function tile175a() {
    const v = V175a(), g = v && v.querySelector("#m164 .g164"); if (!g || g.querySelector("#tl175a")) return;
    const b = document.createElement("button"); b.type = "button"; b.id = "tl175a"; b.className = "btn t164 hz-nogl tile174b tl175a"; b.dataset.en = "Family talks, frames";
    b.innerHTML = `<i class="ico174b x2" data-i="chat" aria-hidden="true">${ico175a("chat")}</i><span class="s164">Islas</span>`;
    b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); tap175a(); open175a() });
    g.appendChild(b); g.classList.add("g9175a");
    try { if (window.HZun174b && HZun174b.pass) HZun174b.pass() } catch (_) { }
  }
  if (typeof renderMenu === "function") { const rm175a = renderMenu; renderMenu = function renderMenu175a() { const r = rm175a.apply(this, arguments); [0, 90, 420, 900].forEach(ms => setTimeout(() => { try { tile175a() } catch (_) { } }, ms)); return r }; renderMenu.__z175a = 1; window.renderMenu = renderMenu }
  try { const v = V175a(); if (v) { let q = 0; new MutationObserver(() => { if (q) return; q = 1; Promise.resolve().then(() => { q = 0; try { tile175a(); if (document.getElementById("isl175a")) { install175a();
        /* an old dead-end fixer (fixDeadEnds) can slip a «Siguiente paso» button into a result card; Islas cards have their own way on */
        v.querySelectorAll("#isl175a [data-hz-next-fixed]").forEach(x => x.remove()) } } catch (_) { } }) }).observe(v, { childList: true, subtree: true }) } } catch (_) { }

  window.HZisl175a = { open: open175a, back: back175a, state: () => U175a, log: LOG175a, needs: NEEDS175a, data: D175a, swap: swap175a, mastered: mastered175a, save: S175a, render: render175a, order: order175a };
})();
