/** Shared runtime settings for Phaser scenes and reusable gameplay systems. */
export const GAME_CONFIG = Object.freeze({
  width: 1280,
  height: 720,
  world: Object.freeze({
    width: 2600,
    height: 720,
    groundY: 664,
  }),
  player: Object.freeze({
    maxSpeed: 240,
    acceleration: 1800,
    deceleration: 2200,
    jumpVelocity: 470,
    gravity: 900,
    airControl: 0.75,
    coyoteTimeMs: 90,
    jumpBufferMs: 110,
    variableJumpMultiplier: 0.48,
    maxFallSpeed: 850,
    bodyWidth: 25,
    bodyHeight: 38,
    bodyOffsetX: 11,
    bodyOffsetY: 10,
  }),
  camera: Object.freeze({
    lerpX: 0.08,
    lerpY: 0.08,
    deadzoneWidth: 260,
    deadzoneHeight: 100,
    lookAhead: 80,
  }),
  interaction: Object.freeze({ defaultRange: 96 }),
});
