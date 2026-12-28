/**
 * Optional authored character sprite-sheet pipeline for Phaser 3.90.
 * Sheets are intentionally disabled until original, approved artwork exists.
 * Add the PNGs under public/assets/characters and enable their manifest entry.
 */
export const CHARACTER_SHEET_MANIFEST = Object.freeze({
  kern: Object.freeze({
    enabled: false,
    path: '/assets/characters/kern.png',
    textureKey: 'kern-sheet',
    frameWidth: 48,
    frameHeight: 64,
    columns: 8,
    animations: Object.freeze({
      idle: { row: 0, frames: 6, frameRate: 6, repeat: -1 },
      walk: { row: 1, frames: 8, frameRate: 10, repeat: -1 },
      jump: { row: 2, frames: 3, frameRate: 10, repeat: 0 },
      fall: { row: 3, frames: 2, frameRate: 6, repeat: -1 },
      land: { row: 4, frames: 3, frameRate: 12, repeat: 0 },
      interact: { row: 5, frames: 4, frameRate: 8, repeat: 0 },
    }),
  }),
  mica: Object.freeze({
    enabled: false,
    path: '/assets/characters/mica.png',
    textureKey: 'mica-sheet',
    frameWidth: 48,
    frameHeight: 64,
    columns: 8,
    animations: Object.freeze({
      idle: { row: 0, frames: 6, frameRate: 5, repeat: -1 },
      walk: { row: 1, frames: 8, frameRate: 9, repeat: -1 },
      jump: { row: 2, frames: 3, frameRate: 9, repeat: 0 },
      fall: { row: 3, frames: 2, frameRate: 6, repeat: -1 },
      land: { row: 4, frames: 3, frameRate: 10, repeat: 0 },
      observe: { row: 5, frames: 4, frameRate: 4, repeat: -1 },
      explore: { row: 6, frames: 6, frameRate: 7, repeat: -1 },
      react: { row: 7, frames: 4, frameRate: 10, repeat: 0 },
      rejoin: { row: 8, frames: 6, frameRate: 9, repeat: -1 },
      'dialogue-attentive': { row: 9, frames: 4, frameRate: 5, repeat: -1 },
      'dialogue-concerned': { row: 10, frames: 4, frameRate: 5, repeat: -1 },
      'dialogue-delighted': { row: 11, frames: 4, frameRate: 5, repeat: -1 },
    }),
  }),
});

/** Call from a Scene.preload(). Does nothing until a sheet is enabled. */
export function preloadCharacterSheets(scene, manifest = CHARACTER_SHEET_MANIFEST) {
  for (const definition of Object.values(manifest)) {
    if (!definition.enabled || scene.textures.exists(definition.textureKey)) continue;
    scene.load.spritesheet(definition.textureKey, definition.path, {
      frameWidth: definition.frameWidth,
      frameHeight: definition.frameHeight,
    });
  }
}

/**
 * Registers global Phaser animations once, and only when the complete expected
 * frame range is present. Returns a list of registered animation keys.
 */
export function registerCharacterAnimations(scene, manifest = CHARACTER_SHEET_MANIFEST) {
  const registered = [];

  for (const [character, definition] of Object.entries(manifest)) {
    if (!definition.enabled || !scene.textures.exists(definition.textureKey)) continue;

    for (const [state, config] of Object.entries(definition.animations)) {
      const key = `${character}-${state}`;
      if (scene.anims.exists(key)) continue;

      const start = config.row * definition.columns;
      const end = start + config.frames - 1;
      const frames = scene.anims.generateFrameNumbers(definition.textureKey, { start, end });
      if (frames.length !== config.frames) {
        console.warn(
          `[CharacterAnimationRegistry] Skipping ${key}: expected ${config.frames} frames, found ${frames.length}.`,
        );
        continue;
      }

      scene.anims.create({
        key,
        frames,
        frameRate: config.frameRate,
        repeat: config.repeat,
      });
      registered.push(key);
    }
  }

  return registered;
}

export function hasCharacterAnimation(scene, character, state) {
  return scene?.anims?.exists(`${character}-${state}`) ?? false;
}
