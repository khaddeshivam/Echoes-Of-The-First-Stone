# Technical Architecture

## Current architecture

Phaser 3.90.0 with Vite 6 uses ES modules and Arcade Physics. `main.js` owns a 1280×720 FIT canvas, pixel-art flags, and scene registration. Scenes are currently feature-complete vertical slices: `MiningSettlementScene`, `WildernessScene`, and `AncientRuinsScene`, preceded by menu/save/settings/credits scenes.

Reusable systems include `InteractionManager`, `DialogueManager`, `MissionManager`, `CompanionController`, `StoryTriggerSystem`, `PressurePlate`, `StoneAlignmentPuzzle`, `SceneTransitionSystem`, and `SaveManager`/`GameStateManager`. Preserve these concepts; consolidate their lifecycle calls through a common scene base only if duplication becomes a proven maintenance cost.

## Recommended asset pipeline

```
src/assets/
  characters/{kern,mica}/sheets + atlas metadata
  tiles/{work-yard,wilderness,ruins}/
  props/{industrial,forest,ruins}/
  backgrounds/{area}/{far,mid,foreground}/
  ui/ and fx/
```

Each scene preloads a manifest of keys rather than importing assets ad hoc. Asset keys are namespaced by area. Sheets provide frame dimensions, origin, collision dimensions, and animation names in one metadata module. Generated or external material requires source/provenance documentation and an integration pass.

## Future scene structure

Keep scene lifecycle order explicit: preload → create world visual layers → create static collision → spawn actors → instantiate UI/systems → restore serializable state → bind input/camera → shutdown cleanup. A shared `AdventureScene` base/helper may own common HUD, pause, save, input, and cleanup hooks; level-specific puzzle and story logic stays in the individual scene.

## Controllers and world

Move player motion into a `PlayerController` with explicit coyote/jump-buffer state. Keep `CompanionController` independent and add recovery/nav-point behaviour. Use authored tilemaps or a data-driven collider list for terrain, not hand-drawn visual rectangles as the scalable final solution. Keep `InteractionManager` as the interaction gateway.

## Save/load and lifecycle

`GameStateManager` is the serializable runtime state and `SaveManager` is the localStorage adapter; keep Phaser objects out of saves. Add a migration table before incrementing `SAVE_VERSION`. Scene shutdown must destroy containers/listeners and never fire story completion callbacks. Autosaves belong only at explicit checkpoints, rests, and chapter transitions.

## Performance and audio

Pool particles; cap active effects per camera view; use parallax images only when their art supports repeat/seams. Preload only the current/next area where feasible. Add an `AudioManager` that maps persisted volume settings to actual buses; no new dependency is required.
