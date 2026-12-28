# Stage 03 — Character Animation & Motion Implementation

## Implemented

- A shared character visual controller that prefers Phaser 3.90 frame animations and falls back to pose textures.
- A Kern animation state controller for idle, walk, jump, fall, land, interact, and disabled states.
- A separate Mica animation controller driven by companion behaviour snapshots, with idle, walk, jump, fall, land, explore, observe, react, rejoin, and dialogue-state support.
- Idempotent sprite-sheet animation registration and optional sheet preloading.
- Landing dust feedback that is visual-only and does not change Arcade Physics bodies.
- Animation controller integration in Mining Settlement, Wilderness, and Ancient Ruins.
- Main scene registration restored for Main Menu, Save Slots, Settings, Credits, Mining Settlement, Wilderness, and Ancient Ruins.
- `GameSettings.js` supplied because the latest uploaded source referenced it but did not include it.
- Dialogue/memory locks now stop horizontal input while allowing vertical physics to continue, so characters are not frozen mid-air.
- Scene shutdown cleanup for animation listeners and companion controllers.
- A shared GameSettings module and full scene registration in main.js, so the existing menu and story scene routes are available in this archive.

## Asset audit

No authored Kern or Mica animation sheets are included in `src/assets` or `public/assets`. The currently available character visuals are procedural static poses from `PixelArtVisuals.js`; they remain clearly labelled fallback artwork. No new finished character artwork is claimed in this milestone.

## Sprite-sheet activation

The optional sheet manifest is in `src/systems/CharacterAnimationRegistry.js`. Drop the correctly formatted sheets into `public/assets/characters/` and set the corresponding `enabled` field to `true` after checking them against `CHARACTER_ANIMATION_ASSET_SPEC.md`.

## Manual review checklist

1. Main Menu appears first; New Game and Load Game routes remain available.
2. Kern switches between idle, walk, jump, fall and land fallback poses without rotating the sprite.
3. Dialogue and memory sequences stop horizontal movement without freezing vertical physics.
4. Mica follows, waits, explores, observes and rejoins; her animation state is not copied from Kern.
5. Enter and leave Wilderness and Ancient Ruins repeatedly; no duplicate animation listeners or errors occur.
6. Confirm puzzle interactions, dialogue, story progression and save/load remain intact.
7. If sprite sheets are later added, enable one manifest entry at a time and confirm each expected row/frame range is loaded.

## Limitations

Actual authored animation sheets are not included. Until they are supplied, the controllers select between existing procedural static pose textures. The animation architecture is ready, but the intended final character animation quality remains an art-production task.
