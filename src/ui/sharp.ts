import Phaser from 'phaser';
import { FONT, GAME_HEIGHT, GAME_WIDTH, view } from '../constants';

/**
 * Makes a scene render sharp at the screen's real resolution (camera zoom instead of
 * browser stretching) and returns a helper to create crisp text.
 */
export function setupSharpView(scene: Phaser.Scene) {
  const texts: Phaser.GameObjects.Text[] = [];

  // Every camera gets the same zoom. A camera named 'world' follows the player (it scrolls),
  // all others stay fixed showing the 960x544 screen area (menus, HUD overlay).
  const apply = () => {
    for (const cam of scene.cameras.cameras) {
      cam.setSize(scene.scale.width, scene.scale.height);
      cam.setZoom(view.zoom);
      if (cam.name !== 'world') cam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    }
    for (const t of texts) t.setResolution(view.zoom);
  };
  apply();
  scene.game.events.on('zoom-changed', apply);
  scene.events.once('shutdown', () => scene.game.events.off('zoom-changed', apply));

  const text = (x: number, y: number, str: string, size: number, color = '#ffffff', bold = true) => {
    const t = scene.add.text(x, y, str, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      fontStyle: bold ? 'bold' : 'normal',
      color,
      align: 'center',
    });
    t.setResolution(view.zoom);
    texts.push(t);
    return t;
  };

  return { text, refresh: apply };
}

/** Flat single-colour background. */
export function drawBackground(scene: Phaser.Scene, color: number) {
  scene.cameras.main.setBackgroundColor(color);
}
