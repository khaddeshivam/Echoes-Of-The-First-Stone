import Phaser from 'phaser';
import { drawForestMenu, makeBackHint, MENU } from '../ui/MenuTheme.js';

export class CreditsScene extends Phaser.Scene {
  constructor() { super('CreditsScene'); }
  create() {
    drawForestMenu(this, 'CREDITS');
    this.add.text(640, 335, 'ECHOES OF THE FIRST STONE\n\nDEVELOPMENT\nShivam\n\nVISUAL DIRECTION\nProject-original procedural and generated pixel-art assets\n\nENGINE\nPhaser 3', { fontFamily: 'monospace', fontSize: '17px', color: MENU.pale, align: 'center', lineSpacing: 8 }).setOrigin(0.5);
    makeBackHint(this, () => this.scene.start('MainMenuScene')); this.input.keyboard.once('keydown-ESC', () => this.scene.start('MainMenuScene'));
  }
}
