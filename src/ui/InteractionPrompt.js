import { GAME_CONFIG } from '../config/GameSettings.js';

/** Camera-fixed contextual prompt shared by every gameplay scene. */
export class InteractionPrompt {
  constructor(scene, { x = GAME_CONFIG.width / 2, y = GAME_CONFIG.height - 88, depth = 92 } = {}) {
    this.scene = scene;
    this.currentLabel = '';
    this.visible = false;
    this.destroyed = false;
    this.tween = null;
    this.baseY = y;

    this.container = scene.add.container(x, y).setScrollFactor(0).setDepth(depth).setAlpha(0).setVisible(false);
    const background = scene.add.rectangle(0, 0, 410, 48, 0x0b151b, 0.96)
      .setStrokeStyle(1, 0xc7a86d, 0.9);
    const keyBackground = scene.add.rectangle(-174, 0, 38, 30, 0xc7a86d, 1);
    const keyText = scene.add.text(-174, 0, 'E', {
      fontFamily: 'monospace', fontSize: '16px', fontStyle: 'bold', color: '#101820',
    }).setOrigin(0.5);
    this.actionText = scene.add.text(-145, 0, '', {
      fontFamily: 'monospace', fontSize: '13px', fontStyle: 'bold', color: '#f3e5c9',
      maxLines: 1,
    }).setOrigin(0, 0.5);
    this.container.add([background, keyBackground, keyText, this.actionText]);
  }

  show(label) {
    if (this.destroyed || !this.container?.active) return;
    const nextLabel = String(label || 'INTERACT').trim();
    if (this.visible && nextLabel === this.currentLabel) return;
    this.currentLabel = nextLabel;
    this.actionText.setText(nextLabel.toUpperCase());
    if (this.tween) this.tween.stop();
    this.visible = true;
    this.container.setVisible(true).setY(this.baseY + 7).setAlpha(0);
    this.tween = this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      y: this.baseY,
      duration: 150,
      ease: 'Cubic.Out',
    });
  }

  hide(immediate = false) {
    if (this.destroyed || !this.container?.active || !this.visible) return;
    this.visible = false;
    this.currentLabel = '';
    if (this.tween) this.tween.stop();
    if (immediate || !this.scene?.tweens) {
      this.container.setVisible(false).setAlpha(0).setY(this.baseY);
      return;
    }
    this.tween = this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      y: this.baseY + 5,
      duration: 110,
      ease: 'Cubic.In',
      onComplete: () => {
        if (!this.destroyed && this.container?.active) {
          this.container.setVisible(false).setY(this.baseY);
        }
      },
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
