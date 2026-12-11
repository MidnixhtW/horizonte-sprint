# Dre's readiness pass S3: s130 build (lite, pad only)

**One-line take:** "I played the whole first day and every menu with just the Deck's buttons. Nothing needed my thumbs on the glass. Two snags I hit are fixed, and one tiny label was too small; that's fixed too."

**Scope (lite):** fresh save, a virtual Steam Deck controller, 1280×800, no touch, mouse or keyboard. Scripted Ⓐ presses stood in for Dre's choices, so no Spanish evidence is counted (learning record unchanged; a session line is logged).

**Scorecard (this pass only):** Deck feel 5 · UX quality 4 · Clarity 4 · Code health 3 · Fun / Learning / School-feel n/a (not judged in a scripted pass)

## What was checked, and what happened
| Area | Result |
|---|---|
| Intro | 3 Ⓐ presses to the map |
| La Campaña day 1 | X walks, Ⓐ talks: Emily → secret phrase → Señora Rina → Xolo → «Día 1 ✓», 2 FP |
| Map HUD | L2 🗺, R2 🎖, View-tap ring (🧭 ⇄ Siguiente ⇄ 🗺 ⇄ 🎖), ☰ Menu, glyphs on every chip |
| 🎖 hub, all 13 modules | each opens with Ⓐ and closes with Ⓑ |
| Fishing | cast, bite, reel, donate on the pad; glyphs on the card |
| Bazurto trader | Ⓐ through the trade; Ⓑ closes |
| ¿Hablamos? | D-pad to the button, answers with Ⓐ, ring moves to «▶ Seguir», talk ends |
| Confianza | LB/RB step through the family |
| Console | 0 errors the whole run |
| Text floor | 12 px on every screen after the fix below |

## Fixes I made
| # | File | Change | Why | Evidence |
|---|---|---|---|---|
| 1 | tools/fx130pad.js | ☰ Menu clicks the menu button even though a restyle hides it | ☰ did nothing on the map | before: mode stayed `world`; after: the menu opens and Ⓑ closes it |
| 2 | tools/fx130pad.js | the pad's first focus knows Spanish continue words (Seguir, Continuar, Listo, Vamos…) | the ring skipped «▶ Seguir» | patch anchor found once |
| 3 | tools/fx130pad_rt.js | the ring follows focus that a screen sets in code, scrolling it into view, with retries for 0.8 s | after an answer the ring stuck on «🔊 Otra vez», so Ⓐ only replayed | before: 10× «Otra vez»; after: answer → «▶ Seguir» → next question → talk ends |
| 4 | tools/fx130pad_rt.js | HUD button sub-lines go from 10 px to 12 px | «Next step» sub-line was under the 12 px target | computed 10px → 12px; button still 134×47 |

## Still open (small)
- The trail label reads «> Emily · 50 pasos [x · B]»: the bracket mixes a keyboard «x» with the Ⓑ glyph. It's cosmetic.
- Pressing X or Y while fishing opens that screen and quietly ends the cast (nothing is lost).
- "Load save file" is a file picker, so it can't work on the pad; "Download save file" can.
- Fullscreen on the first pad press depends on the browser or AppImage allowing it; it falls back quietly.
- Not covered in this lite pass: days 2–30, the boss fights, heart scenes and the trading chain past step 1. Check them on the real Deck.

**Changed files:** tools/fx130pad.js, tools/fx130pad_rt.js (this pass, on top of the earlier s128/s129/s130 work).
