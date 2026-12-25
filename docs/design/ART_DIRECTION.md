# Art Direction Bible

## Recommendation

Use an **illustrated-pixel-art** treatment: crisp clustered pixel edges and nearest-neighbour scaling, with hand-painted-like depth only where it remains pixel-legible. The target is dense, readable fantasy-industrial spaces: foreground silhouettes frame an open playable band; lamps and crystals create small pools of attention; character outlines remain readable at all times.

## Current audit

The project currently mixes generated panorama plates, procedural graphic shapes, and compact code-drawn character textures. This is the central visual inconsistency. Future production must replace or restyle each visible placeholder family as one coherent asset set; do not place high-detail panoramas behind large opaque rectangles or simplified geometric houses.

## Palette and lighting

| Area | Base | Accent | Light |
| --- | --- | --- | --- |
| Work Yard | charcoal, iron blue, soot plum | violet mineral | amber lamps |
| Wilderness | pine, moss, teal mist | fern green | soft gold fireflies |
| Ruins | midnight blue, blue-green stone | cyan memory runes | restricted amber torches |

Use cool ambient shadow and small warm/cyan motivated lights. Avoid pure black except deep voids and text outlines. Interactables use a restrained amber or cyan focus treatment, never flashing rainbow outlines.

## Scale, grid, and layers

Adopt a 16 px world grid, authored at 1× and displayed at an integer 3× or 4× scale where possible. Standard terrain tiles are 16×16 or 32×32; large props are built from those units. Kern and Mica should occupy about 32×48 logical pixels with 48×64 frame bounds, not the current generic 48×56 procedural bodies.

Layer order: sky/cave depth → distant architecture → midground silhouettes → gameplay terrain and collision → props/interactables → character sprites → foreground masks → fixed UI. A decorative layer may not obscure collision, prompts, or a character’s feet.

## Prop and effect rules

Props are chunky, slightly irregular, and material-specific: timber has grain and iron bands; stone has chipped planes; crystals use a limited cyan/violet ramp. Animate lamps, dust, fireflies, water, and machinery at low density. Use two or three frames or subtle tweens; never animate every object simultaneously.

## Asset-scaling rules

All source art uses nearest-neighbour scaling, a shared outline weight, and a shared shadow direction (upper-left light, lower-right occlusion). No smooth-scaled photographs, arbitrary AI crop seams, or unbounded full-screen art may ship without an integration pass.
