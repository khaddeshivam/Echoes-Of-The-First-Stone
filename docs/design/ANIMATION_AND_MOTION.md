# Animation and Motion Specification

## State rules

Character states are selected from grounded/airborne state and horizontal velocity: idle below a movement threshold, walk above it, jump on upward velocity, fall on downward velocity, and land for a short non-interruptible response. Interaction and dialogue temporarily override locomotion visuals without changing physics ownership.

## Animation categories

| Category | Implementation | Budget |
| --- | --- | --- |
| Kern/Mica locomotion | sprite frames | 4–8 frames per state |
| Dialogue reactions | sprite frames or small pose swaps | 2–4 frames |
| Lamps, crystals, UI focus | tween/low-frame loop | 1–3 subtle elements in view |
| Fireflies, dust, steam | pooled particles | sparse, capped by camera area |
| Doors, gates, puzzle stones | tween plus stateful visual | must match collision timing |
| Camera fades/pans | Phaser camera tween | only transitions or major reveals |

## Environmental motion

Lamps should vary intensity slowly, not strobe. Mine machinery should use long cycles with a single moving wheel/belt highlight. Ruin runes pulse only after a nearby puzzle/state trigger. Water scrolls slowly; leaves and hanging roots use a few offset loops. Foreground parallax should be slight enough not to make platform placement ambiguous.

## Feedback

Interactions require a focus pulse, a 120–180 ms acknowledgement, and a clearly visible result. Door motion and collision changes must happen together. Puzzle rotation uses a quick quarter-turn, a click, and a distinct solved flash. Avoid persistent camera shake, screen-wide flashes, and unskippable long pans.
