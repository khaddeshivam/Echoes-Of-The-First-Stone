import Phaser from 'phaser';
import { storyState } from '../data/StoryState.js';
import { abandonedPackDialogue, campDialogue, caveDialogue, compassFoundDialogue, stoneDialogue, travellerAcceptedDialogue, travellerCompleteDialogue, travellerDeclinedDialogue, travellerGreeting, wildernessArrivalDialogue } from '../data/dialogues/wildernessDialogues.js';
import { ChoiceSystem } from '../systems/ChoiceSystem.js';
import { CompanionController } from '../systems/CompanionController.js';
import { DialogueManager } from '../systems/DialogueManager.js';
import { InteractionManager } from '../systems/InteractionManager.js';
import { MissionManager } from '../systems/MissionManager.js';
import { StoryTriggerSystem } from '../systems/StoryTriggerSystem.js';
import { SceneTransitionSystem } from '../systems/SceneTransitionSystem.js';
import { ObjectiveTracker } from '../ui/ObjectiveTracker.js';
import { gameState } from '../systems/GameStateManager.js';
import { saveManager } from '../systems/SaveManager.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { NotificationFeed } from '../ui/NotificationFeed.js';
import { preloadCharacterSheets, registerCharacterAnimations } from '../systems/CharacterAnimationRegistry.js';
import { PlayerAnimationController } from '../systems/PlayerAnimationController.js';
import { MicaAnimationController } from '../systems/MicaAnimationController.js';
import wildernessBackdrop from '../assets/backgrounds/wilderness-ruins-v1.png';

const WORLD_WIDTH = 3200;
const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const PLAYER_SPEED = 240;
const JUMP_SPEED = 470;

export class WildernessScene extends Phaser.Scene {
  constructor() {
    super('WildernessScene');
    this.movementLocked = false;
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT);
    registerCharacterAnimations(this);
    this.createTextures();
    this.createWorld();
    this.createCharacters();
    if (this.scene.settings.data?.loaded) gameState.applyPosition(this.player);
    this.createHud();
    this.notificationFeed = new NotificationFeed(this);
    this.createSystems();
    this.createInteractables();
    this.restoreSavedProgress();
    this.createInput();
    this.pauseMenu = new PauseMenu(this, {
      onSave: () => this.saveProgress(),
      onReturnToMenu: () => this.returnToMenu(),
      onSettings: () => this.openSettings(),
      onStateChange: (active) => { if (active) this.interactionManager?.clearActiveTarget(true); },
    });
    this.setupCamera();
    this.cameras.main.fadeIn(650, 7, 11, 15);
    this.showStatus('The old wilderness opens before you. Follow the lanterns east to the camp.');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.shutdown, this);
  }

  preload() {
    if (!this.textures.exists('wilderness-ruins-backdrop')) this.load.image('wilderness-ruins-backdrop', wildernessBackdrop);
    preloadCharacterSheets(this);
  }

  createTextures() {
    if (this.textures.exists('wilderness-ground')) return;
    const ground = this.make.graphics({ x: 0, y: 0, add: false });
    ground.fillStyle(0x304840, 1); ground.fillRect(0, 0, 64, 48);
    ground.fillStyle(0x49604d, 1); ground.fillRect(0, 0, 64, 5);
    ground.fillStyle(0x20352f, 1); ground.fillRect(0, 43, 64, 5);
    ground.fillStyle(0x64805a, 1); ground.fillRect(10, 15, 7, 3); ground.fillRect(43, 29, 11, 3);
    ground.generateTexture('wilderness-ground', 64, 48); ground.destroy();
  }

  createWorld() {
    this.add.rectangle(WORLD_WIDTH / 2, 290, WORLD_WIDTH, 580, 0x172d32).setDepth(-30);
    // Keep collision props in front, while replacing the old flat hill fill
    // with the illustrated wilderness plate.
    this.wildernessBackdrop = this.add.tileSprite(WORLD_WIDTH / 2, 360, WORLD_WIDTH, VIEW_HEIGHT, 'wilderness-ruins-backdrop').setDepth(-10).setAlpha(0.88);
    this.add.circle(500, 115, 54, 0xd7c178, 0.45).setDepth(-28);
    this.drawHills(); this.drawRiver();
    this.ground = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_WIDTH; x += 64) this.ground.create(x + 32, 664, 'wilderness-ground').refreshBody();
    this.obstacles = this.physics.add.staticGroup();
    this.drawForest(); this.drawLandmarks(); this.drawCamp();
  }

  drawHills() {
    const hills = this.add.graphics().setDepth(-25);
    hills.fillStyle(0x27423f, 1); hills.beginPath(); hills.moveTo(0, 540);
    for (let x = 0; x <= WORLD_WIDTH; x += 260) hills.lineTo(x, 300 + ((x / 260) % 2) * 80);
    hills.lineTo(WORLD_WIDTH, 590); hills.lineTo(0, 590); hills.closePath(); hills.fillPath();
    const farTrees = this.add.graphics().setDepth(-20); farTrees.fillStyle(0x203b37, 1);
    for (let x = 40; x < WORLD_WIDTH; x += 105) farTrees.fillTriangle(x, 420 - (x % 4) * 12, x - 35, 500, x + 35, 500);
  }

  drawRiver() {
    const river = this.add.graphics().setDepth(-5);
    river.fillStyle(0x315a63, 1); river.fillRect(1040, 590, 430, 70);
    river.fillStyle(0x6997a0, 0.4); river.fillRect(1080, 605, 130, 3); river.fillRect(1270, 632, 110, 3);
    this.add.rectangle(1255, 620, 130, 18, 0x715c42).setStrokeStyle(3, 0x2c302d).setDepth(2);
    [1205, 1255, 1305].forEach((x) => this.add.rectangle(x, 610, 8, 45, 0x4c3c2d).setDepth(1));
  }

  drawForest() {
    [[420, 575], [480, 575], [720, 580], [785, 582], [1030, 590], [1510, 575], [1575, 575], [1790, 590], [1855, 585], [2320, 575], [2400, 580], [2730, 575], [2800, 580], [2940, 580]].forEach(([x, y]) => this.addTree(x, y));
    this.addCliff(820, 612, 145, 55); this.addCliff(1420, 610, 110, 55); this.addCliff(2550, 610, 125, 55);
    [300, 930, 1640, 2220, 3010].forEach((x) => this.addLantern(x));
    [220, 680, 1140, 1710, 2140, 2680, 3090].forEach((x, index) => {
      const firefly = this.add.circle(x, 455 + (index % 3) * 36, 3, 0xf1cf79, 0.75).setDepth(6);
      this.tweens.add({ targets: firefly, alpha: { from: 0.18, to: 0.95 }, y: firefly.y - 10, duration: 1100 + index * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  addTree(x, y) {
    this.add.rectangle(x, y, 18, 120, 0x4e3b2d).setDepth(1);
    this.add.circle(x, y - 80, 48, 0x285143).setDepth(2); this.add.circle(x - 30, y - 55, 34, 0x35634c).setDepth(2); this.add.circle(x + 30, y - 55, 34, 0x35634c).setDepth(2);
    // Trees frame the trail; only cliffs are solid so the central route remains walkable.
  }

  addCliff(x, y, width, height) {
    const cliff = this.add.rectangle(x, y, width, height, 0x45514a).setStrokeStyle(4, 0x26332f).setDepth(1);
    this.physics.add.existing(cliff, true); this.obstacles.add(cliff);
  }

  addLantern(x) {
    this.add.rectangle(x, 570, 6, 145, 0x342c28).setDepth(2); this.add.circle(x, 510, 16, 0xd8af64, 0.17).setDepth(1); this.add.rectangle(x, 500, 14, 16, 0xd8af64).setDepth(3);
  }

  drawLandmarks() {
    this.add.text(875, 535, 'ANCIENT STONES', { fontFamily: 'monospace', fontSize: '10px', color: '#b7c0bd' }).setOrigin(0.5).setDepth(4);
    [830, 875, 920].forEach((x, index) => this.add.rectangle(x, 600 - index * 16, 24, 75 + index * 12, 0x79816e).setStrokeStyle(2, 0x3a443d).setDepth(3));
    this.add.text(1510, 535, 'FERN CAVE', { fontFamily: 'monospace', fontSize: '10px', color: '#b7c0bd' }).setOrigin(0.5).setDepth(4);
    this.add.ellipse(1510, 602, 95, 86, 0x101d21).setStrokeStyle(4, 0x527457).setDepth(2);
    for (let x = 1465; x <= 1555; x += 18) this.add.triangle(x, 570, 0, 36, 12, 0, 24, 36, 0x477a55).setDepth(3);
    this.add.rectangle(2650, 615, 58, 32, 0x6b523d).setStrokeStyle(3, 0x2d302c).setDepth(3);
    this.add.text(2650, 565, 'OLD PACK', { fontFamily: 'monospace', fontSize: '10px', color: '#d5bb80' }).setOrigin(0.5).setDepth(4);
    this.add.circle(1900, 602, 108, 0x547b55, 0.28).setDepth(-1);
    this.add.text(1900, 530, 'HIDDEN CLEARING', { fontFamily: 'monospace', fontSize: '10px', color: '#a9c9ad' }).setOrigin(0.5).setDepth(4);
    this.add.rectangle(1900, 612, 46, 54, 0x657064).setStrokeStyle(3, 0x303a37).setDepth(3);
  }

  drawCamp() {
    this.add.rectangle(3040, 622, 250, 80, 0x4a493c, 0.85).setDepth(0); this.add.circle(3040, 605, 27, 0xdf8c43, 0.22).setDepth(1); this.add.circle(3040, 615, 13, 0xf2c26f).setDepth(3);
    this.add.triangle(2965, 615, 0, 54, 54, 0, 108, 54, 0x6a5a45).setStrokeStyle(3, 0x2d302c).setDepth(2);
    this.add.text(3040, 545, 'WAYFARER CAMP', { fontFamily: 'monospace', fontSize: '11px', color: '#f1d7a1', fontStyle: 'bold' }).setOrigin(0.5).setDepth(4);
  }

  createCharacters() {
    this.player = this.physics.add.sprite(180, 590, 'kern-sheet').setOrigin(0.5, 1).setDepth(10).setCollideWorldBounds(true);
    this.player.body.setSize(32, 48); this.player.body.setOffset(8, 16);
    this.playerAnimationController = new PlayerAnimationController(this, this.player);

    this.mica = this.physics.add.sprite(95, 590, 'mica-sheet').setOrigin(0.5, 1).setDepth(10).setCollideWorldBounds(true);
    this.mica.body.setSize(24, 40); this.mica.body.setOffset(12, 24);
    this.micaLabel = this.add.text(this.mica.x, this.mica.y - 66, 'MICA', { fontFamily: 'monospace', fontSize: '10px', color: '#e1b8c9', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);
    this.physics.add.collider(this.player, this.ground); this.physics.add.collider(this.player, this.obstacles); this.physics.add.collider(this.mica, this.ground); this.physics.add.collider(this.mica, this.obstacles);
  }

  createHud() {
    this.add.rectangle(VIEW_WIDTH / 2, 34, VIEW_WIDTH, 68, 0x111820, 0.9).setScrollFactor(0).setDepth(50);
    this.add.text(28, 17, 'ECHOES OF THE FIRST STONE', { fontFamily: 'monospace', fontSize: '17px', color: '#e8d5ad', fontStyle: 'bold', letterSpacing: 2 }).setScrollFactor(0).setDepth(51);
    this.add.text(29, 43, 'CHAPTER 02  /  THE FORGOTTEN WILDERNESS', { fontFamily: 'monospace', fontSize: '10px', color: '#91a0a4', letterSpacing: 1 }).setScrollFactor(0).setDepth(51);
    this.statusText = this.add.text(28, VIEW_HEIGHT - 42, '', { fontFamily: 'monospace', fontSize: '13px', color: '#f0dfbd', backgroundColor: '#111820cc', padding: { x: 12, y: 8 }, wordWrap: { width: 720 } }).setScrollFactor(0).setDepth(51);
    this.add.text(VIEW_WIDTH - 24, VIEW_HEIGHT - 35, 'A / D  MOVE     SPACE  JUMP     E  INTERACT', { fontFamily: 'monospace', fontSize: '11px', color: '#b7c0bd', backgroundColor: '#111820cc', padding: { x: 10, y: 8 } }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(51);
  }

  createSystems() {
    this.dialogueManager = new DialogueManager(this, (active) => this.setMovementLocked(active));
    this.choiceSystem = new ChoiceSystem(this, (active) => this.setMovementLocked(active));
    this.interactionManager = new InteractionManager(this, {
      externalInput: true,
      isLocked: () => this.movementLocked || this.choiceSystem?.active || this.pauseMenu?.active,
      onFeedback: (event) => {
        if (event.message) this.showStatus(event.message);
      },
    });
    this.objectiveTracker = new ObjectiveTracker(this); this.sideMission = new MissionManager((event) => this.handleSideMissionEvent(event)); this.storyTriggers = new StoryTriggerSystem();
    this.sceneTransition = new SceneTransitionSystem(this);
    this.companionController = new CompanionController(this.mica, this.player);
    this.micaAnimationController = new MicaAnimationController(this, this.mica, this.companionController, this.player);
    this.storyTriggers.registerAreaTrigger({ id: 'wilderness-arrival', x: 250, y: 480, width: 480, height: 180, condition: () => !storyState.wilderness.conversations.has('arrival'), onEnter: () => this.startOneTimeConversation('arrival', wildernessArrivalDialogue) });
    this.storyTriggers.registerAreaTrigger({ id: 'camp-approach', x: 2860, y: 480, width: 300, height: 180, condition: () => !storyState.wilderness.conversations.has('camp-approach'), onEnter: () => this.startOneTimeConversation('camp-approach', [{ speaker: 'MICA', text: 'A campfire. We can finally breathe for a moment.' }]) });
  }

  createInteractables() {
    this.registerDiscovery({ id: 'stone-formation', x: 875, y: 610, prompt: 'PRESS E TO EXAMINE ANCIENT STONES', dialogue: stoneDialogue, reward: 'You trace an unfamiliar symbol into your field notes.' });
    this.registerDiscovery({ id: 'fern-cave', x: 1510, y: 610, prompt: 'PRESS E TO EXPLORE FERN CAVE', dialogue: caveDialogue, reward: 'You discover a hidden route through the ferns.' });
    this.registerDiscovery({ id: 'abandoned-pack', x: 2650, y: 610, prompt: 'PRESS E TO EXAMINE OLD PACK', dialogue: abandonedPackDialogue, reward: 'A torn trail map hints at a forgotten eastern route.' });
    this.registerDiscovery({ id: 'hidden-clearing', x: 1900, y: 610, prompt: 'PRESS E TO READ THE WEATHERED WAYMARK', dialogue: [{ speaker: 'MICA', text: 'This clearing was kept hidden on purpose.' }, { speaker: 'KERN', text: 'The mark points east — toward ruins, not a road.' }], reward: 'A concealed waymark confirms the eastern ruins route.', micaInterest: 1900 });
    this.camp = {
      id: 'wayfarer-camp', name: 'Wayfarer Camp', type: 'checkpoint', x: 3040, y: 610,
      interactionRadius: 130, priority: 8, prompt: 'PRESS E TO REST AT CAMP', enabled: true,
      interact: () => this.restAtCamp(),
      unavailableText: 'The camp cannot be used right now.',
    };
    this.interactionManager.registerInteractable(this.camp);
    this.add.rectangle(3170, 565, 46, 155, 0x3c564f).setStrokeStyle(4, 0x8ebbad).setDepth(3);
    this.add.text(3170, 460, 'RUINS BELOW', { fontFamily: 'monospace', fontSize: '11px', color: '#c7e5da', fontStyle: 'bold' }).setOrigin(0.5).setDepth(4);
    this.ruinsEntrance = {
      id: 'ruins-entrance', name: 'Ancient Ruins', type: 'door', x: 3170, y: 610,
      interactionRadius: 110, priority: 10, prompt: 'PRESS E TO ENTER ANCIENT RUINS', enabled: true,
      interact: () => this.enterRuins(),
      unavailableText: 'The entrance is not ready to be used.',
    };
    this.interactionManager.registerInteractable(this.ruinsEntrance);
    this.createTraveller();
    this.micaInteractable = {
      id: 'mica-companion-wilderness', name: 'Mica', type: 'npc',
      getInteractionPosition: () => ({ x: this.mica?.x ?? 0, y: this.mica?.y ?? 0 }),
      interactionRadius: 72, priority: 5, prompt: 'PRESS E TO TALK TO MICA', enabled: true,
      interact: () => this.talkToMica(),
    };
    this.interactionManager.registerInteractable(this.micaInteractable);
    this.satchel = {
      id: 'traveller-brass-compass', name: 'Brass Compass', type: 'discovery', x: 1510, y: 610,
      interactionRadius: 105, priority: 7, prompt: 'PRESS E TO PICK UP BRASS COMPASS',
      enabled: false, interact: () => this.collectCompass(),
      unavailableText: 'The compass is not part of your current task.',
    };
    this.interactionManager.registerInteractable(this.satchel);
    this.compassMarker = this.add.container(1510, 578).setDepth(8).setVisible(false);
    const compassGlow = this.add.circle(0, 0, 25, 0xd8af64, 0.2);
    const compass = this.add.circle(0, 0, 10, 0xd8af64).setStrokeStyle(3, 0xf1d7a1);
    const compassLabel = this.add.text(0, -38, 'BRASS COMPASS', { fontFamily: 'monospace', fontSize: '10px', color: '#f1d7a1', fontStyle: 'bold' }).setOrigin(0.5);
    this.compassMarker.add([compassGlow, compass, compassLabel]);
  }

  restoreSavedProgress() {
    if (!this.scene.settings.data?.loaded) return;
    const savedMission = gameState.getState().story.currentMission;
    if (savedMission?.missionId === 'lost-traveller') this.sideMission.restoreState(savedMission);
    if (savedMission?.missionId === 'lost-traveller' && savedMission.objectiveText) this.objectiveTracker.showMission('SIDE MISSION: THE LOST TRAVELLER', savedMission.objectiveText);
    const travellerState = storyState.wilderness.lostTraveller;
    if (travellerState === 'accepted') { this.satchel.enabled = true; this.compassMarker.setVisible(true); }
    if (travellerState === 'found') this.traveller.prompt = 'PRESS E TO RETURN BRASS COMPASS';
  }

  registerDiscovery({ id, x, y, prompt, dialogue, reward, micaInterest = x }) {
    const target = {
      id: `wilderness-discovery-${id}`, name: id.replaceAll('-', ' '), type: 'discovery',
      x, y, interactionRadius: 105, priority: 3, prompt,
      enabled: !storyState.wilderness.discoveries.has(id),
      interact: () => {
      if (storyState.wilderness.discoveries.has(id)) return false;
      storyState.wilderness.discoveries.add(id); target.enabled = false;
      this.dialogueManager.startDialogue(`discovery-${id}`, dialogue, () => { this.companionController.showInterest(micaInterest); this.micaAnimationController?.react('delight', 800); this.showStatus(`DISCOVERY: ${reward}`); }); return true;
    }};
    this.interactionManager.registerInteractable(target);
  }

  createTraveller() {
    const sprite = this.add.circle(2180, 607, 20, 0x8d735c).setStrokeStyle(3, 0x2c302d).setDepth(10);
    this.add.text(2180, 558, 'TRAVELLER', { fontFamily: 'monospace', fontSize: '10px', color: '#e5c59c', fontStyle: 'bold' }).setOrigin(0.5).setDepth(11);
    this.traveller = {
      id: 'lost-traveller-npc', name: 'Lost Traveller', type: 'npc',
      x: sprite.x, y: sprite.y, interactionRadius: 115, priority: 9,
      prompt: 'PRESS E TO SPEAK WITH TRAVELLER', enabled: true,
      interact: () => this.talkToTraveller(),
    };
    this.interactionManager.registerInteractable(this.traveller);
  }

  createInput() { this.keys = this.input.keyboard.addKeys({ left: Phaser.Input.Keyboard.KeyCodes.A, right: Phaser.Input.Keyboard.KeyCodes.D, jump: Phaser.Input.Keyboard.KeyCodes.SPACE, interact: Phaser.Input.Keyboard.KeyCodes.E, leftArrow: Phaser.Input.Keyboard.KeyCodes.LEFT, rightArrow: Phaser.Input.Keyboard.KeyCodes.RIGHT, upArrow: Phaser.Input.Keyboard.KeyCodes.UP, choiceOne: Phaser.Input.Keyboard.KeyCodes.ONE, choiceTwo: Phaser.Input.Keyboard.KeyCodes.TWO }); }
  setupCamera() { this.cameras.main.setBounds(0, 0, WORLD_WIDTH, VIEW_HEIGHT); this.cameras.main.setDeadzone(260, 100); this.cameras.main.startFollow(this.player, true, 0.08, 0.08); }

  update() {
    if (!this.keys) return;
    if (this.pauseMenu?.update(!this.dialogueManager.isDialogueActive() && !this.choiceSystem.active)) return;

    if (this.choiceSystem.active) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.choiceOne)) this.choiceSystem.choose(0);
      if (Phaser.Input.Keyboard.JustDown(this.keys.choiceTwo)) this.choiceSystem.choose(1);
      this.companionController.update(true);
      this.updateCharacterAnimations({ dialogue: false, blocked: true });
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
    this.wildernessBackdrop.tilePositionX = this.cameras.main.scrollX * 0.14;
    this.storyTriggers.update(this.player);
    this.micaLabel.setPosition(this.mica.x, this.mica.y - 66);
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

  setMovementLocked(locked) {
    this.movementLocked = locked;
    if (locked) {
      this.player?.setVelocity(0, 0);
      this.mica?.setVelocityX(0);
      this.interactionManager?.clearActiveTarget(true);
    }
  }

  startOneTimeConversation(id, dialogue) {
    if (this.dialogueManager.isDialogueActive() || storyState.wilderness.conversations.has(id)) return false;
    const started = this.dialogueManager.startDialogue(`wilderness-${id}`, dialogue);
    if (started) storyState.wilderness.conversations.add(id);
    return started;
  }

  talkToMica() {
    let lines;
    if (storyState.wilderness.lostTraveller === 'accepted') {
      lines = [
        { speaker: 'MICA', text: 'The traveller looked frightened, not careless. I hope the compass helps them find their way.' },
        { speaker: 'KERN', text: 'We will find it. We should finish what we promised.' },
      ];
    } else if (storyState.wilderness.campRested) {
      lines = [
        { speaker: 'MICA', text: 'I slept better than I expected. Do not mistake that for wanting to stay here.' },
        { speaker: 'KERN', text: 'I would not. There are still questions waiting for us.' },
      ];
    } else {
      lines = [
        { speaker: 'MICA', text: 'The trail keeps changing, but the old stone markings all point east.' },
        { speaker: 'KERN', text: 'Then we keep moving. I want to know why they feel familiar.' },
      ];
    }
    const started = this.dialogueManager.startDialogue('mica-companion-wilderness', lines);
    if (started) this.micaAnimationController?.react('concerned', 650);
    return started;
  }

  talkToTraveller() {
    const state = storyState.wilderness.lostTraveller;
    if (state === 'found') return this.dialogueManager.startDialogue('traveller-return', travellerCompleteDialogue, () => this.completeLostTravellerMission());
    if (state === 'complete') return this.dialogueManager.startDialogue('traveller-thanks', [{ speaker: 'TRAVELLER', text: 'Thank you again. The marked trail token is yours to keep.' }]);
    if (state === 'accepted') return this.dialogueManager.startDialogue('traveller-reminder', [{ speaker: 'TRAVELLER', text: 'The compass should be near the fern cave, west of the river.' }]);
    return this.dialogueManager.startDialogue('traveller-greeting', travellerGreeting, () => this.offerTravellerMission());
  }

  offerTravellerMission() { this.choiceSystem.show({ title: 'HELP THE LOST TRAVELLER?', options: [{ label: 'ACCEPT — search the fern cave for the brass compass.' }, { label: 'DECLINE — continue along the wilderness trail.' }], onSelect: (index) => (index === 0 ? this.acceptTravellerMission() : this.declineTravellerMission()) }); }
  acceptTravellerMission() {
    storyState.wilderness.lostTraveller = 'accepted';
    this.satchel.enabled = true;
    this.compassMarker.setVisible(true);
    this.sideMission.startMission('lost-traveller', { id: 'find-compass', text: 'Find the glowing brass compass at Fern Cave.' });
    this.dialogueManager.startDialogue('traveller-accepted', travellerAcceptedDialogue);
  }
  declineTravellerMission() { storyState.wilderness.lostTraveller = 'declined'; this.dialogueManager.startDialogue('traveller-declined', travellerDeclinedDialogue); }
  collectCompass() {
    if (storyState.wilderness.lostTraveller !== 'accepted') return false;
    this.satchel.enabled = false;
    this.compassMarker.setVisible(false);
    storyState.wilderness.lostTraveller = 'found';
    this.traveller.prompt = 'PRESS E TO RETURN BRASS COMPASS';
    this.sideMission.completeObjective('find-compass');
    this.sideMission.setObjective('return-compass', 'Return the brass compass to the traveller east of the river.');
    return this.dialogueManager.startDialogue('compass-found', compassFoundDialogue, () => this.showStatus('The compass is safe. Return it to the Traveller.'));
  }
  completeLostTravellerMission() {
    if (storyState.wilderness.lostTraveller !== 'found') return;
    storyState.wilderness.lostTraveller = 'complete';
    this.traveller.prompt = 'PRESS E TO SPEAK WITH TRAVELLER';
    this.sideMission.completeObjective('return-compass');
    this.sideMission.completeMission('lost-traveller');
    this.saveProgress();
    this.showStatus('SIDE MISSION COMPLETE: The traveller gives you a marked trail token.');
  }
  enterRuins() {
    gameState.updateFromScene('AncientRuinsScene', { x: 155, y: 590 }, null, 'ruins-entrance');
    saveManager.saveGame();
    this.setMovementLocked(true);
    return this.sceneTransition.transitionTo('AncientRuinsScene');
  }
  restAtCamp() { if (storyState.wilderness.campRested) return this.dialogueManager.startDialogue('camp-repeat', [{ speaker: 'MICA', text: 'The fire is warm. We should remember this place.' }]); storyState.wilderness.campRested = true; return this.dialogueManager.startDialogue('camp-rest', campDialogue, () => { this.companionController.showInterest(2990, { duration: 2600 }); this.saveProgress(); this.showStatus('CAMP RESTED: Progress saved at the campfire.'); }); }
  handleSideMissionEvent(event) { if (event.type === 'objective') this.objectiveTracker.showMission('SIDE MISSION: THE LOST TRAVELLER', event.text); if (event.type === 'complete') this.objectiveTracker.showCompletion('SIDE OBJECTIVE COMPLETE'); if (event.type === 'missionComplete') this.objectiveTracker.showCompletion('SIDE MISSION COMPLETE'); }
  showStatus(message, type = 'info') { if (this.notificationFeed) this.notificationFeed.show(message, { type, duration: 3000 }); else this.statusText?.setText(message); }
  saveProgress() { gameState.updateFromScene('WildernessScene', this.player, this.sideMission, 'wayfarer-camp'); const saved = saveManager.saveGame(); if (saved) this.showStatus('GAME SAVED'); return saved; }
  returnToMenu() { gameState.updateFromScene('WildernessScene', this.player, this.sideMission, 'wayfarer-camp'); this.scene.start('MainMenuScene'); }
  openSettings() { gameState.updateFromScene('WildernessScene', this.player, this.sideMission, 'wayfarer-camp'); this.scene.start('SettingsScene', { returnScene: 'WildernessScene' }); }
  shutdown() { this.dialogueManager?.destroy(); this.choiceSystem?.destroy(); this.interactionManager?.destroy(); this.objectiveTracker?.destroy(); this.pauseMenu?.destroy(); this.playerAnimationController?.destroy(); this.micaAnimationController?.destroy(); }
}
