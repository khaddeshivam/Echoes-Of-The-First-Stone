/** Coordinates short, non-interactive scenes without a full cutscene framework. */
export class CinematicController {
  constructor(scene, setControlsLocked) {
    this.scene = scene;
    this.setControlsLocked = setControlsLocked;
    this.active = false;
  }

  playEscape({ mica, destinationX, onComplete }) {
    if (this.active) return false;
    this.active = true;
    this.setControlsLocked(true);
    this.scene.cameras.main.pan(destinationX, 500, 900, 'Sine.easeInOut');
    this.scene.tweens.add({
      targets: [mica.sprite, mica.label],
      x: destinationX - 45,
      duration: 900,
      ease: 'Sine.easeInOut',
      onComplete: () => this.scene.time.delayedCall(450, () => {
        this.active = false;
        onComplete?.();
      }),
    });
    return true;
  }
}
