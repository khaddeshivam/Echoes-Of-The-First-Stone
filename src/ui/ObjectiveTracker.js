export class ObjectiveTracker {
  constructor(scene) {
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(70).setVisible(false);
    const panel = scene.add.rectangle(235, 108, 430, 82, 0x0b171b, 0.94).setStrokeStyle(2, 0x6d9388);
    const accent = scene.add.rectangle(31, 108, 4, 64, 0xd5aa64, 0.9);
    this.missionText = scene.add.text(32, 78, '', { fontFamily: 'monospace', fontSize: '12px', color: '#d5bb80', fontStyle: 'bold' });
    this.objectiveText = scene.add.text(32, 101, '', { fontFamily: 'monospace', fontSize: '14px', color: '#f5ead3', wordWrap: { width: 380 } });
    this.feedbackText = scene.add.text(32, 149, '', { fontFamily: 'monospace', fontSize: '12px', color: '#9fcf9b' }).setVisible(false);
    this.container.add([panel, accent, this.missionText, this.objectiveText, this.feedbackText]);
  }

  showMission(name, objective) {
    this.missionText.setText(name.toUpperCase());
    this.objectiveText.setText(objective);
    this.container.setVisible(true);
    this.feedbackText.setVisible(false);
  }

  showCompletion(message = 'OBJECTIVE COMPLETE') {
    this.feedbackText.setText(message).setVisible(true);
  }

  hide() {
    this.container.setVisible(false);
  }

  destroy() { this.container.destroy(true); }
}
