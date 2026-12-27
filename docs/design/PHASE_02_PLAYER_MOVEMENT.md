# Stage 02 — Player Movement & Camera Foundation

## Purpose

Give the adventure scenes one consistent movement and camera foundation before expanding the content or rewriting visual systems.

## Movement model

The player controller owns keyboard movement and Arcade Physics velocity. Scene code should not separately set Kern's horizontal speed or jump velocity.

### Tuning values

| Setting | Starting value | Purpose |
|---|---:|---|
| Maximum horizontal speed | 240 px/s | Maximum walking speed |
| Ground acceleration | 1800 px/s² | Time to reach full speed |
| Deceleration | 2200 px/s² | Time to stop after releasing movement |
| Jump velocity | 470 px/s | Initial upward velocity |
| Gravity | 1000 px/s² | Shared Arcade Physics gravity |
| Air control | 0.76 | Horizontal acceleration multiplier while airborne |
| Coyote time | 90 ms | Brief jump grace period after leaving an edge |
| Jump buffer | 110 ms | Briefly remembers a jump pressed just before landing |
| Variable jump multiplier | 0.48 | Reduces upward velocity when jump is released early |
| Maximum fall speed | 850 px/s | Limits terminal downward speed |

These are starting values, not final game-feel decisions. Tune them by playing and recording concrete observations.

## Movement states

`PlayerController` reports `idle`, `run`, `jump`, `fall` and `land`. `PlayerAnimationController` maps these states to registered Phaser animations when they exist, or to the current pose textures as a temporary fallback.

## Camera model

`CameraController` owns camera bounds, dead zone, smoothing and a small facing-direction look-ahead. Each scene passes its own world width and height.

## Input ownership

- PlayerController: A/D, arrow keys, W, Space and Up Arrow.
- Story scenes: E for interactions/dialogue and 1/2 for the existing choice sequence.
- Movement is disabled while dialogue, choices or cinematics require player focus.

## Integration rule

Do not add direct `setVelocityX`/jump logic back into scenes. Scenes call `playerController.update(time, delta)` once per active gameplay frame and pass its returned state to the animation and camera controllers.

## Out of scope

This stage does not redesign final character artwork, introduce combat, add a new level, or replace the existing save/mission/dialogue systems.
