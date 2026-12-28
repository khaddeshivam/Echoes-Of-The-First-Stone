import { CharacterAnimationController } from './CharacterAnimationController.js';

const DEFAULT_ANIMATION_KEYS = Object.freeze({
  idle: 'kern-idle',
  walk: 'kern-walk',
  jump: 'kern-jump',
  fall: 'kern-fall',
  land: 'kern-land',
  interact: 'kern-interact',
  disabled: 'kern-idle',
});

const DEFAULT_FALLBACK_TEXTURES = Object.freeze({
  idle: 'kern-idle',
  walk: 'kern-walk',
  jump: 'kern-jump',
  fall: 'kern-jump',
  land: 'kern-idle',
  interact: 'kern-idle',
  disabled: 'kern-idle',
});

/** Selects Kern's animation state from movement snapshots or Arcade Physics. */
export class PlayerAnimationController {
  constructor(scene, sprite, options = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.settings = {
      horizontalThreshold: 18,
      jumpThreshold: -35,
      landDurationMs: 260,
      ...options,
    };
    this.visual = new CharacterAnimationController(scene, sprite, {
      characterKey: 'kern',
      animationKeys: { ...DEFAULT_ANIMATION_KEYS, ...(options.animationKeys ?? {}) },
      fallbackTextures: { ...DEFAULT_FALLBACK_TEXTURES, ...(options.fallbackTextures ?? {}) },
      onAnimationComplete: (key, animation, frame) => {
        if (key === this.visual?.animationKeys?.interact || key === 'kern-interact') this.interactionAnimationPlayed = true;
        options.onAnimationComplete?.(key, animation, frame);
      },
    });
    this.currentState = 'idle';
    this.wasGrounded = null;
    this.landUntil = 0;
    this.interactionActive = false;
    this.interactionAnimationPlayed = false;
    this.disabled = false;
    this.lastSnapshot = null;
  }

  setInteractionActive(active) {
    const next = Boolean(active);
    if (next && !this.interactionActive) this.interactionAnimationPlayed = false;
    if (!next) this.interactionAnimationPlayed = false;
    this.interactionActive = next;
  }

  setDisabled(disabled) {
    this.disabled = Boolean(disabled);
  }

  updateFromPhysics(time, overrides = {}) {
    const body = this.sprite?.body;
    if (!body) return this.currentState;
    const grounded = Boolean(body.blocked.down || body.touching.down);
    const snapshot = {
      grounded,
      velocityX: body.velocity.x,
      velocityY: body.velocity.y,
      direction: Math.sign(body.velocity.x) || (this.sprite.flipX ? -1 : 1),
      state: null,
      ...overrides,
    };
    return this.update(snapshot, time);
  }

  update(movement, time = 0) {
    if (!movement || !this.sprite?.active) return this.currentState;

    const velocityX = Number(movement.velocityX ?? this.sprite.body?.velocity.x ?? 0);
    const velocityY = Number(movement.velocityY ?? this.sprite.body?.velocity.y ?? 0);
    const grounded = Boolean(movement.grounded ?? this.sprite.body?.blocked.down ?? false);
    if (typeof movement.interactionActive === 'boolean') this.setInteractionActive(movement.interactionActive);
    if (typeof movement.disabled === 'boolean') this.setDisabled(movement.disabled);
    const justLanded = this.wasGrounded === false && grounded;

    if (movement.state === 'land' || justLanded) {
      this.landUntil = Math.max(this.landUntil, time + this.settings.landDurationMs);
      this.spawnLandingDust();
    }

    let state;
    // Airborne states take priority over dialogue/disabled visuals so physics
    // continues to read correctly if a conversation begins during a jump.
    if (velocityY < this.settings.jumpThreshold) state = 'jump';
    else if (!grounded) state = 'fall';
    else if (time < this.landUntil) state = 'land';
    else if (this.disabled || movement.enabled === false || movement.state === 'disabled') state = 'disabled';
    else if ((this.interactionActive || movement.state === 'interact') && !this.interactionAnimationPlayed) state = 'interact';
    else if (Math.abs(velocityX) > this.settings.horizontalThreshold) state = 'walk';
    else state = 'idle';

    this.visual.setFacing(movement.direction || Math.sign(velocityX));
    const hasAuthoredAnimation = this.visual.play(state);
    if (state === 'interact' && !hasAuthoredAnimation) this.interactionAnimationPlayed = true;
    this.currentState = state;
    this.wasGrounded = grounded;
    this.lastSnapshot = { ...movement, grounded, velocityX, velocityY };
    return state;
  }

  spawnLandingDust() {
    if (!this.scene?.add || !this.sprite?.active || !this.wasGrounded && !this.sprite.body?.touching.down && !this.sprite.body?.blocked.down) return;
    const y = this.sprite.body?.bottom ?? this.sprite.y + 22;
    [-1, 1].forEach((direction) => {
      const particle = this.scene.add.circle(this.sprite.x + direction * 10, y - 2, 2, 0xc2b7a0, 0.5)
        .setDepth((this.sprite.depth ?? 10) - 1);
      this.scene.tweens.add({
        targets: particle,
        x: particle.x + direction * 9,
        y: particle.y - 5,
        alpha: 0,
        scale: 0.35,
        duration: 180,
        ease: 'Sine.easeOut',
        onComplete: () => particle.destroy(),
      });
    });
  }

  destroy() {
    this.visual?.destroy();
    this.scene = null;
    this.sprite = null;
    this.lastSnapshot = null;
  }
}
