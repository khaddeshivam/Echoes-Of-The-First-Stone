# Work Yard Level Design

## Role

The Work Yard is the first complete benchmark: it teaches movement, proximity interaction, dialogue, a moral choice, an unlockable mechanism, and an exit transition.

## Existing route

Kern starts at the west side with Mica nearby. The first critical step is speaking with Mica. This activates the eastern maintenance-release chain: operate the release, respond to the trapped worker choice, then use the eastern gate to leave. The scene has ground, five low platforms, lamps, a signpost, barrels/tracks, a disabled worker, release mechanism, and exit gate.

## Desired spatial composition

```
WEST ENTRY → MICA / orientation → low route and sign → release mechanism
               optional vertical perch          ↓
                  mine props / worker choice → EAST GATE → Wilderness
```

Background: distant mine works and cliff silhouettes. Midground: gantries, sheds, cables, conveyors. Gameplay layer: broad ground lane, readable low platforms, sign, Mica, worker, release, gate. Foreground: occasional rails, posts, and hanging cable masks that never cover controls. Camera bounds remain 2600×720.

## Design rules

- The release must be visible or signposted from the route after the Mica conversation.
- The worker choice sits on the critical route and states the consequence without false urgency.
- The eastern gate is visibly locked before release and visibly open afterwards.
- Props communicate labour, risk, and an exit under pressure, not random decoration.

## Current implementation caution

The scene mixes code-drawn structural placeholders with a panorama. Future art integration must replace the full environment as a matched tileset/prop set while retaining current coordinates, physics bodies, interactable IDs, and objective sequence.
