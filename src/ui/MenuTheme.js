import { UI } from './UITokens.js';

export const MENU = {
  width: UI.width,
  height: UI.height,
  panel: UI.color.panel,
  gold: UI.hex.goldSoft,
  pale: UI.hex.text,
  muted: UI.hex.muted,
  accent: UI.hex.teal,
};

export function drawMenuBackdrop(scene, backdropKey = null) {
  scene.add.rectangle(640, 360, 1280, 720, 0x10252a).setDepth(UI.depth.background);
  if (backdropKey && scene.textures.exists(backdropKey)) {
    scene.add.image(640, 360, backdropKey).setDisplaySize(1280, 720).setAlpha(0.76).setDepth(UI.depth.background + 1);
    scene.add.rectangle(640, 360, 1280, 720, UI.color.ink, 0.28).setDepth(UI.depth.background + 2);
  }
  const shade = scene.add.graphics().setDepth(UI.depth.background + 3);
  shade.fillStyle(UI.color.ink, 0.32);
  shade.fillRect(0, 0, 1280, 720);
  shade.fillStyle(UI.color.panel, 0.32);
  shade.fillRect(0, 0, 1280, 110);
  return shade;
}

export function drawForestMenu(scene, subtitle = '', backdropKey = null) {
  drawMenuBackdrop(scene, backdropKey);
  scene.add.rectangle(640, 350, 760, 560, UI.color.ink, 0.88)
    .setStrokeStyle(2, UI.color.border, 0.86).setDepth(-10);
  scene.add.text(640, 112, 'ECHOES', {
    fontFamily: UI.font.display, fontSize: '58px', fontStyle: 'bold', color: UI.hex.goldSoft,
    stroke: '#172025', strokeThickness: 6,
  }).setOrigin(0.5).setDepth(-9);
  scene.add.text(640, 169, 'OF THE FIRST STONE', {
    fontFamily: UI.font.display, fontSize: '27px', color: UI.hex.text, letterSpacing: 4,
  }).setOrigin(0.5).setDepth(-9);
  if (subtitle) scene.add.text(640, 212, subtitle, {
    fontFamily: UI.font.body, fontSize: '12px', color: UI.hex.muted, letterSpacing: 1.4,
  }).setOrigin(0.5).setDepth(-9);
}

/** Main menu uses the left-panel composition from the approved Stage 05A mockup. */
export function drawMainMenu(scene, backdropKey = null) {
  drawMenuBackdrop(scene, backdropKey);
  scene.add.text(72, 46, 'A STORY OF STONE, MEMORY AND BELONGING', {
    fontFamily: UI.font.body, fontSize: '11px', color: UI.hex.gold, letterSpacing: 1.4,
  }).setOrigin(0, 0).setDepth(5);
  scene.add.text(68, 78, 'ECHOES', {
    fontFamily: UI.font.display, fontSize: '54px', fontStyle: 'bold', color: UI.hex.goldSoft,
    stroke: '#101a1d', strokeThickness: 5,
  }).setOrigin(0, 0).setDepth(5);
  scene.add.text(72, 137, 'OF THE FIRST STONE', {
    fontFamily: UI.font.display, fontSize: '25px', color: UI.hex.text, letterSpacing: 2,
  }).setOrigin(0, 0).setDepth(5);
  scene.add.text(73, 183, 'A QUIET ADVENTURE THROUGH STONE AND MEMORY', {
    fontFamily: UI.font.body, fontSize: '10px', color: UI.hex.muted, letterSpacing: 0.8,
  }).setOrigin(0, 0).setDepth(5);

  scene.add.rectangle(278, 456, 438, 406, UI.color.ink, 0.94)
    .setStrokeStyle(2, UI.color.border, 0.94).setDepth(6);
  scene.add.text(108, 278, 'MAIN MENU', { fontFamily: UI.font.body, fontSize: '11px', color: UI.hex.gold, letterSpacing: 1.2 }).setDepth(7);
  scene.add.text(108, 305, 'Choose your journey', { fontFamily: 'sans-serif', fontSize: '25px', fontStyle: 'bold', color: UI.hex.text }).setDepth(7);

  scene.add.rectangle(965, 465, 510, 326, UI.color.ink, 0.9)
    .setStrokeStyle(1, UI.color.border, 0.88).setDepth(6);
  scene.add.text(1002, 344, 'THE FIRST STEPS', { fontFamily: UI.font.body, fontSize: '11px', color: UI.hex.gold, letterSpacing: 1.1 }).setDepth(7);
  scene.add.text(1002, 374, 'A world shaped by old secrets.', { fontFamily: 'sans-serif', fontSize: '22px', fontStyle: 'bold', color: UI.hex.text }).setDepth(7);
  scene.add.text(1002, 411, 'Find your way home. Discover what\nthe stones remember.', { fontFamily: 'sans-serif', fontSize: '16px', color: UI.hex.muted, lineSpacing: 7 }).setDepth(7);
  if (scene.textures.exists('kern-sheet')) {
    scene.add.sprite(1090, 548, 'kern-sheet', 0).setScale(1.65).setOrigin(0.5, 1).setDepth(8);
    scene.add.text(1090, 565, 'KERN', { fontFamily: UI.font.body, fontSize: '10px', color: UI.hex.gold }).setOrigin(0.5).setDepth(8);
  }
  if (scene.textures.exists('mica-sheet')) {
    scene.add.sprite(1200, 530, 'mica-sheet', 0).setScale(1.55).setOrigin(0.5).setDepth(8);
    scene.add.text(1200, 565, 'MICA', { fontFamily: UI.font.body, fontSize: '10px', color: '#c99be7' }).setOrigin(0.5).setDepth(8);
  }
  scene.add.text(72, 690, '↑ / ↓ SELECT     ENTER CONFIRM     MOUSE CLICK', {
    fontFamily: UI.font.body, fontSize: '10px', color: UI.hex.muted,
  }).setDepth(7);
}

export function makeMenuButton(scene, y, label, onPress, {
  disabled = false, width = 420, x = 640, height = 48, hint = '', depth = 12,
} = {}) {
  const box = scene.add.rectangle(x, y, width, height,
    disabled ? UI.color.panel : UI.color.panelRaised, disabled ? 0.76 : 0.98)
    .setStrokeStyle(2, disabled ? 0x40524f : UI.color.border, 0.95).setDepth(depth);
  const accent = scene.add.rectangle(x - width / 2 + 7, y, 5, height - 12, UI.color.gold, 1)
    .setDepth(depth + 1).setVisible(false);
  const text = scene.add.text(x - width / 2 + 24, y, label, {
    fontFamily: UI.font.body, fontSize: UI.font.button,
    color: disabled ? '#74817b' : UI.hex.text, fontStyle: 'bold', letterSpacing: 0.7,
  }).setOrigin(0, 0.5).setDepth(depth + 1);
  const hintText = scene.add.text(x + width / 2 - 18, y, hint, {
    fontFamily: UI.font.body, fontSize: '11px', color: disabled ? '#65716d' : UI.hex.muted,
  }).setOrigin(1, 0.5).setDepth(depth + 1);
  let focused = false;
  const setFocused = (value) => {
    focused = Boolean(value) && !disabled;
    box.setFillStyle(focused ? UI.color.panelHover : (disabled ? UI.color.panel : UI.color.panelRaised), focused ? 1 : 0.98);
    box.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : (disabled ? 0x40524f : UI.color.border), focused ? 1 : 0.9);
    accent.setVisible(focused);
    text.setColor(disabled ? '#74817b' : (focused ? UI.hex.goldSoft : UI.hex.text));
    hintText.setColor(focused ? UI.hex.goldSoft : UI.hex.muted);
  };
  if (!disabled) {
    box.setInteractive({ useHandCursor: true });
    box.on('pointerover', () => setFocused(true));
    box.on('pointerup', () => onPress?.());
  }
  return {
    box, text, accent, hintText, disabled, setFocused,
    press: () => { if (!disabled) return onPress?.(); return false; },
    activate: () => { if (!disabled) return onPress?.(); return false; },
  };
}

export function makeBackHint(scene, onBack) {
  const hint = scene.add.text(640, 682, 'ESC  BACK', {
    fontFamily: UI.font.body, fontSize: '12px', color: UI.hex.muted,
  }).setOrigin(0.5).setDepth(30).setInteractive({ useHandCursor: true });
  hint.on('pointerup', onBack);
  return hint;
}
