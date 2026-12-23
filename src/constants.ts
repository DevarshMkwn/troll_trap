export const TILE = 32;
export const GAME_WIDTH = 960; // 30 tiles — the "world" size all game logic uses
export const GAME_HEIGHT = 544; // 17 tiles

/**
 * Phones get a strip below the game for the touch buttons, so they never cover the level.
 * Height in world pixels (0 on devices without a touch screen).
 */
export const IS_TOUCH = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
export const CONTROLS_H = IS_TOUCH ? 120 : 0;
/** Full logical screen height: the game plus the controls strip. */
export const SCREEN_HEIGHT = GAME_HEIGHT + CONTROLS_H;

export const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

/**
 * How many real screen pixels one world pixel gets. The canvas is rendered at the
 * device's true resolution (window size x devicePixelRatio) and the camera zooms in,
 * so nothing is stretched by the browser — that's what keeps everything sharp.
 */
export function computeZoom() {
  const dpr = window.devicePixelRatio || 1;
  const z = Math.min(
    (window.innerWidth * dpr) / GAME_WIDTH,
    (window.innerHeight * dpr) / SCREEN_HEIGHT,
  );
  return Math.max(0.5, Math.min(z, 4));
}

export const view = { zoom: computeZoom() };

/** Textures are drawn this many times bigger than their world size, then shown scaled down. */
export const TEX_RES = Math.min(4, Math.max(2, Math.ceil(view.zoom)));
export const SPRITE_SCALE = 1 / TEX_RES;
