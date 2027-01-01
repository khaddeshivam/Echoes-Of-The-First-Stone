import { UI } from './UITokens.js';
import { saveManager } from '../systems/SaveManager.js';

/** Compact, camera-fixed objective panel with measured feedback space. */
export class ObjectiveTracker {
  constructor(scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(UI.depth.objective).setVisible(false);
    this.panel = scene.add.rectangle(230, 142, 412, 120, UI.color.panel, 0.96).setStrokeStyle(1, UI.color.border, 0.95);
    this.accent = scene.add.rectangle(32, 142, 4, 90, UI.color.gold, 1);
    this.labelText = scene.add.text(52, 96, 'CURRENT OBJECTIVE', {
      fontFamily: 'monospace', fontSize: '10px', color: UI.hex.gold, fontStyle: 'bold', letterSpacing: 1.1,
    });
    this.missionText = scene.add.text(52, 117, '', {
      fontFamily: 'monospace', fontSize: '11px', color: UI.hex.teal, fontStyle: 'bold', letterSpacing: 0.4,
      maxLines: 1,
    });
    this.objectiveText = scene.add.text(52, 138, '', {
      fontFamily: 'sans-serif', fontSize: '16px', color: UI.hex.text,
      wordWrap: { width: 345 }, maxLines: 2, lineSpacing: 3,
    });
    this.feedbackText = scene.add.text(52, 197, '', {
      fontFamily: 'monospace', fontSize: '11px', color: UI.hex.success, fontStyle: 'bold',
      maxLines: 1,
    }).setVisible(false);
    this.container.add([this.panel, this.accent, this.labelText, this.missionText, this.objectiveText, this.feedbackText]);
    scene.events?.once('shutdown', this.destroy, this);
  }

  showMission(name, objective) {
    if (this.destroyed) return;
    this.missionText.setText(String(name || 'CURRENT JOURNEY').toUpperCase());
    this.objectiveText.setText(String(objective || 'Continue exploring.'));
    this.feedbackText.setVisible(false);
    this.panel.setStrokeStyle(1, UI.color.border, 0.95);
    this.container.setVisible(true);
    if (this.scene?.tweens && !saveManager.getSettings().reducedMotion) {
      this.scene.tweens.killTweensOf(this.container);
      this.container.setAlpha(0.82);
      this.scene.tweens.add({ targets: this.container, alpha: 1, duration: UI.motion.reveal, ease: 'Cubic.Out' });
    }
  }

  showCompletion(message = 'OBJECTIVE COMPLETE') {
    if (this.destroyed) return;
    this.feedbackText.setText(`✓ ${String(message).toUpperCase()}`).setVisible(true);
    this.panel.setStrokeStyle(2, UI.color.success, 1);
    this.container.setVisible(true);
  }

  hide() { this.container?.setVisible(false); }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.scene?.tweens?.killTweensOf(this.container);
    this.container?.destroy(true);
    this.container = null;
    this.scene = null;
  }
}
