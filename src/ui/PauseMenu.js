import Phaser from 'phaser';

/** Scene-owned pause overlay; the caller controls persistence and transition callbacks. */
export class PauseMenu {
  constructor(scene, { onSave, onReturnToMenu, onSettings }) {
    this.scene = scene; this.onSave = onSave; this.onReturnToMenu = onReturnToMenu; this.onSettings = onSettings; this.active = false; this.returnConfirmation = false;
    this.keys = scene.input.keyboard.addKeys({ escape: Phaser.Input.Keyboard.KeyCodes.ESC, one: Phaser.Input.Keyboard.KeyCodes.ONE, two: Phaser.Input.Keyboard.KeyCodes.TWO, three: Phaser.Input.Keyboard.KeyCodes.THREE, four: Phaser.Input.Keyboard.KeyCodes.FOUR });
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(180).setVisible(false);
    const veil = scene.add.rectangle(640, 360, 1280, 720, 0x000000, 0.62);
    const panel = scene.add.rectangle(640, 355, 520, 360, 0x0b161b, 0.98).setStrokeStyle(3, 0x8bb9a9);
    this.message = scene.add.text(640, 510, '', { fontFamily: 'monospace', fontSize: '12px', color: '#e7c988' }).setOrigin(0.5);
    const title = scene.add.text(640, 225, 'PAUSED', { fontFamily: 'Georgia, serif', fontSize: '36px', color: '#e7c988' }).setOrigin(0.5);
    const labels = ['1  RESUME', '2  SAVE GAME', '3  SETTINGS', '4  RETURN TO MAIN MENU'];
    const items = labels.map((label, index) => scene.add.text(640, 285 + index * 50, label, { fontFamily: 'monospace', fontSize: '17px', color: '#eef3df' }).setOrigin(0.5));
    this.container.add([veil, panel, title, ...items, this.message]);
  }
  toggle() { return this.active ? this.close() : this.open(); }
  open() { this.active = true; this.returnConfirmation = false; this.message.setText(''); this.container.setVisible(true); this.scene.physics.pause(); return true; }
  close() { this.active = false; this.returnConfirmation = false; this.container.setVisible(false); this.scene.physics.resume(); return true; }
  update(canOpen = true) {
    const escape = Phaser.Input.Keyboard.JustDown(this.keys.escape);
    if (escape && (this.active || canOpen)) { this.toggle(); return true; }
    if (!this.active) return false;
    if (Phaser.Input.Keyboard.JustDown(this.keys.one)) { this.close(); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.two)) { this.message.setText(this.onSave?.() ? 'GAME SAVED' : 'SELECT A SAVE SLOT FROM THE MAIN MENU'); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.three)) { this.close(); this.onSettings?.(); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.four)) { if (!this.returnConfirmation) { this.returnConfirmation = true; this.message.setText('PRESS 4 AGAIN TO RETURN TO MAIN MENU'); return true; } this.close(); this.onReturnToMenu?.(); return true; }
    return true;
  }
  destroy() { this.container.destroy(true); }
}
