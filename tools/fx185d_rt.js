/* fx185d runtime. Injected by tools/fx185d.js before </body>. Names end in 185d. No chance, no timers, nothing leaves the page.
   A  Map speech bubbles (window.HZbark171b / HZbub171b, moved here from fx171b): a bubble is placed clear of every DOM panel over the
      map (goal card, tip card, zone label, HUD, dialogue box), of its speaker and of the other bubbles, at the free spot nearest to
      its usual place above the head; its tail points at the speaker. Panel rects are read only while a bubble is up, 4 times a second.
      During a map frame the bubbles are queued and drawn last (HZ185d.begin / flush), so no pin or arrow lands on the words.
   C  English sub-lines for the dialogue-box lines that had none (HZGL.line). */
(function () {
  'use strict';
  if (window.HZ185d) return;
  const D = document, stat = window.HZ185d = { reads: 0, last: [] };

  /* ---------- A: where a bubble may go ---------- */
  const FONT = '"Chakra Petch", system-ui, sans-serif';
  const SLATE = 'rgba(28,34,48,.96)', LINE = 'rgba(233,237,245,.22)', INK = '#e9edf5', INK2 = '#aab3c5';
  let gold = '';
  const gold185d = () => gold || (gold = (getComputedStyle(D.documentElement).getPropertyValue('--gold') || '').trim() || '#f0b429');
  const hit = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const alpha = c => { if (!c || c === 'transparent') return 0; const m = /^rgba\(.*,\s*([\d.]+)\)$|\/\s*([\d.]+)\)$/.exec(c); return m ? +(m[1] || m[2]) : 1 };
  /* the visible panels over the canvas, in CSS pixels; full-screen layers are looked into, not counted */
  function panels185d(cv, c, out, box) {
    for (const e of box.children) {
      if (/^(SCRIPT|STYLE|CANVAS|TEMPLATE|LINK|BR)$/.test(e.tagName)) continue;
      if (e.contains(cv)) { panels185d(cv, c, out, e); continue }
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .1) continue;
      const q = e.getBoundingClientRect(), r = { l: q.left, t: q.top, r: q.right, b: q.bottom }, over = hit(r, c);
      if (over && over < .7 * (c.r - c.l) * (c.b - c.t) && (alpha(cs.backgroundColor) > .15 || cs.backgroundImage !== 'none' || /^(BUTTON|IMG|svg)$/.test(e.tagName) ||
        [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()))) { out.push(r); continue }
      if (e.childElementCount) panels185d(cv, c, out, e);
    }
  }
  let seen = null, seenT = -1e9;
  /* {k: canvas px per CSS px, in: the part of the canvas on screen, no: the panels}, in canvas pixels */
  function space185d(cv) {
    const now = performance.now(); if (seen && seen.cv === cv && seen.w === cv.width && seen.h === cv.height && now - seenT < 250) return seen;
    const q = cv.getBoundingClientRect(), W = cv.width, H = cv.height; seenT = now; stat.reads++;
    if (!q.width || !q.height) return seen = { cv, w: W, h: H, k: 1, in: { l: 0, t: 0, r: W, b: H }, no: [] };
    const kx = W / q.width, ky = H / q.height, map = r => ({ l: (r.l - q.left) * kx, t: (r.t - q.top) * ky, r: (r.r - q.left) * kx, b: (r.b - q.top) * ky });
    const c = { l: Math.max(0, q.left), t: Math.max(0, q.top), r: Math.min(innerWidth, q.right), b: Math.min(innerHeight, q.bottom) }, out = [];
    panels185d(cv, c, out, D.body);
    return seen = { cv, w: W, h: H, k: kx, in: map(c), no: out.map(map) };
  }
  /* where each bubble on screen sits, as an offset from its usual place: {dx, dy, t} */
  const keep = {};
  /* a free spot for a w x h bubble whose usual place is (nx, ny); spk = the speaker's sprite, no = no-go rects. null when there is none.
     A new bubble takes the nearest free spot. One already up keeps its side while you walk: it slides along the panels, drifts back toward
     its usual place, and changes side only when no free spot is left beside it */
  function spot185d(id, w, h, nx, ny, spk, no, B, k) {
    const m = 8 * k, g = 12 * k, lx = B.l + m, hx = B.r - m - w, ly = B.t + m, hy = B.b - m - h; if (hx < lx || hy < ly) return null;
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), xs = [nx, spk.l - g - w, spk.r + g, lx, hx], ys = [ny, spk.b + g, spk.t - g - h, (spk.t + spk.b - h) / 2, ly, hy];
    no.forEach(o => { xs.push(o.l - m - w, o.r + m); ys.push(o.t - m - h, o.b + m) });
    const now = performance.now(), q = keep[id], held = q && now - q.t < 250 ? q : null; let tx = nx, ty = ny;
    if (held) { const v = .25 * k * (now - held.t), to = d => d - cl(d, -v, v); tx = cl(nx + to(held.dx), lx, hx); ty = cl(ny + to(held.dy), ly, hy); xs.unshift(tx); ys.unshift(ty) }
    let best = null, near = null, bd = 0, nd = 0;
    for (const y0 of ys) for (const x0 of xs) {
      const x = cl(x0, lx, hx), y = cl(y0, ly, hy), r = { l: x - m / 2, t: y - m / 2, r: x + w + m / 2, b: y + h + m / 2 };
      if (hit(r, spk) || no.some(o => hit(r, o))) continue;
      const t = Math.hypot(x - tx, y - ty), d = Math.hypot(x - nx, y - ny) + (held ? t / 2 : 0);
      if (held && (!near || t < nd)) { near = { x, y }; nd = t }
      if (!best || d < bd) { best = { x, y }; bd = d }
      if (!t) break;
    }
    if (near && nd < 30 * k) best = near;
    if (best) keep[id] = { dx: best.x - nx, dy: best.y - ny, t: now };
    return best;
  }
  function wrap185d(cx, t, max) {
    const out = []; let l = '';
    for (const w of t.split(' ')) { const n = l ? l + ' ' + w : w; if (l && cx.measureText(n).width > max) { out.push(l); l = w } else l = n }
    out.push(l); return out;
  }
  const rr = (cx, x, y, w, h, r) => { cx.beginPath(); if (cx.roundRect) cx.roundRect(x, y, w, h, r); else cx.rect(x, y, w, h) };
  /* rows: [text, font px, weight, colour, gap above]; (x, y) = the speaker's tile centre; up(h) = the usual top edge */
  function bubble185d(cx, o) {
    const S = space185d(cx.canvas), B = S.in, k = o.k, s = o.s, no = S.no.concat(stat.last.map(q => ({ l: q.x, t: q.y, r: q.x + q.w, b: q.y + q.h })));
    const spk = { l: o.x - 7 * s, t: o.y - 16 * s, r: o.x + 7 * s, b: o.y + 8 * s };
    let L, p = null;
    for (const cap of [B.r - B.l - 16 * k, 420 * k, 300 * k, 210 * k]) {
      const max = Math.min(cap, B.r - B.l - 16 * k) - o.px * 2; let w = 0, h = o.py * 2; const rows = [];
      for (const [t, f, wt, col, gap] of o.rows) { cx.font = `${wt} ${f}px ${FONT}`;
        wrap185d(cx, t, max).forEach((l, i) => { w = Math.max(w, cx.measureText(l).width); const a = i ? Math.round(f * .25) : gap; rows.push([l, f, wt, col, a]); h += f + a }) }
      const lay = { w: w + o.px * 2, h, rows }; if (L && lay.h === L.h) continue;
      if (!L) L = lay;
      p = spot185d(o.id + o.rows.map(r => r[0]).join(), lay.w, lay.h, o.x - lay.w / 2, o.up(lay.h), spk, no, B, k); if (p) { L = lay; break }
    }
    const { w, h } = L, m = 8 * k;
    if (!p) p = { x: Math.max(B.l + m, Math.min(B.r - m - w, o.x - w / 2)), y: Math.max(B.t + m, Math.min(B.b - m - h, o.up(h))), free: false };
    const x = p.x, y = p.y;
    cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; cx.fillStyle = SLATE; cx.strokeStyle = LINE; cx.lineWidth = Math.max(1, Math.round(k));
    rr(cx, x, y, w, h, Math.round(8 * k)); cx.fill(); cx.stroke();
    /* the tail: from the edge that faces the speaker, toward the nearest point of the sprite */
    const mid = (a, b, v) => Math.max(a, Math.min(b, v)), tl = o.tail, side = spk.t >= y + h ? 'b' : spk.b <= y ? 't' : o.x > x + w / 2 ? 'r' : 'l';
    const ax = side === 'l' ? spk.r : side === 'r' ? spk.l : o.x, ay = side === 'b' ? spk.t : side === 't' ? spk.b : o.y - 6 * s;
    const bx = side === 'l' ? x : side === 'r' ? x + w : mid(x + 14 * k, x + w - 14 * k, ax), by = side === 't' ? y : side === 'b' ? y + h : mid(y + 14 * k, y + h - 14 * k, ay);
    const dist = Math.hypot(ax - bx, ay - by) || 1, len = dist > 40 * k ? 26 * k : Math.min(tl, dist), tx = bx + (ax - bx) / dist * len, ty = by + (ay - by) / dist * len, v = side === 'l' || side === 'r';
    cx.fillStyle = SLATE; cx.beginPath(); cx.moveTo(bx - (v ? 0 : tl), by - (v ? tl : 0)); cx.lineTo(tx, ty); cx.lineTo(bx + (v ? 0 : tl), by + (v ? tl : 0)); cx.closePath(); cx.fill();
    let yy = y + o.py;
    for (const [t, f, wt, col, gap] of L.rows) { yy += gap + f; cx.fillStyle = col; cx.font = `${wt} ${f}px ${FONT}`; cx.fillText(t, x + w / 2, yy - Math.round(f * .15)) }
    stat.last.push({ id: o.id, x, y, w, h, tx, ty, ax: o.x, ay: o.y, free: p.free !== false, lines: L.rows.length });
  }
  function bark185d(cx, n, x, y, s, W, t) {
    const k = space185d(cx.canvas).k, f0 = Math.round(Math.max(12 * k, 2.8 * s)), f1 = Math.round(Math.max(14 * k, 3.6 * s)), f2 = Math.round(Math.max(12 * k, 2.9 * s)), gap = Math.round(4 * k), rows = [];
    const name = String((n && (n.n || n.name)) || '').split(' · ')[0], es = String(t && t[0] || ''), en = String(t && t[1] || '');
    if (name) rows.push([name, f0, 700, gold185d(), 0]);
    rows.push([es, f1, 700, INK, name ? gap : 0]); if (en) rows.push([en, f2, 500, INK2, gap]);
    bubble185d(cx, { id: 'bark', x, y, s, k, px: Math.round(12 * k), py: Math.round(10 * k), tail: Math.round(6 * k), rows, up: h => y - 22 * s - h });
    const q = window.HZ171b; if (q) { q.bark++; const l = q.lastBark; if (!l || l.name !== name || l.es !== es || l.f1 !== f1 / k) q.lastBark = { name, es, f0: f0 / k, f1: f1 / k, f2: f2 / k } }
  }
  /* (x, y) is the top of the speaker's head here */
  function bub185d(cx, n, x, y, s, text) {
    const k = space185d(cx.canvas).k, f = Math.round(Math.max(14 * k, 4 * s));
    bubble185d(cx, { id: 'b:' + (n && n.id), x, y: y + 16 * s, s, k, px: Math.round(8 * k), py: Math.round(5.6 * k), tail: Math.round(5 * k), rows: [[String(text), f, 700, INK, 0]], up: h => y - h });
    const q = window.HZ171b; if (q) { q.bub++; const l = q.lastBub; if (!l || l.text !== text || l.f !== f / k) q.lastBub = { text, f: f / k } }
  }
  let queue = null, depth = 0;
  const draw = (f, a) => { const cx = a[0]; cx.save(); cx.globalAlpha = 1; try { f(...a) } finally { cx.restore() } };
  const enter = f => function () { if (queue) queue.push([f, arguments]); else { stat.last = []; draw(f, arguments) } };
  /* the map wrapper can be installed twice, one inside the other: only the outer pair counts */
  stat.begin = () => { if (!depth++) queue = [] };
  stat.flush = () => { if (--depth) return; const q = queue || []; queue = null; stat.last = []; q.sort((a, b) => (b[0] === bark185d) - (a[0] === bark185d)).forEach(e => { try { draw(e[0], e[1]) } catch (_) { } }) };
  window.HZbark171b = enter(bark185d);
  window.HZbub171b = enter(bub185d);

  /* ---------- C: English for dialogue-box lines ---------- */
  const EN = {
    /* street calls and stalls */
    "¡Centro, Bazurto, Manga! ¡Súbase, que hay puesto!": "Centro, Bazurto, Manga! Hop on, we've got seats!",
    "¡Lancha, lancha! ¡Ya salimos!": "Boat, boat! We're leaving now!",
    "¡Mojarra frita, pargo rojo, bocachico! A la orden, mi amor.": "Fried mojarra, red snapper, bocachico! At your service, love.",
    "¡Mango biche, mango maduro! A la orden, mi llave.": "Green mango, ripe mango! At your service, buddy.",
    "¡Cocadas, alegrías, caballitos! ¿Qué te provoca, cariño?": "Cocadas, alegrías, caballitos! What are you in the mood for, dear?",
    "¡Embolada, embolada! ¿Le embolo los zapatos, mi llave?": "Shoeshine, shoeshine! Shall I shine your shoes, buddy?",
    "¡Paseo en coche por la Ciudad Amurallada! Lucero y yo lo llevamos.": "Carriage rides through the Walled City! Lucero and I will take you.",
    "¡Esta noche hay verbena, mi gente! El picó está listo.": "There's a street party tonight, people! The sound system is ready.",
    "Sombreros vueltiaos, abanicos y mochilas de caña flecha. Todo hecho a mano.": "Vueltiao hats, fans and cane-fiber bags. All handmade.",
    /* what a neighbour remembers about you */
    "Mi mamá no para de hablar de ti. ¡Le encantaste!": "My mom won't stop talking about you. She loved you!",
    "Mi papá dice que vas mejorando. ¡Ánimo, amor!": "My dad says you're getting better. Keep it up, love!",
    "Te escuché hablando con todo el barrio. ¡Qué orgullo!": "I heard you talking with the whole barrio. I'm so proud!",
    "Me contaron que usted es un hombre honesto. Eso vale más que el oro.": "They tell me you're an honest man. That's worth more than gold.",
    "Ya lo oigo más suelto hablando, mijo. Así se aprende.": "You sound more relaxed when you talk, son. That's how you learn.",
    "Hijo, la honestidad abre puertas. Piénselo.": "Son, honesty opens doors. Think about it.",
    "¡Usted sí es honrado, mijo! Aquí siempre tiene crédito.": "You really are honest, dear! Your credit is always good here.",
    "Oiga, ya pide como costeño. ¡Eso me gusta!": "Hey, you order like a costeño now. I like that!",
    "Mmm… cuente bien el cambio, mijo.": "Hmm… count the change carefully, dear.",
    "¡Tú sí eres buena llave! Siempre estás pendiente.": "You're a real friend! You're always looking out for people.",
    "¡Ey, mi llave! Ya te salen las palabras solas.": "Hey, buddy! The words come out on their own now.",
    "Ey, mi llave, ¿y tú dónde andabas? Te perdiste.": "Hey, buddy, where have you been? You disappeared.",
    "Se le nota el liderazgo, mijo. La gente lo sigue.": "You're a leader, son, it shows. People follow you.",
    "Con ese español, ya puede liderar hasta la reunión familiar.": "With that Spanish you could even run the family gathering.",
    "Ya habla como un costeño, mijo. ¡Dios me lo bendiga!": "You talk like a costeño now, dear. God bless you!",
    "Lo vi practicando esas situaciones. Muy bien hecho, mijo.": "I saw you practicing those situations. Very well done, dear.",
    "Limpio total. Ni una herida. ¡Qué disciplina!": "All clear. Not one wound. What discipline!",
    "Vi que hoy curó heridas. Así se hace.": "I saw you healed some wounds today. That's the way.",
    "Ya le va agarrando el tiro al taxi. ¡Bien ahí!": "You're getting the hang of the taxi. Nice one!",
    "¡Ese español suena más sabroso cada día! ¿Otra posta negra?": "That Spanish sounds tastier every day! Another posta negra?",
    "¡Epa! Ya entiendes cuando hablo rápido. ¡Vas volando!": "Hey! You understand me now when I talk fast. You're flying!",
    "Mijo, en esta casa usted ya es de la familia.": "Son, in this house you're already family.",
    "Me gusta que practique. Así se llega lejos.": "I like that you practice. That's how you go far.",
    /* the family's moments */
    "Mijo, aquí siempre hay un plato para ti.": "Son, there's always a plate for you here.",
    "Ven, te enseño la receta de mi arroz con coco. Pero es secreta, ¿oíste?": "Come, I'll teach you my coconut rice. But it's a secret, you hear?",
    "¡Ay, mírenlo! Ya habla más que Baye.": "Look at him! He talks more than Baye now.",
    "Tú ya eres de la casa.": "You're part of this house now.",
    "¡Eso, mijo! Prende la cámara, que el dominó no se juega solo.": "That's it, son! Turn your camera on, dominoes don't play themselves.",
    "Oye, tu español va mejorando. Se nota el esfuerzo.": "Hey, your Spanish is improving. The effort shows.",
    "Con ese acento, te van a confundir con un costeño... ¡o con un gringo perdido!": "With that accent they'll take you for a costeño... or a lost gringo!",
    "Para mí, ya eres como un hijo.": "To me, you're already like a son.",
    "¡Ajá, hermano! Bienvenido al combo.": "What's up, bro! Welcome to the crew.",
    "Te reservé un puesto en el equipo del barrio.": "I saved you a spot on the neighborhood team.",
    "¿Y qué, todavía estás «embarazado»?": "So, still «pregnant»?",
    "Tú eres mi hermano, mi llave.": "You're my brother, buddy.",
    "Oye, hermano, tu español ya suena costeño. ¡Bacano!": "Hey, bro, your Spanish already sounds costeño. Cool!",
    "Trabajo en ciberseguridad, hermano. Si algún día te hackean, me llamas.": "I work in cybersecurity, bro. If you ever get hacked, call me.",
    "Tu acento todavía es chistoso, pero ya te entiendo todo.": "Your accent is still funny, but I understand everything now.",
    "Cuida mucho a mi hermana, ¿oíste? Eres un buen tipo.": "Take good care of my sister, you hear? You're a good guy.",
    "Mucho gusto, mijo. Que Dios te bendiga.": "Nice to meet you, son. God bless you.",
    "Tienes que venir a mi casa. Hago un mote de queso que te mueres.": "You have to come over. I make a mote de queso to die for.",
    "Ajá, ¿y ya aprendiste a bailar? Porque en esta familia el que no baila, no come.": "So, have you learned to dance? In this family, if you don't dance, you don't eat.",
    "Tú ya eres de la familia, mijo. Aquí te queremos.": "You're family now, son. We love you here.",
    "¡Aló, mijo! ¿Vienes el domingo al almuerzo?": "Hello, son! Are you coming to lunch on Sunday?",
    "Oye, hermano, ¿jugamos fútbol mañana en la tarde?": "Hey, bro, shall we play soccer tomorrow afternoon?",
    "¿Viste el partido anoche? ¡Qué golazo!": "Did you see the game last night? What a goal!",
    "¿Me ayudas con mi inglés para una entrevista?": "Can you help me with my English for an interview?",
    "Mijo, hice arroz con coco. ¿Quieres?": "Son, I made coconut rice. Want some?",
    "¡Mijo, vente que hay fiesta en la cuadra! ¿Bailas?": "Son, come over, there's a party on the block! Do you dance?",
    "¡Erda, qué discurso! ¡Salud!": "Wow, what a speech! Cheers!",
    "Ay, mijo, me hiciste llorar.": "Oh, son, you made me cry.",
    "¿Y qué, ya no estás «embarazado»?": "So, you're not «pregnant» anymore?",
    "¡Ese es de los nuestros!": "He's one of us!",
    "¡Salud, hermano! Eso merece otra ronda.": "Cheers, bro! That deserves another round.",
    "Estoy muy orgullosa de ti.": "I'm very proud of you.",
    "¡Amor, llegó el día! Tenemos los pasajes para Cartagena. ¿Listo para conocer a toda la familia?": "Love, the day is here! We have the tickets to Cartagena. Ready to meet the whole family?",
    "¡Amor! Mis papás nos invitaron a almorzar. ¿Vamos? Remember: usted with my parents.": "Love! My parents invited us to lunch. Shall we go? Remember: usted with my parents.",
    /* hellos, by neighbour */
    "¡Hola, mi amor!": "Hi, love!", "¡Hola, mi amor! ¿Cómo vas?": "Hi, love! How's it going?", "Amor, ¿qué más? Cuéntame de tu día.": "Love, what's up? Tell me about your day.",
    "¡Ey, mi vida! ¿Qué hubo pues? Échame el cuento.": "Hey, darling! What's new? Tell me all about it.",
    "¿Qué más, mi llave?": "What's up, buddy?", "¿Qué más, mi llave? ¿Todo bien?": "What's up, buddy? All good?", "¿Qué hubo, llave? ¿Todo bien o qué?": "What's up, buddy? All good or what?",
    "¡Ajá, mi llave! ¿Qué es la vaina hoy?": "Hey, buddy! What's going on today?",
    "Buenas, mijo.": "Good afternoon, son.", "Buenas tardes, mijo. ¿Cómo está?": "Good afternoon, son. How are you?", "Buenas tardes, mijo. ¿Cómo le ha ido?": "Good afternoon, son. How have you been?",
    "Siga, mijo, siga. ¿Cómo me le va?": "Come in, son, come in. How are you doing?",
    "¡A la orden, mijo!": "At your service, dear!", "¡A la orden, mijo! ¿Qué le provoca?": "At your service, dear! What would you like?", "¡A la orden! ¿Qué le provoca hoy, mijo?": "At your service! What would you like today, dear?",
    "¡Ay, mijo, a la orden! ¿Qué va a llevar, pues?": "Oh, dear, at your service! What will you have, then?",
    "Buenos días.": "Good morning.", "Buenos días. ¿Cómo se siente?": "Good morning. How do you feel?", "Buenos días. ¿Cómo se siente hoy?": "Good morning. How do you feel today?",
    "Buenas, buenas. ¿Cómo amaneció hoy?": "Hello, hello. How are you this morning?",
    "La paz, hijo.": "Peace be with you, son.", "La paz, hijo. ¿Cómo está?": "Peace be with you, son. How are you?", "La paz del Señor, hijo. ¿Cómo va todo?": "The Lord's peace, son. How is everything?",
    "La paz, hijo. ¿Qué tal la semana, pues?": "Peace be with you, son. How was your week?",
    "¡Buenos días! ¿Listo?": "Good morning! Ready?", "¡Buenos días! ¿Listo para hoy?": "Good morning! Ready for today?", "¡Buenos días! ¿Qué aprendió ayer?": "Good morning! What did you learn yesterday?",
    "¡Buenas! A ver, cuénteme algo en español.": "Hello! Let's see, tell me something in Spanish.",
    "¡Ay, mijo lindo!": "Oh, sweet boy!", "¡Ay, mijo lindo! ¿Ya comió?": "Oh, sweet boy! Have you eaten?", "¡Ay, mijo! ¿Ya comió? Siéntese, pues.": "Oh, dear! Have you eaten? Sit down, then.",
    "¡Ay, mijo lindo! Venga, venga, que hay sancocho.": "Oh, sweet boy! Come, come, there's sancocho.",
    "¡Primo! ¿Qué más?": "Cousin! What's up?", "¡Ey, primo! ¿Qué hubo? ¿Todo bacano?": "Hey, cousin! What's up? Everything cool?", "¡Ajá, primo! ¿Qué es lo que es?": "Hey, cousin! What's the word?",
    "¡Sobrino! ¿Una partidita?": "Nephew! A quick game?", "¡Sobrino! ¿Una partidita de dominó?": "Nephew! A quick game of dominoes?", "¡Sobrino! ¿Qué más? ¿Jugamos una?": "Nephew! What's up? Shall we play one?",
    "¡Ajá, sobrino! Siéntate que te voy a ganar.": "Hey, nephew! Sit down, I'm going to beat you.",
    "¡Hola! Mira estos perritos.": "Hi! Look at these puppies.", "¡Hola! ¿Viste los perritos?": "Hi! Did you see the puppies?", "¡Hola! ¿Qué más? Los perritos te extrañaron.": "Hi! What's up? The puppies missed you.",
    "¡Ey! ¿Qué más? Ven, mira este perrito.": "Hey! What's up? Come, look at this puppy.",
    "¡Firme! Buenos días.": "Attention! Good morning.", "¡Firme! Buenos días. ¿Listo?": "Attention! Good morning. Ready?", "Buenos días. Reporte: ¿cómo va el español?": "Good morning. Report: how's the Spanish going?",
    "¡Firme! A ver, reporte en español.": "Attention! Let's hear your report, in Spanish.",
    "¡Tinto, tinto!": "Coffee, coffee!", "¡Tinto, tinto! ¿Qué le provoca?": "Coffee, coffee! What would you like?", "¡Buenas! ¿Lo de siempre?": "Hello! The usual?", "¡Ajá, mijo! ¿Tintico o qué?": "Hey, son! A little coffee or what?",
    "¡Hola! ¿Qué más?": "Hi! What's up?", "¿Qué más? ¿Cómo va todo?": "What's up? How's everything?", "¡Ajá! ¿Qué más?": "Hey! What's up?",
    "¿Qué más? Cuénteme algo.": "What's up? Tell me something.",
    /* cheers */
    "¡Eso, mi amor!": "That's it, love!", "¡Así se hace, mi vida!": "That's the way, darling!", "¡Qué orgullo, amor!": "I'm so proud, love!",
    "¡De una, llave!": "Right on, buddy!", "¡Bacano, llave!": "Cool, buddy!", "¡Eso es, mi llave!": "That's it, buddy!",
    "Muy bien, mijo. Así es.": "Very good, son. That's right.", "Bien dicho, mijo.": "Well said, son.", "Eso, con respeto. Muy bien.": "That's it, with respect. Very good.",
    "¡Eso sí es hablar, mijo!": "Now that's talking, dear!", "¡Ajá! ¡Muy bien!": "There you go! Very good!", "¡Qué bien habla ya!": "You speak so well now!",
    "Excelente. Así se fija en la memoria.": "Excellent. That's how it sticks in your memory.", "Muy bien. Eso ya es suyo.": "Very good. That one's yours now.", "Perfecto.": "Perfect.",
    "¡Gloria a Dios! Bien hecho, hijo.": "Glory to God! Well done, son.", "Muy bien, hijo.": "Very good, son.", "Dios le pague. ¡Qué bien!": "God reward you. Very good!",
    "¡Excelente! Eso se aprende usándolo.": "Excellent! You learn it by using it.", "¡Muy bien!": "Very good!", "¡Eso! Ya lo tiene.": "That's it! You've got it.",
    "¡Qué orgullo, mijo!": "I'm so proud, dear!", "¡Ay, qué lindo habla!": "Oh, you speak so nicely!", "¡Bien, mijo, bien!": "Good, dear, good!",
    "¡Uy, primo, bacano!": "Ooh, cousin, cool!", "¡Eso, primo!": "That's it, cousin!", "¡Ajá! ¡Qué nota, primo!": "Yeah! Awesome, cousin!",
    "¡Capicúa! Así se juega, sobrino.": "Capicúa! That's how you play, nephew.", "¡Eso, sobrino!": "That's it, nephew!", "¡Ganaste esa, sobrino!": "You won that one, nephew!",
    "¡Qué chévere!": "How nice!", "¡Eso!": "That's it!", "¡Muy bien, qué chévere!": "Very good, how nice!",
    "¡Misión cumplida, soldado!": "Mission accomplished, soldier!", "¡Así se hace!": "That's the way!", "Bien. Objetivo asegurado.": "Good. Objective secured.",
    "¡Eso, mijo! ¡Así se pide!": "That's it, son! That's how you order!", "¡Qué bien pedido!": "Very well ordered!", "¡Bien pedido, mijo!": "Well ordered, son!",
    /* the story of the barrio */
    "El Olvido no se come cualquier palabra: se come los nombres. Cada jefe que vences devuelve uno.": "El Olvido doesn't eat just any word: it eats names. Every boss you beat brings one back.",
    "Mijo, le presto la bici. Pero no me lea el correo de los vecinos, ¿oyó?": "Son, I'll lend you the bike. But don't read the neighbors' mail, you hear?",
    "Yo tengo una lista de nombres. Cada vez que te aprendes uno, lo tacho. Faltan muchos, mijo.": "I have a list of names. Every time you learn one, I cross it off. Lots to go, dear.",
    "El taller abre de noche. Te dejé el scooter cargado. ¡No me lo rayes, sobrino!": "The garage opens at night. I left the scooter charged for you. Don't scratch it, nephew!",
    "Amor, alguien le está dando nombres al Olvido. La letra es redonda, de oficina.": "Love, someone is feeding names to El Olvido. The handwriting is round, office-style.",
    "Mi mototaxi pasa por el monte sin despertar a nadie. Es tuyo un rato.": "My mototaxi rolls through the tall grass without waking anyone. It's yours for a while.",
    "¡Llave! En la Aduana te sellaron los papeles y te miraron raro. Toma, con esto llegas a todo lado.": "Buddy! At Customs they stamped your papers and gave you a weird look. Here, with this you get everywhere.",
    "Hijo, todos los nombres robados pasan por una sola oficina: la Notaría. Aprende las palabras antes de hablar.": "Son, every stolen name goes through one office: the Notary. Learn the words before you speak.",
    "Mi amor, desde el aire se ve todo el barrio. El final está cerca.": "My love, from the air you can see the whole barrio. The ending is close.",
    /* talk that grows with you */
    "Tranquilo, te hablo despacito.": "Easy, I'll talk slowly.", "Vas bien. Ahora te hablo normal, ¿listo?": "You're doing well. I'll talk normally now, OK?", "¡Ey, ya te defiendes en español!": "Hey, you get by in Spanish now!",
    "¡Erda, ya hablas como uno de aquí!": "Wow, you already talk like someone from here!", "¡Ajá, mi llave! ¿Seguro que no eres costeño?": "Ha, buddy! Are you sure you're not from the coast?",
    "Mañana te la pregunto.": "I'll ask you tomorrow.", "Mañana se la pregunto.": "I'll ask you tomorrow.",
    "Oye, esta se te escapó. Te la explico.": "Hey, you missed this one. Let me explain it.", "Ahora tú.": "Your turn.",
    "Un tintico, bien cargado. Game saved.": "A little black coffee, nice and strong. Game saved.", "Vacío. Somebody already opened it.": "Empty. Somebody already opened it.",
    /* street signs */
    "Al norte · North-west: BARRIO NORTE · Etapa 2. La Universidad, La Iglesia, La Notaría, La Tienda, Library.": "North-west: the North Barrio, Stage 2. The University, the Church, the Notary, the Shop, the Library.",
    "Al este · East: BARRIO ESTE · Etapa 4. El Estudio. Center: EL CENTRO · Etapa 3.": "East: the East Barrio, Stage 4. The Studio. Center: Downtown, Stage 3.",
    "EL CENTRO · Etapa 3: La Plaza, La Sobremesa, El Examen, La Cancha, El Concurso, La Tertulia, Assessment, La Capilla.": "Downtown, Stage 3: the Square, the After-dinner Table, the Exam, the Field, the Quiz Show, the Get-together, Assessment, the Chapel."
  };
  /* sentences the game adds after a hello or a cheer */
  const TAIL = [["¿Te acuerdas de ayer?", "Remember yesterday?"], ["¿Se acuerda de ayer?", "Remember yesterday?"], ["Ayer te prometí una pregunta.", "I promised you a question yesterday."],
    ["Ayer le prometí una pregunta.", "I promised you a question yesterday."], ["Juega una escena y después hablamos.", "Play a scene, then we'll talk."], ["Así se aprende: hablando.", "That's how you learn: by talking."]];
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /* the English of a scene line quoted as an example. A line in reduced spelling carries "Estándar: «full spelling» · English" */
  let said = null;
  function scene185d(t) {
    if (!said) { said = {}; try { Object.values(SCN).forEach(S => (S.rounds || []).forEach(r => { if (!r || !r.say || !r.en) return;
      const m = /^Estándar: «([\s\S]*?)» · ([\s\S]+)$/.exec(r.en), en = m ? m[2] : r.en; said[String(r.say).trim()] = en; if (m) said[m[1].trim()] = en })) } catch (_) { } }
    const o = window.HZcostOrig && window.HZcostOrig[t]; return has(said, t) ? said[t] : o && has(said, o) ? said[o] : '';
  }
  const full = t => (has(EN, t) && EN[t]) || HZGL.line(t) || '';
  const PAT = [
    [/^Amor, ya tienes (\d+) palabras bien firmes\. Mi familia va a flipar\.$/, m => 'Love, you already have ' + m[1] + ' words locked in. My family is going to be amazed.'],
    [/^¡Mi cliente favorito! ¿Otra vez para (.+)\?$/, m => 'My favorite customer! ' + m[1] + ' again?'],
    [/^Palabra del día: «(.+?)»\. Significa: ([\s\S]+)\.$/, m => 'Word of the day: «' + m[1] + '». It means: ' + m[2] + '.'],
    [/^Usa «(.+?)» en una frase, en voz alta\. Yo te escucho\.$/, m => 'Use «' + m[1] + '» in a sentence, out loud. I\'m listening.'],
    [/^Use «(.+?)» en una frase, en voz alta\. Yo le escucho\.$/, m => 'Use «' + m[1] + '» in a sentence, out loud. I\'m listening.'],
    [/^(?:Oye, ¿y tú qué opinas\? Dímelo|¿Y usted qué opina\? Dígamelo) en español, con «(.+?)»\. Sin miedo\.$/, m => 'And what do you think? Tell me in Spanish, with «' + m[1] + '». Don\'t be shy.'],
    [/^(Escucha|Por ejemplo|Como dicen aquí): «([\s\S]+)»$/, m => { const q = m[2].trim(), o = window.HZcostOrig && window.HZcostOrig[q], e = scene185d(q) || full(q) || (o && full(o)), a = { 'Escucha': ['Listen', 'Listen to this line.'], 'Por ejemplo': ['For example', 'Here is an example.'], 'Como dicen aquí': ['As they say here', "That's how they say it here."] }[m[1]]; return e ? a[0] + ': ' + e : a[1] }],
    [/^([\s\S]+?)\s+📜 Nuevo en el barrio: [\s\S]*$/, m => { const e = full(m[1].trim()); return e && e + ' New in the barrio.' }]
  ];
  function en185d(k) {
    if (has(EN, k)) return EN[k];
    for (const [es, en] of TAIL) if (k.endsWith(' ' + es)) { const e = full(k.slice(0, -es.length).trim()); if (e) return e + ' ' + en }
    for (const [re, f] of PAT) { const m = k.match(re); if (m) return f(m) }
    return '';
  }
  try {
    const l0 = HZGL.line;
    HZGL.line = function (t) {
      const r = l0.apply(this, arguments); if (r || !t) return r;
      const k = String(t).trim(), o = window.HZcostOrig && window.HZcostOrig[k];
      return (o && o !== k && full(o)) || en185d(k) || r;
    };
  } catch (_) { }
})();
