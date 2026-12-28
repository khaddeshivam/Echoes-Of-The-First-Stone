# Character Sprite Sheet Drop Location

The Phaser animation pipeline is ready, but authored character sheets are not included in this repository yet.

When the approved transparent PNG sheets are ready:

- `kern.png` — 48×64 frames, 8 columns × 6 rows (384×384 px)
- `mica.png` — 48×64 frames, 8 columns × 12 rows (384×768 px)

Each row is a separate animation. Frames begin at column 0 and unused columns at the end of a row stay transparent.

Then set `enabled: true` for the matching character in `src/systems/CharacterAnimationRegistry.js`.

See `docs/design/CHARACTER_ANIMATION_ASSET_SPEC.md` for row order, frame counts, origins, frame rates, and animation names. Until those sheets are supplied, the game intentionally uses its clearly temporary static pose textures. Those fallbacks are not presented as finished animation artwork.
