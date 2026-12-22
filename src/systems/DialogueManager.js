import { DialogueUI } from '../ui/DialogueUI.js';

/** Owns one camera-fixed dialogue UI and the state of the active conversation. */
export class DialogueManager {
  constructor(scene, onStateChange = () => {}) {
    this.ui = new DialogueUI(scene);
    this.onStateChange = onStateChange;
    this.dialogueId = null;
    this.dialogueData = [];
    this.currentIndex = 0;
    this.onComplete = null;
  }

  startDialogue(dialogueId, dialogueData, onComplete) {
    if (this.isDialogueActive() || !this.isValidDialogue(dialogueData)) return false;
    this.dialogueId = dialogueId;
    this.dialogueData = dialogueData;
    this.currentIndex = 0;
    this.onComplete = onComplete;
    this.onStateChange(true);
    this.showDialogueLine(0);
    return true;
  }

  showDialogueLine(index) {
    if (!this.isDialogueActive() || index < 0 || index >= this.dialogueData.length) return false;
    this.currentIndex = index;
    this.ui.show(this.dialogueData[index], index === this.dialogueData.length - 1);
    return true;
  }

  advanceDialogue() {
    if (!this.isDialogueActive()) return false;
    if (this.currentIndex < this.dialogueData.length - 1) return this.showDialogueLine(this.currentIndex + 1);
    this.endDialogue();
    return true;
  }

  endDialogue() {
    if (!this.isDialogueActive()) return false;
    const completedDialogueId = this.dialogueId;
    const onComplete = this.onComplete;
    this.ui.hide();
    this.dialogueId = null;
    this.dialogueData = [];
    this.currentIndex = 0;
    this.onComplete = null;
    this.onStateChange(false);
    onComplete?.(completedDialogueId);
    return true;
  }

  isDialogueActive() { return this.dialogueId !== null; }

  destroy() {
    // Scene shutdown is not a player-completed dialogue. Do not fire callbacks
    // that might mutate a scene which is already being removed.
    this.ui.hide();
    this.dialogueId = null;
    this.dialogueData = [];
    this.onComplete = null;
    this.ui.destroy();
  }

  isValidDialogue(dialogueData) {
    return Array.isArray(dialogueData) && dialogueData.length > 0
      && dialogueData.every((line) => typeof line?.speaker === 'string' && typeof line?.text === 'string');
  }
}
