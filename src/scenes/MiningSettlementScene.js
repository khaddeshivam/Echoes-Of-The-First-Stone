import Phaser from 'phaser';

const WORLD_WIDTH = 2600;
const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const PLAYER_SPEED = 240;
const JUMP_SPEED = 470;

export class MiningSettlementScene extends Phaser.Scene {
  constructor() {
    super('MiningSettlementScene');
    this.player = null;
    this.keys = null;
    this.statusText = null;
    this.nearbyPrompt = null;
    this.hasShownWelcome = false;
  }

  create() {
    this.createTextures();
    this.createWorld();
    this.createPlayer();
    this.createHud();
    this.setupCamera();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.ground);

    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT,
      rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      upArrow: Phaser.Input.Keyboard.KeyCodes.UP,
    });

    this.showStatus('Find a way out of the work yard.');
  }

  createTextures() {
    if (this.textures.exists('kern')) return;

    const kern = this.make.graphics({ x: 0, y: 0, add: false });
    // A temporary stone-golem placeholder. We will replace this with proper art later.
    kern.fillStyle(0x262b31, 1);
    kern.fillRoundedRect(5, 2, 30, 40, 7);
    kern.fillStyle(0x7d8588, 1);
    kern.fillRoundedRect(7, 3, 26, 34, 6);
    kern.fillStyle(0x9ca3a0, 1);
    kern.fillRect(11, 5, 15, 5);
    kern.fillStyle(0x505a5d, 1);
    kern.fillRect(8, 22, 24, 4);
    kern.fillStyle(0x242a2e, 1);
    kern.fillRect(13, 16, 4, 3);
    kern.fillRect(24, 16, 4, 3);
    kern.fillStyle(0xe3bd72, 1);
    kern.fillRect(14, 16, 2, 2);
    kern.fillRect(25, 16, 2, 2);
    kern.fillStyle(0x596366, 1);
    kern.fillRect(9, 37, 9, 6);
    kern.fillRect(22, 37, 9, 6);
    kern.generateTexture('kern', 40, 46);
    kern.destroy();

    const ground = this.make.graphics({ x: 0, y: 0, add: false });
    ground.fillStyle(0x343b3d, 1);
    ground.fillRect(0, 0, 64, 48);
    ground.fillStyle(0x454d4c, 1);
    ground.fillRect(0, 0, 64, 5);
    ground.fillStyle(0x252c30, 1);
    ground.fillRect(0, 43, 64, 5);
    ground.fillStyle(0x59605a, 1);
    ground.fillRect(8, 13, 12, 3);
    ground.fillRect(39, 28, 17, 3);
    ground.generateTexture('ground-tile', 64, 48);
    ground.destroy();
  }

  createWorld() {
    // Distant rock silhouettes.
    this.add.rectangle(WORLD_WIDTH / 2, 280, WORLD_WIDTH, 560, 0x28343b).setDepth(-20);
    const ridge = this.add.graphics().setDepth(-19);
    ridge.fillStyle(0x35434a, 1);
    ridge.beginPath();
    ridge.moveTo(0, 450);
    ridge.lineTo(0, 300);
    ridge.lineTo(180, 230);
    ridge.lineTo(330, 340);
    ridge.lineTo(520, 205);
    ridge.lineTo(730, 330);
    ridge.lineTo(940, 215);
    ridge.lineTo(1160, 335);
    ridge.lineTo(1370, 220);
    ridge.lineTo(1580, 345);
    ridge.lineTo(1800, 235);
    ridge.lineTo(2050, 350);
    ridge.lineTo(2280, 205);
    ridge.lineTo(WORLD_WIDTH, 330);
    ridge.lineTo(WORLD_WIDTH, 560);
    ridge.closePath();
    ridge.fillPath();

    // Atmospheric lights in the far background.
    for (let i = 0; i < 22; i += 1) {
      const x = 70 + i * 118;
      const y = 95 + ((i * 47) % 180);
      this.add.circle(x, y, 2, 0xd4b77d, 0.45).setDepth(-18);
    }

    // Ground and collision platforms.
    this.ground = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_WIDTH; x += 64) {
      this.ground.create(x + 32, 664, 'ground-tile').refreshBody();
    }
    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(420, 540, 210, 24);
    this.addPlatform(770, 455, 190, 24);
    this.addPlatform(1120, 555, 250, 24);
    this.addPlatform(1510, 475, 180, 24);
    this.addPlatform(1870, 535, 230, 24);

    this.createWorkBuildings();
    this.createEnvironmentDetails();
  }

  addPlatform(x, y, width, height) {
    const platform = this.add.rectangle(x, y, width, height, 0x535b59);
    platform.setStrokeStyle(3, 0x252d31);
    this.physics.add.existing(platform, true);
    this.platforms.add(platform);
  }

  createWorkBuildings() {
    // Left-side gate and a simple mine structure establish the work-yard setting.
    this.add.rectangle(165, 490, 26, 350, 0x252d31).setDepth(-2);
    this.add.rectangle(325, 490, 26, 350, 0x252d31).setDepth(-2);
    this.add.rectangle(245, 325, 190, 28, 0x59605a).setDepth(-2);
    this.add.rectangle(245, 340, 142, 8, 0x252d31).setDepth(-1);

    this.add.rectangle(900, 390, 280, 185, 0x303a3e).setDepth(-3);
    this.add.triangle(900, 285, 0, 100, 140, 0, 280, 100, 0x20292e).setDepth(-3);
    this.add.rectangle(900, 422, 74, 120, 0x151d22).setDepth(-2);
    this.add.rectangle(900, 422, 56, 104, 0x090f14).setDepth(-1);
    this.add.rectangle(1020, 360, 22, 74, 0x495451).setDepth(-2);

    this.add.rectangle(2100, 495, 300, 310, 0x2b3539).setDepth(-4);
    this.add.triangle(2100, 315, 0, 180, 150, 0, 300, 180, 0x20292e).setDepth(-4);
    this.add.rectangle(2100, 540, 82, 220, 0x141c21).setDepth(-3);
  }

  createEnvironmentDetails() {
    // Barrels, ore carts and lamps are intentionally simple placeholders.
    const barrelXs = [560, 615, 1320, 1360, 1720, 1770, 2310];
    barrelXs.forEach((x, index) => {
      const y = index % 2 === 0 ? 625 : 620;
      this.add.rectangle(x, y, 30, 42, 0x66523e).setStrokeStyle(3, 0x272d2e);
      this.add.rectangle(x, y - 11, 32, 5, 0x9c8057);
      this.add.rectangle(x, y + 9, 32, 5, 0x9c8057);
    });

    // Work-yard lamp posts.
    [720, 1190, 1635, 2210].forEach((x) => {
      this.add.rectangle(x, 520, 8, 275, 0x252d31);
      this.add.rectangle(x, 385, 22, 15, 0xc69b58);
      this.add.circle(x, 397, 22, 0xd99d4d, 0.12);
    });

    // A mine-cart track hints at the settlement's industrial purpose.
    this.add.rectangle(1510, 646, 770, 8, 0x242b30);
    for (let x = 1150; x < 1900; x += 54) {
      this.add.rectangle(x, 646, 8, 22, 0x665c4b);
    }

    // Signpost: the first interaction point we will implement in the next step.
    this.add.rectangle(350, 570, 8, 170, 0x493d31);
    this.add.rectangle(390, 535, 100, 42, 0x806847).setStrokeStyle(3, 0x312a25);
    this.add.text(390, 535, 'WORK YARD', {
      fontFamily: 'monospace', fontSize: '13px', color: '#f1d7a1',
      align: 'center', fontStyle: 'bold',
    }).setOrigin(0.5);
  }

  createPlayer() {
    this.player = this.physics.add.sprite(230, 590, 'kern');
    this.player.setDepth(5);
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);
    this.player.body.setSize(25, 38);
    this.player.body.setOffset(7, 6);
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 34, VIEW_WIDTH, 68, 0x111820, 0.88)
      .setScrollFactor(0).setDepth(50);
    this.add.text(28, 17, 'ECHOES OF THE FIRST STONE', {
      fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad',
      fontStyle: 'bold', letterSpacing: 2,
    }).setScrollFactor(0).setDepth(51);
    this.add.text(29, 43, 'CHAPTER 01  /  THE WORK YARD  /  PROTOTYPE', {
      fontFamily: 'monospace', fontSize: '10px', color: '#91a0a4',
      letterSpacing: 1,
    }).setScrollFactor(0).setDepth(51);

    this.statusText = this.add.text(28, VIEW_HEIGHT - 42, '', {
      fontFamily: 'monospace', fontSize: '14px', color: '#f0dfbd',
      backgroundColor: '#111820cc', padding: { x: 12, y: 8 },
    }).setScrollFactor(0).setDepth(51);

    this.add.text(VIEW_WIDTH - 24, VIEW_HEIGHT - 35, 'A / D or ← / →  MOVE     SPACE  JUMP', {
      fontFamily: 'monospace', fontSize: '11px', color: '#b7c0bd',
      backgroundColor: '#111820cc', padding: { x: 10, y: 8 },
    }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(51);
  }

  setupCamera() {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    this.cameras.main.setDeadzone(260, 100);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
  }

  update() {
    if (!this.player || !this.keys) return;

    const left = this.keys.left.isDown || this.keys.leftArrow.isDown;
    const right = this.keys.right.isDown || this.keys.rightArrow.isDown;
    let direction = 0;
    if (left) direction -= 1;
    if (right) direction += 1;

    this.player.setVelocityX(direction * PLAYER_SPEED);
    if (direction < 0) this.player.setFlipX(true);
    if (direction > 0) this.player.setFlipX(false);

    const jumpPressed = Phaser.Input.Keyboard.JustDown(this.keys.jump)
      || Phaser.Input.Keyboard.JustDown(this.keys.upArrow);
    if (jumpPressed && this.player.body.blocked.down) {
      this.player.setVelocityY(-JUMP_SPEED);
    }

    if (!this.hasShownWelcome && this.player.x > 390) {
      this.hasShownWelcome = true;
      this.showStatus('The work yard stretches farther than you expected. Keep exploring.');
    }
  }

  showStatus(message) {
    this.statusText.setText(message);
  }
}
