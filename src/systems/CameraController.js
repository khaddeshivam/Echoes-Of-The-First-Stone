import { GAME_CONFIG } from '../config/GameSettings.js';

/** Shared camera follow behaviour with per-scene world bounds. */
export class CameraController {
  constructor(scene, target, options = {}) {
    if (!scene?.cameras?.main || !target) {
      throw new Error('CameraController requires a Phaser scene and a follow target.');
    }

    const {
      worldWidth = GAME_CONFIG.world.width,
      worldHeight = GAME_CONFIG.world.height,
      ...cameraOptions
    } = options;

    this.scene = scene;
    this.camera = scene.cameras.main;
    this.target = target;
    this.settings = { ...GAME_CONFIG.camera, ...cameraOptions };

    this.camera.setBounds(0, 0, worldWidth, worldHeight);
    this.camera.setDeadzone(this.settings.deadzoneWidth, this.settings.deadzoneHeight);
    this.camera.startFollow(target, true, this.settings.lerpX, this.settings.lerpY);
    this.camera.setFollowOffset(0, 0);
  }

  update(direction = 0) {
    if (!this.camera) return;
    this.camera.setFollowOffset(direction * this.settings.lookAhead, 0);
  }

  destroy() {
    this.camera?.stopFollow();
    this.scene = null;
    this.target = null;
    this.camera = null;
  }
}
