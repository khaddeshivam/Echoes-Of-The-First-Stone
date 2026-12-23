/** Compact, code-native character sprites that stay crisp at every Phaser scale. */
export function ensureCharacterTextures(scene) {
  createCharacterSet(scene, 'kern', { shell: 0x26343b, body: 0x75858b, accent: 0xb8c8c2, legs: 0x43545a, eye: 0xe8c675 });
  createCharacterSet(scene, 'mica', { shell: 0x382a42, body: 0xb27699, accent: 0xe2b8ca, legs: 0x64445e, eye: 0xf3d487 });
}

function createCharacterSet(scene, key, palette) {
  ['idle', 'walk', 'jump'].forEach((pose) => {
    const textureKey = `${key}-${pose}`;
    if (scene.textures.exists(textureKey)) return;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const jump = pose === 'jump'; const walk = pose === 'walk';
    const y = jump ? 7 : 4;
    g.fillStyle(0x142126, 0.45); g.fillEllipse(24, 52, jump ? 21 : 28, 5);
    g.fillStyle(palette.shell, 1); g.fillRoundedRect(8, y, 32, 42, 8);
    g.fillStyle(palette.body, 1); g.fillRoundedRect(11, y + 4, 26, 28, 6);
    g.fillStyle(palette.accent, 1); g.fillRect(15, y + 7, 18, 4); g.fillRect(12, y + 27, 24, 3);
    g.fillStyle(0x1c252b, 1); g.fillRect(16, y + 16, 4, 3); g.fillRect(29, y + 16, 4, 3);
    g.fillStyle(palette.eye, 1); g.fillRect(17, y + 16, 2, 2); g.fillRect(30, y + 16, 2, 2);
    g.fillStyle(palette.legs, 1);
    if (jump) { g.fillRect(10, y + 36, 11, 6); g.fillRect(29, y + 32, 11, 6); }
    else if (walk) { g.fillRect(10, y + 35, 10, 11); g.fillRect(29, y + 38, 10, 8); }
    else { g.fillRect(10, y + 35, 10, 9); g.fillRect(29, y + 35, 10, 9); }
    g.generateTexture(textureKey, 48, 56); g.destroy();
  });
}

export function updateCharacterVisual(sprite, key) {
  if (!sprite?.body?.enable) return;
  const body = sprite.body;
  const pose = !body.blocked.down ? 'jump' : Math.abs(body.velocity.x) > 8 ? 'walk' : 'idle';
  const textureKey = `${key}-${pose}`;
  if (sprite.texture?.key !== textureKey) sprite.setTexture(textureKey);
}
