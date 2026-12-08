import Phaser from 'phaser';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { drawForestMenu, makeBackHint, makeMenuButton, MENU } from '../ui/MenuTheme.js';

export class SaveSlotScene extends Phaser.Scene {
  constructor() { super('SaveSlotScene'); }
  init(data) { this.mode = data.mode || 'load'; this.confirmation = null; this.deleteMode = false; }
  create() { drawForestMenu(this, this.mode === 'new' ? 'SELECT A SLOT FOR A NEW JOURNEY' : 'SELECT A SAVE TO LOAD'); this.renderSlots(); this.input.keyboard.once('keydown-ESC', () => this.scene.start('MainMenuScene')); makeBackHint(this, () => this.scene.start('MainMenuScene')); }
  renderSlots() {
    this.children.list.filter((item) => item.getData?.('slot-ui')).forEach((item) => item.destroy());
    const slots = saveManager.getSaveSlots();
    slots.forEach(({ slotId, save, invalid }, index) => {
      const y = 305 + index * 105;
      const label = save ? `SLOT ${slotId}    KERN  •  CHAPTER ${save.story.currentChapter}  •  ${new Date(save.updatedAt).toLocaleDateString()}` : invalid ? `SLOT ${slotId}    INVALID OR INCOMPATIBLE SAVE` : `SLOT ${slotId}    EMPTY`;
      const group = makeMenuButton(this, y, label, () => this.selectSlot(slotId), { width: 760 }); group.box.setData('slot-ui', true); group.text.setData('slot-ui', true);
      if (save) { const meta = this.add.text(640, y + 28, `${save.world.currentScene}  •  ${Math.floor(save.playtime / 60000)} MIN`, { fontFamily: 'monospace', fontSize: '10px', color: MENU.muted }).setOrigin(0.5).setData('slot-ui', true); }
    });
    this.message = this.add.text(640, 610, this.confirmation || (this.deleteMode ? 'SELECT A SLOT TO DELETE' : 'CLICK A SLOT OR PRESS 1, 2, OR 3  •  D: DELETE'), { fontFamily: 'monospace', fontSize: '12px', color: MENU.gold }).setOrigin(0.5).setData('slot-ui', true);
    [1, 2, 3].forEach((id) => this.input.keyboard.once(`keydown-${id}`, () => this.selectSlot(id)));
    this.input.keyboard.once('keydown-D', () => { this.deleteMode = true; this.confirmation = null; this.renderSlots(); });
  }
  selectSlot(slotId) {
    const slot = saveManager.getSaveSlots().find((entry) => entry.slotId === slotId);
    const save = slot?.save; const occupied = Boolean(save || slot?.invalid);
    if (this.deleteMode) {
      if (!occupied) { this.message.setText('THAT SLOT IS ALREADY EMPTY.'); return; }
      const confirmation = `DELETE SLOT ${slotId}? PRESS E TO CONFIRM, ESC TO CANCEL`;
      if (this.confirmation !== confirmation) { this.confirmation = confirmation; this.renderSlots(); this.input.keyboard.once('keydown-E', () => { saveManager.deleteSave(slotId); this.deleteMode = false; this.confirmation = null; this.renderSlots(); }); return; }
      return;
    }
    if (this.mode === 'load') { if (!save) { this.message.setText('THIS SLOT IS EMPTY OR INCOMPATIBLE.'); return; } saveManager.loadGame(slotId); this.scene.start(gameState.getSceneStart().sceneKey, { loaded: true }); return; }
    if (occupied && this.confirmation !== `OVERWRITE SLOT ${slotId}? PRESS E TO CONFIRM, ESC TO CANCEL`) { this.confirmation = `OVERWRITE SLOT ${slotId}? PRESS E TO CONFIRM, ESC TO CANCEL`; this.renderSlots(); this.input.keyboard.once('keydown-E', () => this.createNew(slotId)); return; }
    this.createNew(slotId);
  }
  createNew(slotId) { if (!saveManager.createNewSave(slotId)) { this.message?.setText('SAVE FAILED — BROWSER STORAGE IS UNAVAILABLE.'); return; } this.scene.start('MiningSettlementScene', { newGame: true }); }
}
