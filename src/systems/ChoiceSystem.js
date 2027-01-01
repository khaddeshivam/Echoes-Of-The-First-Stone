import Phaser from 'phaser';
import { UI } from '../ui/UITokens.js';

/** Camera-fixed two-option choice overlay with keyboard and pointer focus. */
export class ChoiceSystem {
  constructor(scene, onActiveChange = () => {}) {
    this.scene = scene;
    this.onActiveChange = onActiveChange;
    this.active = false;
    this.resolved = false;
    this.onSelect = null;
    this.focusIndex = 0;
    this.destroyed = false;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(UI.depth.choice).setVisible(false);
    const panel = scene.add.rectangle(640, 362, 900, 290, UI.color.panel, 0.98).setStrokeStyle(2, UI.color.border);
    this.title = scene.add.text(640, 270, '', { fontFamily: 'monospace', fontSize: '20px', color: UI.hex.goldSoft, fontStyle: 'bold' }).setOrigin(0.5);
    this.optionBoxes = [
      scene.add.rectangle(640, 360, 800, 68, UI.color.panelRaised, 0.98).setStrokeStyle(1, UI.color.border),
      scene.add.rectangle(640, 450, 800, 68, UI.color.panelRaised, 0.98).setStrokeStyle(1, UI.color.border),
    ];
    this.optionTexts = [
      scene.add.text(260, 360, '', { fontFamily: 'sans-serif', fontSize: '17px', color: UI.hex.text, wordWrap: { width: 740 }, maxLines: 2 }).setOrigin(0, 0.5),
      scene.add.text(260, 450, '', { fontFamily: 'sans-serif', fontSize: '17px', color: UI.hex.text, wordWrap: { width: 740 }, maxLines: 2 }).setOrigin(0, 0.5),
    ];
    this.hint = scene.add.text(640, 585, '↑ / ↓ SELECT     ENTER CONFIRM     1 / 2 QUICK SELECT', { fontFamily: 'monospace', fontSize: '12px', color: UI.hex.muted }).setOrigin(0.5);
    this.container.add([panel, this.title, ...this.optionBoxes, ...this.optionTexts, this.hint]);

    this.onPrevious = (event) => { if (this.active && !event?.repeat) { event?.preventDefault?.(); this.setFocus(this.focusIndex - 1); } };
    this.onNext = (event) => { if (this.active && !event?.repeat) { event?.preventDefault?.(); this.setFocus(this.focusIndex + 1); } };
    this.onActivate = (event) => { if (this.active && !event?.repeat) { event?.preventDefault?.(); this.choose(this.focusIndex); } };
    scene.input.keyboard.on('keydown-UP', this.onPrevious);
    scene.input.keyboard.on('keydown-DOWN', this.onNext);
    scene.input.keyboard.on('keydown-ENTER', this.onActivate);
    scene.input.keyboard.on('keydown-SPACE', this.onActivate);
    this.optionBoxes.forEach((box, index) => {
      box.setInteractive({ useHandCursor: true });
      box.on('pointerover', () => this.setFocus(index));
      box.on('pointerup', () => this.choose(index));
    });
    scene.events?.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  show({ title, options, onSelect } = {}) {
    const validOptions = Array.isArray(options) && options.length === 2
      && options.every((option) => typeof option?.label === 'string' && option.label.trim().length > 0);
    if (this.destroyed || this.active || typeof title !== 'string' || !title.trim() || !validOptions || typeof onSelect !== 'function') return false;
    this.active = true;
    this.resolved = false;
    this.onSelect = onSelect;
    this.title.setText(title);
    this.optionTexts[0].setText(`1   ${options[0].label}`);
    this.optionTexts[1].setText(`2   ${options[1].label}`);
    this.setFocus(0);
    this.container.setVisible(true);
    this.onActiveChange(true);
    this.scene?.events?.emit('game:choice-started', { title, options: options.map((option) => option.label) });
    return true;
  }

  setFocus(index) {
    this.focusIndex = ((index % 2) + 2) % 2;
    this.optionBoxes.forEach((box, itemIndex) => {
      const focused = itemIndex === this.focusIndex;
      box.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : UI.color.border);
      box.setFillStyle(focused ? UI.color.panelHover : UI.color.panelRaised);
      this.optionTexts[itemIndex].setColor(focused ? UI.hex.goldSoft : UI.hex.text);
    });
    return this.focusIndex;
  }

  choose(index) {
    if (!this.active || this.resolved || ![0, 1].includes(index)) return false;
    this.resolved = true;
    const callback = this.onSelect;
    this.hide();
    try { callback?.(index); }
    catch (error) { this.scene?.events?.emit('game:choice-error', { index, error }); console.error('[ChoiceSystem] Choice callback failed.', error); }
    return true;
  }

  hide() {
    if (!this.active) return false;
    this.active = false;
    this.onSelect = null;
    this.container.setVisible(false);
    this.onActiveChange(false);
    this.scene?.events?.emit('game:choice-ended', {});
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.hide();
    this.scene?.input?.keyboard?.off('keydown-UP', this.onPrevious);
    this.scene?.input?.keyboard?.off('keydown-DOWN', this.onNext);
    this.scene?.input?.keyboard?.off('keydown-ENTER', this.onActivate);
    this.scene?.input?.keyboard?.off('keydown-SPACE', this.onActivate);
    this.container?.destroy(true);
    this.scene = null;
  }
}
