/**
 * Small physics-agnostic bridge between a character state and Phaser visuals.
 * It prefers registered sprite-sheet animations and falls back to documented
 * static pose textures. It never modifies the Arcade Physics body.
 */
export class CharacterAnimationController {
  constructor(scene, sprite, {
    characterKey,
    animationKeys = {},
    fallbackTextures = {},
    onAnimationComplete = null,
  }) {
    this.scene = scene;
    this.sprite = sprite;
    this.characterKey = characterKey;
    this.animationKeys = { ...animationKeys };
    this.fallbackTextures = { ...fallbackTextures };
    this.currentState = null;
    this.currentAnimationKey = null;
    this.finishedAnimationKey = null;
    this.onAnimationComplete = onAnimationComplete;
    this.destroyed = false;

    this.handleAnimationComplete = (animation, frame) => {
      this.finishedAnimationKey = animation?.key ?? null;
      this.onAnimationComplete?.(animation?.key ?? null, animation, frame);
    };
    this.sprite?.on?.('animationcomplete', this.handleAnimationComplete);
  }

  setFacing(direction) {
    if (!this.sprite?.active || !direction) return;
    this.sprite.setFlipX(direction < 0);
  }

  play(state) {
    if (this.destroyed || !this.sprite?.active) return false;
    const animationKey = this.animationKeys[state];

    if (animationKey && this.scene?.anims?.exists(animationKey)) {
      const stateChanged = this.currentState !== state;
      const currentKey = this.sprite.anims?.currentAnim?.key;
      if (stateChanged) this.finishedAnimationKey = null;
      const alreadyCompleted = this.finishedAnimationKey === animationKey;
      if (stateChanged || currentKey !== animationKey || (!this.sprite.anims.isPlaying && !alreadyCompleted)) {
        this.sprite.anims.play(animationKey, true);
      }
      this.currentAnimationKey = animationKey;
      this.currentState = state;
      return true;
    }

    const fallbackKey = this.fallbackTextures[state] ?? this.fallbackTextures.idle;
    if (fallbackKey && this.scene?.textures?.exists(fallbackKey)) {
      if (this.sprite.texture?.key !== fallbackKey) {
        this.sprite.anims?.stop();
        this.sprite.setTexture(fallbackKey);
      }
    }

    this.currentAnimationKey = null;
    this.currentState = state;
    return false;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.sprite?.off?.('animationcomplete', this.handleAnimationComplete);
    this.onAnimationComplete = null;
    this.finishedAnimationKey = null;
    this.scene = null;
    this.sprite = null;
  }
}
