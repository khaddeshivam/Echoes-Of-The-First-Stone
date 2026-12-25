import Phaser from 'phaser';
import { GAME_CONFIG } from './config/GameSettings.js';
import { MiningSettlementScene } from './scenes/MiningSettlementScene.js';
import './style.css';

const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: GAME_CONFIG.width,
  height: GAME_CONFIG.height,
  backgroundColor: '#171d27',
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
  scene: [MiningSettlementScene],
};

new Phaser.Game(gameConfig);
