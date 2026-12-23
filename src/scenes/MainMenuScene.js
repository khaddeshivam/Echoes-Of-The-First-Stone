import Phaser from 'phaser';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { drawForestMenu, makeMenuButton, MENU } from '../ui/MenuTheme.js';
import wildernessBackdrop from '../assets/backgrounds/wilderness-ruins-v1.png';

export class MainMenuScene extends Phaser.Scene {
  constructor() { super('MainMenuScene'); }
  preload() { if (!this.textures.exists('wilderness-ruins-backdrop')) this.load.image('wilderness-ruins-backdrop', wildernessBackdrop); }
  create() {
    drawForestMenu(this, 'A QUIET ADVENTURE THROUGH STONE AND MEMORY', 'wilderness-ruins-backdrop');
    const latest = saveManager.getLatestSave();
    this.status = this.add.text(640, 590, latest ? `LATEST: SLOT ${latest.slotId}  •  CHAPTER ${latest.story.currentChapter}` : 'NO SAVES YET — BEGIN A NEW JOURNEY', { fontFamily: 'monospace', fontSize: '12px', color: MENU.muted }).setOrigin(0.5);
    const items = [
      makeMenuButton(this, 290, 'CONTINUE', () => this.continueGame(), { disabled: !latest }),
      makeMenuButton(this, 350, 'NEW GAME', () => this.scene.start('SaveSlotScene', { mode: 'new' })),
      makeMenuButton(this, 410, 'LOAD GAME', () => this.scene.start('SaveSlotScene', { mode: 'load' })),
      makeMenuButton(this, 470, 'SETTINGS', () => this.scene.start('SettingsScene')),
      makeMenuButton(this, 530, 'CREDITS', () => this.scene.start('CreditsScene')),
    ];
    this.input.keyboard.on('keydown-ONE', () => items[0].press()); this.input.keyboard.on('keydown-TWO', () => items[1].press());
    this.input.keyboard.on('keydown-THREE', () => items[2].press()); this.input.keyboard.on('keydown-FOUR', () => items[3].press()); this.input.keyboard.on('keydown-FIVE', () => items[4].press());
  }
  continueGame() { const latest = saveManager.getLatestSave(); if (!latest || !saveManager.loadGame(latest.slotId)) return; const start = gameState.getSceneStart(); this.scene.start(start.sceneKey, { loaded: true }); }
}
