import Phaser from 'phaser';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { preloadCharacterSheets } from '../systems/CharacterAnimationRegistry.js';
import { drawMainMenu, makeMenuButton, MENU } from '../ui/MenuTheme.js';
import { FocusNavigator } from '../ui/FocusNavigator.js';
import wildernessBackdrop from '../assets/backgrounds/wilderness-ruins-v1.png';

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenuScene'); }

  preload() {
    if (!this.textures.exists('wilderness-ruins-backdrop')) this.load.image('wilderness-ruins-backdrop', wildernessBackdrop);
    preloadCharacterSheets(this);
  }

  create() {
    drawMainMenu(this, 'wilderness-ruins-backdrop');
    const latest = saveManager.getLatestSave();
    const status = latest
      ? `CONTINUE WILL RESUME SLOT ${latest.slotId}  •  CHAPTER ${latest.story?.currentChapter ?? 1}`
      : 'CONTINUE IS UNAVAILABLE — NO VALID SAVE FOUND';
    this.status = this.add.text(278, 627, status, {
      fontFamily: 'monospace', fontSize: '10px', color: latest ? MENU.muted : '#c58b78',
      align: 'center', wordWrap: { width: 385 },
    }).setOrigin(0.5).setDepth(15);

    this.items = [
      makeMenuButton(this, 376, 'CONTINUE', () => this.continueGame(), { x: 278, width: 380, height: 44, disabled: !latest, hint: latest ? 'ENTER' : 'NO SAVE' }),
      makeMenuButton(this, 426, 'NEW GAME', () => this.scene.start('SaveSlotScene', { mode: 'new' }), { x: 278, width: 380, height: 44, hint: '1' }),
      makeMenuButton(this, 476, 'LOAD GAME', () => this.scene.start('SaveSlotScene', { mode: 'load' }), { x: 278, width: 380, height: 44, hint: '2' }),
      makeMenuButton(this, 526, 'SETTINGS', () => this.scene.start('SettingsScene'), { x: 278, width: 380, height: 44, hint: '3' }),
      makeMenuButton(this, 576, 'CREDITS', () => this.scene.start('CreditsScene'), { x: 278, width: 380, height: 44, hint: '4' }),
    ];

    this.focusNavigator = new FocusNavigator(this, this.items, { initialIndex: latest ? 0 : 1 });
    this.items.forEach((item, index) => item.box.on('pointerover', () => this.focusNavigator?.focus(index)));

    this.shortcutHandlers = ['ONE', 'TWO', 'THREE', 'FOUR'].map((name, index) => {
      const handler = () => this.items[index + 1]?.press();
      this.input.keyboard.on(`keydown-${name}`, handler);
      return [`keydown-${name}`, handler];
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  continueGame() {
    const latest = saveManager.getLatestSave();
    if (!latest || !saveManager.loadGame(latest.slotId)) return false;
    const start = gameState.getSceneStart();
    this.scene.start(start.sceneKey, { loaded: true });
    return true;
  }

  shutdown() {
    this.focusNavigator?.destroy();
    this.shortcutHandlers?.forEach(([event, handler]) => this.input.keyboard.off(event, handler));
    this.focusNavigator = null;
  }
}
