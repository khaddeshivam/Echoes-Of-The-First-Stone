import { GAME_CONFIG } from '../config/GameSettings.js';

export class CameraController {
  constructor(scene, target, options = {}) {
    this.scene = scene;
    this.camera = scene.cameras.main;
    this.target = target;
    this.settings = { ...GAME_CONFIG.camera, ...options };
    this.camera.setBounds(0, 0, GAME_CONFIG.world.width, GAME_CONFIG.world.height);
    this.camera.setDeadzone(this.settings.deadzoneWidth, this.settings.deadzoneHeight);
    this.camera.startFollow(target, true, this.settings.lerpX, this.settings.lerpY);
    this.camera.setFollowOffset(0, 0);
  }

  update(direction = 0) {
    const lookAhead = -direction * this.settings.lookAhead;
    this.camera.setFollowOffset(lookAhead, 0);
  }

  destroy() {
    this.camera.stopFollow();
    this.scene = null;
    this.target = null;
  }
}
