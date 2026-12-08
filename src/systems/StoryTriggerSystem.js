/** Runs named story triggers once, including reusable rectangular area triggers. */
export class StoryTriggerSystem {
  constructor() {
    this.fired = new Set();
    this.areaTriggers = [];
  }

  triggerOnce(id, callback) {
    if (this.fired.has(id)) return false;
    this.fired.add(id);
    callback?.();
    return true;
  }

  registerAreaTrigger(trigger) {
    if (this.areaTriggers.some((item) => item.id === trigger.id)) return false;
    this.areaTriggers.push(trigger);
    return true;
  }

  update(player) {
    this.areaTriggers.forEach((trigger) => {
      if (this.fired.has(trigger.id) || trigger.enabled === false || !trigger.condition?.()) return;
      const inside = player.x >= trigger.x && player.x <= trigger.x + trigger.width
        && player.y >= trigger.y && player.y <= trigger.y + trigger.height;
      if (inside) this.triggerOnce(trigger.id, trigger.onEnter);
    });
  }
}
