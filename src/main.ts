import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { MenuScene } from './scenes/MenuScene';
import { PauseScene } from './scenes/PauseScene';
import { platform } from './platform';
import { computeView, view } from './constants';

// The portal SDK (if this build has one) loads first; it never blocks the game for long.
void platform.init().then(start);

function start() {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: view.pw,
    height: view.ph,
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
    scene: [BootScene, MenuScene, GameScene, PauseScene],
  });

  // Handy while developing/testing: the game object from the browser console. Not in real builds.
  if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game;

  // While an ad is showing, the whole game stops (and stays silent).
  platform.setAdPauseHandler((paused) => {
    game.sound.mute = paused;
    if (paused) game.loop.sleep();
    else game.loop.wake();
  });

  // Re-render at the new sharp resolution when the window/phone is resized or rotated.
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const v = computeView();
      if (v.pw === view.pw && v.ph === view.ph) return;
      Object.assign(view, v);
      game.scale.setGameSize(v.pw, v.ph);
      game.events.emit('zoom-changed');
    }, 150);
  });
}
