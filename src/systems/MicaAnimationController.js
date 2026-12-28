import { CharacterAnimationController } from './CharacterAnimationController.js';

const DEFAULT_ANIMATION_KEYS = Object.freeze({
  idle: 'mica-idle',
  walk: 'mica-walk',
  jump: 'mica-jump',
  fall: 'mica-fall',
  land: 'mica-land',
  observe: 'mica-observe',
  explore: 'mica-explore',
  react: 'mica-react',
  rejoin: 'mica-rejoin',
  'dialogue-attentive': 'mica-dialogue-attentive',
  'dialogue-concerned': 'mica-dialogue-concerned',
  'dialogue-delighted': 'mica-dialogue-delighted',
});

const DEFAULT_FALLBACK_TEXTURES = Object.freeze({
  idle: 'mica-idle',
  walk: 'mica-walk',
  jump: 'mica-jump',
  fall: 'mica-jump',
  land: 'mica-idle',
  observe: 'mica-idle',
  explore: 'mica-walk',
  react: 'mica-jump',
  rejoin: 'mica-walk',
  'dialogue-attentive': 'mica-idle',
  'dialogue-concerned': 'mica-idle',
  'dialogue-delighted': 'mica-jump',
});

/** Maps Mica's independent companion behaviour to her own animation states. */
export class MicaAnimationController {
  constructor(scene, sprite, options = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.settings = { jumpThreshold: -35, horizontalThreshold: 16, ...options };
    this.visual = new CharacterAnimationController(scene, sprite, {
      characterKey: 'mica',
      animationKeys: { ...DEFAULT_ANIMATION_KEYS, ...(options.animationKeys ?? {}) },
      fallbackTextures: { ...DEFAULT_FALLBACK_TEXTURES, ...(options.fallbackTextures ?? {}) },
      onAnimationComplete: (key, animation, frame) => {
        if (key === 'mica-react') this.reactionPlayed = true;
        options.onAnimationComplete?.(key, animation, frame);
      },
    });
    this.currentState = 'idle';
    this.dialogueState = null;
    this.reactionUntil = 0;
    this.reactionPlayed = false;
    this.wasGrounded = null;
  }

  setDialogueActive(active, state = 'dialogue-attentive') {
    this.dialogueState = active ? state : null;
  }

  setDialogueState(state) {
    this.dialogueState = state || null;
  }

  playReaction(time, duration = 650) {
    this.reactionUntil = time + duration;
    this.reactionPlayed = false;
  }

  update(snapshot = null, time = 0) {
    if (!this.sprite?.active) return this.currentState;
    const body = this.sprite.body;
    const stateData = snapshot ?? {
      state: 'waiting',
      velocityX: body?.velocity.x ?? 0,
      velocityY: body?.velocity.y ?? 0,
      grounded: Boolean(body?.blocked.down || body?.touching.down),
      direction: Math.sign(body?.velocity.x ?? 0) || (this.sprite.flipX ? -1 : 1),
    };
    const velocityX = Number(stateData.velocityX ?? body?.velocity.x ?? 0);
    const velocityY = Number(stateData.velocityY ?? body?.velocity.y ?? 0);
    const grounded = Boolean(stateData.grounded ?? (body?.blocked.down || body?.touching.down));

    let state;
    if (velocityY < this.settings.jumpThreshold) state = 'jump';
    else if (!grounded) state = 'fall';
    else if (this.dialogueState) state = this.dialogueState;
    else if (time < this.reactionUntil && !this.reactionPlayed) state = 'react';
    else if (stateData.state === 'observing') state = 'observe';
    else if (stateData.state === 'exploring') state = 'explore';
    else if (stateData.state === 'rejoining') state = 'rejoin';
    else if (stateData.state === 'following' || Math.abs(velocityX) > this.settings.horizontalThreshold) state = 'walk';
    else state = 'idle';

    this.visual.setFacing(stateData.direction || Math.sign(velocityX));
    this.visual.play(state);
    this.currentState = state;
    this.wasGrounded = grounded;
    return state;
  }

  destroy() {
    this.visual?.destroy();
    this.scene = null;
    this.sprite = null;
  }
}
