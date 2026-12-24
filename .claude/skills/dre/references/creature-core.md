# creature170: the creature core (developer brief)

Session s170, design only. The player-facing design is `reports/Creature core design (s170).md`. The mechanics borrowed as patterns, not code, are in `out/briefs/oss170.md`; its type name «Parcero» is renamed **«Mi llave»**, because «parce» is Paisa.

**Principle: connect what exists and write no new engine.** Every system below is either reused as is, reskinned (new data or text), or lightly extended (a wrapper around an existing function). New code is limited to these four things: team-of-3 state, the fit multiplier, catch odds, and combo checks.

---

## 0. What exists (verified in source)

| Piece | Where | Notes |
|---|---|---|
| `SPECIES` (13 gremlins: `n`, `r` rarity, `col`), `GOLD_SP`, `RAR` (`w` weight, `cap` catch, `atk`), `rollSpecies()`, `featuredSp()`, `spSeed()` (procedural sprite seed) | base page (`Horizonte Sprint (original backup).html` around offset 454136) | Seeded procedural sprites mean new species get a sprite for free; animals still want a hand-made sprite later |
| `dexLv(i)` (catches + `st.pxp[i]`, 3 pxp per level, cap 10), `pxpToNext` | base | Reuse as creature level |
| `SKILL[]` per species (`remove1`, `shield`, `freeze`, `heal`, `hookplus`, `scavenge`, `alibi`, `remove2`, `mist`, `overdrive`, `loophole`…), uses 1/2/3 at Lv 1/5/10, Overdrive meter | base | Reuse as trucos; `freeze` (timer) becomes heal 5 |
| `startBattle(cfg)`, `renderBattle()`, `answer(k)`, `endBattle()`, `wildEncounter()`, `openScreen`, `toWorld` | base | fx129p lists these as stable anchors |
| La Pandilla: ¿Hablamos? talk (3 confianza, 2 misses → peso theft), temperaments, one active partner, El Pelao starter, Barriodex, «colores de feria» (1 in 20 recruits) | `tools/fx129p.js` + `fx129p_rt.js` (ext hook `window.HZpandilla129_ext`) | Extend through the ext hook where possible |
| Foe twists `TW` (Chisme, Bug de Red, Insomnio, Trancón, Murciélago Mañana, Falso Amigo…) | `tools/fx126c.js` | Attach to species |
| Wild fights: chapter-0 fill for fresh saves, theme questions obeying it | `fx166b_rt.js` (`wild166b`), `fx168f_rt.js` (`HZtheme168f`) | Fallback pool |
| One Vida + Escudo rule, soft KO, Reintentar, damage share | `fx163a_rt.js` (`HZdmg163a`, `HZhit163a`, `HZtake163a`, `HZbar163a`), `fx164a_rt.js` (`HZmiss164a`, `HZctr164a`, `HZgear164a`) | Reuse as is |
| Gear, relics, shop at s147 values, «Ofrecer un tinto» $5 | fx163a, fx164a, `fx153shop_rt.js`, `fx169g.js` | Reuse |
| Sin red bosses, one per rank 1-7, audio first, 70% win, only voiced lines | `tools/p122_boss.js` | Reskin as leaders' Retos |
| «La mesa llena» (week-3 Giro, Rina visiting, Baye not at the table) | `p122_campana.js` + `fx168f.js` | Reskin as the Elite Four |
| La escalera API: `HZescalera.mark(n)` 0-3, `.steps()`, `.next()`, `.go(n)`, `.repaso()`, `.repasoGo()`, `.addMarkSource(fn)`, `.ans(...)`; `HZstep169f(n)`; `HZnivel()`; answer logger `HZbr90.ans(id, L, ok, kind, opts)` | `tools/fx169f_rt.js` (header lines 8-38) | Evolution and gating read from here; never write marks directly |
| Voice map, 737 lines (`vmapkeys.json`), groups in `audio/groups.json` (A1 taxi, A2 vendor, K1 priest/elder, O1 friend «mi llave», N1/N2 family, M1/R1 church, C1 clerk, J1 doctor, B1 toast), v124 campaign clips, Tierras barks `TZ72.BARK` | `audio/`, `cur/tierras68_rt.js` | Play through `HZplaySeq` only when `VMAP` has the exact line |
| Las Tierras (map, Gracia, elites, two-phase bosses, Ciclo+) | `cur/tierras68_rt.js` | The two-phase boss pattern is the model for chaining 3 foes |

---

## 1. Files (Phase 1 = one package)

| File | Kind | Content |
|---|---|---|
| `data/creatures170.json` | new data | Species, types, routes, leaders, combos (section 2) |
| `tools/cr170a.js` | late build step, runs after fx169g | Asserts anchors (exactly once each), adds CSS, injects the data and runtime before `</body>`, marks the page `<meta name="cr170a">`, refuses to run twice, exports `patch(s, rt, data)` |
| `tools/cr170a_rt.js` | runtime | Wrappers over `startBattle`/`renderBattle`/`answer`/`endBattle`/`wildEncounter`, plus the fx129p ext hooks. The battle and catch logic is a pure `cr170step(state, input, rng)` (section 5) |
| `tools/cr170a_test.js` | test | Headless step tests with a seeded rng plus a page fit check (section 8) |

Naming: every global starts with `cr170` / `CR170` / `HZcr170` (one shared scope; see the runtime-sections rule). Parse-check the built page before shipping. Bump RELEASE. Run `lint_banned`, `notype.js` and the 1280×800 no-scroll fit tests.

---

## 2. Data (`data/creatures170.json`)

```json
{
  "v": 1,
  "types": ["respeto","millave","mercado","casa","fe","calle"],
  "type_ui": {"respeto":["Respeto","Respect"],"millave":["Mi llave","Buddy talk"],"mercado":["Mercado","Market"],
              "casa":["Casa","Home"],"fe":["Fe","Faith"],"calle":["Calle","Street"]},
  "fit": {
    "_rows": "attacker; cols in types order; h=0.5 1=1 2=2",
    "respeto": "2h1121",  "millave": "h211h2",
    "mercado": "112h12",  "casa":    "h21211",
    "fe":      "11122h",  "calle":   "112h12"
  },
  "catch_base": {"C":0.45,"U":0.35,"R":0.25,"E":0.15,"L":0.08},
  "species": [
    {"id":"tucan","fam":"animal","type":"casa","r":"C","step":1,
     "forms":["Tucán","Tucán Pintao","Tucán Real"],"phrase":"¡Qué bonito!","clip":true,"skill":"remove1","art":"new"},
    {"id":"falso","fam":"duende","type":"mercado","r":"U","step":4,"sp":"Falso Amigo",
     "forms":["Falso Amigo","Amigo de Papel","El Impostor"],"phrase":"Es muy importante.","clip":true,"twist":"Falso Amigo"}
  ],
  "routes": {
    "monte_popa": {"es":"El monte de La Popa","en":"La Popa's hillside","steps":[1,8],"lv":[2,5],"fights":5,
      "table":[{"sp":"tucan","w":30,"lv":[2,3]},{"sp":"cangrejo","w":30,"lv":[2,4]},{"sp":"titi","w":15,"lv":[3,4]},
               {"sp":"falso","w":12,"lv":[3,5]},{"sp":"trancon","w":10,"lv":[3,5]},{"sp":"tilde","w":3,"lv":[4,5],"rare":1}],
      "boss":"rival1","leader":"yolanda"}
  },
  "trainers": {
    "rival1":  {"es":"El Pelao","team":[["titi",4],["trancon",4]],"ai":"best"},
    "yolanda": {"es":"Seño Yolanda","place":"Mercado de Bazurto","type":"mercado","boss":"p122:1",
                "team":[["cangrejo",5,2],["trancon",5,1],["falso",6,1]],"clips":"A2","ai":"best","signature":"Trancón"}
  },
  "combos": [
    {"id":"cadena","es":"Cadena","en":"Chain","when":"3 right in a row by 3 different teammates","do":"overdrive_full"},
    {"id":"parche","es":"Mismo parche","en":"Same crew","when":"2 right in a row by same-type teammates","do":"escudo+1"},
    {"id":"picardia","es":"Picardía","when":"animal right -> relevo to duende","do":"cancel_foe_truco"},
    {"id":"leyenda","es":"Leyenda","when":"duende right -> relevo to espiritu","do":"next_hit_x2"},
    {"id":"bendicion","es":"Bendición","when":"fe right -> relevo to casa","do":"heal_8"},
    {"id":"fusion","es":"Fusión","when":"palabra + partner on team","do":"combined_move_x2_once"}
  ],
  "fusions": [
    {"a":"quiero","b":"pelicano","es":"Quiero un tinto","step":12},
    {"a":"voya","b":"trancon","es":"Voy pa'l centro","step":14},
    {"a":"megusta","b":"tucan","es":"Me gusta el rojo","step":17},
    {"a":"seme","b":"tilde","es":"Se me perdió la tilde","step":35}
  ]
}
```

The fit matrix in the `types` column order (respeto, millave, mercado, casa, fe, calle) reads: Respeto fits Respeto and Fe and clashes with Mi llave; Mi llave fits Mi llave and Calle and clashes with Respeto and Fe; Mercado fits Mercado and Calle and clashes with Casa; Casa fits Casa and Mi llave and clashes with Respeto; Fe fits Fe and Casa and clashes with Calle; Calle fits Calle and Mercado and clashes with Casa. The test checks each row string against this sentence; if they ever disagree, the sentence wins.

Fill in all 24 species from the design doc's table (§2). Duendes keep their `SPECIES` name in `sp`, so the old sprite, `RAR` row, `SKILL` and `TW` twist come along. Bug de Red, Insomnio, Excusa and Neblina stay in `SPECIES` as foe-only creatures (`"catch":false`).

Save (inside `st`, versioned): `st.cr170 = {v:1, starter, team:[id,id,id], own:{id:{caught:t, form:1, fails:0, variant:0}}, seen:{id:1}, routes:{monte_popa:{best:0, cleared:false}}, beaten:{yolanda:t}}`. Levels stay in `st.pxp` and `st.dex` (keyed by the species index; add the new species after the old 13 so old indexes don't move). Migration: if fx129p's crew exists, its active partner plus the next two recruits form the first team, and each recruit becomes `own` at the form its step's mark allows.

---

## 3. Formulas

**Fit:** `fit(att, def) = {h:0.5, 1:1, 2:2}[FIT[att][idx(def)]]`. Labels: 2 → «¡Le cayó bien!» · It landed well; 0.5 → «Uy, no le cayó.» · That fell flat.

**Right-answer damage:** keep the existing hit and multiply: `hit = baseHit × fit × (1 + 0.05×(Lv−1)) × combo`. Here `combo` is 2 for a Leyenda charge or a Fusión move, else 1. Misses go through `HZmiss164a` unchanged (Escudo, then Vida). A relevo that isn't free costs `0.5 ×` a normal miss via `HZtake163a`.

**Catch [oss §1]:**
```
p = clamp(base[r] * (1 + 0.8*(1 - hp/max)) * reply * mastery + ear + tinto + pity, 0.05, 0.95)
reply   : natural 1.6 | stiff 1.2 | wrong register 0.7      (each Invitar shows exactly one of each)
mastery : 1 + 0.05 * (HZescalera.mark(step) + marks of the 2 neighbour steps), max 1.25
ear     : +0.10 if answered with 👁 closed and a clip played (kind "audio")
tinto   : +0.10 once per creature (existing $5 act)
pity    : +0.15 after 2 failed throws on this creature
wobbles : 3, each passes with p^(1/3); the catch succeeds only if all 3 pass
```
Show the bar (5 pips, rounded from p) **before** the throw. A failed throw: the creature stays. After 3 fails it leaves. **No peso theft** (remove fx129p's swipe). A wrong-register reply also lets the creature hit (normal miss). Log: `HZbr90.ans("cr:"+id+":"+lineIdx, step-level, ok, kind, 3)` with kind `prod` for read replies and `audio` for replies heard with 👁 closed (count both). A wrong-register pick has `ok=false`, and a stiff pick has `ok=true` (it is correct Spanish).

**Level [oss §6]:** keep `dexLv`. A win gives the lead +1 pxp. Bench creatures get +1 pxp on every 2nd win (an integer half share, tracked with `st.cr170.half[id]`). Below the route band floor: ×1.5 (+1 extra on every 2nd win). Caps by form: form 1 to Lv 4, form 2 to Lv 7, form 3 to Lv 10 (extra pxp is banked, not lost).

**Evolution:** `form = 1 + (Lv>=4 && mark(step)>=2) + (Lv>=7 && mark(step)>=3)`, and form never goes down. It is checked in `endBattle` and when the team screen opens. Evolution doesn't need its own mark source; it only reads `HZescalera.mark`.

**Fading:** `HZescalera.repaso()` items whose step is a team member's step mean that member shows «Para repasar». Finishing `HZescalera.repasoGo()` sets `afilado[id] = today` (+1 truco use that day). Never change form, level or mark.

**Repel [oss §7]:** if `wildLv < leadLv − 3`, or the species is owned at form 3 and `st.cr170.repel` is on, resolve the fight as an instant win: a toast «Ganaste sin pelear · Won without a fight», +1 pxp to the lead, and no answers logged.

**Spawn gate:** a species may spawn only if `step <= HZescalera.next() + 1`, or if it is already seen. The route table is filtered by that rule and then picked by weight (in-game chance is allowed; use a seeded rng in tests).

---

## 4. Battle question source

- The **A · Frase** question comes from the lead's step: `HZstep169f(step)` items (esc91 drills and stories through `HZesc91`). Use the same item builder the escalera's Practicar uses, so marks and proofs come for free through `HZbr90`.
- If the lead's step mark is 0 (Por delante), show the item with its picture and the words visible, logged as `help` (it marks the step Visto; no proof credit).
- If the step has fewer than 4 usable items, or the save is fresh, fall back to fx166b's chapter-0 pool and fx168f's theme filter (the existing behaviour).
- A Fusión move draws one item from the fusion's `step`.
- Options: 4, Spanish only, in the existing fixed 2×2 layout (fx164a CSS). No timer (`qtime=0` stays).

---

## 5. State machine (pure, testable) [oss §8]

```
cr170step(S, input, rng) -> S'
phases: intro -> choose -> ask -> resolve -> (foeSwap?) -> (foeDown -> nextFoe | win) -> (invite -> wobble -> caught|stay|flee) -> reward -> end
inputs: {t:"frase"} {t:"truco"} {t:"relevo", to:i} {t:"pick", k} {t:"invitar"} {t:"run"}
S: {mode:"wild"|"trainer", team:[{id,lv,form,trucos}], lead:0, foes:[{id,lv,hp,max,truco}], f:0,
    last:[{by:i, ok, fam, type}], combo:{leyenda:false, fusionUsed:false}, catch:{fails:0, tinto:false}, telegraph:null}
```
`cr170a_rt.js` maps the page's `battle` object to `S` and back on each wrapped call, and renders with the existing `renderBattle` plus a team strip (3 small cards: sprite, name, Nv, mark chip, type tag) and an A/X/Y hint row. All HP changes go through `HZtake163a`/`HZmiss164a`.

**Trainer AI [oss §5]:** each foe turn picks its action by score `= expDmg×fit + 50×canKO + 15×trucoUnused − 10×repeat`. Leaders and the rival use `"best"`; wild creatures pick a weighted choice between the top two. Swaps: once per foe creature, when the player's lead has fit 2 against it and a teammate doesn't. Set `S.telegraph` one turn ahead and render «{Líder} va a cambiar a {X}… · {Leader} is about to swap in {X}». The AI never reads the pending pick.

**Trainer chain:** `foes` holds up to 3 creatures. When one is down, the next comes in with a 600 ms slide; the player keeps Vida and Escudo. Leaders: wrap `p122_boss`'s rank-1 boss start so its turns become this chain, keeping its audio-first presentation (clip first; «👁 Ver opciones» shows the replies; only voiced lines) and its 70% win rule as the leader's "won over" bar.

---

## 6. Juice

| Event | Spec |
|---|---|
| Right | 70 ms freeze of the battle sprites (pause CSS animations by adding `.hs170` for 70 ms), white flash on the foe 80 ms, damage number pop, existing hit tone |
| Fit ×2 | 120 ms freeze, `translate` shake of 4 px for 150 ms on the arena, gold number, one `TZ72.BARK.A.ok` bark (voiced only) |
| Fit ×0.5 | grey number, low tone, no shake |
| Wobble | 3 × 450 ms tilt with a click; on catch a confetti burst (the existing celebration) plus the species clip |
| Evolution | 2 s: white fade, the new sprite, the new name at 28 px, the clip |
| `prefers-reduced-motion` or the game's reduce-motion setting | no shake, no flash, no freeze; colour and sound only |

All new text is at least 12 px; buttons are at least 44 px high; it fits 1280×800 with no scroll in battle, catch, team and Barriodex screens at every text size. Use the dark-slate tokens (`--s3`, `--gold`, `--ring`); gold only for fit ×2 and the selected item. Pad: A/X/Y/B as in the table; the D-pad moves the focus in the team strip; LB/RB switch the team screen tabs (Equipo / Barriodex), using the fx129p tab pattern.

---

## 7. UI copy (Spanish first, English sub-line `.en154` / `.hz-gl`)

| Key | es | en |
|---|---|---|
| frase | Frase | Say it |
| truco | Truco | Trick |
| relevo | Relevo | Swap |
| invitar | Invitar | Invite |
| fit2 | ¡Le cayó bien! | It landed well |
| fith | Uy, no le cayó. | That fell flat |
| caught | ¡{X} se vino contigo! | {X} came with you! |
| stay | Se soltó, pero sigue aquí. | It broke free, but it's still here. |
| flee | {X} se fue pa'l monte. | {X} ran back into the bush. |
| evo | ¡{X} se creció! Ahora es {Y}. | {X} grew up! Now it's {Y}. |
| repaso | Para repasar | Time to review |
| afilado | Afilado: un truco más hoy | Sharp: one more trick today |
| team | Tu equipo (3) | Your team (3) |
| starter | ¿Con quién arrancas? | Who do you start with? |

Never render «ILR» or «CEFR». No streak text. «señorita Rina» everywhere. Tari and Fredo say «hermano». Keep fx166b's Costeño fixes. New Spanish goes through the costeno-advisor before ship.

---

## 8. Phase 1 acceptance (`cr170a_test.js`)

1. **Fit:** each matrix row matches the sentence in §2; 6×6 values are in {0.5, 1, 2}; each type has exactly 2 fits.
2. **Catch:** with a seeded rng, p is clamped to [0.05, 0.95]; the natural reply gives higher p than stiff, and stiff higher than wrong; pity applies after 2 fails; 3 fails → flee; a fail never changes `own`, pesos, marks or level; no peso theft path remains.
3. **Evolution:** Lv 4 with mark 1 → form 1; Lv 4 with mark 2 → form 2; a later mark drop is impossible (marks only rise), and form never drops when Lv or p changes; «Para repasar» leaves the form alone.
4. **Level:** the bench gets half; the form cap banks extra pxp.
5. **Spawn gate:** a fresh save never spawns a step > next+1 species; the Repel rule auto-wins below lead−3.
6. **Combos:** Cadena fills Overdrive; Mismo parche adds 1 Escudo; free relevo only after a right answer.
7. **AI:** the leader telegraphs a swap one turn before it happens; the AI result doesn't depend on the pending pick.
8. **Logging:** every graded pick reaches `HZbr90.ans` with opts 4 (battle) or 3 (catch) and the right kind; luck kind is never used.
9. **Rules:** `notype.js` passes; `lint_banned` passes (no ILR, CEFR, «parce» in new text, no «suegra»); no timer starts; only lines in `VMAP` are played; all options are Spanish.
10. **Fit:** battle with 3 foes, catch screen, team screen and Barriodex at 1280×800, text sizes 0-2, with no scroll and nothing under 12 px.
11. **Slice flow:** a fresh save can pick a starter, do 5 route fights (fight 5 = El Pelao), catch at least one of the 6, set a team of 3, beat Seño Yolanda (Cangrejo Azul Lv 5, Trancón Lv 5, Falso Amigo Lv 6), and see her Reto marked in `st.cr170.beaten`.

**Phase 1 scope limits:** only route `monte_popa`; only species tucan, cangrejo, titi, falso, tilde, trancon (the other 18 can sit in the data with `"live":false`); combos `cadena` and `parche` only; leader `yolanda` only, using A2 clips; no new recordings. Art: 3 animal sprites (Tucán, Cangrejo, Tití) in the existing pixel style; duendes use their current sprites.

## 9. Later phases (summary)
- **cr170b:** routes 2-3, leaders Don Cayetano (K1 clips) and Wílmer (O1), Palabras vivas + Fusión, rival ×2, Picardía and Bendición.
- **cr170c:** routes 4-6, leaders Efraín (A1), Ofelia (O1 novena + M1/K1), Lucho (needs recording); folklore spirits spawn in `tierras68` regions; Leyenda; Barriodex 24; Afilado.
- **cr170d:** the Elite Four from «La mesa llena» (Tari, Fredo, Tía Tachi, señorita Rina; no Baye; N1/N2 + v124 clips), the champion Emily (Luna, `V_boss_emily`), rematches, colour variants.
- **Recording needs** (about 23 lines, listed in the design doc §8) need the user's OK before any paid voice is used; use eleven_v4 and the fx106 cut-and-check pipeline.
- **Hub:** after cr170b, the Parche hub shows 4 tiles (Rutas, Tu equipo, Barriodex, La escalera); the p122 side modules move to «El barrio». Nothing is deleted.
