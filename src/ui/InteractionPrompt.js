import { GAME_CONFIG } from '../config/GameSettings.js';
import { UI } from './UITokens.js';
import { saveManager } from '../systems/SaveManager.js';

/** Camera-fixed contextual prompt shared by every gameplay scene. */
export class InteractionPrompt {
  constructor(scene, { x = GAME_CONFIG.width / 2, y = GAME_CONFIG.height - 88, depth = UI.depth.interaction } = {}) {
    this.scene = scene;
    this.currentLabel = '';
    this.visible = false;
    this.destroyed = false;
    this.tween = null;
    this.baseY = y;
    this.reducedMotion = Boolean(saveManager.getSettings().reducedMotion);

    this.container = scene.add.container(x, y).setScrollFactor(0).setDepth(depth).setAlpha(0).setVisible(false);
    const background = scene.add.rectangle(0, 0, 410, 48, UI.color.panel, 0.98).setStrokeStyle(1, UI.color.gold, 0.95);
    const keyBackground = scene.add.rectangle(-174, 0, 38, 30, UI.color.gold, 1);
    const keyText = scene.add.text(-174, 0, 'E', {
      fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#101820',
    }).setOrigin(0.5);
    this.actionText = scene.add.text(-145, 0, '', {
      fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: UI.hex.text,
      maxLines: 1,
    }).setOrigin(0, 0.5);
    this.container.add([background, keyBackground, keyText, this.actionText]);
    scene.events?.once('shutdown', this.destroy, this);
  }

  show(label) {
    if (this.destroyed || !this.container?.active) return;
    const nextLabel = String(label || 'INTERACT').trim();
    if (this.visible && nextLabel === this.currentLabel) return;
    this.currentLabel = nextLabel;
    this.actionText.setText(nextLabel.toUpperCase());
    this.tween?.stop();
    this.visible = true;
    this.container.setVisible(true);
    if (this.reducedMotion || !this.scene?.tweens) {
      this.container.setY(this.baseY).setAlpha(1);
      return;
    }
    this.container.setY(this.baseY + 7).setAlpha(0);
    this.tween = this.scene.tweens.add({ targets: this.container, alpha: 1, y: this.baseY, duration: UI.motion.reveal, ease: 'Cubic.Out' });
  }

  hide(immediate = false) {
    if (this.destroyed || !this.container?.active || !this.visible) return;
    this.visible = false;
    this.currentLabel = '';
    this.tween?.stop();
    if (immediate || this.reducedMotion || !this.scene?.tweens) {
      this.container.setVisible(false).setAlpha(0).setY(this.baseY);
      return;
    }
    this.tween = this.scene.tweens.add({
      targets: this.container, alpha: 0, y: this.baseY + 5, duration: UI.motion.dismiss, ease: 'Cubic.In',
      onComplete: () => { if (!this.destroyed && this.container?.active) this.container.setVisible(false).setY(this.baseY); },
    });
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.tween?.stop();
    this.scene?.tweens?.killTweensOf(this.container);
    this.container?.destroy(true);
    this.scene = null;
    this.container = null;
    this.actionText = null;
  }
}
