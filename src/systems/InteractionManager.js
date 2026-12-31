import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';
import { InteractionPrompt } from '../ui/InteractionPrompt.js';

const DEFAULT_RANGE = GAME_CONFIG.interaction.defaultRange;
const DISABLED = false;

/**
 * One interaction registry for modern config objects and older interactable
 * instances. Existing registerInteractable/updateInteraction/interact calls
 * remain supported while new scenes can use register/update.
 */
export class InteractionManager {
  constructor(sceneOrPrompt, optionsOrLockedCheck = {}, legacyOptions = {}) {
    this.scene = null;
    this.targets = new Map();
    this.sourceIds = new WeakMap();
    this.nextLegacyId = 1;
    this.activeTarget = null;
    this.destroyed = false;
    this.handlingInteraction = false;
    this.feedbackHandler = null;
    this.lastTargetId = null;

    const isScene = Boolean(sceneOrPrompt?.input?.keyboard && sceneOrPrompt?.add);
    if (isScene) {
      this.mode = 'scene';
      this.scene = sceneOrPrompt;
      const options = optionsOrLockedCheck && typeof optionsOrLockedCheck === 'object'
        ? optionsOrLockedCheck
        : {};
      this.isLocked = options.isLocked ?? (() => false);
      this.feedbackHandler = options.onFeedback ?? null;
      // Reuse a scene-owned key when the scene already handles E for dialogue,
      // memory panels, or choices. This prevents duplicate key registration.
      this.interactKey = options.externalInput === true
        ? null
        : this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.prompt = new InteractionPrompt(this.scene, options.promptOptions);
      this.promptText = null;
    } else {
      // Compatibility mode for scenes that used to own the prompt Text object.
      this.mode = 'legacy';
      this.promptText = sceneOrPrompt;
      this.scene = sceneOrPrompt?.scene ?? null;
      this.isLocked = typeof optionsOrLockedCheck === 'function' ? optionsOrLockedCheck : (() => false);
      this.feedbackHandler = legacyOptions.onFeedback ?? null;
      this.interactKey = null;
      this.prompt = null;
      this.promptText?.setVisible(false);
    }

    this.scene?.events?.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  setFeedbackHandler(handler) {
    this.feedbackHandler = typeof handler === 'function' ? handler : null;
  }

  register({
    id,
    object,
    name,
    type = 'object',
    label,
    prompt,
    range = DEFAULT_RANGE,
    horizontalRange,
    verticalRange,
    priority = 0,
    onInteract,
    interact,
    enabled = true,
    isAvailable,
    canInteract,
    condition,
    successText,
    unavailableText,
    getPrompt,
    getInteractionPosition,
    completed = false,
    repeatable = false,
  }) {
    if (!id || !object || (typeof onInteract !== 'function' && typeof interact !== 'function')) {
      throw new Error('InteractionManager.register requires id, object and an interaction callback.');
    }
    const source = {
      id, object, name, type, label, prompt, range, horizontalRange, verticalRange,
      priority, onInteract: onInteract ?? interact, enabled, isAvailable, canInteract,
      condition, successText, unavailableText, completed, repeatable,
      getPrompt,
      getInteractionPosition,
    };
    return this.addTarget(source, { id, object, callbackStyle: 'context' });
  }

  /** Registers legacy NPCs and plain objects with an interact(player) method. */
  registerInteractable(source) {
    if (!source || (typeof source.interact !== 'function' && typeof source.onInteract !== 'function')) {
      throw new Error('registerInteractable requires an object with interact() or onInteract().');
    }
    const id = source.id ?? `legacy-interactable-${this.nextLegacyId++}`;
    this.sourceIds.set(source, id);
    return this.addTarget(source, {
      id,
      object: source.object ?? source.sprite ?? source,
      callbackStyle: source.onInteract ? 'context' : 'legacy',
    });
  }

  addTarget(source, { id, object, callbackStyle }) {
    if (this.targets.has(id)) this.unregister(id);
    const record = { id, source, object, callbackStyle, registeredAt: this.scene?.time?.now ?? 0, destroyListener: null };
    if (object && typeof object.once === 'function') {
      record.destroyListener = () => this.unregister(id);
      object.once(Phaser.GameObjects.Events.DESTROY, record.destroyListener);
    }
    this.targets.set(id, record);
    return () => this.unregister(id);
  }

  unregister(idOrSource) {
    const id = typeof idOrSource === 'string' ? idOrSource : this.sourceIds.get(idOrSource);
    if (!id) return false;
    const record = this.targets.get(id);
    if (!record) return false;
    if (this.activeTarget?.id === id) this.clearActiveTarget(true);
    if (record.destroyListener && record.object?.off) {
      record.object.off(Phaser.GameObjects.Events.DESTROY, record.destroyListener);
    }
    return this.targets.delete(id);
  }

  unregisterInteractable(source) {
    return this.unregister(source);
  }

  setEnabled(idOrSource, enabled) {
    const id = typeof idOrSource === 'string' ? idOrSource : this.sourceIds.get(idOrSource);
    const record = this.targets.get(id);
    if (!record) return false;
    record.source.enabled = Boolean(enabled);
    if (!record.source.enabled && this.activeTarget?.id === id) this.clearActiveTarget();
    return true;
  }

  setCompleted(idOrSource, completed = true) {
    const id = typeof idOrSource === 'string' ? idOrSource : this.sourceIds.get(idOrSource);
    const record = this.targets.get(id);
    if (!record) return false;
    record.source.completed = Boolean(completed);
    if (record.source.completed && this.activeTarget?.id === id) this.clearActiveTarget();
    return true;
  }

  getPosition(record) {
    const source = record.source;
    try {
      const supplied = source.getInteractionPosition?.({ scene: this.scene, target: source });
      if (supplied && Number.isFinite(supplied.x) && Number.isFinite(supplied.y)) return supplied;
    } catch (error) {
      console.warn(`[InteractionManager] Position resolver failed for \"${record.id}\".`, error);
      return null;
    }
    const object = record.object;
    const x = Number.isFinite(source.x) ? source.x : object?.x;
    const y = Number.isFinite(source.y) ? source.y : object?.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  }

  isObjectActive(record) {
    const source = record.source;
    const object = record.object;
    if (source.destroyed || source.active === DISABLED) return false;
    if (source.sprite === null && 'sprite' in source) return false;
    if (object && object.active === false) return false;
    if (object?.body && object.body.enable === false) return false;
    return true;
  }

  isAvailable(record, player) {
    const source = record.source;
    const context = { scene: this.scene, player, target: source, record };
    const evaluate = (value) => (typeof value === 'function' ? value(context) : value);
    try {
      if (!this.isObjectActive(record)) return false;
      if (evaluate(source.enabled) === false) return false;
      if (source.completed && source.repeatable !== true) return false;
      if (source.isAvailable && evaluate(source.isAvailable) === false) return false;
      if (source.canInteract && evaluate(source.canInteract) === false) return false;
      if (source.condition && evaluate(source.condition) === false) return false;
      return true;
    } catch (error) {
      console.warn(`[InteractionManager] Availability check failed for "${record.id}".`, error);
      return false;
    }
  }

  measureDistance(player, record) {
    const position = this.getPosition(record);
    if (!position) return null;
    const source = record.source;
    const horizontalRange = Math.max(1, source.horizontalRange ?? source.range ?? source.interactionRadius ?? DEFAULT_RANGE);
    const verticalRange = Math.max(1, source.verticalRange ?? Math.max(54, horizontalRange * 0.72));
    const dx = Math.abs(player.x - position.x);
    // Arcade sprites in this project use bottom-center origins. Compare with
    // target Y in world space rather than requiring exact vertical alignment.
    const playerY = player.body?.center?.y ?? player.y;
    const dy = Math.abs(playerY - position.y);
    const normalized = Math.sqrt((dx / horizontalRange) ** 2 + (dy / verticalRange) ** 2);
    return { dx, dy, normalized, inRange: normalized <= 1 };
  }

  findNearest(player) {
    if (!player?.active) return null;
    const candidates = [];
    for (const record of this.targets.values()) {
      if (!this.isAvailable(record, player)) continue;
      const distance = this.measureDistance(player, record);
      if (!distance?.inRange) continue;
      candidates.push({ record, distance, priority: Number(record.source.priority) || 0 });
    }
    candidates.sort((a, b) => {
      const difference = a.distance.normalized - b.distance.normalized;
      if (Math.abs(difference) > 0.06) return difference;
      return b.priority - a.priority || difference;
    });
    return candidates[0]?.record ?? null;
  }

  getPromptLabel(record) {
    const source = record.source;
    let candidate;
    try {
      candidate = typeof source.getPrompt === 'function'
        ? source.getPrompt({ scene: this.scene, target: source })
        : (source.promptText ?? source.prompt ?? source.label ?? `INTERACT WITH ${source.name ?? 'OBJECT'}`);
    } catch (error) {
      console.warn(`[InteractionManager] Prompt resolver failed for "${record.id}".`, error);
      candidate = source.label ?? source.name ?? 'INTERACT';
    }
    return String(candidate || 'INTERACT').replace(/^\s*(PRESS\s+)?E\s+TO\s+/i, '').trim();
  }

  setActiveTarget(record, immediate = false) {
    const sameTarget = record?.id === this.activeTarget?.id;
    this.activeTarget = record;
    if (record) {
      // Re-resolve the prompt each frame so quest-state changes (for example,
      // the traveller's return-compass prompt) update without changing target.
      const label = this.getPromptLabel(record);
      this.prompt?.show(label);
      if (this.promptText?.active) {
        const text = `PRESS E TO ${label}`;
        if (this.promptText.text !== text) this.promptText.setText(text);
        this.promptText.setVisible(true);
      }
      if (!sameTarget) this.emitFeedback('target-changed', record, null);
    } else {
      this.prompt?.hide(immediate);
      this.promptText?.setVisible(false);
    }
  }

  clearActiveTarget(immediate = false) {
    this.setActiveTarget(null, immediate);
  }

  emitFeedback(type, record, message = null, extra = {}) {
    const payload = {
      type,
      targetId: record?.id ?? null,
      targetName: record?.source?.name ?? record?.source?.label ?? null,
      interactionType: record?.source?.type ?? 'object',
      message,
      ...extra,
    };
    try {
      this.feedbackHandler?.(payload);
    } catch (error) {
      console.error('[InteractionManager] Feedback handler failed.', error);
    }
    try {
      this.scene?.events?.emit('game:interaction-feedback', payload);
    } catch (error) {
      console.error('[InteractionManager] Feedback event listener failed.', error);
    }
    return payload;
  }

  update(player, onInteractionStart = null, interactionPressed = null) {
    if (this.destroyed || this.mode !== 'scene') return null;
    if (this.isLocked?.() || !player?.active) {
      this.clearActiveTarget();
      return null;
    }
    const nearest = this.findNearest(player);
    this.setActiveTarget(nearest);
    const pressed = typeof interactionPressed === 'boolean'
      ? interactionPressed
      : Boolean(this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey));
    if (nearest && pressed) {
      const success = this.interact(player);
      if (success) onInteractionStart?.(nearest);
    }
    return nearest;
  }

  // Legacy method names are retained for scenes and NPCs not yet migrated.
  findNearestInteractable(player) {
    const record = this.findNearest(player);
    return record?.source ?? null;
  }

  updateInteraction(player) {
    if (this.destroyed || this.isLocked?.() || !player?.active) {
      this.clearActiveTarget();
      return null;
    }
    const nearest = this.findNearest(player);
    this.setActiveTarget(nearest);
    return nearest?.source ?? null;
  }

  interact(player) {
    if (this.destroyed || this.handlingInteraction || this.isLocked?.() || !player?.active || !this.activeTarget) return false;
    const record = this.activeTarget;
    if (!this.isAvailable(record, player)) {
      const message = record.source.unavailableText ?? 'That interaction is not available right now.';
      this.emitFeedback('unavailable', record, message);
      this.clearActiveTarget();
      return false;
    }
    const distance = this.measureDistance(player, record);
    if (!distance?.inRange) {
      this.clearActiveTarget();
      return false;
    }

    const source = record.source;
    const callback = source.onInteract ?? source.interact;
    if (typeof callback !== 'function') return false;
    this.handlingInteraction = true;
    let result;
    try {
      const context = { scene: this.scene, player, target: source, record, distance };
      this.emitFeedback('started', record, null);
      result = record.callbackStyle === 'legacy' ? callback.call(source, player, context) : callback.call(source, context);
    } catch (error) {
      console.error(`[InteractionManager] Interaction failed for "${record.id}".`, error);
      this.emitFeedback('error', record, 'The interaction could not be completed.', { error });
      this.handlingInteraction = false;
      return false;
    }
    this.handlingInteraction = false;

    if (result === false) {
      const message = source.unavailableText ?? null;
      this.emitFeedback('unavailable', record, message);
      return false;
    }

    this.emitFeedback('completed', record, source.successText ?? null);
    this.clearActiveTarget();
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const record of this.targets.values()) {
      if (record.destroyListener && record.object?.off) {
        record.object.off(Phaser.GameObjects.Events.DESTROY, record.destroyListener);
      }
    }
    this.targets.clear();
    this.activeTarget = null;
    if (this.interactKey && this.scene?.input?.keyboard) {
      this.scene.input.keyboard.removeKey(this.interactKey, true);
    }
    this.prompt?.destroy();
    this.promptText?.setVisible(false);
    this.prompt = null;
    this.promptText = null;
    this.scene = null;
    this.feedbackHandler = null;
  }
}
