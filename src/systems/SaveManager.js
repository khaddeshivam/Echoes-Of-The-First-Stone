import { gameState, SAVE_VERSION } from './GameStateManager.js';

const PREFIX = 'echoes-first-stone.save.';
const SETTINGS_KEY = 'echoes-first-stone.settings';
const SLOT_IDS = [1, 2, 3];

/** Defensive localStorage adapter with version validation and no Phaser references. */
export class SaveManager {
  constructor(stateManager = gameState) { this.stateManager = stateManager; }
  key(slotId) { return `${PREFIX}${slotId}`; }
  storage() { try { return window.localStorage; } catch { return null; } }

  validateSave(saveData) {
    return Boolean(saveData && saveData.version === SAVE_VERSION && SLOT_IDS.includes(saveData.slotId)
      && typeof saveData.updatedAt === 'number' && typeof saveData.world?.currentScene === 'string'
      && Number.isFinite(saveData.player?.position?.x) && Number.isFinite(saveData.player?.position?.y));
  }
  getSaveMetadata(slotId) {
    const storage = this.storage(); if (!storage || !SLOT_IDS.includes(slotId)) return null;
    try { const data = JSON.parse(storage.getItem(this.key(slotId))); return this.validateSave(data) ? data : null; } catch { return null; }
  }
  hasSave(slotId) { return Boolean(this.getSaveMetadata(slotId)); }
  getSaveSlots() {
    const storage = this.storage();
    return SLOT_IDS.map((slotId) => {
      const save = this.getSaveMetadata(slotId);
      let invalid = false;
      try { invalid = Boolean(storage?.getItem(this.key(slotId))) && !save; } catch { invalid = false; }
      return { slotId, save, invalid };
    });
  }
  getLatestSave() { return this.getSaveSlots().map((entry) => entry.save).filter(Boolean).sort((a, b) => b.updatedAt - a.updatedAt)[0] || null; }
  createNewSave(slotId) { if (!SLOT_IDS.includes(slotId)) return false; this.stateManager.startNewGame(slotId); return this.saveGame(slotId); }
  saveGame(slotId = this.stateManager.getActiveSlotId()) {
    if (!SLOT_IDS.includes(slotId)) return false;
    const storage = this.storage(); if (!storage) return false;
    const data = this.stateManager.prepareSaveData(); data.slotId = slotId; data.version = SAVE_VERSION;
    try { storage.setItem(this.key(slotId), JSON.stringify(data)); this.stateManager.setActiveSlot(slotId); return true; } catch { return false; }
  }
  loadGame(slotId) { const data = this.getSaveMetadata(slotId); if (!data) return null; this.stateManager.restore(data); return data; }
  deleteSave(slotId) { const storage = this.storage(); if (!storage || !SLOT_IDS.includes(slotId)) return false; try { if (storage.getItem(this.key(slotId)) === null) return false; storage.removeItem(this.key(slotId)); return true; } catch { return false; } }
  getSettings() {
    const defaults = { musicVolume: 0.8, sfxVolume: 0.8, fullscreen: false, reducedMotion: false };
    try {
      const stored = JSON.parse(this.storage()?.getItem(SETTINGS_KEY) || '{}');
      return { ...defaults, ...(stored && typeof stored === 'object' ? stored : {}) };
    } catch { return defaults; }
  }
  saveSettings(settings) {
    const storage = this.storage();
    if (!storage || !settings || typeof settings !== 'object') return false;
    try {
      const current = this.getSettings();
      storage.setItem(SETTINGS_KEY, JSON.stringify({ ...current, ...settings }));
      return true;
    } catch { return false; }
  }
}

export const saveManager = new SaveManager();
