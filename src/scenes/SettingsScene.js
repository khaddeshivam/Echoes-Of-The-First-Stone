import Phaser from 'phaser';
import { saveManager } from '../systems/SaveManager.js';
import { drawForestMenu, makeBackHint, makeMenuButton, MENU } from '../ui/MenuTheme.js';

export class SettingsScene extends Phaser.Scene {
  constructor() { super('SettingsScene'); }
  init(data) { this.returnScene = data.returnScene || null; }
  create() {
    this.settings = saveManager.getSettings(); drawForestMenu(this, 'SETTINGS ARE STORED SEPARATELY FROM SAVE SLOTS');
    this.music = this.add.text(640, 280, '', { fontFamily: 'monospace', fontSize: '18px', color: MENU.pale }).setOrigin(0.5);
    this.sfx = this.add.text(640, 365, '', { fontFamily: 'monospace', fontSize: '18px', color: MENU.pale }).setOrigin(0.5);
    this.fullscreen = this.add.text(640, 450, '', { fontFamily: 'monospace', fontSize: '18px', color: MENU.pale }).setOrigin(0.5);
    makeMenuButton(this, 315, 'CHANGE MUSIC VOLUME', () => this.change('musicVolume'));
    makeMenuButton(this, 400, 'CHANGE SFX VOLUME', () => this.change('sfxVolume'));
    makeMenuButton(this, 485, 'TOGGLE FULLSCREEN', () => this.toggleFullscreen());
    this.add.text(640, 545, 'CLICK A ROW TO CHANGE IT', { fontFamily: 'monospace', fontSize: '12px', color: MENU.muted }).setOrigin(0.5);
    makeBackHint(this, () => this.goBack()); this.input.keyboard.once('keydown-ESC', () => this.goBack()); this.render();
  }
  render() { this.music.setText(`MUSIC: ${Math.round(this.settings.musicVolume * 100)}%`); this.sfx.setText(`SFX: ${Math.round(this.settings.sfxVolume * 100)}%`); this.fullscreen.setText(`FULLSCREEN: ${this.settings.fullscreen ? 'ON' : 'OFF'}`); }
  change(key) { this.settings[key] = Math.round(((this.settings[key] + 0.1) % 1.1) * 10) / 10; saveManager.saveSettings(this.settings); this.render(); }
  toggleFullscreen() { this.settings.fullscreen = !this.settings.fullscreen; if (this.settings.fullscreen) this.scale.startFullscreen(); else if (this.scale.isFullscreen) this.scale.stopFullscreen(); saveManager.saveSettings(this.settings); this.render(); }
  goBack() { this.scene.start(this.returnScene || 'MainMenuScene', this.returnScene ? { loaded: true } : undefined); }
}
