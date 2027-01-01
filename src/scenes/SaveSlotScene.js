import Phaser from 'phaser';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { drawForestMenu } from '../ui/MenuTheme.js';
import { UI } from '../ui/UITokens.js';
import { FocusNavigator } from '../ui/FocusNavigator.js';

export class SaveSlotScene extends Phaser.Scene {
  constructor() { super('SaveSlotScene'); }

  init(data) {
    this.mode = data.mode === 'new' ? 'new' : 'load';
    this.deleteMode = false;
    this.confirmation = null;
    this.selectedIndex = 0;
    this.confirmNavigator = null;
  }

  create() {
    drawForestMenu(this, this.mode === 'new' ? 'SELECT A SLOT FOR A NEW JOURNEY' : 'SELECT A SAVE TO LOAD');
    this.add.text(640, 255, this.mode === 'new' ? 'Choose where your progress lives.' : 'Choose a saved journey to continue.', {
      fontFamily: 'sans-serif', fontSize: '16px', color: UI.hex.muted,
    }).setOrigin(0.5).setDepth(5);

    this.slotLayer = this.add.container(0, 0).setDepth(12);
    this.message = this.add.text(640, 630, '', {
      fontFamily: 'monospace', fontSize: '12px', color: UI.hex.goldSoft,
      align: 'center', wordWrap: { width: 920 },
    }).setOrigin(0.5).setDepth(20);
    this.footer = this.add.text(640, 668, '↑ / ↓ SELECT     ENTER CONFIRM     D DELETE     ESC BACK', {
      fontFamily: 'monospace', fontSize: '11px', color: UI.hex.muted,
    }).setOrigin(0.5).setDepth(20);

    this.renderSlots();
    this.focusNavigator = new FocusNavigator(this, this.slotItems, {
      initialIndex: this.selectedIndex,
      enabled: () => !this.confirmation,
    });
    this.onEscape = () => {
      if (this.confirmation) this.cancelConfirmation();
      else this.goBack();
    };
    this.onDelete = () => { if (!this.confirmation) this.deleteMode = !this.deleteMode; this.updateMessage(); };
    this.onNumber = (slotId) => {
      if (this.confirmation) return;
      this.focusNavigator?.focus(slotId - 1);
      this.selectSlot(slotId);
    };
    this.input.keyboard.on('keydown-ESC', this.onEscape);
    this.input.keyboard.on('keydown-D', this.onDelete);
    this.onOne = () => this.onNumber(1);
    this.onTwo = () => this.onNumber(2);
    this.onThree = () => this.onNumber(3);
    this.input.keyboard.on('keydown-ONE', this.onOne);
    this.input.keyboard.on('keydown-TWO', this.onTwo);
    this.input.keyboard.on('keydown-THREE', this.onThree);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
    this.updateMessage();
  }

  renderSlots() {
    this.slotLayer.removeAll(true);
    this.slotItems = [];
    const slots = saveManager.getSaveSlots();
    slots.forEach(({ slotId, save, invalid }, index) => {
      const y = 330 + index * 105;
      const selectedColor = invalid ? UI.color.error : UI.color.border;
      const box = this.add.rectangle(640, y, 920, 84, UI.color.panel, 0.96)
        .setStrokeStyle(1, selectedColor, 0.94).setInteractive({ useHandCursor: true });
      const number = this.add.circle(232, y, 24, UI.color.panelRaised).setStrokeStyle(2, UI.color.border);
      const numberText = this.add.text(232, y, String(slotId), { fontFamily: 'monospace', fontSize: '18px', color: UI.hex.text, fontStyle: 'bold' }).setOrigin(0.5);
      let titleText = 'EMPTY SLOT';
      let metaText = 'No journey has been saved here.';
      let stateText = this.mode === 'new' ? 'NEW' : 'EMPTY';
      let stateColor = UI.hex.teal;
      if (save) {
        titleText = `SLOT ${String(slotId).padStart(2, '0')}  •  CHAPTER ${save.story?.currentChapter ?? 1}`;
        metaText = `${save.world?.currentScene ?? 'Unknown area'}  •  ${Math.floor((save.playtime ?? 0) / 60000)} min played  •  Saved ${new Date(save.updatedAt).toLocaleDateString()}`;
        stateText = this.mode === 'new' ? 'OVERWRITE' : 'LOAD';
        stateColor = UI.hex.goldSoft;
      } else if (invalid) {
        titleText = `SLOT ${String(slotId).padStart(2, '0')}  •  INCOMPATIBLE SAVE`;
        metaText = 'This save cannot be loaded by the current version. It has not been deleted.';
        stateText = 'UNAVAILABLE';
        stateColor = UI.hex.error;
      }

      const title = this.add.text(282, y - 13, titleText, { fontFamily: 'monospace', fontSize: '15px', color: UI.hex.text, fontStyle: 'bold' });
      const meta = this.add.text(282, y + 14, metaText, { fontFamily: 'sans-serif', fontSize: '13px', color: UI.hex.muted, wordWrap: { width: 650 }, maxLines: 1 });
      const state = this.add.text(1067, y, stateText, { fontFamily: 'monospace', fontSize: '11px', color: stateColor, fontStyle: 'bold' }).setOrigin(1, 0.5);
      const cardObjects = [box, number, numberText, title, meta, state];
      this.slotLayer.add(cardObjects);

      const item = {
        disabled: false,
        slotId,
        box,
        activate: () => this.selectSlot(slotId),
        press: () => this.selectSlot(slotId),
        setFocused: (focused) => {
          box.setFillStyle(focused ? UI.color.panelHover : UI.color.panel, focused ? 1 : 0.96);
          box.setStrokeStyle(focused ? 2 : 1, focused ? UI.color.gold : selectedColor, 0.94);
          number.setStrokeStyle(focused ? 3 : 2, focused ? UI.color.gold : UI.color.border);
          title.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
          state.setColor(focused ? UI.hex.goldSoft : stateColor);
        },
      };
      box.on('pointerover', () => this.focusNavigator?.focus(index));
      box.on('pointerup', () => this.selectSlot(slotId));
      this.slotItems.push(item);
    });
  }

  updateMessage() {
    if (this.confirmation) {
      this.message.setText('Confirm or cancel the selected action.');
      return;
    }
    this.message.setText(this.deleteMode
      ? 'DELETE MODE — select an occupied slot. D exits delete mode.'
      : (this.mode === 'new' ? 'Select an empty slot, or confirm before replacing existing progress.' : 'Select a valid save slot to resume your journey.'));
    this.footer.setText(this.deleteMode
      ? '↑ / ↓ SELECT     ENTER DELETE     D CANCEL DELETE MODE     ESC BACK'
      : '↑ / ↓ SELECT     ENTER CONFIRM     D DELETE     ESC BACK');
  }

  selectSlot(slotId) {
    if (this.confirmation) return false;
    const slot = saveManager.getSaveSlots().find((entry) => entry.slotId === slotId);
    if (!slot) return false;
    const occupied = Boolean(slot.save || slot.invalid);

    if (this.deleteMode) {
      if (!occupied) { this.message.setText(`SLOT ${slotId} IS ALREADY EMPTY.`); return false; }
      this.openConfirmation({ type: 'delete', slotId });
      return true;
    }

    if (this.mode === 'load') {
      if (!slot.save) {
        this.message.setText(slot.invalid ? `SLOT ${slotId} IS INCOMPATIBLE AND CANNOT BE LOADED.` : `SLOT ${slotId} IS EMPTY.`);
        return false;
      }
      const loaded = saveManager.loadGame(slotId);
      if (!loaded) { this.message.setText(`SLOT ${slotId} COULD NOT BE LOADED. ITS DATA WAS LEFT UNCHANGED.`); return false; }
      this.scene.start(gameState.getSceneStart().sceneKey, { loaded: true });
      return true;
    }

    if (occupied) {
      this.openConfirmation({ type: 'overwrite', slotId });
      return true;
    }
    return this.createNew(slotId);
  }

  openConfirmation({ type, slotId }) {
    this.confirmation = { type, slotId };
    this.confirmLayer = this.add.container(0, 0).setDepth(UI.depth.modal);
    this.confirmLayer.add([
      this.add.rectangle(640, 360, 1280, 720, UI.color.ink, 0.72),
      this.add.rectangle(640, 360, 580, 250, UI.color.panel, 0.99).setStrokeStyle(2, UI.color.border),
      this.add.text(640, 290, type === 'delete' ? 'DELETE SAVED JOURNEY?' : 'REPLACE SAVED JOURNEY?', {
        fontFamily: 'Georgia, serif', fontSize: '27px', color: UI.hex.goldSoft,
      }).setOrigin(0.5),
      this.add.text(640, 340, type === 'delete'
        ? `Slot ${slotId} will be permanently deleted. This cannot be undone.`
        : `Existing progress in Slot ${slotId} will be replaced with a new journey.`, {
        fontFamily: 'sans-serif', fontSize: '16px', color: UI.hex.text, align: 'center', wordWrap: { width: 480 },
      }).setOrigin(0.5),
    ]);

    const confirmButton = this.makeModalButton(540, 420, type === 'delete' ? 'DELETE' : 'OVERWRITE', () => this.resolveConfirmation(true), true);
    const cancelButton = this.makeModalButton(740, 420, 'CANCEL', () => this.resolveConfirmation(false), false);
    this.confirmNavigator = new FocusNavigator(this, [confirmButton, cancelButton], {
      initialIndex: 1,
      enabled: () => Boolean(this.confirmation),
    });
    confirmButton.box.on('pointerover', () => this.confirmNavigator?.focus(0));
    cancelButton.box.on('pointerover', () => this.confirmNavigator?.focus(1));
    this.updateMessage();
  }

  makeModalButton(x, y, label, action, primary) {
    const box = this.add.rectangle(x, y, 170, 46, primary ? UI.color.panelRaised : UI.color.panelHover)
      .setStrokeStyle(1, primary ? UI.color.gold : UI.color.border).setDepth(UI.depth.modal + 1).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontFamily: 'monospace', fontSize: '14px', color: UI.hex.text, fontStyle: 'bold' }).setOrigin(0.5).setDepth(UI.depth.modal + 2);
    this.confirmLayer.add([box, text]);
    const item = {
      disabled: false,
      box,
      activate: action,
      setFocused: (focused) => {
        box.setStrokeStyle(focused ? 3 : 1, focused ? UI.color.gold : (primary ? UI.color.gold : UI.color.border));
        box.setFillStyle(focused ? UI.color.panelHover : (primary ? UI.color.panelRaised : UI.color.panelHover));
        text.setColor(focused ? UI.hex.goldSoft : UI.hex.text);
      },
    };
    box.on('pointerup', action);
    return item;
  }

  resolveConfirmation(confirmed) {
    if (!this.confirmation) return false;
    const { type, slotId } = this.confirmation;
    this.confirmNavigator?.destroy();
    this.confirmNavigator = null;
    this.confirmLayer?.destroy(true);
    this.confirmLayer = null;
    this.confirmation = null;
    if (!confirmed) { this.updateMessage(); return true; }

    if (type === 'delete') {
      const deleted = saveManager.deleteSave(slotId);
      this.deleteMode = false;
      if (!deleted) this.message.setText(`SLOT ${slotId} COULD NOT BE DELETED. THE SAVE WAS LEFT UNCHANGED.`);
      else this.message.setText(`SLOT ${slotId} DELETED.`);
      this.renderSlots();
      this.focusNavigator?.setItems(this.slotItems, Math.max(0, slotId - 1));
      this.updateMessage();
      return deleted;
    }
    return this.createNew(slotId);
  }

  cancelConfirmation() { return this.resolveConfirmation(false); }

  createNew(slotId) {
    if (!saveManager.createNewSave(slotId)) {
      this.message.setText('SAVE COULD NOT BE WRITTEN. CHECK BROWSER STORAGE OR AVAILABLE SPACE.');
      return false;
    }
    this.scene.start('MiningSettlementScene', { newGame: true });
    return true;
  }

  goBack() {
    if (this.confirmation) return this.cancelConfirmation();
    this.scene.start('MainMenuScene');
    return true;
  }

  shutdown() {
    this.focusNavigator?.destroy();
    this.confirmNavigator?.destroy();
    this.input.keyboard.off('keydown-ESC', this.onEscape);
    this.input.keyboard.off('keydown-D', this.onDelete);
    this.input.keyboard.off('keydown-ONE', this.onOne);
    this.input.keyboard.off('keydown-TWO', this.onTwo);
    this.input.keyboard.off('keydown-THREE', this.onThree);
  }
}
