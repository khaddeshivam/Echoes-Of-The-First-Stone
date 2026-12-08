/** Camera-fixed, dismissible visual treatment for one-time ancient memories. */
export class MemoryFragmentManager {
  constructor(scene) {
    this.active = false;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(140).setVisible(false);
    const veil = scene.add.rectangle(640, 360, 1280, 720, 0x9dc9d0, 0.2);
    const panel = scene.add.rectangle(640, 340, 760, 245, 0x09131a, 0.95).setStrokeStyle(3, 0x8dc7c4);
    this.symbol = scene.add.text(640, 255, '', { fontFamily: 'monospace', fontSize: '42px', color: '#c7eee9' }).setOrigin(0.5);
    this.title = scene.add.text(640, 315, '', { fontFamily: 'monospace', fontSize: '18px', color: '#d5bb80', fontStyle: 'bold' }).setOrigin(0.5);
    this.text = scene.add.text(320, 355, '', { fontFamily: 'monospace', fontSize: '16px', color: '#f1f4df', wordWrap: { width: 640 }, align: 'center' }).setOrigin(0.5, 0);
    this.hint = scene.add.text(640, 500, 'PRESS E TO RETURN', { fontFamily: 'monospace', fontSize: '12px', color: '#9fcfca' }).setOrigin(0.5);
    this.container.add([veil, panel, this.symbol, this.title, this.text, this.hint]);
  }

  show(fragment) { this.active = true; this.symbol.setText(fragment.symbol); this.title.setText(fragment.title); this.text.setText(fragment.text); this.container.setVisible(true); }
  hide() { this.active = false; this.container.setVisible(false); }
  destroy() { this.container.destroy(true); }
}
