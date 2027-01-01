import Phaser from 'phaser';
import { drawForestMenu, makeMenuButton } from '../ui/MenuTheme.js';
import { UI } from '../ui/UITokens.js';
import { FocusNavigator } from '../ui/FocusNavigator.js';

export class CreditsScene extends Phaser.Scene {
  constructor() { super('CreditsScene'); }

  create() {
    drawForestMenu(this, 'CREDITS');
    this.add.text(640, 310, 'ECHOES OF THE FIRST STONE', {
      fontFamily: UI.font.display, fontSize: '25px', color: UI.hex.goldSoft,
    }).setOrigin(0.5);
    this.add.text(640, 365,
      'DEVELOPMENT\nShivam Khadde\n\nENGINE\nPhaser 3.90\n\nART AND DESIGN\nProject-original and generated visual assets', {
        fontFamily: 'monospace', fontSize: '15px', color: UI.hex.text,
        align: 'center', lineSpacing: 8,
      }).setOrigin(0.5);
    const back = makeMenuButton(this, 585, 'BACK TO MAIN MENU', () => this.scene.start('MainMenuScene'), { width: 340 });
    this.focusNavigator = new FocusNavigator(this, [back], { initialIndex: 0 });
    back.box.on('pointerover', () => this.focusNavigator?.focus(0));
    this.onEscape = () => this.scene.start('MainMenuScene');
    this.input.keyboard.on('keydown-ESC', this.onEscape);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.add.text(640, 675, 'ENTER / CLICK  BACK', { fontFamily: 'monospace', fontSize: '11px', color: UI.hex.muted }).setOrigin(0.5);
  }

  shutdown() {
    this.focusNavigator?.destroy();
    this.input.keyboard.off('keydown-ESC', this.onEscape);
  }
}
