import Phaser from 'phaser';
import { storyState } from '../data/StoryState.js';
import { firstStoneMemory } from '../data/memoryFragments.js';
import { ruinsPuzzleConfig } from '../data/ruinsPuzzles.js';
import { alignmentSolvedDialogue, centralDialogue, chapterEndingDialogue, muralDialogue, pressurePlateDialogue, ruinsEntranceDialogue } from '../data/dialogues/ruinsDialogues.js';
import { CompanionController } from '../systems/CompanionController.js';
import { PlayerAnimationController } from '../systems/PlayerAnimationController.js';
import { MicaAnimationController } from '../systems/MicaAnimationController.js';
import { preloadCharacterSheets, registerCharacterAnimations } from '../systems/CharacterAnimationRegistry.js';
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
import { ensureCharacterTextures } from '../systems/PixelArtVisuals.js';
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
    preloadCharacterSheets(this);
    if (!this.textures.exists('ancient-ruins-backdrop')) {
      this.load.image('ancient-ruins-backdrop', ruinsBackdrop);
    }
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    this.createTextures(); registerCharacterAnimations(this); this.createWorld(); this.createCharacters();
    if (this.scene.settings.data?.loaded) gameState.applyPosition(this.player);
    this.createHud();
    this.createSystems(); this.createPuzzleObjects(); this.createInteractables(); this.restoreSavedProgress(); this.createInput(); this.setupCamera();
    this.pauseMenu = new PauseMenu(this, { onSave: () => this.saveProgress(), onReturnToMenu: () => this.returnToMenu(), onSettings: () => this.openSettings() });
    this.cameras.main.fadeIn(650, 5, 10, 16);
    this.showStatus('The forest gives way to a sealed structure beneath the roots.');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  createTextures() {
    ensureCharacterTextures(this);
    // Permit direct scene launches during development, before an earlier scene
    // has generated the shared character textures.
    if (!this.textures.exists('kern')) this.makeCharacterTexture('kern', 0x7d8588, 0x596366);
    if (!this.textures.exists('mica')) this.makeCharacterTexture('mica', 0xb4869b, 0x694b61);
    if (!this.textures.exists('ruin-ground')) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x30383c, 1); g.fillRect(0, 0, 64, 48); g.fillStyle(0x536061, 1); g.fillRect(0, 0, 64, 4); g.fillStyle(0x1d252b, 1); g.fillRect(0, 43, 64, 5); g.fillStyle(0x738075, 1); g.fillRect(10, 17, 8, 2); g.fillRect(41, 31, 12, 2); g.generateTexture('ruin-ground', 64, 48); g.destroy();
    }
  }

  makeCharacterTexture(key, bodyColor, legColor) {
    const graphic = this.make.graphics({ x: 0, y: 0, add: false });
    graphic.fillStyle(0x262b31, 1); graphic.fillRoundedRect(5, 2, 30, 40, 7);
    graphic.fillStyle(bodyColor, 1); graphic.fillRoundedRect(8, 5, 24, 29, 6);
    graphic.fillStyle(0x242a2e, 1); graphic.fillRect(13, 16, 4, 3); graphic.fillRect(24, 16, 4, 3);
    graphic.fillStyle(0xe3bd72, 1); graphic.fillRect(14, 16, 2, 2); graphic.fillRect(25, 16, 2, 2);
    graphic.fillStyle(legColor, 1); graphic.fillRect(8, 34, 9, 9); graphic.fillRect(23, 34, 9, 9);
    graphic.generateTexture(key, 40, 46); graphic.destroy();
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
    this.player = this.physics.add.sprite(155, 590, 'kern-idle').setDepth(10).setCollideWorldBounds(true); this.player.body.setSize(25, 38); this.player.body.setOffset(11, 10);
    this.mica = this.physics.add.sprite(75, 590, 'mica-idle').setDepth(10).setCollideWorldBounds(true); this.mica.body.setSize(25, 38); this.mica.body.setOffset(11, 10);
    this.micaLabel = this.add.text(this.mica.x, 550, 'MICA', { fontFamily: 'monospace', fontSize: '10px', color: '#e1b8c9', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);
    this.physics.add.collider(this.player, this.ground); this.physics.add.collider(this.player, this.obstacles); this.physics.add.collider(this.mica, this.ground); this.physics.add.collider(this.mica, this.obstacles);
    this.playerAnimationController = new PlayerAnimationController(this, this.player);
    this.micaAnimationController = new MicaAnimationController(this, this.mica);
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 34, VIEW_WIDTH, 68, 0x111820, 0.91).setScrollFactor(0).setDepth(50);
    this.add.text(28, 17, 'ECHOES OF THE FIRST STONE', { fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad', fontStyle: 'bold', letterSpacing: 2 }).setScrollFactor(0).setDepth(51);
    this.add.text(29, 43, 'CHAPTER 03  /  THE FIRST ANCIENT RUINS', { fontFamily: 'monospace', fontSize: '10px', color: '#91a0a4', letterSpacing: 1 }).setScrollFactor(0).setDepth(51);
    this.statusText = this.add.text(28, VIEW_HEIGHT - 42, '', { fontFamily: 'monospace', fontSize: '13px', color: '#f0dfbd', backgroundColor: '#111820cc', padding: { x: 12, y: 8 }, wordWrap: { width: 720 } }).setScrollFactor(0).setDepth(51);
    this.add.text(VIEW_WIDTH - 24, VIEW_HEIGHT - 35, 'A / D  MOVE     SPACE  JUMP     E  INTERACT', { fontFamily: 'monospace', fontSize: '11px', color: '#b7c0bd', backgroundColor: '#111820cc', padding: { x: 10, y: 8 } }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(51);
    this.nearbyPrompt = this.add.text(VIEW_WIDTH / 2, VIEW_HEIGHT - 95, '', { fontFamily: 'monospace', fontSize: '15px', color: '#d8f4ea', backgroundColor: '#0b171bcc', padding: { x: 14, y: 9 } }).setOrigin(0.5).setScrollFactor(0).setDepth(52).setVisible(false);
  }

  createSystems() {
    this.dialogueManager = new DialogueManager(this, (active) => this.setMovementLocked(active));
    this.memoryManager = new MemoryFragmentManager(this);
    this.interactionManager = new InteractionManager(this.nearbyPrompt, () => this.movementLocked || this.memoryManager.active);
    this.objectiveTracker = new ObjectiveTracker(this); this.mission = new MissionManager((event) => this.handleMissionEvent(event)); this.storyTriggers = new StoryTriggerSystem();
    this.companionController = new CompanionController(this.mica, this.player);
    this.pressurePlate = new PressurePlate({ ...ruinsPuzzleConfig.pressurePlate, onActivate: () => this.activatePressurePlate() });
    this.alignmentPuzzle = new StoneAlignmentPuzzle(ruinsPuzzleConfig.alignment.stones, () => this.solveAlignmentPuzzle());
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
      this.stoneVisuals.set(stone.id, { visual, symbol });
    });
    this.add.text(1785, 510, 'CARVING: LEFT STONE FACES LEFT  /  RIGHT STONE FACES DOWN', { fontFamily: 'monospace', fontSize: '10px', color: '#a6c8c2' }).setOrigin(0.5).setDepth(5);
    this.memoryStone = this.add.circle(2160, 600, 34, 0x5e9993).setStrokeStyle(4, 0xbde4da).setDepth(5);
    this.add.text(2160, 540, 'REMEMBERING STONE', { fontFamily: 'monospace', fontSize: '10px', color: '#bde4da' }).setOrigin(0.5).setDepth(6);
  }

  createInteractables() {
    ruinsPuzzleConfig.alignment.stones.forEach((stone) => this.interactionManager.registerInteractable({ x: stone.x, y: 610, interactionRadius: 100, prompt: 'PRESS E TO ROTATE ANCIENT STONE', enabled: true, interact: () => this.rotateStone(stone.id) }));
    this.interactionManager.registerInteractable({ x: 2030, y: 610, interactionRadius: 110, prompt: 'PRESS E TO EXAMINE DAMAGED MURAL', enabled: true, interact: () => this.examineMural() });
    this.memoryTarget = { x: 2160, y: 610, interactionRadius: 105, prompt: 'PRESS E TO TOUCH REMEMBERING STONE', enabled: true, interact: () => this.activateMemoryStone() }; this.interactionManager.registerInteractable(this.memoryTarget);
    this.coreTarget = { x: 3050, y: 610, interactionRadius: 150, prompt: 'PRESS E TO APPROACH THE AWAKENED CORE', enabled: false, interact: () => this.completeChapter() }; this.interactionManager.registerInteractable(this.coreTarget);
  }

  restoreSavedProgress() {
    if (!this.scene.settings.data?.loaded) return;
    const savedMission = gameState.getState().story.currentMission;
    if (savedMission?.missionId !== 'first-ancient-ruins') return;
    this.mission.restoreState(savedMission);
    if (savedMission.objectiveText) this.objectiveTracker.showMission('CHAPTER: THE FIRST ANCIENT RUINS', savedMission.objectiveText);
    const objective = savedMission.objectiveId;
    if (['align-stones', 'enter-central', 'awaken-core'].includes(objective)) { this.pressurePlate.active = true; this.plateVisual.setFillStyle(0x9fcfca); this.openDoor('inner-door'); }
    if (['enter-central', 'awaken-core'].includes(objective)) this.openDoor('central-door');
    if (objective === 'awaken-core' || storyState.ruins.discoveries.has('central-arrival')) { this.coreTarget.enabled = true; this.centralSymbol.setColor('#d6fff1').setScale(1.25); }
    if (storyState.ruins.memoryFragments.has(firstStoneMemory.id)) this.memoryTarget.enabled = false;
  }

  createInput() { this.keys = this.input.keyboard.addKeys({ left: Phaser.Input.Keyboard.KeyCodes.A, right: Phaser.Input.Keyboard.KeyCodes.D, leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT, rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT, jump: Phaser.Input.Keyboard.KeyCodes.SPACE, upArrow: Phaser.Input.Keyboard.KeyCodes.UP, interact: Phaser.Input.Keyboard.KeyCodes.E }); }
  setupCamera() { this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT); this.cameras.main.setDeadzone(260, 100); this.cameras.main.startFollow(this.player, true, 0.08, 0.08); }

  update(time = 0) {
    if (!this.keys) return;
    if (this.pauseMenu?.update(!this.dialogueManager.isDialogueActive() && !this.memoryManager.active)) return;

    if (this.memoryManager.active) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.endMemoryFragment();
      const micaSnapshot = this.companionController.update(true);
      this.updateCharacterAnimations(time, micaSnapshot);
      return;
    }

    if (this.dialogueManager.isDialogueActive()) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.dialogueManager.advanceDialogue();
      const micaSnapshot = this.companionController.update(true);
      this.updateCharacterAnimations(time, micaSnapshot);
      return;
    }

    this.updatePlayerMovement();
    const micaSnapshot = this.companionController.update(this.movementLocked);
    this.updateCharacterAnimations(time, micaSnapshot);
    this.micaLabel.setPosition(this.mica.x, this.mica.y - 42);
    if (this.ruinsBackdrop) this.ruinsBackdrop.tilePositionX = this.cameras.main.scrollX * 0.1;
    this.pressurePlate.update(this.player);
    this.storyTriggers.update(this.player);
    this.interactionManager.updateInteraction(this.player);
    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) this.interactionManager.interact(this.player);
  }

  updateCharacterAnimations(time, micaSnapshot) {
    this.playerAnimationController?.updateFromPhysics(time, { interactionActive: this.movementLocked });
    this.micaAnimationController?.update(micaSnapshot, time);
    if (this.micaLabel?.active && this.mica?.active) this.micaLabel.setPosition(this.mica.x, this.mica.y - 42);
  }

  updatePlayerMovement() {
    if (this.movementLocked) { this.player.setVelocityX(0); return; }
    const direction = (this.keys.left.isDown || this.keys.leftArrow.isDown ? -1 : 0) + (this.keys.right.isDown || this.keys.rightArrow.isDown ? 1 : 0);
    this.player.setVelocityX(direction * PLAYER_SPEED); if (direction) this.player.setFlipX(direction < 0);
    if ((Phaser.Input.Keyboard.JustDown(this.keys.jump) || Phaser.Input.Keyboard.JustDown(this.keys.upArrow)) && this.player.body.blocked.down) this.player.setVelocityY(-JUMP_SPEED);
  }

  showEntranceDialogue() { storyState.ruins.discoveries.add('entrance'); this.dialogueManager.startDialogue('ruins-entrance', ruinsEntranceDialogue); }
  activatePressurePlate() {
    this.plateVisual.setFillStyle(0x9fcfca); this.openDoor('inner-door'); this.mission.completeObjective('find-plate'); this.mission.setObjective('align-stones', 'Align the ancient stones to open the central chamber.');
    this.dialogueManager.startDialogue('pressure-plate', pressurePlateDialogue);
  }
  rotateStone(id) {
    if (this.mission.getCurrentObjective() !== 'align-stones') return false;
    const stone = this.alignmentPuzzle.rotate(id); if (!stone) return false;
    this.stoneVisuals.get(id).symbol.setRotation(stone.state * (Math.PI / 2));
    const directions = ['RIGHT', 'DOWN', 'LEFT', 'UP'];
    this.showStatus(`The ${id === 'sun-stone' ? 'left' : 'right'} stone now faces ${directions[stone.state]}.`); return true;
  }
  solveAlignmentPuzzle() {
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
  openDoor(id) { const door = this.doors[id]; if (!door || door.open) return; door.open = true; door.visual.setVisible(false); door.blocker.destroy(); }
  handleMissionEvent(event) { if (event.type === 'objective') this.objectiveTracker.showMission('CHAPTER: THE FIRST ANCIENT RUINS', event.text); if (event.type === 'complete') this.objectiveTracker.showCompletion('OBJECTIVE COMPLETE'); if (event.type === 'missionComplete') this.objectiveTracker.showCompletion('CHAPTER COMPLETE'); }
  setMovementLocked(locked) { this.movementLocked = locked; this.playerAnimationController?.setInteractionActive(locked); this.micaAnimationController?.setDialogueActive(locked); if (locked) { this.player?.setVelocityX(0); this.mica?.setVelocityX(0); } }
  showStatus(message) { this.statusText.setText(message); }
  saveProgress() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); const saved = saveManager.saveGame(); if (saved) this.showStatus('GAME SAVED'); return saved; }
  returnToMenu() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); this.scene.start('MainMenuScene'); }
  openSettings() { gameState.updateFromScene('AncientRuinsScene', this.player, this.mission, 'central-chamber'); this.scene.start('SettingsScene', { returnScene: 'AncientRuinsScene' }); }
  shutdown() { this.dialogueManager?.destroy(); this.memoryManager?.destroy(); this.interactionManager?.destroy(); this.objectiveTracker?.destroy(); this.pauseMenu?.destroy(); this.playerAnimationController?.destroy(); this.micaAnimationController?.destroy(); this.companionController?.destroy(); }
}
