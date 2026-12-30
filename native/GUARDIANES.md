# Guardianes

## Run the latest source on Steam Deck

The Family release supplies the engine and assets. Extract its Linux ZIP into a fresh folder, then copy the contents of the repository's native directory into that folder, merging directories. Keep the existing runtime and assets. In the assembled folder run `bash launch.sh`. If the runtime lost its permissions, run `chmod +x runtime/godot` first. A complete Guardianes ZIP already includes these files.

## Try a duel

Press X on the title screen for three practice rounds. Press RT on the first turn of a campaign encounter for the same combat with story rewards. Start pauses. The gold meter turns green at the counter window.

| Cue | Action |
| --- | --- |
| ¡Al lado! | Move across the charge and press B just before impact. |
| ¡Salta con B! | Dodge as the ring fills. Stay near the edge for a counter. |
| ¡Espera! | Wait for the feint to lock, then dodge toward the guardian on “¡Hacia mí!” |

A safe dodge gives you an opening. A perfect dodge strengthens your next hit or earns extra respect. Choose A or X to attack, or Y to negotiate up close. The first successful action commits you to that choice until the next opening. Two perk choices carry through a practice run. Expedition medals give those abilities in the campaign.

## Learn through the neighborhood

Use RB while moving for a burst. Hold it to run. Open the journal with Y and pick Expediciones. Travel directions follow the LT map. At a landmark the circles follow the screen. Stand on a circle and press A. The route prompt lets you choose whether to use help.

In Llamar a la familia, press A for the regular call or X to try speaking before seeing replies. With immersion on, the first meeting includes English. Complete a call without assistance and later speaking runs can start with only the recording. LB repeats, X reveals Spanish, and Y gives English help. If audio is unavailable, the text stays visible. Each regular conversation includes an optional open question in speaking mode. Try your own answer, then press X for an example. The story witness uses the regular dialogue path.

There is no microphone input. Only the selected responses count toward in-game comprehension. The game cannot assess pronunciation or certify proficiency. The extra questions are text with optional system speech.

## El doble pedido

At the café or market, press RT when at least two orders remain. RT switches trays, so you can collect ingredients for both customers in one trip. A picks up items. B removes the last item from the active tray. Deliver both together at the counter. The first attempt earns an extra eight pesos if both orders are correct, even with language help. A mistake keeps your work and points to a correction. “Falta una vela” means you need one more candle. “Sobra una vela” means you have one too many.

LB repeats the active order. After you have understood an ingredient or quantity without help, a matching second order can start with recorded audio alone. X reveals the Spanish transcript and Y offers English. Help counts toward practice, separate from independent comprehension. Neither tray tests speaking ability. Both trays resume after saving. Finish the shift to collect your pay.

## Verification

Run `bash audit.sh` in the assembled folder for controller, campaign, exploration, combat and dialogue checks. Run `bash audit.sh --family` for the shorter call suite. On a Deck, also test subtitle legibility, audio, controller timing, frame pacing and suspend followed by resume. A Codex project agent named horizonte_auditor is available for independent reviews.

Progress is stored in guardianes.json beside camino_barrio.json. First launch imports compatible progress and leaves the earlier file alone.
