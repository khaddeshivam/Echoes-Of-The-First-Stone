import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/GameSettings.js';
import { AssetManager } from '../systems/AssetManager.js';
import { PlayerController } from '../systems/PlayerController.js';
import { PlayerAnimationController } from '../systems/PlayerAnimationController.js';
import { CameraController } from '../systems/CameraController.js';
import { InteractionManager } from '../systems/InteractionManager.js';
import { NotificationFeed } from '../ui/NotificationFeed.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { preloadCharacterSheets, registerCharacterAnimations } from '../systems/CharacterAnimationRegistry.js';

const { width: VIEW_WIDTH, height: VIEW_HEIGHT } = GAME_CONFIG;
const { width: WORLD_WIDTH } = GAME_CONFIG.world;

export class MiningSettlementScene extends Phaser.Scene {
  constructor() {
    super('MiningSettlementScene');
    this.player = null;
    this.playerController = null;
    this.animationController = null;
    this.cameraController = null;
    this.interactionManager = null;
    this.statusText = null;
    this.statusBackground = null;
    this.hasShownWelcome = false;
    this.statusTween = null;
  }

  preload() {
    preloadCharacterSheets(this);
  }

  create() {
    registerCharacterAnimations(this);
    AssetManager.createFallbackTextures(this);
    this.createWorld();
    this.createPlayer();
    if (this.scene.settings.data?.loaded) gameState.applyPosition(this.player);
    this.createHud();
    this.notificationFeed = new NotificationFeed(this);
    this.createInteractionSystem();
    this.setupCamera();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.player, this.ground);

    this.pauseMenu = new PauseMenu(this, {
      onSave: () => this.saveProgress(),
      onReturnToMenu: () => this.returnToMenu(),
      onSettings: () => this.openSettings(),
      onStateChange: (active) => {
        this.playerController?.setEnabled(!active);
        if (active) this.interactionManager?.clearActiveTarget(true);
      },
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.showStatus('Explore the work yard. Approach the sign and press E.');
  }

  createWorld() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);

    // Sky and distant silhouettes are intentionally kept separate so they can
    // later be replaced by authored parallax artwork without changing physics.
    this.add.rectangle(WORLD_WIDTH / 2, 280, WORLD_WIDTH, 560, 0x202d38)
      .setDepth(-30);
    this.add.rectangle(WORLD_WIDTH / 2, 535, WORLD_WIDTH, 210, 0x2c393d)
      .setDepth(-29);

    const farRidge = this.add.graphics().setDepth(-28).setScrollFactor(0.24, 1);
    farRidge.fillStyle(0x34434b, 1);
    farRidge.beginPath();
    farRidge.moveTo(0, 470);
    farRidge.lineTo(0, 320);
    farRidge.lineTo(210, 250);
    farRidge.lineTo(410, 360);
    farRidge.lineTo(650, 220);
    farRidge.lineTo(875, 355);
    farRidge.lineTo(1090, 255);
    farRidge.lineTo(1330, 370);
    farRidge.lineTo(1580, 220);
    farRidge.lineTo(1810, 350);
    farRidge.lineTo(2050, 250);
    farRidge.lineTo(2290, 360);
    farRidge.lineTo(WORLD_WIDTH, 285);
    farRidge.lineTo(WORLD_WIDTH, 570);
    farRidge.closePath();
    farRidge.fillPath();

    const nearRidge = this.add.graphics().setDepth(-27).setScrollFactor(0.42, 1);
    nearRidge.fillStyle(0x29363b, 0.96);
    nearRidge.beginPath();
    nearRidge.moveTo(0, 550);
    nearRidge.lineTo(0, 405);
    nearRidge.lineTo(160, 345);
    nearRidge.lineTo(350, 440);
    nearRidge.lineTo(560, 325);
    nearRidge.lineTo(760, 440);
    nearRidge.lineTo(965, 345);
    nearRidge.lineTo(1175, 455);
    nearRidge.lineTo(1400, 340);
    nearRidge.lineTo(1600, 455);
    nearRidge.lineTo(1815, 355);
    nearRidge.lineTo(2030, 455);
    nearRidge.lineTo(2240, 350);
    nearRidge.lineTo(WORLD_WIDTH, 440);
    nearRidge.lineTo(WORLD_WIDTH, 570);
    nearRidge.closePath();
    nearRidge.fillPath();

    this.createDistantLights();
    this.createWorkBuildings();
    this.createEnvironmentDetails();

    this.ground = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_WIDTH; x += 64) {
      this.ground.create(x + 32, GAME_CONFIG.world.groundY, 'ground-tile').refreshBody();
    }

    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(420, 540, 210, 24);
    this.addPlatform(770, 455, 190, 24);
    this.addPlatform(1120, 555, 250, 24);
    this.addPlatform(1510, 475, 180, 24);
    this.addPlatform(1870, 535, 230, 24);
  }

  createDistantLights() {
    for (let i = 0; i < 24; i += 1) {
      const x = 70 + i * 108;
      const y = 100 + ((i * 43) % 170);
      this.add.circle(x, y, 2, 0xe2bd7c, 0.45).setDepth(-25);
    }
  }

  addPlatform(x, y, width, height) {
    const platform = this.add.tileSprite(x, y, width, height, 'platform-tile')
      .setDepth(2);
    this.physics.add.existing(platform, true);
    platform.body.setSize(width, height);
    this.platforms.add(platform);
    return platform;
  }

  createWorkBuildings() {
    // Border gate.
    this.add.rectangle(165, 490, 26, 350, 0x20292d).setDepth(-3);
    this.add.rectangle(325, 490, 26, 350, 0x20292d).setDepth(-3);
    this.add.rectangle(245, 325, 190, 28, 0x5e625b).setDepth(-3);
    this.add.rectangle(245, 340, 142, 8, 0x262e31).setDepth(-2);
    this.add.rectangle(245, 368, 8, 55, 0x786b55).setDepth(-2);

    // Main mine building and entry tunnel.
    this.add.rectangle(900, 390, 280, 185, 0x303b40).setDepth(-4);
    this.add.triangle(900, 285, 0, 100, 140, 0, 280, 100, 0x20292e).setDepth(-4);
    this.add.rectangle(900, 422, 74, 120, 0x151d22).setDepth(-3);
    this.add.rectangle(900, 422, 56, 104, 0x090f14).setDepth(-2);
    this.add.rectangle(1020, 360, 22, 74, 0x495451).setDepth(-3);
    this.add.rectangle(780, 357, 30, 55, 0x46514f).setDepth(-3);
    this.add.rectangle(780, 357, 20, 42, 0x1b2429).setDepth(-2);

    // Far extraction entrance.
    this.add.rectangle(2100, 495, 300, 310, 0x2b3539).setDepth(-5);
    this.add.triangle(2100, 315, 0, 180, 150, 0, 300, 180, 0x20292e).setDepth(-5);
    this.add.rectangle(2100, 540, 82, 220, 0x141c21).setDepth(-4);
    this.add.rectangle(2100, 540, 62, 195, 0x090f13).setDepth(-3);
  }

  createEnvironmentDetails() {
    const barrelPositions = [560, 615, 1320, 1360, 1720, 1770, 2310];
    barrelPositions.forEach((x, index) => {
      const barrel = this.add.image(x, index % 2 === 0 ? 632 : 627, 'barrel')
        .setOrigin(0.5, 1)
        .setDepth(3);
      barrel.setScale(0.92 + (index % 3) * 0.04);
    });

    [720, 1190, 1635, 2210].forEach((x) => {
      const glow = this.add.circle(x, 565, 48, 0xd79c51, 0.075).setDepth(-1);
      const lamp = this.add.image(x, 640, 'yard-lamp').setOrigin(0.5, 1).setDepth(4);
      lamp.setScale(0.92);
      this.tweens.add({
        targets: glow,
        alpha: { from: 0.045, to: 0.11 },
        scale: { from: 0.94, to: 1.08 },
        duration: 1900 + (x % 4) * 170,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });

    // Mine-cart track and cart.
    this.add.rectangle(1510, 646, 770, 8, 0x242b30).setDepth(1);
    this.add.rectangle(1510, 652, 770, 3, 0x76694f).setDepth(1);
    for (let x = 1150; x < 1900; x += 54) {
      this.add.rectangle(x, 646, 8, 22, 0x665c4b).setDepth(2);
    }
    this.add.image(1510, 618, 'mine-cart').setDepth(3);

    // Readable signpost. The invisible zone is the interaction target.
    this.add.rectangle(350, 570, 9, 170, 0x493d31).setDepth(3);
    this.add.rectangle(390, 535, 108, 47, 0x312b25).setDepth(3);
    this.add.rectangle(390, 535, 100, 39, 0x806847).setDepth(4);
    this.add.rectangle(390, 535, 91, 31, 0x6f593f).setDepth(4);
    this.add.text(390, 535, 'WORK YARD', {
      fontFamily: 'monospace',
      fontSize: '13px',
      color: '#f1d7a1',
      align: 'center',
      fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(5);
    this.signInteractionZone = this.add.zone(390, 535, 120, 80).setOrigin(0.5);
  }

  createPlayer() {
    this.player = this.physics.add.sprite(230, 590, 'kern-sheet').setOrigin(0.5, 1);
    this.player.setDepth(10);
    this.player.body.setSize(32, 48);
    this.player.body.setOffset(8, 16);
    this.playerController = new PlayerController(this, this.player);
    this.animationController = new PlayerAnimationController(this, this.player);
    this.animationController.update({ state: 'idle', direction: 1 });
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 38, VIEW_WIDTH, 76, 0x101820, 0.91)
      .setScrollFactor(0).setDepth(70);
    this.add.rectangle(VIEW_WIDTH / 2, 76, VIEW_WIDTH, 1, 0xc7a86d, 0.55)
      .setScrollFactor(0).setDepth(71);

    this.add.text(28, 16, 'ECHOES OF THE FIRST STONE', {
      fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad',
      fontStyle: 'bold', letterSpacing: 2,
    }).setScrollFactor(0).setDepth(72);
    this.add.text(29, 45, 'CHAPTER 01   /   THE WORK YARD', {
      fontFamily: 'monospace', fontSize: '10px', color: '#aab5b4',
      letterSpacing: 1,
    }).setScrollFactor(0).setDepth(72);

    const objectivePanel = this.add.rectangle(30, 98, 350, 58, 0x111920, 0.9)
      .setOrigin(0, 0).setStrokeStyle(1, 0x66716d, 0.65)
      .setScrollFactor(0).setDepth(70);
    this.add.text(46, 107, 'CURRENT OBJECTIVE', {
      fontFamily: 'monospace', fontSize: '9px', color: '#c8a76a',
      letterSpacing: 1.2,
    }).setScrollFactor(0).setDepth(72);
    this.add.text(46, 125, 'Explore the work yard', {
      fontFamily: 'monospace', fontSize: '13px', color: '#eee3cf',
    }).setScrollFactor(0).setDepth(72);
    objectivePanel.setAlpha(0.96);

    this.add.text(VIEW_WIDTH - 26, VIEW_HEIGHT - 25,
      'A / D  MOVE     SPACE / W  JUMP     E  INTERACT     ESC  PAUSE', {
        fontFamily: 'monospace', fontSize: '10px', color: '#c2cbc4',
        backgroundColor: '#111820dd', padding: { x: 11, y: 8 },
      }).setOrigin(1, 1).setScrollFactor(0).setDepth(72);

    this.statusBackground = this.add.rectangle(VIEW_WIDTH / 2, VIEW_HEIGHT - 105, 600, 42, 0x111820, 0.94)
      .setStrokeStyle(1, 0x8c7956, 0.7)
      .setScrollFactor(0).setDepth(80).setVisible(false);
    this.statusText = this.add.text(VIEW_WIDTH / 2, VIEW_HEIGHT - 105, '', {
      fontFamily: 'monospace', fontSize: '12px', color: '#f0dfbd',
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(81).setVisible(false);
  }

  createInteractionSystem() {
    this.interactionManager = new InteractionManager(this, {
      promptOptions: { y: GAME_CONFIG.height - 160 },
      onFeedback: (event) => {
        if (event.message) this.showStatus(event.message);
      },
    });
    this.interactionManager.register({
      id: 'work-yard-sign',
      object: this.signInteractionZone,
      name: 'Work Yard Sign',
      type: 'sign',
      label: 'READ THE SIGN',
      range: 105,
      priority: 2,
      onInteract: () => {
        this.showStatus('WORK YARD — Mining operations are restricted beyond the eastern gate.');
        return true;
      },
    });
  }

  setupCamera() {
    this.cameraController = new CameraController(this, this.player);
  }

  update(time, delta) {
    if (!this.player || !this.playerController) return;
    if (this.pauseMenu?.update(true)) return;

    const movement = this.playerController.update(time, delta);
    this.animationController.update(movement, time);
    this.cameraController.update(movement.direction);
    this.interactionManager.update(this.player, () => this.animationController.playAction('interact', 480));

    if (!this.hasShownWelcome && this.player.x > 470) {
      this.hasShownWelcome = true;
      this.showStatus('The work yard stretches farther than you expected. Look for signs and points of interest.');
    }
  }

  showStatus(message, type = 'info') {
    if (this.notificationFeed) {
      this.notificationFeed.show(message, { type, duration: 3000 });
      return;
    }
    if (!this.statusText || !this.statusBackground) return;
    if (this.statusTween) this.statusTween.stop();
    this.statusText.setText(message).setAlpha(1).setVisible(true);
    this.statusBackground.setAlpha(0.94).setVisible(true);
    this.time.delayedCall(3600, () => {
      this.statusTween = this.tweens.add({
        targets: [this.statusText, this.statusBackground], alpha: 0, duration: 350,
        onComplete: () => { this.statusText.setVisible(false); this.statusBackground.setVisible(false); },
      });
    });
  }

  saveProgress() {
    gameState.updateFromScene('MiningSettlementScene', this.player, null, 'work-yard');
    const saved = saveManager.saveGame();
    if (saved) this.showStatus('GAME SAVED', 'success');
    else this.showStatus('SAVE UNAVAILABLE — CHECK BROWSER STORAGE.', 'warning');
    return saved;
  }

  returnToMenu() {
    gameState.updateFromScene('MiningSettlementScene', this.player, null, 'work-yard');
    this.scene.start('MainMenuScene');
  }

  openSettings() {
    gameState.updateFromScene('MiningSettlementScene', this.player, null, 'work-yard');
    this.scene.start('SettingsScene', { returnScene: 'MiningSettlementScene' });
  }

  handleShutdown() {
    this.statusTween?.stop();
    this.pauseMenu?.destroy();
    this.notificationFeed?.destroy();
    this.interactionManager?.destroy();
    this.animationController?.destroy();
    this.playerController?.destroy();
    this.cameraController?.destroy();
  }
}
