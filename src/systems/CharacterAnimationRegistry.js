/**
 * Registers the authored 48x64 Kern and Mica sprite sheets for Phaser 3.90.
 * Frame ranges are kept in sync with public/assets/characters/*.json metadata.
 */
export function preloadCharacterSheets(scene) {
  const base = `${import.meta.env.BASE_URL}assets/characters/`;
  if (!scene.textures.exists('kern-sheet')) {
    scene.load.spritesheet('kern-sheet', `${base}kern.png`, { frameWidth: 48, frameHeight: 64 });
  }
  if (!scene.textures.exists('mica-sheet')) {
    scene.load.spritesheet('mica-sheet', `${base}mica.png`, { frameWidth: 48, frameHeight: 64 });
  }
}

function register(scene, key, texture, start, end, frameRate, repeat = 0) {
  if (scene.anims.exists(key) || !scene.textures.exists(texture)) return;
  scene.anims.create({
    key,
    frames: scene.anims.generateFrameNumbers(texture, { start, end }),
    frameRate,
    repeat,
  });
}

export function registerCharacterAnimations(scene) {
  const kern = [
    ['kern-idle', 0, 5, 7, -1],
    ['kern-walk', 6, 13, 10, -1],
    ['kern-jump-start', 14, 15, 12, 0],
    ['kern-rise', 16, 17, 8, -1],
    ['kern-fall', 18, 19, 8, -1],
    ['kern-land', 20, 21, 10, 0],
    ['kern-interact', 22, 25, 9, 0],
    ['kern-hurt', 26, 28, 8, 0],
    ['kern-dialogue', 29, 31, 6, -1],
  ];
  const mica = [
    ['mica-idle', 0, 5, 7, -1],
    ['mica-walk', 6, 13, 9, -1],
    ['mica-jump-fall', 14, 16, 8, -1],
    ['mica-land', 17, 18, 8, 0],
    ['mica-observe', 19, 22, 6, -1],
    ['mica-explore', 23, 26, 9, -1],
    ['mica-attentive', 27, 29, 6, -1],
    ['mica-concerned', 30, 32, 6, -1],
    ['mica-delight', 33, 35, 7, 0],
    ['mica-waiting', 36, 39, 5, -1],
    ['mica-rejoin', 40, 43, 11, -1],
  ];
  kern.forEach(([key, start, end, fps, repeat]) => register(scene, key, 'kern-sheet', start, end, fps, repeat));
  mica.forEach(([key, start, end, fps, repeat]) => register(scene, key, 'mica-sheet', start, end, fps, repeat));
}
