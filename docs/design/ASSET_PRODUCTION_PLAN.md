# Asset Production Plan

## Assets already present

- Three generated panorama plates in `src/assets/backgrounds`: mining yard, wilderness ruins, ancient ruins.
- Code-generated temporary Kern/Mica textures in `PixelArtVisuals.js`.
- Code-generated terrain, props, panels, and simple effects throughout scene files.

These are prototypes or interim assets, not a complete production inventory.

## Required production assets

| Category | Purpose and specification | Animation / transparency | Source |
| --- | --- | --- | --- |
| Kern sheet | 48×64 frames, 32×48 body footprint, complete locomotion/reaction set | alpha PNG, 4–8 frame loops | original art |
| Mica sheet | same frame contract, distinct silhouette/reactions | alpha PNG | original art |
| NPC set | worker, traveller, background workers in coherent scale | idle/talk variants | original or properly licensed |
| Work Yard tiles | 16×16 / 32×32 stone, rail, timber, metal, slopes | optional lamp/steam frames | original/licensed |
| Wilderness tiles | ground, cliffs, roots, bridge, water, ferns | water/leaf frames | original/licensed |
| Ruins tiles | arches, columns, doors, platforms, runes, crystal clusters | rune/door frames | original/licensed |
| Props | mechanisms, carts, barrels, signs, camp, puzzle stones | object-specific | original/licensed |
| Background layers | far/mid/foreground plates per area with seam plan | slow parallax only | original/generated with provenance |
| UI kit | panel nine-slices, focus icon, prompt/action icons | small optional pulse | original art |
| FX | dust, sparkle, steam, light motes | alpha atlas / pooled | original art |

## Production constraints

All character/prop sheets need transparent backgrounds, named frame metadata, a declared pivot/origin, and palette documentation. Terrain needs collision metadata separate from its pixels. Reuse material families across regions, but do not recolour an asset in place where silhouette or story meaning should differ. Any external asset must have a recorded licence compatible with the project before use.
