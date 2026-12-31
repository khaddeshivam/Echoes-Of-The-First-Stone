/** Camera-fixed two-option choice overlay; input stays in the owning scene. */
export class ChoiceSystem {
  constructor(scene, onActiveChange = () => {}) {
    this.onActiveChange = onActiveChange;
    this.active = false;
    this.resolved = false;
    this.onSelect = null;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(120).setVisible(false);
    const panel = scene.add.rectangle(640, 362, 900, 290, 0x070b0f, 0.96).setStrokeStyle(3, 0x947b4e);
    this.title = scene.add.text(640, 270, '', { fontFamily: 'monospace', fontSize: '21px', color: '#f1d7a1', fontStyle: 'bold' }).setOrigin(0.5);
    this.optionOne = scene.add.text(240, 350, '', { fontFamily: 'monospace', fontSize: '18px', color: '#f5ead3', wordWrap: { width: 790 }, lineSpacing: 7 });
    this.optionTwo = scene.add.text(240, 440, '', { fontFamily: 'monospace', fontSize: '18px', color: '#f5ead3', wordWrap: { width: 790 }, lineSpacing: 7 });
    this.hint = scene.add.text(640, 585, 'PRESS 1 OR 2 TO CHOOSE', { fontFamily: 'monospace', fontSize: '13px', color: '#d5bb80' }).setOrigin(0.5);
    this.container.add([panel, this.title, this.optionOne, this.optionTwo, this.hint]);
  }

  show({ title, options, onSelect } = {}) {
    const validOptions = Array.isArray(options) && options.length === 2
      && options.every((option) => typeof option?.label === 'string' && option.label.trim().length > 0);
    if (this.active || typeof title !== 'string' || !title.trim() || !validOptions || typeof onSelect !== 'function') return false;
    this.active = true;
    this.resolved = false;
    this.onSelect = onSelect;
    this.title.setText(title);
    this.optionOne.setText(`1  ${options[0].label}`);
    this.optionTwo.setText(`2  ${options[1].label}`);
    this.container.setVisible(true);
    this.onActiveChange(true);
    return true;
  }

  choose(index) {
    if (!this.active || this.resolved || ![0, 1].includes(index)) return false;
    this.resolved = true;
    const callback = this.onSelect;
    this.hide();
    callback?.(index);
    return true;
  }

  hide() {
    if (!this.active) return false;
    this.active = false;
    this.onSelect = null;
    this.container.setVisible(false);
    this.onActiveChange(false);
    return true;
  }

  destroy() {
    this.hide();
    this.container.destroy(true);
  }
}
