const PANEL_Y = 565;

export class DialogueUI {
  constructor(scene) {
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(100).setVisible(false);

    const shadow = scene.add.rectangle(640, PANEL_Y, 1190, 220, 0x070b0f, 0.94)
      .setStrokeStyle(3, 0x947b4e);
    const namePlate = scene.add.rectangle(118, 466, 210, 42, 0x947b4e);
    this.nameText = scene.add.text(118, 466, '', {
      fontFamily: 'monospace', fontSize: '20px', fontStyle: 'bold', color: '#151b20',
    }).setOrigin(0.5);
    this.dialogueText = scene.add.text(75, 510, '', {
      fontFamily: 'monospace', fontSize: '21px', color: '#f5ead3', wordWrap: { width: 1120 },
      lineSpacing: 8,
    });
    this.advanceText = scene.add.text(1205, 650, 'E  NEXT', {
      fontFamily: 'monospace', fontSize: '13px', color: '#d5bb80',
    }).setOrigin(1, 1);

    this.container.add([shadow, namePlate, this.nameText, this.dialogueText, this.advanceText]);
  }

  show(line, isLastLine) {
    this.nameText.setText(line.speaker);
    this.dialogueText.setText(line.text);
    this.advanceText.setText(isLastLine ? 'E  CLOSE' : 'E  NEXT');
    this.container.setVisible(true);
  }

  hide() {
    this.container.setVisible(false);
  }

  destroy() {
    this.container.destroy(true);
  }
}
