import Phaser from 'phaser';
import { saveManager } from '../systems/SaveManager.js';
import { drawForestMenu, makeBackHint, MENU } from '../ui/MenuTheme.js';
import { UI } from '../ui/UITokens.js';
import { FocusNavigator } from '../ui/FocusNavigator.js';

export class SettingsScene extends Phaser.Scene {
  constructor() { super('SettingsScene'); }

  init(data) { this.returnScene = data.returnScene || null; }

  create() {
    const storedSettings = saveManager.getSettings();
    this.settings = { ...storedSettings, reducedMotion: Boolean(storedSettings.reducedMotion) };
    this.draggingSliderKey = null;
    this.settings.fullscreen = Boolean(this.scale.isFullscreen);
    drawForestMenu(this, 'SETTINGS ARE STORED SEPARATELY FROM SAVE SLOTS');
    this.add.text(640, 255, 'Audio levels are stored preferences; active game audio is not integrated yet.', {
      fontFamily: 'sans-serif', fontSize: '13px', color: UI.hex.muted,
    }).setOrigin(0.5);

    this.controls = [];
    this.status = this.add.text(640, 620, 'Changes are saved automatically.', {
      fontFamily: 'monospace', fontSize: '11px', color: UI.hex.muted,
    }).setOrigin(0.5);

    this.controls.push(this.createSlider('MUSIC VOLUME', 'musicVolume', 295));
    this.controls.push(this.createSlider('SOUND EFFECTS', 'sfxVolume', 375));
    this.controls.push(this.createToggle('FULLSCREEN', 'fullscreen', 455, 'Display the game in fullscreen mode.', () => this.toggleFullscreen()));
    this.controls.push(this.createToggle('REDUCED MOTION', 'reducedMotion', 535, 'Shorten non-essential interface transitions.'));
    this.add.text(640, 585, 'CONTROLS  A / D MOVE   •   SPACE / W / ↑ JUMP   •   E INTERACT   •   ESC PAUSE', {
      fontFamily: 'monospace', fontSize: '10px', color: UI.hex.muted,
    }).setOrigin(0.5);

    this.focusNavigator = new FocusNavigator(this, this.controls, { initialIndex: 0 });
    this.controls.forEach((control, index) => control.zone?.on('pointerover', () => this.focusNavigator?.focus(index)));
    this.onLeft = () => this.adjustFocused(-0.05);
    this.onRight = () => this.adjustFocused(0.05);
    this.onEscape = () => this.goBack();
    this.onPointerMove = (pointer) => {
      if (!this.draggingSliderKey || !pointer?.isDown) return;
      const item = this.controls.find((control) => control.key === this.draggingSliderKey);
      item?.setFromPointer?.(pointer, false);
    };
    this.onPointerUp = () => {
      if (!this.draggingSliderKey) return;
      const item = this.controls.find((control) => control.key === this.draggingSliderKey);
      this.draggingSliderKey = null;
      if (item) this.persist(`${item.label} preference saved. Audio playback integration is not present in this build.`);
    };
    this.input.on('pointermove', this.onPointerMove);
    this.input.on('pointerup', this.onPointerUp);
    this.input.keyboard.on('keydown-LEFT', this.onLeft);
    this.input.keyboard.on('keydown-RIGHT', this.onRight);
    this.input.keyboard.on('keydown-ESC', this.onEscape);

    makeBackHint(this, () => this.goBack());
    this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, this.onFullscreenChange, this);
    this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, this.onFullscreenChange, this);
    this.scale.on(Phaser.Scale.Events.FULLSCREEN_FAILED, this.onFullscreenFailed, this);
    this.scale.on(Phaser.Scale.Events.FULLSCREEN_UNSUPPORTED, this.onFullscreenFailed, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.add.text(640, 650, '↑ / ↓ SELECT     ← / → ADJUST     ENTER TOGGLE     ESC BACK', {
      fontFamily: 'monospace', fontSize: '10px', color: UI.hex.muted,
    }).setOrigin(0.5);
  }

  createSlider(label, key, y) {
    const row = this.add.rectangle(640, y, 760, 66, UI.color.panel, 0.94).setStrokeStyle(1, UI.color.border, 0.9);
    const text = this.add.text(285, y, label, { fontFamily: 'monospace', fontSize: '14px', color: UI.hex.text, fontStyle: 'bold' }).setOrigin(0, 0.5);
    const trackX = 600;
    const trackWidth = 330;
    const track = this.add.rectangle(trackX + trackWidth / 2, y, trackWidth, 8, 0x40524f).setOrigin(0.5);
    const fill = this.add.rectangle(trackX, y, 1, 8, UI.color.gold).setOrigin(0, 0.5);
    const knob = this.add.circle(trackX, y, 10, UI.color.gold).setStrokeStyle(2, UI.color.text);
    const valueText = this.add.text(1005, y, '', { fontFamily: 'monospace', fontSize: '13px', color: UI.hex.goldSoft }).setOrigin(1, 0.5);
    const zone = this.add.zone(trackX + trackWidth / 2, y, trackWidth + 44, 48).setInteractive({ useHandCursor: true });
    const update = () => {
      const value = Math.max(0, Math.min(1, Number(this.settings[key]) || 0));
      fill.width = Math.max(1, trackWidth * value);
      knob.x = trackX + trackWidth * value;
      valueText.setText(`${Math.round(value * 100)}%`);
    };
    const setFromPointer = (pointer, persist = true) => {
      const value = Math.max(0, Math.min(1, (pointer.x - trackX) / trackWidth));
      this.settings[key] = Math.round(value * 20) / 20;
      if (persist) this.persist(`${label} preference saved. Audio playback integration is not present in this build.`);
      update();
    };
    zone.on('pointerdown', (pointer) => {
      this.draggingSliderKey = key;
      setFromPointer(pointer, false);
    });
    const item = {
      zone,
      key,
      label,
      setFromPointer,
      activate: () => this.adjustValue(key, 0.05, label),
      adjust: (amount) => this.adjustValue(key, amount, label),
      refresh: update,
      setFocused: (focused) => {
        row.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : UI.color.border, 0.95);
        row.setFillStyle(focused ? UI.color.panelHover : UI.color.panel, 0.96);
        text.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
      },
    };
    update();
    return item;
  }

  createToggle(label, key, y, description, onActivate = null) {
    const row = this.add.rectangle(640, y, 760, 58, UI.color.panel, 0.94).setStrokeStyle(1, UI.color.border, 0.9);
    const text = this.add.text(285, y, label, { fontFamily: 'monospace', fontSize: '14px', color: UI.hex.text, fontStyle: 'bold' }).setOrigin(0, 0.5);
    const state = this.add.text(1005, y, '', { fontFamily: 'monospace', fontSize: '14px', color: UI.hex.goldSoft, fontStyle: 'bold' }).setOrigin(1, 0.5);
    const detail = this.add.text(285, y + 18, description, { fontFamily: 'sans-serif', fontSize: '11px', color: UI.hex.muted }).setOrigin(0, 0.5);
    const zone = this.add.zone(640, y, 760, 58).setInteractive({ useHandCursor: true });
    const update = () => state.setText(this.settings[key] ? 'ON' : 'OFF');
    const activate = () => {
      if (onActivate) { onActivate(); return; }
      this.settings[key] = !Boolean(this.settings[key]);
      this.persist(`${label} ${this.settings[key] ? 'enabled' : 'disabled'}.`);
      update();
    };
    zone.on('pointerup', activate);
    const item = {
      zone,
      activate,
      refresh: update,
      adjust: (direction) => { if (direction !== 0) { const desired = direction > 0; if (Boolean(this.settings[key]) !== desired) activate(); } },
      setFocused: (focused) => {
        row.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : UI.color.border, 0.95);
        row.setFillStyle(focused ? UI.color.panelHover : UI.color.panel, 0.96);
        text.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
        detail.setColor(focused ? UI.hex.text : UI.hex.muted);
      },
    };
    update();
    return item;
  }

  adjustValue(key, amount, label) {
    this.settings[key] = Math.round(Math.max(0, Math.min(1, this.settings[key] + amount)) * 20) / 20;
    this.persist(`${label} preference saved. Audio playback integration is not present in this build.`);
    this.refreshSliderLabels();
  }

  adjustFocused(amount) {
    const item = this.controls?.[this.focusNavigator?.index];
    if (!item) return;
    if (item.adjust) item.adjust(amount);
  }

  refreshSliderLabels() {
    // Refresh every row once; both sliders and toggles expose the same contract.
    this.controls?.forEach((item) => item.refresh?.());
  }

  persist(message) {
    const saved = saveManager.saveSettings(this.settings);
    this.status.setText(saved ? message : 'Settings could not be saved in browser storage.');
    this.status.setColor(saved ? UI.hex.muted : UI.hex.error);
  }

  onFullscreenFailed() {
    this.settings.fullscreen = Boolean(this.scale.isFullscreen);
    this.persist('Fullscreen is not available in this browser.');
    this.refreshSliderLabels();
  }

  onFullscreenChange() {
    this.settings.fullscreen = Boolean(this.scale.isFullscreen);
    this.persist(`Fullscreen ${this.settings.fullscreen ? 'enabled' : 'disabled'}.`);
    this.refreshSliderLabels();
  }

  toggleFullscreen() {
    try {
      if (!this.scale?.isFullscreen) this.scale.startFullscreen();
      else this.scale.stopFullscreen();
    } catch (error) {
      this.status.setText('Fullscreen is unavailable in this browser or requires a user gesture.').setColor(UI.hex.warning);
    }
  }

  goBack() {
    saveManager.saveSettings(this.settings);
    this.scene.start(this.returnScene || 'MainMenuScene', this.returnScene ? { loaded: true } : undefined);
  }

  shutdown() {
    this.focusNavigator?.destroy();
    this.input.keyboard.off('keydown-LEFT', this.onLeft);
    this.input.keyboard.off('keydown-RIGHT', this.onRight);
    this.input.keyboard.off('keydown-ESC', this.onEscape);
    this.input.off('pointermove', this.onPointerMove);
    this.input.off('pointerup', this.onPointerUp);
    this.draggingSliderKey = null;
    this.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, this.onFullscreenChange, this);
    this.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, this.onFullscreenChange, this);
    this.scale.off(Phaser.Scale.Events.FULLSCREEN_FAILED, this.onFullscreenFailed, this);
    this.scale.off(Phaser.Scale.Events.FULLSCREEN_UNSUPPORTED, this.onFullscreenFailed, this);
  }
}
