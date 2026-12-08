/** Prevents overlapping fades and scene starts. */
export class SceneTransitionSystem {
  constructor(scene) {
    this.scene = scene;
    this.transitioning = false;
  }

  transitionTo(sceneKey, data = {}) {
    if (this.transitioning) return false;
    this.transitioning = true;
    this.scene.cameras.main.fadeOut(700, 7, 11, 15);
    this.scene.cameras.main.once('camerafadeoutcomplete', () => this.scene.scene.start(sceneKey, data));
    return true;
  }
}
