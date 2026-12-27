/**
 * Converts PlayerController movement states into registered Phaser animations
 * or the project's current procedural pose textures. Final authored sprite
 * sheets can replace the texture keys without changing movement code.
 */
export class PlayerAnimationController {
  constructor(scene, sprite, options = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.animationKeys = {
      idle: 'kern-idle',
      run: 'kern-run',
      jump: 'kern-jump',
      fall: 'kern-fall',
      land: 'kern-land',
      ...options.animationKeys,
    };
    this.textureKeys = {
      idle: 'kern-idle',
      run: 'kern-walk',
      jump: 'kern-jump',
      fall: 'kern-jump',
      land: 'kern-idle',
      ...options.textureKeys,
    };
    this.currentState = null;
    this.currentTexture = null;
  }

  update(movement, time = 0) {
    if (!movement || !this.sprite?.active) return;

    const state = movement.state || 'idle';
    const animationKey = this.animationKeys[state];
    if (animationKey && this.scene?.anims?.exists(animationKey)) {
      if (this.currentState !== state || !this.sprite.anims?.isPlaying) {
        this.sprite.anims.play(animationKey, true);
      }
      this.currentState = state;
      return;
    }

    if (this.sprite.anims?.isPlaying) this.sprite.anims.stop();
    const textureKey = this.textureKeys[state];
    if (textureKey && this.scene?.textures?.exists(textureKey)) {
      if (this.currentTexture !== textureKey) this.sprite.setTexture(textureKey);
      this.currentTexture = textureKey;
      this.currentState = state;
      this.sprite.setAngle(0);
      return;
    }

    this.applyFallbackMotion(state, movement, time);
    this.currentState = state;
  }

  applyFallbackMotion(state, movement, time) {
    let angle = 0;
    if (state === 'run') angle = Math.sin(time * 0.022) * 2.2 * movement.direction;
    else if (state === 'jump') angle = -2.5 * movement.direction;
    else if (state === 'fall') angle = 1.8 * movement.direction;
    else if (state === 'idle') angle = Math.sin(time * 0.0018) * 0.6;
    this.sprite.setAngle(angle);
  }

  destroy() {
    if (this.sprite?.active) this.sprite.setAngle(0);
    this.scene = null;
    this.sprite = null;
  }
}
