# Learning memo gap plan (s128)

The pasted memo was checked against the current game (s128 build) by three read-only audits: learning science, fun/RPG, and habit/real world. The memo was written for an older build (XP ranks, Power Drill, coffee/MRE items), so many of its ideas already exist.

## Already in the game
- **Pick-the-line combat:** your "attack" is choosing the right reply.
- **Three goal layers:** daily missions, weekly Semana N, and the Parche ranks over 30 days.
- **Dual coding:** faces, 🔊 replay on every line, pictures.
- **Spaced review:** FSRS Repaso, and neighbours' 💭 Recuerdos pull due phrases.
- **Fail forward in Las Tierras:** a miss still hits and the right line is replayed.
- **Identity rank names**, punchy correct/wrong sounds, a warm welcome-back.
- **English fade:** it fades per phrase, from week 2 or once a phrase is ⭐ owned.

## Things that break your rules now (fix first)
| Where | What happens | Rule |
|---|---|---|
| Main battle combo | A miss resets the combo and overdrive (`b.combo=0;b.od=0`) | No worse outcome for a miss |
| Flight and lightning modes | A miss takes 3 s or 5 s off the clock (`w.t-=3`, `lt.t-=5`) | No worse outcome; no timers |
| Legacy streak code | `st.streak.n=1` reset on a gap, "Special pass… streak survived", "Checked in, streak day N", "(racha: día N)", the Momentum per-streak-day perk | No loss-framed streaks |
| Campaña check | A miss gives 0 XP while the screen says "same progress" | No worse outcome (small) |
| Speed crits | The «Golpe crítico» needs a fast answer, so it only works with timers | No timers by default |

## Memo ideas we can't use as written, and what to do instead
- **"Unscramble":** that's word tiles. Use **fill one missing word by choice** (3 Spanish options) instead.
- **"Streak-save" / "break the combo, an item saves it":** make the combo **pause** on a miss, let items add combo, and count plan days without ever resetting them.
- **"HP loss is fine":** no. Keep the Las Tierras style, where a miss still hits and gets a recast.
- **"Send a voice note" / "say it":** fine as a **self-checked real-world quest**. No microphone in the game.
- **Speed crits:** make them a chance roll that doubles coins.

## Gaps worth building, ranked
| # | Build | From | Why | Needs paid voice? |
|---|---|---|---|---|
| 1 | **Revenge round:** a missed phrase comes back 2–4 items later in the same session as a different question type (cue → heard/pic) | Learning #7 | The memo's "I almost had it" loop; biggest learning lever | No |
| 2 | **Campaña review in the world:** due phrases feed wild battles and short neighbour lines on the map | Learning #4 | Hidden SRS; the Repaso screen becomes play | No |
| 3 | **Día mínimo:** a 2–3 minute path (due Repaso + 1 Recuerdo) that still counts the day | Habit #1 | Consistency without all-or-nothing | No |
| 4 | **Combos that pause, not reset:** a «¡Qué chimba!» finisher at 5 in a row; crits as a chance roll for double coins | Fun #3 | Accuracy feels like skill; fixes rule breaks | No (text + sfx) |
| 5 | **Revancha:** after a boss, rematch only the 2–3 lines that beat you; readable boss habits in dialogue | Fun #4–5 | Frustration turns into mastery | No for Revancha; new boss lines would need clips |
| 6 | **Daily Emily micro-quest:** "dile a Emily: …" or a voice note to her, self-checked, with a reward and a «frases en la calle» counter | Habit #5–6 | Closest link to real talk with the family | No |
| 7 | **Register reactions:** pick tú with Baye, Rina or Tachi and they raise an eyebrow, then recast with usted. No penalty. | Habit #7 | The politeness the family notices first | No (text) |
| 8 | **Fill one word + predict:** the family line plays with one word as • • •, and you pick from 3; "¿Qué va a decir Rina?" before the reveal | Learning #3, #8 | Recall and prediction without typing | No |
| 9 | **Slang álbum:** rare earned stickers (parcero, bacano, qué pena…) with cosmetic drops | Fun #2, #8 | Slang as social power | No |
| 10 | **Antes de dormir:** a 60 s replay of the day's 3–5 lines, plus «¿Te acuerdas de anoche?» first thing next session | Habit #3 | Sleep consolidation | No |

Smaller notes:
- Add survival groups (money, directions, transport, health) to `mi_espanol.json`.
- Fade the English per word with a keyword-gloss middle step.
- Add an Iglesia «el cura después de misa» boss; this one needs new recorded clips.
