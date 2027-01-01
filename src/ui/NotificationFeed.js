import { UI } from './UITokens.js';
import { saveManager } from '../systems/SaveManager.js';

/** Single-lane notification queue so feedback never stacks into an unreadable pile. */
export class NotificationFeed {
  constructor(scene, { x = UI.width - 24 - (360 / 2), y = 108, width = 360 } = {}) {
    this.scene = scene;
    this.queue = [];
    this.active = false;
    this.hiding = false;
    this.destroyed = false;
    this.baseY = y;
    this.width = width;
    this.reducedMotion = Boolean(saveManager.getSettings().reducedMotion);
    this.timer = null;
    this.tween = null;
    this.container = scene.add.container(x, y).setScrollFactor(0).setDepth(UI.depth.notification).setAlpha(0).setVisible(false);
    this.panel = scene.add.rectangle(0, 0, width, 62, UI.color.panel, 0.98).setStrokeStyle(1, UI.color.border, 1);
    this.marker = scene.add.circle(-width / 2 + 24, 0, 11, UI.color.teal);
    this.markerText = scene.add.text(-width / 2 + 24, 0, 'i', { fontFamily: 'Georgia, serif', fontSize: '15px', fontStyle: 'bold', color: UI.hex.ink }).setOrigin(0.5);
    this.text = scene.add.text(-width / 2 + 48, 0, '', {
      fontFamily: 'sans-serif', fontSize: '14px', color: UI.hex.text,
      wordWrap: { width: width - 76 }, maxLines: 2, lineSpacing: 3,
    }).setOrigin(0, 0.5);
    this.container.add([this.panel, this.marker, this.markerText, this.text]);
    scene.events?.once('shutdown', this.destroy, this);
  }

  show(message, { type = 'info', duration = 2800 } = {}) {
    if (this.destroyed || !message) return false;
    const item = { message: String(message), type, duration: Math.max(1200, duration) };
    if (this.active || this.hiding) {
      if (this.queue.length >= 3) this.queue.shift();
      this.queue.push(item);
      return true;
    }
    this.display(item);
    return true;
  }

  display(item) {
    if (this.destroyed || !this.container?.active) return;
    this.active = true;
    this.hiding = false;
    this.tween?.stop();
    const theme = item.type === 'success'
      ? { color: UI.color.success, glyph: '✓' }
      : item.type === 'warning'
        ? { color: UI.color.warning, glyph: '!' }
        : item.type === 'error'
          ? { color: UI.color.error, glyph: '×' }
          : { color: UI.color.teal, glyph: 'i' };
    this.panel.setStrokeStyle(1, theme.color, 1);
    this.marker.setFillStyle(theme.color, 1);
    this.markerText.setText(theme.glyph);
    this.text.setText(item.message);
    this.container.setVisible(true).setAlpha(0).setY(this.baseY - 8);
    const reduced = this.reducedMotion;
    if (reduced) this.container.setAlpha(1).setY(this.baseY);
    else {
      this.tween = this.scene.tweens.add({ targets: this.container, alpha: 1, y: this.baseY, duration: UI.motion.toast, ease: 'Cubic.Out' });
    }
    this.timer = this.scene.time.delayedCall(item.duration, () => this.hideCurrent());
  }

  hideCurrent() {
    if (this.destroyed || (!this.active && !this.hiding)) return;
    this.active = false;
    this.timer?.remove(false);
    this.timer = null;
    const reduced = this.reducedMotion;
    const finish = () => {
      if (this.destroyed) return;
      this.hiding = false;
      this.container.setVisible(false).setAlpha(0).setY(this.baseY);
      const next = this.queue.shift();
      if (next) this.display(next);
    };
    if (reduced || !this.scene?.tweens) {
      finish();
      return;
    }
    this.hiding = true;
    this.tween?.stop();
    this.tween = this.scene.tweens.add({
      targets: this.container, alpha: 0, y: this.baseY - 6,
      duration: UI.motion.dismiss, ease: 'Cubic.In', onComplete: finish,
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.timer?.remove(false);
    this.tween?.stop();
    this.scene?.tweens?.killTweensOf(this.container);
    this.container?.destroy(true);
    this.queue = [];
    this.scene = null;
    this.container = null;
  }
}
