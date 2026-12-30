# Stage 03B — Character Sprite Sheet Correction (v0.2)

## Why this correction exists
The previous v0.1 sheets had repeated near-identical poses in many cells. They had the expected grid dimensions, but the visual frame changes were too limited to communicate convincing movement. This revision replaces them with distinct pixel-art poses and fixes the Kern animation frame map in the Phaser registry.

## Character sheets

- Kern: `public/assets/characters/kern.png`, 384×256 px, 8×4 grid, 48×64 px frames, 32 populated frames (all 32 are mapped to an animation state).
- Mica: `public/assets/characters/mica.png`, 384×384 px, 8×6 grid, 48×64 px frames, 44 populated frames (4 transparent spare cells).
- Both use RGBA PNG with transparent backgrounds.

## Kern frame map

| State | Frames | FPS | Loop |
|---|---:|---:|---|
| Idle | 0–5 | 7 | Yes |
| Walk | 6–13 | 10 | Yes |
| Jump start | 14–15 | 12 | No |
| Rise | 16–17 | 8 | Yes |
| Fall | 18–19 | 8 | Yes |
| Land | 20–21 | 10 | No |
| Interact | 22–25 | 9 | No |
| Hurt | 26–28 | 8 | No |
| Dialogue | 29–31 | 6 | Yes |

## Mica frame map

| State | Frames | FPS | Loop |
|---|---:|---:|---|
| Idle | 0–5 | 7 | Yes |
| Walk | 6–13 | 9 | Yes |
| Jump/fall | 14–16 | 8 | Yes |
| Land | 17–18 | 8 | No |
| Observe | 19–22 | 6 | Yes |
| Explore | 23–26 | 9 | Yes |
| Attentive | 27–29 | 6 | Yes |
| Concerned | 30–32 | 6 | Yes |
| Delight | 33–35 | 7 | No |
| Waiting | 36–39 | 5 | Yes |
| Rejoin | 40–43 | 11 | Yes |

## Code correction
`src/systems/CharacterAnimationRegistry.js` now maps the actual Kern ranges above. Mica's ranges remain consistent with v0.1. This prevents Kern's rise/fall/land/interact states from playing frames belonging to another action.

## Visual status and limitations
These are programmatically constructed pixel-art prototype assets intended to establish genuine frame variation and validate Phaser animation playback. They are **not final hand-painted production art**. The character designs, silhouettes, and motion quality should be reviewed in the actual game at native display scale. In particular, refine the walk cycle, body weight, foot contact and Mica's float timing before calling Stage 03 complete.

## Integration
Copy the contents of this patch over the project root, preserving directory structure. It replaces the four character asset files and `src/systems/CharacterAnimationRegistry.js` only. No scenes, story logic, save data or movement tuning are changed.
