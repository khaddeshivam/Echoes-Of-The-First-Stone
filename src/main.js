import Phaser from 'phaser';
import { GAME_CONFIG } from './config/GameSettings.js';
import { MainMenuScene } from './scenes/MainMenuScene.js';
import { SaveSlotScene } from './scenes/SaveSlotScene.js';
import { SettingsScene } from './scenes/SettingsScene.js';
import { CreditsScene } from './scenes/CreditsScene.js';
import { MiningSettlementScene } from './scenes/MiningSettlementScene.js';
import { WildernessScene } from './scenes/WildernessScene.js';
import { AncientRuinsScene } from './scenes/AncientRuinsScene.js';
import './style.css';

const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: GAME_CONFIG.width,
  height: GAME_CONFIG.height,
  backgroundColor: '#111820',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_CONFIG.width,
    height: GAME_CONFIG.height,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: GAME_CONFIG.player.gravity },
      debug: false,
    },
  },
  // Phaser starts the first scene in this list. Keep MainMenuScene first so
  // New Game, Continue, Load, Settings and Credits remain the normal entry.
  scene: [
    MainMenuScene,
    SaveSlotScene,
    SettingsScene,
    CreditsScene,
    MiningSettlementScene,
    WildernessScene,
    AncientRuinsScene,
  ],
};

new Phaser.Game(gameConfig);
