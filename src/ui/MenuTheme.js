import Phaser from 'phaser';

export const MENU = { width: 1280, height: 720, panel: 0x0b161b, gold: '#e7c988', pale: '#eef3df', muted: '#91aaa1', accent: '#87c6b8' };

export function drawForestMenu(scene, subtitle = '', backdropKey = null) {
  scene.add.rectangle(640, 360, 1280, 720, 0x102d31).setDepth(-30);
  if (backdropKey && scene.textures.exists(backdropKey)) scene.add.image(640, 360, backdropKey).setDisplaySize(1280, 720).setAlpha(0.64).setDepth(-29);
  scene.add.circle(640, 200, 245, 0x4faca4, 0.4).setDepth(-29);
  scene.add.rectangle(640, 480, 1280, 280, 0x1b3b35).setDepth(-28);
  const trees = scene.add.graphics().setDepth(-25);
  trees.fillStyle(0x0d2529, 1);
  [70, 160, 260, 1020, 1120, 1210].forEach((x, index) => {
    const height = 360 + (index % 3) * 45;
    trees.fillRect(x - 20, 720 - height, 40, height);
    trees.fillTriangle(x, 80 + (index % 2) * 55, x - 115, 470, x + 115, 470);
    trees.fillTriangle(x, 175 + (index % 2) * 45, x - 135, 570, x + 135, 570);
  });
  scene.add.rectangle(640, 350, 680, 560, 0x071016, 0.64).setStrokeStyle(2, 0x91b9aa, 0.68).setDepth(-10);
  scene.add.text(640, 124, 'ECHOES', { fontFamily: 'Georgia, serif', fontSize: '60px', fontStyle: 'bold', color: MENU.gold, stroke: '#172025', strokeThickness: 7 }).setOrigin(0.5);
  scene.add.text(640, 183, 'OF THE FIRST STONE', { fontFamily: 'Georgia, serif', fontSize: '28px', color: MENU.pale, letterSpacing: 5 }).setOrigin(0.5);
  if (subtitle) scene.add.text(640, 225, subtitle, { fontFamily: 'monospace', fontSize: '12px', color: MENU.muted, letterSpacing: 2 }).setOrigin(0.5);
}

export function makeMenuButton(scene, y, label, onPress, { disabled = false, width = 420 } = {}) {
  const box = scene.add.rectangle(640, y, width, 48, disabled ? 0x182124 : 0x1c3232, disabled ? 0.58 : 0.94)
    .setStrokeStyle(2, disabled ? 0x3c4d4a : 0x799a8d).setInteractive({ useHandCursor: !disabled });
  const text = scene.add.text(640, y, label, { fontFamily: 'monospace', fontSize: '18px', color: disabled ? '#65716d' : MENU.pale, fontStyle: 'bold', letterSpacing: 1 }).setOrigin(0.5);
  if (!disabled) {
    box.on('pointerover', () => { box.setFillStyle(0x31504c); text.setColor(MENU.gold); });
    box.on('pointerout', () => { box.setFillStyle(0x1c3232); text.setColor(MENU.pale); });
    box.on('pointerup', onPress);
  }
  return { box, text, press: () => !disabled && onPress() };
}

export function makeBackHint(scene, onBack) {
  const hint = scene.add.text(640, 675, 'ESC  BACK', { fontFamily: 'monospace', fontSize: '13px', color: MENU.muted }).setOrigin(0.5).setInteractive({ useHandCursor: true });
  hint.on('pointerup', onBack); return hint;
}
