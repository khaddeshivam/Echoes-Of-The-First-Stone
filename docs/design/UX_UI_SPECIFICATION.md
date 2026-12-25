# UX/UI Specification

## Interface hierarchy

1. Fixed top strip: chapter/location only.
2. Objective tracker: upper-left, visible while a mission is active.
3. Interaction prompt: lower-centre, only near an eligible target.
4. Status feedback: lower-left, short lived where possible.
5. Dialogue: lower third, always above world content.
6. Pause, choice, memory, and menus: full input-owning overlays.

## Visual system

Use a dark blue-green stone panel, a 2 px moss/teal border, one thin amber accent, ivory body text, and a legible pixel-compatible font. Maintain 24 px safe margins at 1280×720. Body text should be at least 18 logical px in dialogue; prompts 14–16 px; no critical text may rely on colour alone.

## Existing screens

Main menu supports Continue, New Game, Load Game, Settings, and Credits. Save slots expose valid/invalid/empty state and confirmation before overwrite/delete. Pause exposes Resume, Save, Settings, and Return. Settings currently persist music volume, SFX volume, and fullscreen preference; audio mixing is not yet connected.

## Requirements for future UI work

- Show a short save confirmation without hiding player control longer than necessary.
- Present objective updates with a readable title/action pair and a fade after acknowledgement.
- Give choices a clear selected/focus treatment and keyboard labels.
- Add text-size presets, high-contrast mode, screen-shake toggle, remappable keyboard actions, and reduced-flash mode before release.
- Preserve `Escape` as pause/back and `E` as the universal in-world confirmation.

## Current limitations

There is no remapping UI, accessibility preference persistence beyond the three current settings, audio implementation, controller support, or focus animation for interactables.
