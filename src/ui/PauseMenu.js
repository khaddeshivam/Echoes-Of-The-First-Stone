import Phaser from 'phaser';
import { UI } from './UITokens.js';
import { FocusNavigator } from './FocusNavigator.js';

/** Scene-owned pause overlay. It owns focus only while visible and releases it on shutdown. */
export class PauseMenu {
  constructor(scene, { onSave, onReturnToMenu, onSettings, onStateChange = () => {} }) {
    this.scene = scene;
    this.onSave = onSave;
    this.onReturnToMenu = onReturnToMenu;
    this.onSettings = onSettings;
    this.onStateChange = onStateChange;
    this.active = false;
    this.returnConfirmation = false;
    this.destroyed = false;
    this.keys = scene.input.keyboard.addKeys({
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      four: Phaser.Input.Keyboard.KeyCodes.FOUR,
    });

    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(UI.depth.pause).setVisible(false);
    const veil = scene.add.rectangle(640, 360, 1280, 720, UI.color.ink, 0.72);
    const panel = scene.add.rectangle(640, 360, 560, 420, UI.color.panel, 0.99).setStrokeStyle(2, UI.color.border);
    const title = scene.add.text(640, 220, 'PAUSED', { fontFamily: UI.font.display, fontSize: '38px', color: UI.hex.goldSoft }).setOrigin(0.5);
    this.message = scene.add.text(640, 557, '', { fontFamily: UI.font.body, fontSize: '12px', color: UI.hex.goldSoft, align: 'center', wordWrap: { width: 460 } }).setOrigin(0.5);
    this.container.add([veil, panel, title, this.message]);

    const definitions = [
      ['RESUME', () => this.close()],
      ['SAVE GAME', () => this.save()],
      ['SETTINGS', () => this.openSettings()],
      ['RETURN TO MAIN MENU', () => this.showReturnConfirmation()],
    ];
    this.items = definitions.map(([label, action], index) => this.createMenuItem(label, 292 + index * 56, action));
    this.focusNavigator = new FocusNavigator(scene, this.items, {
      initialIndex: 0,
      enabled: () => this.active && !this.returnConfirmation && !this.destroyed,
    });
    this.items.forEach((item, index) => item.box.on('pointerover', () => this.focusNavigator?.focus(index)));

    this.confirmLayer = scene.add.container(0, 0).setDepth(UI.depth.modal).setVisible(false);
    this.confirmLayer.add([
      scene.add.rectangle(640, 360, 1280, 720, UI.color.ink, 0.76),
      scene.add.rectangle(640, 360, 560, 240, UI.color.panel, 1).setStrokeStyle(2, UI.color.border),
      scene.add.text(640, 305, 'RETURN TO MAIN MENU?', { fontFamily: UI.font.display, fontSize: '25px', color: UI.hex.goldSoft }).setOrigin(0.5),
      scene.add.text(640, 350, 'Unsaved progress may be lost. Save before leaving if needed.', { fontFamily: 'sans-serif', fontSize: '15px', color: UI.hex.text, align: 'center', wordWrap: { width: 450 } }).setOrigin(0.5),
    ]);
    this.confirmItems = [
      this.createConfirmItem(540, 425, 'RETURN', () => this.confirmReturn()),
      this.createConfirmItem(740, 425, 'CANCEL', () => this.cancelReturn()),
    ];
    this.confirmNavigator = new FocusNavigator(scene, this.confirmItems, {
      initialIndex: 1,
      enabled: () => this.active && this.returnConfirmation && !this.destroyed,
    });
    this.confirmItems.forEach((item, index) => item.box.on('pointerover', () => this.confirmNavigator?.focus(index)));

    scene.events?.once(Phaser.Scenes.Events.SHUTDOWN, this.destroy, this);
  }

  createMenuItem(label, y, action) {
    const box = this.scene.add.rectangle(640, y, 410, 44, UI.color.panelRaised, 0.98).setStrokeStyle(1, UI.color.border);
    const accent = this.scene.add.rectangle(442, y, 5, 30, UI.color.gold).setVisible(false);
    const text = this.scene.add.text(640, y, label, { fontFamily: UI.font.body, fontSize: '16px', fontStyle: 'bold', color: UI.hex.text }).setOrigin(0.5);
    this.container.add([box, accent, text]);
    box.setInteractive({ useHandCursor: true });
    box.on('pointerup', () => { if (this.active && !this.returnConfirmation) action(); });
    return {
      box,
      activate: action,
      setFocused: (focused) => {
        box.setFillStyle(focused ? UI.color.panelHover : UI.color.panelRaised, 1);
        box.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : UI.color.border);
        accent.setVisible(Boolean(focused));
        text.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
      },
    };
  }

  createConfirmItem(x, y, label, action) {
    const box = this.scene.add.rectangle(x, y, 170, 46, UI.color.panelRaised).setStrokeStyle(1, UI.color.border);
    const text = this.scene.add.text(x, y, label, { fontFamily: UI.font.body, fontSize: '14px', color: UI.hex.text, fontStyle: 'bold' }).setOrigin(0.5);
    this.confirmLayer.add([box, text]);
    box.setInteractive({ useHandCursor: true });
    box.on('pointerup', () => { if (this.active && this.returnConfirmation) action(); });
    return {
      box,
      activate: action,
      setFocused: (focused) => {
        box.setStrokeStyle(focused ? 3 : 1, focused ? UI.color.gold : UI.color.border);
        box.setFillStyle(focused ? UI.color.panelHover : UI.color.panelRaised);
        text.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
      },
    };
  }

  setActive(active) {
    try { this.onStateChange(Boolean(active)); }
    catch (error) { console.error('[PauseMenu] State-change callback failed.', error); }
  }

  toggle() { return this.active ? this.close() : this.open(); }

  open() {
    if (this.destroyed || this.active) return false;
    this.active = true;
    this.returnConfirmation = false;
    this.message.setText('↑ / ↓ SELECT     ENTER CONFIRM     ESC RESUME');
    this.container.setVisible(true);
    this.confirmLayer.setVisible(false);
    this.scene.physics.pause();
    this.focusNavigator.focus(0);
    this.setActive(true);
    return true;
  }

  close() {
    if (this.destroyed || !this.active) return false;
    this.active = false;
    this.returnConfirmation = false;
    this.container.setVisible(false);
    this.confirmLayer.setVisible(false);
    this.scene.physics.resume();
    this.setActive(false);
    return true;
  }

  save() {
    const saved = Boolean(this.onSave?.());
    this.message.setText(saved ? '✓ GAME SAVED' : 'SAVE UNAVAILABLE — SELECT A SAVE SLOT FROM THE MAIN MENU');
    this.message.setColor(saved ? UI.hex.success : UI.hex.warning);
    return saved;
  }

  openSettings() {
    this.close();
    this.onSettings?.();
  }

  showReturnConfirmation() {
    if (!this.active || this.returnConfirmation) return false;
    this.returnConfirmation = true;
    this.confirmLayer.setVisible(true);
    this.message.setText('Unsaved progress may be lost.');
    this.confirmNavigator.focus(1);
    return true;
  }

  cancelReturn() {
    if (!this.returnConfirmation) return false;
    this.returnConfirmation = false;
    this.confirmLayer.setVisible(false);
    this.message.setText('↑ / ↓ SELECT     ENTER CONFIRM     ESC RESUME');
    this.focusNavigator.focus(3);
    return true;
  }

  confirmReturn() {
    if (!this.returnConfirmation) return false;
    this.close();
    this.onReturnToMenu?.();
    return true;
  }

  update(canOpen = true) {
    if (this.destroyed) return false;
    const escape = Phaser.Input.Keyboard.JustDown(this.keys.escape);
    if (escape && this.active && this.returnConfirmation) { this.cancelReturn(); return true; }
    if (escape && (this.active || canOpen)) { this.toggle(); return true; }
    if (!this.active) return false;
    if (this.returnConfirmation) return true;

    if (Phaser.Input.Keyboard.JustDown(this.keys.one)) { this.close(); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.two)) { this.save(); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.three)) { this.openSettings(); return true; }
    if (Phaser.Input.Keyboard.JustDown(this.keys.four)) { this.showReturnConfirmation(); return true; }
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    const wasActive = this.active;
    this.destroyed = true;
    this.active = false;
    this.focusNavigator?.destroy();
    this.confirmNavigator?.destroy();
    this.container?.destroy(true);
    this.confirmLayer?.destroy(true);
    if (this.scene?.input?.keyboard && this.keys) Object.values(this.keys).forEach((key) => this.scene.input.keyboard.removeKey(key, true));
    if (wasActive) this.setActive(false);
    this.keys = null;
    this.container = null;
    this.confirmLayer = null;
    this.scene = null;
  }
}
