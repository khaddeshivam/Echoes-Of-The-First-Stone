import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';

/** Reusable proximity-based interaction manager for NPCs, signs and objects. */
export class InteractionManager {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.range = options.range ?? GAME_CONFIG.interaction.defaultRange;
    this.targets = new Map();
    this.activeTarget = null;
    this.interactKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    this.promptBackground = scene.add.rectangle(
      GAME_CONFIG.width / 2, GAME_CONFIG.height - 54, 330, 42, 0x101820, 0.94,
    ).setStrokeStyle(1, 0xc7a86d, 0.85)
      .setScrollFactor(0)
      .setDepth(90)
      .setVisible(false);

    this.promptText = scene.add.text(
      GAME_CONFIG.width / 2, GAME_CONFIG.height - 54, '',
      {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#f3dfb8',
        fontStyle: 'bold',
      },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(91).setVisible(false);
  }

  register({ id, object, label, range = this.range, onInteract, enabled = true }) {
    if (!id || !object || typeof onInteract !== 'function') {
      throw new Error('InteractionManager.register requires id, object and onInteract.');
    }
    if (this.targets.has(id)) this.unregister(id);

    const target = { id, object, label: label ?? 'Interact', range, onInteract, enabled };
    this.targets.set(id, target);
    return () => this.unregister(id);
  }

  unregister(id) {
    if (this.activeTarget?.id === id) this.setActiveTarget(null);
    return this.targets.delete(id);
  }

  setEnabled(id, enabled) {
    const target = this.targets.get(id);
    if (target) target.enabled = Boolean(enabled);
  }

  findNearest(player) {
    let nearest = null;
    let nearestDistance = Infinity;
    const playerX = player.x;
    const playerY = player.y;

    for (const target of this.targets.values()) {
      if (!target.enabled || !target.object.active) continue;
      const distance = Phaser.Math.Distance.Between(playerX, playerY, target.object.x, target.object.y);
      if (distance <= target.range && distance < nearestDistance) {
        nearest = target;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  setActiveTarget(target) {
    this.activeTarget = target;
    const visible = Boolean(target);
    this.promptBackground.setVisible(visible);
    this.promptText.setVisible(visible);
    if (target) this.promptText.setText(`E   ${target.label}`);
  }

  update(player, onInteractionStart = null) {
    if (!player?.active) {
      this.setActiveTarget(null);
      return;
    }

    const nearest = this.findNearest(player);
    if (nearest?.id !== this.activeTarget?.id) this.setActiveTarget(nearest);

    if (nearest && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      onInteractionStart?.(nearest);
      nearest.onInteract({ scene: this.scene, player, target: nearest });
    }
  }

  destroy() {
    this.targets.clear();
    this.activeTarget = null;
    this.promptBackground?.destroy();
    this.promptText?.destroy();
    this.scene = null;
  }
}
