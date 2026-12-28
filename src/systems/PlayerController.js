import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';

const DEFAULTS = GAME_CONFIG.player;

function approach(current, target, amount) {
  if (current < target) return Math.min(current + amount, target);
  if (current > target) return Math.max(current - amount, target);
  return target;
}

/**
 * Owns player input and Arcade Physics movement. Animation and camera concerns
 * intentionally live in separate controllers.
 */
export class PlayerController {
  constructor(scene, sprite, options = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.settings = { ...DEFAULTS, ...options };
    this.enabled = true;
    this.facing = 1;
    this.state = 'idle';
    this.wasGrounded = null;
    this.lastGroundedAt = -Infinity;
    this.lastJumpPressedAt = -Infinity;
    this.jumpCutApplied = false;

    const keyboard = scene.input.keyboard;
    this.keys = keyboard.addKeys({
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      w: Phaser.Input.Keyboard.KeyCodes.W,
    });
    this.cursors = keyboard.createCursorKeys();

    sprite.setCollideWorldBounds(true);
    sprite.setBounce(0);
    sprite.body.setSize(this.settings.bodyWidth, this.settings.bodyHeight);
    sprite.body.setOffset(this.settings.bodyOffsetX, this.settings.bodyOffsetY);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled && this.sprite.body) {
      this.sprite.setVelocityX(0);
    }
  }

  get direction() {
    const left = this.keys.a.isDown || this.cursors.left.isDown;
    const right = this.keys.d.isDown || this.cursors.right.isDown;
    return Number(right) - Number(left);
  }

  isJumpHeld() {
    return this.keys.space.isDown || this.keys.w.isDown || this.cursors.up.isDown;
  }

  isJumpJustPressed() {
    // Evaluate every key so simultaneous inputs do not leave another key's
    // JustDown flag pending until a later frame.
    const spacePressed = Phaser.Input.Keyboard.JustDown(this.keys.space);
    const wPressed = Phaser.Input.Keyboard.JustDown(this.keys.w);
    const upPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up);
    return spacePressed || wPressed || upPressed;
  }

  update(time, delta) {
    if (!this.sprite?.body) return this.snapshot();

    const dt = Math.min(Math.max(delta, 0), 50) / 1000;
    const body = this.sprite.body;
    const grounded = body.blocked.down || body.touching.down;

    if (grounded) this.lastGroundedAt = time;
    if (this.isJumpJustPressed()) this.lastJumpPressedAt = time;

    if (!this.enabled) {
      this.sprite.setVelocityX(0);
      return this.updateState(grounded);
    }

    const direction = this.direction;
    if (direction !== 0) {
      this.facing = direction;
      this.sprite.setFlipX(direction < 0);
    }

    const inAir = !grounded;
    const acceleration = this.settings.acceleration * (inAir ? this.settings.airControl : 1);
    const targetVelocity = direction * this.settings.maxSpeed;
    const horizontalRate = direction === 0 ? this.settings.deceleration : acceleration;
    const nextVelocityX = approach(body.velocity.x, targetVelocity, horizontalRate * dt);
    this.sprite.setVelocityX(nextVelocityX);

    const bufferedJump = time - this.lastJumpPressedAt <= this.settings.jumpBufferMs;
    const withinCoyoteTime = time - this.lastGroundedAt <= this.settings.coyoteTimeMs;
    if (bufferedJump && (grounded || withinCoyoteTime)) {
      this.sprite.setVelocityY(-this.settings.jumpVelocity);
      this.lastJumpPressedAt = -Infinity;
      this.lastGroundedAt = -Infinity;
      this.jumpCutApplied = false;
    }

    // Releasing jump early shortens the jump arc without changing the gravity.
    if (!this.isJumpHeld() && body.velocity.y < -80 && !this.jumpCutApplied) {
      this.sprite.setVelocityY(body.velocity.y * this.settings.variableJumpMultiplier);
      this.jumpCutApplied = true;
    }

    if (Number.isFinite(this.settings.maxFallSpeed) && body.velocity.y > this.settings.maxFallSpeed) {
      this.sprite.setVelocityY(this.settings.maxFallSpeed);
    }

    return this.updateState(grounded);
  }

  updateState(grounded) {
    const velocityY = this.sprite.body?.velocity.y ?? 0;
    const velocityX = this.sprite.body?.velocity.x ?? 0;
    let nextState;
    const justLanded = this.wasGrounded === false && grounded && velocityY >= 0;

    if (velocityY < -35) nextState = 'jump';
    else if (!grounded) nextState = 'fall';
    else if (!this.enabled) nextState = 'disabled';
    else if (justLanded) nextState = 'land';
    else if (Math.abs(velocityX) > 24) nextState = 'walk';
    else nextState = 'idle';

    const previousState = this.state;
    this.state = nextState;
    this.wasGrounded = grounded;

    return {
      state: nextState,
      previousState,
      direction: this.facing,
      grounded,
      velocityX,
      velocityY,
      moving: Math.abs(velocityX) > 24,
      enabled: this.enabled,
    };
  }

  snapshot() {
    return {
      state: this.state,
      previousState: this.state,
      direction: this.facing,
      grounded: false,
      velocityX: 0,
      velocityY: 0,
      moving: false,
      enabled: this.enabled,
    };
  }

  destroy() {
    this.scene = null;
    this.sprite = null;
  }
}
