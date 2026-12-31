# Horizonte Guardianes — first design pass

## Changes made
- Redesigned the title screen around the existing Cartagena artwork, with clearer visual hierarchy and a consistent Guardianes title.
- Made Tres guardianes and Dos luces visible and clickable. The existing X and Y shortcuts remain available.
- Kept the original ZIP and AppImage untouched. Gameplay, save schema and existing chapter progression are unchanged.

## Where the game can grow
The project already has substantial depth. Its main risk is that the many named systems compete for attention before the player has a strong sense of the adventure.

1. **Give the first ten minutes one clear goal.** The new-game flow in game.gd opens the chase, while the world also exposes journals, orders and numerous optional systems. Let the lantern chase establish a personal stake with Emily, then introduce the neighborhood through a single playable objective.
2. **Make chapter rewards change the world.** The chapter card already tracks training, bosses, ribbons and rematches. Give a completed chapter a visible neighborhood change, such as a reopened plaza or a recurring character returning with new dialogue. This can make progress feel tangible between lessons.
3. **Give encounters distinct verbs.** Training, chase, radio, construction and review each have strong individual systems. Pick a signature action for each chapter and let later encounters combine it with a familiar action. Test whether players can describe what they did without listing menus.
4. **Reduce HUD competition.** interface.gd currently places order readiness, calls, objectives, contextual prompts and a multi-action footer on the world view. Prioritize the current objective and nearby interaction. Surface optional notifications when relevant, with a journal entry for later.
5. **Playtest the emotional beats.** Observe a fresh player through the first chase and first return to Emily. Record where they hesitate, what they believe La Sombra wants, and whether they can predict the next action. Use those observations to guide the next content pass.

## Verification
Godot 4.5.1 headless self-test reported 11,938 checks and zero failures. Godot also reported resources still in use at shutdown. The package targets Godot 4.3+ and includes a Linux Godot runtime. This pass did not rebuild the AppImage or verify a full live playthrough.
