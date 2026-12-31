import { storyState } from '../data/StoryState.js';

const SAVE_VERSION = 1;
const chapterForScene = { MiningSettlementScene: 1, WildernessScene: 2, AncientRuinsScene: 3 };

const cloneStory = () => ({
  trappedWorkerDecision: storyState.trappedWorkerDecision,
  wilderness: {
    discoveries: [...storyState.wilderness.discoveries],
    conversations: [...storyState.wilderness.conversations],
    lostTraveller: storyState.wilderness.lostTraveller,
    campRested: storyState.wilderness.campRested,
  },
  ruins: {
    discoveries: [...storyState.ruins.discoveries],
    memoryFragments: [...storyState.ruins.memoryFragments],
    chapterComplete: storyState.ruins.chapterComplete,
    puzzles: {
      pressurePlateActive: Boolean(storyState.ruins.puzzles?.pressurePlateActive),
      alignmentStates: { ...(storyState.ruins.puzzles?.alignmentStates ?? {}) },
      openedDoors: [...(storyState.ruins.puzzles?.openedDoors ?? [])],
    },
  },
});

const resetRuntimeStory = () => {
  storyState.trappedWorkerDecision = null;
  storyState.wilderness = { discoveries: new Set(), conversations: new Set(), lostTraveller: 'unstarted', campRested: false };
  storyState.ruins = {
    discoveries: new Set(),
    memoryFragments: new Set(),
    chapterComplete: false,
    puzzles: { pressurePlateActive: false, alignmentStates: {}, openedDoors: new Set() },
  };
};

/** The only source of serializable game progress. Phaser objects never enter this state. */
export class GameStateManager {
  constructor() { this.activeSlotId = null; this.reset(); }

  reset() {
    resetRuntimeStory();
    this.state = {
      version: SAVE_VERSION, createdAt: Date.now(), updatedAt: Date.now(), playtime: 0,
      player: { name: 'Kern', position: { x: 155, y: 590 }, health: 100 },
      world: { currentScene: 'MiningSettlementScene', checkpointId: 'work-yard', discoveredLocations: [] },
      story: { currentChapter: 1, currentMission: null, completedMissions: [], decisions: {}, discoveredSecrets: [], completedDialogues: [] },
      relationships: { characters: {}, factions: {} },
    };
    this.sessionStartedAt = Date.now();
    return this.state;
  }

  startNewGame(slotId) { this.reset(); this.activeSlotId = slotId; return this.getState(); }
  getState() { return structuredClone(this.state); }
  getActiveSlotId() { return this.activeSlotId; }
  setActiveSlot(slotId) { this.activeSlotId = slotId; }

  updateFromScene(sceneKey, player, mission = null, checkpointId = null) {
    if (!this.state) this.reset();
    this.state.playtime += Math.max(0, Date.now() - this.sessionStartedAt);
    this.sessionStartedAt = Date.now();
    this.state.updatedAt = Date.now();
    this.state.world.currentScene = sceneKey;
    this.state.world.checkpointId = checkpointId || this.state.world.checkpointId;
    this.state.story.currentChapter = chapterForScene[sceneKey] || this.state.story.currentChapter;
    if (player) this.state.player.position = { x: Math.round(player.x), y: Math.round(player.y) };
    if (mission) {
      this.state.story.currentMission = mission.exportState?.() || null;
      this.state.story.completedMissions = this.state.story.currentMission?.completedMissions || [];
    }
    this.state.story.decisions = { trappedWorkerDecision: storyState.trappedWorkerDecision };
    this.state.story.runtime = cloneStory();
    return this.getState();
  }

  prepareSaveData() { this.updateFromScene(this.state.world.currentScene); return this.getState(); }

  restore(saveData) {
    this.state = structuredClone(saveData);
    this.activeSlotId = saveData.slotId;
    this.sessionStartedAt = Date.now();
    const runtime = saveData.story?.runtime;
    resetRuntimeStory();
    if (!runtime) return this.getState();
    storyState.trappedWorkerDecision = runtime.trappedWorkerDecision || null;
    storyState.wilderness = {
      discoveries: new Set(runtime.wilderness?.discoveries || []), conversations: new Set(runtime.wilderness?.conversations || []),
      lostTraveller: runtime.wilderness?.lostTraveller || 'unstarted', campRested: Boolean(runtime.wilderness?.campRested),
    };
    const savedPuzzles = runtime.ruins?.puzzles ?? {};
    storyState.ruins = {
      discoveries: new Set(runtime.ruins?.discoveries || []),
      memoryFragments: new Set(runtime.ruins?.memoryFragments || []),
      chapterComplete: Boolean(runtime.ruins?.chapterComplete),
      puzzles: {
        pressurePlateActive: Boolean(savedPuzzles.pressurePlateActive),
        alignmentStates: { ...(savedPuzzles.alignmentStates ?? {}) },
        openedDoors: new Set(savedPuzzles.openedDoors ?? []),
      },
    };
    return this.getState();
  }

  getSceneStart() { return { sceneKey: this.state.world.currentScene, position: this.state.player.position }; }
  applyPosition(player) { const p = this.state?.player?.position; if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) player.setPosition(p.x, p.y); }
}

export const gameState = new GameStateManager();
export { SAVE_VERSION };
