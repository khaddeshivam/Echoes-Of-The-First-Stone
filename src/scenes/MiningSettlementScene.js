import Phaser from 'phaser';
import { micaDialogue, workerHelpDialogue, workerLeaveDialogue } from '../data/dialogues/micaDialogue.js';
import { storyState } from '../data/StoryState.js';
import { createNPC } from '../entities/NPC.js';
import { ChoiceSystem } from '../systems/ChoiceSystem.js';
import { CinematicController } from '../systems/CinematicController.js';
import { DialogueManager } from '../systems/DialogueManager.js';
import { InteractionManager } from '../systems/InteractionManager.js';
import { MissionManager } from '../systems/MissionManager.js';
import { SceneTransitionSystem } from '../systems/SceneTransitionSystem.js';
import { StoryTriggerSystem } from '../systems/StoryTriggerSystem.js';
import { ObjectiveTracker } from '../ui/ObjectiveTracker.js';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { ensureCharacterTextures, updateCharacterVisual } from '../systems/PixelArtVisuals.js';
import miningBackdrop from '../assets/backgrounds/mining-yard-v1.png';

const WORLD_WIDTH = 2600;
const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const PLAYER_SPEED = 240;
const JUMP_SPEED = 470;
const GAME_STATE = Object.freeze({ EXPLORING: 'EXPLORING', INTERACTING: 'INTERACTING', DIALOGUE: 'DIALOGUE' });

export class MiningSettlementScene extends Phaser.Scene {
  constructor() {
    super('MiningSettlementScene');
    this.player = null;
    this.keys = null;
    this.statusText = null;
    this.nearbyPrompt = null;
    this.dialogueManager = null;
    this.interactionManager = null;
    this.gameState = GAME_STATE.EXPLORING;
    this.movementLocked = false;
    this.mica = null;
    this.signpost = null;
    this.missionManager = null;
    this.objectiveTracker = null;
    this.storyTriggers = null;
    this.choiceSystem = null;
    this.cinematicController = null;
    this.sceneTransition = null;
    this.mechanism = null;
    this.trappedWorker = null;
    this.exitMarker = null;
    this.releaseBeacon = null;
    this.releaseGlow = null;
    this.hasShownWelcome = false;
  }

  preload() {
    if (!this.textures.exists('mining-yard-backdrop')) {
      this.load.image('mining-yard-backdrop', miningBackdrop);
    }
  }

  create() {
    // Arcade Physics defaults to the viewport size. The settlement is wider,
    // so match its collision bounds to the camera/world bounds before Kern moves.
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    this.createTextures();
    this.createWorld();
    this.createPlayer();
    if (this.scene.settings.data?.loaded) gameState.applyPosition(this.player);
    this.createHud();
    this.createMissionSystems();
    this.createSystems();
    this.createMica();
    this.restoreSavedProgress();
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
      choiceOne: Phaser.Input.Keyboard.KeyCodes.ONE,
      choiceTwo: Phaser.Input.Keyboard.KeyCodes.TWO,
    });
    this.pauseMenu = new PauseMenu(this, { onSave: () => this.saveProgress(), onReturnToMenu: () => this.returnToMenu(), onSettings: () => this.openSettings() });

    this.showStatus('Find a way out of the work yard.');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  createTextures() {
    ensureCharacterTextures(this);
    if (this.textures.exists('ground-tile')) return;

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

    const mica = this.make.graphics({ x: 0, y: 0, add: false });
    // Temporary NPC art, kept in its own texture so final sprites can replace it cleanly.
    mica.fillStyle(0x342a3a, 1);
    mica.fillRoundedRect(5, 4, 30, 39, 7);
    mica.fillStyle(0xb4869b, 1);
    mica.fillRoundedRect(8, 7, 24, 27, 6);
    mica.fillStyle(0xe3bd72, 1);
    mica.fillRect(13, 17, 3, 3);
    mica.fillRect(24, 17, 3, 3);
    mica.fillStyle(0x694b61, 1);
    mica.fillRect(8, 34, 9, 9);
    mica.fillRect(23, 34, 9, 9);
    mica.generateTexture('mica', 40, 46);
    mica.destroy();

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
    // A slow parallax plate gives the work yard depth without affecting the
    // collision layout or the existing puzzle landmarks.
    this.miningBackdrop = this.add.tileSprite(
      WORLD_WIDTH / 2,
      VIEW_HEIGHT / 2,
      WORLD_WIDTH,
      VIEW_HEIGHT,
      'mining-yard-backdrop',
    // The panorama is the primary art layer. Legacy geometric placeholders
    // remain behind it only where they still provide a useful silhouette.
    ).setDepth(-0.5).setAlpha(0.9);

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

    this.createAtmosphere();
    this.createWorkBuildings();
    this.createEnvironmentDetails();
    this.createEscapeRoute();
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

  createAtmosphere() {
    const haze = this.add.graphics().setDepth(-18);
    haze.fillStyle(0x65828a, 0.12);
    [90, 520, 980, 1460, 1970, 2370].forEach((x, index) => haze.fillEllipse(x, 430 + (index % 2) * 35, 360, 80));
    // Distant rooflines, cables, and scaffold silhouettes give the yard a lived-in industrial depth.
    [160, 570, 1290, 1750, 2250].forEach((x, index) => {
      this.add.rectangle(x, 430, 150 + index * 8, 8, 0x1a262b).setDepth(-10);
      this.add.rectangle(x - 55, 485, 7, 112, 0x1c292d).setDepth(-10);
      this.add.rectangle(x + 55, 485, 7, 112, 0x1c292d).setDepth(-10);
      this.add.circle(x + 38, 449, 12, 0xd8a85f, 0.12).setDepth(-9);
    });
    const motes = this.add.graphics().setDepth(-8);
    for (let i = 0; i < 34; i += 1) {
      const x = 80 + (i * 173) % WORLD_WIDTH; const y = 180 + (i * 71) % 380;
      motes.fillStyle(i % 4 === 0 ? 0xd9ae69 : 0x8fa6a2, i % 4 === 0 ? 0.45 : 0.18); motes.fillRect(x, y, 2, 2);
    }
  }

  createEnvironmentDetails() {
    // Barrels, ore carts and lamps are intentionally simple placeholders.
    const barrelXs = [560, 615, 1320, 1360, 2310];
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

    // Signpost remains a normal world object and is registered as an interactable later.
    this.add.rectangle(350, 570, 8, 170, 0x493d31);
    this.add.rectangle(390, 535, 100, 42, 0x806847).setStrokeStyle(3, 0x312a25);
    this.add.text(390, 535, 'WORK YARD', {
      fontFamily: 'monospace', fontSize: '13px', color: '#f1d7a1',
      align: 'center', fontStyle: 'bold',
    }).setOrigin(0.5);
    this.signpost = {
      x: 390,
      y: 600,
      interactionRadius: 115,
      prompt: 'PRESS E TO READ SIGN',
      enabled: true,
      interact: () => {
        this.showStatus('WORK YARD: All workers must report to the lower mine. Unauthorized access beyond the eastern gate is forbidden.');
      },
    };
  }

  createEscapeRoute() {
    // The route is visually blocked until the maintenance release mechanism is used.
    this.exitGate = this.add.rectangle(2410, 535, 54, 215, 0x6a433c).setStrokeStyle(4, 0x241d20).setDepth(2);
    this.exitGateLabel = this.add.text(2410, 445, 'EAST GATE', {
      fontFamily: 'monospace', fontSize: '11px', color: '#d5bb80', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(3);
    this.releaseGlow = this.add.circle(1750, 590, 76, 0xd99d4d, 0.12).setDepth(1).setVisible(false);
    this.add.rectangle(1750, 590, 66, 92, 0x485259).setStrokeStyle(4, 0x20292e).setDepth(2);
    this.add.circle(1750, 567, 14, 0xd99d4d).setStrokeStyle(2, 0xf1d7a1).setDepth(3);
    this.add.text(1750, 518, 'ESCAPE RELEASE', {
      fontFamily: 'monospace', fontSize: '11px', color: '#f1d7a1', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(3);
    this.releaseBeacon = this.add.text(1750, 475, '▼', {
      fontFamily: 'monospace', fontSize: '26px', color: '#f1d7a1', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(4).setVisible(false);
    this.mechanism = {
      x: 1750, y: 605, interactionRadius: 140, prompt: 'PRESS E TO ACTIVATE ESCAPE RELEASE', enabled: false,
      interact: () => this.activateReleaseMechanism(),
    };

    this.add.rectangle(2020, 618, 94, 42, 0x55453d).setStrokeStyle(3, 0x28292c).setDepth(2);
    this.add.circle(1990, 604, 14, 0x90979a).setDepth(3);
    this.add.text(2020, 558, 'TRAPPED WORKER', {
      fontFamily: 'monospace', fontSize: '10px', color: '#e5c59c', fontStyle: 'bold',
    }).setOrigin(0.5).setDepth(3);
    this.trappedWorker = {
      x: 1990, y: 605, interactionRadius: 110, prompt: 'PRESS E TO RESPOND', enabled: false,
      interact: () => this.showWorkerChoice(),
    };

    this.exitMarker = {
      x: 2360, y: 610, interactionRadius: 125, prompt: 'PRESS E TO ESCAPE THROUGH THE EAST GATE', enabled: false,
      interact: () => this.beginEscape(),
    };
  }

  createPlayer() {
    this.player = this.physics.add.sprite(230, 590, 'kern-idle');
    this.player.setDepth(5);
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);
    this.player.body.setSize(25, 38);
    this.player.body.setOffset(11, 10);
  }

  createMica() {
    this.mica = createNPC(this, this.interactionManager, this.dialogueManager, {
      name: 'Mica',
      x: 610,
      y: 607,
      texture: 'mica-idle',
      dialogueId: 'mica-introduction',
      dialogueData: micaDialogue,
      interactionRadius: 105,
      nameColor: '#e1b8c9',
      onDialogueComplete: () => this.onMicaIntroductionComplete(),
    });
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 34, VIEW_WIDTH, 68, 0x111820, 0.88)
      .setScrollFactor(0).setDepth(50);
    this.add.text(28, 17, 'ECHOES OF THE FIRST STONE', {
      fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad',
      fontStyle: 'bold', letterSpacing: 2,
    }).setScrollFactor(0).setDepth(51);
    this.add.text(29, 43, 'CHAPTER 01  /  THE WORK YARD', {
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

    this.nearbyPrompt = this.add.text(
      VIEW_WIDTH / 2,
      VIEW_HEIGHT - 95,
      'PRESS E TO READ SIGN',
      {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f1d7a1',
        backgroundColor: '#111820dd',
        padding: { x: 14, y: 9 }
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(52)
      .setVisible(false);
  }

  setupCamera() {
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    this.cameras.main.setDeadzone(260, 100);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
  }

  createSystems() {
    this.dialogueManager = new DialogueManager(this, (isActive) => {
      this.gameState = isActive ? GAME_STATE.DIALOGUE : GAME_STATE.EXPLORING;
      this.setMovementLocked(isActive);
    });
    this.interactionManager = new InteractionManager(
      this.nearbyPrompt,
      () => this.dialogueManager.isDialogueActive(),
    );
    this.interactionManager.registerInteractable(this.signpost);
    this.interactionManager.registerInteractable(this.mechanism);
    this.interactionManager.registerInteractable(this.trappedWorker);
    this.interactionManager.registerInteractable(this.exitMarker);
  }

  createMissionSystems() {
    this.objectiveTracker = new ObjectiveTracker(this);
    this.missionManager = new MissionManager((event) => this.handleMissionEvent(event));
    this.storyTriggers = new StoryTriggerSystem();
    this.choiceSystem = new ChoiceSystem(this, (isActive) => {
      if (isActive) {
        this.gameState = GAME_STATE.INTERACTING;
        this.setMovementLocked(true);
      } else if (!this.dialogueManager?.isDialogueActive()) {
        this.gameState = GAME_STATE.EXPLORING;
        this.setMovementLocked(false);
      }
    });
    this.cinematicController = new CinematicController(this, (locked) => this.setMovementLocked(locked));
    this.sceneTransition = new SceneTransitionSystem(this);
    this.storyTriggers.registerAreaTrigger({
      id: 'maintenance-route-clue', x: 1450, y: 510, width: 360, height: 170,
      condition: () => this.missionManager.getCurrentObjective() === 'activate-release',
      onEnter: () => this.showStatus('The release mechanism is nearby. Stand beside its orange signal lamp and press E.'),
    });
    this.missionManager.startMission('great-escape', {
      id: 'speak-mica', text: 'Speak with Mica in the work yard.',
    });
  }

  restoreSavedProgress() {
    if (!this.scene.settings.data?.loaded) return;
    const savedMission = gameState.getState().story.currentMission;
    if (!savedMission || savedMission.missionId !== 'great-escape') return;
    this.missionManager.restoreState(savedMission);
    if (savedMission.objectiveText) this.objectiveTracker.showMission('CHAPTER ONE: THE GREAT ESCAPE', savedMission.objectiveText);
    const objective = savedMission.objectiveId;
    if (['activate-release', 'worker-decision', 'reach-east-gate'].includes(objective)) {
      this.mica.enabled = false; this.mechanism.enabled = objective === 'activate-release';
      this.releaseGlow.setVisible(objective === 'activate-release'); this.releaseBeacon.setVisible(objective === 'activate-release');
    }
    if (['worker-decision', 'reach-east-gate'].includes(objective)) { this.exitGate.setVisible(false); this.exitGateLabel.setText('EAST ROUTE OPEN').setColor('#9fcf9b'); }
    if (objective === 'worker-decision') this.trappedWorker.enabled = true;
    if (objective === 'reach-east-gate') this.exitMarker.enabled = true;
  }

  handleMissionEvent(event) {
    if (event.type === 'objective') this.objectiveTracker.showMission('Chapter One: The Great Escape', event.text);
    if (event.type === 'complete') this.objectiveTracker.showCompletion('OBJECTIVE COMPLETE');
    if (event.type === 'missionComplete') this.objectiveTracker.showCompletion('MISSION COMPLETE');
    if (event.type === 'missionComplete') this.saveProgress();
  }

  onMicaIntroductionComplete() {
    if (this.missionManager.getCurrentObjective() !== 'speak-mica') return;
    this.missionManager.completeObjective('speak-mica');
    this.storyTriggers.triggerOnce('mining-incident', () => {
      this.showStatus('ALARM: A lower-mine machine has failed. The guards are distracted.');
      this.mica.enabled = false;
      this.mechanism.enabled = true;
      this.releaseGlow.setVisible(true);
      this.releaseBeacon.setVisible(true);
      this.tweens.add({ targets: [this.releaseGlow, this.releaseBeacon], alpha: { from: 0.35, to: 1 }, yoyo: true, repeat: -1, duration: 650 });
      this.missionManager.setObjective('activate-release', 'Follow the glowing amber beacon east and activate the escape release.');
    });
  }

  activateReleaseMechanism() {
    if (this.missionManager.getCurrentObjective() !== 'activate-release') return false;
    this.mechanism.enabled = false;
    this.releaseGlow.setVisible(false);
    this.releaseBeacon.setVisible(false);
    this.tweens.killTweensOf([this.releaseGlow, this.releaseBeacon]);
    this.exitGate.setVisible(false);
    this.exitGateLabel.setText('EAST ROUTE OPEN').setColor('#9fcf9b');
    this.trappedWorker.enabled = true;
    this.missionManager.completeObjective('activate-release');
    this.missionManager.setObjective('worker-decision', 'A worker is trapped near the open route. Decide what to do.');
    this.showStatus('The gate groans open. Someone calls for help ahead.');
    return true;
  }

  showWorkerChoice() {
    if (this.missionManager.getCurrentObjective() !== 'worker-decision') return false;
    return this.choiceSystem.show({
      title: 'A WORKER IS TRAPPED BENEATH THE RUBBLE',
      options: [
        { label: 'HELP THE WORKER — spend precious time clearing a path.' },
        { label: 'ESCAPE NOW — leave before the guards return.' },
      ],
      onSelect: (index) => this.resolveWorkerChoice(index),
    });
  }

  resolveWorkerChoice(index) {
    storyState.trappedWorkerDecision = index === 0 ? 'helped' : 'escaped';
    this.trappedWorker.enabled = false;
    this.missionManager.completeObjective('worker-decision');
    this.dialogueManager.startDialogue(
      `worker-choice-${storyState.trappedWorkerDecision}`,
      index === 0 ? workerHelpDialogue : workerLeaveDialogue,
      () => this.finishWorkerDecision(),
    );
  }

  finishWorkerDecision() {
    this.missionManager.setObjective('reach-east-gate', 'Reach the open eastern gate with Mica.');
    this.exitMarker.enabled = true;
    this.showStatus(storyState.trappedWorkerDecision === 'helped'
      ? 'The worker finds a safe gap in the rubble. The east gate is open.'
      : 'Mica leads you toward the east gate before the guards return.');
  }

  beginEscape() {
    if (this.missionManager.getCurrentObjective() !== 'reach-east-gate') return false;
    this.exitMarker.enabled = false;
    this.interactionManager.clearInteraction();
    this.missionManager.completeObjective('reach-east-gate');
    this.missionManager.completeMission('great-escape');
    return this.cinematicController.playEscape({
      mica: this.mica,
      destinationX: 2390,
      onComplete: () => {
        gameState.updateFromScene('WildernessScene', { x: 180, y: 590 }, null, 'forest-trail');
        saveManager.saveGame();
        this.sceneTransition.transitionTo('WildernessScene', { decision: storyState.trappedWorkerDecision });
      },
    });
  }

  setMovementLocked(locked) {
    this.movementLocked = locked;
    if (locked && this.player?.body) {
      this.player.setVelocity(0, 0);
    }
  }

  updatePlayerMovement() {
    if (this.movementLocked) {
      this.player.setVelocityX(0);
      return;
    }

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
    if (jumpPressed && this.player.body.blocked.down) this.player.setVelocityY(-JUMP_SPEED);
    updateCharacterVisual(this.player, 'kern');
  }

  shutdown() {
    this.dialogueManager?.destroy();
    this.interactionManager?.destroy();
    this.choiceSystem?.destroy();
    this.objectiveTracker?.destroy();
    this.pauseMenu?.destroy();
  }

  saveProgress() {
    gameState.updateFromScene('MiningSettlementScene', this.player, this.missionManager, 'work-yard');
    const saved = saveManager.saveGame(); if (saved) this.showStatus('GAME SAVED'); return saved;
  }

  returnToMenu() { gameState.updateFromScene('MiningSettlementScene', this.player, this.missionManager, 'work-yard'); this.scene.start('MainMenuScene'); }
  openSettings() { gameState.updateFromScene('MiningSettlementScene', this.player, this.missionManager, 'work-yard'); this.scene.start('SettingsScene', { returnScene: 'MiningSettlementScene' }); }

  update() {
    if (!this.player || !this.keys) return;
    if (this.pauseMenu?.update(!this.dialogueManager.isDialogueActive() && !this.choiceSystem.active && !this.cinematicController.active)) return;

    if (this.dialogueManager.isDialogueActive()) {
      this.updatePlayerMovement();
      if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.dialogueManager.advanceDialogue();
      return;
    }

    if (this.choiceSystem.active || this.cinematicController.active) {
      if (this.choiceSystem.active && Phaser.Input.Keyboard.JustDown(this.keys.choiceOne)) this.choiceSystem.choose(0);
      if (this.choiceSystem.active && Phaser.Input.Keyboard.JustDown(this.keys.choiceTwo)) this.choiceSystem.choose(1);
      return;
    }

    this.updatePlayerMovement();
    if (this.miningBackdrop) this.miningBackdrop.tilePositionX = this.cameras.main.scrollX * 0.11;

    if (!this.hasShownWelcome && this.player.x > 390) {
      this.hasShownWelcome = true;
      this.showStatus('The work yard stretches farther than you expected. Keep exploring.');
    }

    this.storyTriggers.update(this.player);
    this.interactionManager.updateInteraction(this.player);
    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this.gameState = GAME_STATE.INTERACTING;
      this.interactionManager.interact(this.player);
      if (!this.dialogueManager.isDialogueActive()) this.gameState = GAME_STATE.EXPLORING;
    }
  }

  showStatus(message) {
    this.statusText.setText(message);
  }
}
