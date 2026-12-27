import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';

const DEFAULTS = GAME_CONFIG.player;

function approach(current, target, amount) {
  if (current < target) return Math.min(current + amount, target);
  if (current > target) return Math.max(current - amount, target);
  return target;
}

/**
 * Owns Kern's keyboard input and Arcade Physics movement.
 * Scenes should call update(time, delta) once per active frame and use
 * setEnabled(false) while dialogue, choices, menus or cinematics own input.
 */
export class PlayerController {
  constructor(scene, sprite, options = {}) {
    if (!scene?.input?.keyboard || !sprite?.body) {
      throw new Error('PlayerController requires a Phaser scene and an Arcade Physics sprite.');
    }

    this.scene = scene;
    this.sprite = sprite;
    this.settings = { ...DEFAULTS, ...options };
    this.originalAllowGravity = sprite.body.allowGravity;
    this.enabled = true;
    this.facing = sprite.flipX ? -1 : 1;
    this.state = 'idle';
    this.wasGrounded = false;
    this.lastGroundedAt = Number.NEGATIVE_INFINITY;
    this.lastJumpPressedAt = Number.NEGATIVE_INFINITY;
    this.jumpCutApplied = false;
    this.landUntil = 0;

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
    const nextEnabled = Boolean(enabled);
    if (this.enabled === nextEnabled) return;
    this.enabled = nextEnabled;

    if (!nextEnabled && this.sprite?.body) {
      // Freeze the body during dialogue, choices and cinematics. Arcade gravity
      // otherwise continues to pull a locked character down while input is disabled.
      this.sprite.body.allowGravity = false;
      this.sprite.setVelocity(0, 0);
      this.lastJumpPressedAt = Number.NEGATIVE_INFINITY;
      this.lastGroundedAt = Number.NEGATIVE_INFINITY;
      this.jumpCutApplied = true;
      this.landUntil = 0;
    } else if (nextEnabled && this.sprite?.body) {
      this.sprite.body.allowGravity = this.originalAllowGravity;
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
    // Evaluate each binding so a simultaneous Space + Up press is fully consumed.
    const spacePressed = Phaser.Input.Keyboard.JustDown(this.keys.space);
    const wPressed = Phaser.Input.Keyboard.JustDown(this.keys.w);
    const upPressed = Phaser.Input.Keyboard.JustDown(this.cursors.up);
    return spacePressed || wPressed || upPressed;
  }

  update(time, delta) {
    if (!this.sprite?.body || !this.sprite.active) return this.snapshot();

    const now = Number.isFinite(time) ? time : (this.scene?.time?.now ?? 0);
    const safeDelta = Number.isFinite(delta) ? delta : 16.667;
    const dt = Math.min(Math.max(safeDelta, 0), 50) / 1000;
    const body = this.sprite.body;
    const grounded = Boolean(body.blocked.down || body.touching.down || body.onFloor?.());

    if (grounded) this.lastGroundedAt = now;
    if (this.isJumpJustPressed()) this.lastJumpPressedAt = now;

    if (!this.enabled) {
      this.sprite.setVelocityX(0);
      return this.updateState(grounded, now);
    }

    const direction = this.direction;
    if (direction !== 0) {
      this.facing = direction;
      this.sprite.setFlipX(direction < 0);
    }

    const targetVelocityX = direction * this.settings.maxSpeed;
    const acceleration = this.settings.acceleration * (grounded ? 1 : this.settings.airControl);
    const rate = direction === 0 ? this.settings.deceleration : acceleration;
    this.sprite.setVelocityX(approach(body.velocity.x, targetVelocityX, rate * dt));

    const jumpBuffered = now - this.lastJumpPressedAt <= this.settings.jumpBufferMs;
    const coyoteValid = now - this.lastGroundedAt <= this.settings.coyoteTimeMs;
    if (jumpBuffered && (grounded || coyoteValid)) {
      this.sprite.setVelocityY(-this.settings.jumpVelocity);
      this.lastJumpPressedAt = Number.NEGATIVE_INFINITY;
      this.lastGroundedAt = Number.NEGATIVE_INFINITY;
      this.jumpCutApplied = false;
    }

    // Releasing jump during ascent shortens the arc. The launch itself remains
    // consistent, so jump height is predictable and responsive.
    if (!this.isJumpHeld()
      && body.velocity.y < -this.settings.variableJumpThreshold
      && !this.jumpCutApplied) {
      this.sprite.setVelocityY(body.velocity.y * this.settings.variableJumpMultiplier);
      this.jumpCutApplied = true;
    }

    if (body.velocity.y > this.settings.maxFallSpeed) {
      this.sprite.setVelocityY(this.settings.maxFallSpeed);
    }

    return this.updateState(grounded, now);
  }

  updateState(grounded, time) {
    const body = this.sprite?.body;
    const velocityY = body?.velocity.y ?? 0;
    const velocityX = body?.velocity.x ?? 0;
    const justLanded = grounded && !this.wasGrounded && velocityY >= 0;

    if (justLanded) this.landUntil = time + this.settings.landingDurationMs;

    let nextState;
    if (velocityY < -35) nextState = 'jump';
    else if (!grounded && velocityY >= -35) nextState = 'fall';
    else if (time < this.landUntil) nextState = 'land';
    else if (Math.abs(velocityX) > 24) nextState = 'run';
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
    };
  }

  destroy() {
    if (this.sprite?.body) this.sprite.body.allowGravity = this.originalAllowGravity;
    this.scene = null;
    this.sprite = null;
    this.keys = null;
    this.cursors = null;
  }
}
