# Game Design Document

## Product definition

**Echoes of the First Stone** is a single-player 2D side-scrolling fantasy adventure for keyboard play. It combines light platform traversal, proximity interaction, dialogue-led story progression, companion moments, environmental discoveries, and small readable puzzles. The present build is a vertical-slice prototype spanning the Work Yard, Forgotten Wilderness, and First Ancient Ruins.

## Player experience and pillars

1. **Quiet discovery:** advance through places that imply a history before explaining it.
2. **Companionship:** Mica observes, comments, and follows Kern without becoming a second-player burden.
3. **Readable progression:** each chapter has one explicit critical objective and optional discoveries that add context.
4. **Light physical adventure:** short jumps and routes support exploration; they must never demand precision-platformer mastery.

## Core loop

Observe the route and objective → move/jump through a compact area → approach a highlighted person or mechanism → interact with `E` → receive dialogue, a state change, or a route opening → save at a milestone or camp → enter the next place.

## Exploration and puzzles

Each area should have a golden critical path, two to four optional readable discoveries, and a return route. Puzzles should use an environmental premise, one interaction verb, immediate feedback, and a visible consequence. The Ruins pressure plate and stone-alignment puzzle are the current model; puzzles should not use hidden timers, random ordering, or item combinations outside the player’s view.

## Relationships and story progression

Kern searches for his missing parents after escaping the Work Yard. Mica becomes a travelling companion and the player’s emotional counterweight. The Work Yard choice involving the trapped worker persists into Wilderness dialogue. The wilderness introduces old settlements and a hidden route; the Ruins reveals symbols connected to Kern’s childhood. These are existing story beats, not a commitment to additional lore beyond the current slice.

## Audience and scope

Target: players who enjoy approachable, narrative-focused adventure games with pixel-art atmosphere. Current scope is a polished three-area vertical slice with reliable saves, companion behaviour, dialogue, discoveries, and one completed puzzle chain.

## Explicitly out of scope for the current slice

- Combat, enemies, damage, inventory, crafting, economy, procedural worlds, and multiplayer.
- Open-world quest volume, voiced dialogue, cinematic animation production, and new kingdoms.
- Major lore canon beyond text already present in `src/data`.
