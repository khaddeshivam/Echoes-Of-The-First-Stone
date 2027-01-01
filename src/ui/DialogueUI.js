import { UI } from './UITokens.js';

/** Camera-fixed dialogue panel. Portraits are shown only when the scene has real character sheets. */
export class DialogueUI {
  constructor(scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(UI.depth.dialogue).setVisible(false);
    const panel = scene.add.rectangle(640, 568, 1192, 218, UI.color.panel, 0.98)
      .setStrokeStyle(2, UI.color.border, 0.98);
    const topRule = scene.add.rectangle(640, 459, 1148, 3, UI.color.gold, 0.95);
    const portraitPlate = scene.add.rectangle(105, 565, 118, 154, UI.color.panelRaised, 1).setStrokeStyle(1, UI.color.border);
    this.portrait = null;
    this.speakerMarker = scene.add.circle(105, 548, 29, UI.color.panelHover).setStrokeStyle(2, UI.color.teal);
    this.speakerInitial = scene.add.text(105, 548, '?', { fontFamily: 'Georgia, serif', fontSize: '25px', color: UI.hex.goldSoft }).setOrigin(0.5);
    const namePlate = scene.add.rectangle(245, 486, 230, 36, UI.color.gold, 1);
    this.nameText = scene.add.text(245, 486, '', {
      fontFamily: 'monospace', fontSize: '17px', fontStyle: 'bold', color: '#151b20', letterSpacing: 0.5,
    }).setOrigin(0.5);
    this.dialogueText = scene.add.text(180, 526, '', {
      fontFamily: 'sans-serif', fontSize: '20px', color: UI.hex.text,
      wordWrap: { width: 990 }, maxLines: 4, lineSpacing: 7,
    });
    this.advanceKey = scene.add.rectangle(1100, 645, 34, 27, UI.color.gold).setStrokeStyle(1, UI.color.goldSoft);
    this.advanceKeyText = scene.add.text(1100, 645, 'E', { fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: UI.hex.ink }).setOrigin(0.5);
    this.advanceText = scene.add.text(1128, 645, 'NEXT', { fontFamily: 'monospace', fontSize: '12px', color: UI.hex.teal }).setOrigin(0, 0.5);

    this.container.add([panel, topRule, portraitPlate, this.speakerMarker, this.speakerInitial,
      namePlate, this.nameText, this.dialogueText, this.advanceKey, this.advanceKeyText, this.advanceText]);
    this.scene.events?.once('shutdown', this.destroy, this);
  }

  show(line, isLastLine) {
    if (!line || !this.container?.active) return false;
    const speaker = String(line.speaker || 'UNKNOWN');
    this.nameText.setText(speaker.toUpperCase());
    this.speakerInitial.setText(speaker.trim().charAt(0).toUpperCase() || '?');
    this.dialogueText.setText(String(line.text || ''));
    this.advanceText.setText(isLastLine ? 'CLOSE' : 'NEXT');

    const normalized = speaker.toLowerCase();
    const textureKey = normalized.includes('mica') ? 'mica-sheet' : (normalized.includes('kern') ? 'kern-sheet' : null);
    if (textureKey && this.scene?.textures?.exists(textureKey)) {
      if (!this.portrait) {
        this.portrait = this.scene.add.sprite(105, 582, textureKey, 0).setScale(1.45);
        this.container.addAt(this.portrait, 3);
      } else {
        this.portrait.setTexture(textureKey, 0).setVisible(true).setScale(1.45);
      }
      this.speakerMarker.setVisible(false);
      this.speakerInitial.setVisible(false);
    } else {
      this.portrait?.setVisible(false);
      this.speakerMarker.setVisible(true);
      this.speakerInitial.setVisible(true);
    }
    this.container.setVisible(true);
    return true;
  }

  hide() { this.container?.setVisible(false); }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.container?.destroy(true);
    this.container = null;
    this.scene = null;
  }
}
