# Character Animation Asset Specification

## Shared frame contract

- Format: transparent PNG sprite sheet.
- Frame bounds: 48×64 px.
- Grid: 8 columns, fixed 48 px × 64 px cells.
- Display scale: integer scale only; do not smooth-scale.
- Origin: bottom-centre in the game object (`0.5, 1`) only after a deliberate body-offset migration. Until then, keep the existing scene origin and tune the Arcade Physics body separately.
- Direction: one authored side-facing direction; mirror with `flipX` for the opposite direction unless a future design requires asymmetrical art.
- Ground reference: feet rest on the bottom pixel row; no frame may shift the ground contact point.
- Transparent padding: keep the silhouette within a consistent 2–4 px safe margin. Do not trim frames independently.
- Palette and light: follow `ART_DIRECTION.md`; upper-left motivated light, lower-right occlusion, crisp clustered pixel edges.

## Kern sheet — `public/assets/characters/kern.png`

384×384 px total; 8 columns × 6 rows.

| Row | Animation key | Frames | FPS | Repeat | Notes |
|---:|---|---:|---:|---:|---|
| 0 | `kern-idle` | 6 | 6 | -1 | Subtle weight shift; keep feet anchored. |
| 1 | `kern-walk` | 8 | 10 | -1 | Clear alternating footfall; body retains stone weight. |
| 2 | `kern-jump` | 3 | 10 | 0 | Take-off, rise and compact apex. |
| 3 | `kern-fall` | 2 | 6 | -1 | Readable falling pose; avoid excessive flailing. |
| 4 | `kern-land` | 3 | 12 | 0 | Compression then settle; consistent ground contact. |
| 5 | `kern-interact` | 4 | 8 | 0 | Small reach/inspect motion, not a full attack pose. |

## Mica sheet — `public/assets/characters/mica.png`

384×768 px total; 8 columns × 12 rows.

| Row | Animation key | Frames | FPS | Repeat | Notes |
|---:|---|---:|---:|---:|---|
| 0 | `mica-idle` | 6 | 5 | -1 | Observant, slight head/eye movement. |
| 1 | `mica-walk` | 8 | 9 | -1 | Lighter rhythm than Kern. |
| 2 | `mica-jump` | 3 | 9 | 0 | Compact, quick hop. |
| 3 | `mica-fall` | 2 | 6 | -1 | Stable silhouette. |
| 4 | `mica-land` | 3 | 10 | 0 | Soft landing. |
| 5 | `mica-observe` | 4 | 4 | -1 | Looks toward a point of interest. |
| 6 | `mica-explore` | 6 | 7 | -1 | Moves independently to inspect an area. |
| 7 | `mica-react` | 4 | 10 | 0 | Brief surprise/delight reaction. |
| 8 | `mica-rejoin` | 6 | 9 | -1 | Moves back toward Kern. |
| 9 | `mica-dialogue-attentive` | 4 | 5 | -1 | Listening to Kern. |
| 10 | `mica-dialogue-concerned` | 4 | 5 | -1 | Concerned response. |
| 11 | `mica-dialogue-delighted` | 4 | 5 | -1 | Discovery or relief. |

## Physics and visual separation

The sprite sheet controls visual frames only. Arcade Physics body dimensions and offsets stay owned by the character controller/scene. Do not derive collision bounds from transparent frame pixels. All frames must share the same baseline and origin so the body does not appear to jump vertically while animating.

## Current repository status

The current project archive contains only the background plates and code-generated pose textures. It does not contain authored Kern or Mica sprite sheets. The runtime registry therefore defaults both sheet entries to `enabled: false`; when the approved sheets are added to this folder, change the matching manifest flag to `true`.
