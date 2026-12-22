/** Coordinates proximity prompts and one-shot interactions for world objects. */
export class InteractionManager {
  constructor(promptText, isInteractionBlocked = () => false) {
    this.promptText = promptText;
    this.isInteractionBlocked = isInteractionBlocked;
    this.interactables = new Set();
    this.activeTarget = null;
  }

  registerInteractable(target) {
    if (!target || this.interactables.has(target)) return false;
    this.interactables.add(target);
    return true;
  }

  unregisterInteractable(target) {
    if (!this.interactables.delete(target)) return false;
    if (this.activeTarget === target) this.clearInteraction();
    return true;
  }

  findNearestInteractable(player) {
    let nearest = null;
    let nearestDistance = Infinity;
    this.interactables.forEach((target) => {
      // Disabled story targets are intentionally retained. They become available
      // later as objectives advance; only destroyed/malformed targets are stale.
      if (!this.isRegisteredTargetValid(target)) {
        this.unregisterInteractable(target);
        return;
      }
      if (target.enabled === false) return;

      const distance = Math.hypot(player.x - target.x, player.y - target.y);
      if (distance <= target.interactionRadius && distance < nearestDistance) {
        nearest = target;
        nearestDistance = distance;
      }
    });
    return nearest;
  }

  updateInteraction(player) {
    if (this.isInteractionBlocked()) return this.clearInteraction();
    this.activeTarget = this.findNearestInteractable(player);
    if (!this.activeTarget) return this.clearInteraction();
    this.promptText.setText(this.activeTarget.prompt);
    this.promptText.setVisible(true);
  }

  interact(player) {
    if (this.isInteractionBlocked() || !this.isInteractableNow(this.activeTarget)) return false;
    const interacted = this.activeTarget.interact(player) !== false;
    if (interacted) this.clearInteraction();
    return interacted;
  }

  clearInteraction() {
    this.activeTarget = null;
    this.promptText.setVisible(false);
  }

  destroy() {
    this.clearInteraction();
    this.interactables.clear();
  }

  isRegisteredTargetValid(target) {
    return Boolean(target && !target.destroyed && Number.isFinite(target.x)
      && Number.isFinite(target.y) && Number.isFinite(target.interactionRadius) && typeof target.interact === 'function');
  }

  isInteractableNow(target) {
    return this.isRegisteredTargetValid(target) && target.enabled !== false;
  }
}
