import Phaser from 'phaser';
import { CONTROLS_H, FONT, GAME_HEIGHT, GAME_WIDTH, view } from '../constants';

/**
 * Makes a scene render sharp at the screen's real resolution (camera zoom instead of
 * browser stretching) and returns a helper to create crisp text.
 */
export function setupSharpView(scene: Phaser.Scene) {
  const texts: Phaser.GameObjects.Text[] = [];

  // Every camera fills the screen with the same zoom. A camera named 'world' follows the player
  // (it scrolls); on phones it stops above the touch-button strip. The 'ui' camera maps the screen
  // to (0,0)..(view.w, view.h), so the HUD can sit at the real screen edges. Other cameras (menus)
  // keep the 960x544 design area centred, with extra room around it on odd-shaped screens.
  const apply = () => {
    const sw = scene.scale.width;
    const sh = scene.scale.height;
    for (const cam of scene.cameras.cameras) {
      const world = cam.name === 'world';
      cam.setSize(sw, world ? Math.round(sh - CONTROLS_H * view.zoom) : sh);
      cam.setZoom(view.zoom);
      if (cam.name === 'ui') cam.centerOn(view.w / 2, view.h / 2);
      else if (!world) cam.centerOn(GAME_WIDTH / 2, GAME_HEIGHT / 2);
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
