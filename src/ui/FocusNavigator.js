import Phaser from 'phaser';

/** Small scene-scoped keyboard focus helper shared by menus and modal UI. */
export class FocusNavigator {
  constructor(scene, items = [], { initialIndex = 0, enabled = () => true, wrap = true } = {}) {
    this.scene = scene;
    this.items = items;
    this.index = -1;
    this.enabled = enabled;
    this.wrap = wrap;
    this.destroyed = false;

    this.onPrevious = (event) => { if (!event?.repeat) this.move(-1, event); };
    this.onNext = (event) => { if (!event?.repeat) this.move(1, event); };
    this.onActivate = (event) => { if (!event?.repeat) this.activate(event); };

    const keyboard = scene?.input?.keyboard;
    keyboard?.on('keydown-UP', this.onPrevious);
    keyboard?.on('keydown-DOWN', this.onNext);
    keyboard?.on('keydown-ENTER', this.onActivate);
    keyboard?.on('keydown-SPACE', this.onActivate);
    scene?.events?.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.focus(initialIndex);
  }

  isItemEnabled(item) {
    if (!item || item.disabled === true) return false;
    try { return item.isEnabled ? item.isEnabled() !== false : true; }
    catch { return false; }
  }

  setItems(items, preferredIndex = this.index) {
    this.items = Array.isArray(items) ? items : [];
    this.focus(preferredIndex);
  }

  focus(index) {
    if (this.destroyed || !this.items.length) { this.index = -1; return -1; }
    const start = Math.max(0, Math.min(this.items.length - 1, Number(index) || 0));
    let next = -1;
    for (let offset = 0; offset < this.items.length; offset += 1) {
      const candidate = (start + offset) % this.items.length;
      if (this.isItemEnabled(this.items[candidate])) { next = candidate; break; }
    }
    if (next < 0) {
      this.items.forEach((item) => item?.setFocused?.(false));
      this.index = -1;
      return -1;
    }
    this.items.forEach((item, itemIndex) => item?.setFocused?.(itemIndex === next));
    this.index = next;
    return next;
  }

  move(direction, event) {
    if (this.destroyed || !this.enabled()) return false;
    if (event?.preventDefault) event.preventDefault();
    if (!this.items.length) return false;
    let next = this.index;
    for (let step = 0; step < this.items.length; step += 1) {
      next += direction;
      if (this.wrap) next = (next + this.items.length) % this.items.length;
      else next = Math.max(0, Math.min(this.items.length - 1, next));
      if (this.isItemEnabled(this.items[next])) return this.focus(next) >= 0;
      if (!this.wrap && (next === 0 || next === this.items.length - 1)) break;
    }
    return false;
  }

  activate(event) {
    if (this.destroyed || !this.enabled() || this.index < 0) return false;
    if (event?.preventDefault) event.preventDefault();
    const item = this.items[this.index];
    if (!this.isItemEnabled(item)) return false;
    const action = item.activate ?? item.press;
    if (typeof action !== 'function') return false;
    action.call(item);
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    const keyboard = this.scene?.input?.keyboard;
    keyboard?.off('keydown-UP', this.onPrevious);
    keyboard?.off('keydown-DOWN', this.onNext);
    keyboard?.off('keydown-ENTER', this.onActivate);
    keyboard?.off('keydown-SPACE', this.onActivate);
    this.scene?.events?.off(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
    this.items.forEach((item) => item?.setFocused?.(false));
    this.items = [];
    this.scene = null;
  }
}
