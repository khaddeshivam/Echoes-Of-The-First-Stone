# Movement and Game Feel

## Intended feel

Kern should feel made of stone: a small sense of weight at take-off and landing, but immediate enough that traversal stays inviting. Mica should follow reliably, jump only when she has a viable route, and never push Kern.

## Proposed prototype tuning

| Parameter | Proposed value | Current implementation |
| --- | ---: | --- |
| Ground max speed | 230–250 px/s | 240 px/s |
| Acceleration | 1800 px/s² | instant velocity set |
| Deceleration | 2200 px/s² | instant stop |
| Gravity | 900–1100 px/s² | 900 px/s² |
| Jump launch | 450–485 px/s | 470 px/s |
| Coyote time | 90 ms | absent |
| Jump buffer | 110 ms | absent |
| Fall-speed cap | 850 px/s | absent |

Use variable jump height: releasing jump before 140 ms increases downward gravity. Keep full air steering at 70–80% ground acceleration. Landing should play a two-frame compression and a tiny dust puff; use camera shake only for major machinery or story events.

## Camera and collision

Maintain the current camera deadzone concept, with 8–10% smoothing and horizontal look-ahead based on facing direction. Keep collision silhouettes honest: if a ledge looks solid, it must be solid; if a decoration is pass-through, leave a readable gap. Platforms should have forgiving edges and no mandatory blind jumps.

## Companion requirements

Mica follows at a configurable 70–90 px offset, uses the same collision group as Kern, and may jump only when grounded and a collision or height delta confirms need. Add a recovery rule in a future controller pass: if Mica is stranded for a short timeout, move her to a valid trailing nav point rather than allowing permanent separation.
