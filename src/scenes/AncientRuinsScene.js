import Phaser from 'phaser';
import { storyState } from '../data/StoryState.js';
import { firstStoneMemory } from '../data/memoryFragments.js';
import { ruinsPuzzleConfig } from '../data/ruinsPuzzles.js';
import { alignmentSolvedDialogue, centralDialogue, chapterEndingDialogue, muralDialogue, pressurePlateDialogue, ruinsEntranceDialogue } from '../data/dialogues/ruinsDialogues.js';
import { CompanionController } from '../systems/CompanionController.js';
import { DialogueManager } from '../systems/DialogueManager.js';
import { InteractionManager } from '../systems/InteractionManager.js';
import { MemoryFragmentManager } from '../systems/MemoryFragmentManager.js';
import { MissionManager } from '../systems/MissionManager.js';
import { PressurePlate } from '../systems/PressurePlate.js';
import { StoneAlignmentPuzzle } from '../systems/StoneAlignmentPuzzle.js';
import { StoryTriggerSystem } from '../systems/StoryTriggerSystem.js';
import { ObjectiveTracker } from '../ui/ObjectiveTracker.js';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { NotificationFeed } from '../ui/NotificationFeed.js';
import { preloadCharacterSheets, registerCharacterAnimations } from '../systems/CharacterAnimationRegistry.js';
import { PlayerAnimationController } from '../systems/PlayerAnimationController.js';
import { MicaAnimationController } from '../systems/MicaAnimationController.js';
import ruinsBackdrop from '../assets/backgrounds/ancient-ruins-v1.png';

const WORLD_WIDTH = 3500;
const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const PLAYER_SPEED = 240;
const JUMP_SPEED = 470;

/** Four connected ruin chambers in one backtrackable exploration scene. */
export class AncientRuinsScene extends Phaser.Scene {
  constructor() { super('AncientRuinsScene'); this.movementLocked = false; }

  preload() {
    if (!this.textures.exists('ancient-ruins-backdrop')) {
      this.load.image('ancient-ruins-backdrop', ruinsBackdrop);
    }
    preloadCharacterSheets(this);
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    registerCharacterAnimations(this);
    this.createTextures(); this.createWorld(); this.createCharacters();
    if (this.scene.settings.data?.loaded) gameState.applyPosition(this.player);
    this.createHud();
    this.notificationFeed = new NotificationFeed(this);
    this.createSystems(); this.createPuzzleObjects(); this.createInteractables(); this.restoreSavedProgress(); this.createInput(); this.setupCamera();
    this.pauseMenu = new PauseMenu(this, {
      onSave: () => this.saveProgress(),
      onReturnToMenu: () => this.returnToMenu(),
      onSettings: () => this.openSettings(),
      onStateChange: (active) => { if (active) this.interactionManager?.clearActiveTarget(true); },
    });
    this.cameras.main.fadeIn(650, 5, 10, 16);
    this.showStatus('The forest gives way to a sealed structure beneath the roots.');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  createTextures() {
    if (!this.textures.exists('ruin-ground')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x30383c, 1); g.fillRect(0, 0, 64, 48); g.fillStyle(0x536061, 1); g.fillRect(0, 0, 64, 4); g.fillStyle(0x1d252b, 1); g.fillRect(0, 43, 64, 5); g.fillStyle(0x738075, 1); g.fillRect(10, 17, 8, 2); g.fillRect(41, 31, 12, 2); g.generateTexture('ruin-ground', 64, 48); g.destroy();
    }
  }

  createWorld() {
    this.add.rectangle(WORLD_WIDTH / 2, 300, WORLD_WIDTH, 600, 0x101d24).setDepth(-30);
    this.ruinsBackdrop = this.add.tileSprite(
      WORLD_WIDTH / 2,
      VIEW_HEIGHT / 2,
      WORLD_WIDTH,
      VIEW_HEIGHT,
      'ancient-ruins-backdrop',
    // The panorama sits above legacy colour-block scaffolding but behind
    // doors, columns, puzzle props, and the playable route.
    ).setDepth(-10).setAlpha(0.9);
    this.drawRuinsBackdrop();
    this.ground = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_WIDTH; x += 64) this.ground.create(x + 32, 664, 'ruin-ground').refreshBody();
    this.obstacles = this.physics.add.staticGroup(); this.doors = [];
    this.drawRooms();
  }

  drawRuinsBackdrop() {
    const background = this.add.graphics().setDepth(-25);
    background.fillStyle(0x1c2b30, 1); background.fillRect(0, 165, WORLD_WIDTH, 405);
    background.fillStyle(0x263b3d, 1);
    for (let x = 0; x < WORLD_WIDTH; x += 220) background.fillRect(x + 20, 255 + (x % 3) * 18, 135, 315);
    for (let x = 100; x < WORLD_WIDTH; x += 260) this.add.circle(x, 245, 38, 0x5eb8aa, 0.08).setDepth(-20);
    for (let x = 190; x < WORLD_WIDTH; x += 310) {
      this.add.rectangle(x, 255, 4, 150, 0x344d48, 0.75).setDepth(-19);
      this.add.triangle(x + 9, 340, 0, 18, 14, 0, 24, 18, 0x45685c, 0.8).setDepth(-18);
    }
    const runes = this.add.graphics().setDepth(-17);
    for (let x = 270; x < WORLD_WIDTH; x += 420) {
      runes.lineStyle(2, 0x7cc5b6, 0.24); runes.strokeCircle(x, 325, 18); runes.lineBetween(x - 12, 325, x + 12, 325);
    }
  }

  drawRooms() {
    this.drawRoomHeader(430, 'ENTRANCE CHAMBER'); this.drawRoomHeader(1210, 'PRESSURE CHAMBER'); this.drawRoomHeader(1950, 'HIDDEN GALLERY'); this.drawRoomHeader(2830, 'CENTRAL CHAMBER');
    [220, 390, 610, 780, 990, 1180, 1370, 1590, 1770, 2000, 2210, 2470, 2690, 2910, 3160, 3370].forEach((x, index) => this.addColumn(x, 580, index % 3 === 0));
    this.addDoor(1425, 'inner-door'); this.addDoor(2350, 'central-door');
    this.add.rectangle(2030, 594, 200, 30, 0x4d594f).setStrokeStyle(3, 0x26342f).setDepth(2);
    this.add.text(2030, 525, 'DAMAGED MURAL', { fontFamily: 'monospace', fontSize: '11px', color: '#a5beb8' }).setOrigin(0.5).setDepth(4);
    this.add.rectangle(3050, 565, 260, 150, 0x263b3d).setStrokeStyle(4, 0x648d89).setDepth(1);
    this.centralSymbol = this.add.text(3050, 555, '✦', { fontFamily: 'monospace', fontSize: '76px', color: '#6b8d89' }).setOrigin(0.5).setDepth(4);
    this.add.text(3050, 455, 'THE QUIET HEART', { fontFamily: 'monospace', fontSize: '13px', color: '#b3d3ca', fontStyle: 'bold' }).setOrigin(0.5).setDepth(4);
  }

  drawRoomHeader(x, text) { this.add.text(x, 110, text, { fontFamily: 'monospace', fontSize: '13px', color: '#78938f', fontStyle: 'bold', letterSpacing: 2 }).setOrigin(0.5).setDepth(-5); }
  addColumn(x, y, broken) {
    this.add.rectangle(x, y, 38, broken ? 130 : 215, broken ? 0x59635c : 0x68736b).setStrokeStyle(3, 0x303a37).setDepth(1);
    this.add.rectangle(x, y - (broken ? 72 : 115), 56, 14, 0x7f8d82).setDepth(2);
  }
  addDoor(x, id) {
    const visual = this.add.rectangle(x, 550, 42, 220, 0x3e504f).setStrokeStyle(4, 0x91b8ac).setDepth(6);
    const blocker = this.add.rectangle(x, 590, 42, 145, 0x000000, 0).setVisible(false);
    this.physics.add.existing(blocker, true); this.obstacles.add(blocker);
    this.doors[id] = { visual, blocker, open: false };
  }

  createCharacters() {
    this.player = this.physics.add.sprite(155, 590, 'kern-sheet').setOrigin(0.5, 1).setDepth(10).setCollideWorldBounds(true);
    this.player.body.setSize(32, 48); this.player.body.setOffset(8, 16);
    this.playerAnimationController = new PlayerAnimationController(this, this.player);

    this.mica = this.physics.add.sprite(75, 590, 'mica-sheet').setOrigin(0.5, 1).setDepth(10).setCollideWorldBounds(true);
    this.mica.body.setSize(24, 40); this.mica.body.setOffset(12, 24);
    this.micaLabel = this.add.text(this.mica.x, this.mica.y - 66, 'MICA', { fontFamily: 'monospace', fontSize: '10px', color: '#e1b8c9', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);
    this.physics.add.collider(this.player, this.ground); this.physics.add.collider(this.player, this.obstacles); this.physics.add.collider(this.mica, this.ground); this.physics.add.collider(this.mica, this.obstacles);
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 34, VIEW_WIDTH, 68, 0x111820, 0.91).setScrollFactor(0).setDepth(50);
    this.add.text(28, 17, 'ECHOES OF THE FIRST STONE', { fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad', fontStyle: 'bold', letterSpacing: 2 }).setScrollFactor(0).setDepth(51);
    this.add.text(29, 43, 'CHAPTER 03  /  THE FIRST ANCIENT RUINS', { fontFamily: 'monospace', fontSize: '10px', color: '#91a0a4', letterSpacing: 1 }).setScrollFactor(0).setDepth(51);
    this.statusText = this.add.text(28, VIEW_HEIGHT - 42, '', { fontFamily: 'monospace', fontSize: '13px', color: '#f0dfbd', backgroundColor: '#111820cc', padding: { x: 12, y: 8 }, wordWrap: { width: 720 } }).setScrollFactor(0).setDepth(51);
    this.add.text(VIEW_WIDTH - 24, VIEW_HEIGHT - 35, 'A / D  MOVE     SPACE  JUMP     E  INTERACT', { fontFamily: 'monospace', fontSize: '11px', color: '#b7c0bd', backgroundColor: '#111820cc', padding: { x: 10, y: 8 } }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(51);
  }

  createSystems() {
    this.dialogueManager = new DialogueManager(this, (active) => this.setMovementLocked(active));
    this.memoryManager = new MemoryFragmentManager(this);
    this.interactionManager = new InteractionManager(this, {
      externalInput: true,
      isLocked: () => this.movementLocked || this.memoryManager?.active || this.pauseMenu?.active,
      onFeedback: (event) => {
        if (event.message) this.showStatus(event.message);
      },
    });
    this.objectiveTracker = new ObjectiveTracker(this); this.mission = new MissionManager((event) => this.handleMissionEvent(event)); this.storyTriggers = new StoryTriggerSystem();
    this.companionController = new CompanionController(this.mica, this.player);
    this.micaAnimationController = new MicaAnimationController(this, this.mica, this.companionController, this.player);
    storyState.ruins.puzzles ??= { pressurePlateActive: false, alignmentStates: {}, openedDoors: new Set() };
    const restoredAlignment = storyState.ruins.puzzles.alignmentStates ?? {};
    this.pressurePlate = new PressurePlate({
      ...ruinsPuzzleConfig.pressurePlate,
      onActivate: () => this.activatePressurePlate(),
    });
    this.pressurePlate.active = Boolean(storyState.ruins.puzzles.pressurePlateActive);
    const stonesWithSavedState = ruinsPuzzleConfig.alignment.stones.map((stone) => ({
      ...stone,
      state: restoredAlignment[stone.id] ?? 0,
    }));
    this.alignmentPuzzle = new StoneAlignmentPuzzle(stonesWithSavedState, () => this.solveAlignmentPuzzle());
    this.mission.startMission('first-ancient-ruins', { id: 'find-plate', text: 'Find a way through the pressure chamber.' });
    this.storyTriggers.registerAreaTrigger({ id: 'ruins-entrance', x: 220, y: 480, width: 420, height: 180, condition: () => !storyState.ruins.discoveries.has('entrance'), onEnter: () => this.showEntranceDialogue() });
    this.storyTriggers.registerAreaTrigger({ id: 'central-arrival', x: 2520, y: 470, width: 460, height: 190, condition: () => this.doors['central-door'].open && !storyState.ruins.discoveries.has('central-arrival'), onEnter: () => this.activateCentralChamber() });
  }

  createPuzzleObjects() {
    const plate = ruinsPuzzleConfig.pressurePlate;
    this.plateVisual = this.add.rectangle(plate.x, 634, 90, 12, 0x69847c).setStrokeStyle(3, 0x273937).setDepth(5);
    this.add.text(plate.x, 585, 'WEIGHT SIGIL', { fontFamily: 'monospace', fontSize: '10px', color: '#9fcfca' }).setOrigin(0.5).setDepth(5);
    this.stoneVisuals = new Map();
    ruinsPuzzleConfig.alignment.stones.forEach((stone) => {
      const visual = this.add.rectangle(stone.x, 596, 58, 90, 0x5a6b67).setStrokeStyle(4, 0x9eb8ae).setDepth(5);
      // An asymmetric marker makes each quarter-turn legible to the player.
      const symbol = this.add.text(stone.x, 596, '>', { fontFamily: 'monospace', fontSize: '31px', color: '#c4e1d8', fontStyle: 'bold' }).setOrigin(0.5).setDepth(6);
      const savedState = storyState.ruins.puzzles?.alignmentStates?.[stone.id] ?? 0;
      symbol.setRotation(savedState * (Math.PI / 2));
      this.stoneVisuals.set(stone.id, { visual, symbol });
    });
    this.add.text(1785, 510, 'CARVING: LEFT STONE FACES LEFT  /  RIGHT STONE FACES DOWN', { fontFamily: 'monospace', fontSize: '10px', color: '#a6c8c2' }).setOrigin(0.5).setDepth(5);
    this.memoryStone = this.add.circle(2160, 600, 34, 0x5e9993).setStrokeStyle(4, 0xbde4da).setDepth(5);
    this.add.text(2160, 540, 'REMEMBERING STONE', { fontFamily: 'monospace', fontSize: '10px', color: '#bde4da' }).setOrigin(0.5).setDepth(6);
  }

  createInteractables() {
    ruinsPuzzleConfig.alignment.stones.forEach((stone, index) => {
      this.interactionManager.registerInteractable({
        id: `alignment-stone-${stone.id}`,
        name: `${stone.id === 'sun-stone' ? 'Left' : 'Right'} Alignment Stone`,
        type: 'mechanism', x: stone.x, y: 610, interactionRadius: 100,
        priority: 6, prompt: 'PRESS E TO ROTATE ANCIENT STONE',
        enabled: true,
        isAvailable: () => this.mission.getCurrentObjective() === 'align-stones',
        unavailableText: 'The stones will not respond yet. Find the pressure plate first.',
        interact: () => this.rotateStone(stone.id),
      });
    });

    this.muralTarget = {
      id: 'damaged-mural', name: 'Damaged Mural', type: 'discovery',
      x: 2030, y: 610, interactionRadius: 110, priority: 3,
      prompt: 'PRESS E TO EXAMINE DAMAGED MURAL', enabled: true,
      isAvailable: () => !storyState.ruins.discoveries.has('mural'),
      interact: () => this.examineMural(),
    };
    this.interactionManager.registerInteractable(this.muralTarget);

    this.memoryTarget = {
      id: 'remembering-stone', name: 'Remembering Stone', type: 'puzzle',
      x: 2160, y: 610, interactionRadius: 105, priority: 7,
      prompt: 'PRESS E TO TOUCH REMEMBERING STONE', enabled: true,
      isAvailable: () => !storyState.ruins.memoryFragments.has(firstStoneMemory.id),
      interact: () => this.activateMemoryStone(),
    };
    this.interactionManager.registerInteractable(this.memoryTarget);

    this.coreTarget = {
      id: 'awakened-core', name: 'Awakened Core', type: 'puzzle',
      x: 3050, y: 610, interactionRadius: 150, priority: 10,
      prompt: 'PRESS E TO APPROACH THE AWAKENED CORE', enabled: false,
      interact: () => this.completeChapter(),
      isAvailable: () => !storyState.ruins.chapterComplete,
      unavailableText: 'The core has not awakened yet.',
    };
    this.interactionManager.registerInteractable(this.coreTarget);

    this.micaInteractable = {
      id: 'mica-companion-ruins', name: 'Mica', type: 'npc',
      getInteractionPosition: () => ({ x: this.mica?.x ?? 0, y: this.mica?.y ?? 0 }),
      interactionRadius: 72, priority: 5, prompt: 'PRESS E TO TALK TO MICA', enabled: true,
      interact: () => this.talkToMica(),
    };
    this.interactionManager.registerInteractable(this.micaInteractable);

    this.doorTargets = {};
    [
      { id: 'inner-door', x: 1425, text: 'The pressure chamber door is sealed. The Weight Sigil may release it.' },
      { id: 'central-door', x: 2350, text: 'The central door is sealed. Align both gallery stones to open it.' },
    ].forEach(({ id, x, text }) => {
      const doorTarget = {
        id: `inspect-${id}`, name: id === 'inner-door' ? 'Inner Chamber Door' : 'Central Chamber Door',
        type: 'door', x, y: 610, interactionRadius: 76, priority: 8,
        prompt: 'PRESS E TO EXAMINE SEALED DOOR', enabled: true,
        isAvailable: () => !this.doors[id]?.open,
        interact: () => { this.showStatus(text); return true; },
      };
      this.doorTargets[id] = doorTarget;
      this.interactionManager.registerInteractable(doorTarget);
    });
  }

  restoreSavedProgress() {
    const puzzleState = storyState.ruins.puzzles ?? { pressurePlateActive: false, alignmentStates: {}, openedDoors: new Set() };
    const savedMission = this.scene.settings.data?.loaded ? gameState.getState().story.currentMission : null;
    if (savedMission?.missionId === 'first-ancient-ruins') {
      this.mission.restoreState(savedMission);
      if (savedMission.objectiveText) this.objectiveTracker.showMission('CHAPTER: THE FIRST ANCIENT RUINS', savedMission.objectiveText);
    }

    // Apply puzzle flags from story state even when the mission snapshot is
    // absent (for example, after a checkpoint save from another scene).
    const objective = savedMission?.objectiveId ?? this.mission.getCurrentObjective();
    if (puzzleState.pressurePlateActive || ['align-stones', 'enter-central', 'awaken-core'].includes(objective)) {
      this.pressurePlate.active = true;
      this.plateVisual.setFillStyle(0x9fcfca);
      this.openDoor('inner-door');
    }
    const openedDoors = puzzleState.openedDoors instanceof Set
      ? puzzleState.openedDoors
      : new Set(puzzleState.openedDoors ?? []);
    openedDoors.forEach((doorId) => this.openDoor(doorId));
    if (['enter-central', 'awaken-core'].includes(objective) || this.alignmentPuzzle.solved) this.openDoor('central-door');
    if (objective === 'awaken-core' || storyState.ruins.discoveries.has('central-arrival')) {
      this.coreTarget.enabled = true;
      this.centralSymbol.setColor('#d6fff1').setScale(1.25);
    }
    if (storyState.ruins.memoryFragments.has(firstStoneMemory.id)) this.memoryTarget.enabled = false;
  }

  createInput() { this.keys = this.input.keyboard.addKeys({ left: Phaser.Input.Keyboard.KeyCodes.A, right: Phaser.Input.Keyboard.KeyCodes.D, leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT, rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT, jump: Phaser.Input.Keyboard.KeyCodes.SPACE, upArrow: Phaser.Input.Keyboard.KeyCodes.UP, interact: Phaser.Input.Keyboard.KeyCodes.E }); }
  setupCamera() { this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT); this.cameras.main.setDeadzone(260, 100); this.cameras.main.startFollow(this.player, true, 0.08, 0.08); }

  update() {
    if (!this.keys) return;
    if (this.pauseMenu?.update(!this.dialogueManager.isDialogueActive() && !this.memoryManager.active)) return;
    if (this.memoryManager.active) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.endMemoryFragment();
      this.companionController.update(true);
      this.updateCharacterAnimations({ dialogue: true, blocked: true });
      return;
    }
    if (this.dialogueManager.isDialogueActive()) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.dialogueManager.advanceDialogue();
      this.companionController.update(true);
      this.updateCharacterAnimations({ dialogue: true, blocked: true });
      return;
    }
    this.updatePlayerMovement();
    this.companionController.update(this.movementLocked);
    this.updateCharacterAnimations({ dialogue: false, blocked: this.movementLocked });
    this.micaLabel.setPosition(this.mica.x, this.mica.y - 66);
    if (this.ruinsBackdrop) this.ruinsBackdrop.tilePositionX = this.cameras.main.scrollX * 0.1;
    this.pressurePlate.update(this.player);
    this.storyTriggers.update(this.player);
    const interactionPressed = Phaser.Input.Keyboard.JustDown(this.keys.interact);
    this.interactionManager.update(this.player, () => this.playerAnimationController?.playAction('interact', 420), interactionPressed);
  }

  updateCharacterAnimations({ dialogue = false, blocked = false } = {}) {
    this.playerAnimationController?.updateFromBody(this.player?.body, { locked: blocked, dialogue });
    this.micaAnimationController?.update({ dialogue, blocked });
  }

  updatePlayerMovement() {
    if (this.movementLocked) { this.player.setVelocityX(0); return; }
    const direction = (this.keys.left.isDown || this.keys.leftArrow.isDown ? -1 : 0) + (this.keys.right.isDown || this.keys.rightArrow.isDown ? 1 : 0);
    this.player.setVelocityX(direction * PLAYER_SPEED); if (direction) this.player.setFlipX(direction < 0);
    if ((Phaser.Input.Keyboard.JustDown(this.keys.jump) || Phaser.Input.Keyboard.JustDown(this.keys.upArrow)) && this.player.body.blocked.down) this.player.setVelocityY(-JUMP_SPEED);
  }

  talkToMica() {
    const objective = this.mission.getCurrentObjective();
    const lines = objective === 'align-stones'
      ? [
        { speaker: 'MICA', text: 'The two stones are part of one mechanism. Their directions must match the carving.' },
        { speaker: 'KERN', text: 'I will watch the symbols. You watch the chamber.' },
      ]
      : [
        { speaker: 'MICA', text: 'These walls were built to guide someone, not keep everyone out.' },
        { speaker: 'KERN', text: 'Then we should pay attention to what they chose to leave behind.' },
      ];
    const started = this.dialogueManager.startDialogue('mica-companion-ruins', lines);
    if (started) this.micaAnimationController?.react('concerned', 700);
    return started;
  }

  showEntranceDialogue() { storyState.ruins.discoveries.add('entrance'); this.dialogueManager.startDialogue('ruins-entrance', ruinsEntranceDialogue); }
  activatePressurePlate() {
    storyState.ruins.puzzles.pressurePlateActive = true;
    this.plateVisual.setFillStyle(0x9fcfca);
    this.tweens.add({ targets: this.plateVisual, scaleY: 0.78, duration: 110, yoyo: true, ease: 'Sine.easeInOut' });
    this.openDoor('inner-door');
    this.mission.completeObjective('find-plate');
    this.mission.setObjective('align-stones', 'Align the ancient stones to open the central chamber.');
    this.dialogueManager.startDialogue('pressure-plate', pressurePlateDialogue);
  }
  rotateStone(id) {
    if (this.mission.getCurrentObjective() !== 'align-stones') return false;
    const stone = this.alignmentPuzzle.rotate(id); if (!stone) return false;
    storyState.ruins.puzzles.alignmentStates[id] = stone.state;
    const stoneVisual = this.stoneVisuals.get(id);
    stoneVisual.symbol.setRotation(stone.state * (Math.PI / 2));
    this.tweens.add({ targets: stoneVisual.visual, alpha: 0.72, duration: 90, yoyo: true, ease: 'Sine.easeInOut' });
    const directions = ['RIGHT', 'DOWN', 'LEFT', 'UP'];
    this.showStatus(`The ${id === 'sun-stone' ? 'left' : 'right'} stone now faces ${directions[stone.state]}.`); return true;
  }
  solveAlignmentPuzzle() {
    storyState.ruins.puzzles.alignmentStates = Object.fromEntries(this.alignmentPuzzle.stones.map((stone) => [stone.id, stone.state]));
    this.openDoor('central-door'); this.mission.completeObjective('align-stones'); this.mission.setObjective('enter-central', 'Enter the awakened central chamber.');
    this.dialogueManager.startDialogue('alignment-solved', alignmentSolvedDialogue);
  }
  examineMural() {
    if (storyState.ruins.discoveries.has('mural')) return false;
    storyState.ruins.discoveries.add('mural'); return this.dialogueManager.startDialogue('ruins-mural', muralDialogue);
  }
  activateMemoryStone() {
    if (storyState.ruins.memoryFragments.has(firstStoneMemory.id)) return false;
    storyState.ruins.memoryFragments.add(firstStoneMemory.id); this.memoryTarget.enabled = false; this.setMovementLocked(true); this.memoryManager.show(firstStoneMemory); return true;
  }
  endMemoryFragment() { this.memoryManager.hide(); this.setMovementLocked(false); this.dialogueManager.startDialogue('memory-response', [{ speaker: 'MICA', text: 'That was not just a carving, was it?' }, { speaker: 'KERN', text: 'No. It felt like a memory that was waiting for me.' }]); }
  activateCentralChamber() {
    storyState.ruins.discoveries.add('central-arrival'); this.centralSymbol.setColor('#d6fff1').setScale(1.25);
    this.coreTarget.enabled = true; this.mission.completeObjective('enter-central'); this.mission.setObjective('awaken-core', 'Approach the awakened core.');
    this.dialogueManager.startDialogue('central-arrival', centralDialogue);
  }
  completeChapter() {
    if (storyState.ruins.chapterComplete) return false;
    storyState.ruins.chapterComplete = true; this.coreTarget.enabled = false; this.mission.completeObjective('awaken-core'); this.mission.completeMission('first-ancient-ruins');
    this.centralSymbol.setColor('#ffffff'); this.cameras.main.flash(500, 160, 240, 222);
    return this.dialogueManager.startDialogue('ruins-ending', chapterEndingDialogue, () => { this.saveProgress(); this.showStatus('CHAPTER COMPLETE: Far beyond the ruins, something has seen the light awaken.'); });
  }
  openDoor(id) {
    const door = this.doors[id];
    if (!door || door.open) return false;
    door.open = true;
    storyState.ruins.puzzles ??= { pressurePlateActive: false, alignmentStates: {}, openedDoors: new Set() };
    storyState.ruins.puzzles.openedDoors ??= new Set();
    if (!(storyState.ruins.puzzles.openedDoors instanceof Set)) storyState.ruins.puzzles.openedDoors = new Set(storyState.ruins.puzzles.openedDoors);
    storyState.ruins.puzzles.openedDoors.add(id);
    door.blocker?.destroy();
    this.tweens.add({
      targets: door.visual,
      alpha: 0,
      y: door.visual.y - 18,
      duration: 260,
      ease: 'Cubic.In',
      onComplete: () => door.visual?.destroy(),
    });
    return true;
  }
  handleMissionEvent(event) { if (event.type === 'objective') this.objectiveTracker.showMission('CHAPTER: THE FIRST ANCIENT RUINS', event.text); if (event.type === 'complete') this.objectiveTracker.showCompletion('OBJECTIVE COMPLETE'); if (event.type === 'missionComplete') this.objectiveTracker.showCompletion('CHAPTER COMPLETE'); }
  setMovementLocked(locked) {
    this.movementLocked = locked;
    if (locked) {
      this.player?.setVelocity(0, 0);
      this.mica?.setVelocityX(0);
      this.interactionManager?.clearActiveTarget(true);
    }
  }
  showStatus(message, type = 'info') { if (this.notificationFeed) this.notificationFeed.show(message, { type, duration: 3000 }); else this.statusText?.setText(message); }
  saveProgress() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); const saved = saveManager.saveGame(); if (saved) this.showStatus('GAME SAVED'); return saved; }
  returnToMenu() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); this.scene.start('MainMenuScene'); }
  openSettings() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); this.scene.start('SettingsScene', { returnScene: 'AncientRuinsScene' }); }
  shutdown() { this.dialogueManager?.destroy(); this.memoryManager?.destroy(); this.interactionManager?.destroy(); this.objectiveTracker?.destroy(); this.pauseMenu?.destroy(); this.playerAnimationController?.destroy(); this.micaAnimationController?.destroy(); }
}
