/**
 * Bridges movement states to Phaser animations.
 * Real sprite-sheet animations take precedence. Until approved art is added,
 * a restrained procedural fallback provides state feedback without changing
 * the player's movement or physics code.
 */
export class PlayerAnimationController {
  constructor(scene, sprite, animationKeys = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.animationKeys = {
      idle: 'kern-idle',
      run: 'kern-run',
      jump: 'kern-jump',
      fall: 'kern-fall',
      land: 'kern-land',
      ...animationKeys,
    };
    this.currentState = 'idle';
    this.baseAngle = 0;
  }

  update(movement, time) {
    if (!movement || !this.sprite?.active) return;
    const state = movement.state === 'land' ? 'land' : movement.state;
    const animationKey = this.animationKeys[state];

    if (animationKey && this.scene.anims.exists(animationKey)) {
      if (this.currentState !== state || !this.sprite.anims.isPlaying) {
        this.sprite.anims.play(animationKey, true);
      }
    } else {
      if (this.sprite.anims.isPlaying) this.sprite.anims.stop();
      this.applyFallbackMotion(state, movement, time);
    }

    this.currentState = state;
  }

  applyFallbackMotion(state, movement, time) {
    // The placeholder texture has no authored frame animation yet. Small,
    // controlled angle changes communicate state while preserving the physics
    // body. These are deliberately subtle and should be replaced by sprite art.
    let angle = 0;
    if (state === 'run') {
      angle = Math.sin(time * 0.022) * 2.2 * movement.direction;
    } else if (state === 'jump') {
      angle = -2.5 * movement.direction;
    } else if (state === 'fall') {
      angle = 1.8 * movement.direction;
    } else if (state === 'idle') {
      angle = Math.sin(time * 0.0018) * 0.6;
    }
    this.sprite.setAngle(angle);
  }

  destroy() {
    if (this.sprite?.active) this.sprite.setAngle(0);
    this.scene = null;
    this.sprite = null;
  }
}
