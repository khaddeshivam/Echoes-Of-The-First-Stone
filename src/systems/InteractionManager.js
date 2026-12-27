import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';

/**
 * Proximity interaction manager with both APIs used by this project:
 * - Legacy: new InteractionManager(promptText, blockedFn), registerInteractable()
 * - Current: new InteractionManager(scene), register(), update()
 * Keeping both adapters avoids breaking the existing story scenes.
 */
export class InteractionManager {
  constructor(sceneOrPrompt, optionsOrBlocked = {}) {
    this.activeTarget = null;
    this.mode = typeof sceneOrPrompt?.setText === 'function' && typeof sceneOrPrompt?.setVisible === 'function'
      ? 'legacy'
      : 'scene';

    if (this.mode === 'legacy') {
      this.scene = null;
      this.promptText = sceneOrPrompt;
      this.isInteractionBlocked = typeof optionsOrBlocked === 'function' ? optionsOrBlocked : () => false;
      this.interactables = new Set();
      this.targets = null;
      return;
    }

    const scene = sceneOrPrompt;
    if (!scene?.input?.keyboard || !scene?.add) {
      throw new Error('InteractionManager requires a Phaser scene or a prompt Text object.');
    }

    this.scene = scene;
    this.range = optionsOrBlocked.range ?? GAME_CONFIG.interaction.defaultRange;
    this.targets = new Map();
    this.interactKey = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.promptBackground = scene.add.rectangle(
      GAME_CONFIG.width / 2,
      GAME_CONFIG.interaction.promptY,
      330,
      42,
      0x101820,
      0.94,
    ).setStrokeStyle(1, 0xc7a86d, 0.85).setScrollFactor(0).setDepth(90).setVisible(false);
    this.promptText = scene.add.text(
      GAME_CONFIG.width / 2,
      GAME_CONFIG.interaction.promptY,
      '',
      { fontFamily: 'monospace', fontSize: '13px', color: '#f3dfb8', fontStyle: 'bold' },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(91).setVisible(false);
  }

  // Current API -------------------------------------------------------------
  register({ id, object, label, range = this.range, onInteract, enabled = true }) {
    if (this.mode !== 'scene') throw new Error('register() is only available with the scene-based API.');
    if (!id || !object || typeof onInteract !== 'function') {
      throw new Error('InteractionManager.register requires id, object and onInteract.');
    }
    if (this.targets.has(id)) this.unregister(id);
    const target = { id, object, label: label ?? 'Interact', range, onInteract, enabled: Boolean(enabled) };
    this.targets.set(id, target);
    return () => this.unregister(id);
  }

  unregister(id) {
    if (this.mode !== 'scene') return false;
    if (this.activeTarget?.id === id) this.setActiveTarget(null);
    return this.targets.delete(id);
  }

  setEnabled(id, enabled) {
    if (this.mode !== 'scene') return false;
    const target = this.targets.get(id);
    if (!target) return false;
    target.enabled = Boolean(enabled);
    return true;
  }

  findNearest(player) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const target of this.targets.values()) {
      if (!target.enabled || target.object.active === false) continue;
      const distance = Phaser.Math.Distance.Between(player.x, player.y, target.object.x, target.object.y);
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
    this.promptBackground?.setVisible(visible);
    this.promptText?.setVisible(visible);
    if (target) this.promptText?.setText(`E   ${target.label}`);
  }

  update(player, onInteractionStart = null) {
    if (this.mode !== 'scene') return;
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

  // Legacy story-scene API --------------------------------------------------
  registerInteractable(target) {
    if (this.mode !== 'legacy' || !this.isRegisteredTargetValid(target) || this.interactables.has(target)) return false;
    this.interactables.add(target);
    return true;
  }

  unregisterInteractable(target) {
    if (this.mode !== 'legacy' || !this.interactables.delete(target)) return false;
    if (this.activeTarget === target) this.clearInteraction();
    return true;
  }

  findNearestInteractable(player) {
    let nearest = null;
    let nearestDistance = Infinity;
    for (const target of this.interactables) {
      if (!this.isRegisteredTargetValid(target)) {
        this.unregisterInteractable(target);
        continue;
      }
      if (target.enabled === false) continue;
      const distance = Phaser.Math.Distance.Between(player.x, player.y, target.x, target.y);
      if (distance <= target.interactionRadius && distance < nearestDistance) {
        nearest = target;
        nearestDistance = distance;
      }
    }
    return nearest;
  }

  updateInteraction(player) {
    if (this.mode !== 'legacy') return;
    if (this.isInteractionBlocked()) return this.clearInteraction();
    this.activeTarget = this.findNearestInteractable(player);
    if (!this.activeTarget) return this.clearInteraction();
    this.promptText.setText(this.activeTarget.prompt);
    this.promptText.setVisible(true);
  }

  interact(player) {
    if (this.mode !== 'legacy' || this.isInteractionBlocked() || !this.isInteractableNow(this.activeTarget)) return false;
    const interacted = this.activeTarget.interact(player) !== false;
    if (interacted) this.clearInteraction();
    return interacted;
  }

  clearInteraction() {
    this.activeTarget = null;
    this.promptBackground?.setVisible(false);
    this.promptText?.setVisible(false);
  }

  isRegisteredTargetValid(target) {
    return Boolean(target && !target.destroyed
      && Number.isFinite(target.x) && Number.isFinite(target.y)
      && Number.isFinite(target.interactionRadius)
      && typeof target.interact === 'function');
  }

  isInteractableNow(target) {
    return this.isRegisteredTargetValid(target) && target.enabled !== false;
  }

  destroy() {
    if (this.mode === 'legacy') {
      this.clearInteraction();
      this.interactables.clear();
      this.promptText = null;
      return;
    }
    this.targets.clear();
    this.activeTarget = null;
    this.promptBackground?.destroy();
    this.promptText?.destroy();
    this.scene = null;
    this.interactKey = null;
  }
}
