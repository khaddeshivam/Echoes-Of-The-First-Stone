import Phaser from 'phaser';

/** A lightweight world NPC that can be registered with any InteractionManager. */
export class NPC {
  constructor(scene, interactionManager, dialogueManager, config) {
    this.interactionManager = interactionManager;
    this.dialogueManager = dialogueManager;
    this.id = config.id ?? `npc-${String(config.name || 'character').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    this.type = 'npc';
    this.name = config.name;
    this.priority = config.priority ?? 5;
    this.dialogueId = config.dialogueId;
    this.dialogueData = config.dialogueData;
    this.onDialogueComplete = config.onDialogueComplete;
    this.interactionRadius = config.interactionRadius ?? 96;
    this.prompt = config.prompt ?? `PRESS E TO TALK TO ${this.name.toUpperCase()}`;
    this.enabled = true;
    this.destroyed = false;
    this.isAvailable = typeof config.isAvailable === 'function' ? config.isAvailable : null;
    this.sprite = scene.add.sprite(config.x, config.y, config.texture).setDepth(config.depth ?? 5);
    this.label = scene.add.text(config.x, config.y - 42, this.name.toUpperCase(), {
      fontFamily: 'monospace', fontSize: '11px', color: config.nameColor ?? '#f0dfbd', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth((config.depth ?? 5) + 1);
    this.sprite.once(Phaser.GameObjects.Events.DESTROY, () => this.handleSpriteDestroyed());
    interactionManager.registerInteractable(this);
  }

  get x() { return this.sprite?.x ?? 0; }
  get y() { return this.sprite?.y ?? 0; }

  setNPCDialogue(dialogueData, dialogueId = this.dialogueId) {
    this.dialogueData = dialogueData;
    this.dialogueId = dialogueId;
  }

  getInteractionPosition() {
    return this.sprite?.active ? { x: this.sprite.x, y: this.sprite.y } : null;
  }

  setEnabled(enabled) { this.enabled = Boolean(enabled); }

  interact(player) {
    if (this.destroyed || !this.enabled) return false;
    this.facePlayer(player);
    return this.dialogueManager.startDialogue(this.dialogueId, this.dialogueData, this.onDialogueComplete);
  }

  facePlayer(player) {
    if (player && this.sprite) this.sprite.setFlipX(player.x < this.sprite.x);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.interactionManager.unregisterInteractable(this);
    if (this.label?.active) this.label.destroy();
    const sprite = this.sprite;
    this.sprite = null;
    if (sprite?.active) sprite.destroy();
  }

  handleSpriteDestroyed() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.sprite = null;
    this.interactionManager.unregisterInteractable(this);
    if (this.label?.active) this.label.destroy();
  }
}

export function createNPC(scene, interactionManager, dialogueManager, config) {
  return new NPC(scene, interactionManager, dialogueManager, config);
}
