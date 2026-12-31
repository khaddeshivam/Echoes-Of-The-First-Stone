import { DialogueUI } from '../ui/DialogueUI.js';

/** Owns one scene-local dialogue UI and guarantees a single active conversation. */
export class DialogueManager {
  constructor(scene, onStateChange = () => {}) {
    this.scene = scene;
    this.ui = new DialogueUI(scene);
    this.onStateChange = onStateChange;
    this.dialogueId = null;
    this.dialogueData = [];
    this.currentIndex = 0;
    this.onComplete = null;
    this.destroyed = false;
    this.ending = false;
  }

  startDialogue(dialogueId, dialogueData, onComplete = null) {
    if (this.destroyed || this.isDialogueActive() || !this.isValidDialogue(dialogueData)) return false;
    this.dialogueId = String(dialogueId || 'conversation');
    this.dialogueData = dialogueData;
    this.currentIndex = 0;
    this.onComplete = typeof onComplete === 'function' ? onComplete : null;
    this.setActiveState(true);
    this.showDialogueLine(0);
    this.scene?.events?.emit('game:dialogue-started', { dialogueId: this.dialogueId });
    return true;
  }

  showDialogueLine(index) {
    if (!this.isDialogueActive() || index < 0 || index >= this.dialogueData.length) return false;
    this.currentIndex = index;
    this.ui.show(this.dialogueData[index], index === this.dialogueData.length - 1);
    this.scene?.events?.emit('game:dialogue-line', {
      dialogueId: this.dialogueId,
      index,
      line: this.dialogueData[index],
      isLastLine: index === this.dialogueData.length - 1,
    });
    return true;
  }

  advanceDialogue() {
    if (!this.isDialogueActive() || this.ending) return false;
    if (this.currentIndex < this.dialogueData.length - 1) {
      return this.showDialogueLine(this.currentIndex + 1);
    }
    return this.endDialogue();
  }

  endDialogue() {
    if (!this.isDialogueActive() || this.ending) return false;
    this.ending = true;
    const completedDialogueId = this.dialogueId;
    const onComplete = this.onComplete;

    this.dialogueId = null;
    this.dialogueData = [];
    this.currentIndex = 0;
    this.onComplete = null;
    this.ui.hide();
    this.setActiveState(false);
    this.scene?.events?.emit('game:dialogue-ended', { dialogueId: completedDialogueId });

    try {
      onComplete?.(completedDialogueId);
    } catch (error) {
      console.error(`[DialogueManager] Completion callback failed for \"${completedDialogueId}\".`, error);
      this.scene?.events?.emit('game:dialogue-error', { dialogueId: completedDialogueId, error });
    } finally {
      this.ending = false;
    }
    return true;
  }

  setActiveState(active) {
    try {
      this.onStateChange(Boolean(active));
    } catch (error) {
      console.error('[DialogueManager] State-change callback failed.', error);
    }
  }

  isDialogueActive() { return this.dialogueId !== null; }
  getCurrentLine() { return this.dialogueData[this.currentIndex] ?? null; }

  destroy() {
    if (this.destroyed) return;
    const wasActive = this.isDialogueActive();
    this.destroyed = true;
    this.ui.hide();
    this.dialogueId = null;
    this.dialogueData = [];
    this.currentIndex = 0;
    this.onComplete = null;
    if (wasActive) this.setActiveState(false);
    this.ui.destroy();
    this.scene = null;
  }

  isValidDialogue(dialogueData) {
    return Array.isArray(dialogueData) && dialogueData.length > 0
      && dialogueData.every((line) => typeof line?.speaker === 'string'
        && typeof line?.text === 'string' && line.text.trim().length > 0);
  }
}
