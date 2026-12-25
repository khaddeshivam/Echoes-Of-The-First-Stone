# Character Design Specification

## Kern

Kern is a compact, weathered stone traveller. His silhouette is broad through the shoulders, with separated rock plates, short grounded legs, and two small amber eyes set deep in a calm face. Use slate-grey stone, pale worn edges, and a small warm inner-light rather than a smooth robot body.

Personality is conveyed through weight shift, looking before moving, and a brief settling motion on landing. Required states: idle (4–6 frames), walk (6–8), optional run only if gameplay needs it, jump start (2), rise (1), fall (1), land (2), interact (3–4), hurt/reaction (2–3), and dialogue expressions. The production sheet should contain 48×64 px frames, transparent background, a consistent 32×48 px body footprint, and left/right handled by flip unless an asymmetric prop requires separate frames.

## Mica

Mica must not read as a recolour of Kern. Use a slimmer, more upright stone-and-crystal silhouette with plum/rose mineral seams, a distinct head shape, and a brighter observant eye line. Her idle should include scanning or a small crystal pulse; movement is light but not floaty; exploration includes looking toward a discovery and a short point/interest reaction.

Required states: idle, walk, jump/fall, land, observing, dialogue attentive, dialogue concerned, delighted discovery, and waiting for Kern. Use the same 48×64 frame contract and transparent sheet rules as Kern, but give Mica a different internal rhythm and pose language.

## Current versus required

`PixelArtVisuals.js` presently draws three procedural poses (`idle`, `walk`, `jump`) for each character. They preserve gameplay safely but are placeholders, not final character art or animations. Replace them only after the sprite-sheet frame origin, body offset, and animation keys have been documented and tested.
