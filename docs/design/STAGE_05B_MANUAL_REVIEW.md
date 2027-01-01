# Stage 05B — Manual Review Checklist

Run from the project root after dependencies are installed:

```powershell
npm ci
npm.cmd run build
npm.cmd run dev
```

## Main Menu

- [ ] Main Menu is the first scene.
- [ ] Up/Down moves a visible focus marker.
- [ ] Enter and Space activate the selected item.
- [ ] Pointer hover moves the same focus marker; click activates the item.
- [ ] Continue is disabled and skipped when no valid save exists.
- [ ] Continue loads the latest valid save when one exists.
- [ ] New Game, Load Game, Settings and Credits open the correct scenes.
- [ ] Numeric shortcuts 1–4 correspond to New Game, Load Game, Settings and Credits.

## Save Slots

- [ ] Three slots appear in stable slot-number order.
- [ ] Empty, valid and invalid/incompatible saves are visually distinguishable by text as well as colour.
- [ ] Up/Down and Enter work; pointer selection also works.
- [ ] Empty and invalid slots do not load.
- [ ] New Game in an empty slot starts without an overwrite dialog.
- [ ] New Game in an occupied or invalid slot asks for confirmation naming the slot.
- [ ] Confirmation initially focuses Cancel; Enter cancels by default; Up/Down can move to Overwrite.
- [ ] Escape cancels overwrite/delete confirmation without changing save data.
- [ ] D enables delete mode; deleting an occupied/invalid slot requires confirmation.
- [ ] Delete failure leaves the slot state unchanged and reports an error.
- [ ] Existing save metadata, slot IDs and version remain compatible.

## Settings

- [ ] Music and SFX sliders respond to pointer click, pointer drag and Left/Right.
- [ ] Slider values remain between 0% and 100% in 5% increments.
- [ ] Fullscreen uses the actual Phaser fullscreen state and reports unsupported/failed cases.
- [ ] Reduced Motion persists after leaving and reopening Settings.
- [ ] Older settings records without `reducedMotion` still load.
- [ ] Settings opened from the Pause Menu returns to the originating gameplay scene.
- [ ] Confirm that audio values are labelled as stored preferences, not active playback control, until an audio mixer exists.

## Pause Menu

- [ ] Escape opens/closes Pause when no higher-priority modal is active in Mining Settlement, Wilderness and Ancient Ruins.
- [ ] Up/Down and Enter navigate; pointer focus/click also works.
- [ ] Save reports success or explains when no active slot is available.
- [ ] Settings returns to the same gameplay scene.
- [ ] Return to Main Menu opens a confirmation with Cancel focused by default.
- [ ] Escape cancels the return confirmation.
- [ ] Confirm Return leaves gameplay and returns to Main Menu.
- [ ] Mining Settlement restores the saved player position after returning from Settings.
- [ ] Mining Settlement Pause can save, open Settings and return to the Main Menu.

## Gameplay HUD and Feedback

- [ ] Objective panel does not cover the chapter strip or important play area.
- [ ] Long objective text wraps without clipping.
- [ ] Completion feedback stays inside the panel.
- [ ] Interaction prompt appears only near a valid target and hides during dialogue/pause.
- [ ] Notifications appear in the top-right lane, remain readable, and queue one at a time.
- [ ] Success, warning and error notices include a glyph plus text.
- [ ] Notifications do not cover dialogue or pause overlays.

## Dialogue and choices

- [ ] Dialogue panel shows the speaker and readable text.
- [ ] Kern/Mica portrait appears only when the corresponding texture is present; other speakers use a marker.
- [ ] E advances/closes dialogue exactly once per key press.
- [ ] Dialogue closes and releases movement lock.
- [ ] Choice options respond to pointer, Up/Down, Enter/Space and existing 1/2 shortcuts.
- [ ] Existing choice callbacks and story consequences remain intact.

## Regression checks

- [ ] Main Menu, New Game and Load Game still work.
- [ ] Chapter One and Mining Settlement still run in the supplied project snapshot.
- [ ] Wilderness and Wayfarer Camp still run.
- [ ] Ancient Ruins puzzles remain solvable and state is not reset by UI changes.
- [ ] Save/load still resumes the correct scene and player location.
- [ ] Test the 1280×720 baseline and a narrow browser window; no essential text is clipped.
