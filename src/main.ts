import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { MenuScene } from './scenes/MenuScene';
import { GAME_HEIGHT, GAME_WIDTH, computeZoom, view } from './constants';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: Math.round(GAME_WIDTH * view.zoom),
  height: Math.round(GAME_HEIGHT * view.zoom),
  backgroundColor: '#151722',
  antialias: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 1400 }, debug: false },
  },
  input: { activePointers: 3 },
  scene: [BootScene, MenuScene, GameScene],
});

// Re-render at the new sharp resolution when the window/phone is resized or rotated.
let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    const z = computeZoom();
    if (Math.abs(z - view.zoom) < 0.01) return;
    view.zoom = z;
    game.scale.setGameSize(Math.round(GAME_WIDTH * z), Math.round(GAME_HEIGHT * z));
    game.events.emit('zoom-changed');
  }, 150);
});
