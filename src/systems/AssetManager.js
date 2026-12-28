import { ensureCharacterTextures } from './PixelArtVisuals.js';

/**
 * Small procedural fallback asset pack.
 * Replace these generated textures with approved sprite sheets / tilesets as
 * the art pipeline is completed. Gameplay code should depend on texture keys,
 * not on how the textures are produced.
 */
export class AssetManager {
  static createFallbackTextures(scene) {
    // Pose textures are interim visual fallbacks; final authored sheets are
    // loaded through CharacterAnimationRegistry when those assets are approved.
    ensureCharacterTextures(scene);
    this.createKern(scene);
    this.createGround(scene);
    this.createPlatform(scene);
    this.createBarrel(scene);
    this.createLamp(scene);
    this.createMineCart(scene);
  }

  static createKern(scene) {
    if (scene.textures.exists('kern')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });

    // Layered rock silhouette with a few pixel-like facets. This is a temporary
    // in-code placeholder, not a replacement for the final character sprites.
    g.fillStyle(0x171d22, 1);
    g.fillRoundedRect(4, 3, 34, 43, 8);
    g.fillStyle(0x687477, 1);
    g.fillRoundedRect(7, 3, 28, 38, 7);
    g.fillStyle(0x87918c, 1);
    g.fillRect(12, 6, 13, 5);
    g.fillRect(9, 13, 7, 7);
    g.fillRect(25, 10, 8, 8);
    g.fillStyle(0x4d5a5c, 1);
    g.fillRect(8, 25, 24, 8);
    g.fillRect(11, 37, 8, 8);
    g.fillRect(23, 37, 8, 8);
    g.fillStyle(0x252b2d, 1);
    g.fillRect(13, 17, 4, 4);
    g.fillRect(25, 17, 4, 4);
    g.fillStyle(0xe7c276, 1);
    g.fillRect(14, 18, 2, 2);
    g.fillRect(26, 18, 2, 2);
    g.fillStyle(0x343d40, 1);
    g.fillRect(18, 27, 5, 2);
    g.generateTexture('kern', 42, 48);
    g.destroy();
  }

  static createGround(scene) {
    if (scene.textures.exists('ground-tile')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x20282d, 1);
    g.fillRect(0, 0, 64, 48);
    g.fillStyle(0x58605a, 1);
    g.fillRect(0, 0, 64, 5);
    g.fillStyle(0x394246, 1);
    g.fillRect(0, 6, 64, 5);
    g.fillStyle(0x2b3438, 1);
    g.fillRect(0, 12, 64, 36);
    g.fillStyle(0x687069, 1);
    g.fillRect(7, 16, 13, 3);
    g.fillRect(39, 28, 16, 3);
    g.fillRect(25, 39, 8, 2);
    g.fillStyle(0x171e23, 1);
    g.fillRect(0, 44, 64, 4);
    g.generateTexture('ground-tile', 64, 48);
    g.destroy();
  }

  static createPlatform(scene) {
    if (scene.textures.exists('platform-tile')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x20282d, 1);
    g.fillRoundedRect(0, 3, 64, 21, 3);
    g.fillStyle(0x858577, 1);
    g.fillRect(2, 2, 60, 5);
    g.fillStyle(0x545d59, 1);
    g.fillRect(4, 8, 56, 4);
    g.fillStyle(0x313b3e, 1);
    g.fillRect(4, 13, 56, 8);
    g.fillStyle(0x899083, 1);
    g.fillRect(12, 15, 9, 2);
    g.fillRect(43, 18, 10, 2);
    g.generateTexture('platform-tile', 64, 24);
    g.destroy();
  }

  static createBarrel(scene) {
    if (scene.textures.exists('barrel')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x211f1b, 1);
    g.fillRoundedRect(3, 2, 30, 42, 5);
    g.fillStyle(0x77563c, 1);
    g.fillRoundedRect(5, 3, 26, 38, 4);
    g.fillStyle(0x9a7852, 1);
    g.fillRect(7, 5, 5, 33);
    g.fillRect(23, 7, 3, 28);
    g.fillStyle(0x353638, 1);
    g.fillRect(3, 12, 30, 4);
    g.fillRect(3, 29, 30, 4);
    g.fillStyle(0xb08b5a, 1);
    g.fillRect(5, 11, 26, 2);
    g.fillRect(5, 28, 26, 2);
    g.generateTexture('barrel', 36, 46);
    g.destroy();
  }

  static createLamp(scene) {
    if (scene.textures.exists('yard-lamp')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x171f24, 1);
    g.fillRect(13, 12, 6, 74);
    g.fillRect(7, 82, 18, 5);
    g.fillStyle(0x59615c, 1);
    g.fillRect(14, 13, 3, 67);
    g.fillStyle(0x2b3336, 1);
    g.fillRect(5, 6, 22, 16);
    g.fillStyle(0xc18b48, 1);
    g.fillRect(8, 9, 16, 10);
    g.fillStyle(0xf0c779, 1);
    g.fillRect(11, 11, 10, 6);
    g.generateTexture('yard-lamp', 32, 90);
    g.destroy();
  }

  static createMineCart(scene) {
    if (scene.textures.exists('mine-cart')) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x171d21, 1);
    g.fillRoundedRect(7, 7, 88, 34, 4);
    g.fillStyle(0x4d5c5d, 1);
    g.fillRoundedRect(10, 5, 82, 29, 4);
    g.fillStyle(0x858477, 1);
    g.fillRect(14, 8, 74, 4);
    g.fillStyle(0x303b3e, 1);
    g.fillRect(14, 16, 74, 14);
    g.fillStyle(0x252a2b, 1);
    g.fillCircle(25, 43, 7);
    g.fillCircle(77, 43, 7);
    g.fillStyle(0x9a875f, 1);
    g.fillCircle(25, 43, 3);
    g.fillCircle(77, 43, 3);
    g.generateTexture('mine-cart', 102, 52);
    g.destroy();
  }
}
