# Echoes of the First Stone

A Phaser 3 / Vite 2D adventure prototype.

## Run

```bash
npm run dev
```

Move Kern with `A` / `D` or the arrow keys, jump with `Space`, and use `E` to interact.

## Game management

The game now opens at the main menu. Choose **New Game**, select one of three save slots, and confirm before replacing an occupied slot. **Continue** resumes the most recently saved valid slot; **Load Game** selects a specific slot.

Press `Escape` during gameplay for Pause. From there, `2` saves to the active slot, `3` opens Settings, and `4` twice returns to the main menu. Resting at the Wayfarer Camp and finishing major chapter milestones also save automatically. Saves and preferences are stored in the browser's local storage.

## Milestone 04

The mining settlement contains a reusable proximity interaction system, camera-fixed dialogue UI, objective tracker, mission manager, story triggers, decision UI, and Mica as the first NPC. Follow the objective panel after speaking with Mica. When presented with a decision, press `1` or `2` to choose.

Chapter One transitions into a wilderness epilogue. The trapped-worker decision is kept in shared story state and changes the ending dialogue.

## Forgotten Wilderness

After Chapter One, press `E` to begin the wilderness exploration. Mica follows Kern automatically. The lantern trail leads to the camp, while three optional discoveries lie along the route: the Ancient Stones, Fern Cave, and an Old Pack. Speak with the Traveller to optionally begin **The Lost Traveller** mission; accept with `1`, then find the brass compass near Fern Cave and return it.

## First Ancient Ruins

At the eastern edge of the Wayfarer Camp, use `E` at **RUINS BELOW** to enter Chapter Three. It is one connected, backtrackable ruin rather than a sequence of disconnected screens:

1. Walk onto the **Weight Sigil** in the pressure chamber to open the first door.
2. In the Hidden Gallery, rotate each ancient stone with `E` until the left marker faces left and the right marker faces down, matching the carving. The central door opens automatically.
3. Examine the mural and touch the Remembering Stone for the optional discoveries.
4. Continue into the Central Chamber and approach the awakened core to finish the chapter.

Mica follows automatically, including over small terrain steps. All dialogue and memory panels advance or dismiss with `E`.
